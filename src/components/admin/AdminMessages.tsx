/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { Mail, CheckCircle } from 'lucide-react';
import { DeleteConfirmButton } from './AdminFeedback';

export default function AdminMessages() {
  const { messages, updateMessageStatus, deleteMessage } = usePortfolio();

  const handleToggleRead = async (id: string, currentRead: boolean, archived: boolean) => {
    await updateMessageStatus(id, !currentRead, archived);
  };

  return (
    <div className="space-y-8">
      <div>
        <span className="text-blue-400 font-mono text-xs uppercase tracking-wider">CMS Management</span>
        <h1 className="text-3xl font-extrabold text-white mt-1">Contact Messages</h1>
      </div>

      <div className="space-y-4">
        {messages.length === 0 ? (
          <div className="p-12 text-center rounded-3xl bg-gray-900 border border-gray-800 text-gray-400 space-y-2">
            <p className="font-semibold text-white">No contact messages stored in Firestore yet.</p>
            <p className="text-xs max-w-lg mx-auto leading-relaxed">
              Visitor messages are delivered straight to <span className="font-mono text-[var(--accent-primary)]">aiub58muhib@gmail.com</span> via Resend and saved here once your Firestore <code className="font-mono">(default)</code> database is created in <a href="https://console.firebase.google.com/project/gen-lang-client-0957335843/firestore" target="_blank" rel="noopener noreferrer" className="underline text-[var(--accent-secondary)]">Firebase Console</a>.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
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
                    <span className="text-xs font-mono text-blue-400">{msg.email}</span>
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
                  {msg.id && <DeleteConfirmButton compact onConfirm={() => deleteMessage(msg.id!)} />}
                </div>
              </div>

              {msg.subject && (
                <p className="text-sm font-semibold text-[var(--accent-primary)]">Subject: {msg.subject}</p>
              )}

              <p className="text-sm font-light leading-relaxed bg-gray-950 p-4 rounded-2xl border border-gray-800">
                {msg.message}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
