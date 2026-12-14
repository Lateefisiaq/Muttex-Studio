import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Compass, Layers, Sparkles } from 'lucide-react';
import {
  CO_FOUNDER_PROFILE,
  FOUNDER_PROFILE,
  PIPELINE_STAGES,
  STUDIO_LOGO_URL,
  STUDIO_MANIFEST,
  STUDIO_SERVICES,
} from '../data/studioData';
import { getOptimizedThumbUrl } from '../utils/media';

export type StudioRoute = '/' | '/work' | '/about' | '/founder' | '/co-founder' | '/contact' | '/inbox';

interface AboutStudioPageProps {
  onNavigate: (route: StudioRoute) => void;
}

export function AboutStudioPage({ onNavigate }: AboutStudioPageProps) {
  const [activePipelineStep, setActivePipelineStep] = useState(0);
  const [logoError, setLogoError] = useState(false);

  const activeStage = PIPELINE_STAGES[activePipelineStep];

  return (
    <div className="py-14 sm:py-20 space-y-20">
      {/* Editorial Intro Header */}
      <section className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-8"
          >
            <p className="text-xs font-mono text-[#D96214] tracking-wider uppercase">
              MUTTEX STUDIO · About Us
            </p>
            <h1 className="mt-3 text-4xl sm:text-5xl lg:text-6xl font-normal text-[#1C1B18] tracking-tight leading-[1.06] text-balance">
              {STUDIO_MANIFEST.tagline}
            </h1>

            <div className="mt-8 space-y-5 text-base text-[#4A4740] leading-relaxed">
              <h2 className="text-xl font-semibold text-[#1C1B18]">Who We Are</h2>
              {STUDIO_MANIFEST.whoWeAre.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </motion.div>

          <motion.aside
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="lg:col-span-4 rounded-2xl border border-[#E2DDD2] bg-white p-7 space-y-6 shadow-xs"
          >
            <div className="flex items-center gap-4">
              {!logoError ? (
                <img
                  src={getOptimizedThumbUrl(STUDIO_LOGO_URL) || STUDIO_LOGO_URL}
                  alt="MUTTEX STUDIO emblem"
                  referrerPolicy="no-referrer"
                  decoding="async"
                  onError={() => setLogoError(true)}
                  className="w-16 h-16 rounded-full object-cover border border-[#D8D2C5] shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-full border border-[#D96214] bg-[#F5F1E8] flex items-center justify-center font-serif text-2xl text-[#D96214]">
                  M
                </div>
              )}
              <div>
                <p className="font-semibold text-lg text-[#1C1B18]">MUTTEX STUDIO</p>
                <p className="text-xs text-[#6E6B62]">Independent Creative Production</p>
              </div>
            </div>

            <div className="pt-5 border-t border-[#ECE8DF] space-y-3">
              <p className="text-xs font-mono text-[#D96214] uppercase tracking-wider">
                Our Philosophy
              </p>
              {STUDIO_MANIFEST.philosophy.map((p, idx) => (
                <p key={idx} className="text-sm text-[#4A4740] leading-relaxed">
                  {p}
                </p>
              ))}
            </div>

            <div className="pt-5 border-t border-[#ECE8DF]">
              <p className="text-xs font-mono text-[#D96214] uppercase tracking-wider">
                Our Mission
              </p>
              <p className="mt-2.5 text-sm text-[#4A4740] leading-relaxed">
                {STUDIO_MANIFEST.mission}
              </p>
            </div>
          </motion.aside>
        </div>
      </section>

      {/* What We Stand For */}
      <section className="border-y border-[#E2DDD2] bg-[#F2EFE8] py-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-mono text-[#D96214] uppercase tracking-wider">
              Studio Principles
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-[#1C1B18] tracking-tight">
              What We Stand For
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {STUDIO_MANIFEST.values.map((val, idx) => (
              <motion.div
                key={val.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="rounded-xl border border-[#DFDAD0] bg-white p-5 flex flex-col justify-between shadow-xs"
              >
                <div>
                  <span className="text-xs font-mono text-[#D96214]">0{idx + 1}</span>
                  <h3 className="mt-2 text-lg font-semibold text-[#1C1B18]">{val.title}</h3>
                  <p className="mt-2 text-sm text-[#57554E] leading-relaxed">{val.description}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* More Than a Studio */}
          <div className="mt-12 rounded-2xl border border-[#DFDAD0] bg-white p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-xs">
            <div className="lg:col-span-8 space-y-3">
              <h3 className="text-xl font-semibold text-[#1C1B18]">More Than a Studio</h3>
              {STUDIO_MANIFEST.moreThanAStudio.map((line, i) => (
                <p key={i} className="text-sm sm:text-base text-[#4A4740] leading-relaxed">
                  {line}
                </p>
              ))}
              <p className="pt-2 font-serif italic text-2xl text-[#D96214]">
                {STUDIO_MANIFEST.closingQuote}
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/work')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#1C1B18] hover:bg-[#33312B] text-[#FAF7F0] text-sm font-semibold cursor-pointer transition-colors"
              >
                <Layers className="w-4 h-4" />
                <span>View 3D Catalog</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-[#D4CFC3] hover:border-[#1C1B18] text-[#1C1B18] text-sm font-medium cursor-pointer transition-colors"
              >
                <span>Start a Conversation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities & Pipeline */}
      <section className="max-w-6xl mx-auto px-6 space-y-16">
        <div>
          <p className="text-xs font-mono text-[#D96214] uppercase tracking-wider">
            Core Disciplines
          </p>
          <h2 className="mt-2 text-3xl font-semibold text-[#1C1B18] tracking-tight">
            Capabilities &amp; Technical Standards
          </h2>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
            {STUDIO_SERVICES.map((service) => (
              <div
                key={service.index}
                className="rounded-xl border border-[#E2DDD2] bg-white p-6 shadow-xs"
              >
                <h3 className="text-xl font-semibold text-[#1C1B18]">
                  <span className="font-mono text-[#D96214] mr-2.5">{service.index}.</span>
                  {service.title}
                </h3>
                <p className="mt-2 text-xs font-mono text-[#6E6B62]">{service.deliverable}</p>
                <p className="mt-3 text-sm text-[#4A4740] leading-relaxed">{service.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Five-Stage Studio Pipeline */}
        <div className="pt-12 border-t border-[#E2DDD2]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono text-[#D96214] uppercase tracking-wider">
                Quality Control
              </p>
              <h2 className="mt-2 text-3xl font-semibold text-[#1C1B18] tracking-tight">
                Five-Stage Studio Pipeline
              </h2>
            </div>
            <p className="text-sm text-[#57554E] max-w-md">
              Every deliverable passes topology, UV texel density, and engine or print validation
              before final handoff.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-2.5">
              {PIPELINE_STAGES.map((stage, idx) => (
                <button
                  key={stage.step}
                  type="button"
                  onClick={() => setActivePipelineStep(idx)}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                    activePipelineStep === idx
                      ? 'bg-white border-[#D96214] text-[#1C1B18] shadow-xs'
                      : 'bg-[#F5F2EB] border-[#E2DDD2] text-[#57554E] hover:text-[#1C1B18] hover:border-[#CFC8BA]'
                  }`}
                >
                  <span className="text-sm font-medium">
                    <span className="font-mono text-[#D96214] mr-3">{stage.step}</span>
                    {stage.title}
                  </span>
                  <ArrowUpRight className="w-4 h-4 shrink-0 opacity-75" />
                </button>
              ))}
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-[#E2DDD2] bg-white p-8 shadow-xs">
              <p className="text-xs font-mono text-[#D96214]">Stage {activeStage.step}</p>
              <h3 className="mt-2 text-2xl font-semibold text-[#1C1B18]">{activeStage.title}</h3>
              <p className="mt-3 text-base text-[#4A4740] leading-relaxed">{activeStage.focus}</p>

              <div className="mt-8 pt-6 border-t border-[#ECE8DF] grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                <div>
                  <p className="text-xs font-mono text-[#6E6B62]">Verification Gate</p>
                  <p className="mt-1.5 text-[#1C1B18] font-medium">{activeStage.qaGate}</p>
                </div>
                <div>
                  <p className="text-xs font-mono text-[#6E6B62]">Primary Toolset</p>
                  <p className="mt-1.5 text-[#1C1B18] font-medium">{activeStage.tools}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dedicated Separate Links to Founder & Co-Founder Pages */}
        <div className="pt-12 border-t border-[#E2DDD2]">
          <p className="text-xs font-mono text-[#D96214] uppercase tracking-wider">
            Studio Leadership Profiles
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-[#1C1B18]">
            Explore Dedicated Leadership Pages
          </h2>

          <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-6">
            <button
              type="button"
              onClick={() => onNavigate('/founder')}
              className="group text-left rounded-2xl border border-[#E2DDD2] bg-white hover:border-[#D96214] p-7 transition-all cursor-pointer shadow-xs"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2 text-xs font-mono text-[#D96214]">
                  <Compass className="w-4 h-4" />
                  <span>Founder Page</span>
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#757168] group-hover:text-[#D96214] transition-colors" />
              </div>
              <h3 className="mt-3 text-2xl font-semibold text-[#1C1B18]">
                {FOUNDER_PROFILE.brandName}: {FOUNDER_PROFILE.name}
              </h3>
              <p className="mt-1 text-sm text-[#6E6B62]">{FOUNDER_PROFILE.headline}</p>
              <p className="mt-4 text-sm text-[#4A4740] line-clamp-2">
                {FOUNDER_PROFILE.bioParagraphs[0]}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/co-founder')}
              className="group text-left rounded-2xl border border-[#E2DDD2] bg-white hover:border-[#D96214] p-7 transition-all cursor-pointer shadow-xs"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2 text-xs font-mono text-[#D96214]">
                  <Sparkles className="w-4 h-4" />
                  <span>Co-Founder Page</span>
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#757168] group-hover:text-[#D96214] transition-colors" />
              </div>
              <h3 className="mt-3 text-2xl font-semibold text-[#1C1B18]">
                {CO_FOUNDER_PROFILE.name}
              </h3>
              <p className="mt-1 text-sm text-[#6E6B62]">{CO_FOUNDER_PROFILE.headline}</p>
              <p className="mt-4 text-sm text-[#4A4740] line-clamp-2">
                {CO_FOUNDER_PROFILE.bioParagraphs[0]}
              </p>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
