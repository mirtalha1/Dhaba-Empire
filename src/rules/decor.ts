// Choosing the look of the stall: what is on sale, what is up, and what it does.
import { DECOR_KINDS, LIFE_FULL, LIFE_MORE, PIECES, type DecorKind, type Piece } from '../content/decor.ts';

export interface Decor { own: string[]; at: Partial<Record<DecorKind, string>> }
/** What this needs to know of the game, and may change. */
export interface Decorated { cash: number; things: readonly string[]; decor?: Decor }

export const pieceById = (id: string): Piece | undefined => PIECES.find((p) => p.id === id);
const decorOf = (g: Decorated): Decor => (g.decor ??= { own: [], at: {} });

/** Whether there is anywhere to put this kind yet. */
export function room(things: readonly string[], kind: DecorKind): boolean {
  const k = DECOR_KINDS.find((x) => x.id === kind)!;
  if (!('needs' in k)) return true;
  return k.needs === 'roof' ? ['chhappar', 'tin', 'pakka'].some((id) => things.includes(id)) : things.includes(k.needs);
}

/** What can be bought, on a morning counted as the stall's things count it. */
export function onSale(g: Decorated, day: number, since: readonly number[] = []): Piece[] {
  return PIECES.filter((p) => {
    if (p.rupees === undefined || g.decor?.own.includes(p.id) || !room(g.things, p.kind)) return false;
    if (!p.ch) return p.day! <= day;
    const began = since[p.ch - 2];
    return began !== undefined && day >= began + p.after!;
  });
}

export const owned = (g: Decorated, kind: DecorKind): Piece[] => PIECES.filter((p) => p.kind === kind && g.decor?.own.includes(p.id));

/** What is up and can be seen. */
export function looks(g: { things: readonly string[]; decor?: Decor }): Partial<Record<DecorKind, string>> {
  const out: Partial<Record<DecorKind, string>> = {};
  for (const k of DECOR_KINDS) { const id = g.decor?.at[k.id]; if (id && room(g.things, k.id)) out[k.id] = id; }
  return out;
}

export function buyPiece(g: Decorated, id: string, day: number, since: readonly number[] = []): boolean {
  const p = onSale(g, day, since).find((x) => x.id === id);
  if (!p || g.cash < p.rupees!) return false;
  g.cash -= p.rupees!;
  decorOf(g).own.push(id);
  decorOf(g).at[p.kind] = id;
  return true;
}

/** Puts up something already owned, or with no id leaves that place bare. */
export function putUp(g: Decorated, kind: DecorKind, id: string | null): boolean {
  if (id && !owned(g, kind).some((p) => p.id === id)) return false;
  if (id) decorOf(g).at[kind] = id; else delete decorOf(g).at[kind];
  return true;
}

/** A keepsake, given once. It goes straight up if nothing else is in its place. */
export function keepsake(g: { decor?: Decor }, id: string): void {
  const p = pieceById(id)!, d = (g.decor ??= { own: [], at: {} });
  if (d.own.includes(id)) return;
  d.own.push(id);
  d.at[p.kind] ??= id;
}

export const lifeOf = (g: { things: readonly string[]; decor?: Decor }): number => Object.values(looks(g)).reduce((n, id) => n + (pieceById(id)?.life ?? 0), 0);
/** How many times the usual number stop, for the look of the place. */
export const drawOf = (g: { things: readonly string[]; decor?: Decor }): number => 1 + LIFE_MORE * Math.min(1, lifeOf(g) / LIFE_FULL);
