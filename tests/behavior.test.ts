import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MORNING, PRICE } from '../src/content/economy.ts';
import { PEOPLE } from '../src/content/characters.ts';
import { canServe, fetchMore, fetchOffer, newGame, open, run, type Game } from '../src/rules/game.ts';
import { openMorning, usualStall, type Settings } from '../src/rules/morning.ts';
import { offer } from '../src/rules/visits.ts';
import { fetchWords } from '../src/screens/panel.ts';

test('a market run leaves the shelf alone until the runner gets back', () => {
  const g = newGame(7, 0);
  g.shelf = { milk: 9, patti: 50, sugar: 80, gur: 0 };
  assert.ok(open(g));
  run(g, 90);
  const m = g.morning!;
  assert.ok(m.soldOut);
  const shelf = { ...m.shelf }, box = g.cash, offer = fetchOffer(g)!;
  assert.ok(offer.cost > 0);
  const words = fetchWords(offer);
  assert.match(words, /^Send for \d+ more cups? · Rs [\d,]+$/);
  assert.ok(words.length <= 36, 'it is a button, not a paragraph');
  assert.ok(fetchMore(g));
  assert.equal(g.cash, box - offer.cost, 'the money is paid when he is sent');
  assert.equal(fetchOffer(g), null, 'no second runner while he is away');
  assert.ok(m.fetch && m.fetch.due > m.time);
  assert.deepEqual(m.shelf, shelf, 'nothing has reached the shelf yet');
  run(g, MORNING.fetch - 0.5);
  assert.deepEqual(m.shelf, shelf, 'still on the way');
  run(g, 1);
  assert.equal(m.fetch, undefined);
  assert.ok(m.shelf.milk > shelf.milk && m.soldOut === null, 'back with the goods, and serving goes on');
});

test('hiring Guddu gives the kettle more than it took without him', () => {
  const g: Game = { ...newGame(1, 0), day: 20, things: [] };
  const before = canServe(g);
  g.things = ['guddu'];
  assert.ok(canServe(g) > before, `${canServe(g)} should be more than ${before}`);
});

test('early stories and the family visit never seat people without a seat', () => {
  for (const who of ['amma', 'bilal', 'hina', 'shabana'] as const) {
    const intro = PEOPLE[who].scenes[0];
    assert.doesNotMatch(intro.text, /\bsit(s|ting)?\b|\bbench\b/i, `${who}: ${intro.text}`);
    assert.doesNotMatch(PEOPLE[who].hello.join(' '), /\b(sit|baith)/i, `${who} hello`);
  }
  const good: Settings = { recipe: [3, 4, 3], price: PRICE.start };
  const m = openMorning(1, usualStall(3), good);
  const fam = offer({ id: 'family', at: 0, until: 1 }, m, { money: 100, seed: 1, day: 3, milk: 100, likely: 20 });
  assert.doesNotMatch(fam.ask, /\bsit\b/i);
  assert.doesNotMatch(fam.no, /\bsit\b/i);
});
