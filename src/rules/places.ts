// Where people wait and stand, and who may be beside whom. One rule for everyone, built on who knows whom, so that
// it will hold for a bench or any other seat added later. Spots are measured from the stall: x from its left end,
// y from the line it stands on. The picture draws from this same list.

export interface Spot { x: number; y: number }

/**
 * Where someone waits for their turn: two to the left of the table and two to its right, each a whole body's width
 * from the next, and one more in front on each side for when that side is full. Every place is in front of the
 * table's line and clear of the ends where cups are taken and empty ones put down: nobody waits behind the stall,
 * out in the field, or in the way of a glass coming back.
 */
export const WAIT: readonly Spot[] = [{ x: -31, y: 9 }, { x: -53, y: 5 }, { x: 79, y: 9 }, { x: 101, y: 5 }, { x: 102, y: 23 }, { x: -54, y: 24 }];
/**
 * Where someone stands to drink, in the front row. Each is in a gap of the row behind: at least `GAP` to one side of
 * whoever waits or takes a cup there, so that nobody is hidden behind a drinker.
 */
export const GAP = 10;
export const STAND: readonly Spot[] = [{ x: 6, y: 23 }, { x: -21, y: 22 }, { x: 25, y: 23 }, { x: -41, y: 22 }, { x: 69, y: 22 }, { x: 89, y: 22 }];
/**
 * Once there is a bench or a charpai, the people at these standing spots sit on it. `gate` is the way round its end: nobody
 * walks through a cot, they come to it past one end and along its front.
 */
export const COTS = [
  { thing: 'charpai', spots: [3, 1], from: -48, to: -14, gate: { x: -2, y: 26 } },
  { thing: 'charpai2', spots: [4, 5], from: 62, to: 96, gate: { x: 47, y: 26 } },
  { thing: 'charpai3', spots: [0, 2], from: 1, to: 31, gate: { x: -2, y: 26 } },
  { thing: 'bench', spots: [0, 2], from: 1, to: 31, gate: { x: -2, y: 26 } },
  { thing: 'bench2', spots: [4, 5], from: 62, to: 96, gate: { x: 47, y: 26 } },
] as const;
/** The charpai that comes to stand where a bench was. */
const AFTER: Record<string, string> = { bench: 'charpai3', bench2: 'charpai2' };
/** Whether a bench has made way for the charpai that stands in its place. */
export const benchGone = (thing: string, things: readonly string[]): boolean => !!AFTER[thing] && things.includes(AFTER[thing]);
/** The seats that are out: in rain only those under the tarpaulin, and a bench makes way for the charpai in its place. */
export const seatsOut = (things: readonly string[], wet: boolean): (typeof COTS)[number][] =>
  COTS.filter((cot) => things.includes(cot.thing) && !benchGone(cot.thing, things) && (!wet || (COVERED.includes(cot.thing) && things.includes('tarp'))));
/** The tarpaulin reaches over the two at the sides. The third is stood up whenever it rains. */
export const COVERED: readonly string[] = ['charpai', 'charpai2'];

