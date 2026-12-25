/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { FolderKanban } from 'lucide-react';
import { isPlaceholderOrAiImage, normalizeRealMediaUrl } from '../../utils/mediaUrl';

interface RealProjectCoverProps {
  src?: string;
  alt: string;
  category: string;
  heightClass?: string;
  className?: string;
  hideOverlayBadge?: boolean;
}

/**
 * Displays ONLY real uploaded/synced project photos (Google Drive, Google Sites,
 * LinkedIn, or direct uploads). When no real image is provided, renders a calm
 * architectural typographic card instead of AI or stock placeholder photography.
 */
export default function RealProjectCover({
  src,
  alt,
  category,
  heightClass = 'h-60',
  className = '',
  hideOverlayBadge = false,
}: RealProjectCoverProps) {
  const [failed, setFailed] = useState(false);
  const cleaned = !isPlaceholderOrAiImage(src) ? normalizeRealMediaUrl(src) : '';
  const showImg = Boolean(cleaned) && !failed;

  return (
    <div
      className={`relative ${heightClass} overflow-hidden flex items-center justify-center ${
        showImg
          ? 'bg-gray-950'
          : 'bg-gradient-to-br from-[#f6eadc] via-[#f1e1d0] to-[#e4ede7] border-b border-[#e5d8c8]'
      } ${className}`}
    >
      {showImg ? (
        <img
          src={cleaned}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      ) : (
        <div className="px-6 text-center space-y-2.5 select-none">
          <div className="w-12 h-12 rounded-2xl bg-[#fffbf6]/85 border border-[#dfd0bf] flex items-center justify-center text-[#b8633f] mx-auto shadow-sm">
            <FolderKanban className="w-6 h-6" />
          </div>
          <div className="text-xs font-medium uppercase tracking-[0.14em] text-[#4f7f6e]">
            {category}
          </div>
        </div>
      )}

      {showImg && !hideOverlayBadge && (
        <div className="absolute top-4 left-4">
          <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#241e1b]/88 text-[#faf2e8] border border-[#faf2e8]/20 keep-white">
            {category}
          </span>
        </div>
      )}
    </div>
  );
}
