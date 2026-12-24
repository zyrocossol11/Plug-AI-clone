import test from 'node:test';
import assert from 'node:assert/strict';
import { buildModelFallbackChain } from './createApp';

test('buildModelFallbackChain pairs gemini-4-hydrogen and gemini-3.5-flash-lite without gemini-helium', () => {
  const raterChain = buildModelFallbackChain('gemini-4-hydrogen', false);
  assert.deepEqual(raterChain, ['gemini-4-hydrogen', 'gemini-3.5-flash-lite']);

  const defaultChain = buildModelFallbackChain('gemini-3.5-flash-lite', false);
  assert.deepEqual(defaultChain, ['gemini-3.5-flash-lite', 'gemini-4-hydrogen']);

  const overrideChain = buildModelFallbackChain('gemini-4-hydrogen', true);
  assert.deepEqual(overrideChain, ['gemini-4-hydrogen', 'gemini-4-hydrogen']);

  for (const chain of [raterChain, defaultChain, overrideChain]) {
    assert.equal(chain.includes('gemini-helium'), false);
  }
});
