/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  applyStoreCors,
  BLOB_PATHS,
  isBlobConfigured,
  readBlobJson,
  verifyAdminFirebaseToken,
  writeBlobJson,
} from './_blobStore.js';

export default async function handler(req: any, res: any) {
  applyStoreCors(req, res);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const authCheck = await verifyAdminFirebaseToken(req);
  if (!authCheck.ok) {
    return res.status(401).json({ ok: false, error: authCheck.error });
  }

  if (!isBlobConfigured()) {
    return res.status(503).json({
      ok: false,
      error: 'Vercel Blob storage is not configured (missing BLOB_READ_WRITE_TOKEN).',
    });
  }

  try {
    if (req.method === 'GET') {
      const [messages, viewers, syncSettings, syncProposals, cmsSnapshot] = await Promise.all([
        readBlobJson<Array<Record<string, unknown>>>(BLOB_PATHS.messages, []),
        readBlobJson<Array<Record<string, unknown>>>(BLOB_PATHS.viewers, []),
        readBlobJson<Record<string, unknown> | null>(BLOB_PATHS.syncSettings, null),
        readBlobJson<Array<Record<string, unknown>>>(BLOB_PATHS.syncProposals, []),
        readBlobJson<Record<string, unknown> | null>(BLOB_PATHS.cmsSnapshot, null),
      ]);

      return res.status(200).json({
        ok: true,
        storage: 'vercel-blob',
        admin: authCheck.email,
        messages,
        viewers,
        syncSettings,
        syncProposals,
        cmsSnapshot,
      });
    }

    if (req.method === 'POST') {
      const body =
        typeof req.body === 'string'
          ? (JSON.parse(req.body || '{}') as Record<string, unknown>)
          : req.body ?? {};

      const action = String(body.action || '');

      if (action === 'messages.update') {
        const id = String(body.id || '');
        const list = await readBlobJson<Array<Record<string, unknown>>>(BLOB_PATHS.messages, []);
        const next = list.map((m) =>
          m.id === id ? { ...m, read: Boolean(body.read), archived: Boolean(body.archived) } : m
        );
        await writeBlobJson(BLOB_PATHS.messages, next);
        return res.status(200).json({ ok: true, messages: next });
      }

      if (action === 'messages.delete') {
        const id = String(body.id || '');
        const list = await readBlobJson<Array<Record<string, unknown>>>(BLOB_PATHS.messages, []);
        const next = list.filter((m) => m.id !== id);
        await writeBlobJson(BLOB_PATHS.messages, next);
        return res.status(200).json({ ok: true, messages: next });
      }

      if (action === 'viewers.delete') {
        const id = String(body.id || '');
        const list = await readBlobJson<Array<Record<string, unknown>>>(BLOB_PATHS.viewers, []);
        const next = list.filter((v) => v.id !== id);
        await writeBlobJson(BLOB_PATHS.viewers, next);
        return res.status(200).json({ ok: true, viewers: next });
      }

      if (action === 'viewers.clear') {
        await writeBlobJson(BLOB_PATHS.viewers, []);
        return res.status(200).json({ ok: true, viewers: [] });
      }

      if (action === 'syncSettings.save') {
        const existing = (await readBlobJson<Record<string, unknown> | null>(
          BLOB_PATHS.syncSettings,
          null
        )) || {};
        const incoming = (body.data && typeof body.data === 'object' ? body.data : {}) as Record<
          string,
          unknown
        >;
        const next = {
          enabled: true,
          linkedinUrl: 'https://www.linkedin.com/in/muhib-ibn-shams-main',
          researchgateUrl: '',
          orcidId: '',
          authorQuery: 'Muhib Ibn Shams AIUB',
          notificationEmail: 'aiub58muhib@gmail.com',
          schedule: 'daily',
          requireEmailConfirmation: true,
          ...existing,
          ...incoming,
          updatedAt: new Date().toISOString(),
        };
        await writeBlobJson(BLOB_PATHS.syncSettings, next);
        return res.status(200).json({ ok: true, syncSettings: next });
      }

      if (action === 'syncProposals.add') {
        const incoming = (body.data && typeof body.data === 'object' ? body.data : null) as Record<
          string,
          unknown
        > | null;
        if (!incoming) {
          return res.status(400).json({ ok: false, error: 'Proposal data is required.' });
        }
        const list = await readBlobJson<Array<Record<string, unknown>>>(BLOB_PATHS.syncProposals, []);
        const cleanTitleKey = (val: unknown) =>
          String(val || '')
            .replace(/&amp;/gi, '&')
            .replace(/&nbsp;/gi, ' ')
            .replace(/&#160;/g, ' ')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, ' ')
            .trim();
        const normTitle = cleanTitleKey(incoming.title);
        const extId = String(incoming.externalId || '').trim().toLowerCase();
        const normUrl = String(incoming.sourceUrl || '').trim().toLowerCase();
        const dupIdx = list.findIndex((p) => {
          if (incoming.id && p.id === incoming.id) return true;
          if (extId && String(p.externalId || '').trim().toLowerCase() === extId && p.status === 'pending') return true;
          if (normUrl && String(p.sourceUrl || '').trim().toLowerCase() === normUrl && p.targetSection === incoming.targetSection && p.status === 'pending') return true;
          const pTitle = cleanTitleKey(p.title);
          return Boolean(normTitle && pTitle === normTitle && p.status === 'pending');
        });
        if (dupIdx !== -1) {
          const existing = list[dupIdx];
          const id = String(existing.id || '');
          const updated = {
            ...existing,
            ...incoming,
            id,
            createdAt: typeof existing.createdAt === 'string' ? existing.createdAt : new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          const next = list.map((p, idx) => (idx === dupIdx ? updated : p));
          await writeBlobJson(BLOB_PATHS.syncProposals, next);
          return res.status(200).json({ ok: true, id, updatedInPlace: true, syncProposals: next });
        }
        const id =
          typeof incoming.id === 'string' && incoming.id.trim()
            ? incoming.id.trim()
            : `prop_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
        const entry = {
          ...incoming,
          id,
          createdAt: typeof incoming.createdAt === 'string' ? incoming.createdAt : new Date().toISOString(),
        };
        const next = [entry, ...list.filter((p) => p.id !== id)].slice(0, 200);
        await writeBlobJson(BLOB_PATHS.syncProposals, next);
        return res.status(200).json({ ok: true, id, syncProposals: next });
      }

      if (action === 'syncProposals.update') {
        const id = String(body.id || '');
        const patch = (body.data && typeof body.data === 'object' ? body.data : {}) as Record<
          string,
          unknown
        >;
        const list = await readBlobJson<Array<Record<string, unknown>>>(BLOB_PATHS.syncProposals, []);
        const next = list.map((p) => (p.id === id ? { ...p, ...patch } : p));
        await writeBlobJson(BLOB_PATHS.syncProposals, next);
        return res.status(200).json({ ok: true, syncProposals: next });
      }

      if (action === 'syncProposals.delete') {
        const id = String(body.id || '');
        const list = await readBlobJson<Array<Record<string, unknown>>>(BLOB_PATHS.syncProposals, []);
        const next = list.filter((p) => p.id !== id);
        await writeBlobJson(BLOB_PATHS.syncProposals, next);
        return res.status(200).json({ ok: true, syncProposals: next });
      }

      if (action === 'cms.save') {
        const incoming = (body.data && typeof body.data === 'object' ? body.data : null) as Record<
          string,
          unknown
        > | null;
        if (!incoming) {
          return res.status(400).json({ ok: false, error: 'CMS snapshot data is required.' });
        }
        const existing = (await readBlobJson<Record<string, unknown> | null>(
          BLOB_PATHS.cmsSnapshot,
          null
        )) || {};
        const next = {
          ...existing,
          ...incoming,
          updatedAt: new Date().toISOString(),
        };
        await writeBlobJson(BLOB_PATHS.cmsSnapshot, next);
        return res.status(200).json({ ok: true, cmsSnapshot: next });
      }

      return res.status(400).json({ ok: false, error: `Unknown action: ${action}` });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Admin storage operation failed.',
    });
  }
}
