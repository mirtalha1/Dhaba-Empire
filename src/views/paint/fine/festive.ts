// What the second month hangs on the stall, and what each festival puts up.
import { C, type Ctx } from '../draw.ts';
import type { Layout } from '../../layout.ts';
import type { FestivalId } from '../../../rules/calendar.ts';
import { edged, type Pen, type Pt } from './pen.ts';

export const BULBS = ['#ff5a5a', '#ffd23c', '#5ad06a', '#59b8ff', '#ff8ad0'] as const;

/** A string that sags between two points, with something hung along it. */
function strung(p: Pen, from: Pt, to: Pt, sag: number, many: number, hang: (x: number, y: number, i: number) => void): void {
  const at = (t: number): Pt => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t + Math.sin(t * Math.PI) * sag];
  p.line(Array.from({ length: 13 }, (_, i) => at(i / 12)), 0.3, '#5a3a2a');
  for (let i = 0; i < many; i++) { const [x, y] = at((i + 0.5) / many); hang(x, y, i); }
}

/** The things that hang from the roof: tassels, a parrot, a clock, a money plant, a mirror and coloured bulbs. */
export function paintFineHanging(c: Ctx, l: Layout, d: number, has: (id: string) => boolean): void {
  const { x: x0, width: w, base: b } = l.stall;
  edged(c, d, (p) => {
    if (has('parandi')) for (let x = x0 - 13, i = 0; x < x0 + w + 14; x += 7.4, i++) {
      const col = [C.pink, C.teal, C.gold][i % 3];
      p.line([[x, b - 40], [x, b - 37.6]], 0.5, '#2a1a22');
      p.oval(x, b - 37.2, 0.8, 0.8, C.gold);
      p.poly([[x - 1, b - 36.8], [x + 1, b - 36.8], [x + 0.5, b - 34.4], [x - 0.5, b - 34.4]], col);
    }
    if (has('mitthu')) {
      const x = x0 + w + 10;
      p.line([[x, b - 40], [x, b - 37]], 0.4, '#5d6b74');
      p.poly([[x - 3.6, b - 35], [x - 2, b - 36.8], [x, b - 37.4], [x + 2, b - 36.8], [x + 3.6, b - 35]], C.gold);
      p.oval(x, b - 31.6, 1.7, 2.4, '#3fae4a');
      p.oval(x + 0.2, b - 33.4, 1.4, 1.3, '#4fc45a');
      p.poly([[x + 1.2, b - 33.8], [x + 2.6, b - 33], [x + 1.2, b - 32.6]], '#e2352f');
      p.rect(x, b - 33.9, 0.4, 0.4, '#1a1020');
      p.poly([[x - 0.8, b - 30], [x - 2, b - 27.6], [x, b - 29.6]], '#2f8a3a');
      for (let i = -3.4; i <= 3.5; i += 1.7) p.line([[x + i, b - 35], [x + i, b - 28]], 0.22, C.dgold);
      p.rect(x - 3.8, b - 28.4, 7.6, 1.2, C.dgold);
    }
    if (has('ghari')) {
      const x = x0 + 7, y = b - 35;
      p.line([[x, b - 40], [x, y - 3]], 0.35, '#5a3a2a');
      p.oval(x, y, 3.4, 3.4, '#7a3b1e');
      p.oval(x, y, 2.6, 2.6, '#fdf6e3');
      p.line([[x, y], [x, y - 1.9]], 0.35, '#2a1a22').line([[x, y], [x + 1.4, y + 0.6]], 0.45, '#2a1a22');
      for (const [dx, dy] of [[0, -2.2], [2.2, 0], [0, 2.2], [-2.2, 0]]) p.rect(x + dx - 0.2, y + dy - 0.2, 0.4, 0.4, C.dred);
    }
    if (has('plant')) {
      const x = x0 - 12;
      p.line([[x, b - 33], [x + 0.6, b - 27]], 0.3, '#5a3a2a');
      p.poly([[x - 0.6, b - 27], [x + 1.8, b - 27], [x + 2.4, b - 25.6], [x + 2.4, b - 21.4], [x - 1.2, b - 21.4], [x - 1.2, b - 25.6]], '#9fd8b8');
      p.rect(x - 0.6, b - 25.4, 0.6, 3.4, '#e4fff0');
      p.line([[x + 0.6, b - 27], [x + 2.6, b - 29], [x + 3.4, b - 25], [x + 2.8, b - 22]], 0.35, '#2f8a3a');
      for (const [dx, dy] of [[-0.6, 28.6], [2.8, 29.2], [3.8, 26.4], [2.4, 23.6], [0.8, 29.4], [4, 22.8]]) p.oval(x + dx, b - dy, 1.1, 0.8, '#4fb85a');
    }
    if (has('aina')) {
      const x = x0 + w + 11.4, y = b - 24;
      p.oval(x, y, 3.6, 5, C.gold);
      p.oval(x, y, 2.8, 4.2, C.teal);
      p.oval(x, y, 2.1, 3.5, '#cfeaf4');
      p.line([[x - 1.2, y + 1], [x + 0.6, y - 2]], 0.6, '#ffffff');
      for (const [dx, dy] of [[0, -4.6], [3.2, 0], [0, 4.6], [-3.2, 0]]) p.oval(x + dx, y + dy, 0.7, 0.7, C.pink);
    }
    if (has('bulbs')) for (let k = 0; k < 4; k++) {
      const a = x0 - 17 + k * ((w + 33) / 4);
      strung(p, [a, b - 40], [a + (w + 33) / 4, b - 40], 3, 4, (x, y, i) => { p.rect(x - 0.4, y, 0.8, 0.7, '#3a3038'); p.oval(x, y + 1.4, 0.8, 1, BULBS[(i + k) % BULBS.length]); });
    }
  });
}

