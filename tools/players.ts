// Pretend players: play many mornings with a fixed habit and see what it earns. Run with `npm run players`.
import { PRICE, START_CASH, NAME } from '../src/content/economy.ts';
import { advance, openMorning, usualStall, type Settings } from '../src/rules/morning.ts';
import { borrow, buySlate, likelyCups, needsUdhaar, newGame, nextDay, open, run, topUp } from '../src/rules/game.ts';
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
}
