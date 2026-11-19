/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { ProjectData, ProjectRoadmapPhase } from '../../types';
import { Plus, Edit2, Eye, EyeOff, Save, X, Star, GitCommitHorizontal, Trash2, Sparkles } from 'lucide-react';
import MediaUploadField from './MediaUploadField';
import { DeleteConfirmButton, FeedbackState, StatusBanner } from './AdminFeedback';

export default function AdminProjects() {
  const { projects, addProject, updateProject, deleteProject } = usePortfolio();

  const [isEditing, setIsEditing] = useState(false);
  const [currentSlug, setCurrentSlug] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const [formData, setFormData] = useState<ProjectData>({
    title: '',
    slug: '',
    shortDescription: '',
    fullDescription: '',
    coverImage: '',
    galleryImages: [],
    category: 'Renewable Energy',
    technologies: ['Arduino', 'React'],
    hardwareComponents: ['ESP32'],
    softwareTools: ['Arduino IDE'],
    objectives: '',
    implementationDetails: '',
    results: '',
    roadmapPhases: [],
    githubUrl: '',
    liveDemoUrl: '',
    videoUrl: '',
    featured: false,
    published: true,
    order: 1,
  });

  const handleOpenAdd = () => {
    setFormData({
      title: '',
      slug: '',
      shortDescription: '',
      fullDescription: '',
      coverImage:
        'https://images.unsplash.com/photo-1509391365360-e975fb9c36d7?auto=format&fit=crop&w=1000&q=80',
      galleryImages: [],
      category: 'Renewable Energy',
      technologies: ['Arduino', 'React'],
      hardwareComponents: ['ESP32'],
      softwareTools: ['Arduino IDE'],
      objectives: '',
      implementationDetails: '',
      results: '',
      roadmapPhases: [
        {
          phase: 'Phase 01 · Requirements & Architecture',
          timeframe: 'Weeks 1–2',
          status: 'completed',
          summary: 'Defined system specifications, power budget, and component topology.',
          deliverables: ['System Spec', 'Block Diagram'],
        },
        {
          phase: 'Phase 02 · Simulation & Schematic',
          timeframe: 'Weeks 3–4',
          status: 'completed',
          summary: 'Validated circuit performance and control algorithm in simulation.',
          deliverables: ['Simulation Model', 'PCB Schematic'],
        },
        {
          phase: 'Phase 03 · Hardware Build & Firmware',
          timeframe: 'Weeks 5–7',
          status: 'in-progress',
          summary: 'Assembled microcontroller hardware, sensor integration, and embedded C++ firmware.',
          deliverables: ['Prototype Bench', 'Firmware v1.0'],
        },
      ],
      githubUrl: '',
      liveDemoUrl: '',
      videoUrl: '',
      featured: false,
      published: true,
      order: projects.length + 1,
    });
    setCurrentSlug(null);
    setIsEditing(true);
    setFeedback(null);
  };

  const handleOpenEdit = (proj: ProjectData) => {
    setFormData({
      ...proj,
      galleryImages: proj.galleryImages || [],
      technologies: proj.technologies || [],
      hardwareComponents: proj.hardwareComponents || [],
      softwareTools: proj.softwareTools || [],
      objectives: proj.objectives || '',
      implementationDetails: proj.implementationDetails || '',
      roadmapPhases: proj.roadmapPhases || [],
      videoUrl: proj.videoUrl || '',
    });
    setCurrentSlug(proj.slug);
    setIsEditing(true);
    setFeedback(null);
  };

  const parseCommaList = (val: string): string[] =>
    val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const cleanedPhases = (formData.roadmapPhases || [])
        .filter((ph) => ph.phase.trim())
        .map((ph) => ({
          ...ph,
          phase: ph.phase.trim(),
          timeframe: ph.timeframe.trim(),
          summary: ph.summary.trim(),
          deliverables: (ph.deliverables || []).filter(Boolean),
        }));

      const cleaned: ProjectData = {
        ...formData,
        technologies: formData.technologies.filter(Boolean),
        hardwareComponents: (formData.hardwareComponents || []).filter(Boolean),
        softwareTools: (formData.softwareTools || []).filter(Boolean),
        galleryImages: (formData.galleryImages || []).filter(Boolean),
        roadmapPhases: cleanedPhases,
      };

      if (currentSlug) {
        await updateProject(currentSlug, cleaned);
        setFeedback({ type: 'success', message: `Project "${cleaned.title}" updated and synced!` });
      } else {
        const slug =
          cleaned.slug ||
          cleaned.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '') ||
          `project-${Date.now()}`;
        await addProject({ ...cleaned, slug });
        setFeedback({ type: 'success', message: `Project "${cleaned.title}" created and synced!` });
      }
      setIsEditing(false);
    } catch {
      setFeedback({ type: 'error', message: 'Failed to save project.' });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (proj: ProjectData) => {
    await updateProject(proj.slug, { published: !proj.published });
  };

  const handleAddGallerySlot = () => {
    setFormData((prev) => ({
      ...prev,
      galleryImages: [...(prev.galleryImages || []), ''],
    }));
  };

  const handleGalleryChange = (idx: number, val: string) => {
    setFormData((prev) => {
      const next = [...(prev.galleryImages || [])];
      next[idx] = val;
      return { ...prev, galleryImages: next };
    });
  };

  const handleRemoveGallery = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      galleryImages: (prev.galleryImages || []).filter((_, i) => i !== idx),
    }));
  };

  const handleAddPhase = () => {
    const nextNum = (formData.roadmapPhases?.length || 0) + 1;
    setFormData((prev) => ({
      ...prev,
      roadmapPhases: [
        ...(prev.roadmapPhases || []),
        {
          phase: `Phase 0${nextNum} · Milestone Title`,
          timeframe: `Week ${nextNum * 2 - 1}–${nextNum * 2}`,
          status: 'completed',
          summary: '',
          deliverables: [],
        },
      ],
    }));
  };

  const handleGenerateDefaultPhases = () => {
    const generated: ProjectRoadmapPhase[] = [
      {
        phase: 'Phase 01 · Requirements & System Architecture',
        timeframe: 'Weeks 1–2',
        status: 'completed',
        summary: formData.objectives || 'Defined specifications, system sizing, and component architecture.',
        deliverables: ['Technical Specification', 'Block Diagram'],
      },
      {
        phase: 'Phase 02 · Simulation & Schematic Modeling',
        timeframe: 'Weeks 3–4',
        status: 'completed',
        summary: `Simulated subsystems using ${(formData.softwareTools || []).join(', ') || 'MATLAB / Proteus'}.`,
        deliverables: ['Simulation Model', 'Circuit Schematic'],
      },
      {
        phase: 'Phase 03 · Hardware Assembly & Firmware',
        timeframe: 'Weeks 5–7',
        status: 'completed',
        summary:
          formData.implementationDetails ||
          `Built hardware prototype using ${(formData.hardwareComponents || []).join(', ') || 'embedded controllers'}.`,
        deliverables: ['Hardware Prototype', 'Embedded Firmware'],
      },
      {
        phase: 'Phase 04 · Validation & Field Benchmarking',
        timeframe: 'Weeks 8–9',
        status: 'completed',
        summary: formData.results || 'Completed laboratory calibration and efficiency benchmarking.',
        deliverables: ['Test Report', 'Performance Benchmark'],
      },
    ];
    setFormData((prev) => ({ ...prev, roadmapPhases: generated }));
  };

  const handlePhaseChange = (idx: number, patch: Partial<ProjectRoadmapPhase>) => {
    setFormData((prev) => {
      const next = [...(prev.roadmapPhases || [])];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, roadmapPhases: next };
    });
  };

  const handleRemovePhase = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      roadmapPhases: (prev.roadmapPhases || []).filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">CMS Management</span>
          <h1 className="text-3xl font-extrabold text-white mt-1">Projects, Pictures & Hardware Specs</h1>
        </div>
        {!isEditing && (
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/25 transition-all keep-white"
          >
            <Plus className="w-5 h-5" />
            <span>Add New Project</span>
          </button>
        )}
      </div>

      <StatusBanner feedback={feedback} onClose={() => setFeedback(null)} />

      {isEditing ? (
        <form onSubmit={handleSave} className="p-6 sm:p-8 rounded-3xl bg-gray-900 border border-gray-800 space-y-6 shadow-2xl">
          <div className="flex items-center justify-between pb-4 border-b border-gray-800">
            <h2 className="text-xl font-bold text-white">
              {currentSlug ? 'Edit Engineering Project' : 'Add New Engineering Project'}
            </h2>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-medium text-gray-300">Project Title *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Slug (URL identifier)</label>
              <input
                type="text"
                value={formData.slug}
                disabled={!!currentSlug}
                placeholder="auto-generated-if-empty"
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500 font-mono text-xs disabled:opacity-60"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Category</label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <MediaUploadField
            label="Cover Image (URL or Upload Photo)"
            value={formData.coverImage}
            onChange={(val) => setFormData({ ...formData, coverImage: val })}
          />

          {/* Gallery Images */}
          <div className="space-y-3 p-4 rounded-2xl bg-gray-950/60 border border-gray-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-gray-400 uppercase">
                Gallery Pictures ({formData.galleryImages?.length || 0})
              </span>
              <button
                type="button"
                onClick={handleAddGallerySlot}
                className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30 text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Gallery Image</span>
              </button>
            </div>
            {(formData.galleryImages || []).map((imgUrl, idx) => (
              <div key={idx} className="space-y-2 pt-2 border-t border-gray-800/80">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleRemoveGallery(idx)}
                    className="text-xs text-red-400 hover:underline"
                  >
                    Remove Image #{idx + 1}
                  </button>
                </div>
                <MediaUploadField
                  label={`Gallery Image #${idx + 1}`}
                  value={imgUrl}
                  onChange={(val) => handleGalleryChange(idx, val)}
                />
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Short Description</label>
            <textarea
              rows={2}
              value={formData.shortDescription}
              onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Full Technical Description</label>
            <textarea
              rows={4}
              value={formData.fullDescription}
              onChange={(e) => setFormData({ ...formData, fullDescription: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Objectives</label>
              <textarea
                rows={3}
                value={formData.objectives}
                onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Implementation Details</label>
              <textarea
                rows={3}
                value={formData.implementationDetails}
                onChange={(e) => setFormData({ ...formData, implementationDetails: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Technologies (comma-separated)</label>
              <input
                type="text"
                value={formData.technologies.join(', ')}
                onChange={(e) => setFormData({ ...formData, technologies: parseCommaList(e.target.value) })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Hardware Components (comma-separated)</label>
              <input
                type="text"
                value={formData.hardwareComponents?.join(', ') || ''}
                onChange={(e) =>
                  setFormData({ ...formData, hardwareComponents: parseCommaList(e.target.value) })
                }
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Software Tools (comma-separated)</label>
              <input
                type="text"
                value={formData.softwareTools?.join(', ') || ''}
                onChange={(e) =>
                  setFormData({ ...formData, softwareTools: parseCommaList(e.target.value) })
                }
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">GitHub URL</label>
              <input
                type="text"
                value={formData.githubUrl || ''}
                onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500 font-mono text-xs"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Live Demo / Reference URL</label>
              <input
                type="text"
                value={formData.liveDemoUrl || ''}
                onChange={(e) => setFormData({ ...formData, liveDemoUrl: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500 font-mono text-xs"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Video Demo URL</label>
              <input
                type="text"
                value={formData.videoUrl || ''}
                onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500 font-mono text-xs"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Results & Performance</label>
            <input
              type="text"
              value={formData.results}
              onChange={(e) => setFormData({ ...formData, results: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Development Lifecycle Roadmap Phases Editor */}
          <div className="space-y-4 p-5 rounded-2xl bg-gray-950/60 border border-gray-800">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center space-x-2">
                <GitCommitHorizontal className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-mono text-gray-300 uppercase">
                  Development Lifecycle Roadmap ({formData.roadmapPhases?.length || 0} Phases)
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleGenerateDefaultPhases}
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-cyan-300 border border-gray-700 text-xs font-semibold"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Auto-Fill EEE Phases</span>
                </button>
                <button
                  type="button"
                  onClick={handleAddPhase}
                  className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30 text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Phase</span>
                </button>
              </div>
            </div>

            {(!formData.roadmapPhases || formData.roadmapPhases.length === 0) && (
              <p className="text-xs text-gray-400">
                No custom phases set — the public Project Detail view automatically generates a 5-stage engineering timeline from your project specs, or click &ldquo;Add Phase&rdquo; / &ldquo;Auto-Fill EEE Phases&rdquo; to customize.
              </p>
            )}

            <div className="space-y-4">
              {(formData.roadmapPhases || []).map((ph, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-gray-900 border border-gray-800 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-blue-400">Milestone 0{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => handleRemovePhase(idx)}
                      className="inline-flex items-center space-x-1 text-xs text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        placeholder="Phase Title (e.g. Phase 01 · PCB Layout)"
                        value={ph.phase}
                        onChange={(e) => handlePhaseChange(idx, { phase: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-800 text-sm text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        placeholder="Timeframe (e.g. Weeks 1–2)"
                        value={ph.timeframe}
                        onChange={(e) => handlePhaseChange(idx, { timeframe: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-800 text-sm text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <select
                        value={ph.status}
                        onChange={(e) =>
                          handlePhaseChange(idx, {
                            status: e.target.value as ProjectRoadmapPhase['status'],
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-800 text-sm text-white focus:outline-none focus:border-blue-500"
                      >
                        <option value="completed">Completed</option>
                        <option value="in-progress">In Progress</option>
                        <option value="planned">Planned</option>
                      </select>
                    </div>
                  </div>

                  <textarea
                    rows={2}
                    placeholder="What engineering tasks were completed in this phase?"
                    value={ph.summary}
                    onChange={(e) => handlePhaseChange(idx, { summary: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-800 text-sm text-white focus:outline-none focus:border-blue-500"
                  />

                  <input
                    type="text"
                    placeholder="Deliverables (comma-separated, e.g. Simulink Model, Gerber Files)"
                    value={(ph.deliverables || []).join(', ')}
                    onChange={(e) =>
                      handlePhaseChange(idx, {
                        deliverables: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-800 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-gray-800">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.published}
                onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                className="w-5 h-5 rounded bg-gray-950 border-gray-800 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-white">Published (Visible publicly & synced to AI)</span>
            </label>

            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.featured}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                className="w-5 h-5 rounded bg-gray-950 border-gray-800 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-white">Featured on Homepage</span>
            </label>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center space-x-2 px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/25 transition-all keep-white"
            >
              <Save className="w-5 h-5" />
              <span>{saving ? 'Saving...' : 'Save Project'}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-6 py-3.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 font-semibold transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((proj) => (
            <div
              key={proj.slug}
              className="rounded-3xl bg-gray-900/60 border border-gray-800 overflow-hidden flex flex-col justify-between"
            >
              {proj.coverImage && (
                <div className="h-40 bg-gray-950 relative overflow-hidden">
                  <img
                    src={proj.coverImage}
                    alt={proj.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-mono border ${
                        proj.published
                          ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/40'
                          : 'bg-amber-950/90 text-amber-300 border-amber-500/40'
                      }`}
                    >
                      {proj.published ? 'Published' : 'Draft'}
                    </span>
                    {proj.featured && (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-blue-950/90 text-blue-300 border border-blue-500/40 inline-flex items-center gap-1">
                        <Star className="w-3 h-3" /> Featured
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="p-6 space-y-3 flex-1">
                <span className="text-xs font-mono text-blue-400">{proj.category}</span>
                <h3 className="text-lg font-bold text-white">{proj.title}</h3>
                <p className="text-gray-400 text-sm line-clamp-2">{proj.shortDescription}</p>
              </div>

              <div className="px-6 py-4 border-t border-gray-800 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => void handleTogglePublished(proj)}
                  className="inline-flex items-center space-x-1.5 text-xs font-mono text-gray-300 hover:text-white px-2.5 py-1.5 rounded-lg bg-gray-800"
                  title="Toggle Published Status"
                >
                  {proj.published ? <Eye className="w-3.5 h-3.5 text-emerald-400" /> : <EyeOff className="w-3.5 h-3.5 text-amber-400" />}
                  <span>{proj.published ? 'Hide' : 'Publish'}</span>
                </button>

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(proj)}
                    className="p-2 rounded-xl bg-gray-800 text-blue-400 hover:bg-gray-700 transition-colors"
                    title="Edit Project"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <DeleteConfirmButton compact onConfirm={() => deleteProject(proj.slug)} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
