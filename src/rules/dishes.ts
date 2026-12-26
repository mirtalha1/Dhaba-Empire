// The recipes of what is sold beside the chai: how near one is to what the day wants, and so how many take it.
import { AAM, DISH_PULL, DISHES, LASSI_KINDS, SALT, type Part } from '../content/dishes.ts';
import type { Weather } from './weather.ts';

export type DishId = keyof typeof DISHES;
export const DISH_IDS = Object.keys(DISHES) as DishId[];
export type LassiKind = keyof typeof LASSI_KINDS;

export interface DishChoices { dishes?: Partial<Record<DishId, readonly number[]>>; lassi?: LassiKind | null }

export const kindOf = (s: DishChoices): LassiKind => s.lassi ?? 'meethi';

export function partsOf(id: DishId, s: DishChoices): readonly Part[] {
  if (id !== 'lassi') return DISHES[id].parts;
  const [dahi, sugar, ice] = DISHES.lassi.parts, kind = kindOf(s);
  return [dahi, kind === 'namkeen' ? SALT : sugar, ice, ...(kind === 'aam' ? [AAM] : [])];
}

/** The levels set for it, filled out with the plain middle step where nothing has been set. */
export const levelsOf = (id: DishId, s: DishChoices): number[] => partsOf(id, s).map((_, i) => s.dishes?.[id]?.[i] ?? 3);

export function wantOf(id: DishId, s: DishChoices, weather: Weather, event: string | null): number[] {
  const dish = DISHES[id], shift = event ? (dish.shift as Record<string, readonly number[]>)[event] : undefined;
  const want = dish.want[weather].map((v, i) => Math.min(5, Math.max(1, v + (shift?.[i] ?? 0))));
  return id === 'lassi' && kindOf(s) === 'aam' ? [...want, AAM.want[weather]] : want;
}

/** 1 for just what the day wants, falling away with every step off. */
export function dishTaste(id: DishId, s: DishChoices, weather: Weather, event: string | null): number {
  const want = wantOf(id, s, weather, event);
  return Math.exp(-levelsOf(id, s).reduce((a, v, i) => a + (v - want[i]) ** 2, 0) / 8);
}

export const kindSuits = (kind: LassiKind, weather: Weather, event: string | null): boolean => {
  const likes: readonly string[] = LASSI_KINDS[kind].likes;
  return likes.includes(weather) || (!!event && likes.includes(event));
};

/** What the usual chance of somebody taking one is multiplied by. */
export function dishPull(id: DishId, s: DishChoices, weather: Weather, event: string | null): number {
  const suits = id === 'lassi' && kindSuits(kindOf(s), weather, event) ? DISH_PULL.suits : 1;
  return (DISH_PULL.least + DISH_PULL.range * dishTaste(id, s, weather, event)) * suits;
}

/** What is said of the part furthest from what they wanted, or nothing when it is near enough. */
export function dishComplaint(id: DishId, s: DishChoices, weather: Weather, event: string | null): string | null {
  const want = wantOf(id, s, weather, event), off = levelsOf(id, s).map((v, i) => v - want[i]);
  let worst = 0;
  off.forEach((v, i) => { if (Math.abs(v) > Math.abs(off[worst])) worst = i; });
  return Math.abs(off[worst]) >= 2 ? partsOf(id, s)[worst].say[off[worst] < 0 ? 0 : 1] : null;
}

/** A change to one part, leaving the rest as they were. */
export function dishWith(id: DishId, s: DishChoices, part: number, level: number): Partial<Record<DishId, number[]>> {
  const levels = levelsOf(id, s);
  levels[part] = Math.min(5, Math.max(1, Math.round(level)));
  return { ...(s.dishes as Partial<Record<DishId, number[]>>), [id]: levels };
}
