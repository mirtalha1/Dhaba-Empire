// Baba Karam Din's cart: two spoked wheels, a painted bed, and on it what the season has brought.
import { C, type Ctx } from '../draw.ts';
import type { Layout } from '../../layout.ts';
import { edged, Pen } from './pen.ts';

/** Where the cart stands: past the lassi pot, at the back, out of the way of those who wait. */
export const thelaAt = (l: Layout): { x: number; w: number } => ({ x: l.stall.x + l.stall.width + 57, w: 24 });

export function paintFineThela(c: Ctx, l: Layout, d: number, load: string, wet = false): void {
  const { x, w } = thelaAt(l), b = l.stall.base - 1, bed = b - 10;
  new Pen(c, d).oval(x + w / 2, b, w / 2 + 2, 1.6, 'rgba(42,20,48,.28)');
  // in the rain he ties an old umbrella over it
  if (wet) edged(c, d, (p) => {
    p.rect(x + w - 2, b - 34, 0.8, 24, '#8a5f2a');
    p.poly([[x - 2, b - 32], [x + 6, b - 37], [x + w - 4, b - 37], [x + w + 4, b - 32]], '#c4142d');
    for (let i = 0; i < 4; i++) p.poly([[x - 2 + i * 7, b - 32], [x + 1.5 + i * 7, b - 30.6], [x + 5 + i * 7, b - 32]], '#ffc21a');
  });
  edged(c, d, (p) => {
    for (const cx of [x + 5, x + w - 5]) {
      p.oval(cx, b - 3.6, 3.6, 3.6, '#2a2430');
      p.oval(cx, b - 3.6, 2.7, 2.7, '#8a5f2a');
      for (const [dx, dy] of [[2.6, 0], [0, 2.6], [1.8, 1.8], [1.8, -1.8]]) p.line([[cx - dx, b - 3.6 - dy], [cx + dx, b - 3.6 + dy]], 0.35, '#e8c04a');
      p.oval(cx, b - 3.6, 0.9, 0.9, C.gold);
    }
    p.rect(x, bed, w, 3.4, '#1f7a5a');
    p.rect(x, bed, w, 0.7, C.gold);
    p.rect(x, bed + 2.7, w, 0.7, C.gold);
    for (let i = 0; i < 5; i++) p.oval(x + 3 + i * 4.5, bed + 1.7, 0.8, 0.8, i % 2 ? '#ff5f9a' : '#ffffff');
    p.rect(x - 0.6, bed - 0.8, w + 1.2, 1, '#e0a868');
    // the handle he pushes it by
    p.line([[x + w, bed + 1], [x + w + 3.4, bed - 2.6]], 0.8, '#8a5f2a');
  });
  const top = bed - 0.8;
  edged(c, d, (p) => {
    if (load === 'cover') {
      p.poly([[x + 0.6, top], [x + 3, top - 4.4], [x + 9, top - 5.6], [x + 16, top - 4.6], [x + w - 1, top]], '#f3ead6');
      p.line([[x + 4, top - 3.4], [x + 3.2, top]], 0.4, '#cdbb9c');
      p.line([[x + 12, top - 5], [x + 12.6, top]], 0.4, '#cdbb9c');
      return;
    }
    const steam = (sx: number, sy: number): void => { for (let i = 0; i < 3; i++) p.oval(sx + (i % 2 ? 0.8 : -0.4), sy - i * 2, 0.8, 0.8, 'rgba(255,255,255,.6)'); };
    if (load === 'khizan') {
      // sweet potatoes in a karahi of hot sand
      p.poly([[x + 2, top - 3.4], [x + 15, top - 3.4], [x + 13, top], [x + 4, top]], '#2a2430');
      p.rect(x + 3, top - 4, 11, 0.8, '#d9b88a');
      for (const [i, j] of [[4.6, 4.4], [8.2, 4.8], [11.6, 4.3], [6.4, 6.2], [10, 6.3]]) { p.oval(x + i, top - j, 2, 1.1, '#a8405c'); p.rect(x + i - 1, top - j - 0.6, 1.4, 0.4, '#d06a80'); }
      for (const [i, j] of [[18, 1.2], [21, 1.2], [19.4, 3]]) p.oval(x + i, top - j, 1.9, 1.1, '#a8405c');
      steam(x + 8, top - 8.4);
    } else if (load === 'sardi') {
      // a wide thaal heaped red with halwa, nuts scattered over it
      p.poly([[x + 2, top - 2], [x + 18, top - 2], [x + 16, top], [x + 4, top]], '#c3d0d6');
      p.poly([[x + 3, top - 2], [x + 7, top - 6], [x + 10, top - 7.4], [x + 13, top - 6], [x + 17, top - 2]], '#e04a18');
      p.line([[x + 5, top - 3.6], [x + 9, top - 6.4]], 0.7, '#ff8038');
      for (const [i, j, k] of [[7, 3.4, '#77b045'], [10, 5.4, '#fff3d8'], [12.6, 3.6, '#77b045'], [9, 2.8, '#fff3d8']] as const) p.rect(x + i, top - j, 1.2, 0.6, k);
      steam(x + 10, top - 9);
    } else if (load === 'basant') {
      // a clay pot of saag with white butter on it, and rotis piled by it
      p.poly([[x + 3, top], [x + 1.6, top - 4], [x + 3, top - 7], [x + 11, top - 7], [x + 12.4, top - 4], [x + 11, top]], '#b5673c');
      p.line([[x + 3, top - 5.4], [x + 3, top - 1.6]], 0.7, '#dd8a5a');
      p.oval(x + 7, top - 7.2, 4.2, 1.2, '#3f7a2c');
      p.oval(x + 7.4, top - 8, 1.6, 0.8, '#fff8e0');
      for (let i = 0; i < 4; i++) { p.oval(x + 17.4, top - 0.8 - i * 1.3, 4, 0.9, i % 2 ? '#d9a25a' : '#f3d08c'); p.rect(x + 16 + (i % 3), top - 1.2 - i * 1.3, 1, 0.4, '#a8682c'); }
      steam(x + 7, top - 10);
    } else if (load === 'bahar') {
      // whole watermelons, and one cut open
      for (const [i, j] of [[4, 3.4], [20, 3.4]]) { p.oval(x + i, top - j, 3.6, 3.4, '#2f7a34'); for (const k of [-1.8, 0, 1.8]) p.line([[x + i + k, top - j - 2.6], [x + i + k, top - j + 2.6]], 0.5, '#8fd060'); }
      p.poly([[x + 8, top], [x + 12, top - 7], [x + 16, top]], '#e8304a');
      p.rect(x + 7.8, top - 1, 8.4, 1, '#eafae0');
      for (const [i, j] of [[10.6, 2.4], [13, 2.8], [12, 4.6]]) p.rect(x + i, top - j, 0.5, 0.8, '#2a1430');
    } else if (load === 'garmi') {
      // falsay in their leaves, a jug of sharbat and two glasses
      p.oval(x + 6, top - 1, 6, 1.4, '#5a9a38');
      for (let row = 0; row < 3; row++) for (let i = 0; i < 6 - row * 2; i++) p.oval(x + 3 + row * 1.4 + i * 1.5, top - 1.8 - row * 1.3, 0.85, 0.85, (i + row) % 3 ? '#6a1f4a' : '#b04a86');
      p.poly([[x + 13, top], [x + 13.4, top - 9], [x + 17, top - 9], [x + 17.4, top]], 'rgba(223,244,240,.85)');
      p.rect(x + 13.6, top - 7, 3.2, 6.6, '#c22a66');
      p.line([[x + 17.2, top - 7.6], [x + 18.6, top - 5.6]], 0.6, '#dff4f0');
      for (const i of [19.4, 22]) { p.rect(x + i, top - 3.6, 1.9, 3.6, '#c22a66'); p.rect(x + i, top - 4.2, 1.9, 0.6, '#ffd0e0'); }
    } else {
      // cobs turned over a tray of coals
      p.rect(x + 2, top - 2.4, 13, 2.4, '#3a3038');
      for (let i = 0; i < 6; i++) p.rect(x + 3 + i * 2, top - 2.9, 1.2, 0.8, i % 2 ? '#ff6a1c' : '#ffb52e');
      for (const i of [2.4, 6.8, 11.2]) { p.oval(x + i + 1.8, top - 4.2, 2.4, 1.1, '#ffd24a'); p.rect(x + i + 2, top - 4.6, 0.8, 0.6, '#6b3218'); p.oval(x + i + 3.8, top - 4.2, 0.7, 0.9, '#5a9a38'); }
      for (const [i, j] of [[18, 1.2], [21, 1.2], [19.5, 2.8]]) { p.oval(x + i, top - j, 2.2, 0.9, '#8fd060'); p.rect(x + i + 1, top - j - 0.3, 1, 0.6, '#ffd24a'); }
    }
  });
}
