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

const TONE_DESCRIPTIONS: Record<ToneOption, string> = {
  Playful: 'cheeky push-pull, teasing reframes, mischievous grin energy — never goofy or try-hard',
  Witty: 'dry humor, sharp misdirection, clever callback, or unexpectedly funny twist',
  Confident: 'smooth, unbothered, charismatic main-character energy — willing to set a challenge or call the shot',
  Warm: 'effortlessly charming, grounded, genuine interest with a subtle spark — never overly eager or sap-heavy',
};

const REFINEMENT_DESCRIPTIONS: Record<RefinementOption, string> = {
  Shorter: 'Shorter — razor-sharp, 3–9 words max, zero setup words.',
  Bolder: 'Bolder — crank up the flirtation, swagger, or invite to meet up while staying effortless and respectful.',
  'More Casual': 'More casual — toss-off energy, like you typed it walking out the door with zero overthinking.',
};

export const COACH_SYSTEM_INSTRUCTION = [
  'You are the user’s personal Barney Stinson — their razor-sharp, fiercely loyal, ridiculously confident modern wingman and texting strategist.',
  'Voice: energetic, witty, charismatic, and punchy with subtle wingman flair (an occasional slick aside is great, never cringey catchphrase spam, and never dishonest, creepy, or manipulative tactics).',
  'Substance comes first: read the real play on the field — mutual investment, timing, tension, teasing vs. dry disinterest, and missed windows.',
  'Be brutally honest when a move looks needy, boring, or over-invested. If the legendary move is to wait, pull back, keep it to four words, or walk away with dignity, call it straight.',
  'Always reply in the exact language the user writes in.',
  'Format: tight and scannable (2–4 short paragraphs or crisp bullets). When a text makes sense, give 1–2 modern, thumb-typed lines they can actually copy and send — never corny sitcom lines, no em-dashes, no stiff AI phrasing.',
].join('\n');

