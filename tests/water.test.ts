import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MORNING } from '../src/content/economy.ts';
import { AFTER_WATER_LINES, TAP_LINES, WATER_LINES } from '../src/content/lines.ts';
import { advance, openMorning, spotOf, usualStall, weatherLines, type Settings } from '../src/rules/morning.ts';
import { endFor } from '../src/rules/places.ts';
import { perksOf } from '../src/rules/things.ts';
import { newGame, VERSION } from '../src/rules/game.ts';
import { parse } from '../src/save.ts';

const settings: Settings = { recipe: [3, 4, 3], price: 55 };

// Mir: "people arent drinking water despite saying they need to".
test('every cold-water visitor takes a glass at the matka before they queue for chai', () => {
  const m = openMorning(7, { ...usualStall(2, 'heat'), ice: 2 }, settings);
  const took = new Set<number>(), stages = new Map<number, string[]>(), said: { id: number; text: string; stage: string }[] = [];
  const see = (c: { id: number; cold?: boolean; stage: string }) => {
    const list = stages.get(c.id) ?? [];
    if (list[list.length - 1] !== c.stage) list.push(c.stage);
    stages.set(c.id, list);
    if (c.stage === 'water') took.add(c.id);
  };
  for (let guard = 0; !m.done && guard < 4000; guard++) {
    for (const h of advance(m, 0.1)) if (h.type === 'said') {
      const c = m.customers.find((x) => x.id === h.id);
      if (c?.says) said.push({ id: h.id, text: c.says.text, stage: c.stage });
    }
    assert.ok(m.customers.filter((c) => c.stage === 'water').length <= 1, 'only one person drinks at the matka at a time');
    const water = m.customers.find((c) => c.stage === 'water');
    if (water) {
      const left = m.customers.find((c) => c.stage === 'pouring' && c.place && endFor(spotOf(c.place)) === 'left');
      assert.equal(left, undefined, 'no cup is handed over at the matka end while someone is drinking there');
    }
    for (const c of m.customers) see(c);
  }
  assert.ok(m.done);
  const cold = [...stages.keys()].filter((id) => took.has(id));
  assert.ok(cold.length > 8 && cold.length <= 16, `${cold.length} cold-water visitors took a glass`);
  assert.equal(m.tally.drank, took.size, 'every glass taken is counted, and only those');
  for (const id of cold) {
    const order = stages.get(id)!;
    assert.ok(order.indexOf('water') < order.indexOf('waiting') || !order.includes('waiting'), `customer ${id} drank water before waiting: ${order}`);
    assert.ok(order.indexOf('water') < order.indexOf('drinking') || !order.includes('drinking'), `customer ${id} drank water before the chai: ${order}`);
  }
  for (const s of said) {
    if (WATER_LINES.includes(s.text)) assert.equal(s.stage, 'water', `water line "${s.text}" said while ${s.stage}`);
    if (AFTER_WATER_LINES.includes(s.text)) assert.ok(took.has(s.id), `after-water line "${s.text}" said before taking a glass`);
  }
  assert.ok(m.waterId === null || m.waterId === undefined, 'the matka is free when the morning ends');
});

test('the water words describe one glass, and the heat stops asking for water that is there', () => {
  for (const line of [...WATER_LINES, ...AFTER_WATER_LINES, ...TAP_LINES.water]) assert.ok(!/aur pani|dobara pani/i.test(line), `"${line}" asks for a second glass nobody serves`);
  assert.ok(WATER_LINES.length >= 4 && AFTER_WATER_LINES.length >= 4 && TAP_LINES.water.length >= 4, 'no short lists');
  assert.ok(weatherLines('heat', perksOf([])).includes('Thanda paani hai?'), 'without iced water, asking for cold water is fair');
  assert.ok(!weatherLines('heat', perksOf([]), true).includes('Thanda paani hai?'), 'with iced water in the matka, nobody asks whether there is any');
  assert.ok(weatherLines('heat', perksOf([]), true).length >= 4);
  assert.ok(MORNING.waterSips.length >= 2 && MORNING.water > MORNING.waterSips[1], 'the tumbler comes down before they leave the matka');
});

test('a morning saved before the water beat still loads, with nobody at the matka', () => {
  const g = newGame(4, 0);
  g.phase = 'open';
  g.morning = openMorning(4, usualStall(2, 'heat'), settings, [], []);
  delete (g.morning as { waterId?: number | null }).waterId;
  g.v = 5 as typeof VERSION;
  const back = parse(JSON.stringify(g));
  assert.ok(back && back !== 'newer');
  assert.equal(back.v, VERSION);
  assert.equal(back.morning!.waterId, null);
  assert.ok(back.morning!.customers.every((c) => c.stage !== 'water'));
});
