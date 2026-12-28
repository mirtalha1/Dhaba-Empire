import assert from 'node:assert/strict';
import { test } from 'node:test';
import { THINGS } from '../src/content/economy.ts';
import { advance, openMorning, usualStall, weatherLines, type Settings } from '../src/rules/morning.ts';
import { perksOf, type ThingId } from '../src/rules/things.ts';

const PAKORAY = 'Pakoray hote to maza aata.';
const LASSI = 'Lassi hoti to maza aata.';
const ROOF = 'Chhat daal lo, ustaad!';

test('a bare stall hears the wish for pakoray, and none once Nasreen Apa is frying them', () => {
  assert.ok(weatherLines('rain', perksOf([])).includes(PAKORAY));
  assert.ok(!weatherLines('rain', perksOf(['nasreen'])).includes(PAKORAY));
});

test('a bare stall hears the wish for lassi, and none once it sells lassi', () => {
  assert.ok(weatherLines('heat', perksOf([])).includes(LASSI));
  assert.ok(!weatherLines('heat', perksOf(['lassi'])).includes(LASSI));
});

test('a bare stall hears the call for a roof, and none under any of the three roofs', () => {
  assert.ok(weatherLines('rain', perksOf([])).includes(ROOF));
  for (const id of ['chhappar', 'tin', 'pakka'] as const) {
    assert.equal(perksOf([id]).roof, true, id);
    assert.ok(!weatherLines('rain', perksOf([id])).includes(ROOF), id);
  }
});

test('even with everything owned, every weather still has at least 4 lines', () => {
  const everything = perksOf(THINGS.map((t) => t.id));
  for (const weather of ['fog', 'rain', 'heat', 'dust'] as const) assert.ok(weatherLines(weather, everything).length >= 4, `${weather}: ${weatherLines(weather, everything).length}`);
});

test('a rainy morning with pakoray and a thatch never hears either removed line', () => {
  const settings: Settings = { recipe: [3, 4, 3], price: 40 };
  for (const seed of [1, 3, 5, 7, 9, 11]) {
    const owned: ThingId[] = ['nasreen', 'chhappar'];
    const m = openMorning(seed, { ...usualStall(3, 'rain'), perks: perksOf(owned) }, settings);
    while (!m.done) {
      for (const h of advance(m, 0.1)) if (h.type === 'said') {
        const text = m.customers.find((c) => c.id === h.id)!.says!.text;
        assert.notEqual(text, PAKORAY, `seed ${seed}`);
        assert.notEqual(text, ROOF, `seed ${seed}`);
      }
    }
  }
});
