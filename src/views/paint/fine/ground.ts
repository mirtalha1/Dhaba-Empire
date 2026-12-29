// Sky, far village, fields, yard and road, drawn finely. The sun is its own picture, so it can climb.
import { C, mix, type Ctx } from '../draw.ts';
import type { Layout } from '../../layout.ts';
import type { Weather } from '../../../rules/weather.ts';
import type { Crop } from '../../../rules/calendar.ts';
import type { CityId } from '../../../content/cities.ts';
import { paintFineCity } from './city.ts';
import { edged, Pen } from './pen.ts';

const SKY: Record<Weather, readonly [string, string]> = { clear: ['#5aa9e6', '#ffe3b8'], fog: ['#a9bccb', '#e8e3d8'], rain: ['#54627a', '#aab3bd'], heat: ['#79b6dc', '#fff0c2'], dust: ['#b08f66', '#e6cc98'] };
/** The sky of an evening in Ramzan. */
const NIGHT = ['#171c46', '#8a527a'] as const;

/** What stands in the fields: the ground under it, its stems, its heads and how much of each. */
const FIELD: Record<Crop, { ground: string; stems: readonly [string, string]; heads: readonly [string, string] | null; tall: number }> = {
  mustard: { ground: '#5f8c36', stems: ['#7aa63e', '#8db84a'], heads: ['#f2d13a', '#ffe980'], tall: 1 },
  wheat: { ground: '#4f8a3c', stems: ['#6fae44', '#86c454'], heads: ['#b7cf62', '#d3e384'], tall: 1.1 },
  gold: { ground: '#a98a34', stems: ['#c9a03c', '#dcb64c'], heads: ['#e8c25a', '#ffe08a'], tall: 1.1 },
  paddy: { ground: '#4d8f8a', stems: ['#6fbf4a', '#8fd45a'], heads: null, tall: 0.8 },
  stubble: { ground: '#b08a4e', stems: ['#d9b874', '#e9cf8f'], heads: null, tall: 0.4 },
};
/** The same scatter every time. */
const at = (i: number, k: number, n: number) => ((i * k + i * i * 7) % n + n) % n;

export function paintFineSky(c: Ctx, l: Layout, weather: Weather, d: number, night = false): void {
  const p = new Pen(c, d), { w, horizon: hz } = l;
  const [top, low] = night ? NIGHT : SKY[weather];
  const bands = 26, bh = hz / bands;
  for (let i = 0; i < bands; i++) {
    const col = mix(top, low, (i / (bands - 1)) ** 1.15);
    p.rect(0, i * bh, w, bh + 0.5, col);
    // the bands run into each other through a scatter of single pixels
    if (i) for (let j = 1; j < 4; j++) for (let x = ((j * 2 + i) % (j + 2)) / d; x < w; x += (j + 2) / d) p.rect(x, i * bh - j / d, 1 / d, 1 / d, col);
  }
  const cloud = (x: number, y: number, s: number, body: string, under: string) => {
    for (const [dx, dy, r] of [[0, 0, 6], [6, -2.5, 7], [13, 0, 5.5], [-6, 1, 4], [19, 1.5, 3.5]]) p.oval(x + dx * s, y + dy * s, r * s, r * s * 0.62, body);
    p.oval(x + 6 * s, y + 2.6 * s, 17 * s, 2.4 * s, under);
  };
  if (night) {
    for (let i = 0; i < (w * hz) / 260; i++) p.rect(at(i, 97, w * 2) / 2, at(i, 31, Math.max(1, hz - 30)), i % 9 ? 0.4 : 0.9, i % 9 ? 0.4 : 0.9, i % 3 ? '#e9e6ff' : '#fff4c0');
    // the new moon that everyone looks for
    const mx = w * 0.2, my = Math.max(14, hz - 64);
    p.oval(mx, my, 6, 6, '#fdf1c0').oval(mx + 2.6, my - 1.4, 5.4, 5.4, mix(top, low, (my / hz) ** 1.15));
    return;
  }
  if (weather === 'rain') for (let i = 0; i < w / 30; i++) cloud(at(i, 71, w), hz - 62 + at(i, 29, 24), 1.2, i % 2 ? '#6b7789' : '#77849a', '#5d6879');
  if (weather === 'clear') {
    for (let i = 0; i < 3; i++) cloud(at(i, 83, w) + 8, hz - 58 + i * 7, 0.7 - i * 0.12, mix('#ffffff', low, 0.2 + i * 0.15), mix('#e9d3c0', low, 0.4));
    // a tall screen has a lot of sky: higher clouds, and a skein of birds
    for (let i = 0; i < Math.floor((hz - 70) / 24); i++) cloud(at(i + 2, 67, w - 20), hz - 80 - i * 23, 0.85 - (i % 2) * 0.25, mix('#ffffff', top, 0.12), mix('#ffffff', top, 0.3));
    if (hz > 66) for (const [x, y] of [[0, 0], [7, 3], [13, -2], [20, 5], [28, 1]]) p.line([[w * 0.52 + x - 1.8, hz - 60 + y], [w * 0.52 + x, hz - 58.8 + y], [w * 0.52 + x + 1.8, hz - 60 + y]], 0.5, '#3a3a5a');
  }
}

