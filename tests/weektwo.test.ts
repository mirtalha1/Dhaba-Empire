// Week 2, days 8 to 14. Mir's choices on 31 December: step aside and wait; hiring pays once you're busy; one big thing to
// save for; the same kind of day two in a row at most.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { stillWanted, change, answerVisit, asked, buyThing, dayForecast, eventOf, expectedGiveUps, newGame, nextDay, offeredNow, run, stockAndOpen, stockQuote, weatherOf, type Game } from '../src/rules/game.ts';
import { ASIDE } from '../src/rules/morning.ts';
import { weatherLikes } from '../src/rules/events.ts';
import { ROAD_LIKES } from '../src/content/economy.ts';
import { BUSY, bigNext, nextBuy, saveFor } from '../src/rules/shop.ts';
import { WAIT_LINES } from '../src/content/lines.ts';
import { linesAt, weatherLines } from '../src/rules/morning.ts';
import { pageKey } from '../src/rules/notebook.ts';
import { wantOf } from '../src/rules/dishes.ts';
import { inUse, perksOf } from '../src/rules/things.ts';
import { ENDS, MEZ, STAND, WAIT } from '../src/rules/places.ts';
import { SAME_RUN, weatherFor } from '../src/rules/weather.ts';
import { festivalOn } from '../src/rules/calendar.ts';
import { hear, withCrew } from '../src/rules/crew.ts';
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

// Mir: "recipe for pakoras doesnt have the best mechanism that chai does"
test('a dish has a hint, a clue and a best recipe to earn, and the plan never gives it away', () => {
  // a day that wants something other than the plain one
  const seed = Array.from({ length: 40 }, (_, i) => i + 1).find((n) => { const x = stall(n, [...MANY], { day: 12 }); return wantOf('pakora', x.settings, weatherOf(x), eventOf(x)?.id ?? null)[0] !== 3; })!;
  const g = stall(seed, [...MANY], { day: 12 });
  const sky = weatherOf(g), event = eventOf(g)?.id ?? null, want = wantOf('pakora', g.settings, sky, event);
  g.settings = { ...g.settings, dishes: { pakora: want.map((v) => (v > 3 ? 1 : 5)) } };
  const before = JSON.stringify([dayForecast(g), stockQuote(g)]);
  g.settings = { ...g.settings, dishes: { pakora: [...want] } };
  assert.equal(JSON.stringify([dayForecast(g), stockQuote(g)]), before, 'the bars of an untried dish move nothing');
  // served wrong, it says which way; served right, it is found
  const wrong = want.map((v, i) => (i ? v : v > 3 ? v - 2 : v + 2));
  g.settings = { ...g.settings, dishes: { pakora: wrong } };
  best(g); g.settings.dishes = { pakora: wrong }; play(g);
  const page = g.book!.pages[pageKey(sky, event)]!;
  assert.deepEqual(page.dishes!.pakora!.clue, [0, want[0] > 3 ? 0 : 1]);
  assert.match(panelHtml(view(g)), /Pakoray: (more|less) mirch/);
  const again = { ...stall(seed, [...MANY], { day: 12 }), book: g.book } as Game;
  best(again); again.settings.dishes = { pakora: wrong };
  assert.match(panelHtml({ ...view(again), plan: 'menu' }), /./);
  again.settings.dishes = { pakora: [...want] }; play(again);
  assert.ok(again.book!.pages[pageKey(sky, event)]!.dishes!.pakora!.found);
  assert.ok(again.report!.dishes!.includes('pakora'));
  assert.match(panelHtml(view(again)), /The best pakoray for:/);
  // the plain recipe on a plain day is no discovery
  const plain = Array.from({ length: 60 }, (_, i) => stall(i + 1, [...MANY], { day: 12 })).find((x) => wantOf('pakora', x.settings, weatherOf(x), eventOf(x)?.id ?? null).every((v) => v === 3))!;
  best(plain); play(plain);
  assert.equal(plain.report!.dishes, undefined);
});

test('a dish set right at the last minute is not counted as proven', () => {
  const g = stall(4, [...MANY], { day: 12 }), want = wantOf('pakora', g.settings, weatherOf(g), eventOf(g)?.id ?? null);
  best(g); g.settings.dishes = { pakora: want.map((v) => (v > 3 ? 1 : 5)) };
  assert.ok(stockAndOpen(g));
  while ((g.phase as string) === 'open') { if (g.morning!.due.length < 2 && g.settings.dishes!.pakora![0] !== want[0]) change(g, { ...g.settings, dishes: { pakora: [...want] } }); run(g, 0.5); if (asked(g)) answerVisit(g, false); }
  assert.ok(!g.report!.dishes?.includes('pakora'));
});

