/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { SkillData } from '../../types';
import { Plus, Edit2, Save, X } from 'lucide-react';
import { DeleteConfirmButton, FeedbackState, StatusBanner } from './AdminFeedback';

export default function AdminSkills() {
  const { skills, addSkill, updateSkill, deleteSkill } = usePortfolio();

  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const [formData, setFormData] = useState<Omit<SkillData, 'id'>>({
    name: '',
    category: 'Electrical Engineering',
    description: '',
    icon: 'Cpu',
    proficiencyLabel: 'Advanced',
    order: 1,
    published: true,
  });

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      category: 'Electrical Engineering',
      description: '',
      icon: 'Cpu',
      proficiencyLabel: 'Advanced',
      order: skills.length + 1,
      published: true,
    });
    setCurrentId(null);
    setIsEditing(true);
    setFeedback(null);
  };

  const handleOpenEdit = (item: SkillData) => {
    setFormData({
      name: item.name,
      category: item.category,
      description: item.description,
      icon: item.icon,
      proficiencyLabel: item.proficiencyLabel,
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
        await updateSkill(currentId, formData);
        setFeedback({ type: 'success', message: `Skill "${formData.name}" updated!` });
      } else {
        await addSkill(formData);
        setFeedback({ type: 'success', message: `Skill "${formData.name}" added!` });
      }
      setIsEditing(false);
    } catch {
      setFeedback({ type: 'error', message: 'Failed to save skill.' });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">CMS Management</span>
          <h1 className="text-3xl font-extrabold text-white mt-1">Skills & Engineering Tools</h1>
        </div>
        {!isEditing && (
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/25 transition-all keep-white"
          >
            <Plus className="w-5 h-5" />
            <span>Add Skill</span>
          </button>
        )}
      </div>

      <StatusBanner feedback={feedback} onClose={() => setFeedback(null)} />

      {isEditing ? (
        <form onSubmit={handleSave} className="p-6 sm:p-8 rounded-3xl bg-gray-900 border border-gray-800 space-y-6 shadow-2xl">
          <div className="flex items-center justify-between pb-4 border-b border-gray-800">
            <h2 className="text-xl font-bold text-white">{currentId ? 'Edit Skill' : 'Add Skill'}</h2>
            <button type="button" onClick={() => setIsEditing(false)} className="text-gray-400 hover:text-white">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-medium text-gray-300">Skill Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as SkillData['category'] })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Electrical Engineering">Electrical Engineering</option>
                <option value="Programming">Programming</option>
                <option value="Embedded Systems">Embedded Systems</option>
                <option value="Simulation Tools">Simulation Tools</option>
                <option value="Design Tools">Design Tools</option>
                <option value="Soft Skills">Soft Skills</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Proficiency Label</label>
              <input
                type="text"
                value={formData.proficiencyLabel}
                onChange={(e) => setFormData({ ...formData, proficiencyLabel: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Icon (Sun, Cpu, Zap, PenTool, Code)</label>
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
              <Save className="w-5 h-5 inline mr-2" /> Save Skill
            </button>
            <button type="button" onClick={() => setIsEditing(false)} className="px-6 py-3.5 rounded-xl bg-gray-800 text-gray-200">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {skills.map((skill) => (
            <div key={skill.id} className="p-6 rounded-3xl bg-gray-900/60 border border-gray-800 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-md">
                    {skill.category}
                  </span>
                  {!skill.published && (
                    <span className="text-[11px] font-mono text-amber-400">Draft</span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-white">{skill.name}</h3>
                <p className="text-gray-400 text-sm line-clamp-2">{skill.description}</p>
              </div>
              <div className="pt-4 border-t border-gray-800 flex items-center justify-between">
                <span className="text-xs font-mono text-gray-500">{skill.proficiencyLabel}</span>
                <div className="flex items-center space-x-2">
                  <button type="button" onClick={() => handleOpenEdit(skill)} className="p-2 rounded-xl bg-gray-800 text-blue-400 hover:bg-gray-700">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  {skill.id && <DeleteConfirmButton compact onConfirm={() => deleteSkill(skill.id!)} />}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