/** `grown` is how far the town has come up to the stall: 0 open country with a farmhouse or two, 1 a village, 2 the mosque and the town behind. */
export function paintFineLand(c: Ctx, l: Layout, weather: Weather, d: number, crop: Crop = 'mustard', town: CityId = 'lalamusa', grown = 2): void {
  const p = new Pen(c, d), { w, h, horizon: hz, yard, road } = l;
  const low = SKY[weather][1], field = FIELD[crop];
  const far = (col: string, k: number) => mix(col, low, k);
  if (town !== 'lalamusa') paintFineCity(c, l, town, far, d);
  else {
    // hills
    for (let x = 0; x < w; x += 1 / d) p.rect(x, hz - 16 - Math.sin(x * 0.031 + 1) * 6 - Math.sin(x * 0.09) * 2.2, 1 / d, 24, far('#7f8fc0', 0.55));
    // the town behind the village, taller and paler for being further, where there is sky for it to stand in
    const tall = Math.max(0, Math.min(16, (hz - 40) * 0.3));
    for (let i = 0, x = -2; grown > 1 && tall > 6 && x < w; i++) {
      const bw = 10 + at(i, 19, 8), bh = 9 + at(i, 31, Math.round(tall)), col = far(['#c9a0a0', '#b9a5c0', '#d9b99a', '#a8b0c8'][i % 4], 0.62), y = hz - bh - 8;
      p.rect(x, y, bw, bh + 8, col).rect(x, y, bw, 0.8, mix(col, '#ffffff', 0.4));
      for (let ry = y + 3; ry < hz - 16; ry += 5) for (let j = 0; j * 3.6 + 3 < bw - 1; j++) p.rect(x + 1.5 + j * 3.6, ry, 1.3, 2, mix(col, '#4a3a6a', 0.22));
      if (i % 4 === 1) p.rect(x + bw / 2 - 2, y - 3.4, 4, 3.4, mix(col, '#4a3a5a', 0.3)).rect(x + bw / 2 - 0.2, y - 7, 0.4, 3.6, mix(col, '#2a1430', 0.3));
      x += bw + at(i, 23, 9) - 1;
    }
    // a village far off: flat roofs, lit windows, a water tank, a mosque
    for (let i = 0, x = -4; x < w; i++) {
      const bw = 9 + at(i, 13, 9), bh = 8 + at(i, 29, 9), col = far(['#d9a679', '#e8cfa4', '#b98a78', '#cfa0a0', '#e2b98a'][i % 5], 0.42), y = hz - bh - 3;
      if (!grown && i % 6 !== 1) { x += bw + at(i, 17, 5); continue; }
      p.rect(x, y, bw, bh + 6, col).rect(x, y, bw, 0.9, mix(col, '#ffffff', 0.35)).rect(x + bw - 1.6, y + 0.9, 1.6, bh, mix(col, '#2a1450', 0.14));
      for (let j = 0; j * 4 + 3 < bw - 1; j++) p.rect(x + 1.6 + j * 4, y + 3, 1.6, 2.4, far('#4a3a5a', 0.5));
      if (i % 5 === 2) { p.rect(x + 3, y - 4, 5, 3.4, far('#8c7a86', 0.35)).rect(x + 3.6, y - 0.8, 0.6, 1, far('#5a4a56', 0.4)).rect(x + 6.8, y - 0.8, 0.6, 1, far('#5a4a56', 0.4)); }
      x += bw + at(i, 17, 5);
    }
    const mx = l.stall.x + 8;
    // a dome is half round, drawn in to a point where its finial stands
    const dome = (cx: number, base: number, r: number) => {
      p.poly([[cx - r, base], [cx - r, base - r * 0.45], [cx - r * 0.82, base - r * 0.85], [cx - r * 0.45, base - r * 1.12], [cx, base - r * 1.4], [cx + r * 0.45, base - r * 1.12], [cx + r * 0.82, base - r * 0.85], [cx + r, base - r * 0.45], [cx + r, base]], far('#2f9e7a', 0.34));
      p.line([[cx - r * 0.6, base - r * 0.7], [cx - r * 0.2, base - r]], 0.5, far('#7fd0ae', 0.34)).rect(cx - 0.25, base - r * 1.4 - 2.2, 0.5, 2.4, far('#d98a0b', 0.3));
    };
    if (grown > 1) {
      p.rect(mx - 7, hz - 15, 14, 14, far('#f1e7d4', 0.3)).rect(mx - 7, hz - 15, 14, 1, far('#c9bba4', 0.3));
      dome(mx, hz - 15, 6);
      p.rect(mx + 10, hz - 28, 2.6, 27, far('#f1e7d4', 0.3)).rect(mx + 9.2, hz - 22, 4.2, 1.1, far('#c9bba4', 0.3));
      dome(mx + 11.3, hz - 28, 1.9);
    }
    // the tree line: rounded crowns, lit from the left
    for (let i = 0, x = 0; x < w + 8; i++) {
      const r = 5 + at(i, 11, 4), y = hz - 2 - at(i, 5, 4);
      p.oval(x, y, r, r * 0.85, far('#3f7a4a', 0.28)).oval(x - r * 0.25, y - r * 0.25, r * 0.6, r * 0.45, far('#5c9a5a', 0.28));
      for (let j = 0; j < 9; j++) p.rect(x - r * 0.7 + at(j + i, 3, Math.round(r * 1.4)), y - r * 0.65 + at(j + i, 5, r), 0.7, 0.5, far(j % 3 ? '#2f6b3c' : '#7ab468', 0.28));
      x += r * 1.35;
    }
    p.rect(0, hz + 1, w, yard - hz, far('#3f7a4a', 0.2));
    // the fields, row behind row, each plant on its stem
    p.rect(0, hz + 3, w, yard - hz - 3, field.ground);
    for (let row = 0; row * 2.2 < yard - hz - 3; row++) {
      const y = hz + 4.5 + row * 2.2;
      for (let i = 0, x = (row % 3) * 0.7; x < w; i++, x += 1.5 + at(i + row, 3, 3) * 0.3) {
        const tall = (1.6 + at(i, 7 + row, 4) * 0.35) * field.tall;
        p.line([[x, y + 1], [x + 0.3, y - tall]], 0.28, field.stems[row % 2]);
        if (!field.heads) continue;
        p.oval(x + 0.3, y - tall, 0.6, 0.45, field.heads[(i + row) % 7 ? 0 : 1]);
        if (i % 2) p.oval(x - 0.5, y - tall + 0.8, 0.4, 0.3, field.stems[1]);
      }
    }
  }
  // the yard: beaten earth, lighter towards the road; in the city it is laid in brick
  const city = town !== 'lalamusa', yh = road - yard, a = city ? '#b98472' : '#cf9355', b = city ? '#cf9c84' : '#e6b476';
  for (let y = 0; y < yh; y += 1) p.rect(0, yard + y, w, 1.2, mix(a, b, y / yh));
  p.rect(0, yard, w, 0.8, '#a8743f');
  for (let i = 0; i < (city ? 0 : w * 9); i++) p.rect(at(i, 61, w * 4) / 4, yard + 1 + at(i, 37, (yh - 2) * 4) / 4, 0.3 + (i % 3) * 0.25, 0.3, i % 2 ? '#b57c45' : '#f0c890');
  if (city) for (let row = 0, y = yard + 0.8; y < road - 1; row++, y += 3.2) {
    p.rect(0, y + 2.9, w, 0.3, '#94604f');
    for (let x = (row % 2) * 3.5 - 4; x < w; x += 7) p.rect(x, y, 0.3, 2.9, '#94604f').rect(x + 0.6, y + 0.4, 3 + (row % 3), 0.3, '#dcae96');
  }
  for (let i = 0; i < (city ? 0 : w / 5); i++) {
    const x = at(i, 97, w), y = yard + 3 + at(i, 23, yh - 6), r = 0.7 + at(i, 3, 3) * 0.35;
    p.oval(x + 0.3, y + 0.4, r, r * 0.6, '#9a6a40').oval(x, y, r, r * 0.6, '#b9a08a').oval(x - r * 0.3, y - r * 0.2, r * 0.45, r * 0.25, '#e4d3c0');
  }
  for (let i = 0; i < (city ? 0 : w / 9); i++) {
    const x = at(i, 131, w), y = yard + 2 + at(i, 41, yh - 4);
    for (const [dx, t] of [[-0.9, 1.6], [-0.3, 2.6], [0.4, 2.2], [1, 1.3]]) p.line([[x + dx * 0.4, y], [x + dx, y - t]], 0.3, dx > 0 ? '#8db84a' : '#6f9a3c');
  }
  for (let i = 0; i < (city ? 0 : w / 6); i++) p.line([[at(i, 53, w), yard + 3 + at(i, 19, yh - 5)], [at(i, 53, w) + 1.6, yard + 3 + at(i, 19, yh - 5) - 0.7 + (i % 3) * 0.6]], 0.25, '#e9cf7a');
  // the road and its painted edge
  p.rect(0, road, w, h - road, '#4b4858');
  for (let i = 0; i < (w * (h - road)) / 3; i++) p.rect(at(i, 47, w * 3) / 3, road + 2 + at(i, 7, Math.max(1, (h - road - 2) * 3)) / 3, 0.34, 0.34, i % 3 ? '#565366' : '#6a6678');
  p.rect(0, road - 1, w, 1, '#8d6a48');
  p.rect(0, road, w, 2, '#f3e7cc').rect(0, road + 1.7, w, 0.3, '#bfae8c');
  for (let i = 0; i < w; i++) p.rect(at(i, 29, w * 2) / 2, road + 0.2 + at(i, 5, 14) / 10, 0.6, 0.3, '#cdbb94');
  for (let i = 0; i < w * 2; i++) p.oval(at(i, 67, w * 4) / 4, road - 1.4 + at(i, 9, 12) / 8, 0.35, 0.28, i % 2 ? '#b9a08a' : '#7a5a40');
  for (let x = 4; x < w; x += 24) p.rect(x, road + 23, 13, 1, '#f7d774');
  const ny = road + 48;
  if (h > ny + 1) {
    p.rect(0, ny - 1, w, 1, '#34313f').rect(0, ny, w, 2, '#f3e7cc');
    for (let y = ny + 2; y < h; y++) p.rect(0, y, w, 1.2, mix(a, '#8a5a30', Math.min(1, (y - ny) / 40)));
    p.rect(0, ny + 9, w, h - ny - 9, town === 'lalamusa' ? field.ground : '#8d8494');
    for (let i = 0; town === 'lalamusa' && i < w * 2; i++) { const x = at(i, 19, w * 2) / 2; p.line([[x, ny + 10 + at(i, 3, 5) / 3], [x + 0.5, ny + 6 + at(i, 5, 7) / 2]], 0.3, field.stems[0]); }
    // across the road, a water channel between its banks, then mustard again
    if (h > ny + 16 && town === 'lalamusa') {
      p.rect(0, ny + 13, w, 7, '#8a6038').rect(0, ny + 14.4, w, 4.2, '#4f93ad').rect(0, ny + 14.4, w, 0.8, '#356a84');
      for (let i = 0; i < w / 6; i++) p.rect(at(i, 41, w), ny + 15.6 + at(i, 7, 5) / 2, 2.5 + (i % 3), 0.35, '#bfe6ee');
    }
    if (h > ny + 9 && town !== 'lalamusa') {
      for (let x = 0; x < w; x += 8) p.rect(x, ny + 9, 4, 1.6, '#f7d774').rect(x + 4, ny + 9, 4, 1.6, '#3a3544');
      for (let row = 0, y = ny + 11; y < h; row++, y += 5) {
        p.rect(0, y + 4.6, w, 0.4, '#766e80');
        for (let x = (row % 2) * 5 - 5; x < w; x += 10) p.rect(x, y, 0.4, 4.6, '#766e80').rect(x + 1, y + 0.6, 6, 0.4, '#a59caa');
      }
      for (let x = 30; x < w; x += 96) p.rect(x, ny + 15, 12, 6, '#5a5466').rect(x + 1.5, ny + 16, 1, 4, '#33303c').rect(x + 4.5, ny + 16, 1, 4, '#33303c').rect(x + 7.5, ny + 16, 1, 4, '#33303c');
    }
    for (let row = 0; town === 'lalamusa' && ny + 24 + row * 2.6 < h + 2; row++) {
      const y = ny + 24 + row * 2.6;
      for (let i = 0, x = (row % 3) * 0.8; x < w; i++, x += 1.9 + at(i + row, 3, 3) * 0.35) {
        const t = (2.2 + at(i, 7 + row, 4) * 0.45) * field.tall;
        p.line([[x, y + 1], [x + 0.3, y - t]], 0.3, field.stems[row % 2]);
        if (field.heads && (i + row * 3) % 4) p.oval(x + 0.3, y - t, 0.75, 0.55, field.heads[(i + row) % 7 ? 0 : 1]);
      }
    }
  }
  if (weather === 'rain') for (let i = 0; i < 7; i++) {
    const x = at(i, 83, w) + 3, y = yard + 8 + at(i, 17, yh - 11), r = 7 + (i % 4);
    p.oval(x, y, r, 2, '#8a8fa0').oval(x - 1, y - 0.3, r * 0.6, 1, '#9da4b6').line([[x - 3, y - 0.6], [x + 1, y - 0.6]], 0.35, '#d5dde8');
  }
}