/** What each festival strings across the road. */
export function paintFineBunting(c: Ctx, l: Layout, d: number, festival: FestivalId): void {
  const { x: x0, width: w, base: b } = l.stall;
  const cols: Record<FestivalId, readonly string[]> = {
    basant: ['#ffd23c', '#ffb01f', '#fff0a0'], ramzan: ['#ffd95a', '#9fe0d0'], eid: ['#ff5a8a', '#ffd23c', '#3fbcae', '#8a6ad0'], azadi: ['#0f7a3c', '#ffffff'], azha: ['#ffd23c', '#e2352f', '#3fbcae'],
  };
  const list = cols[festival];
  edged(c, d, (p) => {
    for (const [from, to, many] of [[[-2, b - 62], [x0 - 14, b - 49], 9], [[x0 - 14, b - 50], [x0 + w + 14, b - 50], 12], [[x0 + w + 14, b - 49], [l.w + 2, b - 62], 9]] as const) {
      strung(p, from, to, 5, many, (x, y, i) => {
        const col = list[i % list.length];
        if (festival === 'ramzan') {
          // a little lantern
          p.rect(x - 0.9, y + 0.2, 1.8, 0.7, '#7a5420');
          p.poly([[x - 1.6, y + 2], [x, y + 0.9], [x + 1.6, y + 2], [x + 1, y + 4.6], [x - 1, y + 4.6]], col);
          p.rect(x - 0.3, y + 2, 0.6, 2, '#ffffff');
        } else {
          p.poly([[x - 1.8, y], [x + 1.8, y], [x, y + 4]], col);
          if (festival === 'azadi' && i % 2 === 0) p.oval(x + 0.2, y + 1.2, 0.6, 0.6, '#ffffff').oval(x + 0.5, y + 1, 0.55, 0.55, col);
        }
      });
    }
  });
}

