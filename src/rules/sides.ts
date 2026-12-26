// Everything sold beside the chai: what it takes from the shelf, what it fetches, and how likely a buyer is to want it.
import { APPETITE, FOOD, KASHMIRI, LASSI, NAAN, NIMBU_BESIDE_LASSI, PAKORA, RUSK } from '../content/economy.ts';
import { DISHES, KINDS } from '../content/dishes.ts';
import { dishPull, kinded, kindNow, type DishChoices, type DishId } from './dishes.ts';
import type { Extra } from './larder.ts';
import type { Tally } from './morning.ts';
import type { Perks } from './things.ts';
import type { Weather } from './weather.ts';

/** A buyer takes at most one plate and one second drink. A rusk or a kulfi goes on top of either. */
export type Course = 'rusk' | 'plate' | 'drink' | 'sweet';

export const SIDES: Record<DishId, { good: Extra; price: number; course: Course }> = {
  rusk: { good: 'rusk', price: RUSK.price, course: 'rusk' },
  pakora: { good: 'besan', price: PAKORA.price, course: 'plate' },
  naan: { good: 'atta', price: NAAN.price, course: 'plate' },
  paratha: { good: 'ghee', price: FOOD.paratha.price, course: 'plate' },
  samosa: { good: 'aloo', price: FOOD.samosa.price, course: 'plate' },
  kabab: { good: 'qeema', price: FOOD.kabab.price, course: 'plate' },
  lassi: { good: 'dahi', price: LASSI.price, course: 'drink' },
  pink: { good: 'mewa', price: KASHMIRI.price, course: 'drink' },
  nimbu: { good: 'lemon', price: FOOD.nimbu.price, course: 'drink' },
  qehwa: { good: 'sabz', price: FOOD.qehwa.price, course: 'drink' },
  kulfi: { good: 'kulfi', price: FOOD.kulfi.price, course: 'sweet' },
};
/** In the order a buyer thinks of them. */
export const SIDE_IDS = Object.keys(SIDES) as DishId[];

/** What one sells for, with what its kind adds. */
export const sidePrice = (id: DishId, s: DishChoices): number => SIDES[id].price + (kinded(id) ? kindNow(id, s).extra : 0);

export const serves = (things: readonly string[]): DishId[] => SIDE_IDS.filter((id) => things.includes(DISHES[id].thing));

/** A morning saved before the dishes were listed together says which it has one by one. */
const sidesOn = (p: Perks): readonly DishId[] => p.sides ?? ([['rusk', p.rusk], ['pakora', p.pakora], ['lassi', p.lassi], ['pink', p.kashmiri], ['naan', p.naan]] as const).filter(([, on]) => on).map(([id]) => id);

const usual = (id: DishId, perks: Perks, weather: Weather): number =>
  id === 'rusk' ? perks.rusk : id === 'pakora' ? PAKORA.odds[weather] : id === 'naan' ? NAAN.odds[weather]
    : id === 'lassi' ? LASSI.odds[weather] : id === 'pink' ? KASHMIRI.odds[weather]
      : FOOD[id].odds[weather] * (id === 'nimbu' && sidesOn(perks).includes('lassi') ? NIMBU_BESIDE_LASSI : 1);

/**
 * The chance that a buyer takes each thing the stall serves this morning, made the way it is now. Where there is so
 * much of one course that it would be more than anybody eats, each gets its share of the appetite there is.
 */
export function sideOdds(perks: Perks, s: DishChoices, weather: Weather, event: string | null): Partial<Record<DishId, number>> {
  const out: Partial<Record<DishId, number>> = {}, on = sidesOn(perks);
  for (const id of on) out[id] = usual(id, perks, weather) * dishPull(id, s, weather, event);
  for (const course of ['plate', 'drink'] as const) {
    const ids = on.filter((id) => SIDES[id].course === course), sum = ids.reduce((a, id) => a + out[id]!, 0);
    if (ids.length > 1 && sum > APPETITE[course]) for (const id of ids) out[id]! *= APPETITE[course] / sum;
  }
  return out;
}

/** The older ones are counted under names of their own. */
const COUNTS = { rusk: 'rusks', pakora: 'pakoras', lassi: 'lassis', pink: 'pinks', naan: 'naans' } as const;
type Counted = keyof typeof COUNTS;

export const soldOf = (t: Tally, id: DishId): number => (id in COUNTS ? t[COUNTS[id as Counted]] ?? 0 : t.sides?.[id] ?? 0);

export function countSide(t: Tally, id: DishId, extra: number): void {
  if (id in COUNTS) t[COUNTS[id as Counted]] = soldOf(t, id) + 1;
  else (t.sides ??= {})[id] = soldOf(t, id) + 1;
  if (!extra) return;
  if (id === 'lassi') t.aam = (t.aam ?? 0) + 1;
  else (t.topped ??= {})[id] = (t.topped[id] ?? 0) + extra;
}

/** What was taken for one of them over the day. */
export const takenFor = (t: Tally, id: DishId): number =>
  soldOf(t, id) * SIDES[id].price + (id === 'lassi' ? (t.aam ?? 0) * KINDS.lassi!.aam.extra : t.topped?.[id] ?? 0);
