import express from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  buildAndroidAssetLinks,
  buildCoachSystemInstruction,
  buildGenerationPrompt,
  buildRaterPrompt,
  parseRatingResponse,
  parseRepliesResponse,
  validateGenerateInput,
  validateRateInput,
} from '../utils/plugLogic.ts';
import type { GenerateRequestPayload, RateRequestPayload } from '../utils/plugLogic.ts';
import { normalizeLanguage } from '../utils/i18n.ts';

const FAST_DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const RATER_PRIMARY_MODEL = 'gemini-4-hydrogen';

let cachedClient: { apiKey: string; ai: GoogleGenAI } | null = null;

function getDefaultModel(): string {
  return process.env.GEMINI_MODEL?.trim() || FAST_DEFAULT_MODEL;
}

function getRaterModel(): string {
  return (
    process.env.GEMINI_RATER_MODEL?.trim() ||
    process.env.GEMINI_MODEL?.trim() ||
    RATER_PRIMARY_MODEL
  );
}

export function buildModelFallbackChain(
  primaryModel: string,
  hasExplicitOverride: boolean,
): string[] {
  if (hasExplicitOverride) {
    return [primaryModel, primaryModel];
  }
  if (primaryModel === RATER_PRIMARY_MODEL) {
    return [RATER_PRIMARY_MODEL, FAST_DEFAULT_MODEL];
  }
  if (primaryModel === FAST_DEFAULT_MODEL) {
    return [FAST_DEFAULT_MODEL, RATER_PRIMARY_MODEL];
  }
  return [primaryModel, FAST_DEFAULT_MODEL];
}

function getThinkingConfig(
  model: string,
  preferDeeperFallback = false,
): { thinkingLevel: ThinkingLevel } | undefined {
  if (model.includes('flash-lite')) {
    return {
      thinkingLevel: preferDeeperFallback ? ThinkingLevel.LOW : ThinkingLevel.MINIMAL,
    };
  }
  if (model.startsWith('gemini-3') || model.startsWith('gemini-4')) {
    return { thinkingLevel: ThinkingLevel.LOW };
  }
  return undefined;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  if (cachedClient && cachedClient.apiKey === apiKey) {
    return cachedClient.ai;
  }
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  cachedClient = { apiKey, ai };
  return ai;
}

function extractReadableErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : 'Unexpected server error.';
  try {
    const parsed = JSON.parse(raw) as { error?: { message?: string } };
    if (parsed?.error?.message) {
      return parsed.error.message;
    }
  } catch {
    // Not JSON, fall back to raw message
  }
  return raw;
}

function getErrorStatusAndMessage(err: unknown): { status: number; message: string } {
  const rawMessage = extractReadableErrorMessage(err);
  const fullText = err instanceof Error ? err.message : rawMessage;

  if (fullText.includes('GEMINI_API_KEY is not configured')) {
    return { status: 500, message: rawMessage };
  }
  if (fullText.includes('429') || fullText.includes('RESOURCE_EXHAUSTED')) {
    return { status: 429, message: 'Rate limit reached. Please wait a moment and try again.' };
  }
  if (fullText.includes('503') || fullText.includes('UNAVAILABLE')) {
    return {
      status: 429,
      message: 'The AI service is temporarily busy. Please try again in a few seconds.',
    };
  }
  if (fullText.includes('API_KEY_INVALID') || fullText.includes('PERMISSION_DENIED')) {
    return { status: 401, message: 'Gemini API key is invalid or unauthorized.' };
  }
  return { status: 500, message: rawMessage };
}

function isTransientError(err: unknown): boolean {
  const text = err instanceof Error ? err.message : String(err);
  return (
    text.includes('503') ||
    text.includes('UNAVAILABLE') ||
    text.includes('429') ||
    text.includes('RESOURCE_EXHAUSTED') ||
    text.includes('ETIMEDOUT') ||
    text.includes('ECONNRESET')
  );
}

