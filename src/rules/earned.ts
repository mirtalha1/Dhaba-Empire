// What earned today's money: the day is played again without one thing at a time, and the difference is what it was
// worth. The same few mornings are used each time, so that a thing which changes nothing comes out at nothing.
import { PAKORA, RUSK, SNACK, THINGS } from '../content/economy.ts';
import type { ThingId } from './things.ts';
import { morningFor, newGame, type Game } from './game.ts';
import { advance, type Morning } from './morning.ts';
import { takenFor } from './sides.ts';
import type { DishId } from './dishes.ts';

/** How many mornings each answer is the average of. */
const SEEDS = 6;
/** The things that change what a day takes. */
const TELLS = ['more', 'patience', 'tip', 'pour', 'gas', 'rain', 'rusk', 'snacks', 'serves', 'pakora', 'lassi', 'kashmiri', 'naan', 'wage'] as const;

export interface Earned { id: ThingId | 'decor' | 'recipe'; name: string; rupees: number }

/** What a morning leaves in the box from the counter, after the gas, the pot and the wages. */
function takings(m: Morning): number {
  const t = m.tally, p = m.perks;
  const plates = [...new Set(['pakora', 'lassi', 'pink', 'naan', ...Object.keys(t.sides ?? {})])].reduce((a, id) => a + takenFor(t, id as DishId), 0);
  // what went to the bazaar is money too, though it is paid later
  const trays = (m.sent ?? []).reduce((a, x) => a + x.worth - x.n * p.gas, 0);
  return trays + t.took + t.tips + (t.rusks ?? 0) * RUSK.price + (t.snacks ?? 0) * SNACK.price + plates - t.sold * p.gas - (t.spice ?? 0) - (p.pakora ? PAKORA.wage : 0) - (p.wage ?? 0) - (p.wire ?? 0);
}

function average(g: Game, seed: number): number {
  let all = 0;
  for (let k = 0; k < SEEDS; k++) {
    const m = morningFor(g, seed + k * 7919);
    while (!m.done) advance(m, 10);
    all += takings(m);
  }
  return all / SEEDS;
}

/**
 * Each thing that made a difference to the day just over, the most first. A negative sum means it cost more than it
 * brought. Nothing without a day to look back on. It takes a few seconds on a phone, so `pause` is called between one
 * thing and the next to let the screen breathe.
 */
export async function earnedToday(g: Game, pause: () => Promise<unknown> = async () => {}): Promise<Earned[]> {
  const m = g.morning, was = m?.opened, r = g.report;
  if (!m || !was || !r) return [];
  const day: Game = { ...g, phase: 'before', morning: null, settings: m.settings, shelf: was.shelf, larder: was.larder, things: was.things, stars: r.starsBefore, ice: was.ice };
  const sources: { id: Earned['id']; name: string; without: Game }[] = THINGS.filter((t) => day.things.includes(t.id) && TELLS.some((k) => k in t)).map((t) => ({ id: t.id, name: t.name, without: { ...day, things: day.things.filter((x) => x !== t.id) } }));
  if (day.decor) sources.push({ id: 'decor', name: 'Decorations', without: { ...day, decor: undefined } });
  sources.push({ id: 'recipe', name: 'Your cup, over a plain one', without: { ...day, settings: { ...day.settings, ...newGame(g.seed, 0).settings, price: day.settings.price } } });
  const base = average(day, m.seed);
  const least = Math.max(30, Math.abs(base) * 0.02), out: Earned[] = [];
  for (const { id, name, without } of sources) {
    await pause();
    const rupees = Math.round((base - average(without, m.seed)) / 10) * 10;
    if (Math.abs(rupees) >= least) out.push({ id, name, rupees });
  }
  return out.sort((a, b) => b.rupees - a.rupees);
}
