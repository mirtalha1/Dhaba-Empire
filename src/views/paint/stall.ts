// The bare stall: kacha wall, bamboo and dry grass, a plank for a sign, a clay stove and a kettle.
import { C, R, mix, text, textWidth, type Ctx } from './draw.ts';
import type { Layout } from '../layout.ts';

/** Everything behind the person making chai. */
export function paintStallBack(c: Ctx, l: Layout): void {
  const { x: x0, width: w, base: b } = l.stall;
  const [wall, hi, lo, edge, beam] = ['#c08f5e', '#d0a070', '#b07d4f', '#c99a6a', '#6e472a'];
  R(c, x0 + 2, b, w + 4, 3, 'rgba(42,20,48,.3)');
  R(c, x0 + 4, b - 46, w - 8, 46, wall);
  for (let j = 0; j < 12; j++) for (let x = x0 + 8 - (j % 2) * 5; x < x0 + w - 8; x += 10) {
    const X = Math.max(x, x0 + 8), q = Math.min(9, x + 9 - X, x0 + w - 8 - X);
    if (q > 0) { R(c, X, b - 46 + j * 4, q, 3, (x * 7 + j * 5) % 11 < 2 ? hi : (x + j * 3) % 7 < 2 ? lo : wall); R(c, X, b - 46 + j * 4, q, 1, edge); }
  }
  for (const X of [x0 + 4, x0 + w - 8]) { R(c, X, b - 46, 4, 46, C.dwood); R(c, X, b - 46, 1, 46, C.wood); }
  R(c, x0 + 8, b - 46, w - 16, 5, beam);
  R(c, x0 + 8, b - 41, w - 16, 1, mix(beam, '#ffffff', 0.1));
  // a shelf with three jars
  R(c, x0 + 56, b - 33, 34, 2, C.lwood);
  R(c, x0 + 56, b - 31, 34, 1, beam);
  for (let i = 0; i < 3; i++) {
    const X = x0 + 59 + i * 10;
    R(c, X, b - 40, 5, 7, ['#f1d08c', '#e9a24b', '#fff'][i]); R(c, X, b - 41, 5, 1, C.red); R(c, X, b - 40, 1, 6, 'rgba(255,255,255,.45)');
  }
  // the roof of dry grass tied down on bamboo
  const ry = b - 52;
  for (let i = 0; i < w + 8; i++) {
    const t = (i * 7 + i * i) % 5, X = x0 - 4 + i, Y = ry - 2 - (i % 3 ? 0 : 1);
    R(c, X, Y, 1, 9 + (t % 3), ['#d8ad4e', '#c2913a', '#e6c069', '#a87a2c', '#cfa146'][t]); R(c, X, Y, 1, 1, '#f3da98');
  }
  R(c, x0 - 4, ry + 2, w + 8, 1, '#7a5426');
  for (let i = 3; i < w + 6; i += 14) R(c, x0 - 4 + i, ry, 1, 5, '#6b4a24');
  // the sign: a plank
  const sw = 74, sx = x0 + 15, sy = ry - 17, name = 'CHAI DHABA';
  R(c, sx - 1, sy - 1, sw + 2, 19, C.dwood);
  R(c, sx, sy, sw, 17, '#b97a40');
  R(c, sx, sy + 8, sw, 1, '#9a6230');
  text(c, name, sx + ((sw - textWidth(name)) >> 1), sy + 5, C.white);
}

/** The counter and what stands on it, drawn in front of the person making chai. */
export function paintCounter(c: Ctx, l: Layout): void {
  const { x: x0, width: w, base: b } = l.stall;
  const cy = b - 11, cw = w - 10;
  R(c, x0 + 4, cy, cw, 14, '#9a6230');
  R(c, x0 + 2, cy - 2, cw + 4, 3, C.lwood);
  R(c, x0 + 2, cy - 2, cw + 4, 1, '#e0a868');
  for (let i = 9; i < cw; i += 11) R(c, x0 + 4 + i, cy + 2, 1, 10, '#6e4420');
  R(c, x0 + 4, cy + 12, cw, 2, C.dwood);
  // clay stove and kettle
  R(c, x0 + 8, cy - 4, 13, 3, '#3a3038');
  R(c, x0 + 9, cy - 11, 11, 7, '#b9c6cd'); R(c, x0 + 9, cy - 11, 3, 7, '#8b9ba4'); R(c, x0 + 11, cy - 13, 7, 2, '#b9c6cd');
  R(c, x0 + 14, cy - 14, 2, 1, C.ink); R(c, x0 + 20, cy - 10, 3, 2, '#b9c6cd'); R(c, x0 + 22, cy - 11, 1, 1, '#b9c6cd');
  // glasses waiting to be filled
  for (let i = 0; i < 4; i++) { const x = x0 + 50 + i * 5; R(c, x, cy - 5, 3, 4, '#e8f3f2'); R(c, x, cy - 4, 1, 2, '#ffffff'); }
}

export function paintBench(c: Ctx): void {
  R(c, 1, 1, 30, 2, C.lwood);
  R(c, 1, 1, 30, 1, '#e0a868');
  R(c, 4, 3, 2, 5, C.dwood);
  R(c, 26, 3, 2, 5, C.dwood);
}
