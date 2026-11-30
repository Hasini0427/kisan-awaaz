import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UPSTREAM_MANDI_ENDPOINT = 'https://api.dharun.dev/v1/mandi';
const UPSTREAM_TIMEOUT_MS = 8000;
const GEMINI_TTS_MODEL = 'gemini-3.8-flash-lite-tts';
const GEMINI_TTS_FALLBACK_MODEL = 'gemini-3.8-flash-tts';
const GEMINI_TTS_CANDIDATE_MODELS = [GEMINI_TTS_MODEL, GEMINI_TTS_FALLBACK_MODEL] as const;
const GEMINI_TTS_TIMEOUT_MS = 45000;
const MAX_TTS_TEXT_LENGTH = 2500;
const MAX_SERVER_TTS_CACHE = 30;
const MIN_UPSTREAM_TTS_GAP_MS = 1200;
const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

let cachedGenAiKey = '';
let cachedGenAiClient: GoogleGenAI | null = null;
const serverTtsCache = new Map<string, { audioBase64: string; mimeType: string; model: string }>();
const inFlightTtsRequests = new Map<string, Promise<{ audioBase64: string; mimeType: string; model: string }>>();
const inFlightTtsSubscribers = new Map<string, number>();
let ttsQueueTail: Promise<void> = Promise.resolve();
let lastUpstreamTtsCallAtMs = 0;

interface ModelCooldownEntry {
  untilMs: number;
  quotaScope: 'minute' | 'day' | 'unknown';
  quotaMetrics: string[];
  upstreamHint: string | null;
  message: string;
}

const serverModelCooldowns = new Map<string, ModelCooldownEntry>();

function getCooldownKey(apiKey: string, model: string): string {
  return `${apiKey}::${model}`;
}

function getActiveCooldown(apiKey: string, model: string): ModelCooldownEntry | null {
  const key = getCooldownKey(apiKey, model);
  const entry = serverModelCooldowns.get(key);
  if (!entry) {
    return null;
  }
  if (Date.now() >= entry.untilMs) {
    serverModelCooldowns.delete(key);
    return null;
  }
  return entry;
}

function getAllModelsCooldown(apiKey: string): ModelCooldownEntry | null {
  let earliest: ModelCooldownEntry | null = null;
  for (const model of GEMINI_TTS_CANDIDATE_MODELS) {
    const active = getActiveCooldown(apiKey, model);
    if (!active) {
      return null;
    }
    if (!earliest || active.untilMs < earliest.untilMs) {
      earliest = active;
    }
  }
  return earliest;
}

function getGeminiApiKey(): string {
  const raw = (process.env.GEMINI_API_KEY || '').trim();
  if (!raw || raw === 'MY_GEMINI_API_KEY') {
    return '';
  }
  return raw;
}

