import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BABA } from '../src/content/baba.ts';
import { answerBaba, answerSacks, babaDish, babaShare, babaStage, sacksAsked } from '../src/rules/baba.ts';
import { newGame, open, run, topUp, type Game } from '../src/rules/game.ts';

const stall = (day: number): Game => Object.assign(newGame(3, 0), { day, cash: 20000, stars: 4 });
const trade = (g: Game): void => { topUp(g, 200); assert.ok(open(g)); while (g.phase === 'open') run(g, 10); };
const nextMorning = (g: Game): void => { g.phase = 'before'; g.day++; };

test('word of him comes a day before he does, and nothing is sold until he is welcomed', () => {
  assert.equal(babaStage(stall(BABA.from - 1)), null);
  const g = stall(26);
  assert.equal(babaStage(g), 'rumour');
  trade(g);
  assert.equal(babaStage(g), 'rumour', 'still only word of him for the rest of that day');
  assert.equal(g.report!.baba, undefined);
  nextMorning(g);
  assert.equal(babaStage(g), 'waiting');
  assert.ok(answerBaba(g, false));
  assert.equal(babaStage(g), 'waiting', 'he waits for you');
  assert.ok(answerBaba(g, true));
  assert.equal(babaStage(g), 'here');
  assert.equal(babaStage({ ...g, city: 'lahore' }), null);
});

test('his share comes into the box, and adds up', () => {
  const g = stall(26);
  g.baba = { told: 25, in: true };
  trade(g);
  const r = g.report!;
  assert.ok((r.baba ?? 0) > 0);
  assert.equal(r.baba! % babaDish(26).share, 0);
  assert.equal(r.before - r.bought + r.took + r.tips + (r.reward ?? 0) + (r.other ?? 0) + (r.repaid ?? 0) - (r.power ?? 0) - (r.wire ?? 0) + (r.rusks ?? 0) + r.baba! - r.gas - r.lent, r.after);
});

test('going halves on a season’s sacks costs money and makes his share bigger until the season turns', () => {
  const g = stall(21);
  g.baba = { told: 20, in: true };
  assert.ok(sacksAsked(g));
  const before = babaShare(g);
  assert.ok(answerSacks(g, true));
  assert.equal(g.cash, 20000 - BABA.stake);
  assert.equal(babaShare(g), Math.round(before * BABA.halves));
  assert.equal(sacksAsked(g), false);
  g.day = 31;
  assert.ok(sacksAsked(g), 'a new season, new sacks');
  assert.equal(babaShare(g), babaDish(31).share);
  trade(g);
  nextMorning(g);
  assert.equal(sacksAsked(g), false, 'not answered before opening, they were left to him');
});
