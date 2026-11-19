/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../../context/PortfolioContext';
import {
  Save,
  Sun,
  Moon,
  Contrast,
  Type,
  Palette,
  Box,
  Sparkles,
  Globe,
  RotateCcw,
  Layers,
  Table2,
  ArrowRight,
} from 'lucide-react';
import {
  ACCENT_PALETTES,
  AccentColorKey,
  CardStyle,
  HeadingScale,
  TEXT_COLOR_PRESETS,
  TextEffectStyle,
  TextScale,
  TextShadowIntensity,
  ThemeMode,
  WORD_FONT_STYLES,
  WORD_TEXT_EFFECTS,
} from '../../utils/themeUtils';
import { StatusBanner, FeedbackState } from './AdminFeedback';
import { SiteSettingsData } from '../../types';

export default function AdminSettings() {
  const { siteSettings, updateSiteSettings } = usePortfolio();

  const [formData, setFormData] = useState<SiteSettingsData>({
    siteName: '',
    logoText: '',
    footerText: '',
    seoTitle: '',
    seoDescription: '',
    maintenanceMode: false,
    themeColor: '#3b82f6',
    themeMode: 'dark',
    textScale: 'standard',
    fontSizePx: 16,
    headingScale: 'standard',
    fontStyle: 'modern',
    textColor: 'auto',
    headingColor: 'auto',
    textEffect: 'word-soft-shadow',
    textShadowIntensity: 'subtle',
    accentColor: 'blue',
    cardStyle: 'glass',
    enable3dBackground: true,
    autoShuffle3d: true,
    shuffleIntervalSec: 10,
  });

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  useEffect(() => {
    if (siteSettings) {
      setFormData({
        siteName: siteSettings.siteName || '',
        logoText: siteSettings.logoText || '',
        footerText: siteSettings.footerText || '',
        seoTitle: siteSettings.seoTitle || '',
        seoDescription: siteSettings.seoDescription || '',
        maintenanceMode: siteSettings.maintenanceMode || false,
        themeColor: siteSettings.themeColor || '#3b82f6',
        themeMode: siteSettings.themeMode || 'dark',
        textScale: siteSettings.textScale || 'standard',
        fontSizePx: siteSettings.fontSizePx ?? 16,
        headingScale: siteSettings.headingScale || 'standard',
        fontStyle: siteSettings.fontStyle || 'modern',
        textColor: siteSettings.textColor || 'auto',
        headingColor: siteSettings.headingColor || 'auto',
        textEffect: siteSettings.textEffect || 'word-soft-shadow',
        textShadowIntensity: siteSettings.textShadowIntensity || 'subtle',
        accentColor: siteSettings.accentColor || 'blue',
        cardStyle: siteSettings.cardStyle || 'glass',
        enable3dBackground: siteSettings.enable3dBackground ?? true,
        autoShuffle3d: siteSettings.autoShuffle3d ?? true,
        shuffleIntervalSec: siteSettings.shuffleIntervalSec ?? 10,
      });
    }
  }, [siteSettings]);

  // Apply live preview immediately when toggling visual style options
  const handleInstantSetting = async (patch: Partial<SiteSettingsData>) => {
    const next = { ...formData, ...patch };
    setFormData(next);
    try {
      await updateSiteSettings(patch);
      setFeedback({ type: 'success', message: 'Live theme, typography & shade updated across portfolio.' });
    } catch {
      setFeedback({ type: 'error', message: 'Could not save live style change.' });
    }
  };

  const handleResetTypography = async () => {
    await handleInstantSetting({
      textScale: 'standard',
      fontSizePx: 16,
      headingScale: 'standard',
      fontStyle: 'modern',
      textColor: 'auto',
      headingColor: 'auto',
      textEffect: 'word-soft-shadow',
      textShadowIntensity: 'subtle',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await updateSiteSettings(formData);
      setFeedback({
        type: 'success',
        message: 'All appearance, MS Word typography, shade effects, 3D studio & SEO settings saved.',
      });
    } catch {
      setFeedback({ type: 'error', message: 'Failed to update settings.' });
    } finally {
      setSaving(false);
    }
  };

  const accentKeys: AccentColorKey[] = ['blue', 'cyan', 'emerald', 'amber', 'violet', 'rose'];
  const activeFontMeta =
    WORD_FONT_STYLES.find((f) => f.id === formData.fontStyle) || WORD_FONT_STYLES[0];

  const previewEffectClass =
    formData.textEffect && formData.textEffect !== 'none'
      ? `word-effect-${formData.textEffect.replace(/^word-/, '')}`
      : '';

  return (
    <div className="max-w-6xl space-y-8">
      <div>
        <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">
          Visual Studio & Word-Style Typography Control Center
        </span>
        <h1 className="text-3xl font-extrabold text-white mt-1">
          Theme, MS Word Text Styles, Shades, Color & 3D Controls
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Switch between Day (Light), Deep Slate Dark, and Pure OLED Black backgrounds, customize MS Word standard fonts, text sizes, heading colors, WordArt shades, and tune the 24-model 3D engineering studio.
        </p>
      </div>

      <StatusBanner feedback={feedback} onClose={() => setFeedback(null)} />

      {/* Direct shortcut to Per-Section Pictures & MS Excel Text Studio */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-emerald-950/60 via-gray-900/90 to-blue-950/60 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex items-center justify-center shrink-0">
            <Table2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-300">
              Per-Section Pictures, Headings & MS Excel Formatting
            </span>
            <h2 className="text-lg font-bold text-white mt-0.5">
              Need different pictures, headings, or Excel-style text formatting per section?
            </h2>
            <p className="text-xs text-gray-300 mt-1">
              Open Section & Excel Studio to customize every section individually with MS Excel ribbons, custom banners, extra picture + text blocks, and 1-click Format Painter.
            </p>
          </div>
        </div>
        <Link
          to="/admin/sections"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold shadow-lg shadow-emerald-600/25 transition-all shrink-0 keep-white"
        >
          <span>Open Section & Excel Studio</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Background Theme Mode & Accent */}
        <section className="p-6 sm:p-8 rounded-3xl bg-gray-900/70 border border-gray-800 space-y-6">
          <div className="flex items-center space-x-3">
            <Palette className="w-5 h-5 text-blue-400" />
            <h2 className="text-xl font-bold text-white">Background Theme & Accent Color</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                id: 'day' as ThemeMode,
                title: 'Day / Light Lab',
                desc: 'Crisp bright architectural background & daylight 3D studio',
                icon: Sun,
                swatch: 'bg-[#eef3f9] border-slate-300 text-slate-900',
              },
              {
                id: 'dark' as ThemeMode,
                title: 'Deep Slate Dark',
                desc: 'Signature navy-slate engineering studio aesthetic',
                icon: Moon,
                swatch: 'bg-[#040814] border-slate-700 text-white',
              },
              {
                id: 'black' as ThemeMode,
                title: 'Pure OLED Black',
                desc: 'True #000000 high-contrast pitch black background',
                icon: Contrast,
                swatch: 'bg-black border-zinc-700 text-white',
              },
            ].map((item) => {
              const Icon = item.icon;
              const active = formData.themeMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void handleInstantSetting({ themeMode: item.id })}
                  className={`p-5 rounded-2xl border text-left transition-all space-y-3 ${
                    active
                      ? 'border-blue-500 ring-2 ring-blue-500/30 bg-blue-500/10'
                      : 'border-gray-800 bg-gray-950/60 hover:border-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`w-10 h-10 rounded-xl border flex items-center justify-center ${item.swatch}`}>
                      <Icon className="w-5 h-5" />
                    </span>
                    {active && (
                      <span className="text-[11px] font-mono text-blue-400 font-semibold">
                        Active
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm">{item.title}</h3>
                    <p className="text-xs text-gray-400 mt-1">{item.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Accent Color Palette + Custom Hex */}
          <div className="space-y-3 pt-2">
            <label className="text-xs font-mono text-gray-400 uppercase block">
              Primary Accent Color Palette & Custom Hex
            </label>
            <div className="flex flex-wrap items-center gap-3">
              {accentKeys.map((key) => {
                const pal = ACCENT_PALETTES[key];
                const selected = formData.accentColor === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      void handleInstantSetting({ accentColor: key, themeColor: pal.primary })
                    }
                    className={`inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl border text-xs font-medium transition-all ${
                      selected
                        ? 'border-blue-400 bg-gray-800 text-white'
                        : 'border-gray-800 bg-gray-950 text-gray-300 hover:border-gray-700'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: pal.primary }}
                    />
                    <span>{pal.label}</span>
                  </button>
                );
              })}

              <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-gray-950 border border-gray-800">
                <input
                  type="color"
                  value={formData.themeColor || '#3b82f6'}
                  onChange={(e) => setFormData({ ...formData, themeColor: e.target.value })}
                  className="w-7 h-7 rounded cursor-pointer bg-transparent border-0 p-0"
                  title="Pick Custom Accent Color"
                />
                <span className="text-xs font-mono text-gray-300">{formData.themeColor}</span>
              </div>
            </div>
          </div>
        </section>

        {/* MS Word-Inspired Text Styles, WordArt Effects & Shades Studio */}
        <section className="p-6 sm:p-8 rounded-3xl bg-gray-900/70 border border-gray-800 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <Type className="w-5 h-5 text-cyan-400" />
              <div>
                <h2 className="text-xl font-bold text-white">
                  MS Word Text Styles, Shades, Color & Size Studio
                </h2>
                <p className="text-xs text-gray-400">
                  Choose standard document fonts, heading/body sizes, custom text colors, and WordArt text shadows & shades.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleResetTypography()}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-gray-950 border border-gray-800 hover:border-gray-700 text-xs font-medium text-gray-300"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
          </div>

          {/* Live Typography & WordArt Preview Canvas */}
          <div className="p-6 sm:p-8 rounded-2xl bg-gray-950/90 border border-gray-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-gray-400 pb-3 border-b border-gray-800/80">
              <span>LIVE TYPOGRAPHY & SHADE PREVIEW</span>
              <span>
                {activeFontMeta.label} ({activeFontMeta.wordEquivalent}) · {formData.fontSizePx || 16}px ·{' '}
                {WORD_TEXT_EFFECTS.find((ef) => ef.id === formData.textEffect)?.label || 'Soft Drop Shade'}
              </span>
            </div>

            <div className="pt-2 space-y-2">
              <div
                className={`text-2xl sm:text-4xl font-extrabold tracking-tight word-effect-preview ${previewEffectClass}`}
                style={{
                  fontFamily: activeFontMeta.headingStack,
                  color:
                    formData.headingColor && formData.headingColor !== 'auto'
                      ? formData.headingColor
                      : undefined,
                }}
              >
                MUHIB IBN SHAMS · Smart Grid & Solar Engineering
              </div>
              <p
                className="leading-relaxed"
                style={{
                  fontFamily: activeFontMeta.stack,
                  fontSize: `${formData.fontSizePx || 16}px`,
                  color:
                    formData.textColor && formData.textColor !== 'auto'
                      ? formData.textColor
                      : undefined,
                }}
              >
                Electrical & Electronic Engineering portfolio combining renewable photovoltaic research, embedded ESP32 telemetry, and real-time 3D spatial modeling.
              </p>
            </div>
          </div>

          {/* Standard MS Word Font Family Gallery */}
          <div className="space-y-3">
            <label className="text-xs font-mono text-gray-400 uppercase block">
              Standard Font Families (Document & Word Styles)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {WORD_FONT_STYLES.map((font) => {
                const selected = formData.fontStyle === font.id;
                return (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => void handleInstantSetting({ fontStyle: font.id })}
                    className={`p-3.5 rounded-2xl border text-left transition-all space-y-1 ${
                      selected
                        ? 'border-blue-500 ring-2 ring-blue-500/25 bg-blue-500/10'
                        : 'border-gray-800 bg-gray-950/70 hover:border-gray-700'
                    }`}
                  >
                    <div
                      className="text-base font-bold text-white truncate"
                      style={{ fontFamily: font.headingStack }}
                    >
                      {font.label}
                    </div>
                    <div className="text-[11px] text-gray-400 truncate">
                      {font.wordEquivalent}
                    </div>
                    <div className="text-[10px] font-mono text-blue-400">
                      {font.category}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* MS Word Text Effects & Shades (WordArt Presets) */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="text-xs font-mono text-gray-400 uppercase">
                MS Word Text Effects & Shades (Heading WordArt)
              </label>

              {/* Shade Depth / Intensity */}
              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-gray-950 border border-gray-800">
                <span className="text-[11px] font-mono text-gray-400 px-2">Shade Depth:</span>
                {(['subtle', 'medium', 'strong'] as TextShadowIntensity[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => void handleInstantSetting({ textShadowIntensity: lvl })}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
                      formData.textShadowIntensity === lvl
                        ? 'bg-blue-600 text-white keep-white'
                        : 'text-gray-300 hover:text-white'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {WORD_TEXT_EFFECTS.map((effect) => {
                const selected = formData.textEffect === effect.id;
                const cls =
                  effect.id !== 'none'
                    ? `word-effect-${effect.id.replace(/^word-/, '')}`
                    : '';
                return (
                  <button
                    key={effect.id}
                    type="button"
                    onClick={() =>
                      void handleInstantSetting({ textEffect: effect.id as TextEffectStyle })
                    }
                    className={`p-4 rounded-2xl border text-left transition-all space-y-2 ${
                      selected
                        ? 'border-blue-500 ring-2 ring-blue-500/25 bg-blue-500/10'
                        : 'border-gray-800 bg-gray-950/70 hover:border-gray-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xl font-extrabold text-white ${cls}`}
                        style={{ fontFamily: activeFontMeta.headingStack }}
                      >
                        AaBbCc
                      </span>
                      <span className="text-[10px] font-mono text-blue-400">
                        {effect.sampleBadge}
                      </span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{effect.label}</div>
                      <div className="text-[11px] text-gray-400 leading-snug mt-0.5">
                        {effect.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Size, Heading Scale & Card Surface */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 border-t border-gray-800">
            <div className="space-y-3 p-4 rounded-2xl bg-gray-950/70 border border-gray-800">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-gray-400 uppercase">Base Font Size</span>
                <span className="text-blue-400 font-bold tabular-nums">
                  {formData.fontSizePx || 16}px
                </span>
              </div>
              <input
                type="range"
                min={13}
                max={20}
                step={0.5}
                value={formData.fontSizePx || 16}
                onChange={(e) => {
                  const px = Number(e.target.value);
                  const scale: TextScale =
                    px <= 15 ? 'compact' : px >= 17 ? 'large' : 'standard';
                  void handleInstantSetting({ fontSizePx: px, textScale: scale });
                }}
                className="w-full accent-blue-500"
              />
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'compact' as TextScale, px: 14.5, label: 'Compact' },
                  { id: 'standard' as TextScale, px: 16, label: 'Standard' },
                  { id: 'large' as TextScale, px: 17.5, label: 'Large' },
                ].map((sz) => (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() =>
                      void handleInstantSetting({ textScale: sz.id, fontSizePx: sz.px })
                    }
                    className={`py-2 px-2 rounded-xl border text-xs font-semibold transition-all ${
                      formData.textScale === sz.id
                        ? 'bg-blue-600 text-white border-blue-500 keep-white'
                        : 'bg-gray-900 text-gray-300 border-gray-800 hover:border-gray-700'
                    }`}
                  >
                    {sz.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 p-4 rounded-2xl bg-gray-950/70 border border-gray-800">
              <label className="text-xs font-mono text-gray-400 uppercase block">
                Heading Weight & Tracking
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['compact', 'standard', 'bold', 'display'] as HeadingScale[]).map((hs) => (
                  <button
                    key={hs}
                    type="button"
                    onClick={() => void handleInstantSetting({ headingScale: hs })}
                    className={`py-2.5 px-2 rounded-xl border text-xs font-semibold capitalize transition-all ${
                      formData.headingScale === hs
                        ? 'bg-blue-600 text-white border-blue-500 keep-white'
                        : 'bg-gray-900 text-gray-300 border-gray-800 hover:border-gray-700'
                    }`}
                  >
                    {hs}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 p-4 rounded-2xl bg-gray-950/70 border border-gray-800">
              <label className="text-xs font-mono text-gray-400 uppercase flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                <span>Card Surface Style</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['glass', 'solid', 'minimal'] as CardStyle[]).map((cs) => (
                  <button
                    key={cs}
                    type="button"
                    onClick={() => void handleInstantSetting({ cardStyle: cs })}
                    className={`py-2.5 px-2 rounded-xl border text-xs font-semibold capitalize transition-all ${
                      formData.cardStyle === cs
                        ? 'bg-blue-600 text-white border-blue-500 keep-white'
                        : 'bg-gray-900 text-gray-300 border-gray-800 hover:border-gray-700'
                    }`}
                  >
                    {cs}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Text Color & Heading Color Pickers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-gray-800">
            <div className="space-y-3">
              <label className="text-xs font-mono text-gray-400 uppercase block">
                Heading Text Color
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {TEXT_COLOR_PRESETS.map((preset) => {
                  const selected = (formData.headingColor || 'auto') === preset.value;
                  return (
                    <button
                      key={`hc-${preset.value}`}
                      type="button"
                      onClick={() => void handleInstantSetting({ headingColor: preset.value })}
                      className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium ${
                        selected
                          ? 'border-blue-400 bg-gray-800 text-white'
                          : 'border-gray-800 bg-gray-950 text-gray-300 hover:border-gray-700'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-gray-600"
                        style={{
                          background:
                            preset.value === 'auto'
                              ? 'linear-gradient(135deg, #0f172a 50%, #ffffff 50%)'
                              : preset.value,
                        }}
                      />
                      <span>{preset.label}</span>
                    </button>
                  );
                })}

                <label className="inline-flex items-center space-x-2 px-3 py-1 rounded-xl bg-gray-950 border border-gray-800 cursor-pointer">
                  <input
                    type="color"
                    value={
                      formData.headingColor && formData.headingColor !== 'auto'
                        ? formData.headingColor
                        : '#ffffff'
                    }
                    onChange={(e) =>
                      void handleInstantSetting({ headingColor: e.target.value })
                    }
                    className="w-6 h-6 rounded bg-transparent border-0 p-0 cursor-pointer"
                  />
                  <span className="text-xs font-mono text-gray-300">
                    {formData.headingColor || 'auto'}
                  </span>
                </label>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-mono text-gray-400 uppercase block">
                Body Paragraph Text Color
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {TEXT_COLOR_PRESETS.map((preset) => {
                  const selected = (formData.textColor || 'auto') === preset.value;
                  return (
                    <button
                      key={`tc-${preset.value}`}
                      type="button"
                      onClick={() => void handleInstantSetting({ textColor: preset.value })}
                      className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium ${
                        selected
                          ? 'border-blue-400 bg-gray-800 text-white'
                          : 'border-gray-800 bg-gray-950 text-gray-300 hover:border-gray-700'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-gray-600"
                        style={{
                          background:
                            preset.value === 'auto'
                              ? 'linear-gradient(135deg, #334155 50%, #e2e8f0 50%)'
                              : preset.value,
                        }}
                      />
                      <span>{preset.label}</span>
                    </button>
                  );
                })}

                <label className="inline-flex items-center space-x-2 px-3 py-1 rounded-xl bg-gray-950 border border-gray-800 cursor-pointer">
                  <input
                    type="color"
                    value={
                      formData.textColor && formData.textColor !== 'auto'
                        ? formData.textColor
                        : '#d1d5db'
                    }
                    onChange={(e) =>
                      void handleInstantSetting({ textColor: e.target.value })
                    }
                    className="w-6 h-6 rounded bg-transparent border-0 p-0 cursor-pointer"
                  />
                  <span className="text-xs font-mono text-gray-300">
                    {formData.textColor || 'auto'}
                  </span>
                </label>
              </div>
            </div>
          </div>
        </section>

        {/* 3D Background Studio Settings */}
        <section className="p-6 sm:p-8 rounded-3xl bg-gray-900/70 border border-gray-800 space-y-6">
          <div className="flex items-center space-x-3">
            <Box className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-bold text-white">3D Engineering Background Studio (24 Models)</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <label className="flex items-center space-x-3 p-4 rounded-2xl bg-gray-950 border border-gray-800 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.enable3dBackground ?? true}
                onChange={(e) => setFormData({ ...formData, enable3dBackground: e.target.checked })}
                className="w-5 h-5 rounded text-blue-600"
              />
              <div>
                <span className="text-sm font-semibold text-white block">Enable 3D Studio</span>
                <span className="text-xs text-gray-400">Show 24 WebGL models across all pages</span>
              </div>
            </label>

            <label className="flex items-center space-x-3 p-4 rounded-2xl bg-gray-950 border border-gray-800 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.autoShuffle3d ?? true}
                onChange={(e) => setFormData({ ...formData, autoShuffle3d: e.target.checked })}
                className="w-5 h-5 rounded text-blue-600"
              />
              <div>
                <span className="text-sm font-semibold text-white block">Auto-Shuffle Scenes</span>
                <span className="text-xs text-gray-400">Rotate solar, turbine, UAV, tokamak, quantum, EV...</span>
              </div>
            </label>

            <div className="p-4 rounded-2xl bg-gray-950 border border-gray-800 space-y-2">
              <div className="flex justify-between text-xs font-mono text-gray-400">
                <span>Shuffle Interval</span>
                <span className="text-blue-400 font-bold">{formData.shuffleIntervalSec || 10}s</span>
              </div>
              <input
                type="range"
                min={4}
                max={45}
                value={formData.shuffleIntervalSec || 10}
                onChange={(e) =>
                  setFormData({ ...formData, shuffleIntervalSec: Number(e.target.value) })
                }
                className="w-full accent-blue-500"
              />
            </div>
          </div>
        </section>

        {/* Site Identity & SEO */}
        <section className="p-6 sm:p-8 rounded-3xl bg-gray-900/70 border border-gray-800 space-y-6">
          <div className="flex items-center space-x-3">
            <Globe className="w-5 h-5 text-blue-400" />
            <h2 className="text-xl font-bold text-white">Branding, Maintenance & SEO Metadata</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Site Name</label>
              <input
                type="text"
                value={formData.siteName}
                onChange={(e) => setFormData({ ...formData, siteName: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Navbar Logo Text</label>
              <input
                type="text"
                value={formData.logoText}
                onChange={(e) => setFormData({ ...formData, logoText: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Footer Tagline Text</label>
            <textarea
              rows={2}
              value={formData.footerText}
              onChange={(e) => setFormData({ ...formData, footerText: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">SEO Browser Tab Title</label>
            <input
              type="text"
              value={formData.seoTitle}
              onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">SEO Meta Description</label>
            <textarea
              rows={3}
              value={formData.seoDescription}
              onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <label className="flex items-center space-x-3 pt-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.maintenanceMode}
              onChange={(e) => setFormData({ ...formData, maintenanceMode: e.target.checked })}
              className="w-5 h-5 rounded text-amber-500"
            />
            <span className="text-sm font-medium text-gray-200">
              Show Maintenance Notice Banner on Public Portfolio
            </span>
          </label>
        </section>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400">
            <Sparkles className="w-4 h-4" />
            <span>Changes sync immediately to Main Portfolio & AI Chatbot</span>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center space-x-2 px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/25 transition-all disabled:opacity-50 keep-white"
          >
            <Save className="w-5 h-5" />
            <span>{saving ? 'Saving...' : 'Save All Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