/** The thing made ready for a festival, on a low stool by the table. */
export function paintFinePrep(c: Ctx, l: Layout, d: number, festival: FestivalId): void {
  const { x: x0, width: w, base } = l.stall;
  // beside the right end of the table, on the line just behind whoever stands there to take a cup
  const x = x0 + w + 4, b = base + 3;
  edged(c, d, (p) => {
    for (const leg of [x + 1, x + 13]) p.rect(leg, b - 5, 1, 5, C.dwood);
    p.rect(x, b - 6.2, 15, 1.4, C.wood);
    p.rect(x, b - 6.2, 15, 0.4, C.lwood);
    const t = b - 6.2;
    if (festival === 'basant') {
      for (const [dx, col, under] of [[3, C.pink, C.gold], [8, C.teal, '#ffffff'], [12, C.gold, C.red]] as const) {
        p.poly([[x + dx, t - 12], [x + dx + 3.6, t - 7], [x + dx, t - 1], [x + dx - 3.6, t - 7]], col);
        p.poly([[x + dx - 3.6, t - 7], [x + dx + 3.6, t - 7], [x + dx, t - 1]], under);
        p.line([[x + dx, t - 12], [x + dx, t - 1]], 0.25, '#5a3a2a');
      }
    } else if (festival === 'ramzan') {
      p.oval(x + 4.6, t - 1, 4.2, 1.4, '#c3d0d6').oval(x + 11.4, t - 1, 3.4, 1.2, '#c3d0d6');
      for (const [px, py] of [[2.4, 1.8], [4.4, 2.2], [6.4, 1.8], [3.6, 3.2], [5.4, 3.2]]) p.oval(x + px, t - py, 1, 0.65, '#6b3416');
      for (const [px, py, col] of [[10, 2, '#e2a23b'], [12.4, 2.2, C.green], [11.2, 3.2, C.red]] as const) p.oval(x + px, t - py, 1.1, 0.9, col);
    } else if (festival === 'eid') {
      p.poly([[x + 2, t - 5], [x + 13, t - 5], [x + 11.6, t], [x + 3.4, t]], '#b9822a');
      p.oval(x + 7.5, t - 5, 5.6, 1.5, '#fdf1d0');
      for (const [px, col] of [[4.4, C.green], [6.6, '#8a4b16'], [8.8, C.red], [10.6, '#8a4b16']] as const) p.rect(x + px, t - 5.8, 1, 0.6, col);
      p.line([[x + 9, t - 5], [x + 14, t - 10]], 0.6, '#c3d0d6');
    } else if (festival === 'azadi') {
      p.rect(x + 2, t - 3.4, 11, 3.4, '#a9743a');
      for (let i = 0; i < 4; i++) {
        const fx = x + 3 + i * 3;
        p.line([[fx, t - 2], [fx, t - 12 + (i % 2) * 2]], 0.35, C.dwood);
        p.rect(fx, t - 12 + (i % 2) * 2, 3, 2.4, '#0f7a3c').rect(fx, t - 12 + (i % 2) * 2, 0.8, 2.4, '#ffffff').oval(fx + 2, t - 10.8 + (i % 2) * 2, 0.55, 0.55, '#ffffff');
      }
    } else {
      p.rect(x + 1.6, t - 4, 12, 4, '#3a3038');
      for (let i = 0; i < 6; i++) p.oval(x + 3 + i * 1.9, t - 4, 0.8, 0.5, i % 2 ? '#ff7a1f' : '#e2352f');
      for (const fy of [5.2, 6.8]) { p.line([[x, t - fy], [x + 15, t - fy]], 0.35, '#c3d0d6'); for (let i = 0; i < 4; i++) p.oval(x + 4 + i * 2.6, t - fy, 1.1, 0.9, i % 2 ? '#a5522e' : '#8a3a1e'); }
    }
  });
}

