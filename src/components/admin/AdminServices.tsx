/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { ServiceData } from '../../types';
import { Plus, Edit2, Save, X } from 'lucide-react';
import { DeleteConfirmButton, FeedbackState, StatusBanner } from './AdminFeedback';

export default function AdminServices() {
  const { services, addService, updateService, deleteService } = usePortfolio();

  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const [formData, setFormData] = useState<Omit<ServiceData, 'id'>>({
    title: '',
    description: '',
    icon: 'Sun',
    features: ['Feature 1'],
    order: 1,
    published: true,
  });

  const handleOpenAdd = () => {
    setFormData({
      title: '',
      description: '',
      icon: 'Sun',
      features: ['System Sizing', 'Analysis'],
      order: services.length + 1,
      published: true,
    });
    setCurrentId(null);
    setIsEditing(true);
    setFeedback(null);
  };

  const handleOpenEdit = (item: ServiceData) => {
    setFormData({
      title: item.title,
      description: item.description,
      icon: item.icon || 'Sun',
      features: item.features || [],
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
        features: formData.features.filter(Boolean),
      };
      if (currentId) {
        await updateService(currentId, cleaned);
        setFeedback({ type: 'success', message: 'Service updated and synced!' });
      } else {
        await addService(cleaned);
        setFeedback({ type: 'success', message: 'Service added and synced!' });
      }
      setIsEditing(false);
    } catch {
      setFeedback({ type: 'error', message: 'Failed to save service.' });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">CMS Management</span>
          <h1 className="text-3xl font-extrabold text-white mt-1">Engineering Services</h1>
        </div>
        {!isEditing && (
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/25 transition-all keep-white"
          >
            <Plus className="w-5 h-5" />
            <span>Add Service</span>
          </button>
        )}
      </div>

      <StatusBanner feedback={feedback} onClose={() => setFeedback(null)} />

      {isEditing ? (
        <form onSubmit={handleSave} className="p-6 sm:p-8 rounded-3xl bg-gray-900 border border-gray-800 space-y-6 shadow-2xl">
          <div className="flex items-center justify-between pb-4 border-b border-gray-800">
            <h2 className="text-xl font-bold text-white">{currentId ? 'Edit Service' : 'Add Service'}</h2>
            <button type="button" onClick={() => setIsEditing(false)} className="text-gray-400 hover:text-white">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-medium text-gray-300">Service Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Icon (Sun, Cpu, Zap)</label>
              <input
                type="text"
                value={formData.icon}
                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-medium text-gray-300">Features (comma-separated)</label>
              <input
                type="text"
                value={formData.features.join(', ')}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    features: e.target.value.split(',').map((s) => s.trim()),
                  })
                }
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
              <Save className="w-5 h-5 inline mr-2" /> Save Service
            </button>
            <button type="button" onClick={() => setIsEditing(false)} className="px-6 py-3.5 rounded-xl bg-gray-800 text-gray-200">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {services.map((srv) => (
            <div key={srv.id} className="p-6 rounded-3xl bg-gray-900/60 border border-gray-800 space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <span className="text-xs font-mono text-cyan-400">{srv.icon}</span>
                <h3 className="text-xl font-bold text-white">{srv.title}</h3>
                <p className="text-gray-400 text-sm">{srv.description}</p>
              </div>
              <div className="pt-4 border-t border-gray-800 flex items-center justify-between">
                <span className="text-xs font-mono text-blue-400">{srv.features?.length || 0} features</span>
                <div className="flex items-center space-x-2">
                  <button type="button" onClick={() => handleOpenEdit(srv)} className="p-2 rounded-xl bg-gray-800 text-blue-400 hover:bg-gray-700">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  {srv.id && <DeleteConfirmButton compact onConfirm={() => deleteService(srv.id!)} />}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
