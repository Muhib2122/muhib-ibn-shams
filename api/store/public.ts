/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  applyStoreCors,
  BLOB_PATHS,
  extractEdgeGeo,
  isBlobConfigured,
  readBlobJson,
  writeBlobJson,
} from './_blobStore.js';

export default async function handler(req: any, res: any) {
  applyStoreCors(req, res);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  // GET returns ONLY public portfolio content snapshot (never messages, IPs, viewers, or sync data)
  if (req.method === 'GET') {
    if (!isBlobConfigured()) {
      return res.status(200).json({ ok: true, storage: 'unconfigured', cmsSnapshot: null });
    }
    const cmsSnapshot = await readBlobJson<Record<string, unknown> | null>(
      BLOB_PATHS.cmsSnapshot,
      null
    );
    return res.status(200).json({ ok: true, storage: 'vercel-blob', cmsSnapshot });
  }

  // POST logs an anonymous portfolio visit or CV download using trusted Vercel edge headers
  if (req.method === 'POST') {
    try {
      const body =
        typeof req.body === 'string'
          ? (JSON.parse(req.body || '{}') as Record<string, unknown>)
          : req.body ?? {};

      const eventType = body.eventType === 'cv_download' ? 'cv_download' : 'visit';
      const sessionId = String(body.sessionId || `v_${Date.now().toString(36)}`).slice(0, 80);
      const rawPath = String(body.path || '/');
      const path = (rawPath.startsWith('/') ? rawPath : `/${rawPath}`).slice(0, 180);
      const referrer = String(body.referrer || '').slice(0, 280);
      const cvMethodRaw = String(body.cvMethod || '');
      const cvMethod =
        cvMethodRaw === 'pdf' || cvMethodRaw === 'print' || cvMethodRaw === 'uploaded_pdf'
          ? cvMethodRaw
          : undefined;

      const geo = extractEdgeGeo(req);
      if (geo.device === 'Bot' && eventType === 'visit') {
        return res.status(200).json({ ok: true, skipped: 'bot' });
      }

      const event = {
        id: `vw_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
        sessionId,
        eventType,
        path,
        ip: geo.ip,
        country: geo.country,
        countryName: geo.countryName,
        city: geo.city,
        region: geo.region,
        device: geo.device,
        browser: geo.browser,
        os: geo.os,
        referrer,
        ...(cvMethod ? { cvMethod } : {}),
        userAgent: geo.userAgent,
        createdAt: new Date().toISOString(),
      };

      if (isBlobConfigured()) {
        const existing = await readBlobJson<Array<Record<string, unknown>>>(BLOB_PATHS.viewers, []);
        const next = [event, ...existing].slice(0, 500);
        await writeBlobJson(BLOB_PATHS.viewers, next);
      }

      return res.status(200).json({ ok: true, recorded: isBlobConfigured(), id: event.id });
    } catch (err) {
      return res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to log viewer event.',
      });
    }
  }

  return res.status(405).json({ ok: false, error: 'Method not allowed' });
}
