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
    label: 'Misty Horizon',
    primary: '#4E748C',
    secondary: '#7BA3A0',
    softBg: 'rgba(78, 116, 140, 0.12)',
    border: 'rgba(78, 116, 140, 0.28)',
  },
  cyan: {
    key: 'cyan',
    label: 'Coastal Sage',
    primary: '#4C857E',
    secondary: '#D89171',
    softBg: 'rgba(76, 133, 126, 0.12)',
    border: 'rgba(76, 133, 126, 0.28)',
  },
  emerald: {
    key: 'emerald',
    label: 'Eucalyptus Sage',
    primary: '#4D7C68',
    secondary: '#D17B56',
    softBg: 'rgba(77, 124, 104, 0.12)',
    border: 'rgba(77, 124, 104, 0.28)',
  },
  amber: {
    key: 'amber',
    label: 'Warm Peach Clay',
    primary: '#D17B56',
    secondary: '#4F7F6E',
    softBg: 'rgba(209, 123, 86, 0.13)',
    border: 'rgba(209, 123, 86, 0.30)',
  },
  violet: {
    key: 'violet',
    label: 'Sunset Peach Mist',
    primary: '#C97B5E',
    secondary: '#5D8779',
    softBg: 'rgba(201, 123, 94, 0.13)',
    border: 'rgba(201, 123, 94, 0.30)',
  },
  rose: {
    key: 'rose',
    label: 'Soft Terracotta Rose',
    primary: '#C47169',
    secondary: '#6B9285',
    softBg: 'rgba(196, 113, 105, 0.12)',
    border: 'rgba(196, 113, 105, 0.28)',
  },
};

export const WORD_FONT_STYLES: WordFontOption[] = [
  {
    id: 'modern',
    label: 'Sanctuary Editorial',
    wordEquivalent: 'Fraunces + DM Sans',
    category: 'Sans-Serif',
    stack: "'DM Sans', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    headingStack: "'Fraunces', 'Lora', Georgia, serif",
  },
  {
    id: 'calibri',
    label: 'Calm Humanist',
    wordEquivalent: 'Manrope + Lora',
    category: 'Sans-Serif',
    stack: "'Manrope', 'DM Sans', sans-serif",
    headingStack: "'Lora', 'Fraunces', Georgia, serif",
  },
  {
    id: 'arial',
    label: 'Clean Studio',
    wordEquivalent: 'IBM Plex Sans',
    category: 'Sans-Serif',
    stack: "'IBM Plex Sans', 'DM Sans', sans-serif",
    headingStack: "'Fraunces', 'IBM Plex Sans', Georgia, serif",
  },
  {
    id: 'technical',
    label: 'Warm Architectural',
    wordEquivalent: 'Editorial Craft',
    category: 'Serif / Book',
    stack: "'DM Sans', 'Plus Jakarta Sans', sans-serif",
    headingStack: "'Fraunces', 'Playfair Display', Georgia, serif",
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
  { label: 'Auto (Sanctuary Smart)', value: 'auto' },
  { label: 'Warm Espresso Ink', value: '#2b241f' },
  { label: 'Soft Umber', value: '#564c44' },
  { label: 'Warm Ivory', value: '#faf2e8' },
  { label: 'Terracotta Peach', value: '#d17b56' },
  { label: 'Eucalyptus Sage', value: '#4f7f6e' },
  { label: 'Misty Slate', value: '#4e748c' },
  { label: 'Honey Ochre', value: '#c98a4b' },
];

const LEGACY_NEON_HEX_MAP = new Set([
  '#3b82f6',
  '#06b6d4',
  '#8b5cf6',
  '#6366f1',
  '#10b981',
  '#f59e0b',
  '#f43f5e',
  '#22d3ee',
  '#60a5fa',
]);

export function resolveAccentHex(settings?: SiteSettingsData | null): string {
  const key = settings?.accentColor || 'amber';
  const paletteHex = ACCENT_PALETTES[key]?.primary || '#d17b56';
  if (settings?.themeColor && /^#[0-9a-fA-F]{6}$/.test(settings.themeColor)) {
    const normalized = settings.themeColor.toLowerCase();
    // Soften old harsh neon defaults automatically into the calm sanctuary palette
    if (!LEGACY_NEON_HEX_MAP.has(normalized)) {
      return settings.themeColor;
    }
  }
  return paletteHex;
}

export function resolveThemeMode(settings?: SiteSettingsData | null): ThemeMode {
  if (settings?.themeMode === 'day' || settings?.themeMode === 'black' || settings?.themeMode === 'dark') {
    return settings.themeMode;
  }
  return 'day';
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
  const accentKey: AccentColorKey = settings?.accentColor || 'amber';
  const palette = ACCENT_PALETTES[accentKey] || ACCENT_PALETTES.amber;
  const customPrimary = resolveAccentHex(settings);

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
