// Mir: "add a tool tip or something that shows details of why 85 comig and why we can omly serve 56"
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { canServe, change, dayForecast, eventOf, newGame, weatherOf, whyComing, whyServe, type Game } from '../src/rules/game.ts';
import { THINGS } from '../src/content/economy.ts';

const stall = (seed: number, day: number, n = 8): Game => ({ ...newGame(seed, 0), day, cash: 9000, stars: day * 0.1, served: day * 40, steps: [4, 8], things: THINGS.slice(0, n).map((t) => t.id) }) as Game;

test('the lines behind "coming" add up to the number on the tile, on every sort of day', () => {
  const skies = new Set<string>(), events = new Set<string>();
  for (let seed = 1; seed <= 12; seed++) for (let day = 1; day <= 30; day++) {
    const g = stall(seed, day, (seed * day) % 14), lines = whyComing(g), all = lines.reduce((a, x) => a + x.n, 0);
    skies.add(weatherOf(g)); events.add(eventOf(g)?.id ?? '');
    assert.ok(Math.abs(Math.max(5, all) - dayForecast(g).stop) <= 3, `seed ${seed} day ${day}: ${all} against ${dayForecast(g).stop}`);
    assert.ok(lines.every((x) => x.label && x.n), JSON.stringify(lines));
  }
  assert.ok(skies.size >= 4 && events.size >= 5);
});

test('the smaller of hands and room is what can be served, and each way to serve more gives what it says', () => {
  for (let seed = 1; seed <= 10; seed++) for (const day of [2, 5, 9, 14, 20]) {
    const g = stall(seed, day, 5), w = whyServe(g);
    assert.equal(Math.min(w.pour, w.room), canServe(g));
    assert.ok(w.slowed.every((x) => x.n < 0) && w.help.every((x) => x.n > 0));
  }
  const g = stall(1, 5, 5), kettle = whyServe(g).help.find((x) => x.label.startsWith('Brass kettle'))!;
  assert.equal(canServe({ ...g, things: [...g.things, 'kettle'] }) - canServe(g), kettle.n);
});

test('neither gives the recipe away', () => {
  const said = new Set<string>();
  for (const patti of [1, 3, 5]) for (const milk of [1, 3, 5]) {
    const g = stall(2, 6);
    change(g, { ...g.settings, recipe: [milk, patti, 3] });
    said.add(JSON.stringify([whyComing(g), whyServe(g)]));
  }
  assert.equal(said.size, 1);
});
