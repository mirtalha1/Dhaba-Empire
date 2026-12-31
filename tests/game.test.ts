import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AWAY, EXTRAS, PRICE, RUSK, SNACK, THINGS, SPICES, RUNNER, START_CASH } from '../src/content/economy.ts';
import { borrow, buy, buyThing, comeBack, cupCostOf, cupsReady, goalToday, likelyCups, needsUdhaar, newGame, nextDay, open, run, shortages, stockAndOpen, stockQuote, topUp, cashNow, fetchMore, fetchOffer, shutUp, buyIce, fetchIce, iceOffer, weatherOf, buyMore, pricesOf, leavesTooLittle, topUpCost, type Game } from '../src/rules/game.ts';
import { comingNext, cupLift, perksOf } from '../src/rules/things.ts';
import { cupsFrom, noStock } from '../src/rules/stock.ts';
import { KEY, parse, pasteStall, readLocal, stallText, syncCloud, toCloud, writeLocal, type Doc } from '../src/save.ts';
import { greet, type Settings } from '../src/rules/morning.ts';
import { week } from '../tools/players.ts';

const HOUR = 3600_000;
const good = (seed = 1): Game => ({ ...newGame(seed, 0), settings: { recipe: [3, 4, 3], price: PRICE.start } });
const finish = (g: Game) => { while (g.phase === 'open') run(g, 10); };
const morning = (g: Game) => { topUp(g, likelyCups(g)); assert.ok(open(g)); finish(g); };
const box = () => { const kept = new Map<string, string>(); return { kept, getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) }; };

test('the cash box adds up, line by line, every morning', () => {
  const g = good();
  for (let d = 0; d < 6; d++) {
    const had = g.cash;
    morning(g);
    const r = g.report!;
    assert.equal(r.before, had);
    assert.equal(r.before - r.bought + r.took + r.tips + (r.reward ?? 0) + (r.other ?? 0) + (r.repaid ?? 0) - (r.power ?? 0) - (r.wire ?? 0) - r.gas - r.lent, r.after);
    assert.equal(r.after, g.cash);
    nextDay(g);
  }
});

test('when the shelf runs out, nobody else is served and nothing goes below nothing', () => {
  const g = good();
  g.shelf = { ...noStock(), milk: 30, patti: 40, sugar: 60 };
  assert.equal(cupsReady(g), 10);
  assert.ok(open(g));
  finish(g);
  const r = g.report!;
  assert.equal(r.sold, 10);
  assert.ok(/ran out/.test(r.advice), r.advice);
  assert.ok(Object.values(g.shelf).every((n) => n >= 0));
});

test('a new morning already covers the likely crowd and the goal, and opens in one tap', () => {
  const g = newGame(1, 0);
  assert.ok(cupsReady(g) >= likelyCups(g), `${cupsReady(g)} cups for ${likelyCups(g)} likely`);
  assert.ok(cupsReady(g) >= goalToday(g).target, 'the first goal is in reach');
  assert.equal(shortages(g), null);
  assert.deepEqual(stockQuote(g), { cost: 0, udhaar: 0, cups: cupsReady(g) });
  assert.ok(stockAndOpen(g));
  assert.equal(g.phase, 'open');
  assert.equal(g.cash, START_CASH);
});

test('one tap stocks up to the likely crowd, spends what it quoted, and opens', () => {
  const g = good();
  g.shelf = { ...noStock(), milk: 10, patti: 10, sugar: 10 };
  const want = likelyCups(g), had = g.cash, quote = stockQuote(g);
  assert.ok(quote.cost > 0 && quote.udhaar === 0);
  assert.ok(stockAndOpen(g));
  assert.equal(g.phase, 'open');
  assert.equal(g.cash, had - quote.cost);
  assert.ok(cupsFrom(g.shelf, g.settings.recipe, g.settings.sweet) >= want);
});

test('an empty shelf and empty box still open in one tap, with the shopkeeper lending', () => {
  const g = good();
  g.cash = 0;
  g.shelf = noStock();
  const quote = stockQuote(g);
  assert.ok(quote.udhaar > 0);
  assert.ok(stockAndOpen(g));
  assert.equal(g.phase, 'open');
  assert.equal(g.lent, quote.udhaar);
  assert.ok(cupsFrom(g.shelf, g.settings.recipe, g.settings.sweet) >= 10);
  finish(g);
  assert.ok(g.cash >= 0);
});

