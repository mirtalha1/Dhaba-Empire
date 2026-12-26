// The pieces chosen for the stall's look, each drawn over or beside what is already there.
import { C, type Ctx } from '../draw.ts';
import type { Layout } from '../../layout.ts';
import { edged, Pen, type Pt } from './pen.ts';

/** A cloth hung along the front of the table, under its painted edge. */
export function paintCloth(c: Ctx, x0: number, w: number, top: number, d: number, id: string): void {
  const y = top + 4.5, tall = 4.2, left = x0 + 0.2, wide = w - 0.4;
  edged(c, d, (p) => {
    const ground = id === 'ajrak' ? '#8c1f2b' : id === 'phulkari' ? '#9a1f4a' : id === 'chamak' ? C.red : '#a5143c';
    p.rect(left, y, wide, tall, ground);
    if (id === 'patti') {
      for (let i = 0; i < 8; i++) {
        const x = left + 1 + i * 6;
        p.rect(x, y + 0.6, 4.6, 3, [C.teal, '#f8f0dc', C.pink][i % 3]);
        p.oval(x + 2.3, y + 2.1, 1, 1, i % 3 === 1 ? C.red : C.gold).oval(x + 2.3, y + 2.1, 0.4, 0.4, C.white);
      }
    } else if (id === 'ajrak') {
      for (let i = 0; i < 12; i++) {
        const x = left + 1.8 + i * 4;
        p.poly([[x - 1.7, y + 2.1], [x, y + 0.4], [x + 1.7, y + 2.1], [x, y + 3.8]], '#1d2c5e');
        p.rect(x - 0.3, y + 1, 0.6, 2.2, '#f3ead6').rect(x - 1.1, y + 1.8, 2.2, 0.6, '#f3ead6');
        p.oval(x + 2, y + 0.8, 0.3, 0.3, '#f3ead6').oval(x + 2, y + 3.4, 0.3, 0.3, '#f3ead6');
      }
    } else if (id === 'phulkari') {
      for (let i = 0; i < 10; i++) {
        const x = left + 2.4 + i * 4.8, col = ['#ffb52e', '#ff6fa0', '#ffe06b', '#ff8a2a'][i % 4];
        p.poly([[x - 2.2, y + 2], [x, y + 0.2], [x + 2.2, y + 2], [x, y + 3.8]], col);
        p.rect(x - 0.3, y + 0.4, 0.6, 3.2, '#9a1f4a');
      }
    } else {
      p.rect(left, y, wide, 1, STEEL).rect(left, y + tall - 1, wide, 1, STEEL);
      for (let i = 0; i < 24; i++) p.rect(left + 0.4 + i * 2, y + 0.2, 1, 0.6, i % 2 ? C.red : C.gold);
      for (let i = 0; i < 9; i++) {
        const x = left + 3 + i * 5.2;
        p.oval(x, y + 2.1, 1.9, 1.2, i % 2 ? '#0f6e6b' : '#2b1a52').oval(x, y + 2.1, 0.8, 0.8, C.gold).oval(x, y + 2.1, 0.35, 0.35, '#2a4ad0');
      }
    }
    // the fringe
    for (let x = left + 0.4; x < left + wide - 0.4; x += 1.8) p.rect(x, y + tall, 0.6, 1.1, id === 'ajrak' ? '#1d2c5e' : C.gold);
  });
}
const STEEL = '#c3d0d6';

/** What is laid on the ground in front of the stall. It is flat, so people walk on it. */
export function paintFloor(c: Ctx, l: Layout, d: number, id: string): void {
  const { x: x0, width: w, base: b } = l.stall;
  const y = b + 0.5, deep = 13, out = (row: number): number => row * 0.45;
  const p = new Pen(c, d);
  const at = (x: number, row: number): Pt => [x0 - 9 + x - out(row) + (x / (w + 18)) * 2 * out(row), y + row];
  const patch = (x: number, row: number, wide: number, tall: number, col: string) => p.poly([at(x, row), at(x + wide, row), at(x + wide, row + tall), at(x, row + tall)], col);
  if (id === 'eent') {
    patch(0, 0, w + 18, deep, '#7d3f2c');
    for (let r = 0; r * 2.6 < deep - 0.5; r++) for (let x = -(r % 2) * 3; x < w + 18; x += 6) {
      const from = Math.max(0, x), to = Math.min(w + 18, x + 5.4);
      if (to > from) patch(from, r * 2.6 + 0.3, to - from, 2, ['#b8603c', '#a95434', '#c56c44'][(r * 3 + Math.floor(x / 6) + 9) % 3]);
    }
  } else {
    patch(0, 0, w + 18, deep, '#f1e2c4');
    for (let r = 0; r < 3; r++) for (let i = 0; i < 11; i++) {
      const x = i * 6, row = r * 4.3, col = (r + i) % 2 ? C.teal : '#c4142d';
      patch(x + 0.3, row + 0.3, 5.4, 3.7, col);
      p.poly([at(x + 1.2, row + 2.15), at(x + 3, row + 0.8), at(x + 4.8, row + 2.15), at(x + 3, row + 3.5)], C.gold);
    }
  }
  patch(0, deep, w + 18, 0.8, 'rgba(42,20,48,.3)');
}

