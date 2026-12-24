/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Send, Bot, User, Sparkles, Loader2, RefreshCw, ArrowUpRight, Zap } from 'lucide-react';
import {
  answerFromPortfolioRich,
  type ChatContextMemory,
} from '../../utils/portfolioChatEngine';
import { useChatbotContextSync } from '../../services/chatbotSyncService';

interface Message {
  role: 'user' | 'model';
  text: string;
  suggestedRoute?: string;
  suggestedLabel?: string;
}

const QUICK_PROMPTS = [
  'Who is Muhib?',
  'Projects',
  'Skills & Tools',
  'Research & CGPA',
  'Live CV / PDF',
  'Contact',
];

export default function GeminiChatbot() {
  const {
    snapshot,
    summary,
    contextVersion,
    lastSyncedAt,
    isSyncing,
    stats,
    forceSync,
  } = useChatbotContextSync();

  const [isOpen, setIsOpen] = useState(false);
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  const [geminiEnabled, setGeminiEnabled] = useState<boolean>(false);
  const [memory, setMemory] = useState<ChatContextMemory>({});
  const [messages, setMessages] = useState<Message[]>(() => [
    {
      role: 'model',
      text: `Hello! I am ${stats.profileName}'s live-synced EEE Assistant (${stats.publishedProjects} projects, ${stats.publishedSkills} skills, ${stats.publishedResearch} papers).\nAsk in English or Banglish — instant answers with zero API wait!`,
      suggestedRoute: '/cv',
      suggestedLabel: 'Open Live CV',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Detect once whether optional external Gemini API is configured so zero-API mode answers instantaneously
  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && typeof data?.geminiConfigured === 'boolean') {
          setGeminiEnabled(data.geminiConfigured);
        }
      })
      .catch(() => {
        if (active) setGeminiEnabled(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Keep welcome greeting synced live with latest Firestore CMS counts
  useEffect(() => {
    if (!hasUserInteracted) {
      setMessages([
        {
          role: 'model',
          text: `Hello! I am ${stats.profileName}'s live-synced EEE Assistant (${stats.publishedProjects} projects, ${stats.publishedSkills} skills, ${stats.publishedResearch} papers).\nAsk in English or Banglish — instant answers synced with every Admin CMS update!`,
          suggestedRoute: '/cv',
          suggestedLabel: 'Open Live CV',
        },
      ]);
    }
  }, [
    hasUserInteracted,
    stats.profileName,
    stats.publishedProjects,
    stats.publishedSkills,
    stats.publishedResearch,
  ]);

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
      // If optional Gemini API is configured on Vercel, try it first; otherwise run instant enhanced local engine
      if (geminiEnabled) {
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
      }

      // Zero-API enhanced live portfolio AI reply (instant, multi-intent, Banglish-aware, follow-up memory)
      const rich = answerFromPortfolioRich(cleanMsg, snapshot, memory);
      if (rich.matchedProjectSlug || rich.matchedTopic) {
        setMemory((prev) => ({
          lastProjectSlug: rich.matchedProjectSlug || prev.lastProjectSlug,
          lastTopic: rich.matchedTopic || prev.lastTopic,
        }));
      }
      setMessages([
        ...newMessages,
        {
          role: 'model',
          text: rich.text,
          suggestedRoute: rich.suggestedRoute,
          suggestedLabel: rich.suggestedLabel,
        },
      ]);
    } catch {
      const rich = answerFromPortfolioRich(cleanMsg, snapshot, memory);
      setMessages([
        ...newMessages,
        {
          role: 'model',
          text: rich.text,
          suggestedRoute: rich.suggestedRoute,
          suggestedLabel: rich.suggestedLabel,
        },
      ]);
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
          className="flex items-center space-x-2 px-4 sm:px-5 py-3 rounded-2xl peaceful-btn-primary text-sm font-semibold keep-white"
        >
          <Sparkles className="w-4 h-4" />
          <span>Ask Muhib</span>
        </button>
      ) : (
        <div
          className="w-[340px] sm:w-[410px] h-[540px] rounded-3xl bg-[#241e1b] border border-[#443831] shadow-2xl flex flex-col overflow-hidden keep-white"
          style={{
            boxShadow: '0 28px 60px -18px rgba(43, 36, 31, 0.45)',
          }}
        >
          <div className="p-4 bg-[#1a1613] border-b border-[#3a302a] flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-[#d17b56]/20 border border-[#d17b56]/40 flex items-center justify-center text-[#e6a07f]">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-[#faf2e8] text-sm flex items-center gap-1.5" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
                  <span>{stats.profileName.split(' ')[0] || 'Muhib'}&rsquo;s Assistant</span>
                  <span className="inline-flex items-center gap-0.5 text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                    <Zap className="w-2.5 h-2.5" />
                    {geminiEnabled ? 'Gemini' : 'Live'}
                  </span>
                </h3>
                <button
                  type="button"
                  onClick={() => void forceSync()}
                  className="text-[10px] font-mono text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
                  title={`Digest: ${contextVersion} • Synced ${new Date(lastSyncedAt).toLocaleTimeString()}`}
                >
                  <RefreshCw className={`w-2.5 h-2.5 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span>
                    {isSyncing
                      ? 'Syncing...'
                      : `${contextVersion} • ${stats.publishedProjects}P • ${stats.publishedSkills}S • ${stats.publishedResearch}R`}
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
                <div className="max-w-[78%] space-y-1.5">
                  <div
                    className={`p-3.5 rounded-2xl leading-relaxed whitespace-pre-line break-words ${
                      m.role === 'user'
                        ? 'bg-blue-600 text-white rounded-tr-none'
                        : 'bg-gray-800 text-gray-100 border border-gray-700 rounded-tl-none font-light'
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.role === 'model' && m.suggestedRoute && m.suggestedLabel && (
                    <Link
                      to={m.suggestedRoute}
                      onClick={() => setIsOpen(false)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/35 text-[11px] font-mono text-blue-300 transition-colors"
                    >
                      <span>{m.suggestedLabel}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </Link>
                  )}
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
          <div className="px-3 py-2 bg-gray-950 border-t border-gray-800/80 flex items-center gap-1.5 overflow-x-auto">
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
              placeholder="Ask in English or Banglish..."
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
