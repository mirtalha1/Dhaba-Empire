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
  [0, 0x4a66ae, 0xffa766, 0.92, 0xc8b4d8, 0, 0, 0.35, 0.09, 1.0, 0xff7a3c],
  [0.14, 0x5c86c6, 0xffbc7e, 0.9, 0xecc8b8, 0, 0, 0.26, 0.13, 0.82, 0xffa552],
  [0.28, 0x6f9fd6, 0xffd694, 0.7, 0xffe2b4, 0, 0, 0.08, 0.19, 0.62, 0xffd58a],
  [0.46, 0x5aa9e6, 0xffe3b8, 0, 0xffffff, 0, 0, 0, 0.27, 0.46, 0xffffff],
  [0.7, 0x4f9fe0, 0xd8efff, 0.45, 0xffffff, 0.04, 0, 0, 0.36, 0.3, 0xffffff],
  [1, 0xd6e6ea, 0xfffdf0, 0.94, 0xfff1c8, 0.24, 0, 0, 0.46, 0.1, 0xffffff],
];
/**
 * Noon to the night, by the hour on the clock: the glare, a warm afternoon, the sunset and the lamps coming on. A
 * stall with no light of its own shuts at seven, so up to seven it is still evening light and nothing is lit.
 */
const LATER: readonly Key[] = [
  [12, 0xd6e6ea, 0xfffdf0, 0.94, 0xfff1c8, 0.24, 0, 0, 0.46, 0.1, 0xffffff],
  [13.5, 0xd6e6ea, 0xfffdf0, 0.9, 0xfff1c8, 0.2, 0, 0, 0.55, 0.12, 0xffffff],
  [15.5, 0x5aa0e0, 0xffe8c0, 0.45, 0xfff6e4, 0.05, 0, 0, 0.66, 0.3, 0xfff6e0],
  [17, 0x5b7fc0, 0xffc070, 0.75, 0xffd9a0, 0, 0, 0, 0.76, 0.55, 0xffc060],
  [18.3, 0x5b6fb8, 0xff9a48, 0.92, 0xffc894, 0, 0, 0, 0.82, 0.76, 0xff8a3c],
  [19, 0x565c9e, 0xff8a4a, 0.92, 0xffb888, 0, 0, 0, 0.84, 0.86, 0xff6a3c],
  [19.7, 0x2e2a68, 0xd0607a, 0.75, 0xc69cc0, 0, 0.8, 0, 0.86, 1.1, 0xff5a3c],
  [20.3, 0x171c46, 0x8a527a, 0, 0x8a8ac8, 0, 1, 0, 0.86, 1.2, 0xff5a3c],
  [23, 0x0a0d2a, 0x2c2a58, 0.8, 0x6a70ac, 0, 1, 0, 0.86, 1.2, 0xff5a3c],
];
/** Sunset to late evening, in Ramzan and among the cinemas. */
const EVENING: readonly Key[] = [
  [0, 0x4a3f86, 0xff8a3c, 0.92, 0xffc49c, 0, 0.2, 0, 0.82, 0.8, 0xff7a3c],
  [0.2, 0x2e2a68, 0xd0607a, 0.75, 0xc69cc0, 0, 0.6, 0, 0.86, 1.1, 0xff5a3c],
  [0.45, 0x171c46, 0x8a527a, 0, 0x8a8ac8, 0, 1, 0, 0.86, 1.2, 0xff5a3c],
  [1, 0x0a0d2a, 0x2c2a58, 0.8, 0x6a70ac, 0, 1, 0, 0.86, 1.2, 0xff5a3c],
];
/** Four azans through a trading day, as shares of the day, each staying for a short while. */
export const AZANS = [0.05, 0.5, 0.76, 0.97] as const;
export const AZAN_SPAN = 0.08;
export function azanAt(k: number): { at: number; p: number } | null {
  for (const at of AZANS) if (k >= at && k < at + AZAN_SPAN) return { at, p: (k - at) / AZAN_SPAN };
  return null;
}

const mix = (a: number, b: number, t: number): number => {
  const part = (shift: number) => Math.round(((a >> shift) & 255) + (((b >> shift) & 255) - ((a >> shift) & 255)) * t) << shift;
  return part(16) | part(8) | part(0);
};

/** The hour on the clock when this much of a day is gone, from six in the morning or six at night. */
export const hourOf = (k: number, evening = false, until = 12): number => (evening ? 18 + Math.min(1, Math.max(0, k)) * 6 : 6 + Math.min(1, Math.max(0, k)) * (until - 6));

/** The light when the day is this far gone, from 0 to 1. A day that is not an evening runs until `until` o'clock. */
export function daylight(k: number, weather: Weather, evening = false, until = 12): Light {
  const at = Math.min(1, Math.max(0, k)), hour = hourOf(at, evening, until);
  // the first six hours are keyed by shares of a morning, the rest by the clock
  const keys = evening ? EVENING : hour <= 12 ? MORNING : LATER, x = evening ? at : hour <= 12 ? (hour - 6) / 6 : hour;
  let i = 1;
  while (i < keys.length - 1 && x > keys[i][0]) i++;
  const a = keys[i - 1], b = keys[i], t = (x - a[0]) / (b[0] - a[0]);
  const num = (n: 3 | 5 | 6 | 7 | 8 | 9) => a[n] + (b[n] - a[n]) * t;
  const col = (n: 1 | 2 | 4 | 10) => mix(a[n], b[n], t);
  const out: Light = { top: col(1), low: col(2), wash: num(3), tint: col(4), glare: num(5), lamps: num(6), mist: num(7), sun: { x: num(8), y: num(9), colour: col(10) } };
  // under cloud or dust the colours are quieter, but the day still goes from dim to bright
  if (weather === 'rain' || weather === 'dust' || weather === 'fog') {
    out.wash *= 0.4;
    out.glare *= 0.3;
    // grey all day, giving way to the dark as the sun goes
    if (weather === 'rain' && !evening) out.tint = mix(mix(0xa0acc8, 0xf0f2ff, Math.min(1, (hour - 6) / 4.3)), out.tint, Math.min(1, Math.max(0, (hour - 16) / 2)));
    if (weather === 'fog' && !evening) out.mist = Math.max(out.mist, 0.3 * (1 - (hour - 6) / 6));
    else if (weather === 'fog') out.mist = Math.max(out.mist, 0.3 * (1 - at));
  }
  return out;
}

