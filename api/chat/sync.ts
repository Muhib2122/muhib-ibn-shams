/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

interface VercelReq {
  method?: string;
  body?: Record<string, unknown>;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

interface SyncedContextState {
  version: string;
  summary: string;
  stats: Record<string, unknown>;
  syncedAt: string;
}

const warmContext: SyncedContextState = {
  version: 'initial',
  summary: '',
  stats: {},
  syncedAt: new Date().toISOString(),
};

export default function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    return res.status(200).json({
      ok: true,
      version: warmContext.version,
      syncedAt: warmContext.syncedAt,
      stats: warmContext.stats,
      hasContext: Boolean(warmContext.summary),
    });
  }

  if (req.method === 'POST') {
    const body =
      typeof req.body === 'string'
        ? (JSON.parse(req.body || '{}') as Record<string, unknown>)
        : req.body ?? {};
    const { version, summary, stats } = body;

    if (typeof summary !== 'string' || !summary.trim()) {
      return res
        .status(400)
        .json({ error: 'Portfolio summary string is required for synchronization.' });
    }

    warmContext.version =
      typeof version === 'string' && version.trim()
        ? version.trim()
        : `ctx-${Date.now()}`;
    warmContext.summary = summary.slice(0, 12000);
    warmContext.stats =
      stats && typeof stats === 'object' ? (stats as Record<string, unknown>) : {};
    warmContext.syncedAt = new Date().toISOString();

    return res.status(200).json({
      ok: true,
      version: warmContext.version,
      syncedAt: warmContext.syncedAt,
    });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