test('nobody can get stuck: with no money and an empty shelf the shopkeeper lends, and is paid back', () => {
  const g = good();
  g.cash = 0;
  g.shelf = noStock();
  assert.equal(open(g), false);
  for (let d = 0; d < 8; d++) {
    if (needsUdhaar(g)) assert.ok(borrow(g));
    topUp(g, likelyCups(g));
    assert.ok(open(g), `morning ${d + 1} could not open`);
    finish(g);
    assert.ok(g.cash >= 0);
    nextDay(g);
  }
  assert.equal(g.owed, 0);
  assert.ok(g.cash > 1000);
});

test('a pack bought this morning can be put back for what it cost; last week\'s stock cannot', () => {
  const g = good();
  const shelf = { ...g.shelf };
  assert.equal(buy(g, 'milk', -1), false);
  assert.ok(buy(g, 'milk', 1) && buy(g, 'patti', 1));
  assert.ok(buy(g, 'milk', -1) && buy(g, 'patti', -1));
  assert.equal(g.cash, START_CASH);
  assert.deepEqual(g.shelf, shelf);
});

test('half the milk left over turns; patti and sugar keep', () => {
  const g = good();
  g.cash = 10_000;
  topUp(g, 120);
  open(g);
  finish(g);
  const used = g.report!.sold;
  assert.ok(g.report!.soured > 0);
  assert.equal(g.shelf.milk + g.report!.soured, g.morning!.shelf.milk);
  assert.equal(g.shelf.patti, g.morning!.shelf.patti);
  assert.ok(used > 0);
});

test('time away never moves the calendar, never costs, and is counted for no more than a night', () => {
  const g = good();
  comeBack(g, 100 * HOUR);
  assert.equal(g.away, null, 'a stall that has never opened earns nothing');
  morning(g);
  nextDay(g);
  const { day, cash, shelf } = structuredClone(g);
  comeBack(g, g.seen + HOUR);
  assert.equal(g.away, null);
  comeBack(g, g.seen + 1000 * HOUR);
  assert.equal(g.away!.times, AWAY.most);
  assert.equal(g.day, day);
  assert.deepEqual(g.shelf, shelf);
  assert.equal(g.cash, cash + g.away!.share);
  assert.ok(g.away!.share >= 0);
});

test('a morning left open is finished by the clock', () => {
  const g = good();
  topUp(g, 40);
  open(g);
  run(g, 30);
  comeBack(g, g.seen + HOUR);
  assert.equal(g.phase, 'done');
  assert.ok(g.report!.sold > 0);
  assert.equal(g.day, 1);
});

test('one played morning earns more than a whole night away', () => {
  const g = good();
  morning(g);
  nextDay(g);
  const had = g.cash;
  morning(g);
  const played = g.cash - had;
  nextDay(g);
  comeBack(g, g.seen + 24 * HOUR);
  assert.ok(played > g.away!.share, `${played} against ${g.away!.share}`);
});

test('a saved morning carries on exactly as if it had never stopped', () => {
  const a = good(), b = good();
  for (const g of [a, b]) { topUp(g, 40); open(g); run(g, 47.3); }
  const c = parse(JSON.stringify(b)) as Game;
  finish(a);
  finish(c);
  assert.deepEqual(c.report, a.report);
  assert.deepEqual(c.shelf, a.shelf);
});

test('an older copy is never written over a newer one, and an unreadable one is kept', () => {
  const store = box(), g = good();
  assert.equal(writeLocal(store, g), null);
  const old = structuredClone(g);
  writeLocal(store, g);
  writeLocal(store, g);
  assert.equal(writeLocal(store, old)!.saves, g.saves);
  assert.equal((parse(store.getItem(KEY)) as Game).saves, g.saves);

  store.setItem(KEY, '{broken');
  assert.equal(readLocal(store), null);
  assert.equal(store.getItem(`${KEY}-unreadable`), '{broken');

  store.setItem(KEY, JSON.stringify({ v: 99 }));
  assert.equal(readLocal(store), 'newer');
  assert.equal(writeLocal(store, g), null);
  assert.equal(store.getItem(KEY), JSON.stringify({ v: 99 }));
});

