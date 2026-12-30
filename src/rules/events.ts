// Which mornings are out of the ordinary. The same seed and day always give the same answer.
import { EVENTS } from '../content/events.ts';
import { FIRST_BIG_DAY, WEATHER_WANTS } from '../content/economy.ts';
import type { CityId } from '../content/cities.ts';
import { festivalOn } from './calendar.ts';
import type { Recipe } from './cup.ts';
import { makeRng } from './rng.ts';
import type { Weather } from './weather.ts';

export type TownEvent = (typeof EVENTS)[number];
export type EventId = TownEvent['id'];

/** A new stall has a few ordinary mornings first, so that the cup can be learnt. */
const QUIET = 6;
const SHARE = 0.42;

export function eventOn(day: number, seed: number, city?: CityId, arrived = 1): TownEvent | null {
  if (festivalOn(day)) return null;
  const first = day - arrived;
  // the first week keeps its own dates: a truck convoy on the third morning, a cricket match on the sixth
  if (first === 2 && (!city || city === 'shahdara')) return FIRST_CONVOY;
  if (first === 5 && !city) return eventById('cricket');
  if (first < QUIET) return null;
  const random = makeRng((seed ^ Math.imul(day, 0x9e3779b1)) >>> 0);
  random();
  if (random() >= SHARE) return null;
  // the convoys keep to the GT Road
  const list = EVENTS.filter((e) => !e.road || !city || city === 'shahdara');
  return list[Math.floor(random() * list.length)];
}

/** The first convoy a stall ever sees is its first big day: more trucks than any other, for whoever makes the cup they want. */
const FIRST_CONVOY: TownEvent = { ...EVENTS.find((e) => e.id === 'convoy')!, people: FIRST_BIG_DAY as 1.3 };

export const eventById = (id: EventId): TownEvent => EVENTS.find((e) => e.id === id)!;

const helped = (e: TownEvent, things: readonly string[]) => e.helps.filter((h) => things.includes(h.thing));
/** How much busier the day is for this stall, with the things on it. */
export const eventPeople = (e: TownEvent, things: readonly string[]): number => helped(e, things).reduce((a, h) => a * h.people, e.people as number);
/** How much longer a pour takes; a generator keeps the stall as quick as ever. */
export const eventSlow = (e: TownEvent, things: readonly string[]): number => (e.id === 'bijli' && things.includes('generator') ? 1 : e.slow);
export const eventHelp = (e: TownEvent, things: readonly string[]): string => helped(e, things).map((h) => h.text).join(' ');

/** What people like on this day, from what they like on any other. */
export const likesOn = (usual: readonly number[], e: TownEvent | null): Recipe =>
  usual.map((v, i) => Math.max(1, Math.min(5, v + (e ? e.likes[i] : 0)))) as Recipe;

/** Which way each bar of the cup leans today: 1 for more than usual, -1 for less, 0 for the usual. */
export const leansToday = (weather: Weather, e: TownEvent | null = null): Recipe =>
  WEATHER_WANTS[weather].map((v, i) => Math.max(-1, Math.min(1, v - WEATHER_WANTS.clear[i] + (e ? e.likes[i] : 0)))) as Recipe;

/** The town's usual cup, moved by this weather and any town event, each bar by at most one step. */
export const weatherLikes = (usual: readonly number[], weather: Weather, e: TownEvent | null = null): Recipe =>
  usual.map((v, i) => Math.max(1, Math.min(5, v + leansToday(weather, e)[i]))) as Recipe;
