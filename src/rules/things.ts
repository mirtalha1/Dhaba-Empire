// What the small things on the stall add up to.
import { seatsOut } from './places.ts';
import { BLENDS, BLEND_LIFT, BREWS, CROWD, GAS, GUR, IN_POT, MOOD, NIMBU_HEAT, ON_TOP, SEAT, FAMILY, MORNING, SOURS, SPICES, STEPS, TARP, THINGS, WEATHER_PEOPLE } from '../content/economy.ts';
import type { DishId } from './dishes.ts';
import { serves } from './sides.ts';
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
  /** What the neighbour asks for the day's use of his wire. */
  wire: number;
  gas: number;
  rusk: number;
  /** Snack packets are hung up to sell. */
  snacks: number;
  /** How many times the usual number come on a rainy morning. */
  rain: number;
  /** What is made and sold beside the chai. */
  sides: DishId[];
  /** Whether there are pakoray to sell. */
  pakora: number;
  /** Whether there is lassi, and how many come on a hot day. */
  lassi: number;
  heat: number;
  kashmiri: number;
  naan: number;
  /** What the hired hands are paid each day, besides the cook. */
  wage: number;
  /** What is taken off the price of the market's goods. */
  cheaper: number;
  /** The share more of people who take their cup away, and so need no place to drink it. */
  togo?: number;
  /** What is taken off the price of milk alone, for buying it by the big can. */
  bulk?: number;
  /** There is a roof over the stall. */
  roof: boolean;
  /** There is a tarpal over it instead. */
  covered?: boolean;
  /** A tarpaulin is stretched over the charpais. */
  tarp: boolean;
  /** There is a hall upstairs, and families come to sit in it. */
  families?: boolean;
  /** The drinking places that have a seat. */
  seats?: readonly number[];
  /** How many plates the cook gets through, beside her usual. */
  plates?: number;
  /** There is a table where people sit, so they order more to eat. */
  table?: boolean;
  /** Somebody carries the cups to people where they stand, so nobody comes to the end of the table for one. */
  carried?: boolean;
  /** Stars the name stands above what the cup earns, for what has been done for the town. */
  name?: number;
}

/**
 * What is of use in this weather: in the rain the charpais are stood up out of the wet, so they bring nobody in,
 * unless the tarpaulin is over them.
 */
export const inUse = (owned: readonly ThingId[], weather: Weather): ThingId[] => owned.filter((id) => weather !== 'rain' || (id !== 'charpai3' && id !== 'mez' && id !== 'bench' && id !== 'bench2' && (owned.includes('tarp') || (id !== 'charpai' && id !== 'charpai2'))));

/** How much more somebody who sits orders than somebody on their feet. */
export const seatHungry = (p: Pick<Perks, 'table'>): number => (p.table ? SEAT.table : SEAT.hungry);

/** The share of people who take their cup away with them, and so need nowhere to stand. */
export const takesAway = (p: Pick<Perks, 'togo'>): number => MORNING.takeaway + (p.togo ?? 0);

/** How many of the usual come out in this weather. */
export function peopleIn(weather: Weather, perks: Perks): number {
  let many = weather === 'rain' ? perks.rain : weather === 'heat' ? perks.heat : WEATHER_PEOPLE[weather];
  // a cover wins back most of those the rain or the dust would have kept at home, and gives shade in the heat
  if (perks.tarp && (weather === 'rain' || weather === 'dust') && many < TARP.full) many += (TARP.full - many) * TARP.back;
  if (perks.tarp && weather === 'heat') many *= TARP.shade;
  return many;
}

export function perksOf(owned: readonly ThingId[]): Perks {
  const out: Perks = { more: 1, patience: MORNING.patience, tip: MOOD.tipChance, pour: MORNING.pour, sours: SOURS, gas: GAS, rusk: 0, snacks: 0, rain: WEATHER_PEOPLE.rain, sides: serves(owned), pakora: 0, lassi: 0, heat: WEATHER_PEOPLE.heat, kashmiri: 0, naan: 0, wage: 0, cheaper: 0, roof: roofed(owned), covered: owned.includes('tarpal') && !roofed(owned), tarp: owned.includes('tarp'), wire: 0 };
  let quick = 1, staffed: number = MORNING.pour, kettle = 1;
  for (const thing of THINGS) {
    if (!owned.includes(thing.id)) continue;
    const t = thing as { togo?: number; bulk?: number; plates?: number; more?: number; patience?: number; tip?: number; pour?: number; quick?: number; sours?: number; gas?: number; rusk?: number; snacks?: number; rain?: number; pakora?: number; lassi?: number; kashmiri?: number; naan?: number; wage?: number; cheaper?: number; families?: boolean };
    if (t.families) out.families = true;
    out.more *= t.more ?? 1;
    out.patience += t.patience ?? 0;
    out.tip += t.tip ?? 0;
    // the brass kettle quickens whoever is at it; a faster pair of hands does not throw its speed away
    if (t.pour) {
      if (thing.id === 'kettle') kettle = MORNING.pour / t.pour;
      else staffed = Math.min(staffed, t.pour);
    }
    quick *= t.quick ?? 1;
    if (thing.id === 'guddu') out.carried = true;
    if (thing.id === 'mez') out.table = true;
    out.sours = t.sours ?? out.sours;
    out.gas -= t.gas ?? 0;
    out.rusk += t.rusk ?? 0;
    out.snacks += t.snacks ?? 0;
    out.rain = Math.max(out.rain, t.rain ?? 0);
    out.pakora += t.pakora ?? 0;
    out.lassi += t.lassi ?? 0;
    if (t.lassi) out.heat = 1;
    out.kashmiri += t.kashmiri ?? 0;
    out.naan += t.naan ?? 0;
    out.wage += t.wage ?? 0;
    out.cheaper += t.cheaper ?? 0;
    if (t.togo) out.togo = (out.togo ?? 0) + t.togo;
    if (t.bulk) out.bulk = t.bulk;
    if (t.plates) out.plates = (out.plates ?? 1) * t.plates;
  }
  const seats = seatsOut(owned, false).flatMap((cot) => cot.spots as readonly number[]);
  if (seats.length) out.seats = seats;
  out.pour = staffed / kettle;
  if (out.more > CROWD.full) out.more = CROWD.full * (out.more / CROWD.full) ** CROWD.past;
  if (out.sides.includes('nimbu')) out.heat = Math.max(out.heat, NIMBU_HEAT);
  // somebody to carry the glasses leaves the hands at the kettle free to pour
  out.pour *= quick;
  if (out.families) out.pour /= FAMILY.stove;
  return out;
}