/** A stand-in for the private copy on the page's database. */
const elsewhere = (g: Game | null, fromCache = false) => {
  const d = { kept: (g ? toCloud(g) : null) as unknown, get: async () => ({ exists: d.kept !== null, data: () => d.kept, metadata: { fromCache } }), set: async (v: unknown) => void (d.kept = v) };
  return d satisfies Doc;
};
const kept = (d: { kept: unknown }) => parse((d.kept as { game: string }).game) as Game;

test('the private copy is read before it is written, and a newer one is carried on from', async () => {
  const theirs = { ...good(1), saves: 40, cash: 9000 }, mine = { ...good(2), saves: 12 };
  const d = elsewhere(theirs);
  const got = await syncCloud(d, mine, false) as Game;
  assert.equal(got.cash, 9000);
  assert.equal(kept(d).cash, 9000);
  assert.equal(await syncCloud(d, { ...mine, saves: 41 }, false), 'kept');
  assert.equal(kept(d).saves, 41);
});

test('a copy saved the same number of times is not written over from below', async () => {
  const theirs = { ...good(1), saves: 11, cash: 9000 }, mine = { ...good(2), saves: 11, cash: 500 };
  const d = elsewhere(theirs);
  const got = await syncCloud(d, mine, false) as Game;
  assert.equal(got.cash, 9000);
  assert.equal(got.saves, 11);
  assert.equal(kept(d).cash, 9000);
  assert.equal(await syncCloud(d, { ...mine, saves: 12 }, false), 'kept');
  assert.equal(kept(d).cash, 500);
});

test('a stall copied out and pasted back carries on, and one from a newer game is refused', () => {
  const src = good();
  morning(src);
  nextDay(src);
  const text = stallText(src);
  const current = { ...good(9), saves: src.saves + 4 };
  const back = pasteStall(text, current) as Game;
  assert.equal(back.day, src.day);
  assert.equal(back.cash, src.cash);
  assert.equal(back.saves, current.saves);
  const store = box();
  store.setItem(KEY, JSON.stringify(current));
  assert.equal(writeLocal(store, back), null);
  const keptHere = parse(store.getItem(KEY)) as Game;
  assert.deepEqual([keptHere.day, keptHere.cash], [src.day, src.cash]);
  assert.equal(pasteStall(JSON.stringify({ ...src, v: 99 }), current), 'newer');
  assert.equal(pasteStall('not a stall', current), null);
});

test('a stall begun in an empty browser never replaces one kept elsewhere, however often it was saved', async () => {
  const d = elsewhere({ ...good(1), saves: 30, cash: 9000 });
  const got = await syncCloud(d, { ...good(2), saves: 80 }, true) as Game;
  assert.equal(got.cash, 9000);
  assert.equal(got.saves, 80);
  assert.equal(kept(d).cash, 9000);
});

test('nothing is written on a doubtful answer, or over a copy it cannot read', async () => {
  const cached = elsewhere(null, true);
  assert.equal(await syncCloud(cached, good(), true), 'unsure');
  assert.equal(cached.kept, null);
  const later = elsewhere(null);
  later.kept = { saves: 5, game: JSON.stringify({ v: 99 }) };
  assert.equal(await syncCloud(later, { ...good(), saves: 500 }, false), 'unsure');
  assert.deepEqual(later.kept, { saves: 5, game: JSON.stringify({ v: 99 }) });
  const empty = elsewhere(null);
  assert.equal(await syncCloud(empty, good(), true), 'kept');
  assert.notEqual(empty.kept, null);
});

test('a new stall: something new can be bought most mornings, and there is always money for stock', () => {
  for (const settings of [{ recipe: [3, 4, 3], price: 55 }, { recipe: [3, 3, 3], price: 50 }] as Settings[]) {
    for (let seed = 0; seed < 12; seed++) {
      const r = week(seed, settings, 21);
      assert.ok(r.days.every((d) => d.sold >= 8), JSON.stringify(r.days.map((d) => d.sold)));
      // now and then a morning is spent saving for something bigger, but not more than two running
      // a feast has its own things to get ready
      const gaps = r.bought.map((got) => !got.length);
      let run = 0, longest = 0;
      for (const gap of gaps) { run = gap ? run + 1 : 0; longest = Math.max(longest, run); }
      assert.ok(longest <= 2 && gaps.filter(Boolean).length <= 7, `seed ${seed}: ${JSON.stringify(r.bought)}`);
    }
  }
});

