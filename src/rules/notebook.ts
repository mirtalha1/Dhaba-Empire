// The recipe notebook: what has gone down best in each kind of weather, and the pairs of spices that made a name for
// themselves. Nothing is in it until it has been served to people.
import { KINDS } from '../content/dishes.ts';
import { DISH_IDS, dishTaste, kinded, kindOf, levelsOf, plainKind, type DishId, type Kinded } from './dishes.ts';
import { soldOf } from './sides.ts';
import { tasteToday, type Morning, type Settings } from './morning.ts';
import { blendOf, type BrewId, type Spice } from './things.ts';
import type { Weather } from './weather.ts';

export interface Entry {
  recipe: [number, number, number];
  masala: Spice[];
  sweet: 'gur' | null;
  brew: BrewId | null;
  taste: number;
  dishes?: Partial<Record<DishId, { levels: number[]; kind?: string; taste: number }>>;
}
export interface Notebook { pages: Partial<Record<Weather, Entry>>; famous: string[] }

/** So many have to have had it before it is written down. */
export const PROOF = 10;
/** What a pair of spices that has made its name adds to the stars, the once. */
export const FAME = 0.08;

/** Writes down the day, where it was good enough to. Returns the name of a blend that has just become famous. */
export function note(book: Notebook, m: Morning): string | null {
  const s = m.settings, sky = m.weather, old = book.pages[sky];
  if (m.tally.sold < PROOF) return null;
  const taste = tasteToday(m);
  const page: Entry = !old || taste >= old.taste
    ? { recipe: [...s.recipe] as Entry['recipe'], masala: [...(s.masala ?? [])], sweet: s.sweet ?? null, brew: s.brew ?? null, taste, dishes: old?.dishes }
    : old;
  for (const id of DISH_IDS) {
    if (!soldOf(m.tally, id)) continue;
    const good = dishTaste(id, s, sky, m.event ?? null), had = page.dishes?.[id];
    if (!had || good >= had.taste) page.dishes = { ...page.dishes, [id]: { levels: levelsOf(id, s), ...(kinded(id) && { kind: kindOf(s, id) }), taste: good } };
  }
  book.pages[sky] = page;
  const name = blendOf(s.masala ?? [], s.sweet ?? null);
  if (!name || book.famous.includes(name)) return null;
  book.famous.push(name);
  return name;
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