/** A cover over the laced top of a charpai. */
export function paintSeatCloth(p: Pen, x: number, width: number, front: number, id: string): void {
  const back = front - 10.6, near = front - 5.4;
  const band = (from: number, to: number, col: string, inset = 0) => p.poly([[x + 1.8 - (1.8 * (from - back)) / 5.2 + inset, from], [x + width - 1.8 + (1.8 * (from - back)) / 5.2 - inset, from], [x + width - 1.8 + (1.8 * (to - back)) / 5.2 - inset, to], [x + 1.8 - (1.8 * (to - back)) / 5.2 + inset, to]], col);
  if (id === 'khes') {
    band(back, near, '#2456a8');
    for (let i = 3; i < width - 3; i += 5) p.rect(x + i, back, 1.6, 5.2, '#eef4ff');
    band(back + 1.6, back + 2.3, '#9cc0f0');
    for (let i = 2; i < width - 2; i += 2.4) p.rect(x + i, near, 0.6, 1.6, '#eef4ff');
  } else if (id === 'ralli') {
    const colours = [C.red, C.gold, '#1f7a4a', '#2456c7', '#ff7a2a', '#f8f0dc', C.pink];
    for (let row = 0; row < 2; row++) for (let i = 0; i * 4.4 < width - 3; i++) {
      const from = x + 1.6 + i * 4.4, wide = Math.min(4.4, x + width - 1.6 - from);
      p.rect(from, back + row * 2.6, wide, 2.6, colours[(i * 3 + row * 2) % 7]);
      if (wide > 3) p.rect(from + 1.4, back + row * 2.6 + 0.7, 1.4, 1.2, colours[(i * 3 + row * 2 + 3) % 7]);
    }
  } else {
    band(back, near, '#a01234');
    band(near - 1.2, near, C.gold);
    for (let i = 5; i < width - 5; i += 4) p.oval(x + i, back + 2, 0.6, 0.6, C.gold);
    // a bolster at each end
    for (const at of [x + 0.4, x + width - 5]) {
      p.oval(at + 2.3, back + 0.6, 2.6, 2.2, '#1f7a5a');
      p.rect(at + 0.2, back - 1.2, 0.9, 3.6, C.gold).rect(at + 3.5, back - 1.2, 0.9, 3.6, C.gold);
    }
  }
}

