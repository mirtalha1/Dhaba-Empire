// Everything sold beside the chai: what it takes from the shelf, what it fetches, and how likely a buyer is to want it.
import { APPETITE, APPETITE_SEATED, ASK, FOOD, KASHMIRI, LASSI, NAAN, NIMBU_BESIDE_LASSI, PAKORA, RUSK } from '../content/economy.ts';
import { DISHES, KINDS } from '../content/dishes.ts';
import { dishPull, kinded, kindNow, type DishChoices, type DishId } from './dishes.ts';
import { LIFT } from './dishstars.ts';
import { staffed, type Extra } from './larder.ts';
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

/** What people expect to pay for one, with what its kind and its stars add. */
export const fairSide = (id: DishId, s: DishChoices): number =>
  Math.round((SIDES[id].price + (kinded(id) ? kindNow(id, s).extra : 0)) * (1 + LIFT[s.stars?.[id] ?? 0]));
export const askRange = (id: DishId, s: DishChoices): [number, number] => {
  const fair = fairSide(id, s), whole = (v: number): number => Math.round(v / ASK.step) * ASK.step;
  return [whole(fair * ASK.least), whole(fair * ASK.most)];
};
/** What one sells for: the usual price, unless you have set your own. */
export const sidePrice = (id: DishId, s: DishChoices): number => {
  const [least, most] = askRange(id, s);
  return Math.min(most, Math.max(least, fairSide(id, s) + (s.asks?.[id] ?? 0)));
};
export const askOver = (id: DishId, s: DishChoices): number => sidePrice(id, s) - fairSide(id, s);
/** A step up or down in what is asked for one. */
export const askWith = (id: DishId, s: DishChoices, steps: number): Partial<Record<DishId, number>> => {
  const [least, most] = askRange(id, s), next = Math.min(most, Math.max(least, sidePrice(id, s) + steps * ASK.step));
  return { ...s.asks, [id]: next - fairSide(id, s) };
};
const willing = (x: number): number => 1 / (1 + Math.exp((x - 1.27) * 7.5));
/** How its price draws people: 1 at what they expect to pay, a little more when it is cheap, and soon far less when it is dear. */
export const askPull = (id: DishId, s: DishChoices): number => willing(sidePrice(id, s) / fairSide(id, s)) / willing(1);

export const serves = (things: readonly string[]): DishId[] => SIDE_IDS.filter((id) => staffed(things).includes(DISHES[id].thing));

/** What Nasreen Apa cooks. */
export const HERS: readonly DishId[] = ['pakora', 'paratha', 'samosa', 'kabab'];

/** A morning saved before the dishes were listed together says which it has one by one. */
const sidesOn = (p: Perks): readonly DishId[] => p.sides ?? ([['rusk', p.rusk], ['pakora', p.pakora], ['lassi', p.lassi], ['pink', p.kashmiri], ['naan', p.naan]] as const).filter(([, on]) => on).map(([id]) => id);

const usual = (id: DishId, perks: Perks, weather: Weather): number =>
  id === 'rusk' ? perks.rusk : id === 'pakora' ? PAKORA.odds[weather] : id === 'naan' ? NAAN.odds[weather]
    : id === 'lassi' ? LASSI.odds[weather] : id === 'pink' ? KASHMIRI.odds[weather]
      : FOOD[id].odds[weather] * (id === 'nimbu' && sidesOn(perks).includes('lassi') ? NIMBU_BESIDE_LASSI : 1);

/** Whether anybody at all asks for it in this weather. */
export const anyWant = (id: DishId, weather: Weather): boolean => id === 'rusk' || usual(id, { rusk: 1, sides: [] } as unknown as Perks, weather) > 0;

/**
 * The chance that a buyer takes each thing the stall serves this morning, made the way it is now. Where there is so
 * much of one course that it would be more than anybody eats, each gets its share of the appetite there is.
 */
export function sideOdds(perks: Perks, s: DishChoices, weather: Weather, event: string | null, hunger = 1, tried: (id: DishId) => boolean = () => true): Partial<Record<DishId, number>> {
  const out: Partial<Record<DishId, number>> = {}, on = sidesOn(perks);
  for (const id of on) out[id] = usual(id, perks, weather) * hunger * dishPull(id, s, weather, event, tried(id)) * askPull(id, s);
  for (const course of ['plate', 'drink'] as const) {
    const ids = on.filter((id) => SIDES[id].course === course), sum = ids.reduce((a, id) => a + out[id]!, 0);
    if (ids.length > 1 && sum > APPETITE[course]) for (const id of ids) out[id]! *= APPETITE[course] / sum;
  }
  // Nasreen Apa's hands: on her best days more plates leave the kitchen, and her sister gets through about half
  if (perks.plates !== undefined) for (const id of HERS) if (out[id] !== undefined) out[id]! *= perks.plates;
  return out;
}

/** The same chances for somebody this many times as hungry, who still eats one plate and drinks one glass at the most. */
export function hungrier(odds: Partial<Record<DishId, number>>, many: number): Partial<Record<DishId, number>> {
  const sum = (course: Course): number => SIDE_IDS.reduce((a, id) => a + (SIDES[id].course === course ? odds[id] ?? 0 : 0), 0);
  const by = { rusk: many, sweet: many, plate: Math.max(1, Math.min(many, APPETITE_SEATED.plate / (sum('plate') || 1))), drink: Math.max(1, Math.min(many, APPETITE_SEATED.drink / (sum('drink') || 1))) };
  return Object.fromEntries(SIDE_IDS.filter((id) => odds[id] !== undefined).map((id) => [id, odds[id]! * by[SIDES[id].course]]));
}
/** How many of a hundred buyers, as a share of one, end up with each: a buyer who has one plate does not look at the next. */
export function takers(odds: Partial<Record<DishId, number>>): Partial<Record<DishId, number>> {
  const left: Record<Course, number> = { rusk: 1, plate: 1, drink: 1, sweet: 1 }, out: Partial<Record<DishId, number>> = {};
  for (const id of SIDE_IDS) {
    if (odds[id] === undefined) continue;
    const { course } = SIDES[id], p = Math.min(1, odds[id]!);
    out[id] = left[course] * p;
    left[course] *= 1 - p;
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
  (t.topped ??= {})[id] = (t.topped[id] ?? 0) + extra;
}

/** What was taken for one of them over the day. */
export const takenFor = (t: Tally, id: DishId): number =>
  soldOf(t, id) * SIDES[id].price + (t.topped?.[id] ?? 0) + (id === 'lassi' ? (t.aam ?? 0) * KINDS.lassi!.aam.extra : 0);
