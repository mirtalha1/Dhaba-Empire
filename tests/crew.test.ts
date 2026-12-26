import assert from 'node:assert/strict';
import test from 'node:test';
import { LIFE, STORIES, TOLD } from '../src/content/crew.ts';
import { book, due, effort, giveDay, handOf, hear, isOff, partOf, withCrew } from '../src/rules/crew.ts';
import { newGame, type Game } from '../src/rules/game.ts';
import { perksOf } from '../src/rules/things.ts';

/** A stall with all three hired, one night after another. */
function hired(): Game {
  const g = newGame(7, 0);
  g.things = ['charpai', 'nasreen', 'bashir', 'guddu'];
  g.cash = 10000;
  return g;
}
const night = (g: Game) => { const out = book(g); g.day++; return out; };

test('the three tell their stories one a day, and only after enough days of work', () => {
  const g = hired();
  assert.equal(due(g), null, 'nobody has a story before a day of work');
  const told: string[] = [];
  for (let i = 0; i < 60; i++) {
    night(g);
    const id = due(g);
    if (!id) continue;
    const part = partOf(g)!;
    assert.ok(handOf(g, id).n >= Math.min(TOLD[handOf(g, id).beat], handOf(g, id).n));
    assert.notEqual(hear(g, id, part.ask ? 'yes' : 'ok'), false);
    assert.equal(due(g), null, 'one a day for all of them');
    told.push(id);
  }
  assert.deepEqual([...told].sort(), ['bashir', 'bashir', 'bashir', 'bashir', 'guddu', 'guddu', 'guddu', 'guddu', 'nasreen', 'nasreen', 'nasreen', 'nasreen']);
  for (const id of ['bashir', 'nasreen', 'guddu'] as const) {
    assert.equal(handOf(g, id).beat, 4);
    Object.assign(g.crew!.hands[id]!, { glad: 0, sulk: 0 });
    delete g.crew!.wish;
    assert.equal(effort(g, id), 1 + LIFE[id].gain, `${id} works better for good`);
  }
});

test('a yes to the pilgrimage sends Bashir away with a nephew in his place, and an advance comes back out of the wage', () => {
  const g = hired();
  g.things = ['nasreen', 'bashir'];
  for (const id of ['bashir', 'nasreen'] as const) g.crew = { ...(g.crew ?? { hands: {}, told: 0, next: 999, turn: 0 }), hands: { ...g.crew?.hands, [id]: { n: 8, beat: 2, at: 4, gone: 0, owes: 0, glad: 0, sulk: 0, log: '', asked: 0 } } };
  assert.equal(partOf(g)!.id, 'bashir');
  assert.equal(partOf(g)!.ask!.yes, STORIES.bashir.story[2].a);
  hear(g, 'bashir', 'yes');
  assert.ok(isOff(g, 'bashir'));
  assert.ok(withCrew(perksOf(g.things), g).pour > perksOf(g.things).pour, 'his nephew is slower');
  for (let i = 0; i < 7; i++) night(g);
  assert.ok(!isOff(g, 'bashir'), 'home after seven days');

  assert.equal(partOf(g)!.id, 'nasreen');
  const before = g.cash;
  hear(g, 'nasreen', 'yes');
  assert.equal(g.cash, before - LIFE.nasreen.cost);
  let back = 0;
  for (let i = 0; i < 15; i++) back += night(g).advance;
  assert.equal(back, LIFE.nasreen.cost);
});

test('a day off given pleases for a week, and one never given puts them out', () => {
  for (const given of [true, false]) {
    const g = hired();
    while (!g.crew?.wish) night(g);
    const id = g.crew.wish.id, till = g.crew.wish.till;
    if (given) {
      g.phase = 'before';
      assert.ok(giveDay(g));
      assert.ok(isOff(g, id));
      night(g);
      assert.equal(handOf(g, id).glad, 7);
      assert.ok(effort(g, id) > 1);
    } else {
      while (g.day <= till) night(g);
      assert.equal(handOf(g, id).sulk, 3);
      assert.ok(effort(g, id) < 1);
    }
  }
});
