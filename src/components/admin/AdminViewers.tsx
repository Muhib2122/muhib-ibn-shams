/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Eye,
  Globe,
  FileDown,
  Clock,
  Search,
  Download,
  Trash2,
  Copy,
  Check,
  EyeOff,
  Monitor,
  Smartphone,
  MapPin,
  Activity,
  Users,
  RefreshCw,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { ViewerEventData } from '../../types';

interface AggregatedViewer {
  sessionId: string;
  ip: string;
  country: string;
  countryName: string;
  city: string;
  device: string;
  browser: string;
  os: string;
  referrer: string;
  firstSeen: string;
  lastSeen: string;
  visitCount: number;
  cvDownloadCount: number;
  cvMethods: string[];
  pages: string[];
  eventIds: string[];
}

function countryFlag(code?: string): string {
  const cc = String(code || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc) || cc === 'XX') return '🌍';
  return String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

function maskIp(ip: string): string {
  if (!ip || ip === 'Unknown') return 'Unknown';
  if (ip.includes('.')) {
    const parts = ip.split('.');
    if (parts.length === 4) return `${parts[0]}.${parts[1]}.•••.•••`;
  }
  if (ip.includes(':')) {
    const parts = ip.split(':');
    return `${parts.slice(0, 2).join(':')}:••••`;
  }
  return '••••••';
}

function formatBdTime(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Dhaka',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(d);
  } catch {
    return d.toLocaleString();
  }
}

