// Pretend players: play many mornings with a fixed habit and see what it earns. Run with `npm run players`.
import { PRICE, START_CASH, NAME } from '../src/content/economy.ts';
import { advance, openMorning, type Settings } from '../src/rules/morning.ts';
import type { Recipe } from '../src/rules/cup.ts';

export function play(settings: Settings, seeds = 60, mornings = 1) {
  const sum = { sold: 0, profit: 0, tooDear: 0, poorCup: 0, gaveUp: 0, stars: 0, complaints: 0 };
  for (let n = 0; n < seeds; n++) {
    let stars: number = NAME.start;
    for (let d = 0; d < mornings; d++) {
      const m = openMorning(1000 * n + d + 7, stars, settings);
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

if (import.meta.main) {
  console.log(`Start cash Rs ${START_CASH}. One morning, 60 players each.`);
  for (const recipe of [[3, 3, 3], [3, 4, 3], [1, 1, 1], [5, 5, 5]] as Recipe[]) console.log('cup', recipe.join(''), JSON.stringify(play({ recipe, price: PRICE.start })));
  for (let price = PRICE.min; price <= PRICE.max; price += PRICE.step) console.log('price', price, JSON.stringify(play({ recipe: [3, 4, 3], price })));
  console.log('ten good mornings', JSON.stringify(play({ recipe: [3, 4, 3], price: 55 }, 30, 10)));
}
