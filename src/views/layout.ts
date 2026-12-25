// The one list of where things are. Every view of the stall draws from this, so two views cannot disagree.
import type { Place } from '../rules/morning.ts';
import { ENDS, STAND, WAIT } from '../rules/places.ts';

export interface Spot { x: number; y: number }

export interface Layout {
  w: number;
  h: number;
  /** Top of the sky's far edge, the yard, and the road. */
  horizon: number;
  yard: number;
  road: number;
  stall: { x: number; width: number; base: number };
  keeper: Spot;
  /** Where someone stands to take what is handed to them, at each end of the table. */
  ends: Record<'left' | 'right', Spot>;
  /** Where people stand to drink, and where they wait their turn: the lists the rules choose from, put on the street. */
  standing: Spot[];
  waiting: Spot[];
  /** The height of the lane beside the stall (runs rightward) and the near lane (runs leftward). Keep left. */
  farLane: number;
  nearLane: number;
  /** Where people walk in from and out to, on the stall's side of the road. */
  edge: { left: Spot; right: Spot };
}

/** The smallest picture the stall fits in, in picture pixels. */
export const SMALLEST = { w: 160, h: 130 } as const;

/**
 * How many screen pixels across one drawn pixel is. It is the same from near and far, so the pixel art is seen as
 * pixels in both: coming closer makes a thing bigger, and so gives it more of them.
 */
export function pixelSize(dpr: number, unit: number): number {
  return Math.min(unit, Math.max(2, Math.round(1.8 * dpr)));
}

export function layout(w: number, h: number): Layout {
  // the road is deep, so that a truck in the near lane hides no more than the customers' feet
  const road = h - 50 - Math.max(0, Math.min(70, Math.floor((h - 180) * (w > 230 ? 0.4 : 0.5))));
  // a stall is one small table by the road: no roof, no walls, nowhere to sit
  const width = 48;
  const x = Math.round((w - width) / 2);
  const base = road - 24;
  const on = (p: Spot): Spot => ({ x: x + p.x, y: base + p.y });
  return {
    w, h,
    horizon: road - 48,
    yard: road - 34,
    road,
    stall: { x, width, base },
    keeper: { x: x + 37, y: base - 4 },
    ends: { left: on(ENDS.left), right: on(ENDS.right) },
    standing: STAND.map(on),
    waiting: WAIT.map(on),
    farLane: road + 14,
    nearLane: Math.min(h - 2, road + 42),
    edge: { left: { x: -12, y: base + 15 }, right: { x: w + 12, y: base + 15 } },
  };
}

export function spotFor(l: Layout, place: Place): Spot {
  return (place.kind === 'stand' ? l.standing : l.waiting)[place.index];
}
