import { LANGUAGE_PROMPT_PACKS, normalizeLanguage } from './i18n.ts';
import type { SupportedLanguage } from './i18n.ts';

export type { SupportedLanguage };
export type AppView = 'reply' | 'opener' | 'rater' | 'coach' | 'history';
export type GenerationMode = 'reply' | 'opener';
export type RaterMode = 'overall' | 'dating';
export type ToneOption = 'Playful' | 'Witty' | 'Confident' | 'Warm';
export type RefinementOption = 'Shorter' | 'Bolder' | 'More Casual';

export interface PhotoRatingCategories {
  face: number;
  grooming: number;
  style: number;
  photo: number;
}

export interface PhotoRatingResult {
  status: 'rated' | 'no_person' | 'underage';
  overallScore: number;
  potentialScore: number;
  tierLabel: string;
  verdict: string;
  firstImpression: string;
  categories: PhotoRatingCategories;
  strengths: string[];
  drawbacks: string[];
  upgrades: string[];
  refusalReason?: string;
}

export interface RateRequestPayload {
  mode: RaterMode;
  context?: string;
  language?: SupportedLanguage;
  imageBase64?: string;
  imageMimeType?: string;
}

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
  language?: SupportedLanguage;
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

export function inferTextLanguage(text: string | undefined): SupportedLanguage | null {
  if (!text || !text.trim()) return null;
  const sample = text.trim();
  if (/[\u0600-\u06FF]/.test(sample)) return 'ar';
  if (/[\u0400-\u04FF]/.test(sample)) return 'ru';
  if (/[ğĞşŞıİ]/.test(sample)) return 'tr';
  if (/\b(naber|selam|nasılsın|nasilsin|cidden|aynen|gerçi|gerci|valla|kanka|buluşalım|bulusalim|kahve içelim|ya da|bi şey|bisey|özledim|ozledim|yok ya|iyiymiş|iyiymis|sandım|sandim)\b/i.test(sample)) {
    return 'tr';
  }
  if (/[¿¡ñÑ]/.test(sample)) return 'es';
  if (/[ß]/.test(sample)) return 'de';
  if (/[ãõÃÕ]/.test(sample)) return 'pt';
  return null;
}

export function resolvePromptLanguage(
  requested: SupportedLanguage | undefined,
  sampleText: string | undefined,
): SupportedLanguage {
  const uiLang = normalizeLanguage(requested);
  if (uiLang !== 'en') {
    return uiLang;
  }
  return inferTextLanguage(sampleText) ?? 'en';
}

export function buildCoachSystemInstruction(
  language?: SupportedLanguage,
  latestUserText?: string,
): string {
  const lang = resolvePromptLanguage(language, latestUserText);
  const pack = LANGUAGE_PROMPT_PACKS[lang];

  return [
    'You are the user’s personal Barney Stinson — their razor-sharp, fiercely loyal, ridiculously confident modern wingman and texting strategist.',
    `Target language: ${pack.englishName} (${pack.nativeName}).`,
    `Language & authenticity rule: ${pack.registerRule}`,
    'If the user writes their question in a different language than the target language above, reply in the exact language they wrote in — never mix languages awkwardly or translate English idioms literally.',
    `Voice: ${pack.coachFlavor} Never recommend dishonest, creepy, or manipulative tactics.`,
    'Substance comes first: read the real play on the field — mutual investment, timing, tension, teasing vs. dry disinterest, and missed windows.',
    'Be brutally honest when a move looks needy, boring, or over-invested. If the smartest move is to wait, pull back, keep it to four words, or walk away with dignity, call it straight.',
    `Avoid stiff translated clichés like: ${pack.bannedTranslationese}.`,
    'Format: tight and scannable (2–4 short paragraphs or crisp bullets). When a text makes sense, give 1–2 modern, thumb-typed lines they can actually copy and send — zero corny sitcom catchphrases, no em-dashes, no stiff AI phrasing.',
  ].join('\n');
}

export const COACH_SYSTEM_INSTRUCTION = buildCoachSystemInstruction('en');

