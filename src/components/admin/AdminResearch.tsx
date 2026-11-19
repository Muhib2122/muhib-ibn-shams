/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { ResearchData } from '../../types';
import { Plus, Edit2, Save, X } from 'lucide-react';
import MediaUploadField from './MediaUploadField';
import { DeleteConfirmButton, FeedbackState, StatusBanner } from './AdminFeedback';

export default function AdminResearch() {
  const { research, addResearch, updateResearch, deleteResearch } = usePortfolio();

  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const [formData, setFormData] = useState<Omit<ResearchData, 'id'>>({
    title: '',
    abstract: '',
    researchArea: '',
    authors: '',
    journalOrConference: '',
    publicationDate: '',
    doi: '',
    pdfUrl: '',
    externalUrl: '',
    published: true,
    order: 1,
  });

  const handleOpenAdd = () => {
    setFormData({
      title: '',
      abstract: '',
      researchArea: 'Smart Grid & Renewable Energy',
      authors: 'Muhib Ibn Shams',
      journalOrConference: 'AIUB Journal',
      publicationDate: '2025-06-15',
      doi: '',
      pdfUrl: '',
      externalUrl: '',
      published: true,
      order: research.length + 1,
    });
    setCurrentId(null);
    setIsEditing(true);
    setFeedback(null);
  };

  const handleOpenEdit = (item: ResearchData) => {
    setFormData({
      title: item.title,
      abstract: item.abstract,
      researchArea: item.researchArea,
      authors: item.authors,
      journalOrConference: item.journalOrConference,
      publicationDate: item.publicationDate,
      doi: item.doi || '',
      pdfUrl: item.pdfUrl || '',
      externalUrl: item.externalUrl || '',
      published: item.published,
      order: item.order,
    });
    setCurrentId(item.id || null);
    setIsEditing(true);
    setFeedback(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (currentId) {
        await updateResearch(currentId, formData);
        setFeedback({ type: 'success', message: 'Research study updated!' });
      } else {
        await addResearch(formData);
        setFeedback({ type: 'success', message: 'Research study added!' });
      }
      setIsEditing(false);
    } catch {
      setFeedback({ type: 'error', message: 'Failed to save research record.' });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">CMS Management</span>
          <h1 className="text-3xl font-extrabold text-white mt-1">Research & Publications</h1>
        </div>
        {!isEditing && (
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/25 transition-all keep-white"
          >
            <Plus className="w-5 h-5" />
            <span>Add Research Study</span>
          </button>
        )}
      </div>

      <StatusBanner feedback={feedback} onClose={() => setFeedback(null)} />

      {isEditing ? (
        <form onSubmit={handleSave} className="p-6 sm:p-8 rounded-3xl bg-gray-900 border border-gray-800 space-y-6 shadow-2xl">
          <div className="flex items-center justify-between pb-4 border-b border-gray-800">
            <h2 className="text-xl font-bold text-white">{currentId ? 'Edit Research' : 'Add Research'}</h2>
            <button type="button" onClick={() => setIsEditing(false)} className="text-gray-400 hover:text-white">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
            <div className="space-y-2 sm:col-span-3">
              <label className="text-sm font-medium text-gray-300">Research Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Order</label>
              <input
                type="number"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: Number(e.target.value) })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Research Area</label>
              <input
                type="text"
                value={formData.researchArea}
                onChange={(e) => setFormData({ ...formData, researchArea: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Authors</label>
              <input
                type="text"
                value={formData.authors}
                onChange={(e) => setFormData({ ...formData, authors: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Journal / Conference</label>
              <input
                type="text"
                value={formData.journalOrConference}
                onChange={(e) => setFormData({ ...formData, journalOrConference: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Publication Date</label>
              <input
                type="text"
                value={formData.publicationDate}
                onChange={(e) => setFormData({ ...formData, publicationDate: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">DOI</label>
              <input
                type="text"
                value={formData.doi || ''}
                onChange={(e) => setFormData({ ...formData, doi: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500 font-mono text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <MediaUploadField
              label="Research Paper PDF (URL or Upload)"
              mode="file"
              value={formData.pdfUrl || ''}
              onChange={(val) => setFormData({ ...formData, pdfUrl: val })}
            />
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase">External Paper URL</label>
              <input
                type="text"
                value={formData.externalUrl || ''}
                onChange={(e) => setFormData({ ...formData, externalUrl: e.target.value })}
                placeholder="https://ieeexplore.ieee.org/..."
                className="w-full p-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500 font-mono text-xs"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Abstract</label>
            <textarea
              rows={4}
              value={formData.abstract}
              onChange={(e) => setFormData({ ...formData, abstract: e.target.value })}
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
              <Save className="w-5 h-5 inline mr-2" /> Save Research
            </button>
            <button type="button" onClick={() => setIsEditing(false)} className="px-6 py-3.5 rounded-xl bg-gray-800 text-gray-200">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {research.map((res) => (
            <div key={res.id} className="p-6 rounded-3xl bg-gray-900/60 border border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <span className="text-xs font-mono text-cyan-400">{res.researchArea}</span>
                <h3 className="text-xl font-bold text-white">{res.title}</h3>
                <p className="text-gray-400 text-sm line-clamp-1">{res.abstract}</p>
              </div>
              <div className="flex items-center space-x-2">
                <button type="button" onClick={() => handleOpenEdit(res)} className="p-2 rounded-xl bg-gray-800 text-blue-400 hover:bg-gray-700">
                  <Edit2 className="w-4 h-4" />
                </button>
                {res.id && <DeleteConfirmButton compact onConfirm={() => deleteResearch(res.id!)} />}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
