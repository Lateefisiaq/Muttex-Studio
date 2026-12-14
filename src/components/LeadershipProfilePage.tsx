import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, Copy, ExternalLink, Layers } from 'lucide-react';
import { STUDIO_LOGO_URL, type StudioFounder } from '../data/studioData';
import type { StudioRoute } from './AboutStudioPage';
import { ResilientImage } from './ResilientImage';

interface LeadershipProfilePageProps {
  profile: StudioFounder;
  onNavigate: (route: StudioRoute) => void;
}

export function LeadershipProfilePage({ profile, onNavigate }: LeadershipProfilePageProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (token: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(token);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const isFounder = profile.id === 'mutiu-isiaq';
  const resolvedAvatar = profile.avatarUrl || (isFounder ? STUDIO_LOGO_URL : undefined);

  return (
    <section className="py-14 sm:py-20">
      <div className="max-w-5xl mx-auto px-6">
        {/* Top Profile Banner */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42 }}
          className="rounded-2xl border border-[#E2DDD2] bg-white p-7 sm:p-10 shadow-xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              {resolvedAvatar ? (
                <ResilientImage
                  src={resolvedAvatar}
                  alt={profile.name}
                  className={`w-24 h-24 rounded-full object-cover ${profile.avatarObjectClass || 'object-top'} border border-[#D96214]/45 shrink-0 shadow-xs`}
                  fallback={
                    <div className="w-24 h-24 rounded-full border border-[#D96214]/50 bg-[#F5F1E8] flex items-center justify-center font-serif text-3xl text-[#D96214] shrink-0">
                      {profile.brandName.slice(0, 2)}
                    </div>
                  }
                />
              ) : (
                <div className="w-24 h-24 rounded-full border border-[#D96214]/50 bg-[#F5F1E8] flex items-center justify-center font-serif text-3xl text-[#D96214] shrink-0">
                  {profile.brandName.slice(0, 2)}
                </div>
              )}

              <div>
                <p className="text-xs font-mono text-[#D96214] uppercase tracking-wider">
                  {profile.role}
                </p>
                <h1 className="mt-1.5 text-3xl sm:text-5xl font-normal text-[#1C1B18] tracking-tight">
                  {profile.brandName === profile.name
                    ? profile.name
                    : `${profile.brandName} (${profile.name})`}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/work')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#D4CFC3] hover:border-[#1C1B18] text-xs font-medium text-[#1C1B18] transition-colors cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Studio Catalog</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#1C1B18] hover:bg-[#33312B] text-[#FAF7F0] text-xs font-semibold transition-colors cursor-pointer"
              >
                <span>Business Inquiry</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Two-Column Biography & Direct Channels */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-8 rounded-2xl border border-[#E2DDD2] bg-white p-7 sm:p-9 space-y-5 shadow-xs"
          >
            <h2 className="text-xl font-semibold text-[#1C1B18]">
              {isFounder ? 'Creative Vision & Practice' : '74 STUDIO & Creative Direction'}
            </h2>
            {profile.bioParagraphs.map((paragraph, idx) => (
              <p key={idx} className="text-base text-[#4A4740] leading-relaxed">
                {paragraph}
              </p>
            ))}

            {profile.quote && (
              <blockquote className="mt-6 rounded-xl border-l-2 border-[#D96214] bg-[#FAF7F0] px-6 py-5 font-serif italic text-xl text-[#1C1B18] leading-snug">
                &ldquo;{profile.quote}&rdquo;
              </blockquote>
            )}
          </motion.div>

          <motion.aside
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.14 }}
            className="lg:col-span-4 space-y-6"
          >
            {/* Specialties */}
            <div className="rounded-2xl border border-[#E2DDD2] bg-white p-6 shadow-xs">
              <h2 className="text-xs font-mono text-[#D96214] uppercase tracking-wider">
                Primary Focus
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-[#363430]">
                {profile.specialties.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#D96214] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Direct Personal Contact (isolated solely to this person) */}
            <div className="rounded-2xl border border-[#E2DDD2] bg-white p-6 space-y-3.5 shadow-xs">
              <h2 className="text-xs font-mono text-[#D96214] uppercase tracking-wider">
                Direct Contact
              </h2>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#6E6B62]">Email</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('email', profile.email)}
                    className="inline-flex items-center gap-1.5 font-mono text-[#1C1B18] hover:text-[#D96214] transition-colors cursor-pointer"
                  >
                    <span>{profile.email}</span>
                    {copiedKey === 'email' ? (
                      <Check className="w-3.5 h-3.5 text-[#D96214]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#757168]" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#6E6B62]">Discord</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('discord', profile.discord)}
                    className="inline-flex items-center gap-1.5 font-mono text-[#1C1B18] hover:text-[#D96214] transition-colors cursor-pointer"
                  >
                    <span>{profile.discord}</span>
                    {copiedKey === 'discord' ? (
                      <Check className="w-3.5 h-3.5 text-[#D96214]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#757168]" />
                    )}
                  </button>
                </div>

                {profile.xHandle && profile.xUrl && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#6E6B62]">X (Twitter)</span>
                    <div className="inline-flex items-center gap-2">
                      <a
                        href={profile.xUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[#1C1B18] hover:text-[#D96214] transition-colors"
                      >
                        <span>{profile.xHandle}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <button
                        type="button"
                        aria-label={`Copy ${profile.name} X handle`}
                        onClick={() => handleCopy('x', profile.xHandle!)}
                        className="text-[#757168] hover:text-[#D96214] cursor-pointer"
                      >
                        {copiedKey === 'x' ? (
                          <Check className="w-3.5 h-3.5 text-[#D96214]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {profile.whatsappHandle && profile.whatsappUrl && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#6E6B62]">WhatsApp</span>
                    <div className="inline-flex items-center gap-2">
                      <a
                        href={profile.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[#1C1B18] hover:text-[#D96214] transition-colors"
                      >
                        <span>{profile.whatsappHandle}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <button
                        type="button"
                        aria-label={`Copy ${profile.name} WhatsApp link`}
                        onClick={() => handleCopy('whatsapp', profile.whatsappUrl!)}
                        className="text-[#757168] hover:text-[#D96214] cursor-pointer"
                      >
                        {copiedKey === 'whatsapp' ? (
                          <Check className="w-3.5 h-3.5 text-[#D96214]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {profile.linkedinUrl && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#6E6B62]">LinkedIn</span>
                    <a
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[#1C1B18] hover:text-[#D96214] transition-colors"
                    >
                      <span>{profile.linkedinHandle || 'View Profile'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}

                {profile.facebookUrl && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#6E6B62]">Facebook</span>
                    <a
                      href={profile.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#1C1B18] hover:text-[#D96214] transition-colors"
                    >
                      <span>View Profile</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          </motion.aside>
        </div>
      </div>
    </section>
  );
}