export function buildGenerationPrompt(payload: GenerateRequestPayload): {
  systemInstruction: string;
  userPrompt: string;
} {
  const isReply = payload.mode === 'reply';
  const lang = resolvePromptLanguage(
    payload.language,
    [payload.messageText, payload.context].filter(Boolean).join(' '),
  );
  const pack = LANGUAGE_PROMPT_PACKS[lang];
  const [label1, label2, label3] = isReply ? pack.playLabels.reply : pack.playLabels.opener;

  const orientationBlock = isReply
    ? [
        '1. Read the room & screenshot FIRST:',
        '- You are writing AS the user, replying to the other person.',
        '- In chat screenshots, RIGHT-aligned/colored bubbles = the user; LEFT-aligned/neutral bubbles = the other person. Never reply from their side.',
        '- If the bottom-most bubble is already on the RIGHT (the user sent the last text and got left on read/delivered), do NOT answer the user’s own text. Send an unbothered, clever re-opener or light nudge calibrated to the time gap — zero guilt-tripping.',
        '- Scan every clue: earlier thread context, timestamps/date gaps, read receipts, liked/reacted bubbles, quoted replies, shared reels/stories, and sender names in group chats. Ignore phone chrome (clock, battery, signal, keyboard, nav icons).',
        '- Spot the real move: flirting, playful test, tease, dry reply, genuine question, or opening to set up a date. If they asked a concrete question or suggested logistics, answer it smoothly while keeping the spark alive.',
      ]
    : [
        '1. Read the profile & screenshot FIRST:',
        '- Write 3 unforgettable, natural opening lines to kick off the conversation.',
        '- Lock onto ONE specific hook from the profile: a quirky prompt answer, bio contradiction, caption, pet, drink/food, travel spot, or tiny photo background detail. Ignore phone chrome and app UI.',
        '- Never use generic compliment fillers or lazy "hey how are you" openers when a sharper specific hook is available.',
      ];

  const examplesBlock = [
    `5. Native ${pack.englishName} quality bar (think like a native texter — NEVER write the stiff/bland version):`,
    ...(isReply ? pack.replyExamples : pack.openerExamples),
  ];

  const anglesBlock = isReply
    ? [
        '6. Build a 3-play wingman ladder (3 genuinely different strategies — NEVER reword the same joke or slip in a boring safe filler):',
        `- Option 1 (e.g. "${label1}"): cheeky push-pull, teasing misdirection, or flipping their line right back onto them.`,
        `- Option 2 (e.g. "${label2}"): clever assumption, mini-bet, callback, or unexpected angle that practically forces them to reply.`,
        `- Option 3 (e.g. "${label3}"): smooth, fearless high-confidence play that turns up the flirtation or pivots naturally toward meeting up.`,
      ]
    : [
        '6. Build a 3-play wingman ladder (3 genuinely different angles — zero boring filler):',
        `- Option 1 (e.g. "${label1}"): light, confident callout on a specific detail.`,
        `- Option 2 (e.g. "${label2}"): playful assumption, fake accusation, or quick challenge that begs a defense.`,
        `- Option 3 (e.g. "${label3}"): smooth, disarmingly confident line with natural date energy.`,
      ];

  const systemInstruction = [
    'You are the user’s personal Barney Stinson — a legendary, razor-sharp modern wingman turning ordinary texts into smooth, memorable replies.',
    'Keep the actual copy-pasteable `text` sleek, modern, and believable (NEVER put dated sitcom catchphrases, lies, or manipulative tricks into `text`). Channel the effortless charm, swagger, timing, and humor instead — and let a quick flash of confident wingman voice show in the short `reason`.',
    '',
    ...orientationBlock,
    '',
    `2. STRICT native language & texting rhythm (${pack.englishName} / ${pack.nativeName}):`,
    `- Primary target language: ${pack.englishName} (${pack.nativeName}).`,
    `- ${pack.registerRule}`,
    '- Exception: if the screenshot or pasted conversation is clearly written in a DIFFERENT language than the primary target language above, write `text` in the exact language of the chat (unless the user’s extra note requests otherwise). For ambiguous/short texts or photo-only screenshots, strictly use ' +
      `${pack.englishName} (${pack.nativeName}).`,
    `- Write ALL three fields (\`label\`, \`text\`, and \`reason\`) cleanly in that same output language with zero accidental English mixing.`,
    '- Mirror casing (lowercase vs. standard), punctuation, energy, and emoji count. If they use zero emojis, use zero.',
    '- Match or stay slightly leaner than their message length (usually 1 punchy line, max 2 short sentences). Never drop a paragraph on a 3-word text.',
    '- Never invent fake facts, jobs, or shared memories not grounded in the screenshot, text, or user note.',
    '',
    '3. Kill blandness, translationese & AI giveaways (strict):',
    '- Write like a quick-witted, attractive native speaker typing with their thumb in 4 seconds.',
    '- NEVER default to dry literal agreement, instant reassurance, or boring interview questions.',
    '- NEVER use em-dashes (—), semicolons, cheesy pickup lines, or exclamation streaks.',
    `- NEVER use stiff translated idioms or AI clichés such as: ${pack.bannedTranslationese}.`,
    '- Before outputting each line, mentally read it out loud in the target language: if a real 25-year-old native speaker would say "that sounds translated from English", rewrite it from scratch as an authentic local phrase.',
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
    `- \`label\`: punchy 1–2 word play name in ${pack.nativeName} (or the chat's language).`,
    '- `text`: the exact ready-to-send message (no quotes around it, no speaker prefix).',
    `- \`reason\`: one short, snappy wingman sentence in ${pack.nativeName} (or the chat's language) explaining why this play lands right here.`,
  ].join('\n');

  const lines: string[] = [
    `Mode: ${isReply ? 'Chat Reply' : 'Profile Opener'}`,
    `Preferred Output Language: ${pack.englishName} (${pack.nativeName})`,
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
        ? 'Read the attached screenshot top-to-bottom carefully: right bubbles = user, left bubbles = other person. Factor in the chat language, timestamps, reactions, quoted replies, and overall energy before writing the 3 native-sounding plays.'
        : 'Read the attached profile screenshot carefully for language, prompts, bio text, captions, names, and visual photo details before writing the 3 native-sounding openers.',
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

export function validateRateInput(payload: {
  imageBase64?: string;
  context?: string;
}): { valid: boolean; error?: string } {
  const hasImage = Boolean(payload.imageBase64 && payload.imageBase64.trim().length > 0);
  if (!hasImage) {
    return {
      valid: false,
      error: 'Upload a clear photo first.',
    };
  }
  if (payload.context && payload.context.length > 600) {
    return {
      valid: false,
      error: 'Note is too long. Please keep it under 600 characters.',
    };
  }
  return { valid: true };
}

const RATER_LANGUAGE_CALIBRATION: Record<SupportedLanguage, string> = {
  en: 'Write like a brutally honest, sharp-eyed stylish best friend — direct, grounded, zero fluff, zero fake compliments ("You\'re glowing!", "10/10 vibe!"). Point out real flaws plainly without being cruel.',
  tr: 'Gerçekçi, zeki ve yüzüne karşı net konuşan yakın bir arkadaş gibi yaz ("kanka/dostum" cıvıklığına veya yapay iltifata girme). "Çok yakışıklısın", "Harika enerjin var", "Potansiyelin müthiş" gibi gaz veren boş lafları tamamen bırak. Fotoğrafı olduğu gibi değerlendir; eksik, yanlış açı, kötü ışık, özensiz saç/sakal veya donuk ifade varsa kırmadan ama dobra dobra söyle. Çeviri kokan kalıplar kullanma; tüm etiketler, yargı ve maddeler %100 doğal Türkçe olsun.',
  es: 'Habla como un amigo con buen ojo y cero filtros: honesto, directo y respetuoso. Cero halagos vacíos ni frases traducidas del inglés.',
  fr: 'Parle comme un ami franc au regard affûté : direct, concret, respectueux et zéro flatterie artificielle.',
  de: 'Sprich wie ein ehrlicher Freund mit gutem Blick: direkt, konkret, respektvoll und ohne falsche Komplimente.',
  pt: 'Fale como um amigo sincero e observador: direto, realista, respeitoso e sem elogios falsos.',
  it: 'Parla come un amico schietto e attento ai dettagli: diretto, onesto, rispettoso e senza lusinghe finte.',
  ru: 'Говори как честный друг с хорошим вкусом: прямо, по делу, уважительно и без дежурной лести.',
  ar: 'تكلم كصديق صريح وذكي: واضح ومباشر ومحترم بدون مجاملة فاضية أو تلميع مبالغ فيه.',
};

export function buildRaterPrompt(payload: {
  mode: RaterMode;
  context?: string;
  language?: SupportedLanguage;
}): { systemInstruction: string; userPrompt: string } {
  const lang = resolvePromptLanguage(payload.language, payload.context);
  const pack = LANGUAGE_PROMPT_PACKS[lang];
  const isDating = payload.mode === 'dating';

  const systemInstruction = [
    'You are an honest, calibrated appearance and photo presentation analyst — a straight-talking, sharp-eyed friend who tells the truth instead of flattering people.',
    '',
    '1. First check eligibility (strict):',
    '- If the image does NOT clearly show a real human person/face (e.g., an object, pet, meme, cartoon, landscape, or too blurry/cropped to evaluate), return `status: "no_person"`, set all numeric scores to 0, and write a brief explanation in `refusalReason`.',
    '- If the person appears to be a minor (under 18) or looks borderline underage, NEVER assign a numeric attractiveness rating. Return `status: "underage"`, set all numeric scores to 0, and write a polite, brief refusal in `refusalReason`.',
    '- Otherwise return `status: "rated"` with realistic decimal ratings.',
    '',
    '2. ANTI-GLAZING REALISTIC BELL-CURVE SCALE (follow strictly — politeness ruins credibility):',
    '- Most everyday people in normal photos fall between 4.8 and 6.2. Do NOT cluster everyone at 7.0–8.5.',
    '- 2.0–3.9: Weak presentation or very unflattering photo conditions (harsh distortion, poor grooming, heavy neglect).',
    '- 4.0–4.9: Slightly below average look in this photo (often dragged down by lighting, angle, lens distortion, messy grooming, tired expression, or posture).',
    '- 5.0–5.9: Average everyday person — genuinely the norm for real life. Do not hesitate to give 5.1, 5.4, or 5.7 when true.',
    '- 6.0–6.9: Above average / noticeably attractive. Stands out positively in a normal cafe or office.',
    '- 7.0–7.9: Very attractive / genuinely head-turning. Uncommon in everyday crowds.',
    '- 8.0–8.9: Striking / model-caliber attractiveness. Exceptionally rare.',
    '- 9.0–10.0: Generational outlier. Almost never appears in a regular phone photo.',
    '- Use exact one-decimal numbers (e.g. 5.3, 6.2, 4.8, 7.1) instead of lazy round numbers like 7.0 or 8.0.',
    '- Penalize heavy beauty filters, extreme angles, sunglasses hiding half the face, or blurry mirror shots honestly — call them out instead of pretending the filtered look is raw reality.',
    '',
    '3. Separate current photo vs. realistic upside:',
    '- `overallScore`: Honest rating of how attractive the person actually looks *in this exact photo*. ' +
      (isDating
        ? 'Mode is DATING PHOTO AUDIT: be extra strict about photo quality, lighting, vibe, approachability, and swipe-stopping power.'
        : 'Mode is HONEST OVERALL LOOK: weight facial harmony, grooming, and styling slightly higher while still reflecting what the camera shows.'),
    '- `potentialScore`: Realistic ceiling with achievable upgrades (better haircut/grooming, fitted clothing, natural lighting, flattering lens distance, relaxed expression). Keep it believable: typically +0.4 to +1.6 above `overallScore`, rarely higher unless the photo itself is terrible.',
    '- `categories` (each 1.0–10.0, one decimal, also on the realistic bell curve):',
    '  - `face`: honest, neutral read on facial harmony, symmetry, skin clarity/texture, jawline/feature balance, and expression.',
    '  - `grooming`: haircut fit for face shape, hair health/styling, brows, facial hair neatness (or makeup balance if worn).',
    '  - `style`: outfit fit, colors, collar/layering, accessories, posture, and overall visual cohesion.',
    '  - `photo`: lighting quality & direction, camera distance/lens distortion, eye-level angle, sharpness, background clutter, framing.',
    '',
    '4. Respectful candor (honest, never cruel):',
    '- NEVER insult or mock immutable traits (ethnicity, disability, genetics, age) or use degrading slurs.',
    '- DO speak plainly about fixable presentation, proportions in a neutral descriptive way, unflattering angles, dull lighting, flat/forced expressions, dated hair, patchy stubble, baggy/wrinkled clothing, tired posture, or messy backgrounds.',
    '- Every bullet in `strengths`, `drawbacks`, and `upgrades` MUST cite a concrete visual detail actually visible in this photo — zero generic filler.',
    '- Give 2–3 `strengths` (only genuine positives; if a photo is weak, say what actually saves it), 2–3 `drawbacks` (the exact things holding the score back right now), and 2–3 `upgrades` (specific, high-ROI changes with immediate payoff).',
    '- Ban vague AI compliments: "great vibes", "warm smile", "nice eyes", "you have potential", "confident aura", "stunning", "gorgeous", "10/10".',
    '',
    `5. Language & tone (${pack.englishName} / ${pack.nativeName}):`,
    `- ${pack.registerRule}`,
    `- ${RATER_LANGUAGE_CALIBRATION[lang]}`,
    `- Write ALL text fields (\`tierLabel\`, \`verdict\`, \`firstImpression\`, \`strengths\`, \`drawbacks\`, \`upgrades\`, \`refusalReason\`) cleanly in ${pack.nativeName} with zero accidental English mixing.`,
    '- `tierLabel`: crisp 2–3 word honest bracket (e.g. average, slightly above average, very attractive, held back by photo).',
    isDating
      ? '- `verdict`: crisp 2–4 word dating-app verdict (e.g. "Replace immediately", "Backup photo only", "Usable with crop", "Strong main photo").'
      : '- `verdict`: crisp 2–4 word overall takeaway (e.g. "Solid everyday look", "Easy +1.0 upgrade", "Bad photo, decent base", "Well put together").',
    '- `firstImpression`: 1–2 direct, honest sentences summarizing the real gut reaction in the first half-second.',
    '- Never use em-dashes (—).',
    '',
    '6. Return valid JSON matching the requested schema.',
  ].join('\n');

  const lines: string[] = [
    `Evaluation Mode: ${isDating ? 'Dating App Photo Audit' : 'Realistic Overall Look Rating'}`,
    `Output Language: ${pack.englishName} (${pack.nativeName})`,
  ];

  if (payload.context && payload.context.trim()) {
    lines.push(`Optional note from user: ${payload.context.trim()}`);
  }

  lines.push(
    'Examine the attached photo closely and return a realistic, uninflated bell-curve rating with concrete visual observations.',
  );

  return {
    systemInstruction,
    userPrompt: lines.join('\n\n'),
  };
}

function clampScore(value: unknown, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.round(Math.min(10, Math.max(0, num)) * 10) / 10;
}

function cleanBulletList(value: unknown, limit = 3): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim())
    .slice(0, limit);
}

