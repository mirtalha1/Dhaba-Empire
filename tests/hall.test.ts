import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FAMILY } from '../src/content/economy.ts';
import { advance, openMorning, usualStall, type Morning, type Settings } from '../src/rules/morning.ts';
import { perksOf } from '../src/rules/things.ts';

const settings: Settings = { recipe: [3, 3, 3], price: 30 };
const open = (seed: number, hall: boolean): Morning => openMorning(seed, { ...usualStall(3), perks: perksOf(hall ? ['pakka', 'hall'] : ['pakka']) }, settings);
const run = (m: Morning) => { while (!m.done) advance(m, 60); return m.tally; };

test('with a hall upstairs, some of those coming are a family of three to six', () => {
  let families = 0, later = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const m = open(seed, true), of = new Map<number, number>();
    for (const a of m.due.filter((a) => a.family)) of.set(a.party, (of.get(a.party) ?? 0) + 1);
    for (const [party, size] of of) {
      assert.ok(size >= 3 && size <= 6, `a family of ${size}`);
      assert.equal(new Set(m.due.filter((a) => a.party === party).map((a) => a.woman)).size, 2);
    }
    families += of.size;
    later += m.due.filter((a) => a.family && a.at > 150).length - m.due.filter((a) => a.family && a.at <= 150).length;
  }
  assert.ok(families > 100, `${families} families in 60 days`);
  assert.ok(later > 0, 'more of them later in the day');
});

test('the same number of people are on the road, and without a hall there are no families', () => {
  for (let seed = 1; seed <= 20; seed++) {
    assert.ok(open(seed, false).due.every((a) => !a.family));
    // the hall brings a tenth more on its own account
    const without = openMorning(seed, { ...usualStall(3), perks: { ...perksOf(['pakka', 'hall']), families: false } }, settings);
    assert.equal(open(seed, true).due.length, without.due.length);
  }
});

test('a family is served together upstairs and paid for, or goes on together', () => {
  let came = 0, up = 0, sold = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const m = open(seed, true);
    const seen = new Set<number>();
    while (!m.done) {
      advance(m, 1);
      for (const c of m.customers.filter((c) => c.family)) {
        assert.equal(c.place, null);
        if (c.stage === 'drinking') seen.add(c.id);
      }
    }
    came += m.tally.fams?.came ?? 0;
    up += m.tally.fams?.up ?? 0;
    sold += seen.size;
    assert.ok((m.tally.fams?.up ?? 0) <= (m.tally.fams?.came ?? 0));
  }
  assert.ok(up > came * 0.6, `${up} of ${came} went up`);
  assert.ok(sold >= up * 3);
});

test('a second stove pours quicker', () => {
  assert.equal(perksOf(['hall']).pour, perksOf([]).pour / FAMILY.stove);
  run(open(1, true));
});
