import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PEOPLE, WHO } from '../src/content/characters.ts';
import { PARTS_OF_LAHORE, SPOTS, TOWNS } from '../src/content/cities.ts';
import { THINGS } from '../src/content/economy.ts';
import { advanceChapter, canMove, goals, likelyCups, managers, move, newGame, nextPart, offeredNow, open, payPart, pricesOf, run, topUp, type Game } from '../src/rules/game.ts';
import { guestsFor } from '../src/rules/people.ts';
import { parse } from '../src/save.ts';
import { VISIT } from '../src/content/home.ts';
import { atHome, buyForHome, canVisit, greetings, homeThings, nextVisit, raises, visit } from '../src/rules/home.ts';

const famous = (): Game => {
  const g = newGame(4, 0);
  Object.assign(g, { day: 70, cash: 300000, stars: 4.2, served: 7000, since: [25, 45], things: THINGS.map((t) => t.id) });
  g.people.master.met = 3;
  return g;
};
const finish = (g: Game) => { while (g.phase === 'open') run(g, 10); };

test('the place in Lahore is paid in four parts, each needing the money and the name', () => {
  const g = famous();
  g.cash = 600000;
  assert.equal(PARTS_OF_LAHORE.reduce((a, p) => a + p.cost, 0), 500000);
  g.stars = 3.5;
  assert.equal(payPart(g), false);
  g.stars = 4.2;
  for (const part of PARTS_OF_LAHORE) {
    assert.equal(nextPart(g)?.id, part.id);
    const had = g.cash;
    assert.ok(payPart(g));
    assert.equal(g.cash, had - part.cost);
  }
  assert.ok(goals(g).every((x) => x.done));
  assert.ok(canMove(g));
});

test('the new stall is bare and unknown, and the old one is kept as it was left', () => {
  const g = famous();
  g.paid = 4;
  g.settings = { recipe: [3, 3, 2], price: 60 };
  const had = g.cash, things = g.things.length;
  assert.deepEqual(managers(g), ['bashir', 'nasreen']);
  assert.equal(move(g, 'anarkali', 'cousin', 25000), false);
  assert.ok(move(g, 'anarkali', 'nasreen', 25000));
  assert.equal(g.cash, 25000);
  assert.equal(g.stars, 0);
  assert.equal(g.things.length, 0);
  assert.equal(g.home!.cash, had - 25000);
  assert.equal(g.home!.things.length, things);
  assert.equal(g.home!.people.master.met, 3);
  assert.equal(g.people.master.met, 0);
  assert.deepEqual(g.settings.recipe, [3, 3, 2]);
  // its things start again from the first step, and what comes later has to be earned again
  assert.ok(offeredNow(g).some((t) => t.id === 'garland') && !offeredNow(g).some((t) => t.id === 'radio'));
  assert.equal(move(g, 'lakshmi', 'nasreen', 25000), false);
});

test('in Lahore the share from home is counted in the box, prices are dearer and only Lahore’s people come', () => {
  const g = famous();
  g.paid = 4;
  const was = pricesOf(g).patti;
  assert.ok(move(g, 'shahdara', 'bashir', 50000));
  assert.ok(pricesOf(g).patti > was);
  const who = new Set(Array.from({ length: 20 }, (_, i) => guestsFor(g.people, g.day + i, 5, g.since, g.city, g.arrived)).flat().map((x) => x.who));
  assert.deepEqual([...who].sort(), ['hina', 'jeera']);
  assert.deepEqual(WHO.filter((w) => PEOPLE[w].city), ['jeera', 'hina']);
  topUp(g, likelyCups(g));
  assert.ok(open(g));
  assert.equal(g.morning!.town, 'shahdara');
  finish(g);
  const r = g.report!;
  assert.equal(r.home, g.home!.sends);
  assert.equal(r.before - r.bought + r.took + r.tips + (r.reward ?? 0) + (r.other ?? 0) + (r.repaid ?? 0) - (r.power ?? 0) - (r.wire ?? 0) + r.home! - r.gas - r.lent, r.after);
});

test('every place in Lahore can be opened and survives a week, and keeps after a save', () => {
  for (const spot of SPOTS) {
    const g = famous();
    g.paid = 4;
    assert.ok(move(g, spot, 'bashir', 10000));
    g.settings = { recipe: [...TOWNS[spot].likes] as [number, number, number], price: 60 };
    for (let d = 0; d < 7; d++) {
      topUp(g, likelyCups(g));
      assert.ok(open(g), `${spot} ${d}`);
      finish(g);
      assert.ok(g.cash >= 0 && g.report!.sold > 0);
      g.day++;
      g.phase = 'before';
      g.morning = null;
    }
    const back = parse(JSON.stringify(g));
    assert.ok(back && back !== 'newer');
    assert.equal(back.city, spot);
    assert.equal(back.home!.things.length, g.home!.things.length);
  }
});

test('whoever minds home cannot be hired in Lahore, and the chapter does not ask for them', () => {
  const g = famous();
  g.paid = 4;
  assert.ok(move(g, 'anarkali', 'bashir', 10000));
  Object.assign(g, { day: g.day + 40, served: 2000, stars: 3, since: [], steps: [1, 1, 1, 1], things: THINGS.filter((t) => !('ch' in t) && !['nasreen', 'bashir', 'guddu'].includes(t.id)).map((t) => t.id) });
  assert.ok(advanceChapter(g));
  g.day += 20;
  assert.ok(!offeredNow(g).some((t) => t.id === 'bashir'));
  assert.ok(offeredNow(g).some((t) => t.id === 'guddu'));
  assert.ok(!goals(g).some((x) => x.name.includes('Bashir')));
});

test('from Lahore you can go back now and then, take the tin or stand at the kettle, and buy for the old stall', () => {
  const g = famous();
  g.paid = 4;
  g.people.amma.met = 2;
  g.people.amma.answers.vet = 'yes';
  assert.equal(canVisit(g), false);
  assert.ok(move(g, 'anarkali', 'bashir', 50000));
  g.home!.things = g.home!.things.filter((id) => id !== 'generator');
  assert.equal(atHome(g, 'tin'), false);
  const sends = g.home!.sends;
  assert.ok(visit(g));
  assert.equal(g.cash, 50000 - VISIT.fare);
  assert.ok(visit(g));
  assert.equal(g.cash, 50000 - VISIT.fare);
  assert.equal(greetings(g).length, 2);
  assert.match(greetings(g)[1], /calf/);
  assert.ok(atHome(g, 'kettle'));
  assert.equal(atHome(g, 'tin'), false);
  assert.equal(g.home!.sends, sends + VISIT.kettle);
  const generator = homeThings(g).find((t) => t.id === 'generator')!;
  assert.ok(buyForHome(g, 'generator'));
  assert.equal(g.home!.sends, sends + VISIT.kettle + raises(generator.rupees));
  assert.equal(buyForHome(g, 'generator'), false);
  g.day += 1;
  assert.equal(nextVisit(g), VISIT.every - 1);
  assert.equal(visit(g), false);
  g.day += VISIT.every - 1;
  assert.ok(visit(g));
  const had = g.cash;
  assert.ok(atHome(g, 'tin'));
  assert.equal(g.cash, had + g.home!.sends * VISIT.tin);
  const back = parse(JSON.stringify(g));
  assert.ok(back && back !== 'newer' && back.visited === g.day);
});
