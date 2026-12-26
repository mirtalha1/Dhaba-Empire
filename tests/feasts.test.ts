import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHECKS, GOATS, JHANDI, RIVALS } from '../src/content/feasts.ts';
import { beat, cards, choose, duel, feastPerks, ownGoat, rivalFor } from '../src/rules/feasts.ts';
import { likelyCups, newGame, nextDay, open, run, topUp, type Game } from '../src/rules/game.ts';
import { parse } from '../src/save.ts';

const at = (day: number, things: Game['things'] = []): Game => {
  const g = newGame(11, 0);
  Object.assign(g, { day, cash: 100000, stars: 3, things });
  return g;
};
const ids = (g: Game) => cards(g).map((c) => c.id);
const trade = (g: Game) => {
  topUp(g, likelyCups(g));
  assert.ok(open(g));
  while (g.phase === 'open') run(g, 10);
  return g.report!;
};
const balanced = (g: Game) => {
  const r = g.report!;
  const extra = (r.rusks ?? 0) + (r.snacks ?? 0) + (r.pakora ?? 0) + (r.lassi ?? 0) + (r.pink ?? 0) + (r.naan ?? 0) + (r.baba ?? 0) + Object.values(r.sides ?? {}).reduce((a, v) => a + v, 0) + (r.extra ?? 0) + (r.flags ?? 0) - (r.spice ?? 0) - (r.wage ?? 0);
  assert.equal(r.before - r.bought + r.took + r.tips + (r.reward ?? 0) + (r.other ?? 0) + (r.repaid ?? 0) - (r.power ?? 0) - (r.wire ?? 0) + extra - r.gas - r.lent, r.after);
};

test('an ordinary morning has nothing of this to decide', () => {
  assert.deepEqual(cards(at(5)), []);
  assert.deepEqual(feastPerks(at(5)), { people: 1, tips: 0, slow: 1 });
});

test('the free table is laid once an evening, and those fed come back at Eid', () => {
  const g = at(27);
  assert.deepEqual(ids(g), ['table']);
  assert.ok(choose(g, 'table', 'long'));
  assert.equal(choose(g, 'table', 'small'), false);
  assert.equal(g.cash, 99100);
  assert.ok(g.stars > 3);
  assert.equal(g.feasts!.fed, 30);
  trade(g);
  nextDay(g);
  assert.ok(choose(g, 'table', 'small'));
  assert.equal(g.feasts!.fed, 40);
  g.day = 32;
  assert.ok(ids(g).includes('chand'));
  assert.ok(feastPerks(g).people > 1.3);
  g.day = 33;
  assert.ok(ids(g).includes('back'));
  assert.ok(feastPerks(g).people > 1);
});

test('Eidi is for those who are hired, and they are quicker for a week', () => {
  assert.deepEqual(ids(at(33)), []);
  const g = at(33, ['bashir', 'guddu']);
  assert.ok(choose(g, 'eidi', 'two'));
  assert.equal(g.cash, 100000 - 1100);
  assert.ok(feastPerks(g).slow < 1);
  g.day = 45;
  assert.equal(feastPerks(g).slow, 1);
});

test('on 14 August the flag goes up and paper flags are sold, the rest wasted', () => {
  const g = at(45);
  assert.deepEqual(ids(g), ['flag', 'jhandi']);
  assert.ok(choose(g, 'flag', 'big'));
  assert.ok(choose(g, 'jhandi', '80'));
  assert.equal(g.cash, 100000 - 800 - 80 * JHANDI.buy);
  const r = trade(g);
  assert.ok(r.flags! > 0 && r.flags! <= 80 * JHANDI.sell);
  balanced(g);
  nextDay(g);
  assert.deepEqual(ids(g), []);
  assert.ok(!g.feasts!.flags);
});

test('a goat is looked over, bought at the mandi and shared on Eid, or kept', () => {
  const g = at(53);
  assert.ok(choose(g, 'mandi', '1'));
  assert.ok(choose(g, 'buy', 'teeth'));
  assert.ok(choose(g, 'buy', 'walk'));
  assert.ok(!cards(g)[0].options.some((o) => CHECKS.some((c) => c.id === o.id)));
  assert.ok(choose(g, 'buy', 'leave'));
  assert.ok(choose(g, 'mandi', '0'));
  assert.ok(choose(g, 'buy', 'pay'));
  assert.ok(ownGoat(g));
  assert.equal(g.cash, 100000 - GOATS[0].ask);
  const back = parse(JSON.stringify(g));
  assert.ok(back && back !== 'newer' && back.feasts!.goat!.paid);
  g.day = 55;
  const share = cards(g).find((c) => c.id === 'share')!;
  assert.ok(choose(g, 'share', share.options[0].id));
  assert.ok(!ownGoat(g));
});

test('with no goat there is still a share of a cow', () => {
  const g = at(55);
  assert.deepEqual(ids(g), ['cow']);
  assert.ok(choose(g, 'cow', 'yes'));
  assert.ok(g.stars > 3);
});

test('on Basant a flat roof can be lent or let, and a kite fight can be won by holding the green', () => {
  assert.ok(!ids(at(18)).includes('roof'));
  const g = at(18, ['pakka']);
  g.since = [10];
  assert.ok(choose(g, 'roof', 'party'));
  assert.equal(g.cash, 102500);
  assert.ok(feastPerks(g).slow > 1);
  for (const rival of RIVALS) {
    const d = duel(rival, 1);
    for (let i = 0; i < 4000 && !d.over; i++) d.step(1 / 60, d.at + d.speed * 0.3 < d.middle);
    assert.equal(d.over, 1, rival.id);
  }
  const idle = duel(RIVALS[0], 1);
  for (let i = 0; i < 4000 && !idle.over; i++) idle.step(1 / 60, false);
  assert.equal(idle.over, -1);
  assert.equal(rivalFor(g).id, 'chhotu');
  beat(g, 'chhotu');
  assert.equal(rivalFor(g).id, 'saima');
});

test('a fight won while the stall is open is still counted at closing', () => {
  const g = at(18);
  topUp(g, likelyCups(g));
  assert.ok(open(g));
  const before = g.morning!.stars;
  beat(g, 'chhotu');
  assert.ok(g.morning!.stars > before);
});
