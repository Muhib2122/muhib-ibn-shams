/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { Upload, X, Image as ImageIcon, FileText, Loader2 } from 'lucide-react';

interface MediaUploadFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  mode?: 'image' | 'file';
  helperText?: string;
}

/**
 * Compresses uploaded image files client-side via canvas so thumbnails/photos
 * can be stored reliably in Firestore documents (< 1MB doc limit) and displayed instantly.
 */
async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        const maxDim = 960;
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
        const compressed = canvas.toDataURL('image/jpeg', 0.8);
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
  placeholder = 'https://...',
  mode = 'image',
  helperText,
}: MediaUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setProcessing(true);

    try {
      if (mode === 'image') {
        const dataUrl = await compressImageToDataUrl(file);
        if (dataUrl.length > 750_000) {
          setUploadError('Image is too large even after compression. Try a smaller photo or paste an image URL.');
        } else {
          onChange(dataUrl);
        }
      } else {
        if (file.size > 650_000) {
          setUploadError('File exceeds 650KB Firestore document limit. Upload to Google Drive/Cloud and paste the URL instead.');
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
            <span>{processing ? 'Processing...' : mode === 'image' ? 'Upload Picture' : 'Upload File'}</span>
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
          <div className="w-14 h-14 rounded-xl bg-gray-950 border border-gray-800 flex-shrink-0 overflow-hidden flex items-center justify-center">
            {value ? (
              <img src={value} alt={label} className="w-full h-full object-cover" />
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

        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 p-3 rounded-xl bg-gray-950 border border-gray-800 text-white focus:border-blue-500 outline-none text-sm font-mono"
        />
      </div>

      {helperText && <p className="text-[11px] text-gray-500">{helperText}</p>}
      {uploadError && <p className="text-xs text-red-400">{uploadError}</p>}
    </div>
  );
}