/** The front of the brick room, painted or tiled. It fills the wall from its top to the ground. */
export function paintWall(p: Pen, left: number, right: number, b: number, id: string): void {
  const top = b - 40, wide = right - left;
  if (id === 'gulabi' || id === 'basanti') {
    const [upper, lower] = id === 'gulabi' ? ['#f08cb0', '#b8386c'] : ['#f6c64a', '#d2702a'];
    p.rect(left, top, wide, 39, upper).rect(left, b - 18, wide, 17, lower).rect(left, b - 18, wide, 0.6, '#fff8ec');
    for (let x = left + 3; x < right - 2; x += 7) p.oval(x, b - 20.6, 1.3, 1.3, '#c4142d').oval(x, b - 20.6, 0.5, 0.5, '#fff8ec').rect(x + 1.6, b - 20.8, 2, 0.5, C.green);
  } else if (id === 'feroza') {
    p.rect(left, top, wide, 39, '#146a70');
    for (let row = 0; row < 13; row++) for (let x = left - (row % 2) * 2.5; x < right; x += 5) {
      const from = Math.max(left, x), to = Math.min(right, x + 4.6);
      if (to <= from) continue;
      const y = top + row * 3;
      p.rect(from, y, to - from, 2.6, (row * 5 + Math.round(x)) % 11 < 2 ? '#2fa8aa' : '#1f8f94').rect(from, y, to - from, 0.5, '#3dbab8');
    }
  } else if (id === 'multani') {
    p.rect(left, top, wide, 39, '#b9c9dc');
    for (let y = top; y < b - 4; y += 7) for (let x = left; x < right - 3; x += 7) {
      p.rect(x, y, 6.6, 6.6, '#f4f8fc').rect(x + 2.6, y + 0.8, 1.4, 5, '#1f57b8').rect(x + 0.8, y + 2.6, 5, 1.4, '#1f57b8');
      p.oval(x + 3.3, y + 3.3, 1.7, 1.7, '#1f57b8').oval(x + 3.3, y + 3.3, 0.8, 0.8, '#2fb3bd');
      for (const [a, c2] of [[0, 0], [5.6, 0], [0, 5.6], [5.6, 5.6]]) p.rect(x + a, y + c2, 1, 1, '#2fb3bd');
    }
  } else {
    p.rect(left, top, wide, 39, '#7a1836');
    for (let row = 0; row < 8; row++) for (let x = left + 2.6; x < right - 1; x += 5) {
      const y = top + 2.4 + row * 4.8, tint = ['#e9f7fb', '#bfe0ea', '#d6eef5', '#a9cfdd'][(row * 5 + Math.round(x)) % 4];
      p.poly([[x - 2, y], [x, y - 2], [x + 2, y], [x, y + 2]], tint).rect(x - 0.4, y - 1, 0.7, 0.7, '#ffffff').oval(x + 2.5, y + 2.4, 0.5, 0.5, C.gold);
    }
  }
}

/** What stands on the roof. `ridge` is the line along the top of it, or of the hall over it. */
export function paintRoofPiece(c: Ctx, l: Layout, d: number, ridge: number, id: string): void {
  const { x: x0, width: w } = l.stall;
  edged(c, d, (p) => {
    if (id === 'patang') {
      for (const [x, lift, a, b] of [[x0 - 8, 0, C.pink, C.gold], [x0 + w - 2, 3, '#2456c7', '#fff8ec']] as const) {
        const y = ridge - 11 - lift;
        p.poly([[x + 4, y], [x + 4, y + 9], [x - 0.4, y + 4.5]], a).poly([[x + 4, y], [x + 8.4, y + 4.5], [x + 4, y + 9]], b);
        p.poly([[x + 2.4, y + 10.6], [x + 4, y + 8.6], [x + 5.6, y + 10.6]], a);
        p.line([[x + 4, y + 4], [x + 4, ridge + 1]], 0.25, '#5b4636');
      }
    } else if (id === 'kabootar') {
      const x = x0 - 12, y = ridge - 8;
      p.rect(x + 1, y + 4, 0.8, 4.6, C.dwood).rect(x + 12, y + 4, 0.8, 4.6, C.dwood);
      p.rect(x, y - 1.6, 14, 6.6, '#8a5229').rect(x - 1, y - 2.8, 16, 1.4, C.red);
      for (const at of [x + 2, x + 6.2, x + 10.4]) p.rect(at, y + 0.6, 2.2, 3, '#2a1430');
      for (const [at, up, col] of [[x + 1, -5, '#c9d2dc'], [x + 8, -5, '#fff8ec'], [x + 17, 5, '#c9d2dc']] as const) {
        p.oval(at + 2, y + up + 1.2, 2.2, 1.4, col).oval(at + 3.8, y + up, 1, 1, col).rect(at + 4.6, y + up - 0.2, 0.9, 0.5, C.gold);
        p.poly([[at - 1.4, y + up + 1.8], [at + 0.6, y + up + 0.6], [at + 0.8, y + up + 2]], '#8a94a0');
      }
    } else {
      const mid = x0 + w / 2;
      for (let i = 0; i < 9; i++) {
        const tall = [4, 5.4, 6.8, 8.6, 11, 8.6, 6.8, 5.4, 4][i], x = mid - 22.5 + i * 5;
        p.rect(x, ridge - tall, 5, tall + 0.6, i % 2 ? C.teal : C.pink).rect(x, ridge - tall, 5, 0.9, C.gold);
        if (tall > 5) p.oval(x + 2.5, ridge - tall + 2.8, 1.3, 1.6, C.white).oval(x + 2.5, ridge - tall + 2.8, 0.6, 0.6, C.red);
      }
      p.rect(mid - 23, ridge - 1.4, 46, 1.6, C.gold);
      p.oval(mid, ridge - 12.6, 1.4, 1.4, C.gold);
    }
  });
}