export type Spice = keyof typeof SPICES;
export const SPICE_IDS = Object.keys(SPICES) as Spice[];
export type BrewId = keyof typeof BREWS;
/** Everything about a cup, besides its three bars, that changes what people make of it. */
export interface Flavour { masala?: readonly Spice[] | null; sweet?: 'gur' | null; brew?: BrewId | null }

/** The name a pot goes by, where its two go well together, or nothing. */
export function blendOf(pot: readonly Spice[], sweet: 'gur' | null | undefined): string {
  const two = pot.filter((m) => m !== ON_TOP), top = pot.filter((m) => m === ON_TOP);
  const named = [pot, two, ...two.map((m) => [m, ...top])].map((x) => [...x].sort().join('+')).find((k) => BLENDS[k]);
  return named ? BLENDS[named] : sweet && pot.includes('dalcheeni') ? BLENDS['dalcheeni+gur'] : '';
}
/** What a tap on a spice does to the pot: in or out. A third one pushes out the one that has been in longest. */
export function potWith(pot: readonly Spice[], spice: Spice): Spice[] {
  if (pot.includes(spice)) return pot.filter((m) => m !== spice);
  const two = pot.filter((m) => m !== ON_TOP);
  const out = spice !== ON_TOP && two.length >= IN_POT ? two[0] : null;
  return [...pot.filter((m) => m !== out), spice];
}
/** How much more the cup is worth for what is in it and how it was brewed, on a morning like this. */
export function cupLift(c: Flavour, weather: Weather): number {
  const pot = c.masala ?? [];
  return pot.reduce((a, m) => a + SPICES[m].love[weather], 0) + (c.sweet ? GUR.love[weather] : 0)
    + (blendOf(pot, c.sweet) ? BLEND_LIFT : 0) + BREWS[c.brew ?? 'normal'].taste;
}
export const spiceCost = (pot: readonly Spice[] | null | undefined): number => (pot ?? []).reduce((a, m) => a + SPICES[m].cup, 0);

const roofed = (owned: readonly ThingId[]): boolean => owned.includes('chhappar') || owned.includes('tin') || owned.includes('pakka');
const ready = (t: Thing, owned: readonly ThingId[]): boolean => !(t.id === 'tarpal' && roofed(owned)) && (!('needs' in t) || (t.needs === 'roof' ? roofed(owned) : owned.includes(t.needs)));
/** The mornings on which chapters two and three began, and those on which each step of the first chapter came. */
export interface Came { since?: readonly number[]; steps?: readonly number[] }
/** Whether something has come on offer by this morning. */
export const hasCome = (t: { step?: number; ch?: number; day?: number }, day: number, { since = [], steps = [] }: Came): boolean => {
  if (t.day && day < t.day) return false;
  const at = t.ch ? since[t.ch - 2] : t.step ? steps[t.step - 1] : -Infinity;
  return at !== undefined && day >= at;
};
/** The steps with those added that this many cups and closed days have brought by this morning. Nothing that came goes away. */
export const stepsBy = (steps: readonly number[], cups: number, closed: number, morning: number): number[] =>
  STEPS.slice(1).reduce<number[]>((all, s, i) => (i < all.length || i > all.length || cups < s.cups || closed < s.days ? all : [...all, morning]), [...steps]);
const out = (t: Thing, day: number, came: Came): boolean => hasCome(t as { step?: number; ch?: number; day?: number }, day, came);
/** What can be bought this morning. Some things hang from the roof, and wait for one. */
export const offered = (owned: readonly ThingId[], day: number, came: Came = {}): Thing[] => THINGS.filter((t) => !('free' in t) && out(t, day, came) && !owned.includes(t.id) && ready(t, owned));
/** What comes on offer the morning after this one. */
export const comingNext = (owned: readonly ThingId[], day: number, came: Came = {}): Thing | undefined => offered(owned, day + 1, came).find((t) => !out(t, day, came));
/** The first thing whose first morning this is, whether or not the stall already has it. */
export const newThing = (owned: readonly ThingId[], day: number, came: Came = {}): Thing | undefined => THINGS.find((t) => !('free' in t) && out(t, day, came) && !out(t, day - 1, came) && ready(t, owned));
