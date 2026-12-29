import assert from 'node:assert/strict';
import test from 'node:test';
import { evening, join, kametiOpen, needy, sizes, swap, TURNS } from '../src/rules/kameti.ts';
import { INTRO } from '../src/content/kameti.ts';
import { newGame, type Game } from '../src/rules/game.ts';

const account = () => ({ on: false, fresh: true, more: 0, good: 0, bad: 0, owed: 0, cups: 0, back: 0 });
function stall(): Game {
  const g = newGame(9, 0);
  Object.assign(g, { day: 40, cash: 100000, bazaar: { darzi: account(), hajjam: account() } });
  return g;
}

test('the kameti invitation keeps its paragraphs as text, not raw markup', () => {
  assert.equal(INTRO.text.length, 2);
  for (const paragraph of INTRO.text) assert.ok(!/[<>]/.test(paragraph), paragraph);
});

test('over a round of eight evenings you take out what you put in, whichever slip you drew', () => {
  for (let slip = 0; slip < TURNS; slip++) {
    const g = stall();
    assert.ok(kametiOpen(g));
    assert.ok(join(g, 1, slip));
    let paid = 0, got = 0;
    for (let i = 0; i < TURNS; i++) {
      const e = evening(g, g.cash);
      paid += e.paid;
      got += e.got;
      g.day++;
    }
    assert.equal(paid, got, `slip ${slip}`);
    assert.equal(g.kam!.on, undefined);
    assert.ok(!kametiOpen(g), 'a few days before the next');
  }
});

test('somebody asks for your turn once, and taking them up on it changes the evenings over', () => {
  let asked = 0;
  for (let slip = 0; slip < TURNS; slip++) {
    const g = stall();
    join(g, 0, slip);
    for (let i = 0; i < TURNS && g.kam?.on; i++) {
      const who = needy(g);
      if (who) {
        const mine = g.kam.on.order.indexOf('me');
        assert.ok(swap(g, true));
        assert.ok(g.kam.on.order.indexOf('me') > mine);
        assert.equal(g.kam.on.order[mine], who);
        asked++;
      }
      evening(g, g.cash);
      g.day++;
    }
  }
  assert.ok(asked > 0);
});

test('a box too thin puts in what it has, and the rest is held back from your turn', () => {
  const g = stall();
  join(g, 2, 0);
  const size = sizes(g)[2], last = g.kam!.on!.order.indexOf('me');
  let got = 0;
  for (let i = 0; i <= last; i++) got += evening(g, 0).got;
  assert.equal(got, size * TURNS - size * (last + 1));
});
