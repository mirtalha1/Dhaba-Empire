// What the things on the stall are filled with besides milk, patti and sugar: rusks, besan, dahi, the spice jars.
import { EXTRAS } from '../content/economy.ts';

export type Extra = keyof typeof EXTRAS;
export const EXTRA_IDS = Object.keys(EXTRAS) as Extra[];
/** Servings on hand of each. */
export type Larder = Partial<Record<Extra, number>>;

/** Which of them this stall keeps: one for each thing owned that needs filling. */
export const keeps = (things: readonly string[]): Extra[] => EXTRA_IDS.filter((id) => things.includes(EXTRAS[id].thing));

/** What there is of each. A thing comes filled with one pack. */
export const larderOf = (things: readonly string[], have: Larder = {}): Larder => Object.fromEntries(keeps(things).map((id) => [id, have[id] ?? EXTRAS[id].pack]));

export const costOfMore = (packs: Larder): number => EXTRA_IDS.reduce((a, id) => a + (packs[id] ?? 0) * EXTRAS[id].rupees, 0);

/** "3 plates", "1 glass". */
export const servings = (id: Extra, n: number): string => `${n} ${n === 1 ? EXTRAS[id].unit : EXTRAS[id].units}`;
