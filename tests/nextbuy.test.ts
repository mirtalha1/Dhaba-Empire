// Mir: "the suggestions for next buy on the plan page should be checked for the first week". They named the dearest thing
// in reach, and a stall that did as it was told had no money left by day 9.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answerVisit, asked, buyThing, newGame, nextDay, offeredNow, run, stockAndOpen, stockQuote } from '../src/rules/game.ts';
import { nextBuy } from '../src/rules/shop.ts';

test('a stall that buys what the Plan puts forward has the useful things first, and never runs out of money for milk', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const g = newGame(seed, 0);
    for (let day = 1; day <= 12; day++) {
      const next = nextBuy(g);
      // one that would leave too little for the milk is only there to be saved for, and then nothing useful is in reach
      if (next && next.rupees <= g.cash - stockQuote(g).cost) buyThing(g, next.id);
      assert.equal(stockQuote(g).udhaar, 0, `seed ${seed} day ${day}: no money for stock`);
      assert.ok(stockAndOpen(g));
      while ((g.phase as string) === 'open') { run(g, 1); if (asked(g)) answerVisit(g, false); }
      nextDay(g);
      if (day === 9) for (const id of ['slate', 'matka', 'rusks', 'board', 'bench'] as const) assert.ok(g.things.includes(id), `seed ${seed}: no ${id} after nine days`);
    }
  }
});

test('the first thing put forward on day 5 is not the radio, however much money there is', () => {
  const g = newGame(1, 0);
  Object.assign(g, { day: 5, cash: 9000, steps: [4], things: ['slate', 'matka', 'rusks'] });
  assert.ok(offeredNow(g).some((t) => t.id === 'radio'));
  assert.equal(nextBuy(g)!.id, 'sacking');
  g.things.push('sacking');
  assert.equal(nextBuy(g)!.id, 'board');
});
