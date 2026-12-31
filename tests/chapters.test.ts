import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PEOPLE, WHO } from '../src/content/characters.ts';
import { THINGS } from '../src/content/economy.ts';
import { advanceChapter, answer, buyThing, canAdvance, chapterOf, goals, newGame, priceOfThing, pricesOf } from '../src/rules/game.ts';
import { guestsFor } from '../src/rules/people.ts';
import { offered } from '../src/rules/things.ts';
import { parse } from '../src/save.ts';
import { week } from '../tools/players.ts';

const second = (): string[] => THINGS.filter((t) => 'ch' in t && t.ch === 2).map((t) => t.id);

test('a chapter is left only when every goal is met and the player says so', () => {
  const g = newGame(1, 0);
  assert.equal(chapterOf(g), 1);
  assert.equal(advanceChapter(g), false);
  g.served = 1200;
  g.stars = 2.4;
  g.things = THINGS.slice(0, 18).map((t) => t.id);
  assert.ok(goals(g).every((x) => x.done));
  assert.ok(canAdvance(g));
  g.day = 24;
  assert.ok(advanceChapter(g));
  assert.equal(chapterOf(g), 2);
  assert.ok(!canAdvance(g));
});

test('the second chapter’s things all come as it begins, and not before', () => {
  assert.ok(!offered([], 60).some((t) => second().includes(t.id)));
  assert.ok(!offered([], 39, { since: [40] }).some((t) => second().includes(t.id)));
  assert.ok(offered([], 40, { since: [40] }).some((t) => t.id === 'charpai2'));
  // the brick room is built when the chapter begins, and is never for sale
  assert.ok(!offered([], 40, { since: [40] }).some((t) => (t.id as string) === 'pakka'));
  // what needs the brick room waits for it
  assert.ok(!offered(['chhappar'], 50, { since: [40] }).some((t) => t.id === 'samovar'));
  assert.ok(offered(['pakka'], 50, { since: [40] }).some((t) => t.id === 'samovar'));
});

test('the four later people wait for their chapter', () => {
  const g = newGame(3, 0);
  const come = (since: number[]) => new Set(Array.from({ length: 12 }, (_, i) => guestsFor(g.people, 40 + i, 7, since)).flat().map((x) => x.who));
  assert.deepEqual([...come([])].sort(), ['amma', 'master']);
  assert.deepEqual([...come([30])].sort(), ['amma', 'master', 'painter', 'shabana']);
  assert.equal(come([30, 35]).size, WHO.filter((w) => !PEOPLE[w].city).length);
});

test('every scene that asks has both endings', () => {
  for (const who of WHO) {
    const scenes = PEOPLE[who].scenes, asked = scenes.filter((s) => s.ask);
    for (const s of asked) assert.ok(scenes.some((t) => t.ifNo?.of === s.id), `${who} ${s.id}`);
  }
});

test('Gul Khan’s bag: borrowing brings money now, and it is paid back at the wedding', () => {
  const g = newGame(1, 0);
  g.cash = 1000;
  Object.assign(g.people.gul, { scene: 3, pending: true });
  assert.ok(answer(g, 'gul', 'no'));
  assert.equal(g.cash, 9000);
  Object.assign(g.people.gul, { scene: 4, pending: true });
  assert.ok(answer(g, 'gul', 'ok'));
  assert.equal(g.cash, 1000);
});

test('Gul Khan’s thanks and Ustaad Yaqub’s come off what is paid', () => {
  const g = newGame(1, 0);
  const was = pricesOf(g).patti;
  Object.assign(g.people.gul, { scene: 4, answers: { bag: 'yes' } });
  assert.ok(pricesOf(g).patti < was);
  Object.assign(g.people.painter, { scene: 4, answers: { glasses: 'yes' } });
  g.cash = 200;
  assert.equal(priceOfThing(g, 'garland'), 120);
  assert.ok(buyThing(g, 'garland'));
  assert.equal(g.cash, 80);
});

test('a stall saved before the chapters keeps all it had and meets the new people as strangers', () => {
  const old = newGame(1, 0) as unknown as Record<string, any>;
  delete old.served;
  delete old.since;
  delete old.people.painter;
  old.day = 20;
  old.people.master.met = 3;
  const g = parse(JSON.stringify(old));
  assert.ok(g && g !== 'newer');
  assert.equal(g.people.master.met, 3);
  assert.equal(g.people.painter.met, 0);
  assert.equal(g.served, 19 * 38);
  assert.equal(chapterOf(g), 1);
});

test('a player who keeps at it reaches the third chapter, and never goes broke', () => {
  for (const seed of [1, 2]) {
    const y = week(seed, { recipe: [3, 4, 3], price: 55 }, 75);
    for (const d of y.days) {
      assert.ok(d.after >= 0, `day ${d.day}`);
      const extra = (d.rusks ?? 0) + (d.snacks ?? 0) + (d.pakora ?? 0) + (d.lassi ?? 0) + (d.pink ?? 0) + (d.naan ?? 0) + (d.baba ?? 0) + Object.values(d.sides ?? {}).reduce((a, v) => a + v, 0) + (d.extra ?? 0) - (d.spice ?? 0) - (d.wage ?? 0);
      assert.equal(d.before - (d.fitted ?? 0) - d.bought + d.took + d.tips + (d.reward ?? 0) + (d.other ?? 0) + (d.repaid ?? 0) + (d.trays?.paid ?? 0) - (d.potted ?? 0) - (d.kameti?.paid ?? 0) + (d.kameti?.got ?? 0) - (d.power ?? 0) - (d.wire ?? 0) + extra - d.gas - d.lent, d.after, `day ${d.day}`);
    }
    assert.ok(y.things.includes('hall'), 'reaches the family hall');
  }
});
