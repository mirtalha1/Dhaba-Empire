// The gullak: a clay pot to save in for the one thing you have set your heart on. A share of what each day makes goes
// in at closing, never the money the next shopping needs. Nothing in it is ever lost.
import { buyLook, buyThing, cupCostOf, likelyCups, type Game } from './game.ts';
import { saving } from './shop.ts';
import type { ThingId } from './things.ts';

export const SHARES = [0, 0.25, 0.5, 1] as const;
export interface Pot { in: number; part: number }

export const inPot = (g: Game): number => g.pot?.in ?? 0;

/** The share of each day's takings that is put by. */
export function setShare(g: Game, part: number): void {
  if ((SHARES as readonly number[]).includes(part)) g.pot = { in: inPot(g), part };
}

/** After a day that made this much: what goes in the pot. */
export function putBy(g: Game, made: number): number {
  const s = saving(g), pot = g.pot;
  if (!s || !pot?.part || made <= 0) return 0;
  // enough stays in the box for tomorrow's stock
  const spare = g.cash - Math.round(cupCostOf(g) * likelyCups(g) * 1.1);
  const put = Math.max(0, Math.floor(Math.min(made * pot.part, spare, s.ware.price! - pot.in)));
  g.cash -= put;
  pot.in += put;
  return put;
}

/** Everything back into the box. */
export function takeOut(g: Game): number {
  const v = inPot(g);
  if (g.pot && g.phase !== 'open') {
    g.cash += v;
    g.pot.in = 0;
    return v;
  }
  return 0;
}

export const canBreak = (g: Game): boolean => {
  const s = saving(g);
  return g.phase === 'before' && !!s && inPot(g) > 0 && s.ware.state === 'buy' && g.cash + inPot(g) >= s.ware.price!;
};

/** Breaks it: what is inside comes out and the thing is bought. */
export function breakPot(g: Game): { id: string; name: string } | null {
  const s = saving(g);
  if (!s || !canBreak(g)) return null;
  const was = { cash: g.cash, in: inPot(g) };
  takeOut(g);
  if (!(s.ware.of === 'thing' ? buyThing(g, s.ware.id as ThingId) : buyLook(g, s.ware.id))) {
    g.cash = was.cash;
    g.pot!.in = was.in;
    return null;
  }
  return { id: s.ware.id, name: s.ware.name };
}
