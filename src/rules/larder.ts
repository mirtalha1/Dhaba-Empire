// What the things on the stall are filled with besides milk, patti and sugar: rusks, besan, dahi, the spice jars.
import { EXTRAS } from '../content/economy.ts';

export type Extra = keyof typeof EXTRAS;
export const EXTRA_IDS = Object.keys(EXTRAS) as Extra[];
/** Servings on hand of each. */
export type Larder = Partial<Record<Extra, number>>;

/** The things in use. Parathas need Nasreen Apa: a tawa bought before she was hired waits for her, and nothing is bought for it. */
export const staffed = (things: readonly string[]): readonly string[] => (things.includes('nasreen') ? things : things.filter((t) => t !== 'tawa'));

/** Which of them this stall keeps: one for each thing in use that needs filling. */
export const keeps = (things: readonly string[]): Extra[] => EXTRA_IDS.filter((id) => staffed(things).includes(EXTRAS[id].thing));

/** What there is of each. A thing comes filled with one pack. */
export const larderOf = (things: readonly string[], have: Larder = {}): Larder => Object.fromEntries(keeps(things).map((id) => [id, have[id] ?? EXTRAS[id].pack]));

export const costOfMore = (packs: Larder): number => EXTRA_IDS.reduce((a, id) => a + (packs[id] ?? 0) * EXTRAS[id].rupees, 0);

/** "3 plates", "1 glass". */
export const servings = (id: Extra, n: number): string => `${n} ${n === 1 ? EXTRAS[id].unit : EXTRAS[id].units}`;

/**
 * How much the rusk jar and the snack strips on the stall look to hold, in sixths: of what was there when the stall
 * opened, or of one pack if that was less. Sales have to be seen to take from them.
 */
export function jarsShown(things: readonly string[], now: Larder, opened: Larder = {}): string[] {
  return (['rusk', 'packet'] as const).filter((id) => things.includes(EXTRAS[id].thing))
    .map((id) => `${id}-left:${Math.min(6, Math.ceil(((now[id] ?? 0) * 6) / Math.max(EXTRAS[id].pack, opened[id] ?? 0)))}`);
}
