// A plain good player for 120 mornings, three seeds. The long game must still be standing after day 100:
// the morning reaches the end, the cash box never goes below zero, and the stars do not disappear.
import { week } from './players.ts';

const problems: string[] = [];
for (const seed of [1, 2, 3]) {
  const w = week(seed, { recipe: [3, 4, 3], price: 55 }, 120);
  const last = w.days.at(-1);
  console.log(`seed ${seed}: day ${last?.day ?? '?'}, end Rs ${w.cash}, ${w.stars.toFixed(2)} stars, ${w.things.length} things`);
  if (!last || last.day !== 120) problems.push(`seed ${seed}: the long run stopped at day ${last?.day ?? '?'}`);
  if (w.cash <= 0) problems.push(`seed ${seed}: the stall ended with Rs ${w.cash}`);
  if (w.stars <= 0) problems.push(`seed ${seed}: the stall lost its stars (${w.stars})`);
  if (w.days.some((d) => d.after < 0)) problems.push(`seed ${seed}: the cash box went below zero`);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
