// What the small things on the stall add up to.
import { GAS, MOOD, MORNING, SOURS, SPICES, THINGS, WEATHER_PEOPLE } from '../content/economy.ts';
import type { Weather } from './weather.ts';

export type ThingId = (typeof THINGS)[number]['id'];
export type Thing = (typeof THINGS)[number];

/** The stall as its things make it. */
export interface Perks {
  /** How many times the usual number of people stop. */
  more: number;
  patience: number;
  tip: number;
  pour: number;
  /** The share of left-over milk that turns. */
  sours: number;
  gas: number;
  rusk: number;
  /** How many times the usual number come on a rainy morning. */
  rain: number;
  /** Whether there are pakoray to sell. */
  pakora: number;
  /** Whether there is lassi, and how many come on a hot day. */
  lassi: number;
  heat: number;
}

export function perksOf(owned: readonly ThingId[]): Perks {
  const out: Perks = { more: 1, patience: MORNING.patience, tip: MOOD.tipChance, pour: MORNING.pour, sours: SOURS, gas: GAS, rusk: 0, rain: WEATHER_PEOPLE.rain, pakora: 0, lassi: 0, heat: WEATHER_PEOPLE.heat };
  for (const thing of THINGS) {
    if (!owned.includes(thing.id)) continue;
    const t = thing as { more?: number; patience?: number; tip?: number; pour?: number; sours?: number; gas?: number; rusk?: number; rain?: number; pakora?: number; lassi?: number };
    out.more *= t.more ?? 1;
    out.patience += t.patience ?? 0;
    out.tip += t.tip ?? 0;
    out.pour = t.pour ?? out.pour;
    out.sours = t.sours ?? out.sours;
    out.gas -= t.gas ?? 0;
    out.rusk += t.rusk ?? 0;
    out.rain = Math.max(out.rain, t.rain ?? 0);
    out.pakora += t.pakora ?? 0;
    out.lassi += t.lassi ?? 0;
    if (t.lassi) out.heat = 1;
  }
  return out;
}

export type Spice = keyof typeof SPICES;
export const SPICE_IDS = Object.keys(SPICES) as Spice[];
/** How much more the cup is worth with this in the pot, on a morning like this. */
export const liftOf = (spice: Spice | null | undefined, weather: Weather): number => (spice ? SPICES[spice].love[weather] : 0);
export const spiceCost = (spice: Spice | null | undefined): number => (spice ? SPICES[spice].cup : 0);

const roofed = (owned: readonly ThingId[]): boolean => owned.includes('chhappar') || owned.includes('tin');
/** What can be bought this morning, in the order it came on offer. Some things hang from the roof, and wait for one. */
export const offered = (owned: readonly ThingId[], day: number): Thing[] => THINGS.filter((t) => t.day <= day && !owned.includes(t.id) && (!('needs' in t) || roofed(owned)));
/** What comes on offer the morning after this one. */
export const comingNext = (owned: readonly ThingId[], day: number): Thing | undefined => THINGS.find((t) => t.day === day + 1 && (!('needs' in t) || roofed(owned)));