async function generateWithRetry(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI['models']['generateContent']>[0],
  options?: { preferDeeperFallback?: boolean },
) {
  const hasExplicitOverride = Boolean(
    process.env.GEMINI_MODEL?.trim() || process.env.GEMINI_RATER_MODEL?.trim(),
  );
  const chain = buildModelFallbackChain(String(params.model), hasExplicitOverride);
  const delaysMs = [150, 350];
  let lastError: unknown;

  for (let attempt = 0; attempt < chain.length; attempt += 1) {
    const model = chain[attempt];
    const isFallback = attempt > 0;
    const thinkingConfig = getThinkingConfig(
      model,
      Boolean(options?.preferDeeperFallback && isFallback),
    );
    const attemptParams = {
      ...params,
      model,
      config: {
        ...params.config,
        ...(thinkingConfig ? { thinkingConfig } : {}),
      },
    };

    try {
      return await ai.models.generateContent(attemptParams);
    } catch (err) {
      lastError = err;
      if (attempt < chain.length - 1 && isTransientError(err)) {
        await new Promise((resolve) => setTimeout(resolve, delaysMs[attempt] ?? 350));
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

export function createApp(): express.Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '20mb' }));

  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      model: getDefaultModel(),
      configured: Boolean(
        process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY',
      ),
    });
  });

  app.get(['/.well-known/assetlinks.json', '/api/assetlinks'], (_req, res) => {
    const links = buildAndroidAssetLinks(
      process.env.ANDROID_PACKAGE_NAME,
      process.env.ANDROID_SHA256_FINGERPRINTS,
    );
    if (links.length === 0) {
      res.status(404).json([]);
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.type('application/json').json(links);
  });

  app.post(['/share-target', '/api/share-target'], (_req, res) => {
    res.redirect(303, '/');
  });

  app.post('/api/generate', async (req, res) => {
    try {
      const body = (req.body ?? {}) as Partial<GenerateRequestPayload>;
      const mode = body.mode === 'opener' ? 'opener' : 'reply';
      const tone = body.tone || 'Playful';
      const messageText = typeof body.messageText === 'string' ? body.messageText : '';
      const context = typeof body.context === 'string' ? body.context : '';
      const refinement = body.refinement;
      const language =
        typeof body.language === 'string' ? normalizeLanguage(body.language) : undefined;
      const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64 : undefined;
      const imageMimeType = typeof body.imageMimeType === 'string' ? body.imageMimeType : 'image/png';

      const validation = validateGenerateInput({ messageText, imageBase64 });
      if (!validation.valid) {
        res.status(400).json({ error: validation.error });
        return;
      }

      const ai = getGeminiClient();
      const { systemInstruction, userPrompt } = buildGenerationPrompt({
        mode,
        tone,
        messageText,
        context,
        refinement,
        language,
        imageBase64,
        imageMimeType,
      });

      const parts: Array<
        | { text: string }
        | { inlineData: { mimeType: string; data: string } }
      > = [];

      if (imageBase64) {
        parts.push({
          inlineData: {
            mimeType: imageMimeType,
            data: imageBase64,
          },
        });
      }
      parts.push({ text: userPrompt });

      const response = await generateWithRetry(ai, {
        model: getDefaultModel(),
        contents: { parts },
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              replies: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: {
                      type: Type.STRING,
                      description: 'Short 1-2 word play name strictly in the output language.',
                    },
                    text: {
                      type: Type.STRING,
                      description: 'The exact native-sounding message the user can copy and send.',
                    },
                    reason: {
                      type: Type.STRING,
                      description: 'One concise wingman sentence strictly in the output language explaining why this play works.',
                    },
                  },
                  required: ['label', 'text', 'reason'],
                },
              },
            },
            required: ['replies'],
          },
        },
      });

      const replies = parseRepliesResponse(response.text);
      if (replies.length === 0) {
        res.status(500).json({ error: 'Model returned no suggestions. Try adding more context.' });
        return;
      }

      res.json({ replies });
    } catch (err) {
      const { status, message } = getErrorStatusAndMessage(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/rate', async (req, res) => {
    try {
      const body = (req.body ?? {}) as Partial<RateRequestPayload>;
      const mode = body.mode === 'dating' ? 'dating' : 'overall';
      const context = typeof body.context === 'string' ? body.context : '';
      const language =
        typeof body.language === 'string' ? normalizeLanguage(body.language) : undefined;
      const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64 : undefined;
      const imageMimeType =
        typeof body.imageMimeType === 'string' ? body.imageMimeType : 'image/jpeg';

      const validation = validateRateInput({ imageBase64, context });
      if (!validation.valid) {
        res.status(400).json({ error: validation.error });
        return;
      }

      const ai = getGeminiClient();
      const { systemInstruction, userPrompt } = buildRaterPrompt({
        mode,
        context,
        language,
      });

      const response = await generateWithRetry(
        ai,
        {
          model: getRaterModel(),
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: imageMimeType,
                  data: imageBase64!,
                },
              },
              { text: userPrompt },
            ],
          },
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              status: {
                type: Type.STRING,
                enum: ['rated', 'no_person', 'underage'],
                description:
                  'Set to no_person if no clear human face/person is visible, underage if the person looks under 18, otherwise rated.',
              },
              bodyVisible: {
                type: Type.BOOLEAN,
                description:
                  'True when shoulders/torso/arms/waist/hips/legs are clearly visible enough to rate physique; false on close-up face-only headshots.',
              },
              overallScore: {
                type: Type.NUMBER,
                description:
                  'Calibrated percentile rating of the WHOLE visible person (face + visible body) independent of photo quality (5.0-5.9 average, 6.0-6.9 above average, 7.0-7.9 top 10%, 8.0-8.9 top 5%, 9.0-10.0 strictly model-tier only; 0 if refused).',
              },
              potentialScore: {
                type: Type.NUMBER,
                description:
                  'Achievable realistic ceiling from personal grooming, hair, posture, fitness/tone, body recomp, skincare, and expression upgrades ONLY (no photography tips; 0 if refused).',
              },
              tierLabel: {
                type: Type.STRING,
                description: 'Short 2-3 word honest attractiveness tier label in the target language.',
              },
              verdict: {
                type: Type.STRING,
                description:
                  'Short 2-4 word verdict about the person (never about lighting, camera, or background) in the target language.',
              },
              firstImpression: {
                type: Type.STRING,
                description:
                  '1-2 candid sentences describing how attractive the person comes across overall in real life across face and visible body (no lighting/background critique) in the target language.',
              },
              categories: {
                type: Type.OBJECT,
                properties: {
                  harmony: {
                    type: Type.NUMBER,
                    description: 'Facial harmony, thirds/fifths balance, symmetry, natural bone structure/contours, dimorphism.',
                  },
                  features: {
                    type: Type.NUMBER,
                    description: 'Eye area (expressiveness, harmony, rested look, brow frame), nose proportion, lips/philtrum, teeth/smile.',
                  },
                  skinAndHair: {
                    type: Type.NUMBER,
                    description: 'Skin clarity/health, hair density/cut suitability, brow neatness, facial hair grooming.',
                  },
                  body: {
                    type: Type.NUMBER,
                    description: 'Visible physique proportions, tone/leanness, V-taper/forearms (men) or waist-to-hip/fit-curves (women), and posture. Set to 0 if bodyVisible is false.',
                  },
                  appeal: {
                    type: Type.NUMBER,
                    description: 'Vitality, expression warmth/confidence, grooming polish, and real-life attractiveness presence.',
                  },
                },
                required: ['harmony', 'features', 'skinAndHair', 'body', 'appeal'],
              },
              strengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2-3 specific face and visible body/posture features of the PERSON that genuinely work well in the target language.',
              },
              drawbacks: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2-3 specific facial, grooming, posture, or visible physique traits holding the score back (never lighting/background/camera) in the target language.',
              },
              upgrades: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2-3 highest-ROI personal appearance and fitness upgrades (haircut, brows/beard, posture, training, healthy recomp, skincare — zero photo tips) in the target language.',
              },
              refusalReason: {
                type: Type.STRING,
                description: 'Brief explanation in the target language when status is not rated.',
              },
            },
            required: [
              'status',
              'bodyVisible',
              'overallScore',
              'potentialScore',
              'tierLabel',
              'verdict',
              'firstImpression',
              'categories',
              'strengths',
              'drawbacks',
              'upgrades',
            ],
          },
        },
        },
        { preferDeeperFallback: true },
      );

      const rating = parseRatingResponse(response.text);
      res.json({ rating });
    } catch (err) {
      const { status, message } = getErrorStatusAndMessage(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/coach', async (req, res) => {
    try {
      const body = (req.body ?? {}) as {
        language?: string;
        messages?: Array<{ role?: string; text?: string }>;
      };
      const language =
        typeof body.language === 'string' ? normalizeLanguage(body.language) : undefined;

      const history = Array.isArray(body.messages)
        ? body.messages
            .filter(
              (m): m is { role: 'user' | 'assistant'; text: string } =>
                (m.role === 'user' || m.role === 'assistant') &&
                typeof m.text === 'string' &&
                m.text.trim().length > 0,
            )
            .slice(-12)
        : [];

      if (history.length === 0) {
        res.status(400).json({ error: 'Please enter a question for the coach.' });
        return;
      }

      const ai = getGeminiClient();
      const latestUserMessage = [...history].reverse().find((m) => m.role === 'user')?.text;
      const transcript = history
        .map((m) => `${m.role === 'user' ? 'User' : 'Coach'}: ${m.text.trim()}`)
        .join('\n\n');

      const response = await generateWithRetry(ai, {
        model: getDefaultModel(),
        contents: `Conversation so far:\n${transcript}\n\nRespond to the latest user message in their exact language.`,
        config: {
          systemInstruction: buildCoachSystemInstruction(language, latestUserMessage),
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(500).json({ error: 'Coach returned an empty response. Please try again.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const { status, message } = getErrorStatusAndMessage(err);
      res.status(status).json({ error: message });
    }
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use(
    '/api',
    (
      err: { status?: number; type?: string; message?: string },
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      if (err?.type === 'entity.too.large') {
        res.status(413).json({
          error: 'Screenshot is too large. Please try a smaller or cropped image.',
        });
        return;
      }
      if (err?.type === 'entity.parse.failed') {
        res.status(400).json({ error: 'Invalid request payload.' });
        return;
      }
      const rawStatus = typeof err?.status === 'number' ? err.status : 500;
      const safeStatus = [403, 502, 503, 504].includes(rawStatus) ? 500 : rawStatus;
      res.status(safeStatus).json({
        error: err?.message || 'Unexpected API error.',
      });
    },
  );

  return app;
}
