import { NAME, PRICE, ROAD_LIKES, SEAT, SWELL } from '../content/economy.ts';

export type Recipe = [milk: number, patti: number, sugar: number];
export const PARTS = ['milk', 'patti', 'sugar'] as const;

type Likes = readonly number[];

/** How well the cup suits this road, 1 for exactly right. */
export const tasteOf = (r: Recipe, likes: Likes = ROAD_LIKES): number => Math.exp(-r.reduce((a, v, i) => a + (v - likes[i]) ** 2, 0) / 4);

/** What people think this cup is worth at this stall. */
export const fairPrice = (r: Recipe, stars: number, likes: Likes = ROAD_LIKES): number =>
  PRICE.fair * (0.84 + stars * 0.06) * (0.58 + 0.42 * tasteOf(r, likes));

/** The share of people who still buy at this price. */
export const willing = (price: number, fair: number): number => 1 / (1 + Math.exp((price / fair - 1.27) * 7.5));

/** How pleased a buyer is with what they paid, 0 to 1. */
export const value = (price: number, fair: number): number => Math.min(1, Math.max(0, 1.7 - 0.85 * (price / fair)));

/** The thing furthest from what the road likes: which part, and -1 for too little or 1 for too much. */
export function worstPart(r: Recipe, likes: Likes = ROAD_LIKES): { part: 0 | 1 | 2; way: -1 | 1 } | null {
  let part: 0 | 1 | 2 = 0;
  for (const i of [1, 2] as const) if (Math.abs(r[i] - likes[i]) > Math.abs(r[part] - likes[part])) part = i;
  const off = r[part] - likes[part];
  return off ? { part, way: off > 0 ? 1 : -1 } : null;
}

/** The most stars one morning can add, growing as more cups have been sold. */
export const starCap = (served = 0): number => (SWELL.find(([at]) => served < at) ?? [0, 0.25])[1];

/** How much of the most a morning can add this one earned: none for a poor day, all of it for a very good one. */
export const dayWorth = (happiness: number): number => Math.min(1, Math.max(0, (happiness - NAME.poorDay) / (NAME.fineDay - NAME.poorDay)));

/** What a rise in a name comes to: above three stars it is well known already, and each good thing adds less. */
export const risen = (stars: number, by: number): number => {
  const free = Math.max(0, NAME.known - stars);
  return Math.min(5, Math.max(0, stars + (by > free ? free + (by - free) * NAME.slows : by)));
};

export const starsAfter = (stars: number, happiness: number, name = 0, served = 0, seats = 0): number => {
  const target = Math.min(5, Math.max(0, happiness * 5.6 - 0.3 + name));
  const move = Math.min(starCap(served) * dayWorth(happiness) * (1 + seats * SEAT.known), Math.max(-NAME.mostPerMorning, (target - stars) * NAME.pace));
  return risen(stars, move);
};