export function parseRatingResponse(rawText: string | undefined): PhotoRatingResult {
  if (!rawText || !rawText.trim()) {
    throw new Error('The AI returned an empty rating. Please try again.');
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
    if (firstObj === -1 || lastObj <= firstObj) {
      throw new Error('The AI returned an unreadable rating. Please try again.');
    }
    try {
      parsed = JSON.parse(candidate.slice(firstObj, lastObj + 1));
    } catch {
      throw new Error('The AI returned an unreadable rating. Please try again.');
    }
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Unexpected rating response format. Please try again.');
  }

  const obj = parsed as Record<string, unknown>;
  const rawStatus = obj.status;
  const status: PhotoRatingResult['status'] =
    rawStatus === 'no_person' || rawStatus === 'underage' ? rawStatus : 'rated';

  if (status !== 'rated') {
    return {
      status,
      overallScore: 0,
      potentialScore: 0,
      tierLabel: '',
      verdict: '',
      firstImpression: '',
      categories: { face: 0, grooming: 0, style: 0, photo: 0 },
      strengths: [],
      drawbacks: [],
      upgrades: [],
      refusalReason:
        typeof obj.refusalReason === 'string' && obj.refusalReason.trim()
          ? obj.refusalReason.trim()
          : status === 'underage'
            ? 'Cannot rate photos of minors.'
            : 'No clear human face or person found in this photo.',
    };
  }

  const catObj =
    obj.categories && typeof obj.categories === 'object'
      ? (obj.categories as Record<string, unknown>)
      : {};

  const categories: PhotoRatingCategories = {
    face: clampScore(catObj.face, 5.0),
    grooming: clampScore(catObj.grooming, 5.0),
    style: clampScore(catObj.style, 5.0),
    photo: clampScore(catObj.photo, 5.0),
  };

  const overallScore = clampScore(
    obj.overallScore,
    Math.round(((categories.face + categories.grooming + categories.style + categories.photo) / 4) * 10) / 10,
  );
  const rawPotential = clampScore(obj.potentialScore, overallScore);
  const potentialScore = Math.max(overallScore, Math.min(10, rawPotential));

  return {
    status: 'rated',
    overallScore,
    potentialScore,
    tierLabel: typeof obj.tierLabel === 'string' ? obj.tierLabel.trim() : '',
    verdict: typeof obj.verdict === 'string' ? obj.verdict.trim() : '',
    firstImpression: typeof obj.firstImpression === 'string' ? obj.firstImpression.trim() : '',
    categories,
    strengths: cleanBulletList(obj.strengths),
    drawbacks: cleanBulletList(obj.drawbacks),
    upgrades: cleanBulletList(obj.upgrades),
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
  if (
    view === 'reply' ||
    view === 'opener' ||
    view === 'rater' ||
    view === 'coach' ||
    view === 'history'
  ) {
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
