import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import type { User } from 'firebase/auth';
import {
  Check,
  Copy,
  ExternalLink,
  Inbox,
  LogIn,
  LogOut,
  Mail,
  Search,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  INQUIRY_CONSTRAINTS,
  OWNER_EMAIL,
  deleteStudioInquiry,
  isAuthorizedStudioOwner,
  signInWithStudioGoogle,
  signOutStudioUser,
  subscribeStudioAuth,
  subscribeStudioInquiries,
  updateStudioInquiryTriage,
  type InquiryStatus,
  type StudioInquiryRecord,
} from '../firebase';
import type { StudioRoute } from './AboutStudioPage';

interface StudioInboxPageProps {
  onNavigate: (route: StudioRoute) => void;
}

const STATUS_OPTIONS: Array<{ value: InquiryStatus; label: string; colorClass: string }> = [
  { value: 'new', label: 'New', colorClass: 'text-[#D96214]' },
  { value: 'in_progress', label: 'In Progress', colorClass: 'text-[#1D4ED8]' },
  { value: 'replied', label: 'Replied', colorClass: 'text-[#15803D]' },
  { value: 'archived', label: 'Archived', colorClass: 'text-[#6E6B62]' },
];

function formatInquiryDate(record: StudioInquiryRecord): string {
  if (!record.createdAt) return 'Just now';
  try {
    return record.createdAt.toDate().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return 'Recent';
  }
}

function getStatusLabel(status: InquiryStatus): { label: string; colorClass: string } {
  return (
    STATUS_OPTIONS.find((item) => item.value === status) || {
      label: 'New',
      colorClass: 'text-[#D96214]',
    }
  );
}

function buildReplySubject(record: StudioInquiryRecord): string {
  return `Re: MUTTEX STUDIO Production Brief (${record.id}) - ${record.serviceType}`;
}

function buildReplyBody(record: StudioInquiryRecord): string {
  return [
    `Hi ${record.name},`,
    '',
    `Thank you for reaching out to MUTTEX STUDIO regarding "${record.serviceType}" (${record.id}).`,
    `We have reviewed your brief for ${record.company} (${record.targetFormat} / ${record.budget}).`,
    '',
    'Best regards,',
    'Mutiu Isiaq',
    'Founder, MUTTEX STUDIO',
    OWNER_EMAIL,
  ].join('\n');
}

