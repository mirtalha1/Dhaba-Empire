// What the small things on the stall add up to.
import { GAS, MOOD, MORNING, SOURS, THINGS } from '../content/economy.ts';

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
}

export function perksOf(owned: readonly ThingId[]): Perks {
  const out: Perks = { more: 1, patience: MORNING.patience, tip: MOOD.tipChance, pour: MORNING.pour, sours: SOURS, gas: GAS, rusk: 0 };
  for (const thing of THINGS) {
    if (!owned.includes(thing.id)) continue;
    const t: { more?: number; patience?: number; tip?: number; pour?: number; sours?: number; gas?: number; rusk?: number } = thing;
    out.more *= t.more ?? 1;
    out.patience += t.patience ?? 0;
    out.tip += t.tip ?? 0;
    out.pour = t.pour ?? out.pour;
    out.sours = t.sours ?? out.sours;
    out.gas -= t.gas ?? 0;
    out.rusk += t.rusk ?? 0;
  }
  return out;
}

/** What can be bought this morning, in the order it came on offer. */
export const offered = (owned: readonly ThingId[], day: number): Thing[] => THINGS.filter((t) => t.day <= day && !owned.includes(t.id));
/** What comes on offer the morning after this one. */
export const comingNext = (day: number): Thing | undefined => THINGS.find((t) => t.day === day + 1);
