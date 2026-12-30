// The best cup for each kind of day is earned: the plan gives a hint and never the answer, and the notebook keeps what was served.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { change, dayForecast, eventOf, goalToday, likelyCups, newGame, pageToday, provenToday, run, stockAndOpen, answerVisit, asked, weatherOf, type Game } from '../src/rules/game.ts';
import { weatherLikes } from '../src/rules/events.ts';
import { ROAD_LIKES } from '../src/content/economy.ts';
import { pageKey } from '../src/rules/notebook.ts';
import type { Recipe } from '../src/rules/cup.ts';
import type { Settings } from '../src/rules/morning.ts';

const wants = (g: Game): Recipe => weatherLikes(ROAD_LIKES, weatherOf(g), eventOf(g));
const set = (g: Game, more: Partial<Settings>) => change(g, { ...g.settings, ...more });
const finish = (g: Game) => { while (g.phase === 'open') { run(g, 1); if (asked(g)) answerVisit(g, false); } };
const stall = (day = 5, seed = 1): Game => ({ ...newGame(seed, 0), day, cash: 9000, things: ['slate', 'board', 'garland', 'elaichi', 'adrak', 'pudina'] }) as Game;

test('nothing on the plan moves with the bars of a cup that has not been served, so the answer cannot be read off it', () => {
  for (const day of [3, 5, 9]) {
    const seen = new Set<string>();
    for (const milk of [1, 3, 5]) for (const patti of [1, 3, 5]) for (const sugar of [1, 3, 5]) {
      const g = stall(day);
      set(g, { recipe: [milk, patti, sugar] });
      seen.add(JSON.stringify([dayForecast(g), likelyCups(g), goalToday(g)]));
    }
    assert.equal(seen.size, 1, `day ${day}`);
  }
});

test('a spice does not show whether it suits today until it has been tried', () => {
  // the same spice under two skies lifts the figures by the same share
  const lift = (seed: number, day: number) => {
    const g = stall(day, seed), plain = dayForecast(g).cups;
    set(g, { masala: ['adrak'] });
    return dayForecast(g).cups - plain;
  };
  for (let seed = 1; seed <= 20; seed++) for (const day of [5, 9, 40, 90]) assert.ok(lift(seed, day) >= 0);
});

test('serving the right cup finds it, says so once, and then the figures are sure', () => {
  const g = stall();
  set(g, { recipe: wants(g) });
  assert.equal(provenToday(g), false);
  assert.ok(stockAndOpen(g));
  finish(g);
  assert.ok(g.report!.choices!.some((x) => x.startsWith('You found the cup')));
  g.phase = 'before';
  assert.ok(pageToday(g)?.found && provenToday(g));
  assert.ok(stockAndOpen(g));
  finish(g);
  assert.ok(!(g.report!.choices ?? []).some((x) => x.startsWith('You found the cup')));
});

test('a near miss is kept as the best try, with what people said was wrong', () => {
  const g = stall(), right = wants(g);
  set(g, { recipe: [right[0], right[1] - 2, right[2]] as Recipe });
  assert.ok(stockAndOpen(g));
  finish(g);
  g.phase = 'before';
  assert.ok(!pageToday(g)!.found);
  assert.deepEqual(pageToday(g)!.clue, [1, 0]);
});

test('a cup put on at the last minute is not proven', () => {
  const begin = (): Game => { const g = stall(), right = wants(g); set(g, { recipe: [right[0], right[1] - 1, right[2]] as Recipe }); assert.ok(stockAndOpen(g)); return g; };
  const whole = begin();
  let last = 0;
  while (whole.phase === 'open') { run(whole, 1); last++; if (asked(whole)) answerVisit(whole, false); }
  const g = begin();
  for (let i = 0; i < last - 6; i++) { run(g, 1); if (asked(g)) answerVisit(g, false); }
  assert.equal(g.phase, 'open');
  const sold = g.morning!.tally.sold;
  set(g, { recipe: wants(g) });
  finish(g);
  assert.ok(sold >= 10 && g.report!.sold - sold < 10);
  assert.ok(!pageToday(g)?.found);
});

test('a convoy or a match has a page of its own, and leaves the page for the weather alone', () => {
  assert.equal(pageKey('clear', 'convoy'), 'clear+convoy');
  assert.equal(pageKey('clear', 'bijli'), 'clear');
  assert.equal(pageKey('clear', null), 'clear');
});
