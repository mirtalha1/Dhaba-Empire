// How long a day lasts, in the hours on the clock and in the player's own seconds. Every day runs from dawn to the
// evening light; the first days go by quickly and later ones take their time. With a light line of its own the
// stall stays open into the night.
import { DAY, MORNING } from '../content/economy.ts';
import { weekday } from './week.ts';

const early = (day: number) => DAY.first.find(([until]) => day <= until);
/** The player's seconds from dawn to evening on this day. */
export const daySeconds = (day: number, chapter = 1): number => early(day)?.[1] ?? DAY.seconds[Math.min(chapter, DAY.seconds.length) - 1];

export interface Shape {
  /** The player's seconds the whole day takes. */
  seconds: number;
  /** How many come by, against what a full day brings. */
  crowd: number;
  /** The hours on the clock it opens and shuts. */
  from: number;
  until: number;
}

/** Ramzan and the cinemas trade from sunset, which lamps of your own do not change. */
export function dayShape(day: number, chapter: number, lit: boolean, evening: boolean): Shape {
  const light = daySeconds(day, chapter), night = lit && !evening;
  return {
    seconds: night ? Math.round(light * DAY.lit) : light,
    // a short day brings fewer people, and the night brings a few more
    crowd: (early(day)?.[2] ?? 1) * (night ? DAY.litCrowd : 1),
    from: evening ? DAY.evening : DAY.opens,
    until: evening ? 24 : night ? DAY.night : DAY.closes,
  };
}

/** A day saved before the days grew longer is five minutes, six to noon. */
export const spanOf = (m: { seconds?: number }): number => m.seconds ?? MORNING.seconds;
export const hoursOf = (m: { from?: number; until?: number }, evening = false): readonly [number, number] => [m.from ?? (evening ? DAY.evening : DAY.opens), m.until ?? (evening ? 24 : 12)];

/** The hour on the clock when this much of the day has passed. */
export const hourAt = (m: { seconds?: number; from?: number; until?: number }, time: number, evening = false): number => {
  const [from, until] = hoursOf(m, evening);
  return from + (Math.min(time, spanOf(m)) / spanOf(m)) * (until - from);
};

/**
 * How busy the road is, hour by hour from six: a rush at dawn, a lull late in the morning, a bump at lunch, a slow
 * afternoon and a tea rush before sunset. The last four are the drivers at night.
 */
export const DAY_RUSH = [1.35, 1.4, 1.2, 0.7, 0.5, 0.65, 1.05, 1.1, 0.55, 0.5, 1.15, 1.3, 0.9] as const;
export const NIGHT_RUSH = [0.85, 0.75, 0.65, 0.55] as const;

/** Friday's own shape: the noon prayers empty the road, and the road makes up for it straight after. */
export function dayRush(base: readonly number[], day: number): readonly number[] {
  if (!weekday(day).prayer) return base;
  const dipped = base.map((v, i) => (i === 5 ? v * 0.25 : i === 6 ? v * 1.7 : i === 7 ? v * 1.3 : v));
  const sum = base.reduce((a, v) => a + v, 0), kept = dipped.reduce((a, v) => a + v, 0);
  return dipped.map((v) => (kept ? (v * sum) / kept : v));
}