export function StudioInboxPage({ onNavigate }: StudioInboxPageProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [inquiries, setInquiries] = useState<StudioInquiryRecord[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [draftStatus, setDraftStatus] = useState<InquiryStatus>('new');
  const [draftNote, setDraftNote] = useState('');
  const [savingTriage, setSavingTriage] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [triageError, setTriageError] = useState<string | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeStudioAuth((nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const isOwner = isAuthorizedStudioOwner(user);

  useEffect(() => {
    if (!authReady || !isOwner) {
      setInquiries([]);
      setLoadingInquiries(false);
      return;
    }

    setLoadingInquiries(true);
    setLoadError(null);

    const unsubscribe = subscribeStudioInquiries(
      (records) => {
        setInquiries(records);
        setLoadingInquiries(false);
        setSelectedId((prev) => {
          if (prev && records.some((item) => item.id === prev)) return prev;
          return records[0]?.id || null;
        });
      },
      (err) => {
        setLoadError(err.message || 'Unable to load inquiries.');
        setLoadingInquiries(false);
      }
    );

    return unsubscribe;
  }, [authReady, isOwner]);

  const filteredInquiries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return inquiries.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.serviceType.toLowerCase().includes(q) ||
        item.brief.toLowerCase().includes(q)
      );
    });
  }, [inquiries, searchTerm, statusFilter]);

  const selectedInquiry = useMemo(
    () =>
      filteredInquiries.find((item) => item.id === selectedId) ||
      filteredInquiries[0] ||
      null,
    [filteredInquiries, selectedId]
  );

  useEffect(() => {
    if (!selectedInquiry) return;
    setDraftStatus(selectedInquiry.status);
    setDraftNote(selectedInquiry.ownerNote);
    setSaveFeedback(null);
    setTriageError(null);
    setConfirmDeleteId(null);
  }, [selectedInquiry?.id, selectedInquiry?.status, selectedInquiry?.ownerNote]);

  const counts = useMemo(() => {
    return {
      total: inquiries.length,
      newCount: inquiries.filter((i) => i.status === 'new').length,
      inProgress: inquiries.filter((i) => i.status === 'in_progress').length,
      replied: inquiries.filter((i) => i.status === 'replied').length,
    };
  }, [inquiries]);

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithStudioGoogle();
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : 'Google sign-in could not be completed.'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signOutStudioUser();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Could not sign out.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCopy = async (token: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(token);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSaveTriage = async () => {
    if (!selectedInquiry) return;
    setSavingTriage(true);
    setSaveFeedback(null);
    setTriageError(null);
    try {
      await updateStudioInquiryTriage(selectedInquiry.id, draftStatus, draftNote);
      setSaveFeedback('Inquiry status and private note saved.');
    } catch (error) {
      setTriageError(
        error instanceof Error ? error.message : 'Unable to save inquiry changes.'
      );
    } finally {
      setSavingTriage(false);
    }
  };

  const handleMarkReplied = async () => {
    if (!selectedInquiry) return;
    setDraftStatus('replied');
    setSavingTriage(true);
    setSaveFeedback(null);
    setTriageError(null);
    try {
      await updateStudioInquiryTriage(selectedInquiry.id, 'replied', draftNote);
      setSaveFeedback('Marked as replied.');
    } catch (error) {
      setTriageError(
        error instanceof Error ? error.message : 'Unable to mark inquiry as replied.'
      );
    } finally {
      setSavingTriage(false);
    }
  };

  const handleDelete = async (inquiryId: string) => {
    setDeletingId(inquiryId);
    setTriageError(null);
    try {
      await deleteStudioInquiry(inquiryId);
      setConfirmDeleteId(null);
    } catch (error) {
      setTriageError(error instanceof Error ? error.message : 'Unable to delete inquiry.');
    } finally {
      setDeletingId(null);
    }
  };

  if (!authReady) {
    return (
      <section className="py-16 sm:py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="rounded-2xl border border-[#E2DDD2] bg-white p-10 text-sm text-[#57554E]">
            Verifying studio session...
          </div>
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="py-16 sm:py-24">
        <div className="max-w-xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="rounded-2xl border border-[#E2DDD2] bg-white p-8 sm:p-10 space-y-6 shadow-xs"
          >
            <div>
              <p className="text-xs font-mono text-[#D96214] uppercase tracking-wider">
                Private Studio Workspace
              </p>
              <h1 className="mt-2 text-3xl sm:text-4xl font-normal text-[#1C1B18] tracking-tight">
                MUTTEX STUDIO Owner Inbox
              </h1>
              <p className="mt-3 text-sm text-[#57554E] leading-relaxed">
                Sign in with <span className="font-mono text-[#1C1B18]">{OWNER_EMAIL}</span> to
                view client production briefs, track reply progress, and respond directly via
                email.
              </p>
            </div>

            {authError && (
              <p className="text-xs text-red-700" role="alert">
                {authError}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={authBusy}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1C1B18] hover:bg-[#D96214] disabled:opacity-50 text-[#FAF7F0] text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{authBusy ? 'Signing In...' : 'Sign in with Google'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="px-4 py-3 rounded-lg border border-[#D4CFC3] hover:border-[#1C1B18] text-sm font-medium text-[#1C1B18] whitespace-nowrap transition-colors cursor-pointer"
              >
                Back to Contact Page
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    );
  }

  if (!isOwner) {
    return (
      <section className="py-16 sm:py-24">
        <div className="max-w-xl mx-auto px-6">
          <div className="rounded-2xl border border-[#E2DDD2] bg-white p-8 sm:p-10 space-y-5 shadow-xs">
            <div className="flex items-center gap-2.5 text-[#D96214]">
              <ShieldAlert className="w-5 h-5" />
              <p className="text-xs font-mono uppercase tracking-wider">Access Restricted</p>
            </div>
            <h1 className="text-3xl font-normal text-[#1C1B18]">
              Studio Owner Account Required
            </h1>
            <p className="text-sm text-[#57554E] leading-relaxed">
              You are currently signed in as{' '}
              <span className="font-mono text-[#1C1B18]">{user.email || 'unknown account'}</span>.
              Client inquiries are restricted strictly to{' '}
              <span className="font-mono text-[#1C1B18]">{OWNER_EMAIL}</span>.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={authBusy}
                className="px-5 py-2.5 rounded-lg bg-[#1C1B18] hover:bg-[#D96214] text-[#FAF7F0] text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
              >
                Switch Google Account
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={authBusy}
                className="px-4 py-2.5 rounded-lg border border-[#D4CFC3] hover:border-[#1C1B18] text-xs font-medium text-[#1C1B18] whitespace-nowrap transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const activeGmailHref = selectedInquiry
    ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
        selectedInquiry.email
      )}&su=${encodeURIComponent(buildReplySubject(selectedInquiry))}&body=${encodeURIComponent(
        buildReplyBody(selectedInquiry)
      )}`
    : '#';

  const activeMailtoHref = selectedInquiry
    ? `mailto:${encodeURIComponent(selectedInquiry.email)}?subject=${encodeURIComponent(
        buildReplySubject(selectedInquiry)
      )}&body=${encodeURIComponent(buildReplyBody(selectedInquiry))}`
    : '#';

  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-6 space-y-8">
        {/* Top Owner Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2DDD2] pb-6">
          <div>
            <p className="text-xs font-mono text-[#D96214] uppercase tracking-wider">
              Private Studio Inbox · {user.email}
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-normal text-[#1C1B18] tracking-tight">
              Client Production Inquiries
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                handleCopy('direct-inbox-url', `${window.location.origin}/inbox`)
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D4CFC3] hover:border-[#D96214] bg-white text-xs font-medium text-[#1C1B18] hover:text-[#D96214] whitespace-nowrap transition-colors cursor-pointer"
            >
              {copiedKey === 'direct-inbox-url' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Direct Link</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="px-4 py-2 rounded-lg border border-[#D4CFC3] hover:border-[#1C1B18] bg-white text-xs font-medium text-[#1C1B18] whitespace-nowrap transition-colors cursor-pointer"
            >
              Public Inquiry Form
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={authBusy}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1C1B18] hover:bg-[#D96214] text-[#FAF7F0] text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* 4-Column Tabular Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-[#E2DDD2] bg-white p-5">
            <p className="text-xs text-[#6E6B62]">Total Inquiries</p>
            <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-[#1C1B18]">
              {counts.total}
            </p>
          </div>
          <div className="rounded-xl border border-[#E2DDD2] bg-white p-5">
            <p className="text-xs text-[#6E6B62]">New Briefs</p>
            <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-[#D96214]">
              {counts.newCount}
            </p>
          </div>
          <div className="rounded-xl border border-[#E2DDD2] bg-white p-5">
            <p className="text-xs text-[#6E6B62]">In Progress</p>
            <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-[#1D4ED8]">
              {counts.inProgress}
            </p>
          </div>
          <div className="rounded-xl border border-[#E2DDD2] bg-white p-5">
            <p className="text-xs text-[#6E6B62]">Replied</p>
            <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-[#15803D]">
              {counts.replied}
            </p>
          </div>
        </div>

        {/* Search & Segmented Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div
            className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F2EFE8] border border-[#E2DDD2]"
            role="tablist"
            aria-label="Filter inquiries by status"
          >
            {(
              [
                { value: 'all', label: 'All' },
                ...STATUS_OPTIONS.map((s) => ({ value: s.value, label: s.label })),
              ] as Array<{ value: 'all' | InquiryStatus; label: string }>
            ).map((tab) => (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.value}
                onClick={() => setStatusFilter(tab.value)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  statusFilter === tab.value
                    ? 'bg-[#1C1B18] text-[#FAF7F0]'
                    : 'text-[#57554E] hover:text-[#1C1B18]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-3.5 h-3.5 text-[#757168] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search client, email, or brief..."
              aria-label="Search inquiries"
              className="w-full pl-8 pr-3 py-2 rounded-lg bg-white border border-[#DFDAD0] focus:border-[#D96214] focus:outline-none text-xs text-[#1C1B18] placeholder:text-[#969186]"
            />
          </div>
        </div>

        {loadError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
            {loadError}
          </div>
        )}

        {/* Inbox Master-Detail Workspace */}
        {loadingInquiries ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 rounded-2xl border border-[#E2DDD2] bg-white p-6 space-y-4">
              <div className="h-14 rounded-lg bg-[#F5F1E8] animate-pulse" />
              <div className="h-14 rounded-lg bg-[#F5F1E8] animate-pulse" />
              <div className="h-14 rounded-lg bg-[#F5F1E8] animate-pulse" />
            </div>
            <div className="lg:col-span-7 rounded-2xl border border-[#E2DDD2] bg-white p-6">
              <div className="h-48 rounded-lg bg-[#F5F1E8] animate-pulse" />
            </div>
          </div>
        ) : filteredInquiries.length === 0 ? (
          <div className="rounded-2xl border border-[#E2DDD2] bg-white p-12 text-center space-y-3">
            <Inbox className="w-8 h-8 text-[#969186] mx-auto" />
            <h2 className="text-lg font-semibold text-[#1C1B18]">
              {inquiries.length === 0 ? 'No business inquiries yet' : 'No matching inquiries'}
            </h2>
            <p className="text-sm text-[#57554E] max-w-md mx-auto">
              {inquiries.length === 0
                ? 'When clients submit a production brief from your Contact page, it will appear here in real time.'
                : 'Try clearing your status filter or search query.'}
            </p>
            {inquiries.length === 0 ? (
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="mt-2 px-4 py-2 rounded-lg bg-[#1C1B18] hover:bg-[#D96214] text-[#FAF7F0] text-xs font-semibold cursor-pointer"
              >
                Open Business Inquiry Form
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setSearchTerm('');
                }}
                className="mt-2 px-4 py-2 rounded-lg border border-[#D4CFC3] hover:border-[#1C1B18] text-xs font-medium text-[#1C1B18] cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left List */}
            <div className="lg:col-span-5 rounded-2xl border border-[#E2DDD2] bg-white overflow-hidden divide-y divide-[#ECE8DF]">
              {filteredInquiries.map((item) => {
                const isSelected = selectedInquiry?.id === item.id;
                const statusInfo = getStatusLabel(item.status);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full text-left p-5 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#FAF7F0]' : 'hover:bg-[#FAF7F0]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-[#6E6B62] tabular-nums">{item.id}</span>
                      <span className={`font-medium ${statusInfo.colorClass}`}>
                        {statusInfo.label}
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-base font-semibold text-[#1C1B18] truncate">
                      {item.name}
                    </h2>
                    <div className="mt-1 flex items-center gap-2 text-xs text-[#57554E] truncate">
                      <span className="truncate">{item.company}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums shrink-0">
                        {formatInquiryDate(item)}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-[#6E6B62] line-clamp-2">{item.brief}</p>
                  </button>
                );
              })}
            </div>

            {/* Right Detail & Reply Workspace */}
            {selectedInquiry && (
              <div className="lg:col-span-7 rounded-2xl border border-[#E2DDD2] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#ECE8DF] pb-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E6B62]">
                      <span className="font-mono tabular-nums">{selectedInquiry.id}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatInquiryDate(selectedInquiry)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={getStatusLabel(selectedInquiry.status).colorClass}>
                        {getStatusLabel(selectedInquiry.status).label}
                      </span>
                    </div>
                    <h2 className="mt-2 text-2xl font-semibold text-[#1C1B18]">
                      {selectedInquiry.name}
                    </h2>
                    <p className="text-sm text-[#57554E]">{selectedInquiry.company}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(`email-${selectedInquiry.id}`, selectedInquiry.email)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DFDAD0] hover:border-[#D96214] text-xs font-mono text-[#1C1B18] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{selectedInquiry.email}</span>
                    {copiedKey === `email-${selectedInquiry.id}` ? (
                      <Check className="w-3.5 h-3.5 text-[#15803D]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#757168]" />
                    )}
                  </button>
                </div>

                {/* Spec Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs border-b border-[#ECE8DF] pb-5">
                  <div>
                    <p className="text-[#6E6B62]">Production Scope</p>
                    <p className="mt-1 font-medium text-[#1C1B18]">
                      {selectedInquiry.serviceType}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#6E6B62]">Target Format</p>
                    <p className="mt-1 font-medium text-[#1C1B18]">
                      {selectedInquiry.targetFormat}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#6E6B62]">Timeline / Budget</p>
                    <p className="mt-1 font-medium text-[#1C1B18]">{selectedInquiry.budget}</p>
                  </div>
                </div>

                {/* Project Brief */}
                <div>
                  <p className="text-xs font-mono text-[#D96214] uppercase tracking-wider">
                    Project Requirements
                  </p>
                  <p className="mt-2 text-sm text-[#1C1B18] leading-relaxed whitespace-pre-wrap">
                    {selectedInquiry.brief}
                  </p>
                </div>

                {/* Direct Email Reply Actions */}
                <div className="pt-4 border-t border-[#ECE8DF] space-y-3">
                  <p className="text-xs font-medium text-[#363430]">Respond to Client</p>
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={activeGmailHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        if (selectedInquiry.status === 'new') {
                          void handleMarkReplied();
                        }
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1C1B18] hover:bg-[#D96214] text-[#FAF7F0] text-xs font-semibold whitespace-nowrap transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Reply in Gmail</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>

                    <a
                      href={activeMailtoHref}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D4CFC3] hover:border-[#1C1B18] text-xs font-medium text-[#1C1B18] whitespace-nowrap transition-colors"
                    >
                      <span>Open Mail App</span>
                    </a>

                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          `draft-${selectedInquiry.id}`,
                          buildReplyBody(selectedInquiry)
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#D4CFC3] hover:border-[#1C1B18] text-xs font-medium text-[#1C1B18] whitespace-nowrap transition-colors cursor-pointer"
                    >
                      {copiedKey === `draft-${selectedInquiry.id}` ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#15803D]" />
                          <span>Reply Draft Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Reply Template</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Status & Internal Studio Notes */}
                <div className="pt-5 border-t border-[#ECE8DF] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs font-medium text-[#363430]">Status &amp; Internal Notes</p>
                    <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F2EFE8] border border-[#E2DDD2]">
                      {STATUS_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setDraftStatus(opt.value)}
                          className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                            draftStatus === opt.value
                              ? 'bg-[#1C1B18] text-[#FAF7F0]'
                              : 'text-[#57554E] hover:text-[#1C1B18]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    rows={3}
                    maxLength={INQUIRY_CONSTRAINTS.ownerNoteMax}
                    value={draftNote}
                    onChange={(e) => setDraftNote(e.target.value)}
                    placeholder="Add private quote notes, delivery milestones, or follow-up details..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F0] border border-[#DFDAD0] focus:border-[#D96214] focus:outline-none text-xs text-[#1C1B18] placeholder:text-[#969186]"
                  />

                  {triageError && (
                    <p className="text-xs text-red-700" role="alert">
                      {triageError}
                    </p>
                  )}

                  {saveFeedback && (
                    <p className="text-xs text-[#15803D] font-medium" role="status">
                      {saveFeedback}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handleSaveTriage}
                      disabled={savingTriage}
                      className="px-4 py-2 rounded-lg bg-[#D96214] hover:bg-[#B84F0C] disabled:opacity-50 text-[#FAF7F0] text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
                    >
                      {savingTriage ? 'Saving...' : 'Save Status & Note'}
                    </button>

                    {confirmDeleteId === selectedInquiry.id ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDelete(selectedInquiry.id)}
                          disabled={deletingId === selectedInquiry.id}
                          className="px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-medium whitespace-nowrap cursor-pointer"
                        >
                          {deletingId === selectedInquiry.id ? 'Deleting...' : 'Confirm Delete'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-3 py-1.5 rounded-lg border border-[#D4CFC3] text-xs text-[#57554E] whitespace-nowrap cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(selectedInquiry.id)}
                        className="inline-flex items-center gap-1.5 text-xs text-[#757168] hover:text-red-700 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Inquiry</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
