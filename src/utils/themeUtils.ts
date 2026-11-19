/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SiteSettingsData } from '../types';

export type ThemeMode = 'black' | 'dark' | 'day';
export type TextScale = 'compact' | 'standard' | 'large';
export type HeadingScale = 'compact' | 'standard' | 'bold' | 'display';
export type FontStyle =
  | 'modern'
  | 'technical'
  | 'classic'
  | 'calibri'
  | 'cambria'
  | 'georgia'
  | 'times'
  | 'consolas'
  | 'arial'
  | 'editorial';
export type TextEffectStyle =
  | 'none'
  | 'word-soft-shadow'
  | 'word-3d-shade'
  | 'word-glow'
  | 'word-gradient'
  | 'word-outline-shade'
  | 'word-emboss'
  | 'word-reflection';
export type TextShadowIntensity = 'subtle' | 'medium' | 'strong';
export type AccentColorKey = 'blue' | 'cyan' | 'emerald' | 'amber' | 'violet' | 'rose';
export type CardStyle = 'glass' | 'solid' | 'minimal';

export interface AccentPalette {
  key: AccentColorKey;
  label: string;
  primary: string;
  secondary: string;
  softBg: string;
  border: string;
}

export interface WordFontOption {
  id: FontStyle;
  label: string;
  wordEquivalent: string;
  category: 'Sans-Serif' | 'Serif / Book' | 'Monospace / Engineering';
  stack: string;
  headingStack: string;
}

export interface WordTextEffectOption {
  id: TextEffectStyle;
  label: string;
  description: string;
  sampleBadge: string;
}

export const ACCENT_PALETTES: Record<AccentColorKey, AccentPalette> = {
  blue: {
    key: 'blue',
    label: 'Electric Blue',
    primary: '#3b82f6',
    secondary: '#06b6d4',
    softBg: 'rgba(59, 130, 246, 0.14)',
    border: 'rgba(59, 130, 246, 0.35)',
  },
  cyan: {
    key: 'cyan',
    label: 'Cyber Cyan',
    primary: '#06b6d4',
    secondary: '#38bdf8',
    softBg: 'rgba(6, 182, 212, 0.14)',
    border: 'rgba(6, 182, 212, 0.35)',
  },
  emerald: {
    key: 'emerald',
    label: 'Solar Emerald',
    primary: '#10b981',
    secondary: '#14b8a6',
    softBg: 'rgba(16, 185, 129, 0.14)',
    border: 'rgba(16, 185, 129, 0.35)',
  },
  amber: {
    key: 'amber',
    label: 'High-Voltage Amber',
    primary: '#f59e0b',
    secondary: '#f97316',
    softBg: 'rgba(245, 158, 11, 0.14)',
    border: 'rgba(245, 158, 11, 0.35)',
  },
  violet: {
    key: 'violet',
    label: 'Quantum Violet',
    primary: '#8b5cf6',
    secondary: '#6366f1',
    softBg: 'rgba(139, 92, 246, 0.14)',
    border: 'rgba(139, 92, 246, 0.35)',
  },
  rose: {
    key: 'rose',
    label: 'Laser Rose',
    primary: '#f43f5e',
    secondary: '#ec4899',
    softBg: 'rgba(244, 63, 94, 0.14)',
    border: 'rgba(244, 63, 94, 0.35)',
  },
};

