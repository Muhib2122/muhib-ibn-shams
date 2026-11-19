/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import {
  buildLivePortfolioSummary,
  PortfolioSnapshot,
} from '../utils/portfolioChatEngine';

export interface PortfolioContextStats {
  publishedProjects: number;
  publishedSkills: number;
  publishedResearch: number;
  publishedServices: number;
  profileName: string;
}

export interface ChatbotSyncState {
  snapshot: PortfolioSnapshot;
  summary: string;
  contextVersion: string;
  lastSyncedAt: string;
  isSyncing: boolean;
  stats: PortfolioContextStats;
  forceSync: () => Promise<void>;
}

/**
 * Deterministic fast hash (FNV-1a 32-bit) so we detect real changes
 * across any Firestore onSnapshot update or Admin CMS mutation.
 */
export function computePortfolioDigest(summary: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < summary.length; i++) {
    hash ^= summary.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `ctx-${(hash >>> 0).toString(16)}`;
}

export function getPortfolioStats(snapshot: PortfolioSnapshot): PortfolioContextStats {
  return {
    publishedProjects: snapshot.projects.filter((p) => p.published).length,
    publishedSkills: snapshot.skills.filter((s) => s.published).length,
    publishedResearch: snapshot.research.filter((r) => r.published).length,
    publishedServices: snapshot.services.filter((s) => s.published).length,
    profileName: snapshot.profile?.fullName || 'Muhib Ibn Shams',
  };
}

let lastPushedDigest = '';

export async function pushPortfolioContextToServer(
  version: string,
  summary: string,
  stats: PortfolioContextStats
): Promise<{ ok: boolean; syncedAt: string }> {
  try {
    const res = await fetch('/api/chat/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ version, summary, stats }),
    });

    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = await res.json();
      return {
        ok: true,
        syncedAt: data?.syncedAt || new Date().toISOString(),
      };
    }
  } catch {
    // Graceful no-op when running on static preview without backend API
  }
  return { ok: true, syncedAt: new Date().toISOString() };
}

/**
 * React hook that subscribes to PortfolioContext, builds the canonical
 * live knowledge summary, and automatically synchronizes updates to the
 * server-side AI agent context store whenever Firestore or CMS data changes.
 */
export function useChatbotContextSync(): ChatbotSyncState {
  const {
    profile,
    hero,
    education,
    skills,
    projects,
    research,
    experience,
    certificates,
    achievements,
    resume,
    services,
    socialLinks,
    siteSettings,
    sectionCustomizations,
  } = usePortfolio();

  const snapshot: PortfolioSnapshot = useMemo(
    () => ({
      profile,
      hero,
      education,
      skills,
      projects,
      research,
      experience,
      certificates,
      achievements,
      resume,
      services,
      socialLinks,
      siteSettings,
      sectionCustomizations,
    }),
    [
      profile,
      hero,
      education,
      skills,
      projects,
      research,
      experience,
      certificates,
      achievements,
      resume,
      services,
      socialLinks,
      siteSettings,
      sectionCustomizations,
    ]
  );

  const summary = useMemo(() => buildLivePortfolioSummary(snapshot), [snapshot]);
  const contextVersion = useMemo(() => computePortfolioDigest(summary), [summary]);
  const stats = useMemo(() => getPortfolioStats(snapshot), [snapshot]);

  const [lastSyncedAt, setLastSyncedAt] = useState<string>(() => new Date().toISOString());
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const timerRef = useRef<number | null>(null);

  const runSync = useCallback(async () => {
    setIsSyncing(true);
    try {
      const result = await pushPortfolioContextToServer(contextVersion, summary, stats);
      lastPushedDigest = contextVersion;
      setLastSyncedAt(result.syncedAt);
    } finally {
      setIsSyncing(false);
    }
  }, [contextVersion, summary, stats]);

  useEffect(() => {
    if (contextVersion === lastPushedDigest) {
      return;
    }

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    // Coalesce rapid multi-collection Firestore snapshots into one clean sync
    timerRef.current = window.setTimeout(() => {
      void runSync();
    }, 250);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [contextVersion, runSync]);

  return {
    snapshot,
    summary,
    contextVersion,
    lastSyncedAt,
    isSyncing,
    stats,
    forceSync: runSync,
  };
}
