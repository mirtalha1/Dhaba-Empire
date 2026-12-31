// Week 2, days 8 to 14. Mir's choices on 31 December: step aside and wait; hiring pays once you're busy; one big thing to
// save for; the same kind of day two in a row at most.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answerVisit, asked, buyThing, dayForecast, eventOf, expectedGiveUps, newGame, nextDay, offeredNow, run, stockAndOpen, stockQuote, weatherOf, type Game } from '../src/rules/game.ts';
import { ASIDE } from '../src/rules/morning.ts';
import { weatherLikes } from '../src/rules/events.ts';
import { ROAD_LIKES } from '../src/content/economy.ts';
import { BUSY, bigNext, nextBuy, saveFor } from '../src/rules/shop.ts';
import { SAME_RUN, weatherFor } from '../src/rules/weather.ts';
import { festivalOn } from '../src/rules/calendar.ts';
import { STORIES } from '../src/content/crew.ts';
import { panelHtml, type View } from '../src/screens/panel.ts';

const view = (g: Game): View => ({
  g, tab: 'today', shop: 'stall', aisle: 'chai', trying: null, reading: false, changing: false, closing: false,
  erasing: false, person: null, said: null, looking: false, moving: null, visiting: false, hurry: false, earned: null,
});
const stall = (seed: number, things: string[], more: Partial<Game> = {}): Game => ({ ...newGame(seed, 0), day: 9, cash: 9000, stars: 1, served: 330, steps: [4, 7], things, ...more }) as Game;
const best = (g: Game) => { g.settings = { ...g.settings, recipe: weatherLikes(ROAD_LIKES, weatherOf(g), eventOf(g)), price: 50 }; };
const play = (g: Game, each?: () => void) => { assert.ok(stockAndOpen(g)); while ((g.phase as string) === 'open') { run(g, 0.5); each?.(); if (asked(g)) answerVisit(g, false); } };
const FEW = ['slate', 'matka', 'sacking', 'rusks', 'bench', 'tarpal'], MANY = [...FEW, 'packets', 'board', 'charpai', 'bench2', 'nasreen'];

test('somebody whose only place is beside a stranger steps aside, and mostly gets a cup', () => {
  let stood = 0, got = 0, most = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const g = stall(seed, MANY), seen = new Set<number>(), cup = new Set<number>();
    best(g);
    play(g, () => {
      const all = g.morning?.customers ?? [];
      most = Math.max(most, all.filter((c) => c.aside).length);
      for (const c of all) { if (c.aside) { seen.add(c.id); assert.equal(c.place, null); } if (seen.has(c.id) && c.served) cup.add(c.id); }
    });
    stood += seen.size; got += cup.size;
  }
  assert.ok(stood > 40, `${stood} stepped aside`);
  assert.ok(got > stood * 0.5, `${got} of ${stood} got a cup`);
  assert.ok(most <= ASIDE);
});

test('hands lose a little on a quiet stall and earn well over their wage on a busy one', () => {
  const week = (things: string[], stars: number) => {
    let made = 0;
    for (let seed = 1; seed <= 16; seed++) { const g = stall(seed, things, { stars, day: 8 }), before = g.cash; for (let i = 0; i < 5; i++) { best(g); play(g); nextDay(g); } made += g.cash - before; }
    return made / 16 / 5;
  };
  const quiet = week(FEW, 0.6), busy = week(MANY, 1.8);
  for (const id of ['bashir', 'guddu']) {
    assert.ok(week([...FEW, id], 0.6) < quiet, `${id} on a quiet stall`);
    assert.ok(week([...MANY, id], 1.8) > busy + 150, `${id} on a busy stall`);
  }
});

test('hands are put forward only once people are leaving the line', () => {
  const few = stall(3, ['slate', 'matka', 'sacking', 'rusks', 'board', 'packets', 'bench', 'charpai', 'nasreen'], { stars: 0, cash: 9000 });
  assert.ok(expectedGiveUps(few) < BUSY && !['guddu', 'bashir', 'kettle'].includes(nextBuy(few)!.id), nextBuy(few)!.id);
  let busy = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const many = stall(seed, [...few.things], { stars: 2.5, day: 13 });
    best(many);
    if (expectedGiveUps(many) < BUSY) continue;
    busy++;
    assert.ok(['guddu', 'tarpal'].includes(nextBuy(many)!.id), nextBuy(many)!.id);
  }
  assert.ok(busy > 5, `${busy} busy mornings`);
});