/** Ground nobody walks over. A cot's back and front are the usual ones. */
export interface Box { from: number; to: number; back?: number; front?: number }
/** The low table by the bench: nobody walks through it. */
export const MEZ: Box = { from: 33, to: 45, back: 15, front: 21 };
/** The line in front of the table: every waiting, standing, taking or setting-down place is forward of it. */
export const FRONT = 3;
/** The table with the maker's place behind it. */
export const TABLE: Box = { from: -3, to: 51, back: -13, front: FRONT };
/** The ground under a cot, from its back legs to its front ones. */
const COT = { back: 17, front: 21 } as const;
/** Whether the straight way between two spots goes over a cot, or the table. */
export function overCot(a: Spot, b: Spot, cot: Box): boolean {
  let from = 0, to = 1;
  for (const [at, by, least, most] of [[a.x, b.x - a.x, cot.from, cot.to], [a.y, b.y - a.y, cot.back ?? COT.back, cot.front ?? COT.front]] as const) {
    if (!by) { if (at <= least || at >= most) return false; continue; }
    const [one, two] = [(least - at) / by, (most - at) / by];
    from = Math.max(from, Math.min(one, two));
    to = Math.min(to, Math.max(one, two));
  }
  return from < to;
}
/** The corners people turn at: behind and in front of the gaps between the cots, and past the ends of the outer two. */
const TURNS: readonly Spot[] = [-52, -2, 47, 100].flatMap((x) => [{ x, y: 14 }, { x, y: 26 }]);
/** Where to walk to first so as to go over none of these: straight there, or to the next turn of the shortest way round. */
export function wayRound(a: Spot, b: Spot, cots: readonly Box[]): Spot {
  const clear = (p: Spot, q: Spot): boolean => !cots.some((cot) => overCot(p, q, cot));
  if (clear(a, b)) return b;
  // the length of the shortest way on from each turn, found by letting shorter ways through others replace longer ones
  const onward = TURNS.map((t) => (clear(t, b) ? apartBy(t, b) : Infinity));
  for (let changed = true; changed;) {
    changed = false;
    TURNS.forEach((t, i) => TURNS.forEach((u, j) => {
      const far = apartBy(t, u) + onward[j];
      if (i !== j && far < onward[i] - 1e-9 && clear(t, u)) { onward[i] = far; changed = true; }
    }));
  }
  let best = b, least = Infinity;
  TURNS.forEach((t, i) => {
    const far = apartBy(a, t);
    if (far > 0.01 && clear(a, t) && far + onward[i] < least) { least = far + onward[i]; best = t; }
  });
  return best;
}
/**
 * Where a customer stands to take a glass or a flask off the counter: in front of the table, at either end of it.
 * Every spot here is in front of the table's line, so that nobody's way goes through the table or behind it.
 */
export const ENDS: Record<'left' | 'right', Spot> = { left: { x: -7, y: 4 }, right: { x: 55, y: 4 } };

/**
 * Where an empty glass is put down: the same end of the table as taking a cup, beside the tub on the left and the
 * clean glasses on the right. A returning glass and a cup being taken never use the same end at once (Street picks
 * whichever end is free), and both ends are a body's width from the waiting places.
 */
export const RETURN: Record<'left' | 'right', Spot> = { left: ENDS.left, right: ENDS.right };

/** How close two people's feet may be before their drawn bodies overlap: one body's width, and a step. */
export const BODY = { x: 13, y: 9 } as const;
export const tooClose = (a: Spot, b: Spot): boolean => Math.abs(a.x - b.x) < BODY.x && Math.abs(a.y - b.y) < BODY.y;

/**
 * Where a helper stands to put a cup into someone's hand: beside them, never on a neighbour. The nearest side is
 * tried first, then the other side, then the same distance behind the counter line, then in front. `occupied` holds
 * the other people's feet (the person being served is left out).
 */
export function besideSpot(target: Spot, occupied: readonly Spot[], side: 1 | -1 = target.x < 24 ? -1 : 1): Spot {
  const free = (p: Spot): boolean => occupied.every((o) => !tooClose(p, o));
  const tryOrder: Spot[] = [
    { x: target.x + side * 8, y: target.y + 2 },
    { x: target.x - side * 8, y: target.y + 2 },
    { x: target.x + side * 8, y: target.y - 10 },
    { x: target.x - side * 8, y: target.y - 10 },
    { x: target.x + side * 8, y: target.y + 10 },
    { x: target.x - side * 8, y: target.y + 10 },
    { x: target.x, y: target.y + 10 },
  ];
  return tryOrder.find(free) ?? tryOrder[0];
}

/** A woman and a man who are strangers keep at least this far apart: wide enough that they never look like company. */
export const KEEP_APART = 40;

export interface Person { woman: boolean; party: number; friend?: boolean }

/** People who came together know each other, and so do the townsfolk you have come to know by name. */
export const knows = (a: Person, b: Person): boolean => a.party === b.party || (!!a.friend && !!b.friend);

/** A woman and a man who do not know each other are never put beside one another. */
export const mayBeBeside = (a: Person, b: Person): boolean => a.woman === b.woman || knows(a, b);

export const apartBy = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y);

export const endFor = (spot: Spot): 'left' | 'right' => (spot.x < 40 ? 'left' : 'right');
