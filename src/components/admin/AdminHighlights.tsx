/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { HighlightCategory, HighlightData } from '../../types';
import { Plus, Edit2, Save, X, Pin, Flame, ExternalLink } from 'lucide-react';
import MediaUploadField from './MediaUploadField';
import { DeleteConfirmButton, FeedbackState, StatusBanner } from './AdminFeedback';

const CATEGORY_OPTIONS: HighlightCategory[] = [
  'LinkedIn Post',
  'Research Highlight',
  'Credential Highlight',
  'Engineering Build',
  'Leadership & Event',
];

export default function AdminHighlights() {
  const { highlights, addHighlight, updateHighlight, deleteHighlight } = usePortfolio();
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [tagsText, setTagsText] = useState('');

  const [formData, setFormData] = useState<Omit<HighlightData, 'id'>>({
    title: '',
    summary: '',
    postText: '',
    category: 'LinkedIn Post',
    sourceLabel: 'LinkedIn Post',
    sourceUrl: '',
    mediaImage: '',
    publishedDate: '',
    impressions: '',
    reactions: undefined,
    comments: undefined,
    reposts: undefined,
    tags: [],
    pinned: false,
    featured: true,
    published: true,
    order: 1,
  });

  const handleOpenAdd = () => {
    setFormData({
      title: '',
      summary: '',
      postText: '',
      category: 'LinkedIn Post',
      sourceLabel: 'LinkedIn Post',
      sourceUrl: '',
      mediaImage: '',
      publishedDate: '',
      impressions: '',
      reactions: undefined,
      comments: undefined,
      reposts: undefined,
      tags: [],
      pinned: true,
      featured: true,
      published: true,
      order: highlights.length + 1,
    });
    setTagsText('LinkedIn, Engineering');
    setCurrentId(null);
    setIsEditing(true);
    setFeedback(null);
  };

  const handleOpenEdit = (item: HighlightData) => {
    setFormData({
      title: item.title,
      summary: item.summary,
      postText: item.postText,
      category: item.category,
      sourceLabel: item.sourceLabel,
      sourceUrl: item.sourceUrl || '',
      mediaImage: item.mediaImage || '',
      publishedDate: item.publishedDate || '',
      impressions: item.impressions || '',
      reactions: item.reactions,
      comments: item.comments,
      reposts: item.reposts,
      tags: item.tags || [],
      pinned: Boolean(item.pinned),
      featured: item.featured !== false,
      published: item.published !== false,
      order: item.order || 1,
    });
    setTagsText((item.tags || []).join(', '));
    setCurrentId(item.id || null);
    setIsEditing(true);
    setFeedback(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedTags = tagsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: Omit<HighlightData, 'id'> = {
      ...formData,
      summary: formData.summary.trim() || formData.postText.slice(0, 180),
      impressions: formData.impressions?.trim() || undefined,
      tags: parsedTags,
    };

    try {
      if (currentId) {
        await updateHighlight(currentId, payload);
        setFeedback({ type: 'success', message: 'Highlight updated in live portfolio!' });
      } else {
        await addHighlight(payload);
        setFeedback({ type: 'success', message: 'Highlight published (upsert-safe)!' });
      }
      setIsEditing(false);
    } catch {
      setFeedback({ type: 'error', message: 'Failed to save highlight.' });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[var(--accent-primary)] font-mono text-xs uppercase tracking-wider">
            CMS & LinkedIn Showcase
          </span>
          <h1 className="text-3xl font-extrabold text-white mt-1">
            Highlights &amp; Top LinkedIn Posts
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Feature your highest-reach LinkedIn posts, exact impressions/reactions, or pinned milestones cleanly without duplicates.
          </p>
        </div>
        {!isEditing && (
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl peaceful-btn-primary text-white font-semibold transition-all keep-white"
          >
            <Plus className="w-5 h-5" />
            <span>Add Highlight / Post</span>
          </button>
        )}
      </div>

      <StatusBanner feedback={feedback} onClose={() => setFeedback(null)} />

      {isEditing ? (
        <form
          onSubmit={handleSave}
          className="p-6 sm:p-8 rounded-3xl bg-gray-900 border border-gray-800 space-y-6 shadow-2xl"
        >
          <div className="flex items-center justify-between pb-4 border-b border-gray-800">
            <h2 className="text-xl font-bold text-white">
              {currentId ? 'Edit Highlight' : 'Add LinkedIn Post / Highlight'}
            </h2>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="text-gray-400 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-xs font-mono text-gray-400 uppercase">Title *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Sharing our SSRN Renewable Energy Study on LinkedIn"
                className="w-full px-4 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-gray-400 uppercase">Category</label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value as HighlightCategory })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm"
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-gray-400 uppercase">Source Label</label>
              <input
                type="text"
                value={formData.sourceLabel}
                onChange={(e) => setFormData({ ...formData, sourceLabel: e.target.value })}
                placeholder="e.g., LinkedIn Post"
                className="w-full px-4 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-gray-400 uppercase">Published Date</label>
              <input
                type="text"
                value={formData.publishedDate}
                onChange={(e) => setFormData({ ...formData, publishedDate: e.target.value })}
                placeholder="e.g., October 2026"
                className="w-full px-4 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs font-mono text-gray-400 uppercase">Post URL / Source URL</label>
              <input
                type="url"
                value={formData.sourceUrl || ''}
                onChange={(e) => setFormData({ ...formData, sourceUrl: e.target.value })}
                placeholder="https://www.linkedin.com/posts/..."
                className="w-full px-4 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-gray-400 uppercase">
                Verified Reach / Impressions (Optional)
              </label>
              <input
                type="text"
                value={formData.impressions || ''}
                onChange={(e) => setFormData({ ...formData, impressions: e.target.value })}
                placeholder="e.g., 3,200+ impressions"
                className="w-full px-4 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400 uppercase">Reactions</label>
                <input
                  type="number"
                  value={formData.reactions ?? ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      reactions: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  placeholder="0"
                  className="w-full px-3 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400 uppercase">Comments</label>
                <input
                  type="number"
                  value={formData.comments ?? ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      comments: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  placeholder="0"
                  className="w-full px-3 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-gray-400 uppercase">Reposts</label>
                <input
                  type="number"
                  value={formData.reposts ?? ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      reposts: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  placeholder="0"
                  className="w-full px-3 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm"
                />
              </div>
            </div>
          </div>

          <MediaUploadField
            label="Post Screenshot or Cover Image"
            value={formData.mediaImage || ''}
            onChange={(url) => setFormData({ ...formData, mediaImage: url })}
            placeholder="/images/real/... or paste Google Drive image link"
          />

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-gray-400 uppercase">Short Summary</label>
            <input
              type="text"
              value={formData.summary}
              onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
              placeholder="One-line highlight shown on Home cards..."
              className="w-full px-4 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-gray-400 uppercase">
              Full Post Copy / Commentary
            </label>
            <textarea
              rows={4}
              value={formData.postText}
              onChange={(e) => setFormData({ ...formData, postText: e.target.value })}
              placeholder="Paste the LinkedIn post text cleanly..."
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="space-y-1.5">
              <label className="text-xs font-mono text-gray-400 uppercase">
                Tags (Comma-separated)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="ESP32, Solar PV, Research"
                className="w-full px-4 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-5 pt-4">
              <label className="inline-flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.pinned}
                  onChange={(e) => setFormData({ ...formData, pinned: e.target.checked })}
                />
                <span>Pinned on top</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                />
                <span>Show on Home</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.published}
                  onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                />
                <span>Published</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-800">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-5 py-2.5 rounded-xl bg-gray-800 text-gray-300 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl peaceful-btn-primary text-sm font-semibold keep-white"
            >
              <Save className="w-4 h-4" />
              <span>Save Highlight</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {highlights.map((item) => (
            <div
              key={item.id || item.title}
              className="p-6 rounded-3xl bg-gray-900 border border-gray-800 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                    {item.pinned ? <Pin className="w-3 h-3" /> : <Flame className="w-3 h-3" />}
                    <span>{item.category}</span>
                  </span>
                  <span className="text-xs font-mono text-gray-400">{item.publishedDate}</span>
                </div>

                {item.mediaImage && (
                  <img
                    src={item.mediaImage}
                    alt={item.title}
                    className="w-full h-36 object-cover rounded-2xl border border-gray-800"
                  />
                )}

                <h3 className="text-lg font-bold text-white leading-snug">{item.title}</h3>
                <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed">
                  {item.summary || item.postText}
                </p>

                {item.impressions && (
                  <div className="text-xs font-mono text-[var(--accent-secondary)]">
                    Reach: {item.impressions}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-800">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs text-white"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  {item.sourceUrl && (
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg bg-gray-800 text-gray-300 hover:text-white"
                      title="Open Link"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                {item.id && (
                  <DeleteConfirmButton onConfirm={() => deleteHighlight(item.id!)} />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
