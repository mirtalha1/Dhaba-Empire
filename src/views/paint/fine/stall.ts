// The first stall: one wooden table by the road, a gas cylinder, a kettle and a few glasses.
import { C, mix, sheet, type Ctx } from '../draw.ts';
import type { Layout } from '../../layout.ts';
import { edged, Pen, type Pt } from './pen.ts';

const STEEL = '#c3d0d6', STEEL_D = '#8697a2', STEEL_L = '#f2f8fa';

export function paintFineStall(c: Ctx, l: Layout, d: number): void {
  const { x: x0, width: w, base: b } = l.stall;
  const top = b - 12;
  new Pen(c, d).oval(x0 + w / 2 + 1, b + 0.2, w / 2 + 4, 2.2, 'rgba(42,20,48,.3)');

  // the legs, with their grain, and the low rail
  edged(c, d, (p) => {
    for (const x of [x0 + 2, x0 + w - 5]) {
      p.poly([[x, top + 3], [x + 3, top + 3], [x + 2.7, b + 0.3], [x + 0.3, b + 0.3]], C.dwood);
      p.line([[x + 0.8, top + 3.6], [x + 0.9, b - 0.4]], 0.6, C.wood);
      p.line([[x + 2, top + 5], [x + 1.9, b - 2.5]], 0.25, '#3c200e');
    }
    p.rect(x0 + 5, b - 4, w - 10, 1.4, C.wood);
    p.rect(x0 + 5, b - 4, w - 10, 0.4, C.lwood);
  });

  // the gas cylinder: rounded shoulders, a handle ring, a painted band, and the pipe to the burner
  edged(c, d, (p) => {
    p.poly([[x0 + 8, top + 5], [x0 + 9.2, top + 3.6], [x0 + 15.8, top + 3.6], [x0 + 17, top + 5], [x0 + 17, b - 0.6], [x0 + 16, b], [x0 + 9, b], [x0 + 8, b - 0.6]], C.red);
    p.rect(x0 + 8.6, top + 5, 1.4, 6.4, '#f0566c');
    p.rect(x0 + 14.8, top + 4.8, 2.2, 7, C.dred);
    p.line([[x0 + 10.2, top + 3.6], [x0 + 10.2, top + 2.2], [x0 + 14.8, top + 2.2], [x0 + 14.8, top + 3.6]], 0.6, C.dred);
    p.rect(x0 + 11.8, top + 2.4, 1.4, 1.2, STEEL_D);
    p.rect(x0 + 8, top + 7.4, 9, 2.2, C.white);
    for (let i = 0; i < 4; i++) p.poly([[x0 + 9 + i * 2.2, top + 8.5], [x0 + 9.7 + i * 2.2, top + 7.7], [x0 + 10.4 + i * 2.2, top + 8.5], [x0 + 9.7 + i * 2.2, top + 9.3]], C.teal);
    p.line([[x0 + 12.5, top + 2.4], [x0 + 16.6, top + 2], [x0 + 18.4, top + 4.4], [x0 + 18.6, top - 1]], 0.6, '#241a26');
  });

  // the milk can, with its lid, handles and rivets
  edged(c, d, (p) => {
    p.poly([[x0 + 30, top + 5.4], [x0 + 31.6, top + 3.4], [x0 + 31.6, top + 2], [x0 + 36.4, top + 2], [x0 + 36.4, top + 3.4], [x0 + 38, top + 5.4], [x0 + 38, b], [x0 + 30, b]], STEEL);
    p.rect(x0 + 31.1, top + 5, 1, 6.6, STEEL_L);
    p.rect(x0 + 35.8, top + 4.6, 2.2, 7.4, STEEL_D);
    p.oval(x0 + 34, top + 2, 2.9, 0.8, STEEL_L);
    p.rect(x0 + 33.2, top + 0.6, 1.6, 1.2, STEEL_D);
    for (const y of [top + 6, b - 2]) p.rect(x0 + 30, y, 8, 0.55, STEEL_D);
    for (const x of [x0 + 32, x0 + 34.5, x0 + 37]) p.oval(x, top + 7.2, 0.3, 0.3, STEEL_L);
    p.line([[x0 + 30, top + 6.4], [x0 + 28.9, top + 7], [x0 + 28.9, top + 8.6], [x0 + 30, top + 9.2]], 0.55, STEEL_D);
  });

  // the top: two planks with grain, knots and nails, and a painted edge the way the trucks have it
  edged(c, d, (p) => {
    p.rect(x0 - 0.5, top, w + 1, 1.6, '#c98a4c');
    p.rect(x0 - 0.5, top + 1.6, w + 1, 1.4, C.lwood);
    p.rect(x0 - 0.5, top, w + 1, 0.4, '#ecba7c');
    p.rect(x0 - 0.5, top + 1.5, w + 1, 0.25, '#8a5229');
    for (const [a, len, y] of [[2, 9, 0.8], [16, 7, 0.55], [29, 11, 0.9], [6, 6, 2.3], [21, 12, 2.5], [38, 7, 2.2]] as const) p.rect(x0 + a, top + y, len, 0.22, '#96602f');
    for (const x of [x0 + 13, x0 + 34]) p.oval(x, top + 0.8, 0.9, 0.4, '#8a5229');
    for (const x of [x0 + 1, x0 + w - 1.4]) for (const y of [0.8, 2.3]) p.oval(x, top + y, 0.35, 0.35, '#4a3440');
    p.rect(x0 - 0.5, top + 3, w + 1, 1.6, C.teal);
    for (let i = 0; i < 16; i++) {
      const x = x0 + 0.6 + i * 3, mid = top + 3.8;
      p.poly([[x, mid], [x + 0.9, mid - 0.75], [x + 1.8, mid], [x + 0.9, mid + 0.75]], i % 2 ? C.gold : C.pink);
      p.oval(x + 2.4, mid, 0.25, 0.25, C.white);
    }
  });

  // the burner, its ring of blue flame, and the big kettle
  edged(c, d, (p) => {
    p.rect(x0 + 5, top - 1.4, 14, 1.4, '#3a3038');
    p.rect(x0 + 5, top - 1.4, 14, 0.35, '#6a5c6a');
    for (let i = 0; i < 6; i++) p.poly([[x0 + 7 + i * 1.8, top - 1.4], [x0 + 7.5 + i * 1.8, top - 2.6], [x0 + 8 + i * 1.8, top - 1.4]], i % 2 ? '#59c8ff' : '#2a8cf0');
    const body: Pt[] = [[x0 + 6, top - 2.4], [x0 + 6, top - 6.8], [x0 + 7.4, top - 8.8], [x0 + 9, top - 9.6], [x0 + 14, top - 9.6], [x0 + 15.6, top - 8.8], [x0 + 17, top - 6.8], [x0 + 17, top - 2.4]];
    p.poly(body, STEEL);
    p.rect(x0 + 6.8, top - 7, 1.5, 4.2, STEEL_L);
    p.rect(x0 + 14.2, top - 8.2, 2.8, 5.8, STEEL_D);
    p.line([[x0 + 6, top - 3.4], [x0 + 17, top - 3.4]], 0.4, STEEL_D);
    p.line([[x0 + 6.6, top - 7.6], [x0 + 16.4, top - 7.6]], 0.35, STEEL_D);
    p.oval(x0 + 11.5, top - 9.6, 3.6, 1.1, STEEL_L);
    p.oval(x0 + 11.5, top - 10.1, 2.8, 0.8, STEEL);
    p.rect(x0 + 10.7, top - 11.8, 1.6, 1.2, '#2a1a22');
    p.line([[x0 + 7, top - 9], [x0 + 8.4, top - 13.4], [x0 + 11.5, top - 14.4], [x0 + 14.6, top - 13.4], [x0 + 16, top - 9]], 0.7, '#3a3038');
    p.line([[x0 + 9.4, top - 13.9], [x0 + 13.6, top - 13.9]], 1.1, '#8a5229');
    p.poly([[x0 + 16.6, top - 5.4], [x0 + 19.2, top - 9], [x0 + 20.6, top - 9.4], [x0 + 20.4, top - 8.4], [x0 + 17, top - 3.6]], STEEL);
    p.line([[x0 + 17.2, top - 5.8], [x0 + 19.4, top - 8.8]], 0.4, STEEL_L);
  });

  // patti in its tin, with a leaf on the label, and sugar in a glass jar with its spoon
  edged(c, d, (p) => {
    p.rect(x0 + 21, top - 5, 4, 5, C.red);
    p.rect(x0 + 21.4, top - 4.6, 0.7, 4.2, '#f0566c');
    p.oval(x0 + 23, top - 5, 2, 0.6, C.gold);
    p.rect(x0 + 22.4, top - 6, 1.2, 0.8, C.dgold);
    p.rect(x0 + 21, top - 3.8, 4, 2.6, C.gold);
    p.poly([[x0 + 21.8, top - 2], [x0 + 22.8, top - 3.4], [x0 + 24.4, top - 3.2], [x0 + 23.4, top - 1.8]], C.green);
    p.line([[x0 + 21.9, top - 2], [x0 + 24.2, top - 3.1]], 0.25, '#14622a');
  });
  edged(c, d, (p) => {
    p.poly([[x0 + 27, top - 4.4], [x0 + 27.6, top - 5.2], [x0 + 30.4, top - 5.2], [x0 + 31, top - 4.4], [x0 + 31, top], [x0 + 27, top]], '#d9eef2');
    p.poly([[x0 + 27.4, top - 3], [x0 + 28.6, top - 3.4], [x0 + 29.6, top - 3], [x0 + 30.6, top - 3.5], [x0 + 30.6, top - 0.3], [x0 + 27.4, top - 0.3]], '#ffffff');
    p.line([[x0 + 29.2, top - 3], [x0 + 30.6, top - 7.2]], 0.45, STEEL_D);
    p.rect(x0 + 27.4, top - 6.2, 3.2, 1, C.teal);
    p.line([[x0 + 27.7, top - 4.6], [x0 + 27.7, top - 0.8]], 0.4, '#ffffff');
    for (const [x, y] of [[28.6, 2.2], [29.6, 1.2], [28.2, 0.9], [30, 2.4]]) p.rect(x0 + x, top - y, 0.3, 0.3, '#b9d4dc');
  });

  // glasses on a folded cloth, waiting to be filled. The one being filled stands beside them and is drawn by itself
  edged(c, d, (p) => {
    p.poly([[x0 + 34.4, top], [x0 + 46.8, top], [x0 + 46.4, top - 0.9], [x0 + 34.8, top - 0.9]], C.pink);
    for (let i = 0; i < 6; i++) p.rect(x0 + 35.4 + i * 2, top - 0.9, 0.5, 0.9, C.white);
  });
  for (let i = 0; i < 2; i++) edged(c, d, (p) => emptyGlass(p, x0 + 35 + i * 4, top - 5.4), 0, 0, '#5a7a86');
}