// Mir: "nobody is shown buying from karam din or pakoray"
test('whoever buys something to eat is known to have it, and those with a plate from the cart have time to fetch it', () => {
  const g = stall(2, MANY, { day: 12, baba: { told: 8, in: true, asked: 0 } } as Partial<Game>);
  best(g);
  const ate: Record<string, number> = {}, seen = new Set<number>();
  let took = 0;
  assert.ok(stockAndOpen(g));
  while ((g.phase as string) === 'open') {
    for (const h of run(g, 0.5)) if (h.type === 'ate') { ate[h.what] = (ate[h.what] ?? 0) + 1; took += h.rupees; seen.add(h.id); assert.ok(g.morning!.customers.find((c) => c.id === h.id)?.ate ?? true); }
    if (asked(g)) answerVisit(g, false);
  }
  assert.ok(ate.pakora > 3 && ate.baba > 1 && ate.packet > 3, JSON.stringify(ate));
  const r = g.report!;
  assert.equal(took, (r.pakora ?? 0) + (r.rusks ?? 0) + (r.snacks ?? 0) + Object.values(r.sides ?? {}).reduce((a, v) => a + v, 0));
});

// Mir: "a table along with bench and charpai should be available to buy"
test('a table by the bench makes those who sit order more, and is of no use in the rain', () => {
  assert.ok(offeredNow(stall(1, FEW)).some((t) => t.id === 'mez') && !offeredNow(stall(1, ['slate'])).some((t) => t.id === 'mez'));
  assert.ok(perksOf(['bench', 'mez']).table);
  assert.ok(!perksOf(inUse(['bench', 'mez'], 'rain')).table);
  const food = (things: string[]) => { let all = 0; for (let seed = 1; seed <= 25; seed++) { const g = stall(seed, things, { day: 10 }); best(g); play(g); const r = g.report!; all += (r.pakora ?? 0) + (r.rusks ?? 0) + (r.snacks ?? 0); } return all / 25; };
  assert.ok(food([...MANY, 'mez']) > food(MANY) * 1.05);
  // nobody's place or way to the counter is under it
  for (const s of [...WAIT, ...STAND, ENDS.left, ENDS.right]) assert.ok(s.x + 6 < MEZ.from || s.x - 6 > MEZ.to || s.y < MEZ.back! || s.y > MEZ.front!, JSON.stringify(s));
});

test('a regular who got the wrong cup is named at the end of the day, with the way to make their own', () => {
  const g = stall(1, FEW, { day: 6 });
  g.settings = { ...g.settings, recipe: [3, 3, 3] };
  play(g);
  assert.ok(g.report!.guests!.some((c) => c.who === 'master' && c.off > 0));
  assert.match(panelHtml(view(g)), /data-do="page\.master"[^]*Master Akram wants his own cup/);
});

test('what the stories say of Nasreen Apa is so: her sister gets through about half the plates', () => {
  const plates = (away: boolean) => { let n = 0; for (let seed = 1; seed <= 12; seed++) { const g = stall(seed, MANY, { crew: { hands: { nasreen: { n: 9, beat: 2, at: 9, gone: away ? 5 : 0, owes: 0, glad: 0, sulk: 0, log: '', asked: 0 } }, told: 0, next: 999, turn: 0 } } as unknown as Partial<Game>); best(g); play(g); n += g.report!.pakora ?? 0; } return n; };
  const share = plates(true) / plates(false);
  assert.ok(share > 0.35 && share < 0.6, `${share}`);
});

test('nobody wishes for what is there, or complains of what is not so', () => {
  const said = (things: string[]) => weatherLines('rain', perksOf(things as never)).join('|');
  assert.match(said([]), /Chhat daal lo/);
  for (const cover of ['tarpal', 'chhappar']) assert.doesNotMatch(said([cover]), /Chhat daal lo|Paani chai mein/);
  assert.doesNotMatch(weatherLines('dust', perksOf([])).join('|'), /chhat ur/);
  assert.ok(linesAt(WAIT_LINES, 10).some((l) => l.includes('shaam')) && !linesAt(WAIT_LINES, 20).some((l) => l.includes('shaam')));
});

test('while open, the pantry counts only those still to come', () => {
  const g = stall(3, MANY);
  best(g);
  assert.ok(stockAndOpen(g));
  const all = stillWanted(g);
  while (g.morning!.due.length > 15) { run(g, 1); if (asked(g)) answerVisit(g, false); }
  assert.ok(stillWanted(g) < all * 0.4, `${stillWanted(g)} of ${all}`);
});

// Mir agreed: the end of Bashir's and Guddu's stories brings stars
test('the end of a hired hand’s story raises the stars by what it says, and more for a yes', () => {
  for (const id of ['bashir', 'guddu'] as const) for (const kind of ['yes', 'no'] as const) {
    const g = stall(1, [...MANY, id], { phase: 'done', stars: 2, crew: { hands: { [id]: { n: 30, beat: 3, at: 20, kind, gone: 0, owes: 0, glad: 0, sulk: 0, log: '', asked: 0 } }, told: 0, next: 999, turn: 0 } } as unknown as Partial<Game>);
    const said = hear(g, id, 'ok') as string, by = kind === 'yes' ? 0.25 : 0.1;
    assert.ok(Math.abs(g.stars - 2 - by) < 1e-9, `${id} ${kind}: ${g.stars}`);
    assert.ok(said.includes(`by ${by}`), said);
    assert.equal(withCrew(perksOf(g.things), g).name ?? 0, kind === 'yes' ? 0.05 : 0);
  }
});
