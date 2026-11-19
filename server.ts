/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const BASE_SYSTEM_INSTRUCTION = `You are Muhib Ibn Shams's EEE Assistant, an expert engineering AI embedded inside Muhib Ibn Shams's interactive 3D portfolio platform.
Always answer strictly and accurately using the Live Portfolio Data synchronized from PortfolioContext below.
Keep answers concise, technically accurate in Electrical & Electronic Engineering, and directly helpful to recruiters, professors, and collaborators.`;

interface SyncedContextRecord {
  version: string;
  summary: string;
  stats: Record<string, unknown>;
  syncedAt: string;
}

const syncedPortfolioContext: SyncedContextRecord = {
  version: 'initial',
  summary: '',
  stats: {},
  syncedAt: new Date().toISOString(),
};

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateChatReply(
  ai: GoogleGenAI,
  message: string,
  history: Array<{ role: string; parts: Array<{ text: string }> }>,
  systemInstruction: string
): Promise<string> {
  const candidateModels = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;
  let lastError: unknown = null;

  for (const model of candidateModels) {
    try {
      const chat = ai.chats.create({
        model,
        config: { systemInstruction },
        history,
      });
      const response = await chat.sendMessage({ message });
      return response.text || 'I could not formulate a response. Please try rephrasing your question.';
    } catch (err: any) {
      lastError = err;
      const msg = String(err?.message || '');
      const status = err?.status || err?.code;
      const shouldFallback =
        status === 404 ||
        status === 429 ||
        msg.includes('NOT_FOUND') ||
        msg.includes('RESOURCE_EXHAUSTED');
      if (!shouldFallback || model === candidateModels[candidateModels.length - 1]) {
        throw err;
      }
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      contextVersion: syncedPortfolioContext.version,
      lastSyncedAt: syncedPortfolioContext.syncedAt,
    });
  });

  // Synchronize live PortfolioContext snapshot from client to server AI agent
  app.get('/api/chat/sync', (_req, res) => {
    res.json({
      ok: true,
      version: syncedPortfolioContext.version,
      syncedAt: syncedPortfolioContext.syncedAt,
      stats: syncedPortfolioContext.stats,
      hasContext: Boolean(syncedPortfolioContext.summary),
    });
  });

  app.post('/api/chat/sync', (req, res) => {
    const { version, summary, stats } = req.body ?? {};
    if (typeof summary !== 'string' || !summary.trim()) {
      return res.status(400).json({ error: 'Portfolio summary string is required for synchronization.' });
    }

    syncedPortfolioContext.version = typeof version === 'string' && version.trim() ? version.trim() : `ctx-${Date.now()}`;
    syncedPortfolioContext.summary = summary.slice(0, 12000);
    syncedPortfolioContext.stats = stats && typeof stats === 'object' ? stats : {};
    syncedPortfolioContext.syncedAt = new Date().toISOString();

    return res.json({
      ok: true,
      version: syncedPortfolioContext.version,
      syncedAt: syncedPortfolioContext.syncedAt,
    });
  });

  app.post('/api/chat', async (req, res) => {
    try {
      const { message, history, portfolioSummary, contextVersion } = req.body ?? {};

      if (typeof message !== 'string' || !message.trim()) {
        return res.status(400).json({ error: 'Please provide a valid message.' });
      }

      // Keep server-side synced context up-to-date if inline summary is newer
      if (typeof portfolioSummary === 'string' && portfolioSummary.trim()) {
        syncedPortfolioContext.summary = portfolioSummary.slice(0, 12000);
        if (typeof contextVersion === 'string' && contextVersion.trim()) {
          syncedPortfolioContext.version = contextVersion.trim();
        }
        syncedPortfolioContext.syncedAt = new Date().toISOString();
      }

      const ai = createGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY is not configured in environment.',
          code: 'MISSING_API_KEY',
          contextVersion: syncedPortfolioContext.version,
        });
      }

      const sanitizedHistory = Array.isArray(history)
        ? history
            .filter(
              (item) =>
                item &&
                (item.role === 'user' || item.role === 'model') &&
                Array.isArray(item.parts) &&
                item.parts.some((p: any) => typeof p?.text === 'string' && p.text.trim())
            )
            .slice(-12)
        : [];

      const activeContext = syncedPortfolioContext.summary;
      const systemInstruction = activeContext
        ? `${BASE_SYSTEM_INSTRUCTION}\n\nLive Synchronized Portfolio Data (version ${syncedPortfolioContext.version}):\n${activeContext}`
        : BASE_SYSTEM_INSTRUCTION;

      const text = await generateChatReply(ai, message.trim(), sanitizedHistory, systemInstruction);
      return res.json({
        text,
        contextVersion: syncedPortfolioContext.version,
      });
    } catch (error: any) {
      console.error('Gemini Chat Error:', error);
      const rawMessage = String(error?.message || 'Failed to generate AI response.');

      if (
        rawMessage.includes('PERMISSION_DENIED') ||
        rawMessage.includes('ACCESS_TOKEN_SCOPE_INSUFFICIENT') ||
        rawMessage.includes('API_KEY_INVALID') ||
        error?.status === 403 ||
        error?.status === 400
      ) {
        return res.status(403).json({
          error: 'Gemini API key authentication failed.',
        });
      }

      if (rawMessage.includes('RESOURCE_EXHAUSTED') || error?.status === 429) {
        return res.status(429).json({
          error: 'Free-tier rate limit reached momentarily.',
        });
      }

      return res.status(500).json({ error: rawMessage });
    }
  });

  const distDir = path.resolve(process.cwd(), 'dist');
  if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
