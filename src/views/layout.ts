// The one list of where things are. Every view of the stall draws from this, so two views cannot disagree.
import type { Place } from '../rules/morning.ts';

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
  /** Where a man stands to take his glass, at the left end of the table. */
  counter: Spot;
  standing: Spot[];
  queue: Spot[];
  /** The women's end of the counter, with a clear gap from where the men sit and stand. */
  apart: Spot[];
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
  return {
    w, h,
    horizon: road - 48,
    yard: road - 34,
    road,
    stall: { x, width, base },
    keeper: { x: x + 37, y: base - 4 },
    counter: { x: x - 9, y: base - 4 },
    // far enough down that their heads stay under the table top, so the kettle is never hidden
    standing: [{ x: x + 6, y: base + 23 }, { x: x - 13, y: base + 22 }, { x: x + 25, y: base + 23 }, { x: x - 31, y: base + 21 }],
    queue: [0, 1, 2, 3].map((i) => ({ x: x - 17 - i * 11, y: base + 9 + (i % 2) * 3 })),
    apart: [{ x: x + 62, y: base + 9 }, { x: x + 75, y: base + 12 }, { x: x + 87, y: base + 7 }],
    farLane: road + 14,
    nearLane: Math.min(h - 2, road + 42),
    edge: { left: { x: -12, y: base + 15 }, right: { x: w + 12, y: base + 15 } },
  };
}

export function spotFor(l: Layout, place: Place): Spot {
  if (place.kind === 'stand') return l.standing[place.index];
  if (place.kind === 'apart') return l.apart[place.index];
  return l.queue[place.index];
}
