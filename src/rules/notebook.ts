// The recipe notebook: what has gone down best in each kind of weather, and the pairs of spices that made a name for
// themselves. Nothing is in it until it has been served to people.
import { KINDS } from '../content/dishes.ts';
import { DISH_IDS, dishLeans, dishOff, dishTaste, isBought, kinded, kindOf, levelsOf, plainKind, type DishId, type Kinded } from './dishes.ts';
import { soldOf } from './sides.ts';
import { likesToday, tasteToday, type Morning, type Settings } from './morning.ts';
import { tasteOf, worstPart } from './cup.ts';
import { SPICES } from '../content/economy.ts';
import { blendOf, cupLift, type BrewId, type Spice } from './things.ts';
import { eventById, type EventId } from './events.ts';
import type { Weather } from './weather.ts';

export interface Entry {
  recipe: [number, number, number];
  masala: Spice[];
  sweet: 'gur' | null;
  brew: BrewId | null;
  taste: number;
  /** Every bar is as people on such a day want it. */
  found?: boolean;
  /** What most people said was wrong with it: which bar, and 0 for too little or 1 for too much. */
  clue?: [part: number, way: number];
  dishes?: Partial<Record<DishId, { levels: number[]; kind?: string; taste: number; /** Every part is as the day wants it. */ found?: boolean; /** The part furthest out, and 0 for too little or 1 for too much. */ clue?: [part: number, way: number] }>>;
}
export interface Notebook {
  /** By weather, and by weather and event for the events that change what people want of the cup. */
  pages: Partial<Record<string, Entry>>;
  famous: string[];
  /** What has been learnt of spices by serving them, each as spice.weather. */
  knows?: string[];
}

/** Which page a day belongs on. A convoy's cup is no guide to an ordinary clear day, so it has a page of its own. */
export const pageKey = (sky: Weather, event: EventId | null | undefined): string => (event && eventById(event).likes.some((v) => v) ? `${sky}+${event}` : sky);

/** From here up a spice is said to suit the weather, and below nothing it is said not to. */
const SUITS = 0.09;
export const spiceSuits = (id: Spice, sky: Weather): boolean | null => (SPICES[id].love[sky] >= SUITS ? true : SPICES[id].love[sky] < 0 ? false : null);

/** Whether the chai set now is the very one on the page. */
export const sameChai = (s: Settings, page: Settings | Entry): boolean => {
  const read = (x: Settings | Entry) => JSON.stringify([x.recipe, [...(x.masala ?? [])].sort(), x.sweet ?? null, x.brew ?? 'normal']);
  return read(s) === read(page);
};

/** Whether a dish is set the very way it is on the page, so that how it goes down is known. */
export const sameDish = (s: Settings, page: Entry | undefined, id: DishId): boolean => {
  const d = page?.dishes?.[id];
  return !!d && JSON.stringify(d.levels) === JSON.stringify(levelsOf(id, s)) && (!kinded(id) || (d.kind ?? plainKind(id)) === kindOf(s, id));
};

/** So many have to have had it before it is written down. */
export const PROOF = 10;
/** And so many plates or glasses of a dish. */
export const DISH_PROOF = 3;
/** What a pair of spices that has made its name adds to the stars, the once. */
export const FAME = 0.08;

/** What a day added to the notebook: a blend that has just become famous, a cup just got right, and spices just understood. */
export interface Learnt { famous: string | null; found: boolean; dishes: DishId[]; spices: { id: Spice; suits: boolean }[] }

/** Writes down the day, once enough have had the cup. */
export function note(book: Notebook, m: Morning): Learnt {
  const s = m.settings, sky = m.weather, day = likesToday(m), key = pageKey(sky, m.event), old = book.pages[key];
  if (m.tally.sold - (m.newCup?.sold ?? 0) < PROOF) return { famous: null, found: false, dishes: [], spices: [] };
  const taste = tasteToday(m);
  // the old page is judged by today, since what it was marked with may have come from another kind of day
  const was = old ? tasteOf(old.recipe, day) + cupLift(old, sky) : 0;
  const right = !worstPart(s.recipe, day), clue = right ? undefined : loudest(m);
  const page: Entry = !old || taste >= was
    ? { recipe: [...s.recipe] as Entry['recipe'], masala: [...(s.masala ?? [])], sweet: s.sweet ?? null, brew: s.brew ?? null, taste, ...(right && { found: true }), ...(clue && { clue }), dishes: old?.dishes }
    : old;
  const dishes: DishId[] = [];
  for (const id of DISH_IDS) {
    if (isBought(id) || soldOf(m.tally, id) - (m.newDish?.[id] ?? 0) < DISH_PROOF) continue;
    const good = dishTaste(id, s, sky, m.event ?? null), had = page.dishes?.[id], off = dishOff(id, s, sky, m.event ?? null);
    if (!had || good >= had.taste) page.dishes = { ...page.dishes, [id]: { levels: levelsOf(id, s), ...(kinded(id) && { kind: kindOf(s, id) }), taste: good, ...(off ? { clue: off } : { found: true }) } };
    // the plain one on a plain day is known, and is nothing to celebrate
    if (!off && !had?.found && dishLeans(id, s, sky, m.event ?? null).some((v) => v)) dishes.push(id);
  }
  book.pages[key] = page;
  const spices = (s.masala ?? []).flatMap((id) => {
    const suits = spiceSuits(id, sky);
    if (suits === null || book.knows?.includes(`${id}.${sky}`)) return [];
    (book.knows ??= []).push(`${id}.${sky}`);
    return [{ id, suits }];
  });
  const found = right && !old?.found;
  const name = blendOf(s.masala ?? [], s.sweet ?? null);
  const famous = name && !book.famous.includes(name) ? name : null;
  if (famous) book.famous.push(famous);
  return { famous, found, dishes, spices };
}

/** The grumble heard most, where enough said it to be sure. */
function loudest(m: Morning): [number, number] | undefined {
  let most = 2, out: [number, number] | undefined;
  (m.tally.grumbles ?? []).forEach((pair, part) => pair.forEach((all, way) => { const n = all - (m.newCup?.grumbles?.[part]?.[way] ?? 0); if (n > most) { most = n; out = [part, way]; } }));
  return out;
}

/** The settings with what the page says in place of what they say. What the stall can no longer make is left out. */
export function fromPage(s: Settings, page: Entry, has: (thing: string) => boolean): Settings {
  const dishes = { ...s.dishes };
  for (const id of DISH_IDS) { const d = page.dishes?.[id]; if (d) dishes[id] = d.levels; }
  const kinds: Partial<Record<Kinded, string>> = {};
  for (const id of DISH_IDS.filter(kinded)) {
    const kind = page.dishes?.[id]?.kind, needs = kind ? KINDS[id]![kind]?.needs : null;
    if (kind) kinds[id] = !needs || has(needs) ? kind : plainKind(id);
  }
  return {
    ...s, recipe: [...page.recipe] as Entry['recipe'], masala: page.masala.filter(has), sweet: page.sweet && has(page.sweet) ? page.sweet : null,
    brew: page.brew, dishes, ...kinds,
  };
}

/** Whether the plan already says what the page says. */
export const sameAsPage = (s: Settings, page: Entry, has: (thing: string) => boolean): boolean => {
  const next = fromPage(s, page, has);
  const read = (x: Settings) => JSON.stringify([x.recipe, [...(x.masala ?? [])].sort(), x.sweet ?? null, x.brew ?? null, DISH_IDS.map((id) => levelsOf(id, x)), DISH_IDS.filter(kinded).map((id) => kindOf(x, id))]);
  return read(next) === read(s);
};
