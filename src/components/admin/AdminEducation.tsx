/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { EducationData } from '../../types';
import { Plus, Edit2, Save, X, GraduationCap } from 'lucide-react';
import { DeleteConfirmButton, FeedbackState, StatusBanner } from './AdminFeedback';
import MediaUploadField from './MediaUploadField';

export default function AdminEducation() {
  const { education, addEducation, updateEducation, deleteEducation } = usePortfolio();

  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const [formData, setFormData] = useState<Omit<EducationData, 'id'>>({
    institution: '',
    degree: '',
    department: '',
    campusLogo: '',
    startDate: '',
    endDate: '',
    current: true,
    description: '',
    achievements: [],
    order: 1,
    published: true,
  });

  const handleOpenAdd = () => {
    setFormData({
      institution: 'American International University-Bangladesh (AIUB)',
      degree: 'B.Sc. in Electrical and Electronic Engineering (EEE)',
      department: 'Faculty of Engineering',
      campusLogo: '',
      startDate: '2021',
      endDate: 'Present',
      current: true,
      description: '',
      achievements: ['Dean’s List Honors'],
      order: education.length + 1,
      published: true,
    });
    setCurrentId(null);
    setIsEditing(true);
    setFeedback(null);
  };

  const handleOpenEdit = (item: EducationData) => {
    setFormData({
      institution: item.institution,
      degree: item.degree,
      department: item.department || '',
      campusLogo: item.campusLogo || '',
      startDate: item.startDate,
      endDate: item.endDate,
      current: item.current,
      description: item.description,
      achievements: item.achievements || [],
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
        achievements: formData.achievements.filter(Boolean),
      };
      if (currentId) {
        await updateEducation(currentId, cleaned);
        setFeedback({ type: 'success', message: 'Education record updated!' });
      } else {
        await addEducation(cleaned);
        setFeedback({ type: 'success', message: 'Education record added!' });
      }
      setIsEditing(false);
    } catch {
      setFeedback({ type: 'error', message: 'Failed to save education record.' });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">CMS Management</span>
          <h1 className="text-3xl font-extrabold text-white mt-1">Education Management</h1>
        </div>
        {!isEditing && (
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/25 transition-all keep-white"
          >
            <Plus className="w-5 h-5" />
            <span>Add Education</span>
          </button>
        )}
      </div>

      <StatusBanner feedback={feedback} onClose={() => setFeedback(null)} />

      {isEditing ? (
        <form onSubmit={handleSave} className="p-6 sm:p-8 rounded-3xl bg-gray-900 border border-gray-800 space-y-6 shadow-2xl">
          <div className="flex items-center justify-between pb-4 border-b border-gray-800">
            <h2 className="text-xl font-bold text-white">{currentId ? 'Edit Education' : 'Add Education'}</h2>
            <button type="button" onClick={() => setIsEditing(false)} className="text-gray-400 hover:text-white">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Institution</label>
              <input
                type="text"
                required
                value={formData.institution}
                onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Degree</label>
              <input
                type="text"
                required
                value={formData.degree}
                onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Department / Faculty</label>
              <input
                type="text"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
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

          <MediaUploadField
            label="Campus / University Logo (Upload Emblem or Paste URL)"
            value={formData.campusLogo || ''}
            onChange={(val) => setFormData({ ...formData, campusLogo: val })}
            placeholder="https://... or click Upload Image to upload campus logo"
          />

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
            <label className="text-sm font-medium text-gray-300">Achievements (comma-separated)</label>
            <input
              type="text"
              value={formData.achievements.join(', ')}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  achievements: e.target.value.split(',').map((s) => s.trim()),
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
              <span className="text-sm font-medium text-white">Currently Enrolled</span>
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
              <Save className="w-5 h-5 inline mr-2" /> Save Education
            </button>
            <button type="button" onClick={() => setIsEditing(false)} className="px-6 py-3.5 rounded-xl bg-gray-800 text-gray-200">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {education.map((edu) => (
            <div key={edu.id} className="p-6 rounded-3xl bg-gray-900/60 border border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start space-x-4">
                <div className="w-14 h-14 rounded-2xl bg-white/95 border border-gray-700 flex items-center justify-center shrink-0 overflow-hidden p-1.5">
                  {edu.campusLogo ? (
                    <img
                      src={edu.campusLogo}
                      alt={`${edu.institution} logo`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <GraduationCap className="w-6 h-6 text-blue-600" />
                  )}
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="text-blue-400">{edu.startDate} - {edu.endDate}</span>
                    {!edu.published && (
                      <>
                        <span className="text-gray-600">·</span>
                        <span className="text-amber-400">Draft</span>
                      </>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-white">{edu.degree}</h3>
                  <p className="text-gray-400 text-sm">{edu.institution} {edu.department ? `· ${edu.department}` : ''}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button type="button" onClick={() => handleOpenEdit(edu)} className="p-2 rounded-xl bg-gray-800 text-blue-400 hover:bg-gray-700">
                  <Edit2 className="w-4 h-4" />
                </button>
                {edu.id && <DeleteConfirmButton compact onConfirm={() => deleteEducation(edu.id!)} />}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
