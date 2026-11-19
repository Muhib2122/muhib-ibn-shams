/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { Save } from 'lucide-react';
import MediaUploadField from './MediaUploadField';
import { StatusBanner, FeedbackState } from './AdminFeedback';

export default function AdminProfile() {
  const { profile, updateProfile } = usePortfolio();

  const [formData, setFormData] = useState({
    fullName: '',
    professionalTitle: '',
    shortBio: '',
    detailedBio: '',
    profileImage: '',
    location: '',
    university: '',
    department: '',
    academicStatus: '',
    cgpa: '',
    completedCredits: '',
    email: '',
    phone: '',
    website: '',
    googleSitesUrl: '',
  });

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  useEffect(() => {
    if (profile) {
      setFormData({
        fullName: profile.fullName || '',
        professionalTitle: profile.professionalTitle || '',
        shortBio: profile.shortBio || '',
        detailedBio: profile.detailedBio || '',
        profileImage: profile.profileImage || '',
        location: profile.location || '',
        university: profile.university || '',
        department: profile.department || '',
        academicStatus: profile.academicStatus || '',
        cgpa: profile.cgpa || '',
        completedCredits: profile.completedCredits || '',
        email: profile.email || '',
        phone: profile.phone || '',
        website: profile.website || '',
        googleSitesUrl: profile.googleSitesUrl || '',
      });
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await updateProfile(formData);
      setFeedback({
        type: 'success',
        message: 'Profile & bio saved and synced live to Portfolio & AI Assistant!',
      });
    } catch {
      setFeedback({ type: 'error', message: 'Failed to update profile.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">CMS Management</span>
        <h1 className="text-3xl font-extrabold text-white mt-1">Profile, Academic Info & Picture</h1>
      </div>

      <StatusBanner feedback={feedback} onClose={() => setFeedback(null)} />

      <form
        onSubmit={handleSubmit}
        className="p-6 sm:p-8 rounded-3xl bg-gray-900/60 border border-gray-800 space-y-6 shadow-xl"
      >
        <MediaUploadField
          label="Profile Picture (URL or Upload Photo)"
          value={formData.profileImage}
          onChange={(val) => setFormData({ ...formData, profileImage: val })}
          helperText="Displayed on the About page and synced across your profile card."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Full Name</label>
            <input
              type="text"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Professional Title</label>
            <input
              type="text"
              value={formData.professionalTitle}
              onChange={(e) => setFormData({ ...formData, professionalTitle: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">Short Bio</label>
          <textarea
            rows={2}
            value={formData.shortBio}
            onChange={(e) => setFormData({ ...formData, shortBio: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">Detailed Biography</label>
          <textarea
            rows={5}
            value={formData.detailedBio}
            onChange={(e) => setFormData({ ...formData, detailedBio: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">University</label>
            <input
              type="text"
              value={formData.university}
              onChange={(e) => setFormData({ ...formData, university: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Department</label>
            <input
              type="text"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Academic Status</label>
            <input
              type="text"
              value={formData.academicStatus}
              onChange={(e) => setFormData({ ...formData, academicStatus: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Location</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">CGPA</label>
            <input
              type="text"
              value={formData.cgpa}
              onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Completed Credits</label>
            <input
              type="text"
              value={formData.completedCredits}
              onChange={(e) => setFormData({ ...formData, completedCredits: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Phone</label>
            <input
              type="text"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Personal Website</label>
            <input
              type="text"
              value={formData.website}
              onChange={(e) => setFormData({ ...formData, website: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500 font-mono text-xs"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Google Sites URL</label>
            <input
              type="text"
              value={formData.googleSitesUrl}
              onChange={(e) => setFormData({ ...formData, googleSitesUrl: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500 font-mono text-xs"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center space-x-2 px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/25 transition-all disabled:opacity-50 keep-white"
        >
          <Save className="w-5 h-5" />
          <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
        </button>
      </form>
    </div>
  );
}
