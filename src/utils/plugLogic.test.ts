import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGenerationPrompt,
  createHistoryEntry,
  formatRelativeTime,
  parseDataUrlImage,
  parseRepliesResponse,
  validateGenerateInput,
} from './plugLogic';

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
