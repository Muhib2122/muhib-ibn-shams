/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  RefreshCw,
  Mail,
  CheckCircle2,
  XCircle,
  Upload,
  ShieldCheck,
  Clock,
  BookOpen,
  Linkedin,
  Send,
  Trash2,
  ExternalLink,
  AlertCircle,
  Save,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import type { SyncProposalData, SyncSettingsData } from '../../types';
import { parseBibtexToProposals, parseLinkedInCsv } from '../../utils/syncParsers';
import { FeedbackState, StatusBanner } from './AdminFeedback';

const DEFAULT_SYNC_SETTINGS: SyncSettingsData = {
  enabled: true,
  linkedinUrl: 'https://www.linkedin.com',
  researchgateUrl: 'https://www.researchgate.net',
  orcidId: '',
  authorQuery: 'Muhib Ibn Shams AIUB',
  notificationEmail: 'aiub58muhib@gmail.com',
  schedule: 'daily',
  requireEmailConfirmation: true,
};

export default function AdminSyncCenter() {
  const {
    profile,
    research,
    syncSettings,
    syncProposals,
    updateSyncSettings,
    addSyncProposal,
    updateSyncProposal,
    deleteSyncProposal,
    applySyncProposal,
  } = usePortfolio();

  const [searchParams, setSearchParams] = useSearchParams();
  const [form, setForm] = useState<SyncSettingsData>(DEFAULT_SYNC_SETTINGS);
  const [savingSettings, setSavingSettings] = useState(false);
  const [checking, setChecking] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  // Import helpers
  const [csvType, setCsvType] = useState<
    'positions' | 'education' | 'skills' | 'certifications' | 'projects' | 'profile'
  >('positions');
  const [bibtexText, setBibtexText] = useState('');
  const [importing, setImporting] = useState(false);
  const csvInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setForm({
      ...DEFAULT_SYNC_SETTINGS,
      authorQuery: profile?.fullName ? `${profile.fullName} AIUB` : DEFAULT_SYNC_SETTINGS.authorQuery,
      ...(syncSettings || {}),
      notificationEmail: syncSettings?.notificationEmail || DEFAULT_SYNC_SETTINGS.notificationEmail,
    });
  }, [syncSettings, profile?.fullName]);

  const highlightedProposalId = searchParams.get('proposal');
  const highlightedDecision = searchParams.get('decision');
  const isVerifiedRedirect = searchParams.get('verified') === '1';

  const pendingProposals = useMemo(
    () => syncProposals.filter((p) => p.status === 'pending'),
    [syncProposals]
  );
  const historyProposals = useMemo(
    () => syncProposals.filter((p) => p.status !== 'pending'),
    [syncProposals]
  );

  // If user clicked Approve/Reject inside their email and returned here after POST verification
  useEffect(() => {
    if (!highlightedProposalId || !highlightedDecision || !isVerifiedRedirect) return;
    const match = syncProposals.find((p) => p.id === highlightedProposalId);
    if (!match || match.status !== 'pending') return;

    setFeedback({
      type: 'info',
      message: `Email confirmation verified for "${match.title}". Click "${highlightedDecision === 'approve' ? 'Approve & Sync' : 'Reject'}" below to finalize.`,
    });
  }, [highlightedProposalId, highlightedDecision, isVerifiedRedirect, syncProposals]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setFeedback(null);
    try {
      await updateSyncSettings(form);
      setFeedback({ type: 'success', message: 'LinkedIn & ResearchGate sync settings saved!' });
    } catch {
      setFeedback({ type: 'error', message: 'Failed to save sync settings.' });
    } finally {
      setSavingSettings(false);
    }
  };

  const notifyByEmail = async (proposals: SyncProposalData[]) => {
    if (!form.requireEmailConfirmation || !form.notificationEmail.trim() || proposals.length === 0) {
      return;
    }
    try {
      const res = await fetch('/api/sync/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: form.notificationEmail.trim(),
          proposals: proposals.map((p) => ({
            id: p.id || p.externalId || `prop-${Date.now()}`,
            source: p.source,
            targetSection: p.targetSection,
            title: p.title,
            summary: p.summary,
            diffFields: p.diffFields,
          })),
        }),
      });
      const data = (await res.json()) as {
        result?: { status?: 'sent' | 'logged' | 'failed'; error?: string };
      };
      const status = data?.result?.status || 'logged';
      for (const p of proposals) {
        if (p.id) {
          await updateSyncProposal(p.id, {
            emailSentAt: new Date().toISOString(),
            emailStatus: status,
            emailError: data?.result?.error,
          });
        }
      }
      return data?.result;
    } catch {
      return { status: 'failed' as const, error: 'Could not reach /api/sync/notify endpoint.' };
    }
  };

  const handleRunSyncCheck = async () => {
    setChecking(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/sync/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orcidId: form.orcidId,
          authorQuery: form.authorQuery,
          linkedinUrl: form.linkedinUrl,
          researchgateUrl: form.researchgateUrl,
          notificationEmail: form.notificationEmail,
          existingResearchTitles: research.map((r) => r.title),
          sendEmail: form.requireEmailConfirmation,
        }),
      });

      if (!res.ok) {
        throw new Error(`Sync check returned HTTP ${res.status}`);
      }

      const data = (await res.json()) as {
        checkedAt?: string;
        emailProvider?: string;
        emailResult?: { status?: string; error?: string };
        proposals?: Array<Omit<SyncProposalData, 'id'> & { id?: string }>;
      };

      const existingKeys = new Set(
        syncProposals.map((p) => `${p.source}:${(p.externalId || p.title).toLowerCase()}`)
      );

      let addedCount = 0;
      for (const item of data.proposals || []) {
        const key = `${item.source}:${(item.externalId || item.title).toLowerCase()}`;
        if (existingKeys.has(key)) continue;
        await addSyncProposal({
          source: item.source,
          targetSection: item.targetSection,
          action: item.action || 'create',
          title: item.title,
          summary: item.summary,
          externalId: item.externalId,
          sourceUrl: item.sourceUrl,
          beforeData: null,
          proposedData: item.proposedData,
          diffFields: item.diffFields || Object.keys(item.proposedData || {}),
          status: 'pending',
          emailSentAt: data.emailResult?.status === 'sent' ? new Date().toISOString() : undefined,
          emailStatus:
            data.emailResult?.status === 'sent'
              ? 'sent'
              : data.emailResult?.status === 'logged'
              ? 'logged'
              : 'skipped',
          emailError: data.emailResult?.error,
        });
        addedCount++;
      }

      const summaryMsg =
        addedCount > 0
          ? `Found ${addedCount} new candidate update${addedCount > 1 ? 's' : ''}! Queued for your confirmation${
              data.emailResult?.status === 'sent' ? ' and emailed to you.' : '.'
            }`
          : 'No new unimported publications found right now. You can also import LinkedIn CSV or ResearchGate BibTeX below.';

      await updateSyncSettings({
        lastCheckedAt: data.checkedAt || new Date().toISOString(),
        lastCheckSummary: summaryMsg,
      });

      setFeedback({
        type: data.emailResult?.status === 'logged' && addedCount > 0 ? 'info' : 'success',
        message:
          data.emailResult?.status === 'logged' && addedCount > 0
            ? `${summaryMsg} (Note: Add RESEND_API_KEY or SMTP creds in Vercel to send live emails.)`
            : summaryMsg,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Sync check failed. Please verify API endpoint.',
      });
    } finally {
      setChecking(false);
    }
  };

  const handleSendTestEmail = async () => {
    setTestingEmail(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/sync/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: form.notificationEmail.trim(),
          isTest: true,
        }),
      });
      const data = (await res.json()) as {
        emailProvider?: string;
        result?: { status?: string; error?: string };
      };
      if (data?.result?.status === 'sent') {
        setFeedback({
          type: 'success',
          message: `Test confirmation email sent via ${data.emailProvider} to ${form.notificationEmail}!`,
        });
      } else if (data?.result?.status === 'logged') {
        setFeedback({
          type: 'info',
          message:
            'Dry-run succeeded! To deliver real emails, add RESEND_API_KEY (or SMTP_HOST, SMTP_USER, SMTP_PASS) in Vercel Environment Variables.',
        });
      } else {
        setFeedback({
          type: 'error',
          message: data?.result?.error || 'Could not send test confirmation email.',
        });
      }
    } catch {
      setFeedback({ type: 'error', message: 'Network error calling /api/sync/notify.' });
    } finally {
      setTestingEmail(false);
    }
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setFeedback(null);
    try {
      const text = await file.text();
      const parsed = parseLinkedInCsv(csvType, text, form.linkedinUrl);
      if (parsed.length === 0) {
        setFeedback({
          type: 'error',
          message: `No valid rows found for LinkedIn "${csvType}" CSV. Check the column headers and try again.`,
        });
        return;
      }

      const created: SyncProposalData[] = [];
      for (const p of parsed.slice(0, 20)) {
        const id = await addSyncProposal(p);
        created.push({ ...p, id });
      }
      const emailRes = await notifyByEmail(created);
      setFeedback({
        type: 'success',
        message: `Queued ${created.length} LinkedIn "${csvType}" item${created.length > 1 ? 's' : ''} for approval! ${
          emailRes?.status === 'sent'
            ? 'Confirmation email sent.'
            : 'Approve them below to push live to Portfolio & CV PDF.'
        }`,
      });
    } catch {
      setFeedback({ type: 'error', message: 'Failed to parse LinkedIn CSV file.' });
    } finally {
      setImporting(false);
      if (csvInputRef.current) csvInputRef.current.value = '';
    }
  };

  const handleImportBibtex = async () => {
    if (!bibtexText.trim()) return;
    setImporting(true);
    setFeedback(null);
    try {
      const parsed = parseBibtexToProposals(bibtexText, 'researchgate', form.researchgateUrl);
      if (parsed.length === 0) {
        setFeedback({
          type: 'error',
          message: 'No valid BibTeX entries (@article, @inproceedings, etc.) found.',
        });
        return;
      }
      const created: SyncProposalData[] = [];
      for (const p of parsed.slice(0, 15)) {
        const id = await addSyncProposal(p);
        created.push({ ...p, id });
      }
      setBibtexText('');
      const emailRes = await notifyByEmail(created);
      setFeedback({
        type: 'success',
        message: `Queued ${created.length} ResearchGate paper${created.length > 1 ? 's' : ''} for confirmation! ${
          emailRes?.status === 'sent'
            ? 'Confirmation email sent.'
            : 'Review & approve below to update Research page & CV PDF.'
        }`,
      });
    } catch {
      setFeedback({ type: 'error', message: 'Failed to import BibTeX entries.' });
    } finally {
      setImporting(false);
    }
  };

  const handleApprove = async (proposal: SyncProposalData) => {
    if (!proposal.id) return;
    setProcessingId(proposal.id);
    setFeedback(null);
    try {
      await applySyncProposal(proposal);
      if (highlightedProposalId === proposal.id) {
        setSearchParams({});
      }
      setFeedback({
        type: 'success',
        message: `Approved & synced "${proposal.title}" to live Portfolio, AI Chatbot & auto-generated CV PDF!`,
      });
    } catch {
      setFeedback({ type: 'error', message: `Failed to apply "${proposal.title}".` });
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (proposal: SyncProposalData) => {
    if (!proposal.id) return;
    setProcessingId(proposal.id);
    setFeedback(null);
    try {
      await updateSyncProposal(proposal.id, {
        status: 'rejected',
        reviewedAt: new Date().toISOString(),
      });
      if (highlightedProposalId === proposal.id) {
        setSearchParams({});
      }
      setFeedback({ type: 'info', message: `Rejected "${proposal.title}". Live portfolio unchanged.` });
    } catch {
      setFeedback({ type: 'error', message: 'Failed to reject proposal.' });
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="max-w-6xl space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">
            Approval-Gated Auto-Sync Engine
          </span>
          <h1 className="text-3xl font-extrabold text-white mt-1">
            LinkedIn & ResearchGate Sync Center
          </h1>
          <p className="text-sm text-gray-400 mt-1 max-w-2xl">
            Every update detected from LinkedIn, ResearchGate, ORCID, or webhook is queued for confirmation and emailed to you first. Nothing changes on your live portfolio or CV PDF until you approve.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleRunSyncCheck}
            disabled={checking}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold shadow-lg shadow-blue-600/25 keep-white disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
            <span>{checking ? 'Checking...' : 'Check Updates Now'}</span>
          </button>
          <button
            type="button"
            onClick={handleSendTestEmail}
            disabled={testingEmail}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-gray-900 hover:bg-gray-800 text-gray-200 border border-gray-800 text-sm font-medium disabled:opacity-60"
          >
            <Send className="w-4 h-4 text-cyan-400" />
            <span>{testingEmail ? 'Sending...' : 'Test Email'}</span>
          </button>
        </div>
      </div>

      <StatusBanner feedback={feedback} onClose={() => setFeedback(null)} />

      {/* Pending Approvals Queue */}
      <section className="p-6 sm:p-8 rounded-3xl bg-gray-900 border border-gray-800 space-y-5 shadow-xl">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-bold text-white">
              Pending Confirmations ({pendingProposals.length})
            </h2>
          </div>
          {syncSettings?.lastCheckedAt && (
            <span className="text-xs font-mono text-gray-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              Last check: {new Date(syncSettings.lastCheckedAt).toLocaleString()}
            </span>
          )}
        </div>

        {pendingProposals.length === 0 ? (
          <div className="p-8 rounded-2xl bg-gray-950 border border-gray-800 text-center space-y-1.5">
            <p className="text-sm font-semibold text-gray-200">No pending sync updates right now.</p>
            <p className="text-xs text-gray-400">
              Click &ldquo;Check Updates Now&rdquo;, import a LinkedIn CSV / ResearchGate BibTeX below, or connect a webhook to `/api/sync/webhook`.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingProposals.map((p) => {
              const isHighlighted = highlightedProposalId === p.id;
              return (
                <div
                  key={p.id}
                  className={`p-5 rounded-2xl border space-y-4 transition-all ${
                    isHighlighted
                      ? 'bg-blue-950/35 border-blue-500 ring-2 ring-blue-500/30'
                      : 'bg-gray-950 border-gray-800'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                        <span className="px-2.5 py-0.5 rounded-full uppercase bg-blue-500/15 text-blue-400 border border-blue-500/30 font-bold">
                          {p.source}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-gray-900 text-gray-300 border border-gray-700">
                          {p.action} → {p.targetSection}
                        </span>
                        {p.emailStatus && (
                          <span
                            className={`px-2 py-0.5 rounded-full border ${
                              p.emailStatus === 'sent'
                                ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
                                : p.emailStatus === 'logged'
                                ? 'text-amber-400 border-amber-500/30 bg-amber-500/10'
                                : 'text-gray-400 border-gray-700'
                            }`}
                          >
                            Email: {p.emailStatus}
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-bold text-white">{p.title}</h3>
                      <p className="text-sm text-gray-300">{p.summary}</p>
                      {p.sourceUrl && (
                        <a
                          href={p.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-mono text-cyan-400 hover:underline"
                        >
                          <span>View Source</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={processingId === p.id}
                        onClick={() => void handleApprove(p)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors disabled:opacity-50 keep-white"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Approve &amp; Sync</span>
                      </button>
                      <button
                        type="button"
                        disabled={processingId === p.id}
                        onClick={() => void handleReject(p)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-600/15 hover:bg-red-600/25 text-red-400 border border-red-500/30 text-xs font-bold transition-colors disabled:opacity-50"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>

                  {/* Preview fields */}
                  <div className="p-3.5 rounded-xl bg-gray-900/90 border border-gray-800 text-xs font-mono text-gray-300 overflow-x-auto">
                    {JSON.stringify(p.proposedData, null, 2)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Import Tools: LinkedIn CSV & ResearchGate BibTeX */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="p-6 rounded-3xl bg-gray-900 border border-gray-800 space-y-4">
          <div className="flex items-center gap-2.5">
            <Linkedin className="w-5 h-5 text-blue-400" />
            <h2 className="text-lg font-bold text-white">LinkedIn CSV Data Import</h2>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            LinkedIn blocks automated scraping. Export your official LinkedIn data (Settings → Data Privacy → Get a copy of your data), upload a CSV below, and we&rsquo;ll queue items for email confirmation before updating your site & CV.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={csvType}
              onChange={(e) => setCsvType(e.target.value as typeof csvType)}
              className="px-4 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-sm text-white focus:outline-none focus:border-blue-500"
            >
              <option value="positions">Positions.csv (Experience)</option>
              <option value="education">Education.csv (Education)</option>
              <option value="skills">Skills.csv (Skills)</option>
              <option value="certifications">Certifications.csv (Certificates)</option>
              <option value="projects">Projects.csv (Projects)</option>
              <option value="profile">Profile.csv (Bio & Headline)</option>
            </select>

            <input
              ref={csvInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleCsvUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={importing}
              onClick={() => csvInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 text-sm font-semibold"
            >
              <Upload className="w-4 h-4" />
              <span>Upload CSV</span>
            </button>
          </div>
        </section>

        <section className="p-6 rounded-3xl bg-gray-900 border border-gray-800 space-y-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-white">ResearchGate / BibTeX Import</h2>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            Paste exported BibTeX citation(s) from ResearchGate, Google Scholar, or IEEE Xplore. New papers are queued for your email approval before appearing on `/research` and your CV PDF.
          </p>
          <textarea
            rows={4}
            value={bibtexText}
            onChange={(e) => setBibtexText(e.target.value)}
            placeholder="@article{muhib2026, title={Smart Microgrid Integration}, author={Muhib Ibn Shams}, journal={IEEE Access}, year={2026}, doi={10.1109/...}}"
            className="w-full p-3 rounded-xl bg-gray-950 border border-gray-800 text-xs font-mono text-gray-200 focus:outline-none focus:border-cyan-500"
          />
          <button
            type="button"
            disabled={importing || !bibtexText.trim()}
            onClick={handleImportBibtex}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold disabled:opacity-50 keep-white"
          >
            <Upload className="w-4 h-4" />
            <span>Parse &amp; Queue for Confirmation</span>
          </button>
        </section>
      </div>

      {/* Sync Settings Form */}
      <form
        onSubmit={handleSaveSettings}
        className="p-6 sm:p-8 rounded-3xl bg-gray-900 border border-gray-800 space-y-6 shadow-xl"
      >
        <div className="flex items-center gap-2.5">
          <Mail className="w-5 h-5 text-blue-400" />
          <h2 className="text-xl font-bold text-white">Sync Sources & Email Confirmation Settings</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-gray-400 uppercase">Notification Email (Required for Confirmation)</label>
            <input
              type="email"
              required
              value={form.notificationEmail}
              onChange={(e) => setForm({ ...form, notificationEmail: e.target.value })}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-gray-400 uppercase">Auto-Check Schedule</label>
            <select
              value={form.schedule}
              onChange={(e) => setForm({ ...form, schedule: e.target.value as SyncSettingsData['schedule'] })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="daily">Daily (via Vercel Cron)</option>
              <option value="weekly">Weekly</option>
              <option value="manual">Manual Trigger Only</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-gray-400 uppercase">LinkedIn Profile URL</label>
            <input
              type="url"
              value={form.linkedinUrl}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              placeholder="https://www.linkedin.com/in/your-handle"
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm font-mono focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-gray-400 uppercase">ResearchGate Profile URL</label>
            <input
              type="url"
              value={form.researchgateUrl}
              onChange={(e) => setForm({ ...form, researchgateUrl: e.target.value })}
              placeholder="https://www.researchgate.net/profile/Your-Name"
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm font-mono focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-gray-400 uppercase">ORCID iD (Optional — Best Auto-Sync)</label>
            <input
              type="text"
              value={form.orcidId}
              onChange={(e) => setForm({ ...form, orcidId: e.target.value })}
              placeholder="0000-0002-1825-0097"
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm font-mono focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-gray-400 uppercase">Scholarly Author Search Query (OpenAlex)</label>
            <input
              type="text"
              value={form.authorQuery}
              onChange={(e) => setForm({ ...form, authorQuery: e.target.value })}
              placeholder="Muhib Ibn Shams AIUB"
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2">
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.enabled}
              onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
              className="w-5 h-5 rounded text-blue-600"
            />
            <span className="text-sm font-medium text-white">Enable Auto-Sync Checks</span>
          </label>

          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.requireEmailConfirmation}
              onChange={(e) => setForm({ ...form, requireEmailConfirmation: e.target.checked })}
              className="w-5 h-5 rounded text-emerald-600"
            />
            <span className="text-sm font-medium text-white">Always Require Email Confirmation Before Publishing</span>
          </label>
        </div>

        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-200 text-xs flex items-start gap-2.5 leading-relaxed">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-400" />
          <span>
            For live email delivery, configure <code className="font-mono">RESEND_API_KEY</code> (or <code className="font-mono">SMTP_HOST</code>, <code className="font-mono">SMTP_USER</code>, <code className="font-mono">SMTP_PASS</code>), <code className="font-mono">SYNC_CONFIRMATION_EMAIL</code>, and <code className="font-mono">SYNC_TOKEN_SECRET</code> in Vercel Environment Variables. For automated LinkedIn pushes (Zapier/Make/n8n), POST to <code className="font-mono">/api/sync/webhook</code> with Bearer <code className="font-mono">SYNC_WEBHOOK_SECRET</code>.
          </span>
        </div>

        <button
          type="submit"
          disabled={savingSettings}
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/25 keep-white disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          <span>{savingSettings ? 'Saving...' : 'Save Sync Configuration'}</span>
        </button>
      </form>

      {/* Audit History */}
      {historyProposals.length > 0 && (
        <section className="p-6 rounded-3xl bg-gray-900/60 border border-gray-800 space-y-4">
          <h2 className="text-lg font-bold text-white">Sync Audit History</h2>
          <div className="space-y-2">
            {historyProposals.slice(0, 15).map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-xl bg-gray-950 border border-gray-800 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`px-2 py-0.5 rounded-full font-mono uppercase ${
                      item.status === 'applied' || item.status === 'approved'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-red-500/15 text-red-400'
                    }`}
                  >
                    {item.status}
                  </span>
                  <span className="font-semibold text-white truncate">{item.title}</span>
                  <span className="font-mono text-gray-500 hidden sm:inline">
                    ({item.source} → {item.targetSection})
                  </span>
                </div>
                {item.id && (
                  <button
                    type="button"
                    onClick={() => void deleteSyncProposal(item.id!)}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-gray-800 self-end sm:self-center"
                    title="Delete history item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
