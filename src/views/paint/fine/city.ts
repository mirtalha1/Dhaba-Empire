// What stands behind a stall in Lahore, in place of the village and its fields.
import { C, mix, type Ctx } from '../draw.ts';
import type { Layout } from '../../layout.ts';
import type { CityId } from '../../../content/cities.ts';
import { Pen, type Pt } from './pen.ts';

const at = (i: number, k: number, n: number) => ((i * k + i * i * 7) % n + n) % n;

/** `far` pales a colour towards the sky, for what is a long way off. */
export function paintFineCity(c: Ctx, l: Layout, town: CityId, far: (col: string, k: number) => string, d: number): void {
  const p = new Pen(c, d), { w, horizon: hz, yard } = l;
  const lit = town === 'lakshmi';
  // the city going back: flat roofs, water tanks and dishes
  for (let i = 0, x = -4; x < w; i++) {
    const bw = 10 + at(i, 13, 12), bh = 22 + at(i, 29, 24), col = far(['#d9a679', '#c98a7a', '#b9a5c0', '#e2b98a', '#a8b0c8'][i % 5], 0.45), y = hz - bh;
    p.rect(x, y, bw, bh + 4, col).rect(x, y, bw, 0.9, mix(col, '#ffffff', 0.35));
    for (let ry = y + 3; ry < hz - 6; ry += 6) for (let j = 0; j * 4 + 3 < bw - 1; j++) p.rect(x + 1.6 + j * 4, ry, 1.6, 2.8, lit && at(i + j, 7, 3) ? '#ffd86a' : far('#4a3a5a', 0.45));
    if (i % 3 === 0) p.rect(x + 2, y - 4, 4, 3.4, far('#3a3038', 0.4));
    if (i % 4 === 2) p.oval(x + bw - 4, y - 2, 2, 1.6, far('#e8e8f0', 0.3));
    x += bw - 1;
  }
  const minaret = (x: number, base: number, tall: number, col: string, cap: string) => {
    p.poly([[x - 2, base], [x - 1.3, base - tall], [x + 1.3, base - tall], [x + 2, base]], col);
    for (const t of [0.4, 0.72, 1]) p.rect(x - 2.4, base - tall * t, 4.8, 1.1, cap);
    p.oval(x, base - tall - 2.6, 2.2, 2.6, cap).rect(x - 0.2, base - tall - 7, 0.4, 2.4, C.gold);
  };
  const cx = l.stall.x - 34;
  if (town === 'shahdara') {
    // the long red tomb with its four towers
    const red = far('#c4694a', 0.22), pale = far('#fbf0da', 0.2), wide = w * 0.62;
    p.rect(cx - 6, hz - 20, wide, 22, red).rect(cx - 6, hz - 21.5, wide, 1.6, pale);
    for (let x = cx - 2; x < cx - 10 + wide; x += 9) p.rect(x, hz - 14, 5, 16, mix(red, '#2a1430', 0.3)).oval(x + 2.5, hz - 14, 2.5, 2.6, mix(red, '#2a1430', 0.3));
    for (const x of [cx - 6, cx + wide * 0.3, cx + wide * 0.68, cx - 6 + wide]) minaret(x, hz + 2, 48, red, pale);
  } else if (town === 'anarkali') {
    // arches and balconies along the bazaar, and a great dome behind
    const wall = far('#ecc98a', 0.16), trim = far('#fff1d0', 0.1);
    p.oval(w * 0.3, hz - 34, 13, 14, far('#e8e0d0', 0.34)).rect(w * 0.3 - 13, hz - 34, 26, 8, far('#e8e0d0', 0.34)).rect(w * 0.3 - 0.3, hz - 54, 0.6, 7, far(C.gold, 0.2));
    for (let i = 0, x = -6; x < w; i++, x += 22) {
      p.rect(x, hz - 27, 21, 31, wall).rect(x, hz - 28.6, 21, 1.8, trim);
      p.rect(x + 5, hz - 22, 11, 9, mix(wall, '#3a2030', 0.55)).oval(x + 10.5, hz - 22, 5.5, 3.4, mix(wall, '#3a2030', 0.55)).rect(x + 4, hz - 14, 13, 1.2, trim);
      for (let j = 0; j < 6; j++) p.rect(x + 4.6 + j * 2.2, hz - 13, 0.5, 3, trim);
      // a shop below, under its striped awning
      p.rect(x + 2, hz - 6, 17, 10, '#3a2030');
      for (let j = 0; j < 8; j++) p.rect(x + 1.5 + j * 2.3, hz - 8.4, 2.3, 3.2, j % 2 ? '#fff3df' : [C.pink, C.teal, C.red][i % 3]);
      for (let j = 0; j < 7; j++) p.rect(x + 3 + j * 2.3, hz - 3.6, 1.4, 4 + (j % 3), ['#ff4f8b', '#ffc21a', '#3fc0b0', '#9b6af0', '#ff8a2a'][(i + j) % 5]);
    }
  } else {
    // the picture house with its painted poster and its bulbs, and a karahi place that never closes
    const x = l.stall.x - 58;
    p.rect(x, hz - 46, 40, 50, far('#8a5ab0', 0.12)).rect(x - 1, hz - 48, 42, 2.4, far('#ffd9a0', 0.1));
    p.rect(x + 4, hz - 42, 32, 22, '#e2742a').rect(x + 4, hz - 42, 32, 7, '#ffb02e');
    // its two stars: the hero with his moustache and the heroine under her dupatta
    p.poly([[x + 7, hz - 20], [x + 9, hz - 26], [x + 19, hz - 26], [x + 21, hz - 20]], C.teal).oval(x + 14, hz - 31, 4.2, 5, '#c98a5b').oval(x + 14, hz - 35.4, 4.6, 2.2, '#2a1a18').rect(x + 9.6, hz - 35, 1.4, 4, '#2a1a18');
    p.rect(x + 11.6, hz - 32.4, 1.4, 1, '#2a1a18').rect(x + 15.2, hz - 32.4, 1.4, 1, '#2a1a18').rect(x + 11.4, hz - 29, 5.4, 1.1, '#2a1a18');
    p.poly([[x + 22, hz - 20], [x + 23.4, hz - 34], [x + 28, hz - 39], [x + 33, hz - 34], [x + 35, hz - 20]], C.pink).oval(x + 28, hz - 31, 3.4, 4.4, '#e8b184').oval(x + 28, hz - 34.6, 3.2, 1.4, '#2a1a18');
    p.rect(x + 26, hz - 32, 1.1, 0.9, '#2a1a18').rect(x + 29, hz - 32, 1.1, 0.9, '#2a1a18').rect(x + 27, hz - 29, 2.2, 0.8, C.red).oval(x + 28, hz - 33.6, 0.5, 0.5, C.gold);
    p.rect(x + 3, hz - 17, 34, 6, C.dred);
    for (let i = 0; i < 12; i++) p.oval(x + 4.5 + i * 2.8, hz - 18.4, 0.8, 0.8, '#fff3b0').oval(x + 4.5 + i * 2.8, hz - 9.8, 0.8, 0.8, '#ffd75a');
    const k = l.stall.x + 66;
    p.rect(k, hz - 30, 34, 34, far('#f0a67a', 0.14)).rect(k + 2, hz - 27, 30, 6, C.red).rect(k + 4, hz - 25, 26, 1.4, '#ffe06b').rect(k + 3, hz - 16, 28, 20, '#3a2030');
    for (const dx of [8, 17, 26]) { p.oval(k + dx, hz - 7, 4, 1.6, '#3a3038'); p.poly([[k + dx - 2, hz - 4], [k + dx, hz - 8], [k + dx + 2, hz - 4]] as Pt[], '#ff8a2a'); }
  }
  // the footpath in front, laid in squares
  p.rect(0, hz + 4, w, yard - hz - 4, '#a9a0ac');
  for (let y = hz + 4; y < yard; y += 4) for (let x = ((y / 4) % 2) * 4; x < w; x += 8) p.rect(x, y, 4, 2, '#b8b0ba');
  p.rect(0, hz + 4, w, 1, '#6a6272');
  // strings of small flags over the lane
  for (let x = 2; x < w; x += 5) p.poly([[x, hz - 58 + Math.sin(x / 26) * 4], [x + 3, hz - 58 + Math.sin((x + 3) / 26) * 4], [x + 1.5, hz - 54.6 + Math.sin((x + 1.5) / 26) * 4]], [C.pink, C.gold, C.teal, C.green][(x / 5 | 0) % 4]);
}
