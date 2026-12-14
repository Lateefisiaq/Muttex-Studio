import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Check, Copy, ExternalLink } from 'lucide-react';
import {
  CO_FOUNDER_PROFILE,
  FOUNDER_PROFILE,
  STUDIO_EMAIL,
  STUDIO_LOGO_URL,
  STUDIO_SERVICES,
} from '../data/studioData';
import { INQUIRY_CONSTRAINTS, createStudioInquiry } from '../firebase';
import type { StudioRoute } from './AboutStudioPage';
import { ResilientImage } from './ResilientImage';

interface ContactInquiryPageProps {
  initialService?: string;
  initialNotes?: string;
  onNavigate: (route: StudioRoute) => void;
}

export function ContactInquiryPage({
  initialService,
  initialNotes,
  onNavigate,
}: ContactInquiryPageProps) {
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const [briefName, setBriefName] = useState('');
  const [briefEmail, setBriefEmail] = useState('');
  const [briefCompany, setBriefCompany] = useState('');
  const [briefService, setBriefService] = useState(
    initialService || 'Hard-Surface & Vehicle Production'
  );
  const [briefFormat, setBriefFormat] = useState('FBX / GLB / Unreal Engine 5');
  const [briefBudget, setBriefBudget] = useState('');
  const [briefNotes, setBriefNotes] = useState(initialNotes || '');
  const [briefSubmitting, setBriefSubmitting] = useState(false);
  const [briefError, setBriefError] = useState<string | null>(null);
  const [briefSuccessId, setBriefSuccessId] = useState<string | null>(null);

  useEffect(() => {
    if (initialService) setBriefService(initialService);
    if (initialNotes) setBriefNotes(initialNotes);
  }, [initialService, initialNotes]);

  const handleCopyText = async (token: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedToken(token);
      setTimeout(() => setCopiedToken(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleBriefSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBriefSubmitting(true);
    setBriefError(null);
    setBriefSuccessId(null);

    try {
      const result = await createStudioInquiry({
        name: briefName,
        email: briefEmail,
        company: briefCompany,
        serviceType: briefService,
        targetFormat: briefFormat,
        budget: briefBudget,
        brief: briefNotes,
      });
      setBriefSuccessId(result.id);
      setBriefName('');
      setBriefEmail('');
      setBriefCompany('');
      setBriefBudget('');
      setBriefNotes('');
    } catch (error) {
      let message = 'Could not submit project brief. Please check your details and try again.';
      if (error instanceof Error) {
        try {
          const parsed = JSON.parse(error.message) as { error?: string };
          message = parsed.error || error.message;
        } catch {
          message = error.message;
        }
      }
      setBriefError(message);
    } finally {
      setBriefSubmitting(false);
    }
  };

  return (
    <section className="py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-2xl"
        >
          <p className="text-xs font-mono text-[#D96214] uppercase tracking-wider">
            Business Inquiries &amp; Commissions
          </p>
          <h1 className="mt-2 text-4xl sm:text-5xl font-normal text-[#1C1B18] tracking-tight">
            Start a Production Brief with MUTTEX STUDIO
          </h1>
          <p className="mt-3 text-base text-[#57554E] leading-relaxed">
            Share your 3D asset requirements, polycount budgets, STL tolerances, or creative
            production timelines with our studio team.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Business Desk & Separate Profile Cards */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06 }}
            className="lg:col-span-5 space-y-5"
          >
            <div className="rounded-2xl border border-[#E2DDD2] bg-white p-6 shadow-xs">
              <div className="flex items-center gap-4">
                <ResilientImage
                  src={STUDIO_LOGO_URL}
                  alt="MUTTEX STUDIO official emblem"
                  className="w-16 h-16 rounded-full object-cover border border-[#D8D2C5]"
                  fallback={
                    <div className="w-16 h-16 rounded-full border border-[#D96214] bg-[#F5F1E8] flex items-center justify-center font-serif text-2xl text-[#D96214]">
                      M
                    </div>
                  }
                />
                <div>
                  <p className="text-base font-semibold text-[#1C1B18]">Studio Inquiries Desk</p>
                  <button
                    type="button"
                    onClick={() => handleCopyText('studio-email', STUDIO_EMAIL)}
                    className="mt-1 inline-flex items-center gap-1.5 text-xs font-mono text-[#D96214] hover:text-[#B84F0C] cursor-pointer"
                  >
                    <span>{STUDIO_EMAIL}</span>
                    {copiedToken === 'studio-email' ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[#ECE8DF] flex items-center justify-between gap-2 text-xs">
                <span className="text-[#6E6B62]">Studio Owner</span>
                <button
                  type="button"
                  onClick={() => onNavigate('/inbox')}
                  className="inline-flex items-center gap-1 font-medium text-[#1C1B18] hover:text-[#D96214] transition-colors cursor-pointer"
                >
                  <span>Open Owner Inbox</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Founder Contact Box (Separate) */}
            <div className="rounded-2xl border border-[#E2DDD2] bg-white p-6 space-y-3 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-mono text-[#D96214]">Founder · 3D Production</p>
                  <h2 className="text-lg font-semibold text-[#1C1B18]">
                    {FOUNDER_PROFILE.brandName} ({FOUNDER_PROFILE.name})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/founder')}
                  className="inline-flex items-center gap-1 text-xs text-[#57554E] hover:text-[#D96214] transition-colors cursor-pointer"
                >
                  <span>Full Page</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="pt-2 border-t border-[#ECE8DF] space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#6E6B62]">Email</span>
                  <span className="font-mono text-[#1C1B18]">{FOUNDER_PROFILE.email}</span>
                </div>
                {FOUNDER_PROFILE.whatsappHandle && FOUNDER_PROFILE.whatsappUrl && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#6E6B62]">WhatsApp</span>
                    <a
                      href={FOUNDER_PROFILE.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[#1C1B18] hover:text-[#D96214]"
                    >
                      <span>{FOUNDER_PROFILE.whatsappHandle}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#6E6B62]">Discord</span>
                  <span className="font-mono text-[#1C1B18]">{FOUNDER_PROFILE.discord}</span>
                </div>
                {FOUNDER_PROFILE.facebookUrl && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#6E6B62]">Facebook</span>
                    <a
                      href={FOUNDER_PROFILE.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#1C1B18] hover:text-[#D96214]"
                    >
                      <span>Profile</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Co-Founder Contact Box (Separate) */}
            <div className="rounded-2xl border border-[#E2DDD2] bg-white p-6 space-y-3 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-mono text-[#D96214]">
                    Co-Founder · Creative Direction
                  </p>
                  <h2 className="text-lg font-semibold text-[#1C1B18]">{CO_FOUNDER_PROFILE.name}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/co-founder')}
                  className="inline-flex items-center gap-1 text-xs text-[#57554E] hover:text-[#D96214] transition-colors cursor-pointer"
                >
                  <span>Full Page</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="pt-2 border-t border-[#ECE8DF] space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#6E6B62]">Email</span>
                  <span className="font-mono text-[#1C1B18]">{CO_FOUNDER_PROFILE.email}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#6E6B62]">Discord</span>
                  <span className="font-mono text-[#1C1B18]">{CO_FOUNDER_PROFILE.discord}</span>
                </div>
                {CO_FOUNDER_PROFILE.linkedinUrl && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#6E6B62]">LinkedIn</span>
                    <a
                      href={CO_FOUNDER_PROFILE.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[#1C1B18] hover:text-[#D96214]"
                    >
                      <span>{CO_FOUNDER_PROFILE.linkedinHandle || 'Profile'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Right: Business Inquiry Form */}
          <motion.form
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12 }}
            onSubmit={handleBriefSubmit}
            className="lg:col-span-7 rounded-2xl border border-[#E2DDD2] bg-white p-6 sm:p-8 space-y-5 shadow-xs"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="brief-name" className="block text-xs font-medium text-[#363430] mb-1.5">
                  Your Name
                </label>
                <input
                  id="brief-name"
                  type="text"
                  required
                  minLength={INQUIRY_CONSTRAINTS.nameMin}
                  maxLength={INQUIRY_CONSTRAINTS.nameMax}
                  value={briefName}
                  onChange={(e) => setBriefName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F0] border border-[#DFDAD0] focus:border-[#D96214] focus:outline-none text-sm text-[#1C1B18] placeholder:text-[#969186]"
                />
              </div>
              <div>
                <label htmlFor="brief-email" className="block text-xs font-medium text-[#363430] mb-1.5">
                  Work Email
                </label>
                <input
                  id="brief-email"
                  type="email"
                  required
                  maxLength={INQUIRY_CONSTRAINTS.emailMax}
                  value={briefEmail}
                  onChange={(e) => setBriefEmail(e.target.value)}
                  placeholder="alex@studio.com"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F0] border border-[#DFDAD0] focus:border-[#D96214] focus:outline-none text-sm text-[#1C1B18] placeholder:text-[#969186]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="brief-company" className="block text-xs font-medium text-[#363430] mb-1.5">
                  Company or Project
                </label>
                <input
                  id="brief-company"
                  type="text"
                  maxLength={INQUIRY_CONSTRAINTS.companyMax}
                  value={briefCompany}
                  onChange={(e) => setBriefCompany(e.target.value)}
                  placeholder="Studio or Startup Name"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F0] border border-[#DFDAD0] focus:border-[#D96214] focus:outline-none text-sm text-[#1C1B18] placeholder:text-[#969186]"
                />
              </div>
              <div>
                <label htmlFor="brief-service" className="block text-xs font-medium text-[#363430] mb-1.5">
                  Production Scope
                </label>
                <select
                  id="brief-service"
                  value={briefService}
                  onChange={(e) => setBriefService(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F0] border border-[#DFDAD0] focus:border-[#D96214] focus:outline-none text-sm text-[#1C1B18]"
                >
                  {STUDIO_SERVICES.map((s) => (
                    <option key={s.index} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="brief-format" className="block text-xs font-medium text-[#363430] mb-1.5">
                  Target Engine / Delivery Format
                </label>
                <input
                  id="brief-format"
                  type="text"
                  maxLength={INQUIRY_CONSTRAINTS.targetFormatMax}
                  value={briefFormat}
                  onChange={(e) => setBriefFormat(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F0] border border-[#DFDAD0] focus:border-[#D96214] focus:outline-none text-sm text-[#1C1B18]"
                />
              </div>
              <div>
                <label htmlFor="brief-budget" className="block text-xs font-medium text-[#363430] mb-1.5">
                  Estimated Timeline / Scope
                </label>
                <input
                  id="brief-budget"
                  type="text"
                  maxLength={INQUIRY_CONSTRAINTS.budgetMax}
                  value={briefBudget}
                  onChange={(e) => setBriefBudget(e.target.value)}
                  placeholder="e.g. 2 weeks, Hero vehicle + LODs"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F0] border border-[#DFDAD0] focus:border-[#D96214] focus:outline-none text-sm text-[#1C1B18] placeholder:text-[#969186]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="brief-notes" className="block text-xs font-medium text-[#363430] mb-1.5">
                Project Requirements
              </label>
              <textarea
                id="brief-notes"
                rows={5}
                required
                minLength={INQUIRY_CONSTRAINTS.briefMin}
                maxLength={INQUIRY_CONSTRAINTS.briefMax}
                value={briefNotes}
                onChange={(e) => setBriefNotes(e.target.value)}
                placeholder="Describe asset counts, reference style, polycount budget, print dimensions, or creative goals..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F0] border border-[#DFDAD0] focus:border-[#D96214] focus:outline-none text-sm text-[#1C1B18] placeholder:text-[#969186]"
              />
            </div>

            {briefError && (
              <p className="text-xs text-red-700" role="alert">
                {briefError}
              </p>
            )}

            {briefSuccessId && (
              <p className="text-xs text-emerald-700 font-medium" role="status">
                Business inquiry logged ({briefSuccessId}). We will respond via {STUDIO_EMAIL}.
              </p>
            )}

            <button
              type="submit"
              disabled={briefSubmitting}
              className="w-full sm:w-auto px-6 py-3 rounded-lg bg-[#1C1B18] hover:bg-[#33312B] disabled:opacity-50 text-[#FAF7F0] text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer"
            >
              {briefSubmitting ? 'Submitting Brief...' : 'Send Business Inquiry'}
            </button>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