/** Where the electricity poles stand across the picture, from its left edge. The train passes behind them. */
export const poleXs = (w: number): readonly number[] => [w * 0.2, w * 0.82];

/**
 * What stands on the road's edge in front of the fields: the electricity poles and wires, and the shisham trees.
 * It is its own layer, in front of the train, so a passing train never draws over a pole or a trunk.
 */
export function paintFineNear(c: Ctx, l: Layout, weather: Weather, d: number, town: CityId = 'lalamusa'): void {
  const p = new Pen(c, d), { w, horizon: hz, yard } = l;
  const far = (col: string, k: number) => mix(col, SKY[weather][1], k);
  // the poles follow the road, their wires sagging from one to the next
  const poles = poleXs(w), wireY = hz - Math.min(52, Math.max(30, hz * 0.4));
  for (let k = 0; k < 2; k++) {
    let last = -w * 0.2;
    for (const x of [...poles, w * 1.2]) {
      const sag: [number, number][] = [];
      for (let i = 0; i <= 12; i++) { const t = i / 12; sag.push([last + (x - last) * t, wireY + k * 4 + Math.sin(t * Math.PI) * 5]); }
      p.line(sag, 0.25, far('#3a2c4a', 0.25));
      last = x;
    }
  }
  for (const x of poles) {
    p.rect(x - 0.7, wireY - 3, 1.4, yard - wireY + 3, '#6a5248').rect(x - 0.7, wireY - 3, 0.5, yard - wireY + 3, '#8a7060');
    for (const y of [wireY - 1, wireY + 3]) { p.rect(x - 4, y, 8, 0.8, '#5a4440'); for (const dx of [-3.6, 3]) p.rect(x + dx, y - 1, 0.8, 1, '#9fd0d8'); }
  }
  // the two shisham trees; in the city there is room for one
  for (const [x, y] of town === 'lalamusa' ? [[11, yard + 2], [w - 12, yard + 3]] : [[w - 12, yard + 3]]) edged(c, d, (q) => {
    q.poly([[x - 2, y], [x - 1.4, y - 20], [x + 1.4, y - 20], [x + 2.2, y]], '#6b4a2e').line([[x - 0.9, y - 1], [x - 0.6, y - 19]], 0.7, '#8a6440');
    for (const [dx, dy, r, col] of [[0, -30, 14, '#2f6b3c'], [-10, -24, 9, '#2f6b3c'], [10, -25, 9, '#285c34'], [-3, -36, 10, '#3f8548'], [7, -34, 8, '#357640']] as const) q.oval(x + dx, y + dy, r, r * 0.76, col);
    for (let i = 0; i < 130; i++) q.oval(x - 16 + at(i, 11, 32), y - 42 + at(i, 7, 24), 0.9, 0.55, i % 3 ? '#57a058' : '#7ab468');
  });
}

