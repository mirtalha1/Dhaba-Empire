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
  /** Where the glass being poured is handed over. */
  counter: Spot;
  benches: Spot[];
  seats: Spot[];
  standing: Spot[];
  queue: Spot[];
  /** The height of the lane beside the stall (runs rightward) and the near lane (runs leftward). Keep left. */
  farLane: number;
  nearLane: number;
  /** Where people walk in from and out to, on the stall's side of the road. */
  edge: { left: Spot; right: Spot };
}

/** The smallest picture the stall fits in, in picture pixels. */
export const SMALLEST = { w: 186, h: 150 } as const;

export function layout(w: number, h: number): Layout {
  // the road is deep, so that a truck in the near lane hides no more than the customers' feet
  const road = h - 50 - Math.max(0, Math.min(70, Math.floor((h - 180) * (w > 230 ? 0.4 : 0.5))));
  const width = 104;
  const x = Math.max(36, Math.round((w - width) / 2));
  const base = road - 24;
  const benches = [{ x: x + 26, y: road - 5 }, { x: x + 62, y: road - 5 }];
  return {
    w, h,
    horizon: road - 48,
    yard: road - 34,
    road,
    stall: { x, width, base },
    keeper: { x: x + 36, y: base - 5 },
    counter: { x: x + 16, y: base + 8 },
    benches,
    seats: benches.flatMap((b) => [{ x: b.x + 9, y: b.y }, { x: b.x + 21, y: b.y }]),
    standing: [{ x: x + width - 4, y: base + 9 }, { x: x + width + 10, y: base + 13 }, { x: x + width + 6, y: base + 3 }],
    queue: [0, 1, 2, 3].map((i) => ({ x: x - 2 - i * 10, y: base + 9 + (i % 2) * 3 })),
    farLane: road + 14,
    nearLane: Math.min(h - 2, road + 42),
    edge: { left: { x: -12, y: base + 15 }, right: { x: w + 12, y: base + 15 } },
  };
}

export function spotFor(l: Layout, place: Place): Spot {
  if (place.kind === 'bench') return l.seats[place.index];
  if (place.kind === 'stand') return l.standing[place.index];
  return l.queue[place.index];
}
