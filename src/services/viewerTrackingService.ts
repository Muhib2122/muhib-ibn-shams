/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { ViewerEventData } from '../types';

const SESSION_KEY = 'mis_viewer_sid_v1';
const GEO_CACHE_KEY = 'mis_viewer_geo_v1';
const LAST_HIT_KEY = 'mis_viewer_last_hit_v1';

interface GeoPayload {
  ip: string;
  country: string;
  countryName: string;
  city: string;
  region?: string;
  device: string;
  browser: string;
  os?: string;
  userAgent?: string;
  serverTime?: string;
}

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

async function resolveGeoInfo(): Promise<GeoPayload> {
  try {
    const cached = sessionStorage.getItem(GEO_CACHE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached) as GeoPayload;
      if (parsed?.ip && parsed?.country) return parsed;
    }
  } catch {
    // Ignore storage read issues
  }

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3500);
    const res = await fetch('/api/geo', {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (res.ok) {
      const data = (await res.json()) as Partial<GeoPayload>;
      const payload: GeoPayload = {
        ip: String(data.ip || 'Unknown').slice(0, 64),
        country: String(data.country || 'XX').toUpperCase().slice(0, 8),
        countryName: String(data.countryName || 'Unknown').slice(0, 100),
        city: String(data.city || 'Unknown').slice(0, 100),
        region: String(data.region || '').slice(0, 64),
        device: String(data.device || 'Desktop').slice(0, 32),
        browser: String(data.browser || 'Unknown').slice(0, 40),
        os: String(data.os || 'Unknown').slice(0, 40),
        userAgent: String(data.userAgent || navigator.userAgent || '').slice(0, 280),
        serverTime: data.serverTime,
      };
      try {
        sessionStorage.setItem(GEO_CACHE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore storage write issues
      }
      return payload;
    }
  } catch {
    // Fallback gracefully on local dev or network issues
  }

  return {
    ip: 'Unknown',
    country: 'XX',
    countryName: 'Unknown',
    city: 'Unknown',
    region: '',
    device: /Mobi|Android|iPhone/i.test(navigator.userAgent || '') ? 'Mobile' : 'Desktop',
    browser: 'Browser',
    os: 'Unknown',
    userAgent: String(navigator.userAgent || '').slice(0, 280),
  };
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
    // Ignore
  }
  return false;
}

function recordLastVisit(path: string): void {
  try {
    sessionStorage.setItem(LAST_HIT_KEY, JSON.stringify({ path, at: Date.now() }));
  } catch {
    // Ignore
  }
}

function buildPayload(
  eventType: 'visit' | 'cv_download',
  rawPath: string,
  geo: GeoPayload,
  cvMethod?: 'pdf' | 'print' | 'uploaded_pdf'
): Omit<ViewerEventData, 'id'> {
  const path = (rawPath && rawPath.startsWith('/') ? rawPath : `/${rawPath || ''}`).slice(0, 180);
  const referrer =
    typeof document !== 'undefined' && document.referrer
      ? document.referrer.slice(0, 280)
      : '';

  const docData: Omit<ViewerEventData, 'id'> = {
    sessionId: getOrCreateSessionId(),
    eventType,
    path,
    ip: geo.ip || 'Unknown',
    country: (geo.country || 'XX').toUpperCase(),
    countryName: geo.countryName || 'Unknown',
    city: geo.city || 'Unknown',
    region: geo.region || '',
    device: geo.device || 'Desktop',
    browser: geo.browser || 'Unknown',
    os: geo.os || 'Unknown',
    referrer,
    userAgent: geo.userAgent || '',
    createdAt: geo.serverTime || new Date().toISOString(),
    timestamp: serverTimestamp(),
  };

  if (cvMethod) {
    docData.cvMethod = cvMethod;
  }
  return docData;
}

/**
 * Logs an anonymous portfolio page visit (NO Google Auth required).
 * Fails silently so public visitors never see errors or auth prompts.
 */
export async function trackPortfolioVisit(pathname: string): Promise<void> {
  if (typeof window === 'undefined') return;
  if (pathname.startsWith('/admin')) return;
  if (shouldSkipDuplicateVisit(pathname)) return;
  recordLastVisit(pathname);

  try {
    const geo = await resolveGeoInfo();
    if (geo.device === 'Bot') return;
    await addDoc(collection(db, 'portfolioViewers'), buildPayload('visit', pathname, geo));
  } catch {
    // Silent: analytics must never disrupt public visitor experience
  }
}

/**
 * Logs a CV download / print / uploaded PDF open event (NO Google Auth required).
 */
export async function trackCvDownload(
  method: 'pdf' | 'print' | 'uploaded_pdf',
  pathname = '/cv'
): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const geo = await resolveGeoInfo();
    await addDoc(
      collection(db, 'portfolioViewers'),
      buildPayload('cv_download', pathname, geo, method)
    );
  } catch {
    // Silent fail
  }
}