/** Something won or earned, up on a bamboo beside the table. */
export function paintKeepsake(c: Ctx, l: Layout, d: number, id: string): void {
  const { x: x0, base: b } = l.stall;
  const x = x0 - 8, y = b - 28;
  edged(c, d, (p) => {
    p.rect(x - 0.6, y, 1.2, 28, '#c99a52').rect(x - 0.6, y + 9, 1.2, 0.5, '#8a6a3e').rect(x - 0.6, y + 19, 1.2, 0.5, '#8a6a3e');
    if (id === 'parcham') {
      p.rect(x + 0.6, y, 3, 8, '#fdfdf6').rect(x + 3.6, y, 9, 8, '#0f6b3c');
      p.oval(x + 8.2, y + 4, 2.4, 2.4, '#fdfdf6').oval(x + 9, y + 3.4, 2, 2, '#0f6b3c').rect(x + 9.4, y + 1.8, 1, 1, '#fdfdf6');
      p.oval(x, y - 0.4, 0.9, 0.9, C.gold);
    } else if (id === 'guddi') {
      p.poly([[x, y - 4], [x, y + 8], [x - 5.6, y + 2]], '#ff4f8b').poly([[x, y - 4], [x + 5.6, y + 2], [x, y + 8]], '#ffd21a');
      p.line([[x - 5.4, y + 2], [x + 5.4, y + 2]], 0.3, '#7a4a28');
      p.oval(x, y + 2, 1.6, 1.6, '#fff8ec').oval(x, y + 2, 0.8, 0.8, '#c4142d');
      p.poly([[x - 2.2, y + 10.4], [x, y + 7.6], [x + 2.2, y + 10.4]], '#ff4f8b');
    } else if (id === 'sehra') {
      p.rect(x - 5, y + 2, 10, 2.4, '#c4142d').rect(x - 5, y + 2, 10, 0.8, C.gold).oval(x, y + 1, 2, 1.4, C.gold);
      for (let i = 0; i < 6; i++) { const a = x - 4.6 + i * 1.84; for (let j = 0; j < 5 - (i % 2); j++) p.oval(a, y + 5.4 + j * 1.8, 0.8, 0.8, j % 3 === 2 ? '#c4142d' : j % 2 ? C.gold : '#fff8ec'); }
    } else if (id === 'ketli') {
      p.rect(x - 5, y + 9, 10, 1.2, C.dwood);
      p.poly([[x - 4, y + 9], [x - 4.6, y + 5], [x - 2.6, y + 2], [x + 2.6, y + 2], [x + 4.6, y + 5], [x + 4, y + 9]], '#d9962a');
      p.rect(x - 3.4, y + 4, 1.2, 4, '#ffe6a8').rect(x - 1.6, y + 0.6, 3.2, 1.6, '#a5701c').oval(x, y, 1, 0.7, '#d9962a');
      p.line([[x + 4.4, y + 5.4], [x + 6.6, y + 2.6]], 1, '#d9962a');
      p.line([[x - 4, y + 3], [x - 6, y + 1.4], [x - 4, y + 7]], 0.6, '#7a4a28');
    } else {
      for (let i = 0; i <= 14; i++) {
        const t = (i / 14) * Math.PI * 2, col = i % 3 === 0 ? C.gold : i % 3 === 1 ? '#c4142d' : '#f0c93a';
        p.oval(x + Math.sin(t) * 3.6, y + 5.4 - Math.cos(t) * 5, 1.1, 1.1, col);
      }
      p.rect(x - 0.4, y + 10.4, 0.8, 3, '#c4142d').oval(x, y + 14, 1.4, 1.2, C.gold);
    }
  });
}

