import { CUP, NAME, PRICE, ROAD_LIKES } from '../content/economy.ts';

export type Recipe = [milk: number, patti: number, sugar: number];
export const PARTS = ['milk', 'patti', 'sugar'] as const;

export const cupCost = (r: Recipe): number => r[0] * CUP.milk + r[1] * CUP.patti + r[2] * CUP.sugar + CUP.gas;

/** How well the cup suits this road, 1 for exactly right. */
export const tasteOf = (r: Recipe): number => Math.exp(-r.reduce((a, v, i) => a + (v - ROAD_LIKES[i]) ** 2, 0) / 4);

/** What people think this cup is worth at this stall. */
export const fairPrice = (r: Recipe, stars: number): number =>
  PRICE.fair * (0.84 + stars * 0.06) * (0.65 + 0.35 * tasteOf(r));

/** The share of people who still buy at this price. */
export const willing = (price: number, fair: number): number => 1 / (1 + Math.exp((price / fair - 1.27) * 7.5));

/** How pleased a buyer is with what they paid, 0 to 1. */
export const value = (price: number, fair: number): number => Math.min(1, Math.max(0, 1.7 - 0.85 * (price / fair)));

/** The thing furthest from what the road likes: which part, and -1 for too little or 1 for too much. */
export function worstPart(r: Recipe): { part: 0 | 1 | 2; way: -1 | 1 } | null {
  let part: 0 | 1 | 2 = 0;
  for (const i of [1, 2] as const) if (Math.abs(r[i] - ROAD_LIKES[i]) > Math.abs(r[part] - ROAD_LIKES[part])) part = i;
  const off = r[part] - ROAD_LIKES[part];
  return off ? { part, way: off > 0 ? 1 : -1 } : null;
}

export const starsAfter = (stars: number, happiness: number): number => {
  const target = Math.min(5, Math.max(0, happiness * 5.6 - 0.3));
  const move = Math.min(NAME.mostPerMorning, Math.max(-NAME.mostPerMorning, (target - stars) * NAME.pace));
  return Math.min(5, Math.max(0.5, stars + move));
};
