/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  PaintBucket,
  Type,
  RotateCcw,
  Square,
  Sparkles,
  CaseUpper,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import {
  ExcelBorderStyle,
  ExcelFontFamily,
  ExcelTextFormat,
} from '../../types';
import {
  EXCEL_COLOR_SWATCHES,
  EXCEL_FILL_SWATCHES,
  EXCEL_FONT_OPTIONS,
  EXCEL_FONT_SIZES,
} from '../../utils/excelStyleUtils';
import { WORD_TEXT_EFFECTS } from '../../utils/themeUtils';

interface ExcelStyleRibbonProps {
  title: string;
  value: ExcelTextFormat;
  onChange: (next: ExcelTextFormat) => void;
  defaultSize?: number;
  compact?: boolean;
}

/**
 * MS Excel-inspired Home Ribbon formatting bar:
 * Font Family, Font Size + A+/A- steppers, B/I/U/S/AA, Alignment,
 * Font Color (A), Fill Color (Paint Bucket), Borders, Letter Spacing, and Shade Effect.
 */
export default function ExcelStyleRibbon({
  title,
  value,
  onChange,
  defaultSize = 20,
  compact = false,
}: ExcelStyleRibbonProps) {
  const currentSize = value.fontSize ?? defaultSize;

  const update = (patch: Partial<ExcelTextFormat>) => {
    onChange({ ...value, ...patch });
  };

  const stepSize = (delta: number) => {
    const next = Math.max(10, Math.min(72, currentSize + delta));
    update({ fontSize: next });
  };

  const handleReset = () => {
    onChange({});
  };

  return (
    <div className="rounded-2xl bg-gray-950 border border-gray-800 overflow-hidden">
      {/* Excel Ribbon Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-gray-900/90 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold font-mono">
            fx
          </span>
          <span className="text-xs font-semibold text-white">{title}</span>
          <span className="text-[10px] font-mono text-gray-400 hidden sm:inline">
            Excel Font & Alignment Ribbon
          </span>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-gray-950 hover:bg-gray-800 border border-gray-800 text-[11px] font-mono text-gray-400 hover:text-white transition-colors"
          title="Clear formatting for this text slot"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Clear Format</span>
        </button>
      </div>

      {/* Ribbon Controls Row 1: Font Family, Size, Steppers, B/I/U/S/AA, Alignment */}
      <div className={`p-3 space-y-3 ${compact ? 'text-xs' : ''}`}>
        <div className="flex flex-wrap items-center gap-2">
          {/* Font Family Dropdown */}
          <select
            value={value.fontFamily || 'inherit'}
            onChange={(e) =>
              update({ fontFamily: e.target.value as ExcelFontFamily })
            }
            aria-label="Font Family"
            className="h-9 px-2.5 rounded-lg bg-gray-900 border border-gray-700 text-xs text-white focus:border-blue-500 outline-none min-w-[150px]"
          >
            {EXCEL_FONT_OPTIONS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>

          {/* Font Size Dropdown + Excel A▲ / A▼ Steppers */}
          <div className="inline-flex items-center rounded-lg bg-gray-900 border border-gray-700 overflow-hidden">
            <select
              value={value.fontSize ?? ''}
              onChange={(e) =>
                update({
                  fontSize: e.target.value ? Number(e.target.value) : undefined,
                })
              }
              aria-label="Font Size"
              className="h-9 px-2 bg-gray-900 text-xs font-mono text-white outline-none tabular-nums"
            >
              <option value="">Auto ({defaultSize}px)</option>
              {EXCEL_FONT_SIZES.map((sz) => (
                <option key={sz} value={sz}>
                  {sz} pt
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => stepSize(2)}
              className="h-9 px-2 border-l border-gray-700 hover:bg-gray-800 text-gray-200 flex items-center text-xs font-bold"
              title="Increase Font Size (A+)"
            >
              <span>A</span>
              <ChevronUp className="w-3 h-3 text-blue-400" />
            </button>
            <button
              type="button"
              onClick={() => stepSize(-2)}
              className="h-9 px-2 border-l border-gray-700 hover:bg-gray-800 text-gray-200 flex items-center text-xs"
              title="Decrease Font Size (A-)"
            >
              <span>A</span>
              <ChevronDown className="w-3 h-3 text-blue-400" />
            </button>
          </div>

          <div className="h-6 w-px bg-gray-800 hidden sm:block" />

          {/* Bold, Italic, Underline, Strike, Uppercase */}
          <div className="inline-flex items-center p-0.5 rounded-lg bg-gray-900 border border-gray-700 gap-0.5">
            <button
              type="button"
              onClick={() => update({ bold: !value.bold })}
              className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
                value.bold
                  ? 'bg-blue-600 text-white keep-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
              title="Bold (Ctrl+B)"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => update({ italic: !value.italic })}
              className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
                value.italic
                  ? 'bg-blue-600 text-white keep-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
              title="Italic (Ctrl+I)"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => update({ underline: !value.underline })}
              className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
                value.underline
                  ? 'bg-blue-600 text-white keep-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
              title="Underline (Ctrl+U)"
            >
              <Underline className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => update({ strikethrough: !value.strikethrough })}
              className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
                value.strikethrough
                  ? 'bg-blue-600 text-white keep-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
              title="Strikethrough"
            >
              <Strikethrough className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => update({ uppercase: !value.uppercase })}
              className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
                value.uppercase
                  ? 'bg-blue-600 text-white keep-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
              title="ALL CAPS"
            >
              <CaseUpper className="w-4 h-4" />
            </button>
          </div>

          <div className="h-6 w-px bg-gray-800 hidden sm:block" />

          {/* Alignment Group */}
          <div className="inline-flex items-center p-0.5 rounded-lg bg-gray-900 border border-gray-700 gap-0.5">
            {(
              [
                { id: 'left', icon: AlignLeft, label: 'Align Left' },
                { id: 'center', icon: AlignCenter, label: 'Align Center' },
                { id: 'right', icon: AlignRight, label: 'Align Right' },
                { id: 'justify', icon: AlignJustify, label: 'Justify' },
              ] as const
            ).map((al) => {
              const Icon = al.icon;
              const active = (value.align || 'left') === al.id;
              return (
                <button
                  key={al.id}
                  type="button"
                  onClick={() => update({ align: al.id })}
                  className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
                    active
                      ? 'bg-emerald-600 text-white keep-white'
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
                  title={al.label}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>

          {/* Border & WordArt Shade */}
          <div className="inline-flex items-center gap-1.5">
            <div className="inline-flex items-center gap-1 px-2 h-9 rounded-lg bg-gray-900 border border-gray-700">
              <Square className="w-3.5 h-3.5 text-gray-400" />
              <select
                value={value.borderStyle || 'none'}
                onChange={(e) =>
                  update({ borderStyle: e.target.value as ExcelBorderStyle })
                }
                aria-label="Cell Border"
                className="bg-gray-900 text-xs text-white outline-none"
              >
                <option value="none">No Border</option>
                <option value="thin">Thin Box</option>
                <option value="thick">Thick Box</option>
                <option value="bottom">Bottom Accent</option>
                <option value="double">Double Underline</option>
              </select>
            </div>

            <div className="inline-flex items-center gap-1 px-2 h-9 rounded-lg bg-gray-900 border border-gray-700">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <select
                value={value.textEffect || 'none'}
                onChange={(e) =>
                  update({
                    textEffect: e.target.value as ExcelTextFormat['textEffect'],
                  })
                }
                aria-label="Text Shade Effect"
                className="bg-gray-900 text-xs text-white outline-none"
              >
                {WORD_TEXT_EFFECTS.map((ef) => (
                  <option key={ef.id} value={ef.id}>
                    Shade: {ef.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Ribbon Controls Row 2: Excel Font Color (A), Fill Color (Paint Bucket), Spacing */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-2 border-t border-gray-800/80 items-center">
          {/* Font Color Palette */}
          <div className="lg:col-span-5 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-gray-400 mr-1">
              <Type className="w-3.5 h-3.5 text-blue-400" />
              <span>Color:</span>
            </span>
            {EXCEL_COLOR_SWATCHES.map((sw) => {
              const active = (value.textColor || 'auto') === sw.value;
              return (
                <button
                  key={`fc-${sw.value}`}
                  type="button"
                  onClick={() => update({ textColor: sw.value })}
                  title={`Text Color: ${sw.label}`}
                  className={`w-6 h-6 rounded-md border transition-transform hover:scale-110 ${
                    active
                      ? 'border-blue-400 ring-2 ring-blue-500/50 scale-110'
                      : 'border-gray-700'
                  }`}
                  style={{
                    background:
                      sw.value === 'auto'
                        ? 'linear-gradient(135deg, #0f172a 50%, #ffffff 50%)'
                        : sw.value,
                  }}
                />
              );
            })}
            <label
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-gray-900 border border-gray-700 cursor-pointer"
              title="Custom Hex Font Color"
            >
              <input
                type="color"
                value={
                  value.textColor && value.textColor.startsWith('#')
                    ? value.textColor
                    : '#ffffff'
                }
                onChange={(e) => update({ textColor: e.target.value })}
                className="w-4 h-4 bg-transparent border-0 p-0 cursor-pointer"
              />
              <span className="text-[10px] font-mono text-gray-300">Hex</span>
            </label>
          </div>

          {/* Cell Fill Color Palette */}
          <div className="lg:col-span-4 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-gray-400 mr-1">
              <PaintBucket className="w-3.5 h-3.5 text-amber-400" />
              <span>Fill:</span>
            </span>
            {EXCEL_FILL_SWATCHES.map((sw) => {
              const active = (value.bgColor || 'transparent') === sw.value;
              return (
                <button
                  key={`bg-${sw.label}`}
                  type="button"
                  onClick={() => update({ bgColor: sw.value })}
                  title={`Highlight Fill: ${sw.label}`}
                  className={`w-6 h-6 rounded-md border transition-transform hover:scale-110 ${
                    active
                      ? 'border-amber-400 ring-2 ring-amber-500/50 scale-110'
                      : 'border-gray-700'
                  }`}
                  style={{
                    background:
                      sw.value === 'transparent'
                        ? 'repeating-linear-gradient(45deg, #1f2937, #1f2937 3px, #111827 3px, #111827 6px)'
                        : sw.value,
                  }}
                />
              );
            })}
          </div>

          {/* Letter Spacing & Line Height */}
          <div className="lg:col-span-3 flex items-center gap-3 text-[11px] font-mono text-gray-400">
            <label className="flex-1 space-y-0.5">
              <div className="flex justify-between">
                <span>Track</span>
                <span className="text-blue-400 tabular-nums">
                  {value.letterSpacing ?? 0}px
                </span>
              </div>
              <input
                type="range"
                min={-1}
                max={6}
                step={0.5}
                value={value.letterSpacing ?? 0}
                onChange={(e) =>
                  update({ letterSpacing: Number(e.target.value) })
                }
                className="w-full accent-blue-500"
              />
            </label>

            <label className="flex-1 space-y-0.5">
              <div className="flex justify-between">
                <span>Lead</span>
                <span className="text-emerald-400 tabular-nums">
                  {(value.lineHeight ?? 1.4).toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min={1.0}
                max={2.2}
                step={0.1}
                value={value.lineHeight ?? 1.4}
                onChange={(e) =>
                  update({ lineHeight: Number(e.target.value) })
                }
                className="w-full accent-emerald-500"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
