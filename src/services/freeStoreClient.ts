/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { auth } from '../firebase';
import type {
  MessageData,
  SyncProposalData,
  SyncSettingsData,
  ViewerEventData,
} from '../types';

const DEFAULT_PUBLIC_ORIGIN = 'https://muhib-ibn-shams.vercel.app';

export function getStoreApiBase(): string {
  if (typeof window === 'undefined') return DEFAULT_PUBLIC_ORIGIN;
  const host = window.location.hostname.toLowerCase();
  // On the public site itself, use same-origin relative /api/store/*
  if (host === 'muhib-ibn-shams.vercel.app') return '';
  const configured = String(import.meta.env.VITE_PUBLIC_PANEL_URL || DEFAULT_PUBLIC_ORIGIN).replace(
    /\/+$/,
    ''
  );
  return configured;
}

export interface AdminStoreBundle {
  ok: boolean;
  storage: string;
  messages: MessageData[];
  viewers: ViewerEventData[];
  syncSettings: SyncSettingsData | null;
  syncProposals: SyncProposalData[];
  cmsSnapshot: Record<string, unknown> | null;
}

export async function fetchPublicCmsSnapshot(): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(`${getStoreApiBase()}/api/store/public`, {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { cmsSnapshot?: Record<string, unknown> | null };
    return data?.cmsSnapshot || null;
  } catch {
    return null;
  }
}

export async function logViewerToBlob(payload: {
  sessionId: string;
  eventType: 'visit' | 'cv_download';
  path: string;
  cvMethod?: 'pdf' | 'print' | 'uploaded_pdf';
  referrer?: string;
}): Promise<boolean> {
  try {
    const res = await fetch(`${getStoreApiBase()}/api/store/public`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function getAdminAuthHeader(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in as admin.');
  const token = await user.getIdToken();
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

export async function fetchAdminStore(): Promise<AdminStoreBundle> {
  const headers = await getAdminAuthHeader();
  const res = await fetch(`${getStoreApiBase()}/api/store/admin`, {
    method: 'GET',
    headers,
    cache: 'no-store',
  });
  const data = (await res.json()) as AdminStoreBundle & { error?: string };
  if (!res.ok || !data.ok) {
    throw new Error(data.error || `Store HTTP ${res.status}`);
  }
  return data;
}

export async function postAdminStoreAction<T = Record<string, unknown>>(
  action: string,
  payload: Record<string, unknown> = {}
): Promise<T> {
  const headers = await getAdminAuthHeader();
  const res = await fetch(`${getStoreApiBase()}/api/store/admin`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ action, ...payload }),
  });
  const data = (await res.json()) as T & { ok?: boolean; error?: string };
  if (!res.ok || data.ok === false) {
    throw new Error(data.error || `Store action "${action}" failed (${res.status}).`);
  }
  return data;
}