test('electricity is the big thing to save for in week 2, and nothing small is put before it once it is next', () => {
  const g = stall(1, FEW, { cash: 3000 });
  assert.equal(bigNext(g)!.id, 'meter');
  assert.match(panelHtml(view(g)), /Save for: An electricity meter<small>You stay open till eleven at night/);
  saveFor(g, 'meter');
  assert.equal(g.saving, 'meter');
  assert.equal(bigNext(g), undefined, 'not named twice');
  assert.ok(!offeredNow(g).some((t) => t.id === 'meter'), 'it hangs from a roof');
  assert.equal(bigNext(stall(1, FEW, { day: 5, steps: [4], cash: 3000 })), undefined, 'not in week 1');
  const near = stall(1, [...MANY, 'chhappar'], { cash: 4000, stars: 0 });
  near.things = [...near.things, 'guddu', 'bashir', 'kettle'] as Game['things'];
  assert.equal(nextBuy(near)!.id, 'meter');
});

test('money still has somewhere to go at the end of week 2 for a stall that keeps buying', () => {
  let spare = 0, lit = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const g = newGame(seed, 0);
    for (let day = 1; day <= 14; day++) {
      for (let k = 0; k < 6; k++) { const t = nextBuy(g); if (!t || t.rupees > g.cash - stockQuote(g).cost || !buyThing(g, t.id)) break; }
      if (day === 14) spare += g.cash - stockQuote(g).cost;
      best(g); play(g); nextDay(g);
    }
    if (g.things.includes('meter')) lit++;
  }
  assert.ok(spare / 10 < 4500, `${spare / 10} spare on day 14`);
  assert.ok(lit >= 4, `${lit} of 10 have electricity by day 15`);
});

test('no weather stays more than two days, all year', () => {
  for (let seed = 1; seed <= 60; seed++) for (let day = SAME_RUN + 1; day <= 260; day++) {
    const run = Array.from({ length: SAME_RUN + 1 }, (_, i) => day - i);
    // kites are never flown in the rain or the fog
    if (run.some((d) => festivalOn(d)?.festival.id === 'basant')) continue;
    assert.ok(new Set(run.map((d) => weatherFor(d, seed))).size > 1, `seed ${seed} day ${day}`);
  }
  // asked for out of order it is the same
  const late = weatherFor(40, 777), early = weatherFor(12, 777);
  assert.equal(weatherFor(40, 777), late);
  assert.equal(weatherFor(12, 777), early);
});

test('the takings promised include the food', () => {
  let said = 0, took = 0;
  for (let seed = 1; seed <= 25; seed++) {
    const g = stall(seed, MANY, { day: 9 + (seed % 5) });
    best(g);
    const f = dayForecast(g);
    said += f.takings + f.food;
    play(g);
    const r = g.report!;
    took += r.took + (r.rusks ?? 0) + (r.snacks ?? 0) + (r.pakora ?? 0) + Object.values(r.sides ?? {}).reduce((a, v) => a + v, 0);
  }
  assert.ok(Math.abs(said / took - 1) < 0.1, `${said} said, ${took} taken`);
});

test('Nasreen Apa speaks of the karahi she comes with, not of a tawa that may not be there', () => {
  assert.doesNotMatch(JSON.stringify(STORIES.nasreen.story[0]), /tawa|paratha|rolling pin/i);
});

// Mir: "when more recipes are available the menu still says cup and price"
test('the button that changes the cup is named for the whole menu once more than chai is sold', () => {
  const words = (things: string[], changing = false) => { const g = stall(1, things); assert.ok(stockAndOpen(g)); return panelHtml({ ...view(g), changing }); };
  assert.match(words(['slate']), />Cup and price</);
  for (const things of [['rusks'], ['nasreen'], ['rusks', 'nasreen', 'nimbu']]) {
    assert.match(words(things), />Menu & prices</);
    assert.doesNotMatch(words(things), /Cup and price/);
  }
  // and what it opens has every one of them
  const open = words(['rusks', 'nasreen', 'nimbu'], true);
  for (const has of ['data-cup=', 'data-ask="rusk.1"', 'data-cook="pakora"', 'data-cook="nimbu"', 'from the next order']) assert.ok(open.includes(has), has);
});
