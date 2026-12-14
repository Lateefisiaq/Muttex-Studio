import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, X } from 'lucide-react';
import type { StudioRoute } from './AboutStudioPage';

const PROMPT_STORAGE_KEY = 'muttex_scroll_prompt_dismissed_v1';

interface ScrollInquiryPromptProps {
  currentRoute: StudioRoute;
  isModalOpen: boolean;
  onContactNow: () => void;
}

function readDismissedState(): boolean {
  try {
    return window.sessionStorage.getItem(PROMPT_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeDismissedState(): void {
  try {
    window.sessionStorage.setItem(PROMPT_STORAGE_KEY, '1');
  } catch {
    // ignore storage access issues
  }
}

export function ScrollInquiryPrompt({
  currentRoute,
  isModalOpen,
  onContactNow,
}: ScrollInquiryPromptProps) {
  const [dismissed, setDismissed] = useState<boolean>(() => readDismissedState());
  const [engaged, setEngaged] = useState(false);

  const isSuppressedRoute = currentRoute === '/contact' || currentRoute === '/inbox';

  useEffect(() => {
    if (dismissed || engaged || isSuppressedRoute) return;

    const checkScrollEngagement = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
      const scrollY = window.scrollY || doc.scrollTop || 0;
      const ratio = maxScroll > 0 ? scrollY / maxScroll : 0;

      if ((ratio >= 0.45 && scrollY >= 260) || scrollY >= 720) {
        setEngaged(true);
      }
    };

    const timer = window.setTimeout(() => {
      if ((window.scrollY || 0) >= 140) {
        setEngaged(true);
      }
    }, 28000);

    window.addEventListener('scroll', checkScrollEngagement, { passive: true });
    checkScrollEngagement();

    return () => {
      window.removeEventListener('scroll', checkScrollEngagement);
      window.clearTimeout(timer);
    };
  }, [dismissed, engaged, isSuppressedRoute, currentRoute]);

  const handleMaybeLater = () => {
    writeDismissedState();
    setDismissed(true);
  };

  const handleContactNow = () => {
    writeDismissedState();
    setDismissed(true);
    onContactNow();
  };

  const isVisible = engaged && !dismissed && !isSuppressedRoute && !isModalOpen;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.aside
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.97 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          aria-label="Work with MUTTEX STUDIO"
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:bottom-6 sm:right-6 z-40 sm:w-[360px] rounded-2xl border border-[#DFDAD0] bg-[#FAF7F0]/95 backdrop-blur-md p-5 shadow-xl"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-[11px] font-mono text-[#D96214] uppercase tracking-wider">
              Start a Commission
            </p>
            <button
              type="button"
              onClick={handleMaybeLater}
              aria-label="Dismiss contact prompt"
              className="p-1 -mr-1 -mt-1 rounded-md text-[#757168] hover:text-[#1C1B18] hover:bg-[#ECE8DF] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h3 className="mt-1.5 text-lg font-semibold text-[#1C1B18] leading-snug">
            Need a custom 3D model, sculpt, or print-ready asset?
          </h3>
          <p className="mt-1.5 text-xs text-[#57554E] leading-relaxed">
            Share your project brief with MUTTEX STUDIO and get a production quote straight from our
            team.
          </p>

          <div className="mt-4 flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleContactNow}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#1C1B18] hover:bg-[#D96214] text-[#FAF7F0] text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
            >
              <span>Contact Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleMaybeLater}
              className="px-3.5 py-2.5 rounded-lg border border-[#D4CFC3] hover:border-[#1C1B18] bg-white text-xs font-medium text-[#57554E] hover:text-[#1C1B18] whitespace-nowrap transition-colors cursor-pointer"
            >
              Maybe Later
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
