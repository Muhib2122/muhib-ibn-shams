/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Play,
  Pause,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  Grid,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { EngineeringSceneManager } from '../../three/EngineeringSceneManager';
import {
  ENGINEERING_MODELS,
  EngineeringModelCategory,
  EngineeringModelId,
} from '../../three/types';
import { usePortfolio } from '../../context/PortfolioContext';
import { resolveThemeMode } from '../../utils/themeUtils';

interface EngineeringStudioCanvasProps {
  activeModel: EngineeringModelId;
  onSelectModel: (id: EngineeringModelId) => void;
  autoShuffle: boolean;
  onToggleAutoShuffle: () => void;
  inspectMode: boolean;
  onToggleInspectMode: () => void;
}

const CATEGORIES: Array<'All' | EngineeringModelCategory> = [
  'All',
  'Renewable',
  'Power & Grid',
  'Embedded & IoT',
  'Robotics & EV',
  'RF & Space',
  'Lab & Quantum',
];

export default function EngineeringStudioCanvas({
  activeModel,
  onSelectModel,
  autoShuffle,
  onToggleAutoShuffle,
  inspectMode,
  onToggleInspectMode,
}: EngineeringStudioCanvasProps) {
  const { siteSettings } = usePortfolio();
  const themeMode = resolveThemeMode(siteSettings);
  const shuffleIntervalMs =
    Math.max(4, Math.min(60, siteSettings?.shuffleIntervalSec || 10)) * 1000;

  const mountRef = useRef<HTMLDivElement>(null);
  const managerRef = useRef<EngineeringSceneManager | null>(null);
  const activeModelRef = useRef<EngineeringModelId>(activeModel);
  activeModelRef.current = activeModel;

  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [galleryOpen, setGalleryOpen] = useState<boolean>(false);
  const [galleryCategory, setGalleryCategory] = useState<
    'All' | EngineeringModelCategory
  >('All');

  // Initialize WebGL studio once cleanly
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const manager = new EngineeringSceneManager(el, activeModel, themeMode);
    managerRef.current = manager;

    return () => {
      manager.dispose();
      managerRef.current = null;
    };
    // Intentionally initialize WebGL context once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch active model seamlessly without recreating WebGL context
  useEffect(() => {
    managerRef.current?.setModel(activeModel);
  }, [activeModel]);

  // Live theme adaptation (Day / Dark / Black)
  useEffect(() => {
    managerRef.current?.setThemeMode(themeMode);
  }, [themeMode]);

  // Toggle Inspect 3D zoom/controls
  useEffect(() => {
    managerRef.current?.setInspectMode(inspectMode);
  }, [inspectMode]);

  // Smooth scroll-linked 3D camera arc choreography
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
      managerRef.current?.setScrollProgress(window.scrollY / maxScroll);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Automatic randomized non-repeating background shuffle through all 24 realistic engineering models
  useEffect(() => {
    if (!autoShuffle) return;
    const timer = window.setInterval(() => {
      const candidates = ENGINEERING_MODELS.filter(
        (m) => m.id !== activeModelRef.current
      );
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      if (pick) onSelectModel(pick.id);
    }, shuffleIntervalMs);
    return () => window.clearInterval(timer);
  }, [autoShuffle, shuffleIntervalMs, onSelectModel]);

  const currentIdx = Math.max(
    0,
    ENGINEERING_MODELS.findIndex((m) => m.id === activeModel)
  );
  const currentMeta = ENGINEERING_MODELS[currentIdx];

  const handleStep = (delta: number) => {
    const nextIdx =
      (currentIdx + delta + ENGINEERING_MODELS.length) %
      ENGINEERING_MODELS.length;
    onSelectModel(ENGINEERING_MODELS[nextIdx].id);
  };

  const handleShuffle = () => {
    const candidates = ENGINEERING_MODELS.filter((m) => m.id !== activeModel);
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    if (pick) onSelectModel(pick.id);
  };

  const filteredModels =
    galleryCategory === 'All'
      ? ENGINEERING_MODELS
      : ENGINEERING_MODELS.filter((m) => m.category === galleryCategory);

  const isDay = themeMode === 'day';

  const vignetteBackground = isDay
    ? 'radial-gradient(circle at 50% 40%, rgba(251, 245, 238, 0.04) 0%, rgba(242, 229, 214, 0.44) 68%, rgba(226, 215, 203, 0.62) 100%)'
    : themeMode === 'black'
    ? 'radial-gradient(circle at 50% 42%, rgba(17, 15, 14, 0.08) 0%, rgba(11, 10, 9, 0.72) 100%)'
    : 'radial-gradient(circle at 50% 42%, rgba(27, 23, 20, 0.12) 0%, rgba(20, 17, 15, 0.68) 100%)';

  return (
    <>
      {/* Full-viewport persistent 3D WebGL stage */}
      <div
        ref={mountRef}
        className={`fixed inset-0 w-screen h-screen z-0 ${
          inspectMode ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
        aria-label={`Interactive 3D Scene: ${currentMeta.label}`}
      />

      {/* Subtle atmospheric sunlight vignette for peaceful legible typography */}
      <div
        className={`fixed inset-0 z-[1] pointer-events-none transition-opacity duration-500 ${
          inspectMode ? 'opacity-10' : 'opacity-72'
        }`}
        style={{ background: vignetteBackground }}
      />

      {/* Expandable 24-Model 3D Studio Quick Selector Drawer (Solid rgba, no backdrop-filter) */}
      <AnimatePresence>
        {galleryOpen && !dockCollapsed && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className={`fixed bottom-20 left-1/2 -translate-x-1/2 z-40 w-[94vw] max-w-4xl rounded-3xl border shadow-2xl p-4 sm:p-5 pointer-events-auto ${
              isDay
                ? 'bg-[#fffbf6]/97 border-[#dfd0c0] text-[#2b241f]'
                : themeMode === 'black'
                ? 'bg-[#151210]/96 border-[#38302a] text-[#faf2e8]'
                : 'bg-[#211c19]/96 border-[#3d342e] text-[#faf2e8]'
            }`}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--app-border)]">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--accent-primary)]">
                  Interactive 3D Engineering Stage
                </div>
                <div className="text-sm sm:text-base font-bold">
                  Select Any of {ENGINEERING_MODELS.length} Animated 3D Scenes
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGalleryOpen(false)}
                className={`p-1.5 rounded-lg border transition-colors ${
                  isDay
                    ? 'bg-[#f4ebe1] hover:bg-[#e8dccf] border-[#dfd0c0] text-[#564c44]'
                    : 'bg-[#2a231f] hover:bg-[#362d28] border-[#3d342e] text-[#d5c9bc]'
                }`}
                aria-label="Close 24-Scene Drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Category filter bar */}
            <div className="flex flex-wrap gap-1.5 py-3">
              {CATEGORIES.map((cat) => {
                const selected = galleryCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setGalleryCategory(cat)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-colors ${
                      selected
                        ? 'peaceful-btn-primary keep-white'
                        : isDay
                        ? 'bg-[#f4ebe1] text-[#564c44] hover:bg-[#eadfd3]'
                        : 'bg-[#2a231f] text-[#cfc4b8] hover:text-[#faf2e8] border border-[#3d342e]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* 24-Model Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-[42vh] overflow-y-auto pr-1">
              {filteredModels.map((model) => {
                const idx = ENGINEERING_MODELS.findIndex((m) => m.id === model.id);
                const isSelected = model.id === activeModel;
                return (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => {
                      onSelectModel(model.id);
                    }}
                    className={`text-left p-2.5 rounded-xl border transition-all ${
                      isSelected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] ring-1 ring-[var(--accent-border)]'
                        : isDay
                        ? 'bg-[#fbf5ee] border-[#e2d4c5] hover:border-[var(--accent-primary)]'
                        : 'bg-[#26201c]/90 border-[#38302a] hover:border-[var(--accent-primary)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[10px] font-mono text-[var(--app-muted)]">
                        #{String(idx + 1).padStart(2, '0')} · {model.tag}
                      </span>
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: model.accentColor }}
                      />
                    </div>
                    <div
                      className={`text-xs font-semibold truncate mt-1 ${
                        isDay ? 'text-[#2b241f]' : 'text-[#faf2e8]'
                      }`}
                    >
                      {model.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Collapsible Bottom-Center 3D Dock */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 pointer-events-auto max-w-[96vw]">
        {dockCollapsed ? (
          <button
            type="button"
            onClick={() => setDockCollapsed(false)}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl border text-xs font-mono shadow-xl transition-colors ${
              isDay
                ? 'bg-[#fffbf6]/95 border-[#dfd0c0] text-[#2b241f] hover:border-[var(--accent-primary)]'
                : 'bg-[#211c19]/95 border-[#3d342e] text-[#faf2e8] hover:border-[var(--accent-primary)]'
            }`}
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: currentMeta.accentColor }}
            />
            <span>
              3D ({currentIdx + 1}/{ENGINEERING_MODELS.length}): {currentMeta.label}
            </span>
            <ChevronUp className="w-3.5 h-3.5 text-[var(--app-muted)]" />
          </button>
        ) : (
          <div
            className={`flex items-center gap-1.5 sm:gap-2.5 px-3 py-2 rounded-2xl border backdrop-blur-md peaceful-dock-3d ${
              isDay
                ? 'bg-[#fffbf6]/92 border-[#dfd0c0] text-[#2b241f]'
                : 'bg-[#211c19]/92 border-[#3d342e] text-[#faf2e8]'
            }`}
          >
            <button
              type="button"
              onClick={() => handleStep(-1)}
              className={`p-1.5 rounded-lg border transition-colors ${
                isDay
                  ? 'bg-[#f4ebe1] hover:bg-[#eadfd3] text-[#564c44] border-[#dfd0c0]'
                  : 'bg-[#2a231f] hover:bg-[#362d28] text-[#d5c9bc] hover:text-[#faf2e8] border-[#3d342e]'
              }`}
              title="Previous 3D Model"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setGalleryOpen((v) => !v)}
              className="min-w-[130px] sm:min-w-[175px] text-center px-1.5 py-0.5 rounded-lg hover:bg-[var(--accent-soft)] transition-colors"
              title="Click to browse all 24 animated 3D models"
            >
              <div className="text-[10px] font-mono tracking-wider text-[var(--accent-primary)] uppercase leading-none">
                {currentMeta.tag} • {currentIdx + 1}/{ENGINEERING_MODELS.length}
              </div>
              <div
                className={`text-xs sm:text-sm font-semibold truncate mt-0.5 ${
                  isDay ? 'text-[#2b241f]' : 'text-[#faf2e8]'
                }`}
              >
                {currentMeta.label}
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleStep(1)}
              className={`p-1.5 rounded-lg border transition-colors ${
                isDay
                  ? 'bg-[#f4ebe1] hover:bg-[#eadfd3] text-[#564c44] border-[#dfd0c0]'
                  : 'bg-[#2a231f] hover:bg-[#362d28] text-[#d5c9bc] hover:text-[#faf2e8] border-[#3d342e]'
              }`}
              title="Next 3D Model"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className={`h-5 w-px shrink-0 ${isDay ? 'bg-[#dfd0c0]' : 'bg-[#3d342e]'}`} />

            <button
              type="button"
              onClick={() => setGalleryOpen((v) => !v)}
              className={`inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                galleryOpen
                  ? 'peaceful-btn-primary keep-white'
                  : isDay
                  ? 'bg-[#f4ebe1] border-[#dfd0c0] text-[#3f3730] hover:border-[var(--accent-primary)]'
                  : 'bg-[#2a231f] border-[#3d342e] text-[#d5c9bc] hover:text-[#faf2e8]'
              }`}
              title="Browse All 24 3D Models"
            >
              <Grid className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">24 Scenes</span>
            </button>

            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl bg-[var(--accent-soft)] hover:bg-[var(--accent-primary)] hover:text-white text-[var(--accent-primary)] border border-[var(--accent-border)] text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
              title="Shuffle 3D Engineering Scene"
            >
              <Shuffle className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Shuffle</span>
            </button>

            <button
              type="button"
              onClick={onToggleAutoShuffle}
              className={`p-1.5 rounded-xl border text-xs shrink-0 transition-colors ${
                autoShuffle
                  ? 'bg-[var(--accent-sage-soft)] border-[#4f7f6e]/35 text-[var(--accent-secondary)]'
                  : isDay
                  ? 'bg-[#f4ebe1] border-[#dfd0c0] text-[#7f7368]'
                  : 'bg-[#2a231f] border-[#3d342e] text-[#a49587] hover:text-[#faf2e8]'
              }`}
              title={autoShuffle ? 'Pause Auto-Shuffle' : 'Resume Auto-Shuffle'}
            >
              {autoShuffle ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={onToggleInspectMode}
              className={`inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                inspectMode
                  ? 'bg-[var(--accent-sage-soft)] border-[#4f7f6e]/40 text-[var(--accent-secondary)]'
                  : isDay
                  ? 'bg-[#f4ebe1] border-[#dfd0c0] text-[#3f3730] hover:border-[var(--accent-secondary)]'
                  : 'bg-[#2a231f] border-[#3d342e] text-[#d5c9bc] hover:text-[#faf2e8]'
              }`}
              title={
                inspectMode
                  ? 'Return to Portfolio Content'
                  : 'Inspect Full 3D Studio'
              }
            >
              {inspectMode ? (
                <EyeOff className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Eye className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="hidden md:inline">
                {inspectMode ? 'Show UI' : '3D View'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setGalleryOpen(false);
                setDockCollapsed(true);
              }}
              className={`p-1.5 rounded-lg transition-colors ${
                isDay
                  ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
              title="Collapse Dock"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
