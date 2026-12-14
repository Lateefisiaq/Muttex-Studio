import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const PEARCH_BASE_URL = 'https://api.pearch.ai';

interface StudioInquiry {
  id: string;
  name: string;
  email: string;
  company: string;
  service: string;
  targetFormat: string;
  budget: string;
  brief: string;
  createdAt: string;
}

const inquiries: StudioInquiry[] = [];

function getPearchKey(): string {
  return (process.env.PEARCH_API_KEY || '').trim();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, studio: 'MUTTEX STUDIO' });
  });

  app.get('/api/pearch/status', async (_req: Request, res: Response) => {
    const key = getPearchKey();
    if (!key || key === 'MY_PEARCH_API_KEY') {
      res.json({
        configured: false,
        creditsRemaining: null,
        plan: null,
      });
      return;
    }

    try {
      const upstream = await fetch(`${PEARCH_BASE_URL}/v1/user`, {
        headers: { Authorization: `Bearer ${key}` },
      });
      if (!upstream.ok) {
        res.status(upstream.status).json({
          configured: true,
          creditsRemaining: null,
          plan: null,
          error: 'Unable to verify Pearch AI account status.',
        });
        return;
      }
      const data = (await upstream.json()) as {
        credits_remaining?: number;
        billing?: { plan?: string; state?: string };
      };
      res.json({
        configured: true,
        creditsRemaining: typeof data.credits_remaining === 'number' ? data.credits_remaining : null,
        plan: data.billing?.plan || null,
      });
    } catch {
      res.status(502).json({
        configured: true,
        creditsRemaining: null,
        plan: null,
        error: 'Failed to reach Pearch AI service.',
      });
    }
  });

  app.get('/api/pearch/history', async (_req: Request, res: Response) => {
    const key = getPearchKey();
    if (!key || key === 'MY_PEARCH_API_KEY') {
      res.status(400).json({ error: 'PEARCH_API_KEY is not configured on the server.' });
      return;
    }

    try {
      const upstream = await fetch(`${PEARCH_BASE_URL}/v1/api_call_history`, {
        headers: { Authorization: `Bearer ${key}` },
      });
      if (!upstream.ok) {
        res.status(upstream.status).json({ error: 'Failed to retrieve Pearch AI history.' });
        return;
      }
      const data = (await upstream.json()) as {
        credits_remaining?: number;
        api_call_history?: Array<{
          uuid?: string;
          thread_id?: string | null;
          path?: string;
          items_count?: number;
          credits_used?: number;
          created_at?: string;
          task_status?: string;
          parameters?: {
            query?: string;
            limit?: number;
            offset?: number;
          };
        }>;
      };

      const sanitizedHistory = (data.api_call_history || [])
        .filter((item) => item.task_status === 'completed' && (item.items_count || 0) > 0)
        .slice(0, 12)
        .map((item) => ({
          id: item.uuid || '',
          threadId: item.thread_id || null,
          path: item.path || '',
          itemsCount: item.items_count || 0,
          creditsUsed: item.credits_used || 0,
          createdAt: item.created_at || '',
          query: item.parameters?.query || '',
          limit: item.parameters?.limit || 0,
          offset: item.parameters?.offset || 0,
        }));

      res.json({
        creditsRemaining: data.credits_remaining ?? null,
        history: sanitizedHistory,
      });
    } catch {
      res.status(502).json({ error: 'Failed to connect to Pearch AI history endpoint.' });
    }
  });

  app.post('/api/pearch/search', async (req: Request, res: Response) => {
    const key = getPearchKey();
    if (!key || key === 'MY_PEARCH_API_KEY') {
      res.status(400).json({
        error: 'PEARCH_API_KEY is not configured in server secrets.',
      });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const query = sanitizeText(body.query, 600);
    const threadId = sanitizeText(body.threadId, 80);
    const rawLimit = typeof body.limit === 'number' ? body.limit : 3;
    const limit = Math.max(1, Math.min(8, Math.floor(rawLimit)));
    const rawOffset = typeof body.offset === 'number' ? body.offset : 0;
    const offset = Math.max(0, Math.min(100, Math.floor(rawOffset)));
    const revealEmails = Boolean(body.revealEmails);

    if (!query && !threadId) {
      res.status(400).json({ error: 'Provide a search query or an existing threadId.' });
      return;
    }

    if (threadId && !/^[0-9a-fA-F-]{16,64}$/.test(threadId)) {
      res.status(400).json({ error: 'Invalid threadId format.' });
      return;
    }

    const payload: Record<string, unknown> = threadId
      ? {
          thread_id: threadId,
          offset,
          limit,
          reveal_emails: revealEmails,
          short_response: false,
        }
      : {
          query,
          type: 'fast',
          limit,
          offset,
          reveal_emails: revealEmails,
          insights: false,
          short_response: false,
        };

    try {
      const upstream = await fetch(`${PEARCH_BASE_URL}/v2/search`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = (await upstream.json()) as {
        status?: string;
        http?: number;
        error?: string;
        thread_id?: string;
        total_estimate?: number;
        has_more_results?: boolean;
        credits_charged?: number;
        search_results?: Array<{
          docid?: string;
          score?: number;
          profile?: {
            first_name?: string;
            last_name?: string;
            title?: string;
            location?: string;
            linkedin_slug?: string | null;
            personal_emails?: string[];
            business_emails?: string[];
            emails?: string[];
            websites?: string[];
            expertise?: string[];
            summary?: string;
          };
        }>;
      };

      if (!upstream.ok) {
        res.status(upstream.status).json({
          error: data.status || data.error || 'Pearch AI search request failed.',
        });
        return;
      }

      const prospects = (data.search_results || []).map((item) => {
        const p = item.profile || {};
        const websites = Array.isArray(p.websites) ? p.websites : [];
        const facebookUrl =
          websites.find((u) => typeof u === 'string' && /facebook\.com/i.test(u)) || null;
        const twitterUrl =
          websites.find((u) => typeof u === 'string' && /(twitter\.com|x\.com)/i.test(u)) || null;
        const allPersonal = Array.isArray(p.personal_emails) ? p.personal_emails : [];
        const allBusiness = Array.isArray(p.business_emails) ? p.business_emails : [];
        const allEmails = Array.isArray(p.emails) ? p.emails : [];
        const gmailAddress =
          [...allPersonal, ...allEmails].find(
            (e) => typeof e === 'string' && /@gmail\.com$/i.test(e)
          ) || null;

        return {
          id: item.docid || `${p.first_name || 'lead'}-${p.last_name || ''}`.toLowerCase(),
          fullName: [p.first_name, p.last_name].filter(Boolean).join(' ') || 'Unnamed Contact',
          title: p.title || '3D / AI Executive',
          location: p.location || 'Global',
          linkedinUrl: p.linkedin_slug
            ? `https://www.linkedin.com/in/${encodeURIComponent(p.linkedin_slug)}`
            : null,
          gmailAddress,
          personalEmails: allPersonal,
          businessEmails: allBusiness,
          facebookUrl,
          twitterUrl,
          expertise: Array.isArray(p.expertise) ? p.expertise.slice(0, 6) : [],
          summary: typeof p.summary === 'string' ? p.summary.slice(0, 280) : '',
          score: typeof item.score === 'number' ? item.score : null,
        };
      });

      res.json({
        threadId: data.thread_id || threadId || null,
        totalEstimate: data.total_estimate ?? prospects.length,
        hasMoreResults: Boolean(data.has_more_results),
        creditsCharged: data.credits_charged ?? null,
        prospects,
      });
    } catch {
      res.status(502).json({ error: 'Unable to reach Pearch AI search service.' });
    }
  });

  app.get('/api/inquiries', (_req: Request, res: Response) => {
    res.json({ count: inquiries.length, inquiries: inquiries.slice(0, 20) });
  });

  app.post('/api/inquiries', (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const name = sanitizeText(body.name, 120);
    const email = sanitizeText(body.email, 160);
    const company = sanitizeText(body.company, 140);
    const service = sanitizeText(body.service, 100);
    const targetFormat = sanitizeText(body.targetFormat, 100);
    const budget = sanitizeText(body.budget, 60);
    const brief = sanitizeText(body.brief, 2000);

    if (!name || name.length < 2) {
      res.status(400).json({ error: 'Please provide your name.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (!brief || brief.length < 10) {
      res.status(400).json({ error: 'Please describe your 3D production requirements.' });
      return;
    }

    const record: StudioInquiry = {
      id: `MTX-${Date.now().toString(36).toUpperCase()}`,
      name,
      email,
      company: company || 'Independent Studio',
      service: service || '3D Modeling & Assets',
      targetFormat: targetFormat || 'FBX / GLB / Unreal Engine 5',
      budget: budget || 'To Be Scoped',
      brief,
      createdAt: new Date().toISOString(),
    };

    inquiries.unshift(record);
    res.status(201).json({ ok: true, inquiry: record });
  });

  const publicDir = path.resolve(__dirname, 'public');
  const staticAssetOptions = {
    maxAge: '1y',
    setHeaders(res: Response, filePath: string) {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      } else if (
        filePath.includes(`${path.sep}assets${path.sep}thumbs${path.sep}`) ||
        filePath.includes(`${path.sep}assets${path.sep}aistudio${path.sep}`)
      ) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
    },
  };

  if (process.env.NODE_ENV !== 'production') {
    app.use('/assets', express.static(path.join(publicDir, 'assets'), staticAssetOptions));
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, staticAssetOptions));
    if (fs.existsSync(publicDir)) {
      app.use(express.static(publicDir, staticAssetOptions));
    }
    app.use('/assets', (_req: Request, res: Response) => {
      res.status(404).setHeader('Cache-Control', 'no-store');
      res.send('Asset not found.');
    });
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MUTTEX STUDIO server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup error:', err);
  process.exit(1);
});