test('the things on the stall each do something, and are bought once, from the morning they come', () => {
  const none = perksOf([]), all = perksOf(THINGS.map((t) => t.id));
  for (const k of ['more', 'patience', 'tip', 'rusk'] as const) assert.ok(all[k] > none[k], k);
  for (const k of ['pour', 'sours', 'gas'] as const) assert.ok(all[k] < none[k], k);
  // what goes in the pot does its work through the cup, and a deep freezer through what keeps overnight
  for (const thing of THINGS) if (!(thing.id in SPICES) && thing.id !== 'gur' && thing.id !== 'freezer') assert.notDeepEqual(perksOf(thing.id === 'tawa' ? ['nasreen', 'tawa'] : [thing.id]), thing.id === 'tawa' ? perksOf(['nasreen']) : none, thing.id);

  const g = newGame(1, 0);
  assert.equal(buyThing(g, 'rusks'), false, 'not on offer on the first morning');
  assert.equal(buyThing(g, 'garland'), true);
  assert.equal(buyThing(g, 'garland'), false);
  assert.equal(g.cash, START_CASH - THINGS[0].rupees);
  assert.equal(comingNext([], 3, { steps: [4] })?.id, 'rusks');
});

test('a stall saved when the slate was the only thing to buy keeps it', () => {
  const g = newGame(1, 0) as unknown as Record<string, unknown>;
  delete g.things;
  g.v = 2;
  g.slate = true;
  const back = parse(JSON.stringify(g)) as Game;
  assert.deepEqual(back.things, ['slate']);
  assert.equal('slate' in back, false);
});

test('what goes in the pot costs a little, lifts the cup in its weather, and is paid for out of the takings', () => {
  assert.ok(cupLift({ masala: ['adrak'] }, 'rain') > cupLift({ masala: ['adrak'] }, 'clear'));
  assert.ok(cupLift({ masala: ['elaichi'] }, 'clear') > cupLift({ masala: ['adrak'] }, 'clear'));
  assert.equal(cupLift({}, 'rain'), 0);
  const plain = newGame(5, 0), spiced = newGame(5, 0);
  spiced.things = ['adrak'];
  spiced.settings.masala = ['adrak'];
  assert.equal(cupCostOf(spiced), cupCostOf(plain) + SPICES.adrak.cup);
  let packs = 0;
  for (const g of [plain, spiced]) { g.day = 2; topUp(g, 40); if (g === spiced) packs = g.more?.adrak ?? 0; open(g); while (g.phase === 'open') run(g, 10); }
  const r = spiced.report!;
  // the jar is bought at the market: a pack comes with the basket, and topping up pays for the next
  assert.ok(r.sold > 0);
  assert.equal(spiced.larder!.adrak, Math.max(0, EXTRAS.adrak.pack * (1 + packs) - r.sold));
  assert.equal(r.before - r.bought + r.took + r.tips + (r.reward ?? 0) + (r.other ?? 0) + (r.repaid ?? 0) - (r.power ?? 0) - (r.wire ?? 0) - r.gas - r.lent, r.after);
  // on a foggy morning more pay the same price for it
  assert.ok(r.sold >= plain.report!.sold, `${r.sold} against ${plain.report!.sold}`);
});

test('a shelf that runs out can be filled again while the stall is open, and serving carries on', () => {
  const g = newGame(7, 0);
  g.shelf = { milk: 9, patti: 50, sugar: 80, gur: 0 };
  assert.ok(open(g));
  run(g, 90);
  const m = g.morning!;
  assert.ok(m.soldOut, 'three cups go quickly');
  const sold = m.tally.sold, box = cashNow(g), offer = fetchOffer(g)!;
  assert.ok(offer.cost > 0 && offer.cost <= box);
  assert.ok(m.due.length, 'people are still on their way');
  assert.ok(fetchMore(g));
  assert.equal(cashNow(g), box - offer.cost);
  run(g, 120);
  assert.equal(m.soldOut, null);
  assert.ok(m.tally.sold > sold + 3, `served ${m.tally.sold} after ${sold}`);
  run(g, 400);
  const r = g.report!;
  assert.equal(r.before - r.bought + r.took + r.tips + (r.reward ?? 0) + (r.other ?? 0) + (r.repaid ?? 0) - (r.power ?? 0) - (r.wire ?? 0) - r.gas - r.lent, r.after);
  assert.match(r.advice, /ran out|good morning|said|walked|went/i);
});

