// The one list of where things are. Every view of the stall draws from this, so two views cannot disagree.
import type { Place } from '../rules/morning.ts';
import { ENDS, RETURN, STAND, WAIT } from '../rules/places.ts';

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
  /** The milestone at the road's edge: its left foot. People walking behind it are drawn behind it. */
  stone: Spot;
  /** Where someone stands to take what is set on the counter for them, in front of each end of it. */
  ends: Record<'left' | 'right', Spot>;
  /** Where people stand to drink, and where they wait their turn: the lists the rules choose from, put on the street. */
  standing: Spot[];
  waiting: Spot[];
  /** Where an empty glass is put down, at the left and right ends of the table. */
  returns: Record<'left' | 'right', Spot>;
  /** The height of the lane beside the stall (runs rightward) and the near lane (runs leftward). Keep left. */
  farLane: number;
  nearLane: number;
  /** Where people walk in from and out to, on the stall's side of the road. */
  edge: { left: Spot; right: Spot };
}

/** The smallest picture the stall fits in, in picture pixels. */
export const SMALLEST = { w: 160, h: 130 } as const;

/**
 * What the stall and those at it take up across, in picture pixels, with a little to spare: from the far end of the
 * line on one side to the far end on the other.
 */
export const ROOM = 173;

/** With Baba Karam Din's cart past the lassi pot, the far right of the picture is taken too. */
export const CART_ROOM = 189;

/**
 * How many screen pixels across one drawn pixel is, given the screen pixels in a unit of the street as seen from far.
 * From far a unit has at least two drawn pixels, so faces and lettering keep their shape. Nearer, a drawn pixel is a
 * little bigger, and a thing has many more of them.
 */
export function pixelSize(dpr: number, unit: number, near: boolean): number {
  const most = Math.max(2, Math.round(1.35 * dpr));
  return Math.min(unit, Math.max(2, near ? Math.min(most, Math.floor(unit / 3)) : Math.min(most, Math.floor(unit / 2))));
}

/**
 * `covered` is how much of the right-hand side lies under something, so the stall is set in what is left of it.
 * With `cart`, the stall gives up some of the left to make way for the cart on the right.
 */
export function layout(w: number, h: number, covered = 0, cart = false): Layout {
  // the road is deep, so that a truck in the near lane hides no more than the customers' feet
  const road = h - 50 - Math.max(0, Math.min(70, Math.floor((h - 180) * (w > 230 ? 0.4 : 0.5))));
  // a stall is one small table by the road: no roof, no walls, nowhere to sit
  const width = 48;
  const seen = w - covered;
  const middle = Math.round((seen - width) / 2);
  const x = cart ? Math.min(middle, Math.max(55, seen - 134)) : middle;
  // a strip of bare ground is left between the front row of seats and the road
  const base = road - 32;
  const on = (p: Spot): Spot => ({ x: x + p.x, y: base + p.y });
  return {
    w, h,
    horizon: base - 24,
    yard: base - 10,
    road,
    stall: { x, width, base },
    keeper: { x: x + 37, y: base - 4 },
    stone: { x: seen - 16, y: road - 1 },
    ends: { left: on(ENDS.left), right: on(ENDS.right) },
    standing: STAND.map(on),
    waiting: WAIT.map(on),
    returns: { left: on(RETURN.left), right: on(RETURN.right) },
    farLane: road + 14,
    nearLane: Math.min(h - 2, road + 42),
    edge: { left: { x: -12, y: base + 15 }, right: { x: w + 12, y: base + 15 } },
  };
}

/**
 * Where Guddu runs for the market and comes back: behind the counter and out past the left of the field, so he
 * never crosses the table front, the queue or the ends. The points are in order, starting after his home.
 */
export function errandRoute(l: Layout): { leave: Spot[]; back: Spot[] } {
  const behind = l.stall.base - 16, far = { x: l.edge.left.x, y: l.stall.base - 8 };
  const leave: Spot[] = [{ x: l.stall.x + 52, y: behind }, { x: l.stall.x - 22, y: behind }, far];
  const home = { x: l.stall.x + 56, y: l.stall.base - 5 };
  return { leave, back: [far, { x: l.stall.x - 22, y: behind }, { x: l.stall.x + 52, y: behind }, home] };
}

export function spotFor(l: Layout, place: Place): Spot {
  return (place.kind === 'stand' ? l.standing : l.waiting)[place.index];
}
