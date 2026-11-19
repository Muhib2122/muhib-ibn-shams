/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { ExperienceData } from '../../types';
import { Plus, Edit2, Save, X } from 'lucide-react';
import { DeleteConfirmButton, FeedbackState, StatusBanner } from './AdminFeedback';

export default function AdminExperience() {
  const { experience, addExperience, updateExperience, deleteExperience } = usePortfolio();
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const [formData, setFormData] = useState<Omit<ExperienceData, 'id'>>({
    position: '',
    organization: '',
    employmentType: 'Academic Research',
    startDate: '',
    endDate: '',
    current: true,
    description: '',
    skillsGained: [],
    order: 1,
    published: true,
  });

  const handleOpenAdd = () => {
    setFormData({
      position: '',
      organization: '',
      employmentType: 'Academic Research',
      startDate: '',
      endDate: '',
      current: true,
      description: '',
      skillsGained: [],
      order: experience.length + 1,
      published: true,
    });
    setCurrentId(null);
    setIsEditing(true);
    setFeedback(null);
  };

  const handleOpenEdit = (item: ExperienceData) => {
    setFormData({
      position: item.position,
      organization: item.organization,
      employmentType: item.employmentType || 'Academic Research',
      startDate: item.startDate,
      endDate: item.endDate,
      current: item.current,
      description: item.description,
      skillsGained: item.skillsGained || [],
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
      const cleaned = {
        ...formData,
        skillsGained: formData.skillsGained.filter(Boolean),
      };
      if (currentId) {
        await updateExperience(currentId, cleaned);
        setFeedback({ type: 'success', message: 'Experience updated!' });
      } else {
        await addExperience(cleaned);
        setFeedback({ type: 'success', message: 'Experience added!' });
      }
      setIsEditing(false);
    } catch {
      setFeedback({ type: 'error', message: 'Failed to save experience.' });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">CMS Management</span>
          <h1 className="text-3xl font-extrabold text-white mt-1">Experience Management</h1>
        </div>
        {!isEditing && (
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/25 transition-all keep-white"
          >
            <Plus className="w-5 h-5" />
            <span>Add Experience</span>
          </button>
        )}
      </div>

      <StatusBanner feedback={feedback} onClose={() => setFeedback(null)} />

      {isEditing ? (
        <form onSubmit={handleSave} className="p-6 sm:p-8 rounded-3xl bg-gray-900 border border-gray-800 space-y-6 shadow-2xl">
          <div className="flex items-center justify-between pb-4 border-b border-gray-800">
            <h2 className="text-xl font-bold text-white">{currentId ? 'Edit Experience' : 'Add Experience'}</h2>
            <button type="button" onClick={() => setIsEditing(false)} className="text-gray-400 hover:text-white">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Position</label>
              <input
                type="text"
                required
                value={formData.position}
                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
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
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Employment Type</label>
              <input
                type="text"
                value={formData.employmentType}
                onChange={(e) => setFormData({ ...formData, employmentType: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Start Date</label>
              <input
                type="text"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">End Date</label>
              <input
                type="text"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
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

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Skills Gained (comma-separated)</label>
            <input
              type="text"
              value={formData.skillsGained.join(', ')}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  skillsGained: e.target.value.split(',').map((s) => s.trim()),
                })
              }
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.current}
                onChange={(e) => setFormData({ ...formData, current: e.target.checked })}
                className="w-5 h-5 rounded bg-gray-950 border-gray-800 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-white">Currently Working Here</span>
            </label>

            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.published}
                onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                className="w-5 h-5 rounded bg-gray-950 border-gray-800 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-white">Published</span>
            </label>
          </div>

          <div className="flex gap-4 pt-4">
            <button type="submit" className="px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold keep-white">
              <Save className="w-5 h-5 inline mr-2" /> Save Experience
            </button>
            <button type="button" onClick={() => setIsEditing(false)} className="px-6 py-3.5 rounded-xl bg-gray-800 text-gray-200">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {experience.map((exp) => (
            <div key={exp.id} className="p-6 rounded-3xl bg-gray-900/60 border border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <span className="text-xs font-mono text-cyan-400">
                  {exp.startDate} - {exp.current ? 'Present' : exp.endDate} • {exp.employmentType}
                </span>
                <h3 className="text-xl font-bold text-white">{exp.position}</h3>
                <p className="text-gray-400 text-sm">{exp.organization}</p>
              </div>
              <div className="flex items-center space-x-2">
                <button type="button" onClick={() => handleOpenEdit(exp)} className="p-2 rounded-xl bg-gray-800 text-blue-400 hover:bg-gray-700">
                  <Edit2 className="w-4 h-4" />
                </button>
                {exp.id && <DeleteConfirmButton compact onConfirm={() => deleteExperience(exp.id!)} />}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
