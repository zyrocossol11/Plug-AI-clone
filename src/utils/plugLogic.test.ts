import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAndroidAssetLinks,
  buildCoachSystemInstruction,
  buildGenerationPrompt,
  buildRaterPrompt,
  createHistoryEntry,
  detectInstallPlatform,
  extractSharedTextFromParams,
  formatRelativeTime,
  inferTextLanguage,
  parseDataUrlImage,
  parseInitialView,
  parseRatingResponse,
  parseRepliesResponse,
  validateGenerateInput,
  validateRateInput,
} from './plugLogic';
import { detectPreferredLanguage } from './i18n';

test('validateGenerateInput rejects empty text and empty image', () => {
  const res = validateGenerateInput({ messageText: '   ', imageBase64: '' });
  assert.equal(res.valid, false);
  assert.match(res.error ?? '', /screenshot or paste/i);
});

test('validateGenerateInput accepts text-only or image-only input', () => {
  assert.equal(validateGenerateInput({ messageText: 'Hey there' }).valid, true);
  assert.equal(validateGenerateInput({ imageBase64: 'abc123' }).valid, true);
});

test('validateGenerateInput rejects overly long message text', () => {
  const longText = 'a'.repeat(4001);
  const res = validateGenerateInput({ messageText: longText });
  assert.equal(res.valid, false);
  assert.match(res.error ?? '', /too long/i);
});

test('buildGenerationPrompt includes tone, refinement, and context', () => {
  const prompt = buildGenerationPrompt({
    mode: 'opener',
    tone: 'Witty',
    messageText: 'Loves sourdough and hiking',
    context: 'Keep it under 15 words',
    refinement: 'Shorter',
  });
  assert.match(prompt.systemInstruction, /opening lines/i);
  assert.match(prompt.userPrompt, /Requested Tone: Witty/);
  assert.match(prompt.userPrompt, /shorter/i);
  assert.match(prompt.userPrompt, /Keep it under 15 words/);
});

test('parseRepliesResponse handles markdown fenced JSON and limits to 3 items', () => {
  const raw = '```json\n{"replies":[{"label":"Playful","text":"Only if we split a pie","reason":"Invites a date"},{"label":"Bold","text":"Bold claim","reason":"Direct"},{"label":"Chill","text":"Fair enough","reason":"Easygoing"},{"label":"Extra","text":"Fourth","reason":"Extra"}]}\n```';
  const replies = parseRepliesResponse(raw);
  assert.equal(replies.length, 3);
  assert.equal(replies[0].label, 'Playful');
  assert.equal(replies[0].text, 'Only if we split a pie');
});

test('parseRepliesResponse extracts JSON even with leading prose', () => {
  const raw = 'Here are three options:\n{"replies":[{"label":"Warm","text":"Would love to grab coffee","reason":"Friendly"}]}\nHope that helps!';
  const replies = parseRepliesResponse(raw);
  assert.equal(replies.length, 1);
  assert.equal(replies[0].label, 'Warm');
});

test('parseDataUrlImage extracts mimeType and base64 safely', () => {
  const parsed = parseDataUrlImage('data:image/png;base64,iVBORw0KGgo=');
  assert.deepEqual(parsed, { mimeType: 'image/png', base64: 'iVBORw0KGgo=' });
  assert.equal(parseDataUrlImage('data:text/plain;base64,SGVsbG8='), null);
});

test('createHistoryEntry truncates long previews and preserves metadata', () => {
  const entry = createHistoryEntry({
    mode: 'reply',
    tone: 'Confident',
    messageText: 'x'.repeat(150),
    hasImage: false,
    replies: [{ label: 'Direct', text: 'Let us grab coffee Thursday.', reason: 'Clear plan' }],
    now: 1700000000000,
  });
  assert.equal(entry.inputPreview.length, 110);
  assert.ok(entry.inputPreview.endsWith('...'));
  assert.equal(entry.tone, 'Confident');
});

