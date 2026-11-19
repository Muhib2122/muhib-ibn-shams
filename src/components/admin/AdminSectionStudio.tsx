/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  Save,
  Plus,
  Trash2,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  Table2,
  Paintbrush,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Type,
  Layers,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import {
  ExcelTextFormat,
  PortfolioSectionKey,
  SectionCustomizationData,
  SectionExtraBlock,
} from '../../types';
import {
  PORTFOLIO_SECTIONS,
  hasCustomExcelFormat,
  resolveExcelEffectClass,
  resolveExcelTextStyle,
} from '../../utils/excelStyleUtils';
import ExcelStyleRibbon from './ExcelStyleRibbon';
import MediaUploadField from './MediaUploadField';
import { FeedbackState, StatusBanner } from './AdminFeedback';

function buildEmptySectionConfig(
  id: PortfolioSectionKey
): SectionCustomizationData {
  return {
    id,
    customKicker: '',
    customHeading: '',
    customSubheading: '',
    sectionBannerImage: '',
    sectionBannerCaption: '',
    headingFormat: {},
    subheadingFormat: {},
    bodyFormat: {},
    extraBlocks: [],
  };
}

export default function AdminSectionStudio() {
  const {
    sectionCustomizations,
    saveSectionCustomization,
    resetSectionCustomization,
  } = usePortfolio();

  const [activeSectionId, setActiveSectionId] =
    useState<PortfolioSectionKey>('home');
  const [draft, setDraft] = useState<SectionCustomizationData>(
    buildEmptySectionConfig('home')
  );
  const [activeRibbonTarget, setActiveRibbonTarget] = useState<
    'heading' | 'subheading' | 'body'
  >('heading');
  const [expandedBlockId, setExpandedBlockId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [paintingAll, setPaintingAll] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const sectionMeta =
    PORTFOLIO_SECTIONS.find((s) => s.id === activeSectionId) ||
    PORTFOLIO_SECTIONS[0];

  // Hydrate draft whenever selected section or live Firestore snapshot updates
  useEffect(() => {
    const existing = sectionCustomizations[activeSectionId];
    if (existing) {
      setDraft({
        id: activeSectionId,
        customKicker: existing.customKicker || '',
        customHeading: existing.customHeading || '',
        customSubheading: existing.customSubheading || '',
        sectionBannerImage: existing.sectionBannerImage || '',
        sectionBannerCaption: existing.sectionBannerCaption || '',
        headingFormat: existing.headingFormat || {},
        subheadingFormat: existing.subheadingFormat || {},
        bodyFormat: existing.bodyFormat || {},
        extraBlocks: existing.extraBlocks || [],
      });
    } else {
      setDraft(buildEmptySectionConfig(activeSectionId));
    }
    setExpandedBlockId(null);
  }, [activeSectionId, sectionCustomizations]);

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      await saveSectionCustomization(activeSectionId, draft);
      setFeedback({
        type: 'success',
        message: `"${sectionMeta.label}" section pictures, headings, blocks & Excel text styles saved live to portfolio and AI chatbot.`,
      });
    } catch {
      setFeedback({
        type: 'error',
        message: 'Could not save section customization. Please check your connection or image size.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetSection = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      await resetSectionCustomization(activeSectionId);
      setDraft(buildEmptySectionConfig(activeSectionId));
      setFeedback({
        type: 'success',
        message: `Reset "${sectionMeta.label}" back to default portfolio styling.`,
      });
    } catch {
      setFeedback({
        type: 'error',
        message: 'Failed to reset section customization.',
      });
    } finally {
      setSaving(false);
    }
  };

  // Excel Format Painter: Apply current section's Heading/Subheading/Body Excel format to ALL 10 sections
  const handleFormatPainterAll = async () => {
    setPaintingAll(true);
    setFeedback(null);
    try {
      await Promise.all(
        PORTFOLIO_SECTIONS.map((sec) =>
          saveSectionCustomization(sec.id, {
            headingFormat: draft.headingFormat || {},
            subheadingFormat: draft.subheadingFormat || {},
            bodyFormat: draft.bodyFormat || {},
          })
        )
      );
      setFeedback({
        type: 'success',
        message:
          'Excel Format Painter applied current Heading, Subheading & Body styles across all 10 portfolio sections.',
      });
    } catch {
      setFeedback({
        type: 'error',
        message: 'Format Painter failed on one or more sections.',
      });
    } finally {
      setPaintingAll(false);
    }
  };

  const handleAddBlock = () => {
    const blocks = draft.extraBlocks || [];
    const newBlock: SectionExtraBlock = {
      id: `blk-${Date.now()}`,
      heading: 'New Custom Heading',
      subheading: 'Featured Spotlight',
      bodyText:
        'Add your custom engineering notes, hardware showcase description, or photo story here.',
      imageUrl: '',
      imageCaption: '',
      imagePosition: 'left',
      headingStyle: {},
      bodyStyle: {},
      published: true,
      order: blocks.length,
    };
    setDraft({ ...draft, extraBlocks: [...blocks, newBlock] });
    setExpandedBlockId(newBlock.id);
  };

  const updateBlock = (
    blockId: string,
    patch: Partial<SectionExtraBlock>
  ) => {
    const blocks = (draft.extraBlocks || []).map((b) =>
      b.id === blockId ? { ...b, ...patch } : b
    );
    setDraft({ ...draft, extraBlocks: blocks });
  };

  const deleteBlock = (blockId: string) => {
    const blocks = (draft.extraBlocks || [])
      .filter((b) => b.id !== blockId)
      .map((b, i) => ({ ...b, order: i }));
    setDraft({ ...draft, extraBlocks: blocks });
    if (expandedBlockId === blockId) setExpandedBlockId(null);
  };

  const moveBlock = (idx: number, dir: -1 | 1) => {
    const blocks = [...(draft.extraBlocks || [])];
    const target = idx + dir;
    if (target < 0 || target >= blocks.length) return;
    const temp = blocks[idx];
    blocks[idx] = blocks[target];
    blocks[target] = temp;
    setDraft({
      ...draft,
      extraBlocks: blocks.map((b, i) => ({ ...b, order: i })),
    });
  };

  const currentRibbonFormat: ExcelTextFormat =
    activeRibbonTarget === 'heading'
      ? draft.headingFormat || {}
      : activeRibbonTarget === 'subheading'
      ? draft.subheadingFormat || {}
      : draft.bodyFormat || {};

  const setCurrentRibbonFormat = (next: ExcelTextFormat) => {
    if (activeRibbonTarget === 'heading') {
      setDraft({ ...draft, headingFormat: next });
    } else if (activeRibbonTarget === 'subheading') {
      setDraft({ ...draft, subheadingFormat: next });
    } else {
      setDraft({ ...draft, bodyFormat: next });
    }
  };

  return (
    <div className="max-w-7xl space-y-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-emerald-400 font-mono text-xs uppercase tracking-wider flex items-center gap-1.5">
            <Table2 className="w-4 h-4" />
            <span>Per-Section Builder & MS Excel Typography Sheet</span>
          </span>
          <h1 className="text-3xl font-extrabold text-white mt-1">
            Section Pictures, Headings & Excel Style Studio
          </h1>
          <p className="text-sm text-gray-400 mt-1 max-w-3xl">
            Edit any portfolio section individually: upload extra pictures, add
            custom headings & content blocks, and style every section&apos;s font,
            size, Bold/Italic/Underline, text color, fill highlight, alignment,
            and border just like MS Excel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={paintingAll || saving}
            onClick={() => void handleFormatPainterAll()}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition-colors disabled:opacity-50"
            title="Copy this section's Excel font/size/color style to all 10 sections"
          >
            <Paintbrush className="w-4 h-4" />
            <span>
              {paintingAll ? 'Applying to All...' : 'Format Painter (All 10 Sections)'}
            </span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold shadow-lg shadow-blue-600/25 transition-all disabled:opacity-50 keep-white"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : `Save "${sectionMeta.label}"`}</span>
          </button>
        </div>
      </div>

      <StatusBanner feedback={feedback} onClose={() => setFeedback(null)} />

      {/* MS Excel-Style Master Section Overview Sheet */}
      <section className="rounded-3xl bg-gray-900/80 border border-gray-800 overflow-hidden shadow-xl">
        <div className="px-5 py-3.5 bg-gray-950/90 border-b border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono text-gray-300">
            <span className="px-2 py-0.5 rounded bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 font-bold">
              SHEET 1
            </span>
            <span>All 10 Portfolio Sections — Click any row to customize</span>
          </div>
          <span className="text-[11px] font-mono text-gray-500 hidden sm:inline">
            Live Firestore Sync
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-gray-950 text-gray-400 font-mono border-b border-gray-800">
                <th className="py-2.5 px-3 w-10 text-center border-r border-gray-800">
                  #
                </th>
                <th className="py-2.5 px-4 border-r border-gray-800">
                  A · Section
                </th>
                <th className="py-2.5 px-4 border-r border-gray-800">
                  B · Active Heading
                </th>
                <th className="py-2.5 px-4 border-r border-gray-800">
                  C · Heading Font & Size
                </th>
                <th className="py-2.5 px-4 border-r border-gray-800">
                  D · Text / Fill
                </th>
                <th className="py-2.5 px-4 border-r border-gray-800">
                  E · Extra Pics & Blocks
                </th>
                <th className="py-2.5 px-4 text-right">F · Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/80">
              {PORTFOLIO_SECTIONS.map((sec, idx) => {
                const cfg = sectionCustomizations[sec.id];
                const isSelected = sec.id === activeSectionId;
                const blockCount = cfg?.extraBlocks?.length || 0;
                const hasBanner = Boolean(cfg?.sectionBannerImage);
                const customized =
                  Boolean(
                    cfg?.customHeading ||
                      cfg?.customSubheading ||
                      hasBanner ||
                      blockCount > 0 ||
                      hasCustomExcelFormat(cfg?.headingFormat) ||
                      hasCustomExcelFormat(cfg?.subheadingFormat) ||
                      hasCustomExcelFormat(cfg?.bodyFormat)
                  );

                return (
                  <tr
                    key={sec.id}
                    onClick={() => setActiveSectionId(sec.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-blue-600/20 text-white'
                        : 'hover:bg-gray-800/50 text-gray-300'
                    }`}
                  >
                    <td className="py-2.5 px-3 text-center font-mono text-gray-500 border-r border-gray-800/70 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-4 font-semibold border-r border-gray-800/70 whitespace-nowrap">
                      <span
                        className={
                          isSelected ? 'text-blue-400 font-bold' : 'text-white'
                        }
                      >
                        {sec.label}
                      </span>
                      <span className="ml-2 text-[10px] font-mono text-gray-500">
                        {sec.route}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 border-r border-gray-800/70 max-w-[220px] truncate">
                      {cfg?.customHeading || sec.defaultHeading}
                    </td>
                    <td className="py-2.5 px-4 font-mono border-r border-gray-800/70 whitespace-nowrap tabular-nums">
                      {(cfg?.headingFormat?.fontFamily &&
                        cfg.headingFormat.fontFamily !== 'inherit'
                        ? cfg.headingFormat.fontFamily
                        : 'Theme Default') +
                        (cfg?.headingFormat?.fontSize
                          ? ` · ${cfg.headingFormat.fontSize}pt`
                          : '')}
                    </td>
                    <td className="py-2.5 px-4 border-r border-gray-800/70">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-4 h-4 rounded border border-gray-700 inline-block"
                          title={`Heading Color: ${cfg?.headingFormat?.textColor || 'auto'}`}
                          style={{
                            background:
                              cfg?.headingFormat?.textColor &&
                              cfg.headingFormat.textColor !== 'auto'
                                ? cfg.headingFormat.textColor
                                : 'linear-gradient(135deg, #0f172a 50%, #fff 50%)',
                          }}
                        />
                        <span
                          className="w-4 h-4 rounded border border-gray-700 inline-block"
                          title={`Fill: ${cfg?.headingFormat?.bgColor || 'transparent'}`}
                          style={{
                            background:
                              cfg?.headingFormat?.bgColor &&
                              cfg.headingFormat.bgColor !== 'transparent'
                                ? cfg.headingFormat.bgColor
                                : 'transparent',
                          }}
                        />
                      </div>
                    </td>
                    <td className="py-2.5 px-4 font-mono border-r border-gray-800/70 tabular-nums">
                      {hasBanner ? '1 Banner · ' : ''}
                      {blockCount} {blockCount === 1 ? 'Block' : 'Blocks'}
                    </td>
                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                      {customized ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-mono">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Styled</span>
                        </span>
                      ) : (
                        <span className="text-gray-500 font-mono">Default</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Active Section Workspace Editor */}
      <div className="space-y-8">
        {/* 1. Section Header, Banner Picture & Excel Typography Editor */}
        <section className="p-6 sm:p-8 rounded-3xl bg-gray-900/75 border border-gray-800 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <Type className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">
                  Editing Section: {sectionMeta.label}
                </h2>
                <p className="text-xs text-gray-400 font-mono">
                  Route: {sectionMeta.route} · Changes update live on User Panel
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleResetSection()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-950 hover:bg-red-500/10 border border-gray-800 hover:border-red-500/40 text-xs font-medium text-gray-300 hover:text-red-400 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset This Section</span>
            </button>
          </div>

          {/* Custom Kicker / Heading / Subheading Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-xs font-mono text-gray-400 uppercase">
                Section Kicker / Label (Optional Override)
              </label>
              <input
                type="text"
                value={draft.customKicker || ''}
                onChange={(e) =>
                  setDraft({ ...draft, customKicker: e.target.value })
                }
                placeholder={sectionMeta.defaultKicker}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white placeholder-gray-500 focus:border-blue-500 outline-none text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-gray-400 uppercase">
                Main Section Heading (Optional Override)
              </label>
              <input
                type="text"
                value={draft.customHeading || ''}
                onChange={(e) =>
                  setDraft({ ...draft, customHeading: e.target.value })
                }
                placeholder={sectionMeta.defaultHeading}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white placeholder-gray-500 focus:border-blue-500 outline-none text-sm font-semibold"
              />
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-mono text-gray-400 uppercase">
                Section Subheading / Intro Paragraph (Optional Override)
              </label>
              <textarea
                rows={2}
                value={draft.customSubheading || ''}
                onChange={(e) =>
                  setDraft({ ...draft, customSubheading: e.target.value })
                }
                placeholder={sectionMeta.defaultSubheading}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white placeholder-gray-500 focus:border-blue-500 outline-none text-sm"
              />
            </div>
          </div>

          {/* Section Extra Banner Picture */}
          <div className="p-5 rounded-2xl bg-gray-950/75 border border-gray-800 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase">
              <ImageIcon className="w-4 h-4" />
              <span>Section Featured / Extra Banner Picture</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-8">
                <MediaUploadField
                  label="Upload or Paste Extra Picture for This Section"
                  value={draft.sectionBannerImage || ''}
                  onChange={(val) =>
                    setDraft({ ...draft, sectionBannerImage: val })
                  }
                  placeholder="Upload a photo or paste image URL..."
                  helperText="Displays smoothly beneath the section heading on the public page."
                />
              </div>
              <div className="md:col-span-4 space-y-1.5">
                <label className="text-xs font-mono text-gray-400 uppercase block">
                  Picture Caption (Optional)
                </label>
                <input
                  type="text"
                  value={draft.sectionBannerCaption || ''}
                  onChange={(e) =>
                    setDraft({ ...draft, sectionBannerCaption: e.target.value })
                  }
                  placeholder="Lab hardware setup / field test..."
                  className="w-full px-3.5 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white text-sm outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* MS Excel Formatting Ribbon Target Switcher */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center p-1 rounded-xl bg-gray-950 border border-gray-800 gap-1">
                {(
                  [
                    { id: 'heading', label: 'Format Heading' },
                    { id: 'subheading', label: 'Format Subheading' },
                    { id: 'body', label: 'Format Section Body' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveRibbonTarget(tab.id)}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      activeRibbonTarget === tab.id
                        ? 'bg-emerald-600 text-white keep-white'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] font-mono text-gray-400">
                Each text tier has independent Excel Font, Size, B/I/U/S, Color & Fill
              </span>
            </div>

            <ExcelStyleRibbon
              title={`${sectionMeta.label} · ${
                activeRibbonTarget === 'heading'
                  ? 'Heading Format'
                  : activeRibbonTarget === 'subheading'
                  ? 'Subheading Format'
                  : 'Body Format'
              }`}
              value={currentRibbonFormat}
              onChange={setCurrentRibbonFormat}
              defaultSize={
                activeRibbonTarget === 'heading'
                  ? 44
                  : activeRibbonTarget === 'subheading'
                  ? 20
                  : 16
              }
            />

            {/* Live WYSIWYG Preview Box */}
            <div className="p-6 rounded-2xl bg-gray-950 border border-gray-800 space-y-3">
              <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 pb-2 border-b border-gray-800">
                Live Excel Style Preview — {sectionMeta.label}
              </div>
              <div className="space-y-2.5 pt-1">
                <div className="text-xs font-mono text-blue-400 uppercase">
                  {draft.customKicker || sectionMeta.defaultKicker}
                </div>
                <div
                  className={`text-3xl sm:text-4xl font-extrabold text-white ${resolveExcelEffectClass(
                    draft.headingFormat
                  )}`}
                  style={resolveExcelTextStyle(draft.headingFormat)}
                >
                  {draft.customHeading || sectionMeta.defaultHeading}
                </div>
                <p
                  className={`text-base sm:text-lg text-gray-300 ${resolveExcelEffectClass(
                    draft.subheadingFormat
                  )}`}
                  style={resolveExcelTextStyle(draft.subheadingFormat)}
                >
                  {draft.customSubheading || sectionMeta.defaultSubheading}
                </p>
                <p
                  className={`text-sm text-gray-400 pt-1 ${resolveExcelEffectClass(
                    draft.bodyFormat
                  )}`}
                  style={resolveExcelTextStyle(draft.bodyFormat)}
                >
                  Sample section body text — Electrical &amp; Electronic Engineering
                  projects, photovoltaic simulations, and real-time 3D telemetry.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Unlimited Extra Picture + Heading + Text Blocks for This Section */}
        <section className="p-6 sm:p-8 rounded-3xl bg-gray-900/75 border border-gray-800 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-600/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">
                  Extra Pictures, Headings &amp; Custom Blocks ({draft.extraBlocks?.length || 0})
                </h2>
                <p className="text-xs text-gray-400">
                  Add extra photo galleries, spotlight cards, or custom announcements
                  to <strong className="text-white">{sectionMeta.label}</strong> with
                  per-block MS Excel formatting.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddBlock}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold shadow-lg shadow-blue-600/20 keep-white"
            >
              <Plus className="w-4 h-4" />
              <span>Add Picture &amp; Heading Block</span>
            </button>
          </div>

          {(!draft.extraBlocks || draft.extraBlocks.length === 0) ? (
            <div className="p-10 rounded-2xl bg-gray-950/80 border border-dashed border-gray-800 text-center space-y-3">
              <p className="text-sm text-gray-400">
                No extra custom blocks added to{' '}
                <span className="text-white font-semibold">
                  {sectionMeta.label}
                </span>{' '}
                yet.
              </p>
              <button
                type="button"
                onClick={handleAddBlock}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 border border-gray-700 text-xs font-semibold text-blue-400"
              >
                <Plus className="w-4 h-4" />
                <span>Add First Extra Picture / Heading Block</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {draft.extraBlocks.map((block, idx) => {
                const isExpanded = expandedBlockId === block.id;
                return (
                  <div
                    key={block.id}
                    className="rounded-2xl bg-gray-950/90 border border-gray-800 overflow-hidden"
                  >
                    {/* Block Summary Bar */}
                    <div className="px-5 py-3.5 bg-gray-900/70 border-b border-gray-800 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="px-2 py-0.5 rounded bg-blue-500/15 text-blue-400 font-mono text-[11px] font-bold">
                          Block #{idx + 1}
                        </span>
                        <span className="text-sm font-bold text-white truncate">
                          {block.heading || 'Untitled Block'}
                        </span>
                        {block.imageUrl && (
                          <span className="text-[11px] font-mono text-cyan-400">
                            · Has Picture
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateBlock(block.id, {
                              published: !block.published,
                            })
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-mono ${
                            block.published
                              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                              : 'bg-gray-900 border-gray-800 text-gray-400'
                          }`}
                        >
                          {block.published ? (
                            <Eye className="w-3.5 h-3.5" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5" />
                          )}
                          <span>{block.published ? 'Live' : 'Draft'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveBlock(idx, -1)}
                          className="p-1.5 rounded-lg bg-gray-900 border border-gray-800 text-gray-300 hover:text-white disabled:opacity-40"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === draft.extraBlocks!.length - 1}
                          onClick={() => moveBlock(idx, 1)}
                          className="p-1.5 rounded-lg bg-gray-900 border border-gray-800 text-gray-300 hover:text-white disabled:opacity-40"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedBlockId(isExpanded ? null : block.id)
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600/15 text-blue-400 border border-blue-500/30 text-xs font-semibold"
                        >
                          <span>{isExpanded ? 'Collapse' : 'Edit & Style'}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteBlock(block.id)}
                          className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20"
                          title="Delete Block"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Expanded Block Editor */}
                    {isExpanded && (
                      <div className="p-5 space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-xs font-mono text-gray-400 uppercase">
                              Block Heading
                            </label>
                            <input
                              type="text"
                              value={block.heading}
                              onChange={(e) =>
                                updateBlock(block.id, {
                                  heading: e.target.value,
                                })
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-900 border border-gray-800 text-white text-sm outline-none focus:border-blue-500"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-mono text-gray-400 uppercase">
                              Block Kicker / Subtitle (Optional)
                            </label>
                            <input
                              type="text"
                              value={block.subheading || ''}
                              onChange={(e) =>
                                updateBlock(block.id, {
                                  subheading: e.target.value,
                                })
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-900 border border-gray-800 text-white text-sm outline-none focus:border-blue-500"
                            />
                          </div>

                          <div className="md:col-span-2 space-y-1.5">
                            <label className="text-xs font-mono text-gray-400 uppercase">
                              Body Text / Story
                            </label>
                            <textarea
                              rows={3}
                              value={block.bodyText}
                              onChange={(e) =>
                                updateBlock(block.id, {
                                  bodyText: e.target.value,
                                })
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-900 border border-gray-800 text-white text-sm outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>

                        {/* Block Image & Layout Selector */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end p-4 rounded-xl bg-gray-900/60 border border-gray-800">
                          <div className="md:col-span-7">
                            <MediaUploadField
                              label="Block Picture (Upload or URL)"
                              value={block.imageUrl || ''}
                              onChange={(val) =>
                                updateBlock(block.id, { imageUrl: val })
                              }
                            />
                          </div>
                          <div className="md:col-span-3 space-y-1.5">
                            <label className="text-xs font-mono text-gray-400 uppercase block">
                              Image Caption
                            </label>
                            <input
                              type="text"
                              value={block.imageCaption || ''}
                              onChange={(e) =>
                                updateBlock(block.id, {
                                  imageCaption: e.target.value,
                                })
                              }
                              placeholder="Caption..."
                              className="w-full px-3 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-white text-xs outline-none focus:border-blue-500"
                            />
                          </div>
                          <div className="md:col-span-2 space-y-1.5">
                            <label className="text-xs font-mono text-gray-400 uppercase block">
                              Layout
                            </label>
                            <select
                              value={block.imagePosition || 'left'}
                              onChange={(e) =>
                                updateBlock(block.id, {
                                  imagePosition: e.target.value as SectionExtraBlock['imagePosition'],
                                })
                              }
                              className="w-full px-3 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-white text-xs outline-none focus:border-blue-500"
                            >
                              <option value="left">Image Left</option>
                              <option value="right">Image Right</option>
                              <option value="top">Image Top</option>
                              <option value="banner">Full Banner</option>
                            </select>
                          </div>
                        </div>

                        {/* Per-Block Excel Formatting Ribbons */}
                        <ExcelStyleRibbon
                          title={`Block #${idx + 1} · Heading Excel Style`}
                          value={block.headingStyle || {}}
                          onChange={(next) =>
                            updateBlock(block.id, { headingStyle: next })
                          }
                          defaultSize={26}
                          compact
                        />

                        <ExcelStyleRibbon
                          title={`Block #${idx + 1} · Body Text Excel Style`}
                          value={block.bodyStyle || {}}
                          onChange={(next) =>
                            updateBlock(block.id, { bodyStyle: next })
                          }
                          defaultSize={16}
                          compact
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Bottom Sticky-Style Save Bar */}
        <div className="flex items-center justify-between pt-2">
          <span className="text-xs font-mono text-emerald-400">
            Saves directly to Firestore &amp; updates User Panel + AI Chatbot immediately
          </span>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="inline-flex items-center space-x-2 px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/25 transition-all disabled:opacity-50 keep-white"
          >
            <Save className="w-5 h-5" />
            <span>{saving ? 'Saving...' : `Save "${sectionMeta.label}" Changes`}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
