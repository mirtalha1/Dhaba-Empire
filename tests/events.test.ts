import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EVENTS } from '../src/content/events.ts';
import { EVENT_LINES } from '../src/content/lines.ts';
import { packPrices } from '../src/rules/stock.ts';
import { festivalOn } from '../src/rules/calendar.ts';
import { eventOn, eventPeople, eventSlow, likesOn } from '../src/rules/events.ts';
import { eventOf, newGame, open, pricesOf, run, topUp, type Game } from '../src/rules/game.ts';

const days = Array.from({ length: 600 }, (_, i) => i + 1);

test('some mornings are out of the ordinary, the first week has its convoy and cricket, and every kind comes round', () => {
  for (const seed of [1, 7, 99]) {
    const on = days.filter((d) => eventOn(d, seed));
    assert.ok(on.length > days.length * 0.18 && on.length < days.length * 0.35, `${on.length}`);
    assert.ok(on.every((d) => d === 3 || d === 6 || (d > 6 && !festivalOn(d))));
    assert.equal(eventOn(3, seed)?.id, 'convoy');
    assert.equal(eventOn(6, seed)?.id, 'cricket');
    assert.deepEqual([...new Set(on.map((d) => eventOn(d, seed)!.id))].sort(), EVENTS.map((e) => e.id).sort());
    assert.ok(days.every((d) => eventOn(d, seed, 'anarkali')?.id !== 'convoy'));
    assert.ok(days.filter((d) => d < 106).every((d) => !eventOn(d, seed, 'anarkali', 100)));
  }
});

test('a day changes what is liked, a generator sees off a power cut, and a TV makes more of a match', () => {
  const by = Object.fromEntries(EVENTS.map((e) => [e.id, e]));
  assert.deepEqual(likesOn([3, 4, 3], by.convoy), [3, 5, 4]);
  assert.deepEqual(likesOn([3, 5, 4], by.convoy), [3, 5, 5]);
  assert.ok(eventSlow(by.bijli, []) > 1);
  assert.equal(eventSlow(by.bijli, ['generator']), 1);
  assert.ok(eventPeople(by.cricket, ['radio', 'tv']) > eventPeople(by.cricket, []));
  for (const e of EVENTS) assert.ok(EVENT_LINES[e.id].length >= 5);
});

test('the morning is traded as the day is', () => {
  const find = (id: string): Game => {
    const g = newGame(3, 0);
    g.day = days.find((d) => eventOn(d, 3)?.id === id)!;
    g.cash = 50000;
    return g;
  };
  for (const e of EVENTS) {
    const g = find(e.id);
    assert.equal(eventOf(g)?.id, e.id);
    topUp(g, 80);
    assert.ok(open(g));
    assert.equal(g.morning!.event, e.id);
    run(g, 1000);
    assert.equal(g.phase, 'done');
  }
  const petrol = find('petrol');
  assert.equal(pricesOf(petrol).patti, Math.round(packPrices(petrol.day, 3).patti * 1.12));
});
