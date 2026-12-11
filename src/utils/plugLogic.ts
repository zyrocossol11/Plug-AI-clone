export type AppView = 'reply' | 'opener' | 'coach' | 'history';
export type GenerationMode = 'reply' | 'opener';
export type ToneOption = 'Playful' | 'Witty' | 'Confident' | 'Warm';
export type RefinementOption = 'Shorter' | 'Bolder' | 'More Casual';

export interface ReplySuggestion {
  label: string;
  text: string;
  reason: string;
}

export interface GenerateRequestPayload {
  mode: GenerationMode;
  tone: ToneOption;
  messageText: string;
  context?: string;
  refinement?: RefinementOption;
  imageBase64?: string;
  imageMimeType?: string;
}

export interface CoachMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: number;
}

export interface HistoryEntry {
  id: string;
  mode: GenerationMode;
  tone: ToneOption;
  inputPreview: string;
  hasImage: boolean;
  replies: ReplySuggestion[];
  createdAt: number;
}

export const TONE_OPTIONS: ToneOption[] = ['Playful', 'Witty', 'Confident', 'Warm'];

export const REFINEMENT_OPTIONS: RefinementOption[] = ['Shorter', 'Bolder', 'More Casual'];

export const SAMPLE_INPUTS: Record<GenerationMode, { text: string; context: string }> = {
  reply: {
    text: "Them: Okay wait, you actually think pineapple belongs on pizza?? I'm judging you a little bit right now.",
    context: 'Keep it lighthearted and set up a coffee or pizza meetup',
  },
  opener: {
    text: "Profile prompt — \"Two truths and a lie: I've hiked Machu Picchu, I make the best sourdough in town, and I've never broken a bone.\"",
    context: 'Reference the sourdough or Machu Picchu without sounding cheesy',
  },
};

export const COACH_STARTERS: string[] = [
  "They haven't replied in 48 hours. Should I send a follow-up or wait?",
  "How do I smoothly ask someone out for coffee after three days of texting?",
  "Their replies are friendly but short. How do I spark a deeper conversation?",
];

export function validateGenerateInput(payload: {
  messageText?: string;
  imageBase64?: string;
}): { valid: boolean; error?: string } {
  const hasText = Boolean(payload.messageText && payload.messageText.trim().length > 0);
  const hasImage = Boolean(payload.imageBase64 && payload.imageBase64.trim().length > 0);

  if (!hasText && !hasImage) {
    return {
      valid: false,
      error: 'Add a chat screenshot or paste a message first.',
    };
  }

  if (payload.messageText && payload.messageText.length > 4000) {
    return {
      valid: false,
      error: 'Message text is too long. Please keep it under 4,000 characters.',
    };
  }

  return { valid: true };
}

export function buildGenerationPrompt(payload: GenerateRequestPayload): {
  systemInstruction: string;
  userPrompt: string;
} {
  const modeGuidance =
    payload.mode === 'reply'
      ? 'Analyze the conversation (from the screenshot and/or pasted text) and write 3 distinct, natural reply options the user can send next.'
      : 'Analyze the dating profile or prompt (from the screenshot and/or pasted text) and write 3 distinct, engaging opening lines to start the conversation.';

  const systemInstruction = [
    'You are Plug AI, a concise, socially sharp texting and dating conversation assistant.',
    modeGuidance,
    'Rules:',
    '- Sound like a real, charismatic human texting—never robotic, cringe, or overly formal.',
    '- Keep replies natural in length (typically 1–2 sentences unless context asks otherwise).',
    '- Avoid clichés, pickup-line spam, and excessive emojis.',
    '- Provide 3 varied options that fit the requested tone.',
    '- Return valid JSON matching the requested schema.',
  ].join('\n');

  const lines: string[] = [
    `Mode: ${payload.mode === 'reply' ? 'Chat Reply' : 'Profile Opener'}`,
    `Requested Tone: ${payload.tone}`,
  ];

  if (payload.refinement) {
    lines.push(`Adjustment requested: Make the suggestions ${payload.refinement.toLowerCase()}.`);
  }

  if (payload.context && payload.context.trim()) {
    lines.push(`Extra context from user: ${payload.context.trim()}`);
  }

  if (payload.messageText && payload.messageText.trim()) {
    lines.push(`Conversation / Profile text:\n${payload.messageText.trim()}`);
  } else {
    lines.push('Read the attached screenshot carefully for all context, names, and messages.');
  }

  return {
    systemInstruction,
    userPrompt: lines.join('\n\n'),
  };
}

