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
  Link2,
  FilePlus2,
  Database,
  Pencil,
  Rss,
  Copy,
  Check,
  Eye,
  Github,
  Sparkles,
  CheckCheck,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import type { SyncProposalData, SyncSettingsData, SyncTargetSection } from '../../types';
import {
  annotateDuplicateProposals,
  parseBibtexToProposals,
  parseLinkedInCsv,
} from '../../utils/syncParsers';
import { FeedbackState, StatusBanner } from './AdminFeedback';
import PendingProposalEditor from './PendingProposalEditor';
import { getStoreApiBase } from '../../services/freeStoreClient';

const DEFAULT_SYNC_SETTINGS: SyncSettingsData = {
  enabled: true,
  linkedinUrl: 'https://www.linkedin.com/in/muhib-ibn-shams-main',
  researchgateUrl: 'https://www.researchgate.net',
  orcidId: '',
  githubUsername: 'Muhib2122',
  authorQuery: 'Muhib Ibn Shams AIUB',
  rssFeedUrl: '',
  notificationEmail: 'aiub58muhib@gmail.com',
  schedule: 'daily',
  requireEmailConfirmation: true,
};

const WEBHOOK_ENDPOINT = 'https://muhib-ibn-shams.vercel.app/api/sync/webhook';

export default function AdminSyncCenter() {
  const {
    profile,
    education,
    skills,
    projects,
    research,
    experience,
    certificates,
    achievements,
    highlights,
    syncSettings,
    syncProposals,
    refreshingAdmin,
    refreshAdminStore,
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
  const [bulkBusy, setBulkBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copiedWebhook, setCopiedWebhook] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [blobConfigured, setBlobConfigured] = useState<boolean | 'checking'>('checking');
  const [emailProvider, setEmailProvider] = useState<'resend' | 'smtp' | 'none' | 'checking'>('checking');
  const [connectorStats, setConnectorStats] = useState<{
    github?: { configured: boolean; found: number; handle?: string };
    rss?: { configured: boolean; found: number };
    orcid?: { configured: boolean; found: number };
    researchgate?: { configured: boolean; found: number; mode?: string };
    linkedin?: { configured: boolean; mode?: string };
  } | null>(null);

  // Link & Quick Post sync helpers (all 8 sections + live preview + image support)
  const [linkUrl, setLinkUrl] = useState('');
  const [linkSection, setLinkSection] = useState<'auto' | SyncTargetSection>('auto');
  const [linkBusy, setLinkBusy] = useState(false);
  const [linkPreview, setLinkPreview] = useState<Array<Omit<SyncProposalData, 'id'> & { id?: string }>>([]);
  const [postTitle, setPostTitle] = useState('');
  const [postText, setPostText] = useState('');
  const [postSourceUrl, setPostSourceUrl] = useState('');
  const [postImageUrl, setPostImageUrl] = useState('');
  const [postSection, setPostSection] = useState<'auto' | SyncTargetSection>('auto');
  const [postBusy, setPostBusy] = useState(false);

  // Import helpers
  const [csvType, setCsvType] = useState<
    'positions' | 'education' | 'skills' | 'certifications' | 'projects' | 'profile' | 'shares'
  >('shares');
  const [bibtexText, setBibtexText] = useState('');
  const [importing, setImporting] = useState(false);
  const csvInputRef = useRef<HTMLInputElement>(null);

  const syncApiBase = getStoreApiBase();

  useEffect(() => {
    let active = true;
    fetch(`${syncApiBase}/api/health`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { emailProvider?: 'resend' | 'smtp' | 'none'; blobConfigured?: boolean }) => {
        if (!active) return;
        setEmailProvider(d?.emailProvider || 'none');
        setBlobConfigured(Boolean(d?.blobConfigured));
      })
      .catch(() => {
        if (!active) return;
        setEmailProvider('none');
        setBlobConfigured(false);
      });

    return () => {
      active = false;
    };
  }, [syncApiBase]);

  useEffect(() => {
    setForm({
      ...DEFAULT_SYNC_SETTINGS,
      authorQuery: profile?.fullName ? `${profile.fullName} AIUB` : DEFAULT_SYNC_SETTINGS.authorQuery,
      ...(syncSettings || {}),
      githubUsername: syncSettings?.githubUsername || DEFAULT_SYNC_SETTINGS.githubUsername,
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
      setFeedback({
        type: 'success',
        message: 'LinkedIn & ResearchGate sync settings saved to free cloud storage!',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to save sync settings.',
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const runLinkExtraction = async (previewOnly: boolean) => {
    if (!linkUrl.trim()) return;
    setLinkBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`${syncApiBase}/api/sync/from-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: linkUrl.trim(),
          targetSection: linkSection === 'auto' ? undefined : linkSection,
          notificationEmail: form.notificationEmail.trim(),
          sendEmail: !previewOnly && form.requireEmailConfirmation,
          previewOnly,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        blockedReason?: string;
        emailResult?: { status?: string; provider?: string; error?: string };
        proposals?: Array<Omit<SyncProposalData, 'id'> & { id?: string }>;
      };

      if (!res.ok || !data.ok || !data.proposals?.length) {
        setLinkPreview([]);
        setFeedback({
          type: 'info',
          message:
            data.blockedReason ||
            data.error ||
            'Could not extract details from that link. Use the Quick Smart Input box beside it!',
        });
        return;
      }

      const annotated = annotateDuplicateProposals(data.proposals, {
        profile,
        education,
        skills,
        projects,
        research,
        experience,
        certificates,
        achievements,
        highlights,
      });

      if (previewOnly) {
        setLinkPreview(annotated);
        setFeedback({
          type: 'success',
          message: `Live preview extracted ${annotated.length} item${annotated.length > 1 ? 's' : ''}! Click "Queue & Email" to confirm.`,
        });
        return;
      }

      let savedCount = 0;
      let saveFailed = false;
      for (const item of annotated) {
        try {
          await addSyncProposal({
            id: item.id,
            source: item.source,
            targetSection: item.targetSection,
            action: item.action || 'create',
            title: item.title,
            summary: item.summary,
            externalId: item.externalId,
            sourceUrl: item.sourceUrl,
            beforeData: item.beforeData || null,
            proposedData: item.proposedData,
            diffFields: item.diffFields || [],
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
          savedCount++;
        } catch {
          saveFailed = true;
        }
      }

      setLinkUrl('');
      setLinkPreview([]);
      const emailNote =
        data.emailResult?.status === 'sent'
          ? `Confirmation email sent to ${form.notificationEmail}!`
          : `Email status: ${data.emailResult?.status || 'skipped'}.`;

      if (saveFailed) {
        setFeedback({
          type: 'info',
          message: `Found "${data.proposals[0].title}". ${emailNote} (Cloud queue save failed — please click Refresh and retry.)`,
        });
      } else {
        setFeedback({
          type: 'success',
          message: `Queued ${savedCount} update${savedCount > 1 ? 's' : ''} from link! ${emailNote}`,
        });
      }
    } catch {
      setFeedback({ type: 'error', message: 'Network error calling /api/sync/from-link.' });
    } finally {
      setLinkBusy(false);
    }
  };

  const handleSyncFromLink = async (e: React.FormEvent) => {
    e.preventDefault();
    await runLinkExtraction(false);
  };

  const handleQuickPostSync = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim() && !postText.trim()) return;
    setPostBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`${syncApiBase}/api/sync/from-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: postSourceUrl.trim(),
          imageUrl: postImageUrl.trim(),
          manualTitle: postTitle.trim(),
          manualText: postText.trim(),
          targetSection: postSection === 'auto' ? undefined : postSection,
          notificationEmail: form.notificationEmail.trim(),
          sendEmail: form.requireEmailConfirmation,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        emailResult?: { status?: string; error?: string };
        proposals?: Array<Omit<SyncProposalData, 'id'> & { id?: string }>;
      };

      if (!res.ok || !data.ok || !data.proposals?.length) {
        setFeedback({ type: 'error', message: data.error || 'Could not queue post draft.' });
        return;
      }

      const [item] = annotateDuplicateProposals([data.proposals[0]], {
        profile,
        education,
        skills,
        projects,
        research,
        experience,
        certificates,
        achievements,
        highlights,
      });
      let saveFailed = false;
      try {
        await addSyncProposal({
          id: item.id,
          source: item.source,
          targetSection: item.targetSection,
          action: item.action || 'create',
          title: item.title,
          summary: item.summary,
          externalId: item.externalId,
          sourceUrl: item.sourceUrl,
          beforeData: item.beforeData || null,
          proposedData: item.proposedData,
          diffFields: item.diffFields || [],
          status: 'pending',
          emailSentAt: data.emailResult?.status === 'sent' ? new Date().toISOString() : undefined,
          emailStatus: data.emailResult?.status === 'sent' ? 'sent' : 'skipped',
          emailError: data.emailResult?.error,
        });
      } catch {
        saveFailed = true;
      }

      setPostTitle('');
      setPostText('');
      setPostSourceUrl('');
      setPostImageUrl('');

      const emailNote =
        data.emailResult?.status === 'sent'
          ? `Confirmation email sent to ${form.notificationEmail}!`
          : `Email status: ${data.emailResult?.status || 'skipped'}.`;

      setFeedback({
        type: saveFailed ? 'info' : 'success',
        message: saveFailed
          ? `Prepared "${item.title}". ${emailNote} (Cloud queue save failed — please click Refresh and retry.)`
          : `Queued "${item.title}" for confirmation! ${emailNote}`,
      });
    } catch {
      setFeedback({ type: 'error', message: 'Network error queueing post draft.' });
    } finally {
      setPostBusy(false);
    }
  };

  const notifyByEmail = async (proposals: SyncProposalData[]) => {
    if (!form.requireEmailConfirmation || !form.notificationEmail.trim() || proposals.length === 0) {
      return;
    }
    try {
      const res = await fetch(`${syncApiBase}/api/sync/notify`, {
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
      const res = await fetch(`${syncApiBase}/api/sync/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orcidId: form.orcidId,
          githubUsername: form.githubUsername || 'Muhib2122',
          authorQuery: form.authorQuery,
          linkedinUrl: form.linkedinUrl,
          researchgateUrl: form.researchgateUrl,
          rssFeedUrl: form.rssFeedUrl,
          notificationEmail: form.notificationEmail,
          existingResearchTitles: research.map((r) => r.title),
          existingProjectTitles: projects.map((p) => p.title),
          existingGithubUrls: projects.map((p) => p.githubUrl || '').filter(Boolean),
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
        connectors?: typeof connectorStats;
        proposals?: Array<Omit<SyncProposalData, 'id'> & { id?: string }>;
      };

      if (data.connectors) setConnectorStats(data.connectors);

      const existingKeys = new Set(
        syncProposals.map((p) => `${p.source}:${(p.externalId || p.title).toLowerCase()}`)
      );

      const annotatedRun = annotateDuplicateProposals(data.proposals || [], {
        profile,
        education,
        skills,
        projects,
        research,
        experience,
        certificates,
        achievements,
        highlights,
      });

      let addedCount = 0;
      let dbFailed = false;
      for (const item of annotatedRun) {
        const key = `${item.source}:${(item.externalId || item.title).toLowerCase()}`;
        if (existingKeys.has(key)) continue;
        try {
          await addSyncProposal({
            id: item.id,
            source: item.source,
            targetSection: item.targetSection,
            action: item.action || 'create',
            title: item.title,
            summary: item.summary,
            externalId: item.externalId,
            sourceUrl: item.sourceUrl,
            beforeData: item.beforeData || null,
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
        } catch {
          dbFailed = true;
        }
        addedCount++;
      }

      const summaryMsg =
        addedCount > 0
          ? `Found ${addedCount} new candidate update${addedCount > 1 ? 's' : ''} (GitHub, RSS, ORCID & Scholarly)!${
              data.emailResult?.status === 'sent' ? ` Confirmation email sent to ${form.notificationEmail}.` : ''
            }`
          : 'Live check complete across GitHub, RSS, ORCID & OpenAlex — portfolio is already up to date! Paste a DOI/link, LinkedIn text, or CSV below anytime.';

      try {
        await updateSyncSettings({
          lastCheckedAt: data.checkedAt || new Date().toISOString(),
          lastCheckSummary: summaryMsg,
        });
      } catch {
        dbFailed = true;
      }

      setFeedback({
        type: dbFailed ? 'info' : data.emailResult?.status === 'logged' && addedCount > 0 ? 'info' : 'success',
        message: dbFailed
          ? `${summaryMsg} (Cloud history save failed — please click Refresh and retry.)`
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
      const res = await fetch(`${syncApiBase}/api/sync/notify`, {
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

  const handleApproveAllPending = async () => {
    if (pendingProposals.length === 0) return;
    setBulkBusy(true);
    setFeedback(null);
    let done = 0;
    try {
      for (const prop of pendingProposals) {
        await applySyncProposal(prop);
        done++;
      }
      setSearchParams({});
      setFeedback({
        type: 'success',
        message: `Published all ${done} updates to live Portfolio, Chatbot & auto-generated Resume PDF!`,
      });
    } catch {
      setFeedback({
        type: 'error',
        message: `Published ${done} of ${pendingProposals.length} updates before encountering an error.`,
      });
    } finally {
      setBulkBusy(false);
    }
  };

  const handleRejectAllPending = async () => {
    if (pendingProposals.length === 0) return;
    setBulkBusy(true);
    setFeedback(null);
    let rejected = 0;
    try {
      for (const prop of pendingProposals) {
        if (!prop.id) continue;
        await updateSyncProposal(prop.id, {
          status: 'rejected',
          reviewedAt: new Date().toISOString(),
        });
        rejected++;
      }
      setSearchParams({});
      setFeedback({
        type: 'info',
        message: `Rejected ${rejected} pending item${rejected > 1 ? 's' : ''}. Live portfolio unchanged.`,
      });
    } catch {
      setFeedback({ type: 'error', message: 'Could not reject all pending items.' });
    } finally {
      setBulkBusy(false);
    }
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setFeedback(null);
    try {
      const text = await file.text();
      const parsed = annotateDuplicateProposals(
        parseLinkedInCsv(csvType, text, form.linkedinUrl),
        {
          profile,
          education,
          skills,
          projects,
          research,
          experience,
          certificates,
          achievements,
        }
      );
      if (parsed.length === 0) {
        setFeedback({
          type: 'error',
          message: `No valid rows found for LinkedIn "${csvType}" CSV. Check the column headers and try again.`,
        });
        return;
      }

      const created: SyncProposalData[] = [];
      let dbFailed = false;
      for (const p of parsed.slice(0, 20)) {
        try {
          const id = await addSyncProposal(p);
          created.push({ ...p, id });
        } catch {
          dbFailed = true;
          created.push({ ...p, id: p.externalId || `csv-${Date.now()}-${created.length}` });
        }
      }
      const emailRes = await notifyByEmail(created);
      setFeedback({
        type: dbFailed ? 'info' : 'success',
        message: dbFailed
          ? `Parsed ${created.length} LinkedIn "${csvType}" item${created.length > 1 ? 's' : ''}. Email: ${emailRes?.status || 'skipped'}. (Cloud queue save failed — please click Refresh and retry.)`
          : `Queued ${created.length} LinkedIn "${csvType}" item${created.length > 1 ? 's' : ''} for approval! ${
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
      const parsed = annotateDuplicateProposals(
        parseBibtexToProposals(bibtexText, 'researchgate', form.researchgateUrl),
        {
          profile,
          education,
          skills,
          projects,
          research,
          experience,
          certificates,
          achievements,
        }
      );
      if (parsed.length === 0) {
        setFeedback({
          type: 'error',
          message: 'No valid BibTeX entries (@article, @inproceedings, etc.) found.',
        });
        return;
      }
      const created: SyncProposalData[] = [];
      let dbFailed = false;
      for (const p of parsed.slice(0, 15)) {
        try {
          const id = await addSyncProposal(p);
          created.push({ ...p, id });
        } catch {
          dbFailed = true;
          created.push({ ...p, id: p.externalId || `bib-${Date.now()}-${created.length}` });
        }
      }
      setBibtexText('');
      const emailRes = await notifyByEmail(created);
      setFeedback({
        type: dbFailed ? 'info' : 'success',
        message: dbFailed
          ? `Parsed ${created.length} ResearchGate paper${created.length > 1 ? 's' : ''}. Email: ${emailRes?.status || 'skipped'}. (Cloud queue save failed — please click Refresh and retry.)`
          : `Queued ${created.length} ResearchGate paper${created.length > 1 ? 's' : ''} for confirmation! ${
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
            onClick={() => void refreshAdminStore()}
            disabled={refreshingAdmin}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-gray-900 hover:bg-gray-800 text-gray-200 border border-gray-800 text-sm font-medium disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${refreshingAdmin ? 'animate-spin' : ''}`} />
            <span>{refreshingAdmin ? 'Refreshing...' : 'Refresh'}</span>
          </button>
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

      {/* Live Auto-Sync Connector Telemetry Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        <div className="p-3 rounded-2xl bg-gray-900 border border-gray-800 flex items-center gap-2.5">
          <Github className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-white truncate">
              GitHub ({form.githubUsername || 'Muhib2122'})
            </div>
            <div className="text-[10px] font-mono text-gray-400 truncate">
              {connectorStats?.github ? `${connectorStats.github.found} repos scanned` : 'Ready · Auto + Cron'}
            </div>
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-gray-900 border border-gray-800 flex items-center gap-2.5">
          <Rss className="w-4 h-4 text-[var(--accent-primary)] flex-shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-white truncate">RSS / LinkedIn Feed</div>
            <div className="text-[10px] font-mono text-gray-400 truncate">
              {form.rssFeedUrl
                ? connectorStats?.rss
                  ? `${connectorStats.rss.found} feed items`
                  : 'Feed Active · Daily'
                : 'Add RSS URL below'}
            </div>
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-gray-900 border border-gray-800 flex items-center gap-2.5">
          <BookOpen className="w-4 h-4 text-cyan-400 flex-shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-white truncate">ORCID &amp; Scholarly</div>
            <div className="text-[10px] font-mono text-gray-400 truncate">
              {connectorStats?.researchgate
                ? `${connectorStats.researchgate.found + (connectorStats.orcid?.found || 0)} works matched`
                : 'OpenAlex + ORCID'}
            </div>
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-gray-900 border border-gray-800 flex items-center gap-2.5">
          <Mail className="w-4 h-4 text-blue-400 flex-shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-white truncate">
              Email Gate ({emailProvider === 'checking' ? '...' : emailProvider.toUpperCase()})
            </div>
            <div className="text-[10px] font-mono text-gray-400 truncate">
              {form.notificationEmail}
            </div>
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-gray-900 border border-gray-800 flex items-center gap-2.5 col-span-2 sm:col-span-1">
          <Database className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-white truncate">
              {blobConfigured === true ? 'Blob Sync ($0 Free)' : 'Cloud Queue'}
            </div>
            <div className="text-[10px] font-mono text-gray-400 truncate">
              {pendingProposals.length} pending · CV Auto-Sync
            </div>
          </div>
        </div>
      </div>

      {/* Pending Approvals Queue */}
      <section className="p-6 sm:p-8 rounded-3xl bg-gray-900 border border-gray-800 space-y-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-bold text-white">
              Pending Confirmations ({pendingProposals.length})
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {syncSettings?.lastCheckedAt && (
              <span className="text-xs font-mono text-gray-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Last check: {new Date(syncSettings.lastCheckedAt).toLocaleString()}
              </span>
            )}
            {pendingProposals.length > 1 && (
              <>
                <button
                  type="button"
                  disabled={bulkBusy}
                  onClick={() => void handleApproveAllPending()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold disabled:opacity-50 keep-white"
                >
                  <CheckCheck className="w-4 h-4" />
                  <span>{bulkBusy ? 'Publishing...' : `Approve All (${pendingProposals.length})`}</span>
                </button>
                <button
                  type="button"
                  disabled={bulkBusy}
                  onClick={() => void handleRejectAllPending()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-600/15 hover:bg-red-600/25 text-red-400 border border-red-500/30 text-xs font-semibold disabled:opacity-50"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Reject All</span>
                </button>
              </>
            )}
          </div>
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
                        onClick={() => setEditingId(editingId === p.id ? null : p.id || null)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 text-xs font-semibold transition-colors disabled:opacity-50"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>{editingId === p.id ? 'Close Editor' : 'Edit'}</span>
                      </button>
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

                  {editingId === p.id ? (
                    <PendingProposalEditor
                      proposal={p}
                      busy={processingId === p.id}
                      onCancel={() => setEditingId(null)}
                      onSave={async (patch) => {
                        if (!p.id) return;
                        setProcessingId(p.id);
                        try {
                          await updateSyncProposal(p.id, patch);
                          setEditingId(null);
                          setFeedback({ type: 'success', message: `Saved draft edits for "${patch.title || p.title}".` });
                        } catch {
                          setFeedback({ type: 'error', message: 'Could not save draft edits.' });
                        } finally {
                          setProcessingId(null);
                        }
                      }}
                      onSaveAndApprove={async (updated) => {
                        if (!p.id) return;
                        setProcessingId(p.id);
                        try {
                          await updateSyncProposal(p.id, {
                            title: updated.title,
                            targetSection: updated.targetSection,
                            proposedData: updated.proposedData,
                          });
                          await applySyncProposal(updated);
                          setEditingId(null);
                          if (highlightedProposalId === p.id) setSearchParams({});
                          setFeedback({
                            type: 'success',
                            message: `Saved edits & synced "${updated.title}" live to Portfolio, Chatbot & CV PDF!`,
                          });
                        } catch {
                          setFeedback({ type: 'error', message: `Failed to apply "${updated.title}".` });
                        } finally {
                          setProcessingId(null);
                        }
                      }}
                    />
                  ) : (
                    <div className="space-y-3">
                      {Boolean(
                        p.proposedData?.coverImage ||
                          p.proposedData?.certificateImage ||
                          p.proposedData?.badgeImage
                      ) && (
                        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-900 border border-gray-800">
                          <img
                            src={String(
                              p.proposedData.coverImage ||
                                p.proposedData.certificateImage ||
                                p.proposedData.badgeImage
                            )}
                            alt={p.title}
                            className="w-20 h-14 object-cover rounded-lg border border-gray-700 flex-shrink-0"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).style.display = 'none';
                            }}
                          />
                          <span className="text-[11px] text-gray-400">
                            Cover / badge image ready (click Edit to change any field before publishing)
                          </span>
                        </div>
                      )}
                      <div className="p-3.5 rounded-xl bg-gray-900/90 border border-gray-800 text-xs font-mono text-gray-300 overflow-x-auto max-h-56">
                        {JSON.stringify(p.proposedData, null, 2)}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Sync from Link & Quick Smart Input Draft (with Live Preview + Email Confirmation) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleSyncFromLink}
          className="p-6 rounded-3xl bg-gray-900 border border-gray-800 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Link2 className="w-5 h-5 text-[var(--accent-primary)]" />
              <h2 className="text-lg font-bold text-white">Live Link &amp; Batch Input Sync</h2>
            </div>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-primary)]">
              Up to 6 links / batch
            </span>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            Paste one or more URLs (one per line) — <strong>DOI</strong> (<code className="font-mono">10.2139/...</code>), <strong>arXiv</strong>, <strong>ORCID</strong>, <strong>GitHub repo / profile</strong>, <strong>Google Drive image</strong>, <strong>YouTube</strong>, <strong>npm</strong>, or <strong>Hugging Face</strong>.
          </p>
          <textarea
            rows={2}
            required
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://doi.org/10.2139/ssrn.7740778  or  Muhib2122/repo  or  drive.google.com/file/d/..."
            className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white text-xs sm:text-sm font-mono focus:outline-none focus:border-[var(--accent-primary)]"
          />
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={linkSection}
              onChange={(e) => setLinkSection(e.target.value as typeof linkSection)}
              className="px-3.5 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-sm text-white"
            >
              <option value="auto">Auto-detect section</option>
              <option value="highlights">Highlights / LinkedIn Post</option>
              <option value="projects">Project</option>
              <option value="research">Research Paper</option>
              <option value="experience">Experience / Milestone</option>
              <option value="certificates">Certificate</option>
              <option value="achievements">Achievement / Award</option>
              <option value="education">Education</option>
              <option value="skills">Skill</option>
            </select>
            <button
              type="button"
              disabled={linkBusy || !linkUrl.trim()}
              onClick={() => void runLinkExtraction(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-100 border border-gray-700 text-xs font-semibold disabled:opacity-50"
            >
              <Eye className="w-3.5 h-3.5 text-cyan-400" />
              <span>{linkBusy ? 'Reading...' : 'Live Preview'}</span>
            </button>
            <button
              type="submit"
              disabled={linkBusy || !linkUrl.trim()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl peaceful-btn-primary text-xs sm:text-sm font-semibold disabled:opacity-60 keep-white"
            >
              <Link2 className="w-4 h-4" />
              <span>{linkBusy ? 'Fetching...' : 'Queue + Email'}</span>
            </button>
          </div>

          {linkPreview.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-gray-800">
              <div className="text-[11px] font-mono text-emerald-400 uppercase">
                Live Extracted Preview ({linkPreview.length})
              </div>
              {linkPreview.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="p-3 rounded-xl bg-gray-950 border border-gray-800 flex items-center gap-3 text-xs"
                >
                  {Boolean(item.proposedData?.coverImage || item.proposedData?.certificateImage) && (
                    <img
                      src={String(item.proposedData.coverImage || item.proposedData.certificateImage)}
                      alt={item.title}
                      className="w-12 h-10 rounded-lg object-cover border border-gray-700 flex-shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-white truncate">{item.title}</div>
                    <div className="text-[11px] font-mono text-gray-400 truncate">
                      {item.source} → {item.targetSection} ({item.action || 'create'})
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </form>

        <form
          onSubmit={handleQuickPostSync}
          className="p-6 rounded-3xl bg-gray-900 border border-gray-800 space-y-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-[var(--accent-secondary)]" />
              <h2 className="text-lg font-bold text-white">Smart Text / LinkedIn Post Input</h2>
            </div>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
              Auto-parses #tags &amp; reach
            </span>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            Paste any raw LinkedIn post, certificate announcement, or research summary. Title is optional — hashtags, URLs, reach metrics, and Credential IDs extract automatically.
          </p>
          <input
            type="text"
            value={postTitle}
            onChange={(e) => setPostTitle(e.target.value)}
            placeholder="Optional Title (auto-extracted from 1st line if left blank)"
            className="w-full px-4 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm focus:outline-none focus:border-[var(--accent-secondary)]"
          />
          <textarea
            rows={2}
            value={postText}
            onChange={(e) => setPostText(e.target.value)}
            placeholder="Paste raw LinkedIn post, impressions/likes stats, #hashtags, or summary..."
            className="w-full px-4 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm focus:outline-none focus:border-[var(--accent-secondary)]"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={postSourceUrl}
              onChange={(e) => setPostSourceUrl(e.target.value)}
              placeholder="Optional Source / Credential URL"
              className="px-3 py-2 rounded-xl bg-gray-950 border border-gray-800 text-xs font-mono text-white"
            />
            <input
              type="text"
              value={postImageUrl}
              onChange={(e) => setPostImageUrl(e.target.value)}
              placeholder="Optional Cover / Drive Image URL"
              className="px-3 py-2 rounded-xl bg-gray-950 border border-gray-800 text-xs font-mono text-white"
            />
          </div>
          {(postText.includes('#') || /\d+\s*(impressions?|views?|reactions?|likes?)/i.test(postText)) && (
            <div className="flex flex-wrap gap-1.5 text-[10px] font-mono">
              {postText.includes('#') && (
                <span className="px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30">
                  #Hashtags detected
                </span>
              )}
              {/\d+\s*(impressions?|views?|reactions?|likes?)/i.test(postText) && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  Reach metrics detected
                </span>
              )}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={postSection}
              onChange={(e) => setPostSection(e.target.value as typeof postSection)}
              className="px-3 py-2 rounded-xl bg-gray-950 border border-gray-800 text-xs text-white"
            >
              <option value="auto">Auto-detect section</option>
              <option value="highlights">Highlights / LinkedIn Post</option>
              <option value="experience">Experience</option>
              <option value="projects">Project</option>
              <option value="research">Research</option>
              <option value="certificates">Certificate</option>
              <option value="achievements">Achievement</option>
              <option value="education">Education</option>
              <option value="skills">Skill</option>
            </select>
            <button
              type="submit"
              disabled={postBusy || (!postTitle.trim() && !postText.trim())}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-60 keep-white ml-auto"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{postBusy ? 'Sending...' : 'Smart Queue & Email'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Import Tools: LinkedIn CSV & ResearchGate BibTeX */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="p-6 rounded-3xl bg-gray-900 border border-gray-800 space-y-4">
          <div className="flex items-center gap-2.5">
            <Linkedin className="w-5 h-5 text-[var(--accent-primary)]" />
            <h2 className="text-lg font-bold text-white">LinkedIn CSV Data Import</h2>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            LinkedIn blocks automated scraping. Export your official LinkedIn data (Settings → Data Privacy → Get a copy of your data — choose Larger Data Archive for Shares.csv posts), upload a CSV below, and items will update cleanly without duplicates.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={csvType}
              onChange={(e) => setCsvType(e.target.value as typeof csvType)}
              className="px-4 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-sm text-white focus:outline-none focus:border-[var(--accent-primary)]"
            >
              <option value="shares">Shares.csv (LinkedIn Top Posts → Highlights)</option>
              <option value="positions">Positions.csv (Experience)</option>
              <option value="education">Education.csv (Education)</option>
              <option value="skills">Skills.csv (Skills)</option>
              <option value="certifications">Certifications.csv (Certificates)</option>
              <option value="projects">Projects.csv (Projects)</option>
              <option value="profile">Profile.csv (Bio &amp; Headline)</option>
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
            <label className="text-xs font-mono text-gray-400 uppercase">GitHub Username (Live Repo Auto-Sync)</label>
            <input
              type="text"
              value={form.githubUsername || ''}
              onChange={(e) => setForm({ ...form, githubUsername: e.target.value })}
              placeholder="Muhib2122"
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm font-mono focus:outline-none focus:border-emerald-500"
            />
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

          <div className="md:col-span-2 space-y-1.5">
            <label className="text-xs font-mono text-gray-400 uppercase inline-flex items-center gap-1.5">
              <Rss className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              <span>Daily RSS / Atom Feed URL (LinkedIn via RSS.app / Google Alerts / Medium / GitHub)</span>
            </label>
            <input
              type="url"
              value={form.rssFeedUrl || ''}
              onChange={(e) => setForm({ ...form, rssFeedUrl: e.target.value })}
              placeholder="https://rss.app/feeds/xxxx.xml  or  https://www.google.com/alerts/feeds/..."
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm font-mono focus:outline-none focus:border-blue-500"
            />
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Vercel Cron checks GitHub + this feed automatically <strong>every day at 10:00 AM BST</strong>, queues new updates in Pending Confirmations, and emails <span className="font-mono">{form.notificationEmail}</span> for your 1-click Approve or Edit.
            </p>
          </div>
        </div>

        {/* Hands-Free Daily LinkedIn Webhook Card */}
        <div className="p-4 rounded-2xl bg-gray-950 border border-gray-800 space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-white">
                Hands-Free Daily LinkedIn Webhook (Free Make.com / Zapier / IFTTT / n8n)
              </div>
              <div className="text-[11px] text-gray-400">
                POST new LinkedIn posts here with header <code className="font-mono">Authorization: Bearer &lt;SYNC_WEBHOOK_SECRET&gt;</code> — items auto-save to Pending Confirmations and email you!
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(WEBHOOK_ENDPOINT);
                setCopiedWebhook(true);
                window.setTimeout(() => setCopiedWebhook(false), 1800);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-xs font-mono text-gray-200 border border-gray-700 whitespace-nowrap self-start sm:self-center"
            >
              {copiedWebhook ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedWebhook ? 'Copied URL' : 'Copy Webhook URL'}</span>
            </button>
          </div>
          <div className="px-3 py-2 rounded-xl bg-gray-900 border border-gray-800 text-[11px] font-mono text-[var(--accent-primary)] overflow-x-auto">
            {WEBHOOK_ENDPOINT}
          </div>
          <div className="text-[11px] font-mono text-gray-400">
            Payload: {'{"title":"My new post","summary":"Details...","url":"https://linkedin.com/...","targetSection":"experience"}'}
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

        <div
          className={`p-4 rounded-2xl border text-xs flex items-start gap-2.5 leading-relaxed ${
            emailProvider === 'resend' || emailProvider === 'smtp'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-amber-500/10 border-amber-500/35 text-amber-300'
          }`}
        >
          {emailProvider === 'resend' || emailProvider === 'smtp' ? (
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-400" />
          )}
          <span>
            {emailProvider === 'resend' || emailProvider === 'smtp' ? (
              <>
                <strong>Live Email Delivery Active ({emailProvider.toUpperCase()}):</strong> Confirmation emails are delivered to{' '}
                <code className="font-mono">{form.notificationEmail}</code>. Automated LinkedIn/RG pushes (Zapier/Make/n8n) can POST to{' '}
                <code className="font-mono">/api/sync/webhook</code> with Bearer <code className="font-mono">SYNC_WEBHOOK_SECRET</code>.
              </>
            ) : emailProvider === 'checking' ? (
              <span>Checking live email provider status...</span>
            ) : (
              <>
                For live email delivery, configure <code className="font-mono">RESEND_API_KEY</code> (or <code className="font-mono">SMTP_HOST</code>, <code className="font-mono">SMTP_USER</code>, <code className="font-mono">SMTP_PASS</code>), <code className="font-mono">SYNC_CONFIRMATION_EMAIL</code>, and <code className="font-mono">SYNC_TOKEN_SECRET</code> in Vercel Environment Variables.
              </>
            )}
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
