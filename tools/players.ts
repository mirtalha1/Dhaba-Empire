// Pretend players: play many mornings with a fixed habit and see what it earns. Run with `npm run players`.
import { PRICE, START_CASH, NAME } from '../src/content/economy.ts';
import { advance, openMorning, usualStall, type Settings } from '../src/rules/morning.ts';
import { advanceChapter, answer, borrow, buyThing, getReady, priceOfThing, likelyCups, needsUdhaar, newGame, nextDay, open, run, setCup, topUp, topUpCost, type Game } from '../src/rules/game.ts';
import { PEOPLE, WHO } from '../src/content/characters.ts';
import { SPICE_IDS, potWith, type Spice, type ThingId } from '../src/rules/things.ts';
import { GUR, SPICES } from '../src/content/economy.ts';
import { offeredNow, weatherOf } from '../src/rules/game.ts';
import { cardOf } from '../src/rules/people.ts';
import { festivalOn } from '../src/rules/calendar.ts';
import type { Recipe } from '../src/rules/cup.ts';

export function play(settings: Settings, seeds = 60, mornings = 1) {
  const sum = { sold: 0, profit: 0, tooDear: 0, poorCup: 0, gaveUp: 0, stars: 0, complaints: 0 };
  for (let n = 0; n < seeds; n++) {
    let stars: number = NAME.start;
    for (let d = 0; d < mornings; d++) {
      const m = openMorning(1000 * n + d + 7, usualStall(stars), settings);
      while (!m.done) advance(m, 10);
      stars = m.stars;
      sum.sold += m.tally.sold;
      sum.profit += m.tally.took + m.tally.tips - m.tally.cost;
      sum.tooDear += m.tally.tooDear;
      sum.poorCup += m.tally.poorCup;
      sum.gaveUp += m.tally.gaveUp;
      sum.complaints += m.tally.grumbles.flat().reduce((a, b) => a + b, 0);
    }
    sum.stars += stars;
  }
  const per = (v: number) => Math.round(v / (seeds * mornings));
  return { sold: per(sum.sold), profit: per(sum.profit), tooDear: per(sum.tooDear), poorCup: per(sum.poorCup), gaveUp: per(sum.gaveUp), complaints: per(sum.complaints), stars: Math.round((sum.stars / seeds) * 100) / 100 };
}

/** Buys whatever is on offer, oldest first, while there is still enough left over to stock the shelf. */
export function furnish(g: Game): ThingId[] {
  const got: ThingId[] = [];
  advanceChapter(g);
  for (const t of offeredNow(g)) if (g.cash - priceOfThing(g, t.id) >= topUpCost(g, likelyCups(g)) && buyThing(g, t.id)) got.push(t.id);
  return got;
}

/** The first mornings: buy what can be afforded, stock up for what is likely, and open. */
export function week(seed: number, settings: Settings, mornings = 7) {
  const g = newGame(seed * 7717 + 3, 0);
  g.settings = structuredClone(settings);
  const days = [], bought: ThingId[][] = [];
  for (let d = 1; d <= mornings; d++) {
    bought.push(furnish(g));
    // on a festival, get ready what it sells, if that still leaves enough to stock the shelf
    const on = festivalOn(g.day);
    if (on?.festival.prep && g.cash - on.festival.prep.cost >= topUpCost(g, likelyCups(g))) getReady(g);
    // whatever is on the shelf that suits the morning best goes in the pot
    const have = SPICE_IDS.filter((id) => g.things.includes(id) && SPICES[id].love[weatherOf(g)] > 0).sort((a, b) => SPICES[b].love[weatherOf(g)] - SPICES[a].love[weatherOf(g)]);
    g.settings.masala = have.reduceRight<Spice[]>((pot, id) => potWith(pot, id), []);
    g.settings.sweet = g.things.includes('gur') && GUR.love[weatherOf(g)] >= 0.05 ? 'gur' : null;
    if (needsUdhaar(g)) borrow(g);
    topUp(g, likelyCups(g));
    open(g);
    while (g.phase === 'open') run(g, 10);
    days.push({ ...g.report! });
    nextDay(g);
  }
  return { days, bought, cash: g.cash, stars: g.stars, things: g.things };
}

/** A player who listens: moves one bar of someone's cup whenever they say what is wrong with it. */
export function listen(g: Game): void {
  for (const { who, line } of g.report!.guests ?? []) {
    const cup = [...(g.people[who].cup ?? g.settings.recipe)] as Recipe;
    PEOPLE[who].wrong.forEach((ways, part) => ways.forEach((lines, way) => {
      if (lines.includes(line)) cup[part] += way === 0 ? 1 : -1;
    }));
    setCup(g, who, cup);
  }
}

/** Many mornings of getting to know the two with names, answering whatever is asked the same way. */
export function friends(seed: number, mornings: number, reply: 'yes' | 'no', listens = true, since: number[] = []) {
  const g = newGame(seed * 7717 + 3, 0);
  g.since = since;
  g.settings = { recipe: [3, 4, 3], price: 55 };
  const told: { day: number; who: string; title: string }[] = [];
  let lowest = g.cash;
  for (let d = 1; d <= mornings; d++) {
    for (const who of WHO) {
      const card = cardOf(who, g.people[who]);
      if (!card) continue;
      // yes waits until there is money for it
      if (answer(g, who, card.ask ? reply : 'ok')) told.push({ day: g.day, who, title: card.title });
    }
    if (needsUdhaar(g)) borrow(g);
    topUp(g, likelyCups(g));
    open(g);
    while (g.phase === 'open') run(g, 10);
    if (listens) listen(g);
    lowest = Math.min(lowest, g.cash);
    nextDay(g);
  }
  return { g, told, lowest };
}

if (import.meta.main) {
  for (const [name, settings] of [['good', { recipe: [3, 4, 3], price: 55 }], ['weak', { recipe: [3, 3, 3], price: 50 }]] as [string, Settings][]) {
    const w = week(1, settings, 14);
    console.log(`${name} player: end Rs ${w.cash}, ${w.stars.toFixed(2)} stars`);
    w.days.forEach((d, i) => console.log(`  ${d.day}: got ${w.bought[i].join(' ') || '-'} | sold ${d.sold} cash ${d.after} | ${d.advice}`));
  }
  console.log(`Start cash Rs ${START_CASH}. One morning, 60 players each.`);
  for (const recipe of [[3, 3, 3], [3, 4, 3], [1, 1, 1], [5, 5, 5]] as Recipe[]) console.log('cup', recipe.join(''), JSON.stringify(play({ recipe, price: PRICE.start })));
  for (let price = PRICE.min; price <= PRICE.max; price += PRICE.step) console.log('price', price, JSON.stringify(play({ recipe: [3, 4, 3], price })));
  console.log('ten good mornings', JSON.stringify(play({ recipe: [3, 4, 3], price: 55 }, 30, 10)));
  for (const reply of ['yes', 'no'] as const) {
    const f = friends(1, 30, reply);
    console.log(`30 mornings, saying ${reply}: ` + f.told.map((t) => `${t.day} ${t.title}`).join(' · '));
  }
}