export function parseRepliesResponse(rawText: string | undefined): ReplySuggestion[] {
  if (!rawText || !rawText.trim()) {
    return [];
  }

  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  let candidate = (fencedMatch ? fencedMatch[1] : trimmed).trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(candidate);
  } catch {
    const firstObj = candidate.indexOf('{');
    const lastObj = candidate.lastIndexOf('}');
    const firstArr = candidate.indexOf('[');
    const lastArr = candidate.lastIndexOf(']');

    if (firstObj !== -1 && lastObj > firstObj) {
      candidate = candidate.slice(firstObj, lastObj + 1);
    } else if (firstArr !== -1 && lastArr > firstArr) {
      candidate = candidate.slice(firstArr, lastArr + 1);
    } else {
      throw new Error('The AI returned an unreadable response. Please try again.');
    }

    try {
      parsed = JSON.parse(candidate);
    } catch {
      throw new Error('The AI returned an unreadable response. Please try again.');
    }
  }

  const list = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { replies?: unknown }).replies)
      ? (parsed as { replies: unknown[] }).replies
      : null;

  if (!list) {
    throw new Error('Unexpected model response format. Please try again.');
  }

  return list
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => ({
      label:
        typeof item.label === 'string' && item.label.trim()
          ? item.label.trim()
          : `Option ${idx + 1}`,
      text: typeof item.text === 'string' ? item.text.trim() : '',
      reason:
        typeof item.reason === 'string' && item.reason.trim()
          ? item.reason.trim()
          : 'Matches your chosen tone while keeping momentum natural.',
    }))
    .filter((item) => item.text.length > 0)
    .slice(0, 3);
}

export function parseDataUrlImage(dataUrl: string): {
  base64: string;
  mimeType: string;
} | null {
  const match = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    return null;
  }
  return {
    mimeType: match[1] === 'image/jpg' ? 'image/jpeg' : match[1],
    base64: match[2],
  };
}

export function createHistoryEntry(params: {
  mode: GenerationMode;
  tone: ToneOption;
  messageText: string;
  hasImage: boolean;
  replies: ReplySuggestion[];
  now?: number;
}): HistoryEntry {
  const trimmed = params.messageText.trim();
  const inputPreview = trimmed
    ? trimmed.length > 110
      ? `${trimmed.slice(0, 107)}...`
      : trimmed
    : 'Screenshot upload';
  const timestamp = params.now ?? Date.now();

  return {
    id: `${timestamp}-${Math.random().toString(36).slice(2, 8)}`,
    mode: params.mode,
    tone: params.tone,
    inputPreview,
    hasImage: params.hasImage,
    replies: params.replies,
    createdAt: timestamp,
  };
}

export function formatRelativeTime(timestamp: number, now: number = Date.now()): string {
  const diffSec = Math.max(0, Math.floor((now - timestamp) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  if (typeof document === 'undefined') return false;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }
  document.body.removeChild(textarea);
  return copied;
}

export async function readJsonResponse<T>(response: Response): Promise<T> {
  const rawBody = await response.text();
  if (!rawBody || !rawBody.trim()) {
    throw new Error(
      response.ok
        ? 'Server returned an empty response. Please try again.'
        : `Request failed (HTTP ${response.status}). Please try again.`,
    );
  }

  try {
    return JSON.parse(rawBody) as T;
  } catch {
    if (response.status === 413) {
      throw new Error('Screenshot is too large. Please try a smaller image.');
    }
    if (response.status === 504) {
      throw new Error('The request timed out. Please try again.');
    }
    throw new Error(
      `Server returned an unexpected response (HTTP ${response.status}). Please try again.`,
    );
  }
}

export type InstallPlatform = 'android' | 'ios' | 'desktop';

export function detectInstallPlatform(userAgent: string): InstallPlatform {
  const ua = userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (/android/.test(ua)) return 'android';
  return 'desktop';
}

export function parseInitialView(search: string): AppView | null {
  const params = new URLSearchParams(search);
  const view = params.get('view');
  if (view === 'reply' || view === 'opener' || view === 'coach' || view === 'history') {
    return view;
  }
  return null;
}

export function extractSharedTextFromParams(search: string): string {
  const params = new URLSearchParams(search);
  if (params.get('shared') !== '1') return '';
  const parts = [params.get('title'), params.get('text'), params.get('url')]
    .map((value) => (value ? value.trim() : ''))
    .filter((value) => value.length > 0);

  const unique: string[] = [];
  for (const part of parts) {
    if (!unique.some((existing) => existing.includes(part))) {
      unique.push(part);
    }
  }
  return unique.join('\n');
}

export interface AndroidAssetLinkStatement {
  relation: string[];
  target: {
    namespace: 'android_app';
    package_name: string;
    sha256_cert_fingerprints: string[];
  };
}

export function buildAndroidAssetLinks(
  packageName: string | undefined,
  sha256Fingerprints: string | undefined,
): AndroidAssetLinkStatement[] {
  const pkg = packageName?.trim() ?? '';
  const fingerprints = (sha256Fingerprints ?? '')
    .split(',')
    .map((fp) => fp.trim())
    .filter((fp) => fp.length > 0);

  if (!pkg || fingerprints.length === 0) {
    return [];
  }

  return [
    {
      relation: ['delegate_permission/common.handle_all_urls'],
      target: {
        namespace: 'android_app',
        package_name: pkg,
        sha256_cert_fingerprints: fingerprints,
      },
    },
  ];
}