test('formatRelativeTime formats minutes, hours, and days cleanly', () => {
  const base = 1_700_000_000_000;
  assert.equal(formatRelativeTime(base - 20_000, base), 'Just now');
  assert.equal(formatRelativeTime(base - 5 * 60_000, base), '5m ago');
  assert.equal(formatRelativeTime(base - 3 * 3_600_000, base), '3h ago');
  assert.equal(formatRelativeTime(base - 2 * 86_400_000, base), '2d ago');
});

test('detectInstallPlatform distinguishes android, ios, and desktop', () => {
  assert.equal(
    detectInstallPlatform('Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36'),
    'android',
  );
  assert.equal(
    detectInstallPlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'),
    'ios',
  );
  assert.equal(
    detectInstallPlatform('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36'),
    'desktop',
  );
});

test('parseInitialView accepts valid launcher shortcut views only', () => {
  assert.equal(parseInitialView('?view=opener'), 'opener');
  assert.equal(parseInitialView('?view=coach'), 'coach');
  assert.equal(parseInitialView('?view=unknown'), null);
  assert.equal(parseInitialView(''), null);
});

test('extractSharedTextFromParams combines unique shared fields', () => {
  assert.equal(extractSharedTextFromParams('?text=ignored'), '');
  assert.equal(
    extractSharedTextFromParams('?shared=1&text=Want+coffee+Friday%3F&url=https://example.com'),
    'Want coffee Friday?\nhttps://example.com',
  );
  assert.equal(
    extractSharedTextFromParams('?shared=1&text=Check+https://example.com&url=https://example.com'),
    'Check https://example.com',
  );
});

test('buildAndroidAssetLinks outputs valid Digital Asset Links statement', () => {
  assert.deepEqual(buildAndroidAssetLinks(undefined, 'AA:BB'), []);
  assert.deepEqual(buildAndroidAssetLinks('com.plug.app', '   '), []);
  assert.deepEqual(buildAndroidAssetLinks(' com.plug.app ', 'AA:BB, CC:DD, '), [
    {
      relation: ['delegate_permission/common.handle_all_urls'],
      target: {
        namespace: 'android_app',
        package_name: 'com.plug.app',
        sha256_cert_fingerprints: ['AA:BB', 'CC:DD'],
      },
    },
  ]);
});

test('detectPreferredLanguage honors saved choice and browser locale', () => {
  assert.equal(detectPreferredLanguage('tr', ['en-US']), 'tr');
  assert.equal(detectPreferredLanguage(null, ['tr-TR', 'en-US']), 'tr');
  assert.equal(detectPreferredLanguage(null, ['pt-BR']), 'pt');
  assert.equal(detectPreferredLanguage(null, ['ja-JP']), 'en');
});

test('inferTextLanguage detects Turkish (with or without diacritics), Arabic, and Russian', () => {
  assert.equal(inferTextLanguage('beni ghostladın sandım ya'), 'tr');
  assert.equal(inferTextLanguage('naber cidden bulusalim mi'), 'tr');
  assert.equal(inferTextLanguage('فكرتك اختفيت'), 'ar');
  assert.equal(inferTextLanguage('я уж думала ты пропал'), 'ru');
  assert.equal(inferTextLanguage('want coffee friday?'), null);
});

test('buildGenerationPrompt and buildCoachSystemInstruction inject native Turkish pack', () => {
  const gen = buildGenerationPrompt({
    mode: 'reply',
    tone: 'Playful',
    language: 'tr',
    messageText: 'bela gibi duruyorsun',
  });
  assert.match(gen.systemInstruction, /Turkish \(Türkçe\)/);
  assert.match(gen.systemInstruction, /Ters Köşe/);
  assert.match(gen.systemInstruction, /Kulağa bir plan gibi geliyor/);

  // Auto-inferred Turkish even when UI language is English
  const autoTr = buildGenerationPrompt({
    mode: 'reply',
    tone: 'Confident',
    language: 'en',
    messageText: 'yarın kahve içelim mi',
  });
  assert.match(autoTr.systemInstruction, /Turkish \(Türkçe\)/);

  const coachTr = buildCoachSystemInstruction('tr');
  assert.match(coachTr, /Türkçe/);
});

