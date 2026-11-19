/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { Save } from 'lucide-react';
import MediaUploadField from './MediaUploadField';
import { StatusBanner, FeedbackState } from './AdminFeedback';

export default function AdminHero() {
  const { hero, updateHero } = usePortfolio();

  const [formData, setFormData] = useState({
    headline: '',
    subtitle: '',
    description: '',
    profileImage: '',
    primaryCtaText: '',
    primaryCtaLink: '',
    secondaryCtaText: '',
    secondaryCtaLink: '',
    enable3d: true,
  });

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  useEffect(() => {
    if (hero) {
      setFormData({
        headline: hero.headline || '',
        subtitle: hero.subtitle || '',
        description: hero.description || '',
        profileImage: hero.profileImage || '',
        primaryCtaText: hero.primaryCtaText || '',
        primaryCtaLink: hero.primaryCtaLink || '/projects',
        secondaryCtaText: hero.secondaryCtaText || '',
        secondaryCtaLink: hero.secondaryCtaLink || '/contact',
        enable3d: hero.enable3d ?? true,
      });
    }
  }, [hero]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await updateHero(formData);
      setFeedback({
        type: 'success',
        message: 'Hero section saved and synced live to Homepage & AI Assistant!',
      });
    } catch {
      setFeedback({ type: 'error', message: 'Failed to update hero section.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">CMS Management</span>
        <h1 className="text-3xl font-extrabold text-white mt-1">Hero Banner & Portrait</h1>
      </div>

      <StatusBanner feedback={feedback} onClose={() => setFeedback(null)} />

      <form
        onSubmit={handleSubmit}
        className="p-6 sm:p-8 rounded-3xl bg-gray-900/60 border border-gray-800 space-y-6 shadow-xl"
      >
        <MediaUploadField
          label="Hero Portrait / Avatar Image (Optional)"
          value={formData.profileImage}
          onChange={(val) => setFormData({ ...formData, profileImage: val })}
          helperText="Displayed cleanly in the Homepage Hero badge/avatar frame."
        />

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">Main Headline</label>
          <input
            type="text"
            value={formData.headline}
            onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">Subtitle / Role</label>
          <input
            type="text"
            value={formData.subtitle}
            onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">Hero Description</label>
          <textarea
            rows={4}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Primary CTA Text</label>
            <input
              type="text"
              value={formData.primaryCtaText}
              onChange={(e) => setFormData({ ...formData, primaryCtaText: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Primary CTA Route / Link</label>
            <input
              type="text"
              value={formData.primaryCtaLink}
              onChange={(e) => setFormData({ ...formData, primaryCtaLink: e.target.value })}
              placeholder="/projects"
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500 font-mono text-xs"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Secondary CTA Text</label>
            <input
              type="text"
              value={formData.secondaryCtaText}
              onChange={(e) => setFormData({ ...formData, secondaryCtaText: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Secondary CTA Route / Link</label>
            <input
              type="text"
              value={formData.secondaryCtaLink}
              onChange={(e) => setFormData({ ...formData, secondaryCtaLink: e.target.value })}
              placeholder="/contact"
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500 font-mono text-xs"
            />
          </div>
        </div>

        <label className="flex items-center space-x-3 pt-4 border-t border-gray-800 cursor-pointer">
          <input
            type="checkbox"
            checked={formData.enable3d}
            onChange={(e) => setFormData({ ...formData, enable3d: e.target.checked })}
            className="w-5 h-5 rounded bg-gray-950 border-gray-800 text-blue-600 focus:ring-blue-500"
          />
          <span className="text-sm font-medium text-white">
            Enable Interactive 3D Engineering Background on Public Portfolio
          </span>
        </label>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center space-x-2 px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/25 transition-all disabled:opacity-50 keep-white"
        >
          <Save className="w-5 h-5" />
          <span>{saving ? 'Saving...' : 'Save Hero Changes'}</span>
        </button>
      </form>
    </div>
  );
}