/** Whoever trades after dark with no meter of their own hangs a lantern: what is drawn at the stall. */
export const atStall = (things: readonly string[], evening: boolean): readonly string[] =>
  evening && !things.includes('meter') && !things.includes('laltain') ? [...things, 'laltain'] : things;

/** When the trains go by, far off across the fields, as shares of the day. */
export const TRAINS: readonly (readonly [number, number])[] = [[0.08, 0.2], [0.62, 0.74]];
/** How the train is drawn: the length of a carriage, how many there are, and where the head starts and ends. */
export const TRAIN = { car: 15, cars: 6, lead: 4, tail: 8 } as const;
/** How far across the picture a train has got, 0 to 1, or null when there is none. */
export function trainAt(k: number): number | null {
  const run = TRAINS.find(([from, to]) => k >= from && k <= to);
  return run ? (k - run[0]) / (run[1] - run[0]) : null;
}
/** Where the front of the train is across the picture, for a given width. */
export function trainHead(k: number, w: number): number | null {
  const at = trainAt(k);
  return at === null ? null : -TRAIN.lead + at * (w + TRAIN.car * (TRAIN.cars + 1) + TRAIN.tail);
}
/**
 * A share of the day at which a carriage lies across a pole at `poleX`, so the check can look at what is drawn over
 * the pole. The train's front is placed so carriage `carriage` is centred on the pole.
 */
export function trainKForPole(w: number, poleX: number, carriage = 2): number {
  const head = poleX + (carriage + 1) * TRAIN.car - (TRAIN.car - 1) / 2;
  const at = (head + TRAIN.lead) / (w + TRAIN.car * (TRAIN.cars + 1) + TRAIN.tail);
  const [from, to] = TRAINS[0];
  return from + at * (to - from);
}

/** When the children walk to school, as shares of the six hours from six. */
export const SCHOOL = [0.22, 0.44] as const;
/** How far along their way the children are, or null when none are out. They stay in from rain and dust. */
export function schoolAt(k: number, weather: Weather, holiday: boolean, evening = false, until = 12): number | null {
  // as shares of the six hours of a morning
  const x = (hourOf(k, false, until) - 6) / 6;
  if (holiday || evening || weather === 'rain' || weather === 'dust' || x < SCHOOL[0] || x > SCHOOL[1]) return null;
  return (x - SCHOOL[0]) / (SCHOOL[1] - SCHOOL[0]);
}

/** How long between vehicles against the usual: a quiet road at dawn, busy at eight, slack in the heat, busy again at five. */
export function roadGap(k: number, evening = false, until = 12): number {
  if (evening) return k < 0.4 ? 0.7 : k < 0.75 ? 1.2 : 2.2;
  const hour = hourOf(k, false, until);
  return hour < 6.96 ? 2.4 : hour < 7.68 ? 1.2 : hour < 9.3 ? 0.55 : hour < 10.5 ? 0.9 : hour < 12 ? 1.6 : hour < 14 ? 0.9 : hour < 16 ? 1.6 : hour < 18.5 ? 0.6 : hour < 20 ? 1 : 2;
}

export type Call = 'rooster' | 'sparrows' | 'crow' | 'bell' | 'school' | 'horn' | 'putter' | 'koel' | 'kite' | 'crickets' | 'rain' | 'cicada';
/** What is heard round the stall at this time, and about how many seconds pass between one and the next. */
export function calls(k: number, weather: Weather, evening = false, until = 12): readonly (readonly [Call, number])[] {
  if (weather === 'rain') return [['rain', 1], ...(k > 0.3 ? [['horn', 22] as const] : [])];
  if (evening) return k < 0.3 ? [['crow', 5], ['sparrows', 3], ['horn', 12], ['bell', 14]] : [['crickets', 1.6], ['horn', 25]];
  const hour = hourOf(k, false, until);
  if (hour < 6.96) return [['rooster', 9], ['sparrows', 2], ['bell', 30]];
  if (hour < 8.7) return [['sparrows', 3], ['crow', 9], ['bell', 8], ['putter', 14], ['school', 17]];
  if (hour < 10.2) return [['horn', 7], ['putter', 9], ['bell', 13], ['crow', 14]];
  if (hour < 16) return [['koel', 8], ['kite', 15], ['horn', 18], ...(weather === 'heat' ? [['cicada', 2.5] as const] : [])];
  if (hour < 19) return [['sparrows', 2.5], ['crow', 6], ['bell', 8], ['horn', 9], ['putter', 12]];
  return [['crickets', 1.6], ['horn', 25]];
}
