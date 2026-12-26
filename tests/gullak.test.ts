import assert from 'node:assert/strict';
import test from 'node:test';
import { daysToPayday, weekday } from '../src/rules/week.ts';
import { writeDay, weeks, type Daybook } from '../src/rules/daybook.ts';
import { breakPot, canBreak, inPot, putBy, setShare, takeOut } from '../src/rules/gullak.ts';
import { buyMore, newGame, offeredNow, priceOfThing } from '../src/rules/game.ts';
import { saveFor, saving } from '../src/rules/shop.ts';

test('the week runs from Peer, and no butcher opens on Mangal or Budh', () => {
  assert.equal(weekday(1).name, 'Peer');
  assert.equal(weekday(8).name, 'Peer');
  assert.equal(weekday(4).name, 'Jumerat');
  assert.equal(daysToPayday(5), 6);
  const g = newGame(1, 0);
  Object.assign(g, { things: ['kabab'], cash: 5000, day: 2 });
  assert.equal(buyMore(g, 'qeema', 1), false);
  g.day = 4;
  assert.equal(buyMore(g, 'qeema', 1), true);
});

test('the gullak takes a share of a day, keeps the shopping back, and breaks to buy', () => {
  const g = newGame(1, 0);
  Object.assign(g, { day: 5, cash: 3000 });
  const id = offeredNow(g)[0].id, price = priceOfThing(g, id);
  saveFor(g, id);
  setShare(g, 0.5);
  assert.equal(putBy(g, 200), 100);
  assert.equal(inPot(g), 100);
  assert.equal(saving(g)!.short, Math.max(0, price - g.cash - 100));
  const cash = g.cash;
  assert.equal(takeOut(g), 100);
  assert.equal(g.cash, cash + 100);
  // a box too thin for tomorrow's stock gives nothing up
  g.cash = 50;
  assert.equal(putBy(g, 1000), 0);
  g.cash = price;
  g.pot!.in = 1;
  assert.ok(canBreak(g));
  assert.equal(breakPot(g)!.id, id);
  assert.ok(g.things.includes(id));
  assert.equal(inPot(g), 0);
});

test('the daybook keeps two months, the best day and what the weeks came to', () => {
  const book: Daybook = { days: [] };
  for (let d = 1; d <= 70; d++) writeDay(book, { d, cups: 10, made: d, sky: 'clear', notes: [] });
  assert.equal(book.days.length, 63);
  assert.deepEqual(book.best, { d: 70, made: 70 });
  assert.equal(weeks(book, 70).now, 64 + 65 + 66 + 67 + 68 + 69 + 70);
  assert.equal(weeks(book, 70).before, 57 + 58 + 59 + 60 + 61 + 62 + 63);
});
