// Where people wait and stand, and who may be beside whom. One rule for everyone, built on who knows whom, so that
// it will hold for a bench or any other seat added later. Spots are measured from the stall: x from its left end,
// y from the line it stands on. The picture draws from this same list.

export interface Spot { x: number; y: number }

/** Where someone waits for their turn. The first four are to the left of the table, the rest to the right. */
export const WAIT: readonly Spot[] = [{ x: -17, y: 9 }, { x: -28, y: 12 }, { x: -39, y: 9 }, { x: -50, y: 12 }, { x: 62, y: 9 }, { x: 75, y: 12 }, { x: 87, y: 7 }];
/** Where someone stands to drink. There is nowhere to sit yet. */
export const STAND: readonly Spot[] = [{ x: 6, y: 23 }, { x: -13, y: 22 }, { x: 25, y: 23 }, { x: -31, y: 22 }, { x: 58, y: 22 }, { x: 74, y: 22 }];
/**
 * Once there is a charpai, the people at these standing spots sit on it. `gate` is the way round its end: nobody
 * walks through a cot, they come to it past one end and along its front.
 */
export const COTS = [
  { thing: 'charpai', spots: [3, 1], from: -38, to: -6, gate: { x: -2, y: 26 } },
  { thing: 'charpai2', spots: [4, 5], from: 51, to: 81, gate: { x: 47, y: 26 } },
] as const;
/**
 * Where a customer stands to take a glass or a flask off the counter: in front of the table, at either end of it.
 * Every spot here is in front of the table's line, so that nobody's way goes through the table or behind it.
 */
export const ENDS: Record<'left' | 'right', Spot> = { left: { x: -7, y: 4 }, right: { x: 55, y: 4 } };

/** A woman and a man who are strangers keep at least this far apart: wide enough that they never look like company. */
export const KEEP_APART = 40;

export interface Person { woman: boolean; party: number; friend?: boolean }

/** People who came together know each other, and so do the townsfolk you have come to know by name. */
export const knows = (a: Person, b: Person): boolean => a.party === b.party || (!!a.friend && !!b.friend);

/** A woman and a man who do not know each other are never put beside one another. */
export const mayBeBeside = (a: Person, b: Person): boolean => a.woman === b.woman || knows(a, b);

export const apartBy = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y);

export const endFor = (spot: Spot): 'left' | 'right' => (spot.x < 40 ? 'left' : 'right');
