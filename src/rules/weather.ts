// The weather of each day. The picture shows it and the rules count it, so they are picked in one place.
import { festivalOn, seasonOf } from './calendar.ts';
import { makeRng } from './rng.ts';

export type Weather = 'clear' | 'fog' | 'rain' | 'heat' | 'dust';

/**
 * The same game and day always have the same weather, and it keeps to the season. A new stall gets a clear first
 * day, then a foggy one, and its first big day, the convoy on the third morning, is never rained off. Nobody flies kites in the rain: Basant is always clear.
 */
export function weatherFor(day: number, seed: number): Weather {
  if (day <= 1) return 'clear';
  if (day === 2) return 'fog';
  if (festivalOn(day)?.festival.id === 'basant') return 'clear';
  let roll = makeRng(seed + day * 7919)();
  for (const [weather, share] of Object.entries(seasonOf(day).weather)) if ((roll -= share) < 0) return day === 3 && weather === 'rain' ? 'clear' : weather as Weather;
  return 'clear';
}
