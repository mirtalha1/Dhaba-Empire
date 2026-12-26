// The recipe notebook: what has gone down best in each kind of weather, and the pairs of spices that made a name for
// themselves. Nothing is in it until it has been served to people.
import { DISH_IDS, dishTaste, kindOf, levelsOf, type DishId, type LassiKind } from './dishes.ts';
import { tasteToday, type Morning, type Settings, type Tally } from './morning.ts';
import { blendOf, type BrewId, type Spice } from './things.ts';
import type { Weather } from './weather.ts';

export interface Entry {
  recipe: [number, number, number];
  masala: Spice[];
  sweet: 'gur' | null;
  brew: BrewId | null;
  taste: number;
  dishes?: Partial<Record<DishId, { levels: number[]; kind?: LassiKind; taste: number }>>;
}
export interface Notebook { pages: Partial<Record<Weather, Entry>>; famous: string[] }

/** So many have to have had it before it is written down. */
export const PROOF = 10;
/** What a pair of spices that has made its name adds to the stars, the once. */
export const FAME = 0.08;

const COUNTED: Record<DishId, keyof Tally> = { pakora: 'pakoras', lassi: 'lassis', pink: 'pinks', naan: 'naans', rusk: 'rusks' };

/** Writes down the day, where it was good enough to. Returns the name of a blend that has just become famous. */
export function note(book: Notebook, m: Morning): string | null {
  const s = m.settings, sky = m.weather, old = book.pages[sky];
  if (m.tally.sold < PROOF) return null;
  const taste = tasteToday(m);
  const page: Entry = !old || taste >= old.taste
    ? { recipe: [...s.recipe] as Entry['recipe'], masala: [...(s.masala ?? [])], sweet: s.sweet ?? null, brew: s.brew ?? null, taste, dishes: old?.dishes }
    : old;
  for (const id of DISH_IDS) {
    if (!m.tally[COUNTED[id]]) continue;
    const good = dishTaste(id, s, sky, m.event ?? null), had = page.dishes?.[id];
    if (!had || good >= had.taste) page.dishes = { ...page.dishes, [id]: { levels: levelsOf(id, s), ...(id === 'lassi' && { kind: kindOf(s) }), taste: good } };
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
  const kind = page.dishes?.lassi?.kind;
  return {
    ...s, recipe: [...page.recipe] as Entry['recipe'], masala: page.masala.filter(has), sweet: page.sweet && has(page.sweet) ? page.sweet : null,
    brew: page.brew, dishes, ...(kind && { lassi: kind !== 'aam' || has('fridge') ? kind : 'meethi' }),
  };
}

/** Whether the plan already says what the page says. */
export const sameAsPage = (s: Settings, page: Entry, has: (thing: string) => boolean): boolean => {
  const next = fromPage(s, page, has);
  const read = (x: Settings) => JSON.stringify([x.recipe, [...(x.masala ?? [])].sort(), x.sweet ?? null, x.brew ?? null, DISH_IDS.map((id) => levelsOf(id, x)), kindOf(x)]);
  return read(next) === read(s);
};
