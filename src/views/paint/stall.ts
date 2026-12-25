// The first stall: one wooden table by the road, a gas cylinder, a kettle and a few glasses.
import { C, R, type Ctx } from './draw.ts';
import type { Layout } from '../layout.ts';

/** The table and what stands on it, drawn in front of the person making chai. */
export function paintStall(c: Ctx, l: Layout): void {
  const { x: x0, width: w, base: b } = l.stall;
  const top = b - 12;
  R(c, x0 - 1, b - 1, w + 4, 3, 'rgba(42,20,48,.28)');
  // legs and a low rail
  for (const X of [x0 + 2, x0 + w - 5]) { R(c, X, top, 3, 12, C.dwood); R(c, X, top, 1, 12, C.wood); }
  R(c, x0 + 5, b - 4, w - 10, 1, C.dwood);
  // the gas cylinder underneath, with its pipe up to the burner
  R(c, x0 + 8, top + 3, 9, 9, C.red); R(c, x0 + 8, top + 3, 2, 9, C.dred); R(c, x0 + 10, top + 2, 5, 1, C.dred); R(c, x0 + 8, top + 7, 9, 1, C.white);
  R(c, x0 + 17, top + 3, 2, 1, C.ink); R(c, x0 + 18, top - 1, 1, 5, C.ink);
  // the top plank
  R(c, x0, top, w, 3, C.lwood);
  R(c, x0, top, w, 1, '#e0a868');
  R(c, x0, top + 3, w, 1, '#6e4420');
  // burner and kettle
  R(c, x0 + 5, top - 2, 14, 2, '#3a3038');
  R(c, x0 + 6, top - 9, 11, 7, '#b9c6cd'); R(c, x0 + 6, top - 9, 3, 7, '#8b9ba4'); R(c, x0 + 8, top - 11, 7, 2, '#b9c6cd');
  R(c, x0 + 11, top - 12, 2, 1, C.ink); R(c, x0 + 17, top - 8, 3, 2, '#b9c6cd'); R(c, x0 + 19, top - 9, 1, 1, '#b9c6cd');
  // the milk can under the table, and the tins of patti and sugar on it
  R(c, x0 + 30, top + 3, 8, 9, C.steel); R(c, x0 + 30, top + 3, 2, 9, '#9fb0b8'); R(c, x0 + 32, top + 1, 4, 2, '#9fb0b8'); R(c, x0 + 30, top + 6, 8, 1, '#9fb0b8');
  for (const [X, body, lid] of [[x0 + 21, C.red, C.gold], [x0 + 27, '#f4fbff', C.teal]] as const) { R(c, X - 1, top - 6, 6, 6, C.ink); R(c, X, top - 5, 4, 5, body); R(c, X, top - 6, 4, 2, lid); }
  // glasses waiting to be filled
  for (let i = 0; i < 3; i++) { const x = x0 + 35 + i * 4; R(c, x, top - 4, 3, 4, '#e8f3f2'); R(c, x, top - 3, 1, 2, '#ffffff'); }
}

/** Put up over the table when it rains: there is no roof yet. */
export function paintUmbrella(c: Ctx, l: Layout): void {
  const { x: x0, base: b } = l.stall;
  const x = x0 + 29, y = b - 47;
  // the pole stands at the end of the table, clear of the man making chai
  R(c, x + 18, y, 1, b - 12 - y, C.ink);
  [10, 18, 23, 26, 27].forEach((half, i) => R(c, x - half, y - 5 + i * 2, half * 2, 2, i % 2 ? C.dred : C.red));
  for (let i = -27; i < 27; i += 9) R(c, x + i, y + 5, 2, 1, C.dred);
  R(c, x, y - 8, 1, 3, C.ink);
}