export const WORD_FONT_STYLES: WordFontOption[] = [
  {
    id: 'modern',
    label: 'Modern Plus',
    wordEquivalent: 'Segoe UI / Modern',
    category: 'Sans-Serif',
    stack: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    headingStack: "'Outfit', 'Plus Jakarta Sans', sans-serif",
  },
  {
    id: 'calibri',
    label: 'Calibri Clean',
    wordEquivalent: 'MS Word Calibri',
    category: 'Sans-Serif',
    stack: "'Manrope', Calibri, 'Segoe UI', sans-serif",
    headingStack: "'Manrope', Calibri, sans-serif",
  },
  {
    id: 'arial',
    label: 'Corporate Sans',
    wordEquivalent: 'MS Word Arial / Helvetica',
    category: 'Sans-Serif',
    stack: "'IBM Plex Sans', Arial, Helvetica, sans-serif",
    headingStack: "'Archivo', 'IBM Plex Sans', Arial, sans-serif",
  },
  {
    id: 'technical',
    label: 'Engineering Mono',
    wordEquivalent: 'Tech Spec / CAD',
    category: 'Monospace / Engineering',
    stack: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
    headingStack: "'Archivo', 'JetBrains Mono', sans-serif",
  },
  {
    id: 'consolas',
    label: 'Consolas Code',
    wordEquivalent: 'MS Word Consolas',
    category: 'Monospace / Engineering',
    stack: "Consolas, 'JetBrains Mono', 'Courier New', monospace",
    headingStack: "Consolas, 'JetBrains Mono', monospace",
  },
  {
    id: 'cambria',
    label: 'Cambria Academic',
    wordEquivalent: 'MS Word Cambria',
    category: 'Serif / Book',
    stack: "Cambria, 'Lora', Georgia, serif",
    headingStack: "Cambria, 'Playfair Display', Georgia, serif",
  },
  {
    id: 'georgia',
    label: 'Georgia Book',
    wordEquivalent: 'MS Word Georgia',
    category: 'Serif / Book',
    stack: "Georgia, 'Lora', serif",
    headingStack: "Georgia, 'Playfair Display', serif",
  },
  {
    id: 'times',
    label: 'Times Classic',
    wordEquivalent: 'Times New Roman',
    category: 'Serif / Book',
    stack: "'Times New Roman', Times, 'Lora', serif",
    headingStack: "'Playfair Display', 'Times New Roman', serif",
  },
  {
    id: 'editorial',
    label: 'Playfair Editorial',
    wordEquivalent: 'Word Display Serif',
    category: 'Serif / Book',
    stack: "'Lora', Georgia, serif",
    headingStack: "'Playfair Display', Georgia, serif",
  },
  {
    id: 'classic',
    label: 'Classic Serif',
    wordEquivalent: 'Traditional Serif',
    category: 'Serif / Book',
    stack: "Georgia, 'Times New Roman', Cambria, serif",
    headingStack: "'Playfair Display', Georgia, serif",
  },
];

export const WORD_TEXT_EFFECTS: WordTextEffectOption[] = [
  {
    id: 'none',
    label: 'Flat Crisp',
    description: 'Clean unshaded engineering typography',
    sampleBadge: 'Plain',
  },
  {
    id: 'word-soft-shadow',
    label: 'Soft Drop Shade',
    description: 'Standard MS Word offset shadow for depth & readability',
    sampleBadge: 'Shadow',
  },
  {
    id: 'word-3d-shade',
    label: '3D Extruded Shade',
    description: 'Multi-step layered WordArt 3D depth shadow',
    sampleBadge: '3D Shade',
  },
  {
    id: 'word-glow',
    label: 'Accent Halo Glow',
    description: 'Luminous accent aura paired with crisp under-shade',
    sampleBadge: 'Glow + Shade',
  },
  {
    id: 'word-gradient',
    label: 'WordArt Gradient',
    description: 'Dual-tone metallic accent gradient fill with drop shade',
    sampleBadge: 'Gradient',
  },
  {
    id: 'word-outline-shade',
    label: 'Outline + Deep Shade',
    description: 'Crisp high-contrast contour stroke with directional shadow',
    sampleBadge: 'Outline',
  },
  {
    id: 'word-emboss',
    label: 'Chiseled Emboss',
    description: 'Beveled light highlight & lower shadow relief',
    sampleBadge: 'Emboss',
  },
  {
    id: 'word-reflection',
    label: 'WordArt Reflection',
    description: 'Executive glossy accent tint with soft mirror floor shade',
    sampleBadge: 'Reflect',
  },
];

export const TEXT_COLOR_PRESETS = [
  { label: 'Auto (Theme Smart)', value: 'auto' },
  { label: 'Pure White', value: '#ffffff' },
  { label: 'Ice Slate', value: '#e2e8f0' },
  { label: 'Deep Ink', value: '#0f172a' },
  { label: 'Electric Blue', value: '#60a5fa' },
  { label: 'Cyber Cyan', value: '#22d3ee' },
  { label: 'Solar Gold', value: '#fbbf24' },
  { label: 'Emerald Mint', value: '#34d399' },
];

