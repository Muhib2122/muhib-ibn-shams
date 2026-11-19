/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, User, Sparkles, Loader2, RefreshCw } from 'lucide-react';
import { answerFromPortfolio } from '../../utils/portfolioChatEngine';
import { useChatbotContextSync } from '../../services/chatbotSyncService';

interface Message {
  role: 'user' | 'model';
  text: string;
}

const QUICK_PROMPTS = [
  'Who is Muhib?',
  'Projects',
  'Skills & Tools',
  'Research & CGPA',
  'Contact & CV',
];

export default function GeminiChatbot() {
  const {
    snapshot,
    summary,
    contextVersion,
    isSyncing,
    stats,
    forceSync,
  } = useChatbotContextSync();

  const [isOpen, setIsOpen] = useState(false);
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => [
    {
      role: 'model',
      text: `Hello! I am ${stats.profileName}'s AI EEE Assistant, synchronized live with his portfolio (${stats.publishedProjects} projects, ${stats.publishedSkills} skills). Ask me anything about his work, CGPA, research, or contact details!`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Keep initial welcome greeting aligned with latest profile/project counts before first user message
  useEffect(() => {
    if (!hasUserInteracted) {
      setMessages([
        {
          role: 'model',
          text: `Hello! I am ${stats.profileName}'s AI EEE Assistant, synchronized live with his portfolio (${stats.publishedProjects} projects, ${stats.publishedSkills} skills). Ask me anything about his work, CGPA, research, or contact details!`,
        },
      ]);
    }
  }, [hasUserInteracted, stats.profileName, stats.publishedProjects, stats.publishedSkills]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const sendQuery = async (userMsg: string) => {
    if (!userMsg.trim() || loading) return;

    const cleanMsg = userMsg.trim();
    setHasUserInteracted(true);
    const newMessages: Message[] = [...messages, { role: 'user', text: cleanMsg }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const history = messages.slice(1).map((m) => ({
        role: m.role,
        parts: [{ text: m.text }],
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: cleanMsg,
          history,
          portfolioSummary: summary,
          contextVersion,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        if (res.ok && data?.text) {
          setMessages([...newMessages, { role: 'model', text: data.text }]);
          return;
        }
      }

      // Live synchronized portfolio Q&A fallback when external AI key is unavailable
      const fallbackReply = answerFromPortfolio(cleanMsg, snapshot);
      setMessages([...newMessages, { role: 'model', text: fallbackReply }]);
    } catch {
      const fallbackReply = answerFromPortfolio(cleanMsg, snapshot);
      setMessages([...newMessages, { role: 'model', text: fallbackReply }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const text = input;
    setInput('');
    await sendQuery(text);
  };

  return (
    <div className="fixed bottom-16 sm:bottom-6 right-4 sm:right-6 z-50">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center space-x-2 px-4 sm:px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 text-white text-sm font-semibold shadow-2xl hover:from-blue-500 hover:to-cyan-500 transition-colors"
        >
          <Sparkles className="w-4 h-4" />
          <span>Ask AI</span>
        </button>
      ) : (
        <div className="w-[340px] sm:w-[400px] h-[520px] rounded-3xl bg-gray-900/98 border border-gray-800 shadow-2xl flex flex-col overflow-hidden">
          <div className="p-4 bg-gray-950 border-b border-gray-800 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-blue-600/25 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">
                  {stats.profileName.split(' ')[0] || 'Muhib'}'s EEE AI Assistant
                </h3>
                <button
                  type="button"
                  onClick={() => void forceSync()}
                  className="text-[10px] font-mono text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
                  title="Synchronize latest PortfolioContext now"
                >
                  <RefreshCw className={`w-2.5 h-2.5 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span>
                    {isSyncing
                      ? 'Syncing PortfolioContext...'
                      : `Synced • ${stats.publishedProjects} Projects • ${stats.publishedSkills} Skills`}
                  </span>
                </button>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              aria-label="Close AI Assistant"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex items-start space-x-3 ${
                  m.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    m.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-800 text-cyan-400 border border-gray-700'
                  }`}
                >
                  {m.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div
                  className={`max-w-[78%] p-3.5 rounded-2xl leading-relaxed whitespace-pre-line break-words ${
                    m.role === 'user'
                      ? 'bg-blue-600 text-white rounded-tr-none'
                      : 'bg-gray-800 text-gray-200 border border-gray-700 rounded-tl-none font-light'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center space-x-3 text-gray-400">
                <div className="w-8 h-8 rounded-xl bg-gray-800 flex items-center justify-center text-cyan-400 border border-gray-700">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="p-3.5 rounded-2xl bg-gray-800 border border-gray-700 flex items-center space-x-2">
                  <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                  <span className="text-xs font-mono">Reading live portfolio...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompt Suggestions */}
          <div className="px-3 py-2 bg-gray-950/90 border-t border-gray-800/80 flex items-center gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={loading}
                onClick={() => sendQuery(chip)}
                className="flex-shrink-0 px-2.5 py-1 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-blue-500/40 text-[11px] font-mono text-gray-300 hover:text-white transition-colors disabled:opacity-50"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-3 bg-gray-950 border-t border-gray-800 flex items-center space-x-2"
          >
            <input
              type="text"
              placeholder="Ask about Muhib's projects, skills, CV..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-xl bg-gray-900 border border-gray-800 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50 transition-colors shadow-lg"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