function emptyGlass(p: Pen, x: number, y: number): void {
  p.poly([[x, y], [x + 3.2, y], [x + 2.8, y + 4.5], [x + 0.4, y + 4.5]], mix('#e8f6f6', '#bfe0e4', 0.3));
  p.line([[x + 0.3, y + 0.4], [x + 2.9, y + 0.4]], 0.35, '#ffffff');
  p.line([[x + 0.8, y + 1], [x + 1, y + 3.8]], 0.4, '#ffffff');
  p.line([[x + 2.3, y + 1], [x + 2.15, y + 3.8]], 0.25, '#9fc6cc');
}

/** One glass by itself, from empty (0) to full (4). */
export function paintFineCup(d: number, level: number): HTMLCanvasElement {
  const out = sheet(5 * d, 6 * d);
  edged(out.getContext('2d')!, d, (p) => {
    emptyGlass(p, 0.9, 0.8);
    if (!level) return;
    const top = 0.8 + 4.2 - level * 0.8;
    p.poly([[1.2 + (top - 0.8) * 0.08, top], [3.8 - (top - 0.8) * 0.08, top], [3.6, 5], [1.4, 5]], C.tea);
    p.rect(1.4, top, 2.2, 0.45, '#e6bd8a');
    p.line([[1.8, 1.8], [1.9, 4.6]], 0.35, '#ffffff');
  }, 0, 0, '#5a7a86');
  return out;
}