// five rows of three, a bit for each pixel
const LETTERS: Record<string, readonly number[]> = {
  A: [2, 5, 7, 5, 5], E: [7, 4, 7, 4, 7], H: [5, 5, 7, 5, 5], L: [4, 4, 4, 4, 7], O: [7, 5, 5, 5, 7], R: [6, 5, 6, 5, 5],
  0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 4: [5, 5, 7, 1, 1],
};

/** The milestone, saying how far it is to Lahore. Seen from close enough it can be read. */
export function paintFineStone(c: Ctx, l: Layout, d: number): void {
  const { x: sx, y: sy } = l.stone;
  edged(c, d, (q) => {
    q.poly([[sx, sy], [sx, sy - 9], [sx + 1.6, sy - 11.6], [sx + 7.4, sy - 11.6], [sx + 9, sy - 9], [sx + 9, sy]], '#fbf4e4');
    q.poly([[sx, sy - 8.4], [sx, sy - 9], [sx + 1.6, sy - 11.6], [sx + 7.4, sy - 11.6], [sx + 9, sy - 9], [sx + 9, sy - 8.4]], C.gold);
    q.rect(sx + 8.4, sy - 8.4, 0.6, 8.4, '#d9ccb4').rect(sx, sy - 0.8, 9, 0.8, '#d9ccb4');
    /** One line of lettering, its font pixel `size` drawn pixels, centred on the stone. */
    const word = (text: string, top: number, size: number) => {
      const px = size / d, left = Math.round((sx + 4.5) * d - ((text.length * 4 - 1) * size) / 2) / d;
      [...text].forEach((ch, i) => LETTERS[ch].forEach((row, r) => {
        for (let k = 0; k < 3; k++) if (row & (4 >> k)) q.rect(left + (i * 4 + k) * px, top + r * px, px, px, C.ink);
      }));
    };
    // too small to letter from far off: two dark strokes, as it is seen from the road
    const name = Math.floor((8.4 * d) / 23);
    if (name < 1) { q.rect(sx + 2, sy - 6.4, 5, 0.9, C.ink).rect(sx + 3, sy - 4, 3, 0.9, C.ink); return; }
    const figures = Math.max(name, Math.floor((8.4 * d) / 14));
    word('LAHORE', sy - 7.6, name);
    word('140', sy - 7.6 + (7 * name) / d, figures);
  });
}

/** The width and height of the sun's picture. */
export const SUN = 32;

export function paintFineSun(c: Ctx, size: number, d: number): void {
  const p = new Pen(c, d), m = size / 2, low = '#ffe3b8';
  for (const [r, k] of [[15, 0.18], [12.5, 0.36], [10.5, 0.55]] as const) p.oval(m, m, r, r, mix(low, '#fff2b0', k));
  p.oval(m, m, 8, 8, '#ffe680').oval(m - 1, m - 1, 5.6, 5.6, '#fff4a8').oval(m - 1.6, m - 1.8, 3, 3, '#fffbe0');
}
