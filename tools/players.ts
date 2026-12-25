// Pretend players: play many mornings with a fixed habit and see what it earns. Run with `npm run players`.
import { PRICE, START_CASH, NAME } from '../src/content/economy.ts';
import { advance, openMorning, usualStall, type Settings } from '../src/rules/morning.ts';
import { answer, borrow, buySlate, likelyCups, needsUdhaar, newGame, nextDay, open, run, setCup, topUp, type Game } from '../src/rules/game.ts';
import { PEOPLE, WHO } from '../src/content/characters.ts';
import { cardOf } from '../src/rules/people.ts';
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

/** A whole first week: stock up for what is likely, open, and buy the slate once it can be afforded. */
export function week(seed: number, settings: Settings) {
  const g = newGame(seed * 7717 + 3, 0);
  g.settings = structuredClone(settings);
  const days = [];
  let slateDay: number | null = null;
  for (let d = 1; d <= 7; d++) {
    if (buySlate(g)) slateDay = d;
    if (needsUdhaar(g)) borrow(g);
    topUp(g, likelyCups(g));
    open(g);
    while (g.phase === 'open') run(g, 10);
    days.push({ ...g.report! });
    nextDay(g);
  }
  return { days, slateDay, cash: g.cash, stars: g.stars };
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
export function friends(seed: number, mornings: number, reply: 'yes' | 'no', listens = true) {
  const g = newGame(seed * 7717 + 3, 0);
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
  for (let seed = 0; seed < 3; seed++) {
    const w = week(seed, { recipe: [3, 4, 3], price: 55 });
    console.log(`week ${seed}: slate day ${w.slateDay}, end Rs ${w.cash}, ${w.stars.toFixed(2)} stars`);
    for (const d of w.days) console.log(`  ${d.day}: sold ${d.sold} bought ${d.bought} took ${d.took} cash ${d.after} | ${d.advice}`);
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