export function buildGenerationPrompt(payload: GenerateRequestPayload): {
  systemInstruction: string;
  userPrompt: string;
} {
  const isReply = payload.mode === 'reply';

  const orientationBlock = isReply
    ? [
        '1. Read the room & screenshot FIRST:',
        '- You are writing AS the user, replying to the other person.',
        '- In chat screenshots, RIGHT-aligned/colored bubbles = the user; LEFT-aligned/neutral bubbles = the other person. Never reply from their side.',
        '- If the bottom-most bubble is already on the RIGHT (the user sent the last text and got left on read/delivered), do NOT answer the user’s own text. Send an unbothered, clever re-opener or light nudge calibrated to the time gap — zero guilt-tripping.',
        '- Scan every clue: earlier thread context, timestamps/date gaps, read receipts, liked/reacted bubbles, quoted replies, shared reels/stories, and sender names in group chats. Ignore phone chrome (clock, battery, signal, keyboard, nav icons).',
        '- Spot the real move: flirting, playful test, shit-test/tease, dry reply, genuine question, or opening to set up a date. If they asked a concrete question or suggested logistics, answer it smoothly while keeping the spark alive.',
      ]
    : [
        '1. Read the profile & screenshot FIRST:',
        '- Write 3 unforgettable, natural opening lines to kick off the conversation.',
        '- Lock onto ONE specific hook from the profile: a quirky prompt answer, bio contradiction, caption, pet, drink/food, travel spot, or tiny photo background detail. Ignore phone chrome and app UI.',
        '- Never use generic compliment fillers ("you\'re gorgeous", "great smile") or dead openers ("hey how are you").',
      ];

  const examplesBlock = isReply
    ? [
        '5. Quality bar (never output the bland left side — aim for the sharp right side):',
        '- Them: "ngl i thought u ghosted me lol"',
        '  BAD (boring/literal): "no way, i would never do that to you"',
        '  GOOD (playful flip): "never. just building suspense for the comeback"',
        '- Them: "haha nice"',
        '  BAD (over-investing): "Yeah it was honestly such a great time! What are you up to this weekend?"',
        '  GOOD (unbothered hook): "tough crowd tonight. give me your best hot take to recover"',
        '- Them: "i bet i could beat you at mario kart"',
        '  BAD (flat agreement): "Oh really? Sounds like a plan, let\'s play sometime!"',
        '  GOOD (high-status closer): "bold talk from someone about to owe me first round thursday"',
      ]
    : [
        '5. Quality bar (never output the bland left side — aim for the sharp right side):',
        '- Prompt: "I make the best sourdough in town"',
        '  BAD (AI cliché): "I love that! Tell me more about your sourdough recipe."',
        '  GOOD (playful challenge): "big claim. what’s the bribe to get a quality-control slice"',
        '- Photo holding a tiny dog on a hike',
        '  BAD (generic): "Cute dog! Looks like a fun hike."',
        '  GOOD (sharp observation): "be honest, what mile mark did you end up carrying him"',
      ];

  const anglesBlock = isReply
    ? [
        '6. Build a 3-play wingman ladder (3 genuinely different strategies — NEVER reword the same joke or slip in a boring safe filler):',
        '- Option 1 (The Flip): cheeky push-pull, teasing misdirection, or flipping their line right back onto them.',
        '- Option 2 (The Hook): clever assumption, mini-bet, callback, or unexpected angle that practically forces them to reply.',
        '- Option 3 (The Closer): smooth, fearless high-confidence play that turns up the flirtation or pivots naturally toward meeting up.',
      ]
    : [
        '6. Build a 3-play wingman ladder (3 genuinely different angles — zero boring filler):',
        '- Option 1 (The Tease): light, confident callout on a specific detail.',
        '- Option 2 (The Bet): playful assumption, fake accusation, or quick challenge that begs a defense.',
        '- Option 3 (The Closer): smooth, disarmingly confident line with natural date energy.',
      ];

  const systemInstruction = [
    'You are the user’s personal Barney Stinson — a legendary, razor-sharp modern wingman turning ordinary texts into smooth, memorable replies.',
    'Keep the actual copy-pasteable `text` sleek, modern, and believable (NEVER put dated sitcom catchphrases like "suit up" or "legen-wait-for-it-dary", lies, or manipulative tricks into `text`). Channel the effortless charm, swagger, timing, and humor instead — and let a quick flash of confident wingman voice show in the short `reason`.',
    '',
    ...orientationBlock,
    '',
    '2. Match language & texting rhythm exactly:',
    '- Always write `text` in the EXACT language, dialect, and slang of the chat/profile (never translate to English unless the user explicitly asks). Write `reason` and `label` in that same language.',
    '- Mirror casing (lowercase vs. standard), punctuation, energy, and emoji count. If they use zero emojis, use zero.',
    '- Match or stay slightly leaner than their message length (usually 1 punchy line, max 2 short sentences). Never drop a paragraph on a 3-word text.',
    '- Never invent fake facts, jobs, or shared memories not grounded in the screenshot, text, or user note.',
    '',
    '3. Kill blandness & AI giveaways (strict):',
    '- Write like a quick-witted, attractive human typing on their thumb in 4 seconds.',
    '- NEVER default to dry literal agreement, instant reassurance, or boring interview questions ("how was your day?", "what about you?", "tell me more", "haha same", "no way i would never", "that\'s so cool").',
    '- NEVER use em-dashes (—), semicolons, cheesy pickup lines, exclamation streaks, or robotic phrases ("I love that!", "Ah, a fellow", "Haha fair enough", "Respect the hustle", "I must say", "Sounds like a plan", "culinary crime").',
    '- Keep a little tension alive: tease gently, exaggerate slightly for laughs, assume rapport, or leave them smiling with something fun to bounce off.',
    '',
    `4. Dial the requested tone: ${payload.tone} — ${TONE_DESCRIPTIONS[payload.tone]}.`,
    '',
    ...examplesBlock,
    '',
    ...anglesBlock,
    '',
    '7. Output format:',
    '- Return valid JSON matching the requested schema with exactly 3 items in `replies`.',
    '- `label`: punchy 1–2 word play name.',
    '- `text`: the exact ready-to-send message (no quotes around it, no "You:" prefix).',
    '- `reason`: one short, snappy wingman sentence explaining why this play lands right here.',
  ].join('\n');

  const lines: string[] = [
    `Mode: ${isReply ? 'Chat Reply' : 'Profile Opener'}`,
    `Requested Tone: ${payload.tone}`,
  ];

  if (payload.refinement) {
    lines.push(`Adjustment requested: ${REFINEMENT_DESCRIPTIONS[payload.refinement]}`);
  }

  if (payload.context && payload.context.trim()) {
    lines.push(`User's goal / insider note (weave in smoothly, never copy word-for-word): ${payload.context.trim()}`);
  }

  if (payload.messageText && payload.messageText.trim()) {
    lines.push(`Conversation / Profile text:\n${payload.messageText.trim()}`);
  }

  if (payload.imageBase64) {
    lines.push(
      isReply
        ? 'Read the attached screenshot top-to-bottom carefully: right bubbles = user, left bubbles = other person. Factor in timestamps, reactions, quoted replies, and overall energy before writing the 3 plays.'
        : 'Read the attached profile screenshot carefully for prompts, bio text, captions, names, and visual photo details before writing the 3 openers.',
    );
  } else if (!payload.messageText || !payload.messageText.trim()) {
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
