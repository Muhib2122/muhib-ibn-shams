/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CheckCircle2, Save, X } from 'lucide-react';
import type { SyncProposalData, SyncTargetSection } from '../../types';

const SECTION_OPTIONS: Array<{ value: SyncTargetSection; label: string }> = [
  { value: 'projects', label: 'Project' },
  { value: 'research', label: 'Research Paper' },
  { value: 'experience', label: 'Experience / Role' },
  { value: 'certificates', label: 'Certificate' },
  { value: 'achievements', label: 'Achievement / Award' },
  { value: 'education', label: 'Education' },
  { value: 'skills', label: 'Skill' },
];

const LONG_TEXT_FIELDS = new Set([
  'description',
  'abstract',
  'fullDescription',
  'shortDescription',
  'objectives',
  'implementationDetails',
  'results',
]);

const HIDDEN_FIELDS = new Set(['order', 'published', 'galleryImages']);

function formatFieldLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}

interface Props {
  proposal: SyncProposalData;
  busy?: boolean;
  onCancel: () => void;
  onSave: (patch: Partial<SyncProposalData>) => Promise<void>;
  onSaveAndApprove: (updated: SyncProposalData) => Promise<void>;
}

export default function PendingProposalEditor({
  proposal,
  busy = false,
  onCancel,
  onSave,
  onSaveAndApprove,
}: Props) {
  const [title, setTitle] = useState(proposal.title);
  const [targetSection, setTargetSection] = useState<SyncTargetSection>(proposal.targetSection);
  const [draft, setDraft] = useState<Record<string, unknown>>({ ...(proposal.proposedData || {}) });

  const imageUrl = String(draft.coverImage || draft.certificateImage || draft.badgeImage || '').trim();

  const updateField = (key: string, value: unknown) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const buildUpdatedProposal = (): SyncProposalData => {
    const nextData: Record<string, unknown> = { ...draft };
    // Keep section's primary title/name/position field synced if user changed the top title
    if (title.trim() && title.trim() !== proposal.title) {
      if (targetSection === 'experience' && 'position' in nextData) nextData.position = title.trim();
      else if (targetSection === 'education' && 'degree' in nextData) nextData.degree = title.trim();
      else if (targetSection === 'skills' && 'name' in nextData) nextData.name = title.trim();
      else if ('title' in nextData) nextData.title = title.trim();
    }
    return {
      ...proposal,
      title: title.trim() || proposal.title,
      targetSection,
      proposedData: nextData,
    };
  };

  const editableKeys = Object.keys(draft).filter((k) => !HIDDEN_FIELDS.has(k));

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-gray-900 border border-blue-500/35 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="md:col-span-2 space-y-1">
          <label className="text-[11px] font-mono text-gray-400 uppercase">Display Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-gray-950 border border-gray-800 text-sm text-white"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[11px] font-mono text-gray-400 uppercase">Target Section</label>
          <select
            value={targetSection}
            onChange={(e) => setTargetSection(e.target.value as SyncTargetSection)}
            className="w-full px-3 py-2 rounded-xl bg-gray-950 border border-gray-800 text-sm text-white"
          >
            {SECTION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {imageUrl && (
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-950 border border-gray-800">
          <img
            src={imageUrl}
            alt="Extracted preview"
            className="w-20 h-14 object-cover rounded-lg border border-gray-700 flex-shrink-0"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
          <div className="text-[11px] text-gray-400 truncate">
            Auto-extracted cover / badge image preview
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {editableKeys.map((key) => {
          const val = draft[key];
          if (typeof val === 'boolean') {
            return (
              <label key={key} className="flex items-center gap-2 text-xs text-gray-200 pt-2">
                <input
                  type="checkbox"
                  checked={val}
                  onChange={(e) => updateField(key, e.target.checked)}
                  className="w-4 h-4 rounded"
                />
                <span>{formatFieldLabel(key)}</span>
              </label>
            );
          }

          if (Array.isArray(val)) {
            return (
              <div key={key} className="md:col-span-2 space-y-1">
                <label className="text-[11px] font-mono text-gray-400 uppercase">
                  {formatFieldLabel(key)} (comma-separated)
                </label>
                <input
                  type="text"
                  value={val.join(', ')}
                  onChange={(e) =>
                    updateField(
                      key,
                      e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean)
                    )
                  }
                  className="w-full px-3 py-2 rounded-xl bg-gray-950 border border-gray-800 text-xs text-white font-mono"
                />
              </div>
            );
          }

          const strVal = String(val ?? '');
          const isLong = LONG_TEXT_FIELDS.has(key) || strVal.length > 100;
          return (
            <div key={key} className={`${isLong ? 'md:col-span-2' : ''} space-y-1`}>
              <label className="text-[11px] font-mono text-gray-400 uppercase">
                {formatFieldLabel(key)}
              </label>
              {isLong ? (
                <textarea
                  rows={3}
                  value={strVal}
                  onChange={(e) => updateField(key, e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-gray-950 border border-gray-800 text-xs text-white leading-relaxed"
                />
              ) : (
                <input
                  type="text"
                  value={strVal}
                  onChange={(e) => updateField(key, e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-gray-950 border border-gray-800 text-xs text-white"
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-gray-800">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-800 text-gray-300 text-xs font-medium"
        >
          <X className="w-3.5 h-3.5" />
          <span>Cancel</span>
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            const next = buildUpdatedProposal();
            void onSave({
              title: next.title,
              targetSection: next.targetSection,
              proposedData: next.proposedData,
            });
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30 text-xs font-semibold disabled:opacity-50"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Save Draft</span>
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => void onSaveAndApprove(buildUpdatedProposal())}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold disabled:opacity-50 keep-white"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Save &amp; Approve</span>
        </button>
      </div>
    </div>
  );
}
