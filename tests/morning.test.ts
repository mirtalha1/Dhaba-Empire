import { CUP_LINES, FINE_LINES, HAPPY_LINES } from '../src/content/lines.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MORNING, NAME, PRICE } from '../src/content/economy.ts';
import { tasteOf, worstPart } from '../src/rules/cup.ts';
import { advance, openMorning, spotOf, usualStall, type Morning, type Settings } from '../src/rules/morning.ts';
import { KEEP_APART, apartBy, mayBeBeside } from '../src/rules/places.ts';
import { costOfCup, packPrices, stepPrices } from '../src/rules/stock.ts';
import { weatherFor } from '../src/rules/weather.ts';
import { play } from '../tools/players.ts';

const good: Settings = { recipe: [3, 4, 3], price: PRICE.start };
const run = (m: Morning) => {
  const seen = [];
  while (!m.done) seen.push(...advance(m, 1));
  return seen;
};

test('the same morning gives the same day', () => {
  const a = openMorning(5, usualStall(NAME.start), good), b = openMorning(5, usualStall(NAME.start), good);
  run(a);
  run(b);
  assert.deepEqual(a.tally, b.tally);
});

test('every rupee taken is a cup somebody was poured', () => {
  const m = openMorning(9, usualStall(NAME.start), good);
  const paid = run(m).filter((h) => h.type === 'paid');
  assert.equal(paid.length, m.tally.sold);
  assert.equal(paid.reduce((a, h) => a + (h.type === 'paid' ? h.rupees : 0), 0), m.tally.took);
  assert.equal(paid.reduce((a, h) => a + (h.type === 'paid' ? h.tip : 0), 0), m.tally.tips);
  assert.equal(m.tally.cost, m.tally.sold * costOfCup(good.recipe, stepPrices(packPrices(1, 0)), undefined));
});

test('the morning lasts at least five minutes and then ends', () => {
  const m = openMorning(3, usualStall(NAME.start), good);
  advance(m, MORNING.seconds - 1);
  assert.equal(m.done, false);
  advance(m, 90);
  assert.equal(m.done, true);
  assert.equal(m.customers.length, 0);
});

test('a new price and a new cup count from the next cup poured', () => {
  const m = openMorning(4, usualStall(NAME.start), good);
  advance(m, 60);
  m.settings.price = 55;
  m.settings.recipe = [2, 2, 2];
  const before = { ...m.tally };
  const paid = run(m).filter((h) => h.type === 'paid');
  assert.ok(paid.length > 0);
  assert.ok(paid.every((h) => h.type === 'paid' && h.rupees === 55));
  assert.equal(m.tally.cost - before.cost, paid.length * costOfCup([2, 2, 2], stepPrices(packPrices(1, 0)), undefined));
});

const present = (m: Morning) => m.customers.filter((c) => c.place && c.stage !== 'leaving' && c.stage !== 'gone');

test('nobody shares a place', () => {
  const m = openMorning(11, usualStall(5), good);
  while (!m.done) {
    advance(m, 0.1);
    const held = present(m).map((c) => `${c.place!.kind}${c.place!.index}`);
    assert.equal(new Set(held).size, held.length);
  }
});

test('the cup the road likes is the best cup', () => {
  assert.equal(tasteOf([3, 4, 3]), 1);
  assert.equal(worstPart([3, 4, 3]), null);
  assert.deepEqual(worstPart([3, 2, 3]), { part: 1, way: -1 });
});

test('the right cup earns more, and no price at either end wins', () => {
  const right = play({ recipe: [3, 4, 3], price: 55 }), wrong = play({ recipe: [1, 1, 1], price: 55 });
  assert.ok(right.stars > wrong.stars);
  assert.ok(right.sold > wrong.sold);
  // being one step off has to cost money too, or the cup stops mattering
  assert.ok(play({ recipe: [3, 4, 3], price: 55 }, 200).profit > play({ recipe: [3, 3, 3], price: 55 }, 200).profit);
  const at = (price: number) => play({ recipe: [3, 4, 3], price }).profit;
  assert.ok(at(55) > at(PRICE.min));
  assert.ok(at(55) > at(PRICE.max));
});

