/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Play,
  Pause,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  Grid,
  Maximize2,
  Minimize2,
  RotateCcw,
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
import { resolveThemeMode, ThemeMode } from '../../utils/themeUtils';

interface EngineeringStudioCanvasProps {
  activeModel: EngineeringModelId;
  onSelectModel: (id: EngineeringModelId) => void;
  autoShuffle: boolean;
  onToggleAutoShuffle: () => void;
  inspectMode: boolean;
  onToggleInspectMode: () => void;
  heightClass?: string;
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

function readActiveDocumentTheme(fallback: ThemeMode): ThemeMode {
  if (typeof document === 'undefined') return fallback;
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'day' || attr === 'dark' || attr === 'black') return attr;
  return fallback;
}

function EngineeringStudioStage({
  activeModel,
  onSelectModel,
  autoShuffle,
  onToggleAutoShuffle,
  inspectMode,
  onToggleInspectMode,
  heightClass = 'h-[360px] sm:h-[430px] lg:h-[465px]',
}: EngineeringStudioCanvasProps) {
  const { siteSettings } = usePortfolio();
  const baseTheme = resolveThemeMode(siteSettings);
  const [themeMode, setThemeMode] = useState<ThemeMode>(() =>
    readActiveDocumentTheme(baseTheme)
  );

  const shuffleIntervalMs =
    Math.max(4, Math.min(60, siteSettings?.shuffleIntervalSec || 10)) * 1000;

  const mountRef = useRef<HTMLDivElement>(null);
  const managerRef = useRef<EngineeringSceneManager | null>(null);
  const activeModelRef = useRef<EngineeringModelId>(activeModel);
  activeModelRef.current = activeModel;

  const [galleryOpen, setGalleryOpen] = useState<boolean>(false);
  const [galleryCategory, setGalleryCategory] = useState<
    'All' | EngineeringModelCategory
  >('All');

  // Observe document data-theme attribute so UserPanel Viewer Theme Preview stays in sync live
  useEffect(() => {
    setThemeMode(readActiveDocumentTheme(baseTheme));
    if (typeof MutationObserver === 'undefined') return;
    const observer = new MutationObserver(() => {
      setThemeMode(readActiveDocumentTheme(baseTheme));
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, [baseTheme]);

  // Initialize WebGL studio once cleanly inside the framed viewport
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

  // Toggle Fullscreen 3D View zoom/controls & body scroll lock
  useEffect(() => {
    managerRef.current?.setInspectMode(inspectMode);
    if (inspectMode) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [inspectMode]);

  // Escape key closes gallery drawer first, or exits Fullscreen 3D View
  useEffect(() => {
    if (!galleryOpen && !inspectMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (galleryOpen) {
        setGalleryOpen(false);
      } else if (inspectMode) {
        onToggleInspectMode();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [galleryOpen, inspectMode, onToggleInspectMode]);

  // Automatic non-repeating background shuffle — automatically paused while inspecting 3D View or picking from drawer
  useEffect(() => {
    if (!autoShuffle || inspectMode || galleryOpen) return;
    const timer = window.setInterval(() => {
      const candidates = ENGINEERING_MODELS.filter(
        (m) => m.id !== activeModelRef.current
      );
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      if (pick) onSelectModel(pick.id);
    }, shuffleIntervalMs);
    return () => window.clearInterval(timer);
  }, [autoShuffle, inspectMode, galleryOpen, shuffleIntervalMs, onSelectModel]);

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

  const handleResetView = () => {
    managerRef.current?.resetCamera();
  };

  const filteredModels =
    galleryCategory === 'All'
      ? ENGINEERING_MODELS
      : ENGINEERING_MODELS.filter((m) => m.category === galleryCategory);

  const isDay = themeMode === 'day';
  const surfaceBg = isDay
    ? 'rgba(255, 251, 246, 0.92)'
    : themeMode === 'black'
    ? 'rgba(21, 18, 16, 0.92)'
    : 'rgba(33, 28, 25, 0.92)';
  const surfaceBorder = isDay ? '#dfd0c0' : '#3d342e';
  const headingInk = isDay ? '#2b241f' : '#faf2e8';
  const mutedInk = isDay ? '#6d6258' : '#b7a99b';
  const chipBg = isDay ? '#f4ebe1' : '#2a231f';
  const chipHoverText = isDay ? '#2b241f' : '#faf2e8';

  return (
    <div
      className={
        inspectMode
          ? 'fixed inset-0 z-[9999] w-screen h-screen select-none'
          : `relative w-full ${heightClass} rounded-[28px] overflow-hidden border shadow-2xl select-none`
      }
      style={{
        borderColor: inspectMode ? undefined : surfaceBorder,
        backgroundColor: isDay ? '#f7eee3' : themeMode === 'black' ? '#100e0d' : '#1b1714',
      }}
    >
      {/* Interactive Three.js WebGL Stage (drag to orbit anytime; zoom enabled in Fullscreen 3D View) */}
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label={`Interactive 3D Scene: ${currentMeta.label}`}
      />

      {/* Top HUD inside Stage */}
      <div className="pointer-events-none absolute top-3.5 left-3.5 right-3.5 z-10 flex items-start justify-between gap-2">
        <div
          className="pointer-events-auto px-3 py-2 rounded-2xl border backdrop-blur-md max-w-[72%]"
          style={{
            backgroundColor: surfaceBg,
            borderColor: surfaceBorder,
          }}
        >
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-[var(--accent-primary)]">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: currentMeta.accentColor }}
            />
            <span className="truncate">
              {currentMeta.tag} · {currentIdx + 1}/{ENGINEERING_MODELS.length}
            </span>
          </div>
          <div
            className="text-xs sm:text-sm font-semibold truncate mt-0.5"
            style={{ color: headingInk }}
          >
            {currentMeta.label}
          </div>
          <div className="text-[10px] font-mono mt-0.5" style={{ color: mutedInk }}>
            {inspectMode
              ? 'Drag to orbit · Scroll to zoom · Esc to exit'
              : 'Drag inside window to rotate'}
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
          {inspectMode && (
            <button
              type="button"
              onClick={handleResetView}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium backdrop-blur-md transition-colors"
              style={{
                backgroundColor: surfaceBg,
                borderColor: surfaceBorder,
                color: headingInk,
              }}
              title="Reset 3D Camera"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleInspectMode}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold backdrop-blur-md transition-all ${
              inspectMode
                ? 'peaceful-btn-primary keep-white border-transparent'
                : ''
            }`}
            style={
              inspectMode
                ? undefined
                : {
                    backgroundColor: surfaceBg,
                    borderColor: surfaceBorder,
                    color: headingInk,
                  }
            }
            title={inspectMode ? 'Exit Fullscreen 3D View' : 'Open Fullscreen 3D View'}
          >
            {inspectMode ? (
              <>
                <Minimize2 className="w-3.5 h-3.5 shrink-0" />
                <span>Exit 3D View</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5 shrink-0 text-[var(--accent-primary)]" />
                <span>3D View</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Expandable 24-Model Selector Drawer */}
      <AnimatePresence>
        {galleryOpen && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className={`z-30 rounded-3xl border shadow-2xl p-4 sm:p-5 pointer-events-auto ${
              inspectMode
                ? 'fixed bottom-20 left-1/2 -translate-x-1/2 w-[94vw] max-w-4xl'
                : 'absolute inset-3.5 bottom-16 flex flex-col'
            }`}
            style={{
              backgroundColor: isDay
                ? 'rgba(255, 251, 246, 0.97)'
                : themeMode === 'black'
                ? 'rgba(21, 18, 16, 0.97)'
                : 'rgba(33, 28, 25, 0.97)',
              borderColor: surfaceBorder,
              color: headingInk,
            }}
          >
            <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-[var(--app-border)] shrink-0">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--accent-primary)]">
                  24 Animated Engineering Models
                </div>
                <div className="text-sm font-bold" style={{ color: headingInk }}>
                  Choose a 3D Apparatus
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGalleryOpen(false)}
                className="p-1.5 rounded-lg border transition-colors"
                style={{
                  backgroundColor: chipBg,
                  borderColor: surfaceBorder,
                  color: chipHoverText,
                }}
                aria-label="Close 24-Scene Drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 py-2.5 shrink-0">
              {CATEGORIES.map((cat) => {
                const selected = galleryCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setGalleryCategory(cat)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-colors ${
                      selected ? 'peaceful-btn-primary keep-white' : ''
                    }`}
                    style={
                      selected
                        ? undefined
                        : {
                            backgroundColor: chipBg,
                            color: mutedInk,
                            border: `1px solid ${surfaceBorder}`,
                          }
                    }
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div
              className={`grid grid-cols-2 sm:grid-cols-3 gap-2 overflow-y-auto pr-1 ${
                inspectMode ? 'md:grid-cols-4 max-h-[42vh]' : 'flex-1 min-h-0'
              }`}
            >
              {filteredModels.map((model) => {
                const idx = ENGINEERING_MODELS.findIndex((m) => m.id === model.id);
                const isSelected = model.id === activeModel;
                return (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => {
                      onSelectModel(model.id);
                      setGalleryOpen(false);
                    }}
                    className={`text-left p-2.5 rounded-xl border transition-all ${
                      isSelected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                        : 'hover:border-[var(--accent-primary)]'
                    }`}
                    style={
                      isSelected
                        ? undefined
                        : {
                            backgroundColor: isDay ? '#fbf5ee' : '#26201c',
                            borderColor: surfaceBorder,
                          }
                    }
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-mono" style={{ color: mutedInk }}>
                        #{String(idx + 1).padStart(2, '0')} · {model.tag}
                      </span>
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: model.accentColor }}
                      />
                    </div>
                    <div
                      className="text-xs font-semibold truncate mt-1"
                      style={{ color: headingInk }}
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

      {/* Bottom Compact Control Bar cleanly inside the Stage */}
      <div className="pointer-events-none absolute bottom-3.5 left-3.5 right-3.5 z-20 flex justify-center">
        <div
          className="pointer-events-auto inline-flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 rounded-2xl border backdrop-blur-md peaceful-dock-3d max-w-full overflow-x-auto"
          style={{
            backgroundColor: surfaceBg,
            borderColor: surfaceBorder,
            color: headingInk,
          }}
        >
          <button
            type="button"
            onClick={() => handleStep(-1)}
            className="p-1.5 rounded-lg border transition-colors shrink-0"
            style={{
              backgroundColor: chipBg,
              borderColor: surfaceBorder,
              color: chipHoverText,
            }}
            title="Previous 3D Model"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setGalleryOpen((v) => !v)}
            className={`inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              galleryOpen ? 'peaceful-btn-primary keep-white border-transparent' : ''
            }`}
            style={
              galleryOpen
                ? undefined
                : {
                    backgroundColor: chipBg,
                    borderColor: surfaceBorder,
                    color: headingInk,
                  }
            }
            title="Browse All 24 3D Models"
          >
            <Grid className="w-3.5 h-3.5 shrink-0" />
            <span>24 Scenes</span>
          </button>

          <button
            type="button"
            onClick={() => handleStep(1)}
            className="p-1.5 rounded-lg border transition-colors shrink-0"
            style={{
              backgroundColor: chipBg,
              borderColor: surfaceBorder,
              color: chipHoverText,
            }}
            title="Next 3D Model"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div
            className="h-4 w-px shrink-0"
            style={{ backgroundColor: surfaceBorder }}
          />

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
            className="p-1.5 rounded-xl border text-xs shrink-0 transition-colors"
            style={{
              backgroundColor: autoShuffle ? 'var(--accent-sage-soft)' : chipBg,
              borderColor: autoShuffle ? 'rgba(79, 127, 110, 0.35)' : surfaceBorder,
              color: autoShuffle ? 'var(--accent-secondary)' : mutedInk,
            }}
            title={autoShuffle ? 'Pause Auto-Shuffle' : 'Resume Auto-Shuffle'}
          >
            {autoShuffle ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function EngineeringStudioCanvas(props: EngineeringStudioCanvasProps) {
  const heightClass = props.heightClass || 'h-[360px] sm:h-[430px] lg:h-[465px]';

  if (props.inspectMode && typeof document !== 'undefined') {
    return (
      <>
        <div
          className={`w-full ${heightClass} rounded-[28px] border border-[var(--app-border)] bg-[var(--app-surface-muted)]`}
          aria-hidden="true"
        />
        {createPortal(<EngineeringStudioStage key="fullscreen" {...props} />, document.body)}
      </>
    );
  }

  return <EngineeringStudioStage key="inline" {...props} />;
}
