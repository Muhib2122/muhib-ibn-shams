/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type React from 'react';
import {
  ExcelFontFamily,
  ExcelTextFormat,
  PortfolioSectionKey,
} from '../types';

export interface PortfolioSectionMeta {
  id: PortfolioSectionKey;
  label: string;
  route: string;
  defaultKicker: string;
  defaultHeading: string;
  defaultSubheading: string;
}

export const PORTFOLIO_SECTIONS: PortfolioSectionMeta[] = [
  {
    id: 'home',
    label: 'Home / Hero',
    route: '/',
    defaultKicker: 'AIUB EEE UNDERGRADUATE RESEARCHER & INNOVATOR',
    defaultHeading: 'MUHIB IBN SHAMS',
    defaultSubheading: 'Electrical & Electronic Engineering Student',
  },
  {
    id: 'about',
    label: 'About Me',
    route: '/about',
    defaultKicker: 'Professional Profile',
    defaultHeading: 'About Me',
    defaultSubheading: 'Biography, academic focus, and electrical engineering background.',
  },
  {
    id: 'education',
    label: 'Education',
    route: '/education',
    defaultKicker: 'Academic Timeline',
    defaultHeading: 'Education',
    defaultSubheading: 'My academic foundation in Electrical and Electronic Engineering at AIUB.',
  },
  {
    id: 'skills',
    label: 'Skills & Tools',
    route: '/skills',
    defaultKicker: 'Technical Arsenal',
    defaultHeading: 'Skills & Expertise',
    defaultSubheading: 'Comprehensive technical tools, programming languages, and engineering domains.',
  },
  {
    id: 'projects',
    label: 'Projects',
    route: '/projects',
    defaultKicker: 'Engineering Portfolio',
    defaultHeading: 'Projects & Prototypes',
    defaultSubheading: 'Explore electrical engineering hardware builds, solar tracking systems, and IoT apps.',
  },
  {
    id: 'research',
    label: 'Research',
    route: '/research',
    defaultKicker: 'Academic Publications',
    defaultHeading: 'Research & Studies',
    defaultSubheading: 'Investigations and papers focused on smart microgrids and renewable energy.',
  },
  {
    id: 'experience',
    label: 'Experience',
    route: '/experience',
    defaultKicker: 'Professional Journey',
    defaultHeading: 'Experience',
    defaultSubheading: 'Research roles, laboratory assistantships, and engineering experience.',
  },
  {
    id: 'achievements',
    label: 'Achievements',
    route: '/achievements',
    defaultKicker: 'Credentials & Honors',
    defaultHeading: 'Certificates & Achievements',
    defaultSubheading: 'Professional certifications, academic honors, and competition awards.',
  },
  {
    id: 'contact',
    label: 'Contact',
    route: '/contact',
    defaultKicker: 'AVAILABLE FOR COLLABORATION & RESEARCH',
    defaultHeading: "Let's Build Something Impactful",
    defaultSubheading: 'Reach out for renewable energy inquiries, smart grid research, or embedded collaborations.',
  },
  {
    id: 'user-panel',
    label: 'User Panel Hub',
    route: '/user-panel',
    defaultKicker: 'Interactive 3D User Panel',
    defaultHeading: 'Interactive 3D Engineering Workspace',
    defaultSubheading: 'Explore all 24 animated 3D models, bookmark projects, and customize your view.',
  },
];

