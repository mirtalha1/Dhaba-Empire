// What runs on electricity, what the neighbour's wire can carry before the meter, and how much a fridge holds.
import { COLD, WIRE } from '../content/economy.ts';
import type { ThingId } from './things.ts';

/** The one of these two that the wire carries when the fridge has the other place. */
export type Wired = 'tv' | 'bulbs';
const POWERED = ['fridge', 'tv', 'bulbs'] as const;

export interface Wire {
  /** What is left dark today, if the wire cannot carry everything. */
  resting: Wired | null;
  /** What the neighbour asks for the day. */
  fee: number;
  /** How many things are on the wire. */
  on: number;
}

/** With your own meter everything runs. Without it the fridge comes first, then whichever of the two was chosen. */
export function wireOf(things: readonly ThingId[], choice: Wired = 'bulbs'): Wire {
  const has = POWERED.filter((id) => things.includes(id));
  if (things.includes('meter')) return { resting: null, fee: 0, on: has.length };
  const resting = has.length > WIRE.holds ? (choice === 'tv' ? 'bulbs' : 'tv') : null, on = has.length - (resting ? 1 : 0);
  return { resting, fee: on * WIRE.each, on };
}

export const runningOf = (things: readonly ThingId[], choice?: Wired): ThingId[] => {
  const { resting } = wireOf(things, choice);
  return things.filter((id) => id !== resting);
};

/** Litres of milk, or that much of anything else cold, which keep overnight. Nothing without a fridge. */
export const roomOf = (things: readonly ThingId[]): number => (things.includes('freezer') ? COLD.big : things.includes('fridge') ? COLD.small : 0);

/** How much of the room these take, in litres. */
export const coldKept = (milkLitres: number, larder: { dahi?: number; qeema?: number; kulfi?: number; lemon?: number } = {}): number =>
  milkLitres + (larder.dahi ?? 0) * COLD.of.dahi + (larder.qeema ?? 0) * COLD.of.qeema + (larder.kulfi ?? 0) * COLD.of.kulfi + (larder.lemon ?? 0) * COLD.of.lemon;
