import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

export const OWNER_EMAIL = 'mutstudio9@gmail.com';

export const INQUIRY_CONSTRAINTS = {
  idPattern: /^MTX-[A-Z0-9]+$/,
  idMin: 5,
  idMax: 32,
  nameMin: 2,
  nameMax: 120,
  emailMin: 5,
  emailMax: 160,
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  companyMin: 1,
  companyMax: 140,
  serviceTypeMin: 2,
  serviceTypeMax: 120,
  targetFormatMin: 2,
  targetFormatMax: 120,
  budgetMin: 1,
  budgetMax: 60,
  briefMin: 10,
  briefMax: 2000,
  ownerNoteMax: 1000,
} as const;

export type InquiryStatus = 'new' | 'in_progress' | 'replied' | 'archived';

export interface StudioInquiryRecord {
  id: string;
  name: string;
  email: string;
  company: string;
  serviceType: string;
  targetFormat: string;
  budget: string;
  brief: string;
  status: InquiryStatus;
  ownerNote: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export function isAuthorizedStudioOwner(user: User | null): boolean {
  if (!user || !user.emailVerified || !user.email) return false;
  return user.email.toLowerCase() === OWNER_EMAIL;
}

export function sanitizeField(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export async function signInWithStudioGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutStudioUser(): Promise<void> {
  await signOut(auth);
}

export interface CreateStudioInquiryInput {
  name: string;
  email: string;
  company: string;
  serviceType: string;
  targetFormat: string;
  budget: string;
  brief: string;
}

export async function createStudioInquiry(
  input: CreateStudioInquiryInput
): Promise<{ id: string }> {
  const name = sanitizeField(input.name, INQUIRY_CONSTRAINTS.nameMax);
  const email = sanitizeField(input.email, INQUIRY_CONSTRAINTS.emailMax);
  const company =
    sanitizeField(input.company, INQUIRY_CONSTRAINTS.companyMax) || 'Independent Studio';
  const serviceType =
    sanitizeField(input.serviceType, INQUIRY_CONSTRAINTS.serviceTypeMax) ||
    '3D Modeling & Assets';
  const targetFormat =
    sanitizeField(input.targetFormat, INQUIRY_CONSTRAINTS.targetFormatMax) ||
    'FBX / GLB / Unreal Engine 5';
  const budget = sanitizeField(input.budget, INQUIRY_CONSTRAINTS.budgetMax) || 'To Be Scoped';
  const brief = sanitizeField(input.brief, INQUIRY_CONSTRAINTS.briefMax);

  if (name.length < INQUIRY_CONSTRAINTS.nameMin) {
    throw new Error('Please provide your name (at least 2 characters).');
  }
  if (!INQUIRY_CONSTRAINTS.emailPattern.test(email) || email.length < INQUIRY_CONSTRAINTS.emailMin) {
    throw new Error('Please provide a valid work email address.');
  }
  if (brief.length < INQUIRY_CONSTRAINTS.briefMin) {
    throw new Error('Please describe your 3D production requirements (at least 10 characters).');
  }

  const suffix = Math.random().toString(36).substring(2, 5).toUpperCase();
  const id = `MTX-${Date.now().toString(36).toUpperCase()}${suffix}`.slice(
    0,
    INQUIRY_CONSTRAINTS.idMax
  );
  const docPath = `inquiries/${id}`;

  try {
    await setDoc(doc(db, 'inquiries', id), {
      id,
      name,
      email,
      company,
      serviceType,
      targetFormat,
      budget,
      brief,
      status: 'new',
      ownerNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export function subscribeStudioInquiries(
  onData: (items: StudioInquiryRecord[]) => void,
  onError: (error: Error) => void
): () => void {
  const path = 'inquiries';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const records: StudioInquiryRecord[] = snapshot.docs.map((snap) => {
        const data = snap.data();
        return {
          id: typeof data.id === 'string' ? data.id : snap.id,
          name: typeof data.name === 'string' ? data.name : '',
          email: typeof data.email === 'string' ? data.email : '',
          company: typeof data.company === 'string' ? data.company : '',
          serviceType: typeof data.serviceType === 'string' ? data.serviceType : '',
          targetFormat: typeof data.targetFormat === 'string' ? data.targetFormat : '',
          budget: typeof data.budget === 'string' ? data.budget : '',
          brief: typeof data.brief === 'string' ? data.brief : '',
          status:
            data.status === 'new' ||
            data.status === 'in_progress' ||
            data.status === 'replied' ||
            data.status === 'archived'
              ? data.status
              : 'new',
          ownerNote: typeof data.ownerNote === 'string' ? data.ownerNote : '',
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt : null,
          updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt : null,
        };
      });
      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function updateStudioInquiryTriage(
  inquiryId: string,
  status: InquiryStatus,
  ownerNote: string
): Promise<void> {
  const docPath = `inquiries/${inquiryId}`;
  const cleanNote = sanitizeField(ownerNote, INQUIRY_CONSTRAINTS.ownerNoteMax);
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      status,
      ownerNote: cleanNote,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteStudioInquiry(inquiryId: string): Promise<void> {
  const docPath = `inquiries/${inquiryId}`;
  try {
    await deleteDoc(doc(db, 'inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export function subscribeStudioAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}
