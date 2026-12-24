/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { logViewerToBlob } from './freeStoreClient';

const SESSION_KEY = 'mis_viewer_sid_v1';
const LAST_HIT_KEY = 'mis_viewer_last_hit_v1';

function getOrCreateSessionId(): string {
  try {
    const existing = sessionStorage.getItem(SESSION_KEY);
    if (existing && existing.length >= 8) return existing;
    const rand =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    const sid = `v_${rand}`.slice(0, 64);
    sessionStorage.setItem(SESSION_KEY, sid);
    return sid;
  } catch {
    return `v_${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

function shouldSkipDuplicateVisit(path: string): boolean {
  try {
    const raw = sessionStorage.getItem(LAST_HIT_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { path?: string; at?: number };
    if (parsed.path === path && typeof parsed.at === 'number' && Date.now() - parsed.at < 60_000) {
      return true;
    }
  } catch {
    // Ignore storage read issues
  }
  return false;
}

function recordLastVisit(path: string): void {
  try {
    sessionStorage.setItem(LAST_HIT_KEY, JSON.stringify({ path, at: Date.now() }));
  } catch {
    // Ignore storage write issues
  }
}

/**
 * Logs an anonymous portfolio page visit directly to private Vercel Blob storage
 * via POST /api/store/public using server-trusted Vercel edge geo/IP headers.
 * NO Google Auth or Firebase Database required.
 */
export async function trackPortfolioVisit(pathname: string): Promise<void> {
  if (typeof window === 'undefined') return;
  if (pathname.startsWith('/admin')) return;
  if (shouldSkipDuplicateVisit(pathname)) return;
  recordLastVisit(pathname);

  try {
    const referrer = typeof document !== 'undefined' && document.referrer ? document.referrer : '';
    await logViewerToBlob({
      sessionId: getOrCreateSessionId(),
      eventType: 'visit',
      path: pathname || '/',
      referrer: referrer.slice(0, 280),
    });
  } catch {
    // Silent: analytics must never disrupt public visitor experience
  }
}

/**
 * Logs a CV download / print / uploaded PDF open event to private Vercel Blob storage
 * (NO Google Auth or Firebase Database required).
 */
export async function trackCvDownload(
  method: 'pdf' | 'print' | 'uploaded_pdf',
  pathname = '/cv'
): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const referrer = typeof document !== 'undefined' && document.referrer ? document.referrer : '';
    await logViewerToBlob({
      sessionId: getOrCreateSessionId(),
      eventType: 'cv_download',
      path: pathname || '/cv',
      cvMethod: method,
      referrer: referrer.slice(0, 280),
    });
  } catch {
    // Silent fail
  }
}
