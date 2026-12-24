/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { Mail, CheckCircle, RefreshCw, ShieldCheck } from 'lucide-react';
import { DeleteConfirmButton } from './AdminFeedback';

function formatMessageTime(value: unknown): string {
  if (!value) return '';
  const date =
    typeof value === 'string' || typeof value === 'number'
      ? new Date(value)
      : typeof value === 'object' && value !== null && 'toDate' in value
      ? (value as { toDate: () => Date }).toDate()
      : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Dhaka',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}

export default function AdminMessages() {
  const { messages, refreshingAdmin, refreshAdminStore, updateMessageStatus, deleteMessage } =
    usePortfolio();

  const handleToggleRead = async (id: string, currentRead: boolean, archived: boolean) => {
    await updateMessageStatus(id, !currentRead, archived);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">
            CMS Management
          </span>
          <h1 className="text-3xl font-extrabold text-white mt-1">Contact Messages</h1>
          <div className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Free Cloud Storage Active (Vercel Private Blob + Resend Email)</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void refreshAdminStore()}
          disabled={refreshingAdmin}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-900 border border-gray-800 text-xs font-semibold text-gray-200 hover:border-[var(--accent-border)] disabled:opacity-60 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshingAdmin ? 'animate-spin' : ''}`} />
          <span>{refreshingAdmin ? 'Refreshing...' : 'Refresh Inbox'}</span>
        </button>
      </div>

      <div className="space-y-4">
        {messages.length === 0 ? (
          <div className="p-12 text-center rounded-3xl bg-gray-900 border border-gray-800 text-gray-400 space-y-2">
            <p className="font-semibold text-white">No contact messages yet.</p>
            <p className="text-xs max-w-lg mx-auto leading-relaxed">
              Every message sent from your portfolio contact form is automatically saved in your private cloud inbox and emailed to{' '}
              <span className="font-mono text-[var(--accent-primary)]">aiub58muhib@gmail.com</span> via Resend.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const sentAt = formatMessageTime(msg.createdAt);
            const meta = msg as unknown as { country?: string; ip?: string };
            return (
              <div
                key={msg.id}
                className={`p-6 rounded-3xl border transition-all space-y-4 ${
                  msg.read
                    ? 'bg-gray-900/40 border-gray-800/80 text-gray-300'
                    : 'bg-gray-900 border-blue-500/40 text-white shadow-lg shadow-blue-500/5'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                        msg.read
                          ? 'bg-gray-800 text-gray-400'
                          : 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                      }`}
                    >
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">{msg.name}</h3>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono text-blue-400">
                        <span>{msg.email}</span>
                        {sentAt && <span className="text-gray-500">· {sentAt} BST</span>}
                        {meta.country && meta.country !== 'Unknown' && (
                          <span className="text-gray-500">· {meta.country}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-mono border ${
                        msg.read
                          ? 'bg-gray-800 text-gray-400 border-gray-700'
                          : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                      }`}
                    >
                      {msg.read ? 'Read' : 'Unread'}
                    </span>
                    <button
                      type="button"
                      onClick={() => msg.id && handleToggleRead(msg.id, msg.read, msg.archived)}
                      className="p-2 rounded-xl bg-gray-800 text-gray-300 hover:text-white"
                      title={msg.read ? 'Mark as Unread' : 'Mark as Read'}
                    >
                      <CheckCircle className="w-4 h-4" />
                    </button>
                    {msg.id && (
                      <DeleteConfirmButton compact onConfirm={() => deleteMessage(msg.id!)} />
                    )}
                  </div>
                </div>

                {msg.subject && (
                  <p className="text-sm font-semibold text-[var(--accent-primary)]">
                    Subject: {msg.subject}
                  </p>
                )}

                <p className="text-sm font-light leading-relaxed bg-gray-950 p-4 rounded-2xl border border-gray-800 whitespace-pre-wrap">
                  {msg.message}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
