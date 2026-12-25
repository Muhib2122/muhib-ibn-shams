/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Download,
  RefreshCw,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  AlertCircle,
  Sliders,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useLiveCvSync } from '../../services/cvSyncService';
import { downloadLiveCvPdf, DEFAULT_CV_AUTO_CONFIG } from '../../utils/cvPdfGenerator';
import type { CvAutoConfig } from '../../types';
import MediaUploadField from './MediaUploadField';
import { FeedbackState, StatusBanner } from './AdminFeedback';

export default function AdminResume() {
  const { resume, updateResume } = usePortfolio();
  const { snapshot, cvConfig, cvDigest, counts, isOutOfSyncWithSnapshot } = useLiveCvSync();

  const [resumeUrl, setResumeUrl] = useState('');
  const [lastUpdated, setLastUpdated] = useState('');
  const [published, setPublished] = useState(true);
  const [mode, setMode] = useState<'auto' | 'hybrid' | 'custom'>('auto');
  const [autoConfig, setAutoConfig] = useState<CvAutoConfig>(DEFAULT_CV_AUTO_CONFIG);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  useEffect(() => {
    if (resume) {
      setResumeUrl(
        resume.resumeUrl && resume.resumeUrl.includes('w3.org/WAI/ER/tests')
          ? ''
          : resume.resumeUrl || ''
      );
      setLastUpdated(resume.lastUpdated || '');
      setPublished(resume.published ?? true);
      setMode(resume.mode || (resume.resumeUrl && !resume.resumeUrl.includes('w3.org/WAI/ER/tests') ? 'hybrid' : 'auto'));
      setAutoConfig({
        ...DEFAULT_CV_AUTO_CONFIG,
        ...(resume.autoConfig || {}),
      });
    }
  }, [resume]);

  const handleToggle = (key: keyof CvAutoConfig) => {
    setAutoConfig((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleTestDownload = async () => {
    setDownloading(true);
    setFeedback(null);
    try {
      const result = await downloadLiveCvPdf(snapshot, autoConfig);
      setFeedback({
        type: 'success',
        message: `Generated live CV PDF: ${result.filename} (${result.pageCount} page${result.pageCount > 1 ? 's' : ''}) with latest CMS data!`,
      });
    } catch {
      setFeedback({ type: 'error', message: 'Could not generate preview PDF.' });
    } finally {
      setDownloading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const stampLabel =
        lastUpdated.trim() ||
        new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
      await updateResume({
        resumeUrl: resumeUrl.trim(),
        lastUpdated: stampLabel,
        published,
        mode,
        cvDigest,
        lastAutoSyncedAt: new Date().toISOString(),
        autoConfig,
      });
      setLastUpdated(stampLabel);
      setFeedback({
        type: 'success',
        message: `Resume PDF settings saved & synced (${cvDigest}) across /resume, Navbar, Hero, User Panel & AI Chatbot!`,
      });
    } catch {
      setFeedback({ type: 'error', message: 'Failed to update resume settings.' });
    } finally {
      setSaving(false);
    }
  };

  const sectionToggles: Array<{ key: keyof CvAutoConfig; label: string; count?: number }> = [
    { key: 'includePortrait', label: 'Profile Photo' },
    { key: 'includeBio', label: 'Summary / Bio' },
    { key: 'includeEducation', label: 'Education', count: counts.education },
    { key: 'includeExperience', label: 'Experience', count: counts.experience },
    { key: 'includeSkills', label: 'Technical Skills', count: counts.skills },
    { key: 'includeProjects', label: 'Projects', count: counts.projects },
    { key: 'includeResearch', label: 'Research & Papers', count: counts.research },
    { key: 'includeCertificates', label: 'Certificates', count: counts.certificates },
    { key: 'includeAchievements', label: 'Awards & Honors', count: counts.achievements },
    { key: 'includeServices', label: 'Services', count: counts.services },
  ];

  return (
    <div className="max-w-5xl space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">
            Auto-Interactive Resume PDF Engine
          </span>
          <h1 className="text-3xl font-extrabold text-white mt-1">
            Resume Studio (Auto-Synced PDF)
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Based on your staged DOCX template (<code className="text-gray-300">/resume/Muhib_Ibn_Shams_Resume_main.docx</code>). Every edit, upload, or LinkedIn/RG sync automatically updates the live Resume — and visitors always download it as a crisp ATS PDF.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleTestDownload}
            disabled={downloading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold shadow-lg shadow-emerald-600/20 transition-all keep-white"
          >
            {downloading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            <span>{downloading ? 'Building...' : 'Download Resume (PDF)'}</span>
          </button>
          <Link
            to="/resume"
            target="_blank"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-gray-200 border border-gray-800 text-sm font-medium transition-colors"
          >
            <ExternalLink className="w-4 h-4 text-blue-400" />
            <span>Preview /resume</span>
          </Link>
        </div>
      </div>

      {/* Live Sync Status Bar */}
      <div
        className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          isOutOfSyncWithSnapshot
            ? 'bg-amber-500/10 border-amber-500/30'
            : 'bg-emerald-500/10 border-emerald-500/30'
        }`}
      >
        <div className="flex items-start gap-3">
          {isOutOfSyncWithSnapshot ? (
            <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
          )}
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-white">
              {isOutOfSyncWithSnapshot
                ? 'Portfolio changed since last saved Resume snapshot — Live PDF already reflects updates!'
                : `Live Resume PDF is 100% synchronized (${cvDigest})`}
            </p>
            <p className="text-xs font-mono text-gray-300">
              Live Data: {counts.education} edu • {counts.experience} exp • {counts.skills} skills • {counts.projects} projects • {counts.research} papers • {counts.certificates} certs • {counts.achievements} awards
            </p>
          </div>
        </div>
        <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-gray-950/80 border border-gray-800 text-cyan-400 self-start sm:self-center">
          Digest: {cvDigest}
        </span>
      </div>

      <StatusBanner feedback={feedback} onClose={() => setFeedback(null)} />

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Resume Mode Selection */}
        <section className="p-6 sm:p-8 rounded-3xl bg-gray-900 border border-gray-800 space-y-5 shadow-xl">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-blue-400" />
            <h2 className="text-xl font-bold text-white">Resume Delivery Mode</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                id: 'auto' as const,
                title: 'Auto-Synced PDF (Recommended)',
                desc: 'Always generate & download Muhib_Ibn_Shams_Resume.pdf directly from live portfolio + synced updates.',
              },
              {
                id: 'hybrid' as const,
                title: 'Hybrid (Auto + Uploaded PDF)',
                desc: 'Show Live Auto-Synced Resume at /resume while keeping an optional uploaded static PDF link.',
              },
              {
                id: 'custom' as const,
                title: 'Custom Uploaded PDF Only',
                desc: 'Serve only your manually uploaded PDF file URL for public Resume downloads.',
              },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMode(opt.id)}
                className={`p-4 rounded-2xl border text-left transition-all space-y-1.5 ${
                  mode === opt.id
                    ? 'bg-blue-600/15 border-blue-500 ring-2 ring-blue-500/20'
                    : 'bg-gray-950 border-gray-800 hover:border-gray-700'
                }`}
              >
                <div className="text-sm font-bold text-white">{opt.title}</div>
                <p className="text-xs text-gray-400 leading-relaxed">{opt.desc}</p>
              </button>
            ))}
          </div>
        </section>

        {/* Auto-Resume Builder Controls */}
        <section className="p-6 sm:p-8 rounded-3xl bg-gray-900 border border-gray-800 space-y-6 shadow-xl">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <h2 className="text-xl font-bold text-white">Auto-Generated Resume Sections &amp; Style</h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {sectionToggles.map((t) => {
              const checked = Boolean(autoConfig[t.key]);
              return (
                <label
                  key={t.key}
                  className={`flex items-center justify-between gap-2 p-3 rounded-xl border cursor-pointer transition-colors ${
                    checked
                      ? 'bg-blue-600/10 border-blue-500/40 text-white'
                      : 'bg-gray-950 border-gray-800 text-gray-400'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleToggle(t.key)}
                      className="rounded text-blue-600"
                    />
                    <span className="text-xs font-medium truncate">{t.label}</span>
                  </div>
                  {typeof t.count === 'number' && (
                    <span className="text-[10px] font-mono text-gray-400">{t.count}</span>
                  )}
                </label>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-gray-300">Resume Header Tagline</label>
              <input
                type="text"
                value={autoConfig.tagline || ''}
                onChange={(e) => setAutoConfig({ ...autoConfig, tagline: e.target.value })}
                placeholder="Renewable Energy Systems • Smart Microgrids • Embedded IoT"
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Max Projects</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={autoConfig.maxProjects}
                  onChange={(e) =>
                    setAutoConfig({
                      ...autoConfig,
                      maxProjects: Math.max(1, Math.min(20, Number(e.target.value) || 6)),
                    })
                  }
                  className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Accent Color</label>
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-gray-950 border border-gray-800">
                  <input
                    type="color"
                    value={autoConfig.accentHex || cvConfig.accentHex}
                    onChange={(e) => setAutoConfig({ ...autoConfig, accentHex: e.target.value })}
                    className="w-7 h-7 rounded bg-transparent border-0 p-0 cursor-pointer"
                  />
                  <span className="text-xs font-mono text-gray-300">{autoConfig.accentHex}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Optional Static PDF Upload */}
        <section className="p-6 sm:p-8 rounded-3xl bg-gray-900 border border-gray-800 space-y-6 shadow-xl">
          <MediaUploadField
            label="Optional Static Resume URL / Reference DOCX or PDF"
            mode="file"
            value={resumeUrl}
            onChange={setResumeUrl}
            placeholder="/resume/Muhib_Ibn_Shams_Resume_main.docx"
            helperText="Viewers always download Muhib_Ibn_Shams_Resume.pdf in Auto-Synced mode whenever any portfolio update arrives."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Last Updated Label</label>
              <input
                type="text"
                value={lastUpdated}
                onChange={(e) => setLastUpdated(e.target.value)}
                placeholder="e.g., December 2026"
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <label className="flex items-center space-x-2.5 cursor-pointer pt-5">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="w-5 h-5 rounded bg-gray-950 border-gray-800 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-white">Show Live Resume Publicly</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center space-x-2 px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/25 transition-all keep-white disabled:opacity-60"
          >
            <FileText className="w-5 h-5" />
            <span>{saving ? 'Saving & Syncing...' : 'Save & Publish Resume Configuration'}</span>
          </button>
        </section>
      </form>
    </div>
  );
}