export const EXCEL_FONT_OPTIONS: Array<{
  id: ExcelFontFamily;
  label: string;
  stack: string;
}> = [
  { id: 'inherit', label: 'Theme Default', stack: 'inherit' },
  { id: 'Calibri', label: 'Calibri (Excel Default)', stack: "'Manrope', Calibri, 'Segoe UI', sans-serif" },
  { id: 'Arial', label: 'Arial', stack: "'IBM Plex Sans', Arial, Helvetica, sans-serif" },
  { id: 'Cambria', label: 'Cambria', stack: "Cambria, 'Lora', Georgia, serif" },
  { id: 'Times New Roman', label: 'Times New Roman', stack: "'Times New Roman', Times, serif" },
  { id: 'Georgia', label: 'Georgia', stack: "Georgia, 'Lora', serif" },
  { id: 'Consolas', label: 'Consolas (Mono)', stack: "Consolas, 'JetBrains Mono', monospace" },
  { id: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans', stack: "'Plus Jakarta Sans', sans-serif" },
  { id: 'Outfit', label: 'Outfit Display', stack: "'Outfit', sans-serif" },
  { id: 'JetBrains Mono', label: 'JetBrains Mono', stack: "'JetBrains Mono', monospace" },
  { id: 'Playfair Display', label: 'Playfair Display', stack: "'Playfair Display', Georgia, serif" },
];

export const EXCEL_FONT_SIZES = [
  11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 28, 32, 36, 42, 48, 56, 64,
];

export const EXCEL_COLOR_SWATCHES = [
  { label: 'Auto', value: 'auto' },
  { label: 'White', value: '#ffffff' },
  { label: 'Light Slate', value: '#e2e8f0' },
  { label: 'Deep Ink', value: '#0f172a' },
  { label: 'Excel Blue', value: '#2563eb' },
  { label: 'Sky Blue', value: '#38bdf8' },
  { label: 'Cyan', value: '#22d3ee' },
  { label: 'Excel Green', value: '#10b981' },
  { label: 'Gold', value: '#f59e0b' },
  { label: 'Orange', value: '#f97316' },
  { label: 'Crimson', value: '#ef4444' },
  { label: 'Violet', value: '#a855f7' },
];

export const EXCEL_FILL_SWATCHES = [
  { label: 'No Fill', value: 'transparent' },
  { label: 'Navy Tint', value: 'rgba(30, 58, 138, 0.35)' },
  { label: 'Cyan Tint', value: 'rgba(8, 145, 178, 0.28)' },
  { label: 'Emerald Tint', value: 'rgba(6, 95, 70, 0.32)' },
  { label: 'Amber Tint', value: 'rgba(180, 83, 9, 0.28)' },
  { label: 'Violet Tint', value: 'rgba(91, 33, 182, 0.30)' },
  { label: 'Rose Tint', value: 'rgba(159, 18, 57, 0.28)' },
  { label: 'Charcoal', value: 'rgba(15, 23, 42, 0.85)' },
  { label: 'Soft Cream', value: 'rgba(254, 243, 199, 0.92)' },
  { label: 'Ice Paper', value: 'rgba(241, 245, 249, 0.92)' },
];

export function getExcelFontStack(family?: ExcelFontFamily): string | undefined {
  if (!family || family === 'inherit') return undefined;
  const found = EXCEL_FONT_OPTIONS.find((f) => f.id === family);
  return found?.stack;
}

export function resolveExcelEffectClass(fmt?: ExcelTextFormat): string {
  if (!fmt?.textEffect || fmt.textEffect === 'none') return '';
  return `word-effect-${fmt.textEffect.replace(/^word-/, '')}`;
}

export function resolveExcelTextStyle(fmt?: ExcelTextFormat): React.CSSProperties {
  if (!fmt) return {};
  const style: React.CSSProperties = {};

  const stack = getExcelFontStack(fmt.fontFamily);
  if (stack) style.fontFamily = stack;

  if (typeof fmt.fontSize === 'number' && fmt.fontSize >= 10 && fmt.fontSize <= 84) {
    style.fontSize = `${fmt.fontSize}px`;
  }
  if (fmt.bold !== undefined) {
    style.fontWeight = fmt.bold ? 700 : 400;
  }
  if (fmt.italic !== undefined) {
    style.fontStyle = fmt.italic ? 'italic' : 'normal';
  }

  const decorations: string[] = [];
  if (fmt.underline) decorations.push('underline');
  if (fmt.strikethrough) decorations.push('line-through');
  if (decorations.length > 0) {
    style.textDecoration = decorations.join(' ');
  }

  if (fmt.uppercase) {
    style.textTransform = 'uppercase';
  }
  if (fmt.align) {
    style.textAlign = fmt.align;
  }
  if (fmt.textColor && fmt.textColor !== 'auto') {
    style.color = fmt.textColor;
  }
  if (fmt.bgColor && fmt.bgColor !== 'transparent') {
    style.backgroundColor = fmt.bgColor;
    style.padding = '0.35rem 0.75rem';
    style.borderRadius = '0.75rem';
  }

  if (fmt.borderStyle && fmt.borderStyle !== 'none') {
    if (fmt.borderStyle === 'thin') {
      style.border = '1px solid rgba(148, 163, 184, 0.45)';
      style.padding = style.padding || '0.35rem 0.75rem';
      style.borderRadius = style.borderRadius || '0.75rem';
    } else if (fmt.borderStyle === 'thick') {
      style.border = '2px solid rgba(59, 130, 246, 0.75)';
      style.padding = style.padding || '0.35rem 0.75rem';
      style.borderRadius = style.borderRadius || '0.75rem';
    } else if (fmt.borderStyle === 'bottom') {
      style.borderBottom = '2px solid rgba(59, 130, 246, 0.75)';
      style.paddingBottom = '0.35rem';
    } else if (fmt.borderStyle === 'double') {
      style.borderBottom = '4px double rgba(34, 211, 238, 0.8)';
      style.paddingBottom = '0.35rem';
    }
  }

  if (typeof fmt.letterSpacing === 'number' && fmt.letterSpacing !== 0) {
    style.letterSpacing = `${fmt.letterSpacing}px`;
  }
  if (typeof fmt.lineHeight === 'number' && fmt.lineHeight > 0.9) {
    style.lineHeight = fmt.lineHeight;
  }

  return style;
}

export function hasCustomExcelFormat(fmt?: ExcelTextFormat): boolean {
  if (!fmt) return false;
  return Boolean(
    (fmt.fontFamily && fmt.fontFamily !== 'inherit') ||
      typeof fmt.fontSize === 'number' ||
      fmt.bold ||
      fmt.italic ||
      fmt.underline ||
      fmt.strikethrough ||
      fmt.uppercase ||
      (fmt.align && fmt.align !== 'left') ||
      (fmt.textColor && fmt.textColor !== 'auto') ||
      (fmt.bgColor && fmt.bgColor !== 'transparent') ||
      (fmt.borderStyle && fmt.borderStyle !== 'none') ||
      (typeof fmt.letterSpacing === 'number' && fmt.letterSpacing !== 0) ||
      (fmt.textEffect && fmt.textEffect !== 'none')
  );
}
