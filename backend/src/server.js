// g2-agent-bridge — HTTP bridge between an Even Realities G2 app and an LLM.

import express from 'express';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { route, COMMAND_NAMES } from './router.js';
import { transcribePcm } from './stt.js';

const __dir = dirname(fileURLToPath(import.meta.url));

export function loadDotEnv(env = process.env) {
  try {
    const envText = readFileSync(join(__dir, '..', '.env'), 'utf8');
    for (const line of envText.split('\n')) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (match && !env[match[1]]) env[match[1]] = match[2].replace(/^["']|["']$/g, '');
    }
  } catch {
    // .env is optional; production should inject environment variables.
  }
  return env;
}

function createRateLimiter({ limit, windowMs }) {
  const hits = new Map();
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [ip, timestamps] of hits) {
      const live = timestamps.filter((timestamp) => now - timestamp < windowMs);
      if (live.length) hits.set(ip, live);
      else hits.delete(ip);
    }
  }, windowMs);
  cleanup.unref();

  return (ip) => {
    const now = Date.now();
    const timestamps = (hits.get(ip) || []).filter((timestamp) => now - timestamp < windowMs);
    if (timestamps.length >= limit) {
      hits.set(ip, timestamps);
      return true;
    }
    timestamps.push(now);
    hits.set(ip, timestamps);
    return false;
  };
}

export function createApp({ env = process.env, routeFn = route, fetchFn = fetch } = {}) {
  const app = express();
  const maxPromptChars = Number(env.MAX_PROMPT_CHARS || 200);
  const rateLimit = Number(env.RATE_LIMIT_PER_MIN || 20);
  const rateLimited = createRateLimiter({ limit: rateLimit, windowMs: 60_000 });

  // One trusted reverse-proxy hop by default. Set TRUST_PROXY_HOPS=0 for direct access.
  app.set('trust proxy', Number(env.TRUST_PROXY_HOPS ?? 1));

  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', env.CORS_ORIGIN || '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'content-type');
    res.setHeader('Access-Control-Max-Age', '600');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  app.use(express.json({ limit: '256kb' }));
  app.use('/stt', express.raw({ type: '*/*', limit: '8mb' }));

  app.get('/health', (_req, res) => {
    res.json({ ok: true, provider: env.LLM_PROVIDER || 'gemini', commands: COMMAND_NAMES });
  });

  app.post('/ask', async (req, res) => {
    if (rateLimited(req.ip || 'unknown')) {
      return res.status(429).json({ error: 'rate_limited', reply: 'Demo busy, try again in a minute.' });
    }

    if (typeof req.body?.text !== 'string' || !req.body.text.trim()) {
      return res.status(400).json({ error: 'missing_text' });
    }
    const text = req.body.text.trim().slice(0, maxPromptChars);

    try {
      const startedAt = Date.now();
      const out = await routeFn(text);
      // Do not log prompts or replies: they may contain private speech.
      console.log(`[ask] ${req.ip} command=${out.command} chars=${text.length} duration_ms=${Date.now() - startedAt}`);
      return res.json(out);
    } catch (error) {
      const message = error?.message || '';
      console.error('[ask] error:', message);
      if (/\b(429|quota|RESOURCE_EXHAUSTED|rate)\b/i.test(message)) {
        return res.status(503).json({ error: 'quota', reply: 'Demo busy, try later.' });
      }
      return res.status(500).json({ error: 'agent_error', reply: 'Assistant unavailable.' });
    }
  });

  app.post('/stt', async (req, res) => {
    const whisperUrl = env.WHISPER_URL;
    if (!whisperUrl) return res.status(501).json({ error: 'WHISPER_URL_not_configured' });
    if (!req.body?.length) return res.status(400).json({ error: 'empty_audio' });
    try {
      const text = await transcribePcm(req.body, {
        url: whisperUrl,
        mode: env.WHISPER_MODE || 'raw',
        model: env.WHISPER_MODEL || 'whisper-1',
        language: env.WHISPER_LANGUAGE,
        apiKey: env.WHISPER_API_KEY,
        sampleRate: Number(env.WHISPER_SAMPLE_RATE || 16_000),
        fetchFn,
      });
      return res.json({ text });
    } catch (error) {
      console.error('[stt] error:', error?.message || error);
      return res.status(502).json({ error: 'whisper_error' });
    }
  });

  return app;
}

export function startServer(env = loadDotEnv()) {
  const port = Number(env.PORT || 3050);
  return createApp({ env }).listen(port, '0.0.0.0', () => {
    console.log(`g2-agent-bridge on :${port} provider=${env.LLM_PROVIDER || 'gemini'} commands=${COMMAND_NAMES.join(',')}`);
  });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) startServer();
