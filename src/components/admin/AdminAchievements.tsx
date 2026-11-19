/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { AchievementData } from '../../types';
import { Plus, Edit2, Save, X } from 'lucide-react';
import MediaUploadField from './MediaUploadField';
import { DeleteConfirmButton, FeedbackState, StatusBanner } from './AdminFeedback';

export default function AdminAchievements() {
  const { achievements, addAchievement, updateAchievement, deleteAchievement } = usePortfolio();
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const [formData, setFormData] = useState<Omit<AchievementData, 'id'>>({
    title: '',
    organization: '',
    date: '',
    description: '',
    badgeImage: '',
    order: 1,
    published: true,
  });

  const handleOpenAdd = () => {
    setFormData({
      title: '',
      organization: '',
      date: '',
      description: '',
      badgeImage: '',
      order: achievements.length + 1,
      published: true,
    });
    setCurrentId(null);
    setIsEditing(true);
    setFeedback(null);
  };

  const handleOpenEdit = (item: AchievementData) => {
    setFormData({
      title: item.title,
      organization: item.organization,
      date: item.date,
      description: item.description,
      badgeImage: item.badgeImage || '',
      order: item.order,
      published: item.published,
    });
    setCurrentId(item.id || null);
    setIsEditing(true);
    setFeedback(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (currentId) {
        await updateAchievement(currentId, formData);
        setFeedback({ type: 'success', message: 'Achievement updated!' });
      } else {
        await addAchievement(formData);
        setFeedback({ type: 'success', message: 'Achievement added!' });
      }
      setIsEditing(false);
    } catch {
      setFeedback({ type: 'error', message: 'Failed to save achievement.' });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">CMS Management</span>
          <h1 className="text-3xl font-extrabold text-white mt-1">Achievements & Honors</h1>
        </div>
        {!isEditing && (
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/25 transition-all keep-white"
          >
            <Plus className="w-5 h-5" />
            <span>Add Achievement</span>
          </button>
        )}
      </div>

      <StatusBanner feedback={feedback} onClose={() => setFeedback(null)} />

      {isEditing ? (
        <form onSubmit={handleSave} className="p-6 sm:p-8 rounded-3xl bg-gray-900 border border-gray-800 space-y-6 shadow-2xl">
          <div className="flex items-center justify-between pb-4 border-b border-gray-800">
            <h2 className="text-xl font-bold text-white">{currentId ? 'Edit Achievement' : 'Add Achievement'}</h2>
            <button type="button" onClick={() => setIsEditing(false)} className="text-gray-400 hover:text-white">
              <X className="w-6 h-6" />
            </button>
          </div>

          <MediaUploadField
            label="Award Badge / Photo (Optional)"
            value={formData.badgeImage || ''}
            onChange={(val) => setFormData({ ...formData, badgeImage: val })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Organization</label>
              <input
                type="text"
                required
                value={formData.organization}
                onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Date / Year</label>
              <input
                type="text"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Display Order</label>
              <input
                type="number"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: Number(e.target.value) })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.published}
              onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
              className="w-5 h-5 rounded bg-gray-950 border-gray-800 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-white">Published</span>
          </label>

          <div className="flex gap-4 pt-4">
            <button type="submit" className="px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold keep-white">
              <Save className="w-5 h-5 inline mr-2" /> Save Achievement
            </button>
            <button type="button" onClick={() => setIsEditing(false)} className="px-6 py-3.5 rounded-xl bg-gray-800 text-gray-200">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {achievements.map((ach) => (
            <div key={ach.id} className="p-6 rounded-3xl bg-gray-900/60 border border-gray-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                {ach.badgeImage && (
                  <img src={ach.badgeImage} alt={ach.title} className="w-14 h-14 rounded-xl object-cover border border-gray-800 flex-shrink-0" />
                )}
                <div className="space-y-1 min-w-0">
                  <span className="text-xs font-mono text-cyan-400">{ach.date}</span>
                  <h3 className="text-lg font-bold text-white truncate">{ach.title}</h3>
                  <p className="text-gray-400 text-sm truncate">{ach.organization}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2 flex-shrink-0">
                <button type="button" onClick={() => handleOpenEdit(ach)} className="p-2 rounded-xl bg-gray-800 text-blue-400 hover:bg-gray-700">
                  <Edit2 className="w-4 h-4" />
                </button>
                {ach.id && <DeleteConfirmButton compact onConfirm={() => deleteAchievement(ach.id!)} />}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