function formatRelative(iso?: string): string {
  if (!iso) return '';
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

function csvCell(val: unknown): string {
  const s = String(val ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

export default function AdminViewers() {
  const { viewers, deleteViewerEvent, refreshingAdmin, refreshAdminStore } = usePortfolio();
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'cv' | 'today'>('all');
  const [viewMode, setViewMode] = useState<'sessions' | 'events'>('sessions');
  const [maskIps, setMaskIps] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);

  const sortedEvents = useMemo<ViewerEventData[]>(() => {
    return [...viewers].sort((a, b) => {
      const ta = new Date(a.createdAt || 0).getTime();
      const tb = new Date(b.createdAt || 0).getTime();
      return tb - ta;
    });
  }, [viewers]);

  const sessions = useMemo<AggregatedViewer[]>(() => {
    const map = new Map<string, AggregatedViewer>();
    for (const ev of sortedEvents) {
      const sid = ev.sessionId || ev.id || ev.ip || 'unknown';
      const existing = map.get(sid);
      const created = ev.createdAt || new Date().toISOString();
      if (!existing) {
        map.set(sid, {
          sessionId: sid,
          ip: ev.ip || 'Unknown',
          country: (ev.country || 'XX').toUpperCase(),
          countryName: ev.countryName || ev.country || 'Unknown',
          city: ev.city || 'Unknown',
          device: ev.device || 'Desktop',
          browser: ev.browser || 'Unknown',
          os: ev.os || 'Unknown',
          referrer: ev.referrer || '',
          firstSeen: created,
          lastSeen: created,
          visitCount: ev.eventType === 'visit' ? 1 : 0,
          cvDownloadCount: ev.eventType === 'cv_download' ? 1 : 0,
          cvMethods: ev.cvMethod ? [ev.cvMethod] : [],
          pages: ev.path ? [ev.path] : [],
          eventIds: ev.id ? [ev.id] : [],
        });
      } else {
        if (new Date(created).getTime() > new Date(existing.lastSeen).getTime()) {
          existing.lastSeen = created;
        }
        if (new Date(created).getTime() < new Date(existing.firstSeen).getTime()) {
          existing.firstSeen = created;
        }
        if (ev.eventType === 'visit') existing.visitCount += 1;
        if (ev.eventType === 'cv_download') {
          existing.cvDownloadCount += 1;
          if (ev.cvMethod && !existing.cvMethods.includes(ev.cvMethod)) {
            existing.cvMethods.push(ev.cvMethod);
          }
        }
        if (ev.path && !existing.pages.includes(ev.path)) {
          existing.pages.push(ev.path);
        }
        if (ev.id) existing.eventIds.push(ev.id);
        if (!existing.referrer && ev.referrer) existing.referrer = ev.referrer;
        if (existing.ip === 'Unknown' && ev.ip && ev.ip !== 'Unknown') existing.ip = ev.ip;
        if (existing.country === 'XX' && ev.country && ev.country !== 'XX') {
          existing.country = ev.country.toUpperCase();
          existing.countryName = ev.countryName || ev.country;
        }
        if (existing.city === 'Unknown' && ev.city && ev.city !== 'Unknown') existing.city = ev.city;
      }
    }
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime()
    );
  }, [sortedEvents]);

  const todayStart = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  }, []);

  const stats = useMemo(() => {
    const totalVisits = sortedEvents.filter((e) => e.eventType === 'visit').length;
    const totalDownloads = sortedEvents.filter((e) => e.eventType === 'cv_download').length;
    const cvSessions = sessions.filter((s) => s.cvDownloadCount > 0).length;
    const countries = new Set(
      sessions.map((s) => s.country).filter((c) => c && c !== 'XX')
    );
    const todaySessions = sessions.filter(
      (s) => new Date(s.lastSeen).getTime() >= todayStart
    ).length;
    return {
      uniqueViewers: sessions.length,
      totalVisits,
      totalDownloads,
      cvSessions,
      countryCount: countries.size,
      todaySessions,
    };
  }, [sessions, sortedEvents, todayStart]);

  const filteredSessions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sessions.filter((s) => {
      if (filterMode === 'cv' && s.cvDownloadCount === 0) return false;
      if (filterMode === 'today' && new Date(s.lastSeen).getTime() < todayStart) return false;
      if (!q) return true;
      return (
        s.ip.toLowerCase().includes(q) ||
        s.country.toLowerCase().includes(q) ||
        s.countryName.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.browser.toLowerCase().includes(q) ||
        s.device.toLowerCase().includes(q) ||
        s.pages.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [sessions, search, filterMode, todayStart]);

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sortedEvents.filter((e) => {
      if (filterMode === 'cv' && e.eventType !== 'cv_download') return false;
      if (filterMode === 'today' && new Date(e.createdAt).getTime() < todayStart) return false;
      if (!q) return true;
      return (
        (e.ip || '').toLowerCase().includes(q) ||
        (e.country || '').toLowerCase().includes(q) ||
        (e.countryName || '').toLowerCase().includes(q) ||
        (e.city || '').toLowerCase().includes(q) ||
        (e.path || '').toLowerCase().includes(q)
      );
    });
  }, [sortedEvents, search, filterMode, todayStart]);

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(key);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const handleDeleteSession = async (session: AggregatedViewer) => {
    if (!session.eventIds.length) return;
    setDeletingKey(session.sessionId);
    try {
      for (const id of session.eventIds) {
        await deleteViewerEvent(id);
      }
    } finally {
      setDeletingKey(null);
    }
  };

  const handleDeleteSingleEvent = async (id?: string) => {
    if (!id) return;
    setDeletingKey(id);
    try {
      await deleteViewerEvent(id);
    } finally {
      setDeletingKey(null);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Country',
      'Country Code',
      'City',
      'IP Address',
      'Last Seen (BDT)',
      'First Seen (BDT)',
      'Visits',
      'CV Downloaded',
      'CV Download Count',
      'CV Methods',
      'Pages Viewed',
      'Device',
      'Browser',
      'OS',
      'Referrer',
    ];
    const rows = filteredSessions.map((s) =>
      [
        s.countryName,
        s.country,
        s.city,
        s.ip,
        formatBdTime(s.lastSeen),
        formatBdTime(s.firstSeen),
        s.visitCount,
        s.cvDownloadCount > 0 ? 'YES' : 'NO',
        s.cvDownloadCount,
        s.cvMethods.join('; '),
        s.pages.join('; '),
        s.device,
        s.browser,
        s.os,
        s.referrer,
      ]
        .map(csvCell)
        .join(',')
    );
    const csv = [headers.map(csvCell).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio_viewers_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-medium text-[var(--accent-secondary)] uppercase tracking-wider">
            Private Portfolio Analytics
          </span>
          <h1 className="text-3xl font-bold text-white mt-1">Viewers &amp; CV Downloads</h1>
          <p className="text-sm text-gray-400 mt-1">
            See who visited your portfolio — country, IP address, exact Bangladesh time (BST), pages viewed, and whether they downloaded your CV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void refreshAdminStore()}
            disabled={refreshingAdmin}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-900 border border-gray-800 text-xs font-medium text-gray-300 hover:border-[var(--accent-border)] transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshingAdmin ? 'animate-spin' : ''}`} />
            <span>{refreshingAdmin ? 'Refreshing...' : 'Refresh'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMaskIps((m) => !m)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-900 border border-gray-800 text-xs font-medium text-gray-300 hover:border-[var(--accent-border)] transition-colors"
          >
            {maskIps ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{maskIps ? 'Show IPs' : 'Mask IPs'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredSessions.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl peaceful-btn-primary text-xs font-semibold disabled:opacity-50 keep-white"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="peaceful-card-3d rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>Unique Viewers</span>
            <Users className="w-4 h-4 text-[var(--accent-primary)]" />
          </div>
          <div className="text-3xl font-bold text-white">{stats.uniqueViewers}</div>
          <div className="text-xs text-gray-500">{stats.todaySessions} active today</div>
        </div>

        <div className="peaceful-card-3d rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>Total Page Views</span>
            <Eye className="w-4 h-4 text-[var(--accent-secondary)]" />
          </div>
          <div className="text-3xl font-bold text-white">{stats.totalVisits}</div>
          <div className="text-xs text-gray-500">No login required for visitors</div>
        </div>

        <div className="peaceful-card-3d rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>CV Downloads</span>
            <FileDown className="w-4 h-4 text-[var(--accent-secondary)]" />
          </div>
          <div className="text-3xl font-bold text-[var(--accent-secondary)]">
            {stats.totalDownloads}
          </div>
          <div className="text-xs text-gray-500">
            {stats.cvSessions} viewer{stats.cvSessions === 1 ? '' : 's'} downloaded
          </div>
        </div>

        <div className="peaceful-card-3d rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>Countries Reached</span>
            <Globe className="w-4 h-4 text-[var(--accent-primary)]" />
          </div>
          <div className="text-3xl font-bold text-white">{stats.countryCount}</div>
          <div className="text-xs text-gray-500">Detected via Vercel Edge Geo</div>
        </div>
      </div>

      {/* Filters & View Switcher */}
      <div className="peaceful-card-3d rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by country, city, IP, page or browser..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'All Viewers' },
              { id: 'cv', label: 'CV Downloaded' },
              { id: 'today', label: 'Today' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterMode(f.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                filterMode === f.id
                  ? 'peaceful-btn-primary keep-white'
                  : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-[var(--accent-border)]'
              }`}
            >
              {f.label}
            </button>
          ))}

          <div className="h-5 w-px bg-gray-700/60 mx-1 hidden sm:block" />

          <div className="inline-flex p-0.5 rounded-xl bg-gray-800 border border-gray-700">
            <button
              type="button"
              onClick={() => setViewMode('sessions')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                viewMode === 'sessions'
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Viewers</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('events')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                viewMode === 'events'
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Activity Log</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="peaceful-card-3d rounded-3xl overflow-hidden">
        {viewMode === 'sessions' ? (
          filteredSessions.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center mx-auto">
                <Eye className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-semibold text-white">No viewer records yet</h3>
              <p className="text-sm text-gray-400 max-w-md mx-auto leading-relaxed">
                Whenever someone visits your live portfolio or downloads your CV PDF, their country, IP address, timestamp, and CV status will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-800 bg-gray-950/60 text-xs uppercase tracking-wider text-gray-400">
                  <tr>
                    <th className="py-3.5 px-5">Country &amp; City</th>
                    <th className="py-3.5 px-4">IP Address</th>
                    <th className="py-3.5 px-4">Time (Bangladesh / BST)</th>
                    <th className="py-3.5 px-4">CV Download</th>
                    <th className="py-3.5 px-4">Pages &amp; Device</th>
                    <th className="py-3.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/60">
                  {filteredSessions.map((s) => (
                    <tr key={s.sessionId} className="hover:bg-gray-800/30 transition-colors align-top">
                      <td className="py-4 px-5">
                        <div className="flex items-start gap-2.5">
                          <span className="text-xl leading-none mt-0.5">{countryFlag(s.country)}</span>
                          <div>
                            <div className="font-semibold text-white">
                              {s.countryName || s.country}
                            </div>
                            <div className="text-xs text-gray-400 inline-flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3 h-3" />
                              <span>
                                {s.city || 'Unknown'} · {s.country}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <div className="inline-flex items-center gap-1.5 font-mono text-xs text-gray-200 bg-gray-800/70 px-2.5 py-1 rounded-lg border border-gray-700/70">
                          <span>{maskIps ? maskIp(s.ip) : s.ip}</span>
                          {!maskIps && s.ip !== 'Unknown' && (
                            <button
                              type="button"
                              onClick={() => handleCopy(s.sessionId, s.ip)}
                              className="text-gray-400 hover:text-[var(--accent-primary)]"
                              title="Copy IP"
                            >
                              {copiedId === s.sessionId ? (
                                <Check className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-white">
                          <Clock className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                          <span>{formatBdTime(s.lastSeen)}</span>
                        </div>
                        <div className="text-[11px] text-gray-400 mt-0.5">
                          {formatRelative(s.lastSeen)} · {s.visitCount} view{s.visitCount === 1 ? '' : 's'}
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        {s.cvDownloadCount > 0 ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--accent-sage-soft)] text-[var(--accent-secondary)] border border-[#4f7f6e]/30">
                            <FileDown className="w-3.5 h-3.5" />
                            <span>
                              Downloaded ({s.cvDownloadCount})
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs text-gray-400 bg-gray-800/70 border border-gray-700/60">
                            Not downloaded
                          </span>
                        )}
                        {s.cvMethods.length > 0 && (
                          <div className="text-[11px] text-gray-400 mt-1 uppercase font-mono">
                            {s.cvMethods.join(', ')}
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4 max-w-[260px]">
                        <div className="flex flex-wrap gap-1 mb-1.5">
                          {s.pages.slice(0, 4).map((p) => (
                            <span
                              key={p}
                              className="px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent-primary)] text-[11px] font-mono"
                            >
                              {p}
                            </span>
                          ))}
                          {s.pages.length > 4 && (
                            <span className="text-[11px] text-gray-400">+{s.pages.length - 4}</span>
                          )}
                        </div>
                        <div className="inline-flex items-center gap-1.5 text-[11px] text-gray-400">
                          {s.device === 'Mobile' ? (
                            <Smartphone className="w-3 h-3" />
                          ) : (
                            <Monitor className="w-3 h-3" />
                          )}
                          <span>
                            {s.device} · {s.browser} ({s.os})
                          </span>
                        </div>
                      </td>

                      <td className="py-4 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => void handleDeleteSession(s)}
                          disabled={deletingKey === s.sessionId}
                          className="p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-500/10 transition-colors disabled:opacity-40"
                          title="Delete viewer session logs"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : filteredEvents.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-400">No activity events found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-800 bg-gray-950/60 text-xs uppercase tracking-wider text-gray-400">
                <tr>
                  <th className="py-3.5 px-5">Action</th>
                  <th className="py-3.5 px-4">Country &amp; City</th>
                  <th className="py-3.5 px-4">IP Address</th>
                  <th className="py-3.5 px-4">Page</th>
                  <th className="py-3.5 px-4">Time (BST)</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {filteredEvents.map((ev) => (
                  <tr key={ev.id || `${ev.sessionId}-${ev.createdAt}`} className="hover:bg-gray-800/30 transition-colors">
                    <td className="py-3.5 px-5">
                      {ev.eventType === 'cv_download' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--accent-sage-soft)] text-[var(--accent-secondary)] border border-[#4f7f6e]/30">
                          <FileDown className="w-3.5 h-3.5" />
                          <span>CV Download{ev.cvMethod ? ` (${ev.cvMethod})` : ''}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                          <Eye className="w-3.5 h-3.5" />
                          <span>Page Visit</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-white">
                      {countryFlag(ev.country)} {ev.countryName || ev.country}{' '}
                      <span className="text-gray-400">({ev.city || 'Unknown'})</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-gray-300">
                      {maskIps ? maskIp(ev.ip) : ev.ip}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[var(--accent-primary)]">
                      {ev.path}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-gray-300">
                      {formatBdTime(ev.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => void handleDeleteSingleEvent(ev.id)}
                        disabled={deletingKey === ev.id}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-500/10 disabled:opacity-40"
                        title="Delete event"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-xs text-gray-500">
        Privacy note: Viewer IP &amp; country records are strictly private to your authenticated Admin account (<span className="font-mono">aiub58muhib@gmail.com</span>). Visitors never need Google Sign-In to browse your portfolio or download your CV.
      </p>
    </div>
  );
}
