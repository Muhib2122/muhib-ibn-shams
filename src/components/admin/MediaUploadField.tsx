/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { Upload, X, Image as ImageIcon, FileText, Loader2, Link2, Check } from 'lucide-react';
import { extractGoogleDriveFileId, normalizeRealMediaUrl } from '../../utils/mediaUrl';

interface MediaUploadFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  mode?: 'image' | 'file';
  helperText?: string;
}

/**
 * Compresses uploaded real image files client-side via canvas for fast loading
 * inside free Vercel Private Blob storage.
 */
async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        const maxDim = 1280;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.84);
        resolve(compressed);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

async function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

export default function MediaUploadField({
  label,
  value,
  onChange,
  placeholder = 'Google Drive, Google Sites, LinkedIn photo URL, or upload...',
  mode = 'image',
  helperText = 'Real photos only — paste a Google Drive share link ("Anyone with link"), Google Sites / LinkedIn image URL, or upload from your device.',
}: MediaUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [driveConverted, setDriveConverted] = useState(false);

  const handleUrlChange = (raw: string) => {
    setUploadError(null);
    if (mode === 'image' && extractGoogleDriveFileId(raw)) {
      const normalized = normalizeRealMediaUrl(raw);
      onChange(normalized);
      setDriveConverted(true);
      window.setTimeout(() => setDriveConverted(false), 3000);
      return;
    }
    onChange(raw);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setProcessing(true);

    try {
      if (mode === 'image') {
        const dataUrl = await compressImageToDataUrl(file);
        if (dataUrl.length > 1_200_000) {
          setUploadError('Image is too large even after compression. Try a smaller photo or paste a Google Drive link.');
        } else {
          onChange(dataUrl);
        }
      } else {
        if (file.size > 1_500_000) {
          setUploadError('File exceeds 1.5MB. Upload to Google Drive and paste the share link instead.');
        } else {
          const dataUrl = await readFileAsDataUrl(file);
          onChange(dataUrl);
        }
      }
    } catch (err: any) {
      setUploadError(err?.message || 'Upload failed');
    } finally {
      setProcessing(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const previewUrl = mode === 'image' ? normalizeRealMediaUrl(value) : value;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-mono text-gray-400 uppercase">{label}</label>
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept={mode === 'image' ? 'image/*' : '.pdf,application/pdf,image/*'}
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={processing}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-blue-600/15 hover:bg-blue-600/25 text-blue-400 border border-blue-500/30 text-xs font-medium transition-colors"
          >
            {processing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            <span>{processing ? 'Processing...' : mode === 'image' ? 'Upload Real Photo' : 'Upload File'}</span>
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="inline-flex items-center space-x-1 px-2 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white text-xs transition-colors"
              title="Clear media"
            >
              <X className="w-3 h-3" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {mode === 'image' && (
          <div className="w-16 h-14 rounded-xl bg-gray-950 border border-gray-800 flex-shrink-0 overflow-hidden flex items-center justify-center">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={label}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <ImageIcon className="w-5 h-5 text-gray-600" />
            )}
          </div>
        )}
        {mode === 'file' && (
          <div className="w-11 h-11 rounded-xl bg-gray-950 border border-gray-800 flex-shrink-0 flex items-center justify-center text-blue-400">
            <FileText className="w-5 h-5" />
          </div>
        )}

        <div className="relative flex-1">
          <Link2 className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={value}
            onChange={(e) => handleUrlChange(e.target.value)}
            placeholder={placeholder}
            className="w-full pl-9 pr-3 py-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:border-blue-500 outline-none text-sm font-mono"
          />
        </div>
      </div>

      {driveConverted && (
        <p className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
          <Check className="w-3.5 h-3.5" />
          <span>Google Drive link converted automatically to a direct image URL! Make sure sharing is &ldquo;Anyone with the link&rdquo;.</span>
        </p>
      )}
      {helperText && <p className="text-[11px] text-gray-500">{helperText}</p>}
      {uploadError && <p className="text-xs text-red-400">{uploadError}</p>}
    </div>
  );
}