export function paintFineUmbrella(c: Ctx, l: Layout, d: number): void {
  const { x: x0, base: b } = l.stall;
  const x = x0 + 29, y = b - 47;
  edged(c, d, (p) => {
    p.rect(x + 18, y, 0.9, b - 12 - y, '#3a2c3a');
    p.rect(x + 18, y, 0.3, b - 12 - y, '#7a6a7a');
    const rim: Pt[] = [];
    for (let i = 0; i <= 8; i++) rim.push([x - 27 + i * 6.75, y + 5]);
    const tip: Pt = [x, y - 7];
    for (let i = 0; i < 8; i++) {
      const [ax, ay] = rim[i], [bx] = rim[i + 1], col = i % 2 ? C.dred : C.red;
      p.poly([tip, [ax + (tip[0] - ax) * 0.35, ay - 6.4], [ax, ay], [(ax + bx) / 2, ay + 2], [bx, ay], [bx + (tip[0] - bx) * 0.35, ay - 6.4]], col);
      p.line([tip, [ax + (tip[0] - ax) * 0.35, ay - 6.4], [ax, ay]], 0.35, mix(col, C.ink, 0.45));
      p.oval((ax + bx) / 2, ay + 0.2, 0.8, 0.8, C.gold);
      p.oval(ax, ay + 0.8, 0.4, 0.9, C.gold);
    }
    p.line([[x - 14, y - 2.4], [x - 5, y - 5.4]], 0.6, '#f0566c');
    p.rect(x - 0.4, y - 9.5, 0.9, 2.8, '#3a2c3a');
  });
}
