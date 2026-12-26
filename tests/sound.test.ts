import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readWishes, TUNE_NAMES } from '../src/sound/sound.ts';
import { TUNES } from '../src/sound/music.ts';

test('sound starts on, and a saved choice is kept', () => {
  assert.deepEqual(readWishes(null), { music: true, effects: true, tune: null });
  assert.deepEqual(readWishes('{"music":false,"tune":"rain"}'), { music: false, effects: true, tune: 'rain' });
  assert.deepEqual(readWishes('{"tune":"disco","effects":"no"}'), { music: true, effects: true, tune: null });
  assert.deepEqual(readWishes('not json'), { music: true, effects: true, tune: null });
});

test('every tune on the radio exists', () => {
  assert.deepEqual(TUNE_NAMES.map((t) => t.id).sort(), Object.keys(TUNES).sort());
});
