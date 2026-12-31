// The recipes of what is sold beside the chai: how near one is to what the day wants, and so how many take it.
import { DISH_PULL, DISHES, KINDS, type Kind, type Part } from '../content/dishes.ts';
import type { Weather } from './weather.ts';

export type DishId = keyof typeof DISHES;
export const DISH_IDS = Object.keys(DISHES) as DishId[];

/** The kind of lassi, paratha and naan being made: nothing is the plain one. */
export interface DishChoices { dishes?: Partial<Record<DishId, readonly number[]>>; lassi?: string | null; paratha?: string | null; naan?: string | null; asks?: Partial<Record<DishId, number>>; stars?: Record<string, number> }

/** The dishes that come in kinds. */
export type Kinded = 'lassi' | 'paratha' | 'naan';
export const kinded = (id: DishId): id is Kinded => id in KINDS;
export const plainKind = (id: Kinded): string => Object.keys(KINDS[id]!)[0];
export const kindOf = (s: DishChoices, id: Kinded = 'lassi'): string => s[id] ?? plainKind(id);
export const kindNow = (id: Kinded, s: DishChoices): Kind => KINDS[id]![kindOf(s, id)] ?? KINDS[id]![plainKind(id)];

export function partsOf(id: DishId, s: DishChoices): readonly Part[] {
  const parts: Part[] = [...DISHES[id].parts];
  if (!kinded(id)) return parts;
  const kind = kindNow(id, s);
  if (kind.swap) parts[kind.swap[0]] = kind.swap[1];
  return kind.fill ? [...parts, kind.fill] : parts;
}

/** The levels set for it, filled out with the plain middle step where nothing has been set. */
export const levelsOf = (id: DishId, s: DishChoices): number[] => partsOf(id, s).map((_, i) => s.dishes?.[id]?.[i] ?? 3);

export function wantOf(id: DishId, s: DishChoices, weather: Weather, event: string | null): number[] {
  const dish = DISHES[id], shift = event ? (dish.shift as Record<string, readonly number[]>)[event] : undefined;
  const want = dish.want[weather].map((v, i) => Math.min(5, Math.max(1, v + (shift?.[i] ?? 0))));
  const fill = kinded(id) ? kindNow(id, s).fill : undefined;
  return fill ? [...want, fill.want[weather]] : want;
}

/** 1 for just what the day wants, falling away with every step off. */
export function dishTaste(id: DishId, s: DishChoices, weather: Weather, event: string | null): number {
  const want = wantOf(id, s, weather, event);
  return Math.exp(-levelsOf(id, s).reduce((a, v, i) => a + (v - want[i]) ** 2, 0) / 8);
}

/** The part furthest from what the day wants, and 0 for too little or 1 for too much; nothing once every part is right. */
export function dishOff(id: DishId, s: DishChoices, weather: Weather, event: string | null): [part: number, way: number] | undefined {
  const want = wantOf(id, s, weather, event), off = levelsOf(id, s).map((v, i) => v - want[i]);
  const worst = off.reduce((a, v, i) => (Math.abs(v) > Math.abs(off[a]) ? i : a), 0);
  return off[worst] ? [worst, off[worst] < 0 ? 0 : 1] : undefined;
}
/** Which way each part leans today from the plain one: 1 for more, -1 for less. The hint says this and never how far. */
export const dishLeans = (id: DishId, s: DishChoices, weather: Weather, event: string | null): number[] => wantOf(id, s, weather, event).map((v) => Math.sign(v - 3));

/** What a dish nobody has tried yet on a day like this is reckoned at, so that the plan does not give its recipe away. */
const DECENT_DISH = 0.85;

export const kindSuits = (id: Kinded, s: DishChoices, weather: Weather, event: string | null): boolean => {
  const likes = kindNow(id, s).likes;
  return likes.includes(weather) || (!!event && likes.includes(event));
};

/** Bought ready from the baker: it has a price here and no recipe. */
export const isBought = (id: DishId): boolean => id === 'rusk';

/** What the usual chance of somebody taking one is multiplied by. */
export function dishPull(id: DishId, s: DishChoices, weather: Weather, event: string | null, tried = true): number {
  if (isBought(id)) return 1;
  const suits = kinded(id) && kindSuits(id, s, weather, event) ? DISH_PULL.suits : 1;
  return (DISH_PULL.least + DISH_PULL.range * (tried ? dishTaste(id, s, weather, event) : DECENT_DISH)) * suits;
}

/** What is said of the part furthest from what they wanted, or nothing when it is near enough. */
export function dishComplaint(id: DishId, s: DishChoices, weather: Weather, event: string | null): string | null {
  if (isBought(id)) return null;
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
