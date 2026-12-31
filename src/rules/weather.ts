// The weather of each day. The picture shows it and the rules count it, so they are picked in one place.
import { festivalOn, seasonOf } from './calendar.ts';
import { makeRng } from './rng.ts';

export type Weather = 'clear' | 'fog' | 'rain' | 'heat' | 'dust';

/**
 * The same game and day always have the same weather, and it keeps to the season. A new stall gets a clear first
 * day, then a foggy one, and its first big day, the convoy on the third morning, is never rained off. No weather stays
 * for more than two days. Nobody flies kites in the rain: Basant is always clear.
 */
export function weatherFor(day: number, seed: number): Weather {
  // each day is picked knowing the two before it, so they are worked out in order and kept
  const known = days.get(seed) ?? [];
  if (days.size > 64 && !days.has(seed)) days.clear();
  days.set(seed, known);
  for (let d = known.length + 1; d <= day; d++) known.push(pick(d, seed, known));
  return known[Math.max(1, day) - 1];
}
const days = new Map<number, Weather[]>();
/** The most days running with the same weather: a third would ask the same cup again. */
export const SAME_RUN = 2;

function pick(day: number, seed: number, before: readonly Weather[]): Weather {
  if (day <= 1) return 'clear';
  if (day === 2) return 'fog';
  if (festivalOn(day)?.festival.id === 'basant') return 'clear';
  const last = before.slice(-SAME_RUN), tired = last.length === SAME_RUN && last.every((w) => w === last[0]) ? last[0] : null;
  const could = Object.entries(seasonOf(day).weather).filter(([w]) => w !== tired && !(day === 3 && w === 'rain'));
  let roll = makeRng(seed + day * 7919)() * could.reduce((a, [, share]) => a + share, 0);
  for (const [weather, share] of could) if ((roll -= share) < 0) return weather as Weather;
  return could[0][0] as Weather;
}
