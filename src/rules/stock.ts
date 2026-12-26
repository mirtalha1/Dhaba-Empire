// The shelf: what is on it, what it costs today, and how many cups it will make.
import { GAS, GOODS } from '../content/economy.ts';
import type { Recipe } from './cup.ts';
import { makeRng } from './rng.ts';

export type Good = keyof typeof GOODS;
export const GOOD_IDS: readonly Good[] = ['milk', 'patti', 'sugar', 'gur'];
/** A cup is sweetened with cheeni, or else with gur. Never both. */
export type Sweet = 'gur';
/** What the three bars of a cup are taken from. */
export const cupGoods = (sweet: Sweet | null | undefined): readonly [Good, Good, Good] => ['milk', 'patti', sweet ?? 'sugar'];
/** Counted in steps: what one bar of the recipe takes. */
export type Stock = Record<Good, number>;

export const noStock = (): Stock => ({ milk: 0, patti: 0, sugar: 0, gur: 0 });

/** What one pack costs today. The first day is the usual price; after it the market moves. */
export function packPrices(day: number, seed: number): Record<Good, number> {
  const out = noStock();
  GOOD_IDS.forEach((g, i) => {
    const [low, high] = GOODS[g].swing;
    const factor = day <= 1 ? 1 : low + makeRng(seed + day * 131 + i * 977)() * (high - low);
    out[g] = Math.round((GOODS[g].rupees * factor) / 5) * 5;
  });
  return out;
}

export const stepPrices = (packs: Record<Good, number>): Stock => Object.fromEntries(GOOD_IDS.map((g) => [g, packs[g] / GOODS[g].pack])) as Stock;

/** How many whole cups of this recipe the shelf will make. */
export const cupsFrom = (s: Stock, r: Recipe, sweet: Sweet | null | undefined): number => Math.floor(Math.min(...cupGoods(sweet).map((g, i) => s[g] / r[i])));

/** What runs short first. */
export function shortest(s: Stock, r: Recipe, sweet: Sweet | null | undefined): Good {
  const goods = cupGoods(sweet);
  return goods[goods.reduce((a, g, i) => (s[g] / r[i] < s[goods[a]] / r[a] ? i : a), 0)];
}

export function useCup(s: Stock, r: Recipe, sweet: Sweet | null | undefined): void {
  cupGoods(sweet).forEach((g, i) => { s[g] = Math.max(0, s[g] - r[i]); });
}

/** What goes into one cup, in rupees, before the gas. */
export const costOfGoods = (r: Recipe, step: Stock, sweet: Sweet | null | undefined): number => cupGoods(sweet).reduce((a, g, i) => a + r[i] * step[g], 0);

/** What one cup costs to make at these prices, gas and all. */
export const costOfCup = (r: Recipe, step: Stock, sweet: Sweet | null | undefined): number => Math.round(costOfGoods(r, step, sweet) + GAS);

/** The packs to buy so that the shelf makes this many cups. */
export function packsFor(s: Stock, r: Recipe, cups: number, sweet: Sweet | null | undefined): Stock {
  const out = noStock();
  cupGoods(sweet).forEach((g, i) => { out[g] = Math.max(0, Math.ceil((cups * r[i] - s[g]) / GOODS[g].pack)); });
  return out;
}

export const costOfPacks = (packs: Stock, prices: Record<Good, number>): number => GOOD_IDS.reduce((a, g) => a + packs[g] * prices[g], 0);

/** "1.5 L", "150 g", "1.2 kg": a number of steps in words people use at a shop. */
export function amount(g: Good, steps: number): string {
  const n = Math.round(steps * GOODS[g].step);
  if (GOODS[g].unit === 'ml') return n >= 1000 ? `${+(n / 1000).toFixed(2)} L` : `${n} ml`;
  return n >= 1000 ? `${+(n / 1000).toFixed(2)} kg` : `${n} g`;
}
