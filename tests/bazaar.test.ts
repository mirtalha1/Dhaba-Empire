import assert from 'node:assert/strict';
import test from 'node:test';
import { SHOPS } from '../src/content/bazaar.ts';
import { bookTrays, newShop, owedByBazaar, setTray, traysFor, traysMost } from '../src/rules/bazaar.ts';
import { morningFor, newGame, open, run, type Game } from '../src/rules/game.ts';

function stall(): Game {
  const g = newGame(3, 0);
  Object.assign(g, { day: 40, since: [20], stars: 4.2, cash: 5000, things: ['guddu'], shelf: { milk: 9000, patti: 9000, sugar: 9000, gur: 0 }, settings: { recipe: [3, 4, 3], price: 50 } });
  return g;
}

test('shops send word one a day, and only once Guddu is there to carry', () => {
  const g = stall();
  g.things = [];
  assert.equal(newShop(g), null);
  g.things = ['guddu'];
  assert.match(newShop(g)!, /Rafiq Darzi/);
  assert.match(newShop(g)!, /Shabbir/);
  assert.equal(traysMost(g), 2);
  g.things = ['guddu', 'guddu2', 'guddu3'];
  assert.equal(traysMost(g), 4);
});

test('a tray comes off the same shelf, is written down, and is paid on Jumerat', () => {
  const g = stall();
  newShop(g);
  assert.ok(setTray(g, 'darzi', true));
  assert.equal(traysFor(g)[0].n, SHOPS.darzi.cups);
  const m = morningFor(g, 11);
  assert.equal(m.trays!.length, 1);
  g.day = 41;
  assert.ok(open(g));
  while (g.phase === 'open') run(g, 10);
  const worth = Math.round(SHOPS.darzi.cups * 50 * SHOPS.darzi.pay);
  assert.deepEqual(g.report!.trays, { cups: SHOPS.darzi.cups, worth, paid: 0 });
  assert.equal(owedByBazaar(g), worth);
  g.day = 46; // a Jumerat
  const paid = bookTrays(g, []).paid;
  assert.equal(paid, worth);
  assert.equal(owedByBazaar(g), 0);
});

test('good trays make an order grow, and two poor ones end it for a while', () => {
  const g = stall();
  newShop(g);
  setTray(g, 'darzi', true);
  const tray = (mood: number) => bookTrays(g, [{ id: 'darzi', n: 6, of: 6, worth: 270, mood, taste: mood }]);
  for (let i = 0; i < 3; i++) tray(0.9);
  assert.equal(g.bazaar!.darzi!.more, 2);
  tray(0.4);
  assert.ok(g.bazaar!.darzi!.on, 'one poor tray is forgiven');
  tray(0.4);
  assert.ok(!g.bazaar!.darzi!.on);
  g.phase = 'before';
  assert.ok(!setTray(g, 'darzi', true), 'not until they try again');
});
