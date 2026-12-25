// Sky, fields, yard and road of a clear morning outside a small town.
import { R, mix, oval, type Ctx } from './draw.ts';
import type { Layout } from '../layout.ts';

function tree(c: Ctx, x: number, y: number): void {
  R(c, x - 2, y - 18, 4, 18, '#6b4a2e');
  R(c, x - 2, y - 18, 1, 18, '#8a6440');
  oval(c, x, y - 30, 17, 13, '#2f6b3c');
  oval(c, x - 9, y - 24, 10, 8, '#2f6b3c');
  oval(c, x + 9, y - 25, 10, 8, '#285c34');
  oval(c, x - 3, y - 35, 10, 7, '#3f8548');
  for (let i = 0; i < 22; i++) R(c, x - 14 + ((i * 11) % 29), y - 41 + ((i * 7) % 22), 2, 1, '#57a058');
}

export function paintGround(c: Ctx, l: Layout): void {
  const { w, h, horizon: hz, yard, road } = l;
  const top = '#5aa9e6', low = '#ffe3b8';
  const bands = 14, bh = hz / bands;
  for (let i = 0; i < bands; i++) {
    const y = Math.round(i * bh), col = mix(top, low, (i / (bands - 1)) ** 1.15);
    R(c, 0, y, w, Math.round((i + 1) * bh) - y + 1, col);
    if (i) for (let j = 1; j < 4; j++) for (let x = (j * 2 + i) % (j + 1); x < w; x += j + 1) R(c, x, y - j, 1, 1, col);
  }
  const sx = w * 0.14, sy = hz * 0.55;
  oval(c, sx, sy, 15, 15, mix(low, '#fff2b0', 0.22));
  oval(c, sx, sy, 11, 11, mix(low, '#fff2b0', 0.5));
  oval(c, sx, sy, 8, 8, '#ffe680');
  oval(c, sx - 1, sy - 1, 5, 5, '#fffbe0');
  // far hills, then nearer ones, then the tree line
  for (let x = 0; x < w; x++) { const k = 13 + Math.sin(x * 0.031 + 1) * 6 + Math.sin(x * 0.09) * 2.5; R(c, x, hz - k, 1, k, mix('#7f8fc0', low, 0.55)); }
  for (let x = 0; x < w; x++) { const k = 7 + Math.sin(x * 0.055 + 2) * 3 + Math.sin(x * 0.17) * 1.4; R(c, x, hz - k, 1, k, mix('#6b86a8', low, 0.4)); }
  for (let x = 0; x < w; x++) { const k = 9 + Math.abs(Math.sin(x * 0.21) * 3) + ((x * 7) % 3); R(c, x, hz - k + 1, 1, k + 14, mix('#3f7a4a', low, 0.28)); R(c, x, hz - k + 1, 1, 1, mix('#5c9a5a', low, 0.28)); }
  // mustard fields up to the yard
  R(c, 0, hz + 2, w, yard - hz - 2, '#6f9a3c');
  for (let i = 0; i < w * 2; i++) R(c, (i * 37 + i * i) % w, hz + 3 + ((i * 13) % Math.max(1, yard - hz - 4)), 2, 1, i % 3 ? '#f2d13a' : '#8db84a');
  // the yard
  const yh = road - yard, a = '#cf9355', b = '#e6b476';
  for (let y = 0; y < yh; y++) R(c, 0, yard + y, w, 1, mix(a, b, (Math.floor(y / 5) * 5) / yh));
  for (let i = 0; i < 150; i++) R(c, (i * 61 + i * i) % w, yard + 2 + ((i * 37) % (yh - 3)), 1 + (i % 3), 1, i % 2 ? mix(a, '#6b4020', 0.3) : mix(b, '#fff2d0', 0.35));
  for (let i = 0; i < 9; i++) { const x = (i * 97 + 20) % w, y = yard + 5 + ((i * 23) % (yh - 7)); R(c, x, y, 3, 2, '#a48a78'); R(c, x, y, 2, 1, '#d2bda8'); }
  // the road: a lane each way
  R(c, 0, road, w, h - road, '#4b4858');
  for (let i = 0; i < 80; i++) R(c, (i * 47 + i * i) % w, road + 3 + ((i * 7) % Math.max(1, h - road - 3)), 1 + (i % 2), 1, i % 2 ? '#565366' : '#403d4c');
  R(c, 0, road - 1, w, 1, '#8d6a48');
  R(c, 0, road, w, 2, '#f3e7cc');
  for (let x = 4; x < w; x += 24) R(c, x, road + 23, 13, 1, '#f7d774');
  const ny = road + 48;
  if (h > ny + 1) {
    R(c, 0, ny - 1, w, 1, '#34313f');
    R(c, 0, ny, w, 2, '#f3e7cc');
    for (let y = ny + 2; y < h; y++) R(c, 0, y, w, 1, mix(a, '#8a5a30', Math.min(1, (y - ny) / 40)));
    for (let x = 0; x < w; x++) { const e = Math.round(Math.sin(x * 0.07) * 2 + Math.sin(x * 0.23)); R(c, x, ny + 9 + e, 1, h - ny - 9, '#5c9440'); R(c, x, ny + 8 + e - ((x * 7) % 3), 1, 3, '#76ac4a'); }
    for (let i = 0; i < (w * (h - ny)) / 60; i++) R(c, (i * 53 + i * i * 3) % w, ny + 14 + ((i * 29) % Math.max(1, h - ny - 14)), 2, 2, i % 6 ? '#8db84a' : '#f2d13a');
  }
  tree(c, 11, yard + 2);
  tree(c, w - 12, yard + 3);
  // milestone on the verge
  const mx = w - 16, my = road - 1;
  R(c, mx, my - 10, 9, 10, '#fbf4e4'); R(c, mx + 1, my - 12, 7, 2, '#ffc21a'); R(c, mx, my - 10, 9, 2, '#ffc21a'); R(c, mx + 2, my - 6, 5, 1, '#2a1430'); R(c, mx + 3, my - 4, 3, 1, '#2a1430');
}
