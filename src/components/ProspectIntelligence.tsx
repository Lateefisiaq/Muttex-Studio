import { useEffect, useState, type FormEvent } from 'react';
import { Check, Copy, ExternalLink, History, Search } from 'lucide-react';

interface PearchStatus {
  configured: boolean;
  creditsRemaining: number | null;
  plan: string | null;
  error?: string;
}

interface PearchApiProspect {
  id: string;
  fullName: string;
  title: string;
  location: string;
  linkedinUrl: string | null;
  gmailAddress: string | null;
  personalEmails: string[];
  businessEmails: string[];
  facebookUrl: string | null;
  twitterUrl: string | null;
  expertise: string[];
  summary: string;
  score: number | null;
}

interface PearchHistoryItem {
  id: string;
  threadId: string | null;
  path: string;
  itemsCount: number;
  creditsUsed: number;
  createdAt: string;
  query: string;
}

const SECTOR_PRESETS = [
  {
    label: 'AI 3D Generation Founders',
    query:
      'Founder, CEO, or Head of 3D at an AI 3D generation or generative 3D asset platform in US, UK, or Europe',
  },
  {
    label: 'AI Game Engine Leads',
    query:
      'CEO, Technical Art Director, or Product Lead at an AI game development platform or virtual world startup',
  },
  {
    label: 'Digital Twin & Robotics Sim',
    query:
      'Founder, CTO, or Simulation Lead at a robotics simulation or industrial digital twin AI company',
  },
];

