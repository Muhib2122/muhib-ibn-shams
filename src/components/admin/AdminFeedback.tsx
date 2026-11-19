/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Trash2, X } from 'lucide-react';

export interface FeedbackState {
  type: 'success' | 'error' | 'info';
  message: string;
}

export function StatusBanner({
  feedback,
  onClose,
}: {
  feedback: FeedbackState | null;
  onClose?: () => void;
}) {
  if (!feedback) return null;

  const styles =
    feedback.type === 'success'
      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
      : feedback.type === 'error'
      ? 'bg-red-500/10 border-red-500/30 text-red-400'
      : 'bg-blue-500/10 border-blue-500/30 text-blue-400';

  const Icon = feedback.type === 'error' ? AlertCircle : CheckCircle2;

  return (
    <div
      className={`p-4 rounded-2xl border flex items-center justify-between gap-3 text-sm font-medium ${styles}`}
      role="status"
    >
      <div className="flex items-center space-x-2.5">
        <Icon className="w-5 h-5 flex-shrink-0" />
        <span>{feedback.message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-black/10 transition-colors"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export function DeleteConfirmButton({
  onConfirm,
  title = 'Delete item',
  compact = false,
}: {
  onConfirm: () => Promise<void> | void;
  title?: string;
  compact?: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  if (confirming) {
    return (
      <div className="inline-flex items-center gap-1.5">
        <button
          type="button"
          disabled={busy}
          onClick={handleConfirm}
          className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition-colors disabled:opacity-50"
        >
          {busy ? 'Deleting...' : 'Confirm'}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => setConfirming(false)}
          className="px-2 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs transition-colors"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      className={`${
        compact ? 'p-2' : 'px-3 py-2'
      } rounded-xl bg-red-600/10 hover:bg-red-600/20 text-red-400 border border-red-500/20 text-xs inline-flex items-center space-x-1 transition-colors`}
      title={title}
    >
      <Trash2 className="w-4 h-4" />
      {!compact && <span>Delete</span>}
    </button>
  );
}