/** The goat that waits by the tree before Bari Eid, a garland round its neck. */
export function paintFineGoat(c: Ctx, l: Layout, d: number): void {
  // by the left field, behind the waiting line so a waiting person is drawn in front of it
  const x = 4, b = l.stall.base + 4;
  edged(c, d, (p) => {
    p.line([[x + 1.4, b - 1], [x, b]], 0.4, C.dwood).rect(x - 0.4, b - 5, 0.9, 5, C.dwood);
    p.line([[x + 0.2, b - 4.6], [x + 6, b - 3], [x + 14, b - 8]], 0.3, '#c99a4a');
    for (const [lx, col] of [[8.4, '#cbb89a'], [10.4, '#e9dcc4'], [15, '#cbb89a'], [17, '#e9dcc4']] as const) { p.rect(x + lx, b - 4.6, 1.2, 4.6, col); p.rect(x + lx, b - 0.9, 1.2, 0.9, '#3a2a22'); }
    p.oval(x + 13, b - 7, 5.6, 3.6, '#f1e7d4').oval(x + 15.4, b - 7.8, 2.6, 2, '#8a5229').oval(x + 10.6, b - 6, 1.8, 1.4, '#8a5229');
    p.poly([[x + 8, b - 7], [x + 9.6, b - 12], [x + 12, b - 11], [x + 11, b - 6]], '#f1e7d4');
    p.oval(x + 9, b - 12.2, 2.2, 2, '#f1e7d4').oval(x + 7.2, b - 11.4, 1.3, 1.1, '#e9dcc4');
    p.poly([[x + 10, b - 13], [x + 12.4, b - 10.4], [x + 10, b - 10.8]], '#8a5229');
    p.line([[x + 9.2, b - 14], [x + 10.4, b - 15.8]], 0.6, '#5a4440').line([[x + 8.4, b - 14], [x + 8.6, b - 15.6]], 0.6, '#5a4440');
    p.rect(x + 8, b - 12.8, 0.6, 0.6, '#1a1020');
    p.line([[x + 8.6, b - 10.2], [x + 8.4, b - 8.8]], 0.4, '#e9dcc4');
    p.line([[x + 18.4, b - 8.4], [x + 19.6, b - 9.8]], 0.8, '#f1e7d4');
    for (let i = 0; i < 6; i++) p.oval(x + 9 + i * 0.7, b - 9.8 + Math.sin((i / 5) * Math.PI) * 1.8, 0.7, 0.7, i % 2 ? '#ff9a1f' : '#ffc928');
  });
}

/** A flag on a bamboo beside the stall, or the biggest on the road. */
export function paintFineFlag(c: Ctx, l: Layout, d: number, big: boolean): void {
  const x = l.stall.x + l.stall.width + 24, b = l.stall.base + 3, tall = big ? 62 : 40, w = big ? 22 : 12, h = big ? 14 : 8;
  edged(c, d, (p) => {
    p.rect(x, b - tall, 1.2, tall, '#b9822a').oval(x + 0.6, b - tall, 1.2, 1.2, C.gold);
    const y = b - tall + 1.4;
    p.rect(x + 1.2, y, w / 4, h, '#ffffff').rect(x + 1.2 + w / 4, y, (w * 3) / 4, h, '#0f7a3c');
    const cx = x + 1.2 + w * 0.6, cy = y + h / 2;
    p.oval(cx, cy, h * 0.3, h * 0.3, '#ffffff').oval(cx + h * 0.12, cy - h * 0.08, h * 0.26, h * 0.26, '#0f7a3c').rect(cx + h * 0.14, cy - h * 0.3, h * 0.14, h * 0.14, '#ffffff');
  });
}

/** The free table laid on the ground, a cloth with dates and jugs on it. */
export function paintFineTable(c: Ctx, l: Layout, d: number): void {
  const x = l.stall.x - 44, b = l.stall.base + 16;
  edged(c, d, (p) => {
    p.poly([[x, b], [x + 4, b - 6], [x + 38, b - 6], [x + 34, b]], '#f3e7cc').poly([[x + 1.4, b - 1], [x + 4.6, b - 5], [x + 36.6, b - 5], [x + 33.4, b - 1]], '#d92f4a');
    for (let i = 0; i < 5; i++) { const px = x + 7 + i * 6; p.oval(px, b - 3, 2.4, 0.9, '#c3d0d6').oval(px - 0.7, b - 3.6, 0.7, 0.5, '#6b3416').oval(px + 0.7, b - 3.6, 0.7, 0.5, '#6b3416'); }
    for (const px of [x + 10, x + 28]) p.rect(px, b - 9, 2.6, 4, '#9fd8b8').rect(px + 0.4, b - 8.6, 0.6, 3, '#e4fff0').rect(px - 0.6, b - 9.6, 3.6, 0.8, '#59a0b0');
  });
}