export function ProspectIntelligence() {
  const [status, setStatus] = useState<PearchStatus | null>(null);
  const [query, setQuery] = useState(SECTOR_PRESETS[0].query);
  const [limit, setLimit] = useState(3);
  const [revealEmails, setRevealEmails] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [liveResults, setLiveResults] = useState<PearchApiProspect[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [historyItems, setHistoryItems] = useState<PearchHistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadStatus = async () => {
    try {
      const res = await fetch('/api/pearch/status');
      if (res.ok) {
        const data = (await res.json()) as PearchStatus;
        setStatus(data);
      }
    } catch {
      setStatus({ configured: false, creditsRemaining: null, plan: null });
    }
  };

  useEffect(() => {
    void loadStatus();
  }, []);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard denial
    }
  };

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/pearch/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: query.trim(),
          limit,
          revealEmails,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        threadId?: string | null;
        prospects?: PearchApiProspect[];
      };

      if (!res.ok) {
        setErrorMsg(data.error || 'Unable to run Pearch AI search.');
        return;
      }

      setLiveResults(data.prospects || []);
      setActiveThreadId(data.threadId || null);
      await loadStatus();
    } catch {
      setErrorMsg('Network error reaching the studio prospect endpoint.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadHistory = async () => {
    if (showHistory) {
      setShowHistory(false);
      return;
    }
    setErrorMsg(null);
    try {
      const res = await fetch('/api/pearch/history');
      const data = (await res.json()) as {
        error?: string;
        history?: PearchHistoryItem[];
      };
      if (!res.ok) {
        setErrorMsg(data.error || 'Unable to load search history.');
        return;
      }
      setHistoryItems(data.history || []);
      setShowHistory(true);
    } catch {
      setErrorMsg('Failed to fetch Pearch AI call history.');
    }
  };

  const handleReplayThread = async (threadId: string) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/pearch/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          threadId,
          offset: 0,
          limit: 5,
          revealEmails: false,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        prospects?: PearchApiProspect[];
      };
      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to load saved search thread.');
        return;
      }
      setLiveResults(data.prospects || []);
      setActiveThreadId(threadId);
    } catch {
      setErrorMsg('Failed to replay saved thread.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="prospects" className="py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-mono text-[#F58220] uppercase tracking-wider">
              B2B Outsourcing Intelligence
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance">
              Live Pearch AI Prospect Finder
            </h1>
            <p className="mt-3 text-[#94A3B8] text-sm sm:text-base leading-relaxed">
              Query AI 3D generation startups, game engine platforms, and digital-twin teams
              directly through your Pearch AI integration to discover new studio clients.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
            <span className="text-[#94A3B8] tabular-nums">
              {status?.configured
                ? `Pearch AI Connected · ${
                    status.creditsRemaining !== null ? `${status.creditsRemaining} credits` : 'Active'
                  }`
                : 'Add PEARCH_API_KEY in Settings -> Secrets to run live queries'}
            </span>
            {status?.configured && (
              <button
                type="button"
                onClick={handleLoadHistory}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <History className="w-3.5 h-3.5" />
                <span>{showHistory ? 'Hide History' : 'Saved Threads'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Pearch AI Search Bar */}
        <div className="mt-10 rounded-2xl border border-slate-800/80 bg-[#12151E] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-semibold text-white">Search Target Decision-Makers</h2>
            <div className="flex flex-wrap items-center gap-2">
              {SECTOR_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setQuery(preset.query)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    query === preset.query
                      ? 'bg-slate-800 text-white border border-slate-700'
                      : 'text-[#94A3B8] hover:text-white border border-slate-800/80'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSearch} className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-7">
              <label htmlFor="pearch-query" className="sr-only">
                Search AI 3D Decision-Makers
              </label>
              <input
                id="pearch-query"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Describe target AI & 3D decision-makers..."
                className="w-full px-4 py-2.5 rounded-lg bg-[#0B0D13] border border-slate-800 focus:border-[#F58220] focus:outline-none text-sm text-slate-100 placeholder:text-slate-500"
              />
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="pearch-limit" className="sr-only">
                Result count
              </label>
              <select
                id="pearch-limit"
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-lg bg-[#0B0D13] border border-slate-800 focus:border-[#F58220] focus:outline-none text-sm text-slate-200 font-mono"
              >
                <option value={2}>2 leads</option>
                <option value={3}>3 leads</option>
                <option value={5}>5 leads</option>
              </select>
            </div>

            <label className="lg:col-span-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-[#0B0D13] border border-slate-800 text-xs text-slate-300 cursor-pointer whitespace-nowrap">
              <input
                type="checkbox"
                checked={revealEmails}
                onChange={(e) => setRevealEmails(e.target.checked)}
                className="accent-[#F58220]"
              />
              <span>Emails</span>
            </label>

            <button
              type="submit"
              disabled={loading || !status?.configured}
              className="lg:col-span-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#F58220] hover:bg-[#FFA14A] disabled:opacity-45 disabled:cursor-not-allowed text-[#0B0D13] text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>{loading ? 'Searching...' : 'Find Leads'}</span>
            </button>
          </form>

          {errorMsg && (
            <p className="mt-3 text-xs text-amber-400" role="alert">
              {errorMsg}
            </p>
          )}

          {showHistory && historyItems.length > 0 && (
            <div className="mt-5 pt-5 border-t border-zinc-800 space-y-2">
              <p className="text-xs font-mono text-zinc-400">
                Recent Pearch AI Threads (0 credits to reload cached pages)
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {historyItems
                  .filter((h) => h.threadId && h.query)
                  .slice(0, 4)
                  .map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => item.threadId && handleReplayThread(item.threadId)}
                      className="text-left p-3 rounded-lg border border-zinc-800 hover:border-zinc-700 bg-[#08090C] transition-colors cursor-pointer"
                    >
                      <p className="text-xs text-zinc-200 truncate">{item.query}</p>
                      <p className="mt-1 text-[11px] font-mono text-zinc-500 tabular-nums">
                        {item.itemsCount} results · {item.creditsUsed} credits
                      </p>
                    </button>
                  ))}
              </div>
            </div>
          )}

          {liveResults.length > 0 ? (
            <div className="mt-6 pt-6 border-t border-zinc-800">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-mono text-zinc-400">
                  Live Pearch Results ({liveResults.length})
                  {activeThreadId ? ` · Thread ${activeThreadId.slice(0, 8)}` : ''}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {liveResults.map((p) => {
                  const primaryEmail =
                    p.gmailAddress || p.personalEmails[0] || p.businessEmails[0] || null;
                  return (
                    <div
                      key={p.id}
                      className="p-5 rounded-xl border border-zinc-800 bg-[#08090C] space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="text-base font-semibold text-white">{p.fullName}</h4>
                          <p className="text-xs text-zinc-400 mt-0.5">{p.title}</p>
                        </div>
                        <span className="text-[11px] font-mono text-zinc-500 shrink-0">
                          {p.location}
                        </span>
                      </div>

                      {p.summary && (
                        <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2">
                          {p.summary}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-zinc-800/80 text-xs">
                        {primaryEmail && (
                          <button
                            type="button"
                            onClick={() => handleCopy(p.id, primaryEmail)}
                            className="inline-flex items-center gap-1.5 font-mono text-[#FF6B00] hover:text-[#FF8533] cursor-pointer"
                          >
                            <span>{primaryEmail}</span>
                            {copiedId === p.id ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                        {p.facebookUrl && (
                          <a
                            href={p.facebookUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-zinc-300 hover:text-white underline underline-offset-2"
                          >
                            <span>Facebook</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        {p.linkedinUrl && (
                          <a
                            href={p.linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-zinc-300 hover:text-white underline underline-offset-2"
                          >
                            <span>LinkedIn</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mt-6 pt-6 border-t border-zinc-800/80 text-sm text-zinc-500">
              Select a sector preset or enter a custom prospect query above and click{' '}
              <span className="text-zinc-300">Find Leads</span> to pull verified decision-makers
              from Pearch AI.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