test('validateRateInput requires an image and bounds note length', () => {
  assert.equal(validateRateInput({ imageBase64: '' }).valid, false);
  assert.equal(validateRateInput({ imageBase64: 'abc123' }).valid, true);
  assert.equal(validateRateInput({ imageBase64: 'abc123', context: 'x'.repeat(601) }).valid, false);
});

test('buildRaterPrompt enforces person-only anti-bias face+body rubric and Turkish localization', () => {
  const tr = buildRaterPrompt({ mode: 'dating', language: 'tr', context: 'Gerçekçi yorum' });
  assert.match(tr.systemInstruction, /CALIBRATED PERCENTILE SCALE/);
  assert.match(tr.systemInstruction, /TOP ~5%/);
  assert.match(tr.systemInstruction, /MODEL-TYPES/);
  assert.match(tr.systemInstruction, /DO NOT RATE THE PHOTO/);
  assert.match(tr.systemInstruction, /BODY & PHYSIQUE RUBRIC/);
  assert.match(tr.systemInstruction, /FOR MEN/);
  assert.match(tr.systemInstruction, /FOR WOMEN/);
  assert.match(tr.systemInstruction, /bodyVisible/);
  assert.match(tr.systemInstruction, /Türkçe/);
});

test('parseRatingResponse clamps scores, handles bodyVisible and refusals, and parses fenced JSON', () => {
  const rated = parseRatingResponse(
    '```json\n{"status":"rated","bodyVisible":true,"overallScore":7.44,"potentialScore":6.2,"tierLabel":"Top 10%","verdict":"Balanced","firstImpression":"Balanced face and frame.","categories":{"harmony":7.5,"features":7.3,"skinAndHair":7.2,"body":7.6,"appeal":11.5},"strengths":["Good posture","a","b","c"],"drawbacks":["Mild under-eye shadows"],"upgrades":["Build upper back"]}\n```',
  );
  assert.equal(rated.status, 'rated');
  assert.equal(rated.bodyVisible, true);
  assert.equal(rated.overallScore, 7.4);
  assert.equal(rated.potentialScore, 7.4);
  assert.equal(rated.categories.body, 7.6);
  assert.equal(rated.categories.appeal, 10);
  assert.equal(rated.strengths.length, 3);

  const headshot = parseRatingResponse(
    '{"status":"rated","bodyVisible":false,"overallScore":6.2,"potentialScore":6.8,"tierLabel":"Above average","verdict":"Clean face","firstImpression":"Balanced.","categories":{"harmony":6.3,"features":6.2,"skinAndHair":6.1,"body":7.9,"appeal":6.2},"strengths":["Good eyes"],"drawbacks":["Flat hair"],"upgrades":["Add volume"]}',
  );
  assert.equal(headshot.bodyVisible, false);
  assert.equal(headshot.categories.body, 0);

  const refused = parseRatingResponse(
    '{"status":"no_person","bodyVisible":false,"overallScore":8,"potentialScore":9,"tierLabel":"","verdict":"","firstImpression":"","categories":{"harmony":0,"features":0,"skinAndHair":0,"body":0,"appeal":0},"strengths":[],"drawbacks":[],"upgrades":[],"refusalReason":"That looks like a coffee mug."}',
  );
  assert.equal(refused.status, 'no_person');
  assert.equal(refused.bodyVisible, false);
  assert.equal(refused.overallScore, 0);
  assert.equal(refused.refusalReason, 'That looks like a coffee mug.');
  assert.equal(parseInitialView('?view=rater'), 'rater');
});

