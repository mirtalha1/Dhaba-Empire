// The weather of each day. The picture shows it and the rules count it, so they are picked in one place.
import { makeRng } from './rng.ts';

export type Weather = 'clear' | 'fog' | 'rain';

/** The same game and day always have the same weather. A new stall gets a clear first day, then a foggy one. */
export function weatherFor(day: number, seed: number): Weather {
  if (day <= 1) return 'clear';
  if (day === 2) return 'fog';
  const roll = makeRng(seed + day * 7919)();
  return roll < 0.55 ? 'clear' : roll < 0.85 ? 'fog' : 'rain';
}