/** A framed picture on two bamboo legs, past the signboard, where it hides nobody. */
export function paintPictureStand(c: Ctx, l: Layout, d: number, id: string): void {
  const { x: x0, width: w, base: b } = l.stall;
  const x = x0 + w + 38, y = b - 31;
  edged(c, d, (p) => {
    for (const leg of [x + 3, x + 12]) { p.rect(leg, y + 12, 1.1, 13, '#c99a52').rect(leg, y + 18, 1.1, 0.5, '#8a6a3e'); }
    p.rect(x, y, 16, 13, id === 'note' ? C.gold : '#7a4a28').rect(x + 0.5, y + 0.5, 15, 12, '#a8703c');
    const put = (a: number, b2: number, wide: number, tall: number, col: string) => p.rect(x + 1.4 + a, y + 1.4 + b2, wide, tall, col);
    if (id === 'calendar') {
      put(0, 0, 13.2, 10.2, '#fff8ec');
      put(0, 0, 13.2, 3, '#c4142d');
      for (let i = 0; i < 4; i++) put(2 + i * 2.6, 1, 1.4, 1, '#fff8ec');
      for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) put(0.8 + i * 2.1, 4 + row * 2, 1.2, 1, row === 1 && i === 3 ? '#c4142d' : '#5b6a74');
    } else if (id === 'pahar') {
      put(0, 0, 13.2, 10.2, '#6fb6e8');
      p.poly([[x + 1.4, y + 9], [x + 5.6, y + 2.6], [x + 9.4, y + 9]], '#7d8aa8').poly([[x + 6.4, y + 9], [x + 10.8, y + 3.8], [x + 14.6, y + 9]], '#5c6a8c');
      p.poly([[x + 4.2, y + 4.8], [x + 5.6, y + 2.6], [x + 7, y + 4.9]], '#ffffff').poly([[x + 9.6, y + 5.2], [x + 10.8, y + 3.8], [x + 12, y + 5.3]], '#ffffff');
      put(0, 7.4, 13.2, 2.8, '#5b8a3a');
      put(2, 8.6, 6, 0.7, '#8fd0f0');
    } else if (id === 'tasveer') {
      put(0, 0, 13.2, 10.2, '#f6963a');
      p.oval(x + 8, y + 4.6, 2.6, 2.6, '#ffe06b');
      put(0, 7, 13.2, 3.2, '#3a3448');
      put(2, 4.6, 5, 3.4, '#c4142d'); put(7, 5.6, 3, 2.4, '#0f6e6b'); put(2.4, 3.6, 4.2, 1, '#ffc21a');
      for (const a of [3, 7.6]) p.oval(x + 1.4 + a, y + 9.8, 1.1, 1.1, '#1a1020').oval(x + 1.4 + a, y + 9.8, 0.4, 0.4, '#c3d0d6');
    } else if (id === 'masjid') {
      put(0, 0, 13.2, 10.2, '#8fc6e8');
      put(1.6, 5.6, 10, 4.6, '#b8503a');
      for (const [a, r] of [[4, 1.7], [6.6, 2.4], [9.2, 1.7]]) p.oval(x + 1.4 + a, y + 1.4 + 5.6, r, r, '#fff8ec');
      put(1.6, 5.8, 10, 1.4, '#b8503a');
      for (const a of [0.4, 11.6]) { put(a, 2, 1.2, 8.2, '#b8503a'); put(a, 1, 1.2, 1.2, '#fff8ec'); }
      for (const a of [3, 6, 9]) put(a, 8, 1.4, 2.2, '#5c2418');
    } else {
      put(0, 0, 13.2, 10.2, '#fff8ec');
      put(1.2, 2, 10.8, 6.2, '#c43a4a'); put(1.9, 2.7, 9.4, 4.8, '#f0b0b4');
      p.oval(x + 5.6, y + 6.4, 1.5, 1.9, '#8a3a44');
      put(7.4, 3.6, 3, 0.9, '#8a3a44'); put(7.4, 5.4, 3, 0.9, '#8a3a44');
    }
    p.oval(x + 8, y - 0.6, 0.9, 0.9, C.gold);
  });
}

/** What hangs from under the roof. */
export function paintHang(c: Ctx, l: Layout, d: number, id: string): void {
  const { x: x0, width: w, base: b } = l.stall;
  edged(c, d, (p) => {
    if (id === 'ghungru') {
      for (const [x, long] of [[x0 + 50, 8], [x0 + 53, 11], [x0 + 3, 7]] as const) {
        p.line([[x, b - 40], [x, b - 40 + long]], 0.5, C.red);
        for (let y = b - 37; y <= b - 40 + long; y += 2.6) p.oval(x, y, 1.3, 1.3, C.dgold).oval(x - 0.3, y - 0.4, 0.6, 0.6, '#fff0a8');
      }
    } else {
      for (let x = x0 - 15, i = 0; x < x0 + w + 15; x += 3, i++) {
        const long = [2, 4.4, 3.2, 5.4][i % 4], col = ['#fff6c8', '#ff8fc8', '#8ef0d8', '#ffd21a'][i % 4];
        p.line([[x, b - 39.6], [x, b - 39.6 + long]], 0.2, '#6a5a5a');
        for (let y = 1.6; y <= long; y += 1.8) p.oval(x, b - 39.6 + y, 0.6, 0.6, col);
      }
    }
  });
}
