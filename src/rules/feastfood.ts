// The festival food's recipe: how near it is to what the day wants, and so how many take it.
import { DISH_PULL } from '../content/dishes.ts';
import { FEAST_FOOD, type FeastFoodId } from '../content/feastfood.ts';
import type { Weather } from './weather.ts';

export interface FeastChoices { feast?: Partial<Record<FeastFoodId, readonly number[]>> }

export const hasRecipe = (id: string): id is FeastFoodId => id in FEAST_FOOD;
export const feastLevels = (id: FeastFoodId, s: FeastChoices): number[] => FEAST_FOOD[id].parts.map((_, i) => s.feast?.[id]?.[i] ?? 3);

export function feastWant(id: FeastFoodId, weather: Weather, event: string | null): number[] {
  const food = FEAST_FOOD[id], shift = event ? food.shift[event] : undefined;
  return food.want[weather].map((v, i) => Math.min(5, Math.max(1, v + (shift?.[i] ?? 0))));
}

/** What the usual chance of somebody taking a plate is multiplied by. */
export function feastPull(id: FeastFoodId, s: FeastChoices, weather: Weather, event: string | null): number {
  const want = feastWant(id, weather, event), off = feastLevels(id, s).reduce((a, v, i) => a + (v - want[i]) ** 2, 0);
  return DISH_PULL.least + DISH_PULL.range * Math.exp(-off / 8);
}

/** What is said of the part furthest from what they wanted, or nothing when it is near enough. */
export function feastComplaint(id: FeastFoodId, s: FeastChoices, weather: Weather, event: string | null): string | null {
  const want = feastWant(id, weather, event), off = feastLevels(id, s).map((v, i) => v - want[i]);
  let worst = 0;
  off.forEach((v, i) => { if (Math.abs(v) > Math.abs(off[worst])) worst = i; });
  return Math.abs(off[worst]) >= 2 ? FEAST_FOOD[id].parts[worst].say[off[worst] < 0 ? 0 : 1] : null;
}

export function feastWith(id: FeastFoodId, s: FeastChoices, part: number, level: number): Partial<Record<FeastFoodId, readonly number[]>> {
  const levels = feastLevels(id, s);
  levels[part] = Math.min(5, Math.max(1, Math.round(level)));
  return { ...s.feast, [id]: levels };
}