/** The man with the balloons, on the days of Eid. */
export function paintFineBalloons(c: Ctx, l: Layout, d: number): void {
  // beside the first right-hand waiting place, a step behind it so the waiter is in front
  const x = l.stall.x + l.stall.width + 34, b = l.stall.base + 8;
  edged(c, d, (p) => {
    p.rect(x - 2, b - 6, 1.6, 6, '#3a3048').rect(x + 1, b - 6, 1.6, 6, '#3a3048');
    p.poly([[x - 3, b - 5], [x - 2.4, b - 15], [x + 3, b - 15], [x + 3.6, b - 5]], '#2fa39a');
    p.oval(x + 0.3, b - 18, 2.4, 2.8, '#c98a5b').oval(x + 0.3, b - 20.2, 2.6, 1.3, '#2a1a22');
    p.rect(x + 3, b - 34, 0.7, 24, '#7a4a2a');
    const cols = ['#ff4f8b', '#ffd21a', '#2f6fc4', '#e2352f', '#8e5bd0', '#3fae5c', '#ff8a1c'];
    [[0, -40], [-4.6, -36], [4.6, -36.5], [-2.6, -45], [3, -44.5], [-6.4, -42], [6.6, -42]].forEach(([dx, dy], i) => {
      p.line([[x + 3.3, b - 33], [x + 3.3 + dx, b + dy + 3]], 0.2, '#5a3a2a').oval(x + 3.3 + dx, b + dy, 2.6, 3.1, cols[i]).rect(x + 2.4 + dx, b + dy - 1.8, 0.7, 1, '#ffffff');
    });
  });
}

/** Where each mandi animal stands and the line its feet are on; behind the queue, not in its places. */
export function mandiAt(l: Layout, i: 0 | 1 | 2): { x: number; y: number } {
  const base = l.stall.base;
  return [
    { x: l.stall.x + l.stall.width + 14, y: base + 2 },
    { x: l.stall.x + l.stall.width + 34, y: base + 4 },
    { x: l.stall.x - 46, y: base + 4 },
  ][i];
}

/** The mandi: animals tied to pegs across the yard, waiting to be looked over. Each is its own piece on its own line. */
export function paintFineMandi(c: Ctx, l: Layout, d: number, which: 0 | 1 | 2): void {
  const { x, y } = mandiAt(l, which), i = which;
  edged(c, d, (p) => {
    const coat = ['#f1e7d4', '#8a5229', '#4a3a40'][i], patch = ['#8a5229', '#f1e7d4', '#cbb89a'][i], size = [0.8, 1, 1.15][i];
    const at = (dx: number, dy: number): [number, number] => [x + dx * size, y + dy * size];
    p.line([at(1, -1), at(0, 0)], 0.4, '#5a3a2a').line([at(0.4, -1), at(8, -9)], 0.3, '#c99a4a');
    for (const lx of [8.4, 10.4, 15, 17]) { const [a, t] = at(lx, -4.6); p.rect(a, t, 1.2 * size, 4.6 * size, coat).rect(a, y - 0.9, 1.2 * size, 0.9, '#3a2a22'); }
    p.oval(...at(13, -7), 5.6 * size, 3.6 * size, coat).oval(...at(15.4, -7.8), 2.6 * size, 2 * size, patch);
    p.poly([at(8, -7), at(9.6, -12), at(12, -11), at(11, -6)], coat);
    p.oval(...at(9, -12.2), 2.2 * size, 2 * size, coat).oval(...at(7.2, -11.4), 1.3 * size, 1.1 * size, patch);
    p.poly([at(10, -13), at(12.4, -10.4), at(10, -10.8)], patch).line([at(9.2, -14), at(10.4, -15.8)], 0.6, '#5a4440').rect(...at(8, -12.8), 0.6, 0.6, '#1a1020');
  });
}
