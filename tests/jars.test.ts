import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newGame, open, run, type Game } from '../src/rules/game.ts';
import { jarsShown } from '../src/rules/larder.ts';

// Mir: "cake rush and snack packs dont reduce despite sales"
test('the jar and the strips are drawn emptier as they are sold from', () => {
  const things = ['rusks', 'packets'];
  assert.deepEqual(jarsShown(things, { rusk: 10, packet: 12 }), ['rusk-left:6', 'packet-left:6']);
  assert.deepEqual(jarsShown(things, { rusk: 5, packet: 0 }), ['rusk-left:3', 'packet-left:0']);
  // with two packs in the morning, selling from the second still shows
  assert.deepEqual(jarsShown(things, { rusk: 14, packet: 18 }, { rusk: 20, packet: 24 }), ['rusk-left:5', 'packet-left:5']);
  assert.deepEqual(jarsShown([], { rusk: 10 }), []);
});

test('a day of sales leaves less to draw than it opened with', () => {
  const g: Game = { ...newGame(5, 0), day: 12, things: ['rusks', 'packets'], cash: 5000 };
  assert.ok(open(g));
  const opened = g.morning!.opened!.larder, start = jarsShown(g.things, g.morning!.larder!, opened);
  while (g.phase === 'open') run(g, 10);
  assert.ok(g.morning!.tally.snacks! > 0);
  assert.notDeepEqual(jarsShown(g.things, g.larder!, opened), start);
});
