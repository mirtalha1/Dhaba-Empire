// How a trading day passes: the colour of the sky and of everything under it, the lamps, who is on the road and what
// is heard. All of it is worked out from how far through the day it is, so it can be checked without a picture.
import type { Weather } from '../rules/weather.ts';

export interface Light {
  /** A wash over the sky only: its top and bottom colour, and how much of it shows. */
  top: number;
  low: number;
  wash: number;
  /** Multiplied over the whole picture: white changes nothing. */
  tint: number;
  /** A white glare laid over everything as the sun gets high, from 0. */
  glare: number;
  /** How brightly lamps, windows and headlights show, 0 to 1. */
  lamps: number;
  /** Mist lying on the fields. */
  mist: number;
  /** The sun: across the picture and down the sky as shares, and its colour. */
  sun: { x: number; y: number; colour: number };
}

type Key = readonly [k: number, top: number, low: number, wash: number, tint: number, glare: number, lamps: number, mist: number, sunX: number, sunY: number, sun: number];

/** Six in the morning to noon. */
const MORNING: readonly Key[] = [
  [0, 0x1f2660, 0xff7f55, 0.96, 0x8d83c4, 0, 1, 0.4, 0.09, 1.0, 0xff7a3c],
  [0.14, 0x4a66ae, 0xffa766, 0.9, 0xd9b3b4, 0, 0.65, 0.28, 0.13, 0.82, 0xffa552],
  [0.28, 0x6f9fd6, 0xffd694, 0.7, 0xffe2b4, 0, 0.1, 0.08, 0.19, 0.62, 0xffd58a],
  [0.46, 0x5aa9e6, 0xffe3b8, 0, 0xffffff, 0, 0, 0, 0.27, 0.46, 0xffffff],
  [0.7, 0x4f9fe0, 0xd8efff, 0.45, 0xffffff, 0.04, 0, 0, 0.36, 0.3, 0xffffff],
  [1, 0xd6e6ea, 0xfffdf0, 0.94, 0xfff1c8, 0.24, 0, 0, 0.46, 0.1, 0xffffff],
];
/** Sunset to late evening, in Ramzan and among the cinemas. */
const EVENING: readonly Key[] = [
  [0, 0x4a3f86, 0xff8a3c, 0.92, 0xffc49c, 0, 0.2, 0, 0.82, 0.8, 0xff7a3c],
  [0.2, 0x2e2a68, 0xd0607a, 0.75, 0xc69cc0, 0, 0.6, 0, 0.86, 1.1, 0xff5a3c],
  [0.45, 0x171c46, 0x8a527a, 0, 0x8a8ac8, 0, 1, 0, 0.86, 1.2, 0xff5a3c],
  [1, 0x0a0d2a, 0x2c2a58, 0.8, 0x6a70ac, 0, 1, 0, 0.86, 1.2, 0xff5a3c],
];

const mix = (a: number, b: number, t: number): number => {
  const part = (shift: number) => Math.round(((a >> shift) & 255) + (((b >> shift) & 255) - ((a >> shift) & 255)) * t) << shift;
  return part(16) | part(8) | part(0);
};

/** The light when the day is this far gone, from 0 to 1. */
export function daylight(k: number, weather: Weather, evening = false): Light {
  const keys = evening ? EVENING : MORNING, at = Math.min(1, Math.max(0, k));
  let i = 1;
  while (i < keys.length - 1 && at > keys[i][0]) i++;
  const a = keys[i - 1], b = keys[i], t = (at - a[0]) / (b[0] - a[0]);
  const num = (n: 3 | 5 | 6 | 7 | 8 | 9) => a[n] + (b[n] - a[n]) * t;
  const col = (n: 1 | 2 | 4 | 10) => mix(a[n], b[n], t);
  const out: Light = { top: col(1), low: col(2), wash: num(3), tint: col(4), glare: num(5), lamps: num(6), mist: num(7), sun: { x: num(8), y: num(9), colour: col(10) } };
  // under cloud or dust the colours are quieter, but the day still goes from dim to bright
  if (weather === 'rain' || weather === 'dust' || weather === 'fog') {
    out.wash *= 0.4;
    out.glare *= 0.3;
    if (weather === 'rain' && !evening) out.tint = mix(0x808cb4, 0xf0f2ff, Math.min(1, at * 1.4));
    if (weather === 'fog') out.mist = Math.max(out.mist, 0.3 * (1 - at));
  }
  return out;
}

/** The hour on the clock, from six in the morning or six at night. */
export const hourOf = (k: number, evening = false): number => (evening ? 18 : 6) + Math.min(1, Math.max(0, k)) * 6;

/** When the trains go by, far off across the fields, as shares of the day. */
export const TRAINS: readonly (readonly [number, number])[] = [[0.08, 0.2], [0.62, 0.74]];
/** How far across the picture a train has got, 0 to 1, or null when there is none. */
export function trainAt(k: number): number | null {
  const run = TRAINS.find(([from, to]) => k >= from && k <= to);
  return run ? (k - run[0]) / (run[1] - run[0]) : null;
}

/** When the children walk to school, as shares of the day. */
export const SCHOOL = [0.22, 0.44] as const;
/** How far along their way the children are, or null when none are out. They stay in from rain and dust. */
export function schoolAt(k: number, weather: Weather, holiday: boolean, evening = false): number | null {
  if (holiday || evening || weather === 'rain' || weather === 'dust' || k < SCHOOL[0] || k > SCHOOL[1]) return null;
  return (k - SCHOOL[0]) / (SCHOOL[1] - SCHOOL[0]);
}

/** How long between vehicles against the usual: a quiet road at dawn, busy at eight, slack in the noon sun. */
export function roadGap(k: number, evening = false): number {
  if (evening) return k < 0.4 ? 0.7 : k < 0.75 ? 1.2 : 2.2;
  return k < 0.16 ? 2.4 : k < 0.28 ? 1.2 : k < 0.55 ? 0.55 : k < 0.75 ? 0.9 : 1.6;
}

export type Call = 'rooster' | 'sparrows' | 'crow' | 'bell' | 'school' | 'horn' | 'putter' | 'koel' | 'kite' | 'crickets' | 'rain' | 'cicada';
/** What is heard round the stall at this time, and about how many seconds pass between one and the next. */
export function calls(k: number, weather: Weather, evening = false): readonly (readonly [Call, number])[] {
  if (weather === 'rain') return [['rain', 1], ...(k > 0.3 ? [['horn', 22] as const] : [])];
  if (evening) return k < 0.3 ? [['crow', 5], ['sparrows', 3], ['horn', 12], ['bell', 14]] : [['crickets', 1.6], ['horn', 25]];
  if (k < 0.16) return [['rooster', 9], ['sparrows', 2], ['bell', 30]];
  if (k < 0.45) return [['sparrows', 3], ['crow', 9], ['bell', 8], ['putter', 14], ['school', 17]];
  if (k < 0.7) return [['horn', 7], ['putter', 9], ['bell', 13], ['crow', 14]];
  return [['koel', 8], ['kite', 15], ['horn', 18], ...(weather === 'heat' ? [['cicada', 2.5] as const] : [])];
}