function getGenAiClient(apiKey: string): GoogleGenAI {
  if (!cachedGenAiClient || cachedGenAiKey !== apiKey) {
    cachedGenAiKey = apiKey;
    cachedGenAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        apiVersion: 'v1beta',
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedGenAiClient;
}

function wrapPcmAsWav(pcmBytes: Buffer, sampleRate = 24000, channels = 1, bitsPerSample = 16): Buffer {
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + pcmBytes.length, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(pcmBytes.length, 40);
  return Buffer.concat([header, pcmBytes]);
}

function normalizeAudioPayload(rawBase64: string, reportedMimeType?: string): {
  audioBase64: string;
  mimeType: string;
} | null {
  const bytes = Buffer.from(rawBase64, 'base64');
  if (bytes.length === 0) {
    return null;
  }

  const normalizedMime = (reportedMimeType || '').toLowerCase().split(';')[0].trim();
  const hasRiffHeader =
    bytes.length >= 12 &&
    bytes.subarray(0, 4).toString('ascii') === 'RIFF' &&
    bytes.subarray(8, 12).toString('ascii') === 'WAVE';

  if (hasRiffHeader) {
    return { audioBase64: rawBase64, mimeType: 'audio/wav' };
  }

  if (
    normalizedMime === 'audio/l16' ||
    normalizedMime === 'audio/pcm' ||
    normalizedMime === 'audio/raw' ||
    !normalizedMime ||
    normalizedMime === 'audio/wav' ||
    normalizedMime === 'audio/x-wav'
  ) {
    const wavBytes = wrapPcmAsWav(bytes);
    return { audioBase64: wavBytes.toString('base64'), mimeType: 'audio/wav' };
  }

  return { audioBase64: rawBase64, mimeType: normalizedMime };
}

function getHeaderCaseInsensitive(headers: unknown, targetName: string): string {
  if (!headers || typeof headers !== 'object') {
    return '';
  }
  const lowerTarget = targetName.toLowerCase();
  const maybeHeaders = headers as { get?: (name: string) => string | null; forEach?: (cb: (v: string, k: string) => void) => void };
  if (typeof maybeHeaders.get === 'function') {
    const val = maybeHeaders.get(targetName) ?? maybeHeaders.get(lowerTarget);
    if (typeof val === 'string') {
      return val.trim();
    }
  }
  for (const [k, v] of Object.entries(headers as Record<string, unknown>)) {
    if (k.toLowerCase() === lowerTarget && typeof v === 'string') {
      return v.trim();
    }
  }
  return '';
}

function parseDurationToSeconds(rawValue: unknown): number | null {
  if (typeof rawValue === 'number' && Number.isFinite(rawValue) && rawValue > 0) {
    return Math.ceil(rawValue);
  }
  if (rawValue && typeof rawValue === 'object') {
    const obj = rawValue as { seconds?: unknown; nanos?: unknown };
    const secs = typeof obj.seconds === 'number' ? obj.seconds : Number(obj.seconds || 0);
    const nanos = typeof obj.nanos === 'number' ? obj.nanos : Number(obj.nanos || 0);
    const total = secs + nanos / 1e9;
    if (Number.isFinite(total) && total > 0) {
      return Math.ceil(total);
    }
  }
  if (typeof rawValue === 'string') {
    const trimmed = rawValue.trim();
    const secMatch = /^([\d.]+)\s*(ms|s|sec|seconds|m|min|minutes)?$/i.exec(trimmed);
    if (secMatch) {
      const amount = Number.parseFloat(secMatch[1]);
      const unit = (secMatch[2] || 's').toLowerCase();
      if (Number.isFinite(amount) && amount > 0) {
        if (unit === 'ms') {
          return Math.max(1, Math.ceil(amount / 1000));
        }
        if (unit.startsWith('m')) {
          return Math.ceil(amount * 60);
        }
        return Math.ceil(amount);
      }
    }
    const parsedDate = Date.parse(trimmed);
    if (!Number.isNaN(parsedDate)) {
      const diffSec = Math.ceil((parsedDate - Date.now()) / 1000);
      if (diffSec > 0) {
        return diffSec;
      }
    }
  }
  return null;
}

function parseJsonSafe(raw: unknown): unknown {
  if (typeof raw !== 'string') {
    return raw;
  }
  const trimmed = raw.trim();
  if (!trimmed || (!trimmed.startsWith('{') && !trimmed.startsWith('['))) {
    return raw;
  }
  try {
    return JSON.parse(trimmed);
  } catch {
    return raw;
  }
}

interface RateLimitInspection {
  retryAfterSeconds: number | null;
  retryAt: string | null;
  quotaScope: 'minute' | 'day' | 'unknown';
  quotaMetrics: string[];
  upstreamHint: string | null;
}

function inspectGeminiRateLimit(error: unknown): RateLimitInspection {
  const errObj =
    error && typeof error === 'object'
      ? (error as {
          headers?: unknown;
          rawResponse?: { headers?: unknown };
          body?: unknown;
          error?: unknown;
          details?: unknown;
          message?: unknown;
        })
      : null;

  let retryAfterSeconds: number | null = null;
  const quotaMetrics: string[] = [];
  const textFragments: string[] = [];

  const candidateHeaders = [errObj?.headers, errObj?.rawResponse?.headers];
  for (const h of candidateHeaders) {
    for (const hdrName of ['retry-after', 'x-ratelimit-reset-requests', 'x-ratelimit-reset']) {
      const rawHdr = getHeaderCaseInsensitive(h, hdrName);
      if (rawHdr) {
        const parsed = parseDurationToSeconds(rawHdr);
        if (parsed && (!retryAfterSeconds || parsed > retryAfterSeconds)) {
          retryAfterSeconds = parsed;
        }
      }
    }
  }

  const visited = new Set<unknown>();
  const walk = (node: unknown) => {
    const resolved = parseJsonSafe(node);
    if (!resolved || typeof resolved !== 'object') {
      if (typeof resolved === 'string' && resolved.trim()) {
        textFragments.push(resolved.trim());
      }
      return;
    }
    if (visited.has(resolved)) {
      return;
    }
    visited.add(resolved);

    if (Array.isArray(resolved)) {
      for (const item of resolved) {
        walk(item);
      }
      return;
    }

    const rec = resolved as Record<string, unknown>;
    if (typeof rec.message === 'string' && rec.message.trim()) {
      textFragments.push(rec.message.trim());
    }
    if (typeof rec.description === 'string' && rec.description.trim()) {
      textFragments.push(rec.description.trim());
    }
    if (typeof rec.quotaMetric === 'string' && rec.quotaMetric.trim()) {
      quotaMetrics.push(rec.quotaMetric.trim());
    }
    if (typeof rec.quotaId === 'string' && rec.quotaId.trim()) {
      quotaMetrics.push(rec.quotaId.trim());
    }
    if (typeof rec.quotaValue === 'string' || typeof rec.quotaValue === 'number') {
      quotaMetrics.push(`limit:${String(rec.quotaValue)}`);
    }
    if (rec.retryDelay !== undefined) {
      const parsedDelay = parseDurationToSeconds(rec.retryDelay);
      if (parsedDelay && (!retryAfterSeconds || parsedDelay > retryAfterSeconds)) {
        retryAfterSeconds = parsedDelay;
      }
    }

    for (const key of ['error', 'body', 'details', 'violations', 'metadata', 'cause']) {
      if (rec[key] !== undefined) {
        walk(rec[key]);
      }
    }
  };

  if (errObj) {
    walk(errObj.body);
    walk(errObj.error);
    walk(errObj.details);
    if (typeof errObj.message === 'string') {
      textFragments.push(errObj.message);
    }
  }

  const combinedText = `${textFragments.join(' ')} ${quotaMetrics.join(' ')}`;
  if (!retryAfterSeconds) {
    const retryMatch =
      /(?:please\s+)?retry\s+(?:in|after)\s+([\d.]+)\s*(ms|s|sec|seconds|m|min|minutes)?/i.exec(
        combinedText
      );
    if (retryMatch) {
      const parsed = parseDurationToSeconds(`${retryMatch[1]}${retryMatch[2] || 's'}`);
      if (parsed) {
        retryAfterSeconds = parsed;
      }
    }
  }

  let quotaScope: 'minute' | 'day' | 'unknown' = 'unknown';
  if (/per\s*day|perday|daily|rpd/i.test(combinedText)) {
    quotaScope = 'day';
  } else if (/per\s*minute|perminute|rpm|tpm|minute/i.test(combinedText)) {
    quotaScope = 'minute';
  }

  const uniqueMetrics = Array.from(new Set(quotaMetrics)).slice(0, 6);
  const retryAt =
    retryAfterSeconds && retryAfterSeconds > 0
      ? new Date(Date.now() + retryAfterSeconds * 1000).toISOString()
      : null;

  const safeHintRaw =
    textFragments.find((msg) => /quota|retry|limit|exceeded/i.test(msg) && !/api.?key/i.test(msg)) || null;
  const safeHint = safeHintRaw ? safeHintRaw.replace(/AIza[0-9A-Za-z_-]+/g, '[redacted]').slice(0, 260) : null;

  return {
    retryAfterSeconds,
    retryAt,
    quotaScope,
    quotaMetrics: uniqueMetrics,
    upstreamHint: safeHint,
  };
}

function buildRateLimitMessage(
  remainingSeconds: number | null,
  quotaScope: 'minute' | 'day' | 'unknown'
): string {
  let waitPhrase = '';
  if (remainingSeconds && remainingSeconds > 0) {
    if (remainingSeconds >= 3600) {
      const hrs = Math.round(remainingSeconds / 3600);
      waitPhrase = `about ${hrs} ${hrs === 1 ? 'hour' : 'hours'}`;
    } else if (remainingSeconds >= 90) {
      const mins = Math.ceil(remainingSeconds / 60);
      waitPhrase = `about ${mins} ${mins === 1 ? 'minute' : 'minutes'}`;
    } else {
      waitPhrase = `${remainingSeconds} ${remainingSeconds === 1 ? 'second' : 'seconds'}`;
    }
  }

  if (quotaScope === 'day' || (remainingSeconds && remainingSeconds >= 3600)) {
    return waitPhrase
      ? `Gemini TTS daily free-tier limit reached (HTTP 429). Please try again in ${waitPhrase}. Written Telugu results remain available.`
      : 'Gemini TTS daily free-tier limit reached (HTTP 429). Please try again later after the daily quota resets.';
  }
  if (waitPhrase) {
    return `Gemini TTS rate limit reached (HTTP 429). Please wait ${waitPhrase} and tap Repeat Audio (మళ్ళీ వినండి).`;
  }
  return 'Gemini TTS rate limit reached (HTTP 429). Please wait about 60 seconds and tap Repeat Audio (మళ్ళీ వినండి).';
}

function enqueueUpstreamTts<T>(fn: () => Promise<T>): Promise<T> {
  const run = ttsQueueTail.then(async () => {
    const elapsed = Date.now() - lastUpstreamTtsCallAtMs;
    if (lastUpstreamTtsCallAtMs > 0 && elapsed < MIN_UPSTREAM_TTS_GAP_MS) {
      await new Promise((resolve) => setTimeout(resolve, MIN_UPSTREAM_TTS_GAP_MS - elapsed));
    }
    try {
      return await fn();
    } finally {
      lastUpstreamTtsCallAtMs = Date.now();
    }
  });
  ttsQueueTail = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

function classifyGeminiError(error: unknown): {
  httpStatus: number;
  code: string;
  message: string;
  retryAfterSeconds?: number | null;
  retryAt?: string | null;
  quotaScope?: 'minute' | 'day' | 'unknown';
  quotaMetrics?: string[];
  upstreamHint?: string | null;
} {
  const errObj =
    error && typeof error === 'object'
      ? (error as { status?: number; statusCode?: number; code?: unknown; message?: unknown; name?: unknown; body?: unknown })
      : null;
  const status =
    typeof errObj?.status === 'number'
      ? errObj.status
      : typeof errObj?.statusCode === 'number'
        ? errObj.statusCode
        : 0;
  const rawMessage = typeof errObj?.message === 'string' ? errObj.message : '';
  const bodyStr = typeof errObj?.body === 'string' ? errObj.body : '';
  const upperMsg = `${rawMessage} ${bodyStr}`.toUpperCase();

  if (errObj?.name === 'TtsTimeoutError' || errObj?.name === 'AbortError' || upperMsg.includes('TIMED OUT')) {
    return {
      httpStatus: 504,
      code: 'TIMEOUT',
      message: 'Telugu audio generation timed out. Please try again.',
    };
  }

  if (
    status === 429 ||
    upperMsg.includes('RESOURCE_EXHAUSTED') ||
    upperMsg.includes('RATE LIMIT') ||
    upperMsg.includes('QUOTA')
  ) {
    const rateInfo = inspectGeminiRateLimit(error);
    console.warn('[/api/tts] 429 RATE_LIMITED', {
      quotaScope: rateInfo.quotaScope,
      retryAfterSeconds: rateInfo.retryAfterSeconds,
      quotaMetrics: rateInfo.quotaMetrics,
      upstreamHint: rateInfo.upstreamHint,
    });

    return {
      httpStatus: 429,
      code: 'RATE_LIMITED',
      message: buildRateLimitMessage(rateInfo.retryAfterSeconds, rateInfo.quotaScope),
      retryAfterSeconds: rateInfo.retryAfterSeconds,
      retryAt: rateInfo.retryAt,
      quotaScope: rateInfo.quotaScope,
      quotaMetrics: rateInfo.quotaMetrics,
      upstreamHint: rateInfo.upstreamHint,
    };
  }

  if (
    status === 401 ||
    status === 403 ||
    upperMsg.includes('API_KEY_INVALID') ||
    upperMsg.includes('API KEY NOT VALID') ||
    upperMsg.includes('PERMISSION_DENIED') ||
    upperMsg.includes('UNAUTHENTICATED')
  ) {
    return {
      httpStatus: 401,
      code: 'INVALID_API_KEY',
      message: 'Gemini API key is invalid or lacks permission for Telugu TTS.',
    };
  }

  if (
    status === 404 ||
    upperMsg.includes('NOT_FOUND') ||
    upperMsg.includes('NOT FOUND')
  ) {
    return {
      httpStatus: 404,
      code: 'MODEL_NOT_FOUND',
      message: `Gemini TTS model "${GEMINI_TTS_MODEL}" was not found or is unavailable on the v1beta endpoint.`,
    };
  }

  if (
    status === 400 ||
    upperMsg.includes('INVALID_ARGUMENT') ||
    upperMsg.includes('FAILED_PRECONDITION') ||
    upperMsg.includes('BAD REQUEST')
  ) {
    return {
      httpStatus: 400,
      code: 'INVALID_ARGUMENT',
      message: 'Gemini TTS rejected the audio request parameters (HTTP 400 INVALID_ARGUMENT).',
    };
  }

  if (
    upperMsg.includes('FETCH FAILED') ||
    upperMsg.includes('ENOTFOUND') ||
    upperMsg.includes('ECONNREFUSED') ||
    upperMsg.includes('NETWORK')
  ) {
    return {
      httpStatus: 502,
      code: 'NETWORK_ERROR',
      message: 'Unable to reach Gemini TTS due to a network issue. Written Telugu responses remain available.',
    };
  }

  return {
    httpStatus: 502,
    code: 'GEMINI_ERROR',
    message: 'Gemini TTS could not generate Telugu audio right now. Written Telugu responses remain available.',
  };
}

function sanitizeQueryParam(value: unknown, maxLength = 80): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().slice(0, maxLength);
}

function parseLimit(value: unknown): number {
  if (typeof value !== 'string' || !value.trim()) {
    return 100;
  }
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 1) {
    return 100;
  }
  return Math.min(parsed, 100);
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'kisan-awaaz' });
  });

  app.get('/api/tts/status', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      configured: Boolean(getGeminiApiKey()),
      model: GEMINI_TTS_MODEL,
    });
  });

  app.post('/api/tts', async (req: Request, res: Response) => {
    const body = req.body as { text?: unknown; language?: unknown } | undefined;
    const language = typeof body?.language === 'string' ? body.language.trim().toLowerCase() : 'te';
    if (language !== 'te') {
      res.status(400).json({
        code: 'UNSUPPORTED_LANGUAGE',
        error: 'Cloud TTS is only enabled for Telugu (te). Hindi uses browser speech synthesis.',
      });
      return;
    }

    const rawText = typeof body?.text === 'string' ? body.text.replace(/\s+/g, ' ').trim() : '';
    if (!rawText) {
      res.status(400).json({
        code: 'INVALID_TEXT',
        error: 'A non-empty Telugu text string is required.',
      });
      return;
    }
    if (rawText.length > MAX_TTS_TEXT_LENGTH) {
      res.status(400).json({
        code: 'TEXT_TOO_LONG',
        error: `Text exceeds maximum length of ${MAX_TTS_TEXT_LENGTH} characters.`,
      });
      return;
    }

    const apiKey = getGeminiApiKey();
    if (!apiKey) {
      res.status(503).json({
        code: 'MISSING_API_KEY',
        error: 'Telugu voice audio requires a Gemini API key (GEMINI_API_KEY) on the server.',
      });
      return;
    }

    const cacheKey = `te:${rawText}`;
    const cachedAudio = serverTtsCache.get(cacheKey);
    if (cachedAudio) {
      serverTtsCache.delete(cacheKey);
      serverTtsCache.set(cacheKey, cachedAudio);
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        audioBase64: cachedAudio.audioBase64,
        mimeType: cachedAudio.mimeType,
        model: cachedAudio.model,
        cached: true,
      });
      return;
    }

    const allCooledDown = getAllModelsCooldown(apiKey);
    if (allCooledDown) {
      const remainingSec = Math.max(1, Math.ceil((allCooledDown.untilMs - Date.now()) / 1000));
      res.setHeader('Retry-After', String(remainingSec));
      res.setHeader('Cache-Control', 'no-store');
      res.status(429).json({
        code: 'RATE_LIMITED',
        error: buildRateLimitMessage(remainingSec, allCooledDown.quotaScope),
        retryAfterSeconds: remainingSec,
        retryAt: new Date(allCooledDown.untilMs).toISOString(),
        quotaScope: allCooledDown.quotaScope,
        quotaMetrics: allCooledDown.quotaMetrics,
        ...(allCooledDown.upstreamHint ? { upstreamHint: allCooledDown.upstreamHint } : {}),
      });
      return;
    }

    let detached = false;
    inFlightTtsSubscribers.set(cacheKey, (inFlightTtsSubscribers.get(cacheKey) || 0) + 1);
    const releaseSubscriber = () => {
      if (detached) {
        return;
      }
      detached = true;
      const nextCount = (inFlightTtsSubscribers.get(cacheKey) || 1) - 1;
      if (nextCount <= 0) {
        inFlightTtsSubscribers.delete(cacheKey);
      } else {
        inFlightTtsSubscribers.set(cacheKey, nextCount);
      }
    };
    res.on('close', releaseSubscriber);

    try {
      let pendingGeneration = inFlightTtsRequests.get(cacheKey);
      if (!pendingGeneration) {
        pendingGeneration = enqueueUpstreamTts(async () => {
          const cachedInsideQueue = serverTtsCache.get(cacheKey);
          if (cachedInsideQueue) {
            return cachedInsideQueue;
          }

          const queueAllCooledDown = getAllModelsCooldown(apiKey);
          if (queueAllCooledDown) {
            const remainingSec = Math.max(1, Math.ceil((queueAllCooledDown.untilMs - Date.now()) / 1000));
            const cooldownErr = new Error(
              `Rate limit cooldown active; retry in ${remainingSec}s`
            ) as Error & { status?: number; cooldown?: ModelCooldownEntry };
            cooldownErr.status = 429;
            cooldownErr.cooldown = queueAllCooledDown;
            throw cooldownErr;
          }

          if ((inFlightTtsSubscribers.get(cacheKey) || 0) <= 0) {
            const abortErr = new Error('Client disconnected before TTS generation started.');
            abortErr.name = 'ClientDisconnectedError';
            throw abortErr;
          }

          const ai = getGenAiClient(apiKey);
          let primaryRateLimitError: unknown = null;

          for (const modelName of GEMINI_TTS_CANDIDATE_MODELS) {
            if (getActiveCooldown(apiKey, modelName)) {
              continue;
            }

            let timeoutId: ReturnType<typeof setTimeout> | undefined;
            try {
              const timeoutPromise = new Promise<never>((_, reject) => {
                timeoutId = setTimeout(() => {
                  const timeoutErr = new Error('Gemini TTS request timed out.');
                  timeoutErr.name = 'TtsTimeoutError';
                  reject(timeoutErr);
                }, GEMINI_TTS_TIMEOUT_MS);
              });

              const interaction = await Promise.race([
                ai.interactions.create(
                  {
                    model: modelName,
                    input: [
                      {
                        type: 'user_input',
                        content: [
                          {
                            type: 'text',
                            text: rawText,
                            annotations: [
                              {
                                type: 'speech_metadata',
                                style:
                                  'Clear, warm, polite agricultural voice assistant speaking natural Telugu for Indian farmers',
                              },
                            ],
                          },
                        ],
                      },
                    ],
                    response_format: { type: 'audio' },
                    generation_config: {
                      speech_config: [
                        {
                          voice: 'Kore',
                        },
                      ],
                    },
                  },
                  {
                    timeout_ms: 42000,
                    retries: { strategy: 'none' },
                  }
                ),
                timeoutPromise,
              ]);

              const outputAudio = interaction.output_audio;
              const rawAudioBase64 = outputAudio?.data?.trim();
              if (!rawAudioBase64) {
                const emptyErr = new Error('Gemini TTS returned an empty audio response.');
                emptyErr.name = 'EmptyAudioError';
                throw emptyErr;
              }

              const normalized = normalizeAudioPayload(rawAudioBase64, outputAudio?.mime_type);
              if (!normalized) {
                const emptyErr = new Error('Gemini TTS returned invalid audio bytes.');
                emptyErr.name = 'EmptyAudioError';
                throw emptyErr;
              }

              serverModelCooldowns.delete(getCooldownKey(apiKey, modelName));
              const entry = {
                audioBase64: normalized.audioBase64,
                mimeType: normalized.mimeType,
                model: modelName,
              };

              if (serverTtsCache.size >= MAX_SERVER_TTS_CACHE) {
                const oldestKey = serverTtsCache.keys().next().value;
                if (oldestKey !== undefined) {
                  serverTtsCache.delete(oldestKey);
                }
              }
              serverTtsCache.set(cacheKey, entry);
              return entry;
            } catch (modelErr: unknown) {
              const classified = classifyGeminiError(modelErr);
              if (classified.httpStatus === 429) {
                const retrySec =
                  classified.retryAfterSeconds && classified.retryAfterSeconds > 0
                    ? classified.retryAfterSeconds
                    : 60;
                serverModelCooldowns.set(getCooldownKey(apiKey, modelName), {
                  untilMs: Date.now() + retrySec * 1000,
                  quotaScope: classified.quotaScope || 'unknown',
                  quotaMetrics: classified.quotaMetrics || [],
                  upstreamHint: classified.upstreamHint || null,
                  message: classified.message,
                });
                primaryRateLimitError = modelErr;
                continue;
              }
              // If primary model hit 429 and fallback model fails for non-429 reason, surface the 429
              if (primaryRateLimitError) {
                throw primaryRateLimitError;
              }
              throw modelErr;
            } finally {
              if (timeoutId !== undefined) {
                clearTimeout(timeoutId);
              }
            }
          }

          if (primaryRateLimitError) {
            throw primaryRateLimitError;
          }
          const finalCooldown = getAllModelsCooldown(apiKey);
          if (finalCooldown) {
            const remainingSec = Math.max(1, Math.ceil((finalCooldown.untilMs - Date.now()) / 1000));
            const cooldownErr = new Error(
              `Rate limit cooldown active; retry in ${remainingSec}s`
            ) as Error & { status?: number; cooldown?: ModelCooldownEntry };
            cooldownErr.status = 429;
            cooldownErr.cooldown = finalCooldown;
            throw cooldownErr;
          }
          throw new Error('No Gemini TTS model succeeded.');
        });

        inFlightTtsRequests.set(cacheKey, pendingGeneration);
        const cleanupInFlight = () => {
          if (inFlightTtsRequests.get(cacheKey) === pendingGeneration) {
            inFlightTtsRequests.delete(cacheKey);
          }
        };
        pendingGeneration.then(cleanupInFlight, cleanupInFlight);
      }

      const generated = await pendingGeneration;
      if (res.writableEnded) {
        return;
      }
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        audioBase64: generated.audioBase64,
        mimeType: generated.mimeType,
        model: generated.model,
      });
    } catch (error: unknown) {
      if (res.writableEnded) {
        return;
      }
      if (error instanceof Error && error.name === 'ClientDisconnectedError') {
        res.status(499).end();
        return;
      }
      if (error instanceof Error && error.name === 'EmptyAudioError') {
        res.status(502).json({
          code: 'EMPTY_AUDIO',
          error: error.message,
        });
        return;
      }

      const maybeCooldown =
        error && typeof error === 'object' && 'cooldown' in error
          ? (error as { cooldown?: ModelCooldownEntry }).cooldown
          : null;
      if (maybeCooldown && Date.now() < maybeCooldown.untilMs) {
        const remainingSec = Math.max(1, Math.ceil((maybeCooldown.untilMs - Date.now()) / 1000));
        res.setHeader('Retry-After', String(remainingSec));
        res.status(429).json({
          code: 'RATE_LIMITED',
          error: buildRateLimitMessage(remainingSec, maybeCooldown.quotaScope),
          retryAfterSeconds: remainingSec,
          retryAt: new Date(maybeCooldown.untilMs).toISOString(),
          quotaScope: maybeCooldown.quotaScope,
          quotaMetrics: maybeCooldown.quotaMetrics,
          ...(maybeCooldown.upstreamHint ? { upstreamHint: maybeCooldown.upstreamHint } : {}),
        });
        return;
      }

      const classified = classifyGeminiError(error);
      console.error(`[/api/tts] ${classified.httpStatus} ${classified.code}`);
      if (classified.httpStatus === 429 && classified.retryAfterSeconds && classified.retryAfterSeconds > 0) {
        res.setHeader('Retry-After', String(classified.retryAfterSeconds));
      }
      res.status(classified.httpStatus).json({
        code: classified.code,
        error: classified.message,
        ...(classified.retryAfterSeconds !== undefined ? { retryAfterSeconds: classified.retryAfterSeconds } : {}),
        ...(classified.retryAt ? { retryAt: classified.retryAt } : {}),
        ...(classified.quotaScope ? { quotaScope: classified.quotaScope } : {}),
        ...(classified.quotaMetrics && classified.quotaMetrics.length > 0 ? { quotaMetrics: classified.quotaMetrics } : {}),
        ...(classified.upstreamHint ? { upstreamHint: classified.upstreamHint } : {}),
      });
    } finally {
      releaseSubscriber();
    }
  });

  app.get('/api/mandi-prices', async (req: Request, res: Response) => {
    const commodity = sanitizeQueryParam(req.query.commodity, 80);
    if (!commodity) {
      res.status(400).json({
        error: 'A valid commodity name is required.',
      });
      return;
    }

    const state = sanitizeQueryParam(req.query.state, 60) || 'Telangana';
    const district = sanitizeQueryParam(req.query.district, 60);
    const market = sanitizeQueryParam(req.query.market, 80);
    const limit = parseLimit(req.query.limit);

    const upstreamUrl = new URL(UPSTREAM_MANDI_ENDPOINT);
    upstreamUrl.searchParams.set('commodity', commodity);
    upstreamUrl.searchParams.set('state', state);
    upstreamUrl.searchParams.set('limit', String(limit));
    if (district) {
      upstreamUrl.searchParams.set('district', district);
    }
    if (market) {
      upstreamUrl.searchParams.set('market', market);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

    try {
      const upstreamRes = await fetch(upstreamUrl.toString(), {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'User-Agent': 'KisanAwaaz/1.0',
        },
        signal: controller.signal,
      });

      if (!upstreamRes.ok) {
        res.status(502).json({
          error: 'Could not retrieve mandi prices from the market data service right now. Please try again.',
        });
        return;
      }

      const contentType = upstreamRes.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        res.status(502).json({
          error: 'Received an unexpected response format from the market data service.',
        });
        return;
      }

      const payload: unknown = await upstreamRes.json();
      if (
        !payload ||
        typeof payload !== 'object' ||
        !Array.isArray((payload as { data?: unknown }).data)
      ) {
        res.status(502).json({
          error: 'Market data service returned an invalid data structure.',
        });
        return;
      }

      res.setHeader('Cache-Control', 'no-store');
      res.json(payload);
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') {
        res.status(504).json({
          error: 'The market data service took too long to respond. Please try again.',
        });
        return;
      }

      res.status(502).json({
        error: 'Unable to reach the mandi price service. Please check your connection and try again.',
      });
    } finally {
      clearTimeout(timeoutId);
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get(/^(?!\/api(?:\/|$)).*/, (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kisan Awaaz server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err: unknown) => {
  console.error('Failed to start server:', err instanceof Error ? err.message : 'Unknown error');
  process.exit(1);
});
