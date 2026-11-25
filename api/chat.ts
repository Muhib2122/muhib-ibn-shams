/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from '@google/genai';

interface VercelReq {
  method?: string;
  body?: Record<string, unknown> | string;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

const BASE_SYSTEM_INSTRUCTION = `You are Muhib Ibn Shams's EEE Assistant, an expert engineering AI embedded inside Muhib Ibn Shams's interactive 3D portfolio platform.
Always answer strictly and accurately using the Live Portfolio Data synchronized from PortfolioContext below.
Keep answers concise, technically accurate in Electrical & Electronic Engineering, and directly helpful to recruiters, professors, and collaborators.`;

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({ apiKey });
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
      return (
        response.text ||
        'I could not formulate a response. Please try rephrasing your question.'
      );
    } catch (err: unknown) {
      lastError = err;
      const errObj = err as { message?: string; status?: number; code?: number };
      const msg = String(errObj?.message || '');
      const status = errObj?.status || errObj?.code;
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

export default async function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body =
      typeof req.body === 'string'
        ? (JSON.parse(req.body || '{}') as Record<string, unknown>)
        : req.body ?? {};

    const { message, history, portfolioSummary, contextVersion } = body;

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Please provide a valid message.' });
    }

    const versionStr =
      typeof contextVersion === 'string' && contextVersion.trim()
        ? contextVersion.trim()
        : 'live';

    const ai = createGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in Vercel environment.',
        code: 'MISSING_API_KEY',
        contextVersion: versionStr,
      });
    }

    const sanitizedHistory = Array.isArray(history)
      ? history
          .filter(
            (item: unknown): item is { role: string; parts: Array<{ text: string }> } => {
              if (!item || typeof item !== 'object') return false;
              const rec = item as { role?: unknown; parts?: unknown };
              return (
                (rec.role === 'user' || rec.role === 'model') &&
                Array.isArray(rec.parts) &&
                rec.parts.some(
                  (p: unknown) =>
                    typeof (p as { text?: unknown })?.text === 'string' &&
                    String((p as { text?: string }).text).trim().length > 0
                )
              );
            }
          )
          .slice(-12)
      : [];

    const activeContext =
      typeof portfolioSummary === 'string' && portfolioSummary.trim()
        ? portfolioSummary.slice(0, 12000)
        : '';

    const systemInstruction = activeContext
      ? `${BASE_SYSTEM_INSTRUCTION}\n\nLive Synchronized Portfolio Data (version ${versionStr}):\n${activeContext}`
      : BASE_SYSTEM_INSTRUCTION;

    const text = await generateChatReply(
      ai,
      message.trim(),
      sanitizedHistory,
      systemInstruction
    );

    return res.status(200).json({
      text,
      contextVersion: versionStr,
    });
  } catch (error: unknown) {
    const errObj = error as { message?: string; status?: number };
    const rawMessage = String(errObj?.message || 'Failed to generate AI response.');

    if (
      rawMessage.includes('PERMISSION_DENIED') ||
      rawMessage.includes('ACCESS_TOKEN_SCOPE_INSUFFICIENT') ||
      rawMessage.includes('API_KEY_INVALID') ||
      errObj?.status === 403 ||
      errObj?.status === 400
    ) {
      return res.status(403).json({
        error: 'Gemini API key authentication failed.',
      });
    }

    if (rawMessage.includes('RESOURCE_EXHAUSTED') || errObj?.status === 429) {
      return res.status(429).json({
        error: 'Free-tier rate limit reached momentarily.',
      });
    }

    return res.status(500).json({ error: rawMessage });
  }
}