test('people go on coming to an empty stall until noon, and find it finished', () => {
  const g = newGame(7, 0);
  g.shelf = { milk: 9, patti: 50, sugar: 80, gur: 0 };
  open(g);
  run(g, 100);
  const missed = g.morning!.tally.missed;
  run(g, 150);
  assert.ok(g.morning!.tally.missed > missed + 5);
});

test('the stall can be closed early: the takings are kept and the name moves less', () => {
  const g = newGame(7, 0), all = newGame(7, 0);
  for (const x of [g, all]) { x.shelf = { milk: 500, patti: 500, sugar: 500, gur: 0 }; open(x); }
  run(g, 100);
  run(all, 400);
  const took = g.morning!.tally.took + g.morning!.tally.tips;
  assert.ok(shutUp(g));
  assert.equal(g.phase, 'done');
  assert.equal(g.report!.took + g.report!.tips, took);
  assert.ok(g.stars <= all.stars);
  assert.equal(shutUp(g), false);
});

/** The first game and morning, from day 31 on, that come up hot. */
function hot(): Game {
  const g = newGame(7, 0);
  for (g.day = 31; weatherOf(g) !== 'heat'; g.day++);
  g.cash = 20000;
  g.stars = 2;
  g.things.push('matka');
  topUp(g, 90);
  return g;
}

test('ice in the matka keeps people who would walk on in the heat, and melts by night', () => {
  const sold = (blocks: number) => {
    const g = hot();
    for (let i = 0; i < blocks; i++) assert.ok(buyIce(g, 1));
    assert.ok(open(g));
    run(g, 1000);
    assert.equal(g.ice, undefined);
    return g.report!;
  };
  const none = sold(0), two = sold(2);
  assert.ok(none.parched! > 6, `${none.parched} walked on with no ice`);
  assert.equal(none.drank, 0);
  assert.equal(two.ice, 200);
  assert.ok(two.drank! > 8 && two.drank! <= 16, `${two.drank} drank`);
  assert.ok(two.sold > none.sold + 5, `${two.sold} against ${none.sold}`);
  assert.equal(two.before - two.bought - two.ice! + two.took + two.tips + (two.reward ?? 0) + (two.other ?? 0) + (two.repaid ?? 0) - (two.power ?? 0) - (two.wire ?? 0) + (two.rusks ?? 0) + (two.snacks ?? 0) + (two.pakora ?? 0) - two.gas - (two.spice ?? 0) - (two.wage ?? 0), two.after);
});

test('more ice can be sent for once the matka goes warm, at half as much again', () => {
  const g = hot();
  buyIce(g, 1);
  open(g);
  assert.equal(fetchIce(g), false);
  while (g.morning!.ice) run(g, 1);
  const before = g.cash;
  assert.ok(iceOffer(g));
  assert.ok(fetchIce(g));
  assert.equal(before - g.cash, 150);
  run(g, 1000);
  assert.equal(g.report!.ice, 250);
});

test('there is no ice to buy on a mild morning, with no matka, or with lassi to sell', () => {
  const mild = newGame(7, 0);
  mild.things.push('matka');
  assert.equal(buyIce(mild, 1), false);
  const dry = hot(), lassi = hot();
  dry.things = [];
  lassi.things.push('lassi');
  assert.equal(buyIce(dry, 1), false);
  assert.equal(buyIce(lassi, 1), false);
});

test('about two blocks of ice pay best on a hot morning', () => {
  const earned = [0, 1, 2, 3, 4].map((blocks) => {
    let sum = 0;
    for (let seed = 1, days = 0; days < 60; seed++) {
      const g = hot();
      g.seed = seed;
      if (weatherOf(g) !== 'heat') continue;
      days++;
      for (let i = 0; i < blocks; i++) buyIce(g, 1);
      topUp(g, 110);
      open(g);
      run(g, 1000);
      // the money, with what is left on the shelf counted at about what it cost
      sum += g.cash + g.shelf.milk * 8 + g.shelf.patti * 2 + g.shelf.sugar;
    }
    return sum / 60;
  });
  assert.equal(earned.indexOf(Math.max(...earned)), 2, earned.map(Math.round).join(', '));
});