export function resolveAccentHex(settings?: SiteSettingsData | null): string {
  if (settings?.themeColor && /^#[0-9a-fA-F]{6}$/.test(settings.themeColor)) {
    return settings.themeColor;
  }
  const key = settings?.accentColor || 'blue';
  return ACCENT_PALETTES[key]?.primary || '#3b82f6';
}

export function resolveThemeMode(settings?: SiteSettingsData | null): ThemeMode {
  if (settings?.themeMode === 'day' || settings?.themeMode === 'black' || settings?.themeMode === 'dark') {
    return settings.themeMode;
  }
  return 'dark';
}

export function resolveBaseFontPx(settings?: SiteSettingsData | null): number {
  if (typeof settings?.fontSizePx === 'number' && settings.fontSizePx >= 13 && settings.fontSizePx <= 21) {
    return settings.fontSizePx;
  }
  if (settings?.textScale === 'compact') return 14.5;
  if (settings?.textScale === 'large') return 17.5;
  return 16;
}

export function applySiteThemeToDocument(settings?: SiteSettingsData | null): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  const mode = resolveThemeMode(settings);
  const scale: TextScale = settings?.textScale || 'standard';
  const headingScale: HeadingScale = settings?.headingScale || 'standard';
  const font: FontStyle = settings?.fontStyle || 'modern';
  const card: CardStyle = settings?.cardStyle || 'glass';
  const textEffect: TextEffectStyle = settings?.textEffect || 'word-soft-shadow';
  const shadowIntensity: TextShadowIntensity = settings?.textShadowIntensity || 'subtle';
  const accentKey: AccentColorKey = settings?.accentColor || 'blue';
  const palette = ACCENT_PALETTES[accentKey] || ACCENT_PALETTES.blue;
  const customPrimary =
    settings?.themeColor && /^#[0-9a-fA-F]{6}$/.test(settings.themeColor)
      ? settings.themeColor
      : palette.primary;

  const fontConfig = WORD_FONT_STYLES.find((f) => f.id === font) || WORD_FONT_STYLES[0];
  const basePx = resolveBaseFontPx(settings);

  root.setAttribute('data-theme', mode);
  root.setAttribute('data-text-scale', scale);
  root.setAttribute('data-heading-scale', headingScale);
  root.setAttribute('data-font-style', font);
  root.setAttribute('data-card-style', card);
  root.setAttribute('data-text-effect', textEffect);
  root.setAttribute('data-shadow-intensity', shadowIntensity);

  root.style.fontSize = `${basePx}px`;
  root.style.setProperty('--font-body-family', fontConfig.stack);
  root.style.setProperty('--font-heading-family', fontConfig.headingStack);
  root.style.setProperty('--accent-primary', customPrimary);
  root.style.setProperty('--accent-secondary', palette.secondary);
  root.style.setProperty('--accent-soft', palette.softBg);
  root.style.setProperty('--accent-border', palette.border);

  if (settings?.headingColor && settings.headingColor !== 'auto' && /^#[0-9a-fA-F]{6}$/.test(settings.headingColor)) {
    root.setAttribute('data-custom-heading-color', 'true');
    root.style.setProperty('--custom-heading-color', settings.headingColor);
  } else {
    root.removeAttribute('data-custom-heading-color');
    root.style.removeProperty('--custom-heading-color');
  }

  if (settings?.textColor && settings.textColor !== 'auto' && /^#[0-9a-fA-F]{6}$/.test(settings.textColor)) {
    root.setAttribute('data-custom-text-color', 'true');
    root.style.setProperty('--custom-text-color', settings.textColor);
  } else {
    root.removeAttribute('data-custom-text-color');
    root.style.removeProperty('--custom-text-color');
  }

  if (settings?.seoTitle) {
    document.title = settings.seoTitle;
  }
  if (settings?.seoDescription) {
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', settings.seoDescription);
  }
}