test('a woman and a man who do not know each other are never beside one another', () => {
  let together = 0, drinking = 0, alone = 0, carried = { woman: 0, man: 0 };
  for (let seed = 0; seed < 25; seed++) {
    const m = openMorning(seed, usualStall(3), good);
    while (!m.done) {
      advance(m, 0.1);
      const here = present(m);
      for (const a of here) for (const b of here) {
        if (a === b || apartBy(spotOf(a.place!), spotOf(b.place!)) >= KEEP_APART) continue;
        assert.ok(mayBeBeside(a, b), `strangers side by side in morning ${seed}`);
        if (a.woman !== b.woman) together++;
      }
      for (const c of m.customers) {
        if (c.woman && c.stage === 'drinking') { drinking++; if (!m.customers.some((o) => o !== c && o.party === c.party)) alone++; }
        if (c.takeaway && c.served) carried[c.woman ? 'woman' : 'man']++;
      }
    }
  }
  // women come on their own and drink at the stall, friends and family stand together, and either may carry chai away
  assert.ok(drinking > 0 && alone > 0 && together > 0 && carried.woman > 0 && carried.man > 0);
});

test('no line is said again until several others have been', () => {
  let heard: string[] = [];
  const said: string[] = [];
  for (let day = 0; day < 4; day++) {
    const m = openMorning(31 + day, usualStall(1), { recipe: [2, 2, 2], price: 70 }, heard);
    while (!m.done) for (const h of advance(m, 0.1)) if (h.type === 'said') said.push(m.customers.find((c) => c.id === h.id)!.says!.text);
    heard = m.heard;
  }
  assert.ok(said.length > 30);
  said.forEach((text, i) => assert.ok(!said.slice(Math.max(0, i - 6), i).includes(text), `"${text}" came round again too soon`));
  assert.ok(said.every((text) => !/[{}|]/.test(text)));
});

test('a new stall starts at no stars and good mornings lift it, slowly', () => {
  assert.equal(NAME.start, 0);
  const one = play({ recipe: [3, 4, 3], price: 55 }), ten = play({ recipe: [3, 4, 3], price: 55 }, 30, 10);
  assert.ok(one.sold >= 10 && one.profit > 0);
  assert.ok(ten.stars > 0.7 && ten.stars <= 1 + 1e-9);
});

test('a name grows slowly: one morning adds at most a tenth of a star', () => {
  assert.ok(play({ recipe: [3, 4, 3], price: PRICE.min }).stars <= NAME.start + NAME.mostPerMorning + 1e-9);
});

test('weather is picked once per day, and it changes who comes', () => {
  assert.equal(weatherFor(1, 5), 'clear');
  assert.equal(weatherFor(2, 5), 'fog');
  assert.equal(weatherFor(9, 5), weatherFor(9, 5));
  const many = (weather: 'clear' | 'fog' | 'rain') => openMorning(8, usualStall(1, weather), good).due.length;
  assert.ok(many('fog') > many('clear'));
  assert.ok(many('rain') < many('clear'));
});

test('nothing is said about a cup until it has been tasted', () => {
  const verdicts = new Set<string>([...CUP_LINES.flatMap(([more, less]) => [...more, ...less]), ...HAPPY_LINES, ...FINE_LINES]);
  let heard = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const m = openMorning(seed, usualStall(0.7), { recipe: [3, 2, 3], price: 50 }, []);
    while (!m.done) {
      advance(m, 0.1);
      for (const c of m.customers) {
        if (!c.says || !verdicts.has(c.says.text)) continue;
        assert.ok(c.stage === 'drinking' || c.stage === 'leaving', `said while ${c.stage}`);
        if (c.stage === 'drinking') assert.ok(c.t >= MORNING.sips[0] + MORNING.sip - 0.01, `said ${c.t.toFixed(1)}s after being served`);
        assert.ok(!c.takeaway, 'a flask taken away is not tasted');
        heard++;
      }
    }
  }
  assert.ok(heard > 0);
});
