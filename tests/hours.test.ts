import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CUP_LINES, GUR_LINES, HAPPY_LINES } from '../src/content/lines.ts';
import { hourAt } from '../src/rules/day.ts';
import { advance, linesAt, openMorning, usualStall, type Settings } from '../src/rules/morning.ts';

const noon = [HAPPY_LINES, CUP_LINES[2][1], GUR_LINES[1]] as const;

test('the morning words are kept before noon and dropped from noon on', () => {
  for (const lines of noon) {
    const early = linesAt(lines, 11.9), late = linesAt(lines, 12);
    assert.ok(lines.some((line) => line.startsWith('Subah ')));
    assert.deepEqual(early, lines);
    assert.ok(late.every((line) => !line.startsWith('Subah ')));
    assert.ok(late.length >= 4);
  }
});

test('a full day says the morning words before noon and never from noon on', () => {
  const sweet: Settings = { recipe: [3, 4, 6], price: 50 };
  let morning = 0, afternoon = 0, lateWord = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const m = openMorning(seed, { ...usualStall(3), seconds: 240, from: 6, until: 18 }, sweet);
    while (!m.done) {
      for (const h of advance(m, 0.1)) {
        if (h.type !== 'said') continue;
        const text = m.customers.find((c) => c.id === h.id)!.says!.text;
        if (hourAt(m, m.time) >= 12) {
          afternoon++;
          if (text.startsWith('Subah ')) lateWord++;
        } else if (text.startsWith('Subah ')) morning++;
      }
    }
    assert.ok(m.tally.grumbles[2][1] > 0);
  }
  assert.ok(morning > 0, 'no morning line was said before noon');
  assert.ok(afternoon > 0, 'nothing was said from noon on');
  assert.equal(lateWord, 0, 'a morning line was said from noon on');
});
