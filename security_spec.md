# MUTTEX STUDIO Firestore Security Specification

## 1. Data Invariants
1. Every document in `/inquiries/{inquiryId}` must match `inquiryId` with `id`, satisfy strict string length boundaries, use a valid email format, and start with `status == "new"` and `ownerNote == ""`.
2. `createdAt` and `updatedAt` must equal `request.time` on creation; `createdAt`, client identity, and `brief` are immutable once submitted.
3. No unauthenticated or non-owner user may read (`get` or `list`), update, or delete any `/inquiries/{inquiryId}` document (strict PII protection for client names and emails).
4. Only verified owner `mutstudio9@gmail.com` (`email_verified == true`) or an explicitly provisioned `/admins/{uid}` record can triage `/inquiries/{inquiryId}` (`status`, `ownerNote`, `updatedAt`).
5. No user may self-register into `/admins/{userId}`.

## 2. Adversarial Payloads (Dirty Dozen)
1. **Unauthenticated List Scrape**: Visitor executes `getDocs(collection(db, 'inquiries'))` -> `PERMISSION_DENIED`.
2. **Signed-in Non-Owner Read**: External Google user (`other@example.com`) executes `getDoc(doc(db, 'inquiries', 'MTX-123'))` -> `PERMISSION_DENIED`.
3. **Unverified Email Admin Spoof**: Token has `email: 'mutstudio9@gmail.com'` with `email_verified: false` -> `PERMISSION_DENIED`.
4. **Ghost Field Injection on Create**: Create inquiry with extra `isPriorityAdmin: true` -> `PERMISSION_DENIED`.
5. **Pre-Replied Status Forgery**: Public visitor creates inquiry with `status: 'replied'` -> `PERMISSION_DENIED`.
6. **Injected Owner Note on Create**: Public visitor sets `ownerNote: 'Approved free work'` -> `PERMISSION_DENIED`.
7. **ID Poisoning**: Document path `/inquiries/../../secret` or 1.5KB ID string -> `PERMISSION_DENIED`.
8. **Payload Size Exhaustion**: `brief` exceeds 2000 characters -> `PERMISSION_DENIED`.
9. **Spoofed Past Timestamp**: `createdAt` set to client date `2020-01-01` instead of `request.time` -> `PERMISSION_DENIED`.
10. **Admin Mutating Client Brief**: Owner attempts to alter `brief` or `email` on update -> `PERMISSION_DENIED`.
11. **Self-Assigned Admin Escalation**: Attacker writes `/admins/{attackerUid}` with `role: 'owner'` -> `PERMISSION_DENIED`.
12. **Visitor Deleting Inquiries**: Visitor calls `deleteDoc(doc(db, 'inquiries', 'MTX-123'))` -> `PERMISSION_DENIED`.