test('what fills the things on the stall is bought at the market and can run out', () => {
  const g = newGame(5, 0);
  g.day = 2;
  g.cash = 5000;
  g.things = ['rusks', 'adrak'];
  g.settings.masala = ['adrak'];
  g.larder = { rusk: 2, adrak: 3 };
  topUp(g, 0);
  assert.ok(buy(g, 'milk', 1) && buy(g, 'milk', 1) && buy(g, 'patti', 1) && buy(g, 'sugar', 1));
  g.larder = { rusk: 2, adrak: 3 };
  open(g);
  run(g, 1000);
  assert.equal(g.report!.rusks, 2 * RUSK.price);
  assert.deepEqual(g.larder, { rusk: 0, adrak: 0 });
  assert.match(g.report!.advice, /ran out/);
  nextDay(g);
  const before = g.cash;
  assert.ok(buyMore(g, 'rusk', 1));
  assert.equal(before - g.cash, EXTRAS.rusk.rupees);
  assert.equal(g.larder!.rusk, EXTRAS.rusk.pack);
  assert.ok(buyMore(g, 'rusk', -1));
  assert.equal(g.cash, before);
  assert.equal(buyMore(g, 'dahi', 1), false, 'no lassi on this stall');
});

test('the market can be visited while the stall is open', () => {
  const g = newGame(5, 0);
  topUp(g, 10);
  open(g);
  run(g, 20);
  const shelf = g.morning!.shelf.milk, cash = g.cash;
  assert.ok(buy(g, 'milk', 1));
  // a tenth more than in the morning, for whoever runs for it
  assert.equal(cash - g.cash, Math.ceil(pricesOf(g).milk * RUNNER));
  assert.equal(g.morning!.shelf.milk, shelf + 25);
  assert.equal(buy(g, 'milk', -1), false);
  run(g, 1000);
  const r = g.report!;
  assert.equal(r.before - r.bought + r.took + r.tips + (r.reward ?? 0) + (r.other ?? 0) + (r.repaid ?? 0) - (r.power ?? 0) - (r.wire ?? 0) - r.gas - r.lent, r.after);
});

test('a purchase that would leave too little for stock is asked about first', () => {
  const g = newGame(7, 0);
  g.shelf = { milk: 0, patti: 0, sugar: 0, gur: 0 };
  const shopping = topUpCost(g, likelyCups(g)), price = THINGS.find((t) => t.id === 'garland')!.rupees;
  g.cash = price + shopping;
  assert.equal(leavesTooLittle(g, 'garland'), false);
  g.cash = price + Math.floor(shopping / 2);
  assert.equal(leavesTooLittle(g, 'garland'), true);
});

test('a tapped customer says something, and one who has sipped a good cup may tip once', () => {
  const g = good(3);
  g.settings.recipe = [3, 4, 3];   // as Lalamusa likes it
  topUp(g, likelyCups(g));
  assert.ok(open(g));
  let tipped = 0, said = 0;
  while (g.phase === 'open') {
    run(g, 2);
    for (const c of g.morning?.customers ?? []) {
      const before = c.says;
      const rupees = greet(g.morning!, c.id);
      if (c.says !== before) said++;
      if (rupees) { tipped++; assert.equal(greet(g.morning!, c.id), 0, 'only one tip each'); }
    }
  }
  assert.ok(said > 0, 'somebody answered');
  assert.ok(tipped > 0, 'somebody tipped');
});

test('snack packets come with the strips, sell at the printed price and run out', () => {
  const g = newGame(5, 0);
  g.day = 2;
  g.cash = 5000;
  g.things = ['packets'];
  assert.ok(buy(g, 'milk', 1) && buy(g, 'milk', 1) && buy(g, 'patti', 1) && buy(g, 'sugar', 1));
  g.larder = { packet: 1 };
  open(g);
  run(g, 1000);
  assert.equal(g.report!.snacks, SNACK.price);
  assert.equal(g.larder!.packet, 0);
});
