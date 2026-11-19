/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { FileText } from 'lucide-react';
import MediaUploadField from './MediaUploadField';
import { FeedbackState, StatusBanner } from './AdminFeedback';

export default function AdminResume() {
  const { resume, updateResume } = usePortfolio();
  const [resumeUrl, setResumeUrl] = useState('');
  const [lastUpdated, setLastUpdated] = useState('');
  const [published, setPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  useEffect(() => {
    if (resume) {
      setResumeUrl(resume.resumeUrl || '');
      setLastUpdated(resume.lastUpdated || '');
      setPublished(resume.published ?? true);
    }
  }, [resume]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await updateResume({ resumeUrl, lastUpdated, published });
      setFeedback({ type: 'success', message: 'Resume / CV updated and synced across Navbar & AI Chatbot!' });
    } catch {
      setFeedback({ type: 'error', message: 'Failed to update resume.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">CMS Management</span>
        <h1 className="text-3xl font-extrabold text-white mt-1">Resume / CV Management</h1>
      </div>

      <StatusBanner feedback={feedback} onClose={() => setFeedback(null)} />

      <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-3xl bg-gray-900 border border-gray-800 space-y-6 shadow-xl">
        <MediaUploadField
          label="Resume PDF File (Upload PDF <= 650KB or Paste URL)"
          mode="file"
          value={resumeUrl}
          onChange={setResumeUrl}
          placeholder="https://drive.google.com/..."
          helperText="Displayed on the Navbar, Hero Download CV button, and shared by the AI Chatbot."
        />

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">Last Updated Label</label>
          <input
            type="text"
            value={lastUpdated}
            onChange={(e) => setLastUpdated(e.target.value)}
            placeholder="e.g., November 2026"
            className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="w-5 h-5 rounded bg-gray-950 border-gray-800 text-blue-600 focus:ring-blue-500"
          />
          <span className="text-sm font-medium text-white">Show Resume Download Publicly</span>
        </label>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center space-x-2 px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/25 transition-all keep-white"
        >
          <FileText className="w-5 h-5" />
          <span>{saving ? 'Updating...' : 'Update Resume / CV'}</span>
        </button>
      </form>
    </div>
  );
}
