// The first stall: one wooden table by the road, a gas cylinder, a kettle and a few glasses.
import { C, mix, sheet, type Ctx } from '../draw.ts';
import type { Layout } from '../../layout.ts';
import { edged, Pen, type Pt } from './pen.ts';
import { paintCloth, paintSeatCloth } from './decor.ts';

const STEEL = '#c3d0d6', STEEL_D = '#8697a2', STEEL_L = '#f2f8fa';

export function paintFineStall(c: Ctx, l: Layout, d: number, things: readonly string[] = [], cloth?: string, wet = false): void {
  const has = (id: string): boolean => things.includes(id), painted = has('paint');
  // sixths left in the jar or on the strips; a picture in the shop shows them full
  const left = (id: string): number => Number(things.find((t) => t.startsWith(`${id}-left:`))?.split(':')[1] ?? 6);
  // the steel kettle, or the brass one
  const [KET, KET_D, KET_L] = has('kettle') ? ['#dca63e', '#a5701c', '#ffe6a8'] : [STEEL, STEEL_D, STEEL_L];
  const { x: x0, width: w, base: b } = l.stall;
  const top = b - 12;
  new Pen(c, d).oval(x0 + w / 2 + 1, b + 0.2, w / 2 + 4, 2.2, 'rgba(42,20,48,.3)');

  // the legs, with their grain, and the low rail
  edged(c, d, (p) => {
    for (const x of [x0 + 2, x0 + w - 5]) {
      p.poly([[x, top + 3], [x + 3, top + 3], [x + 2.7, b + 0.3], [x + 0.3, b + 0.3]], painted ? C.teal : C.dwood);
      p.line([[x + 0.8, top + 3.6], [x + 0.9, b - 0.4]], 0.6, painted ? '#4fc4bb' : C.wood);
      p.line([[x + 2, top + 5], [x + 1.9, b - 2.5]], 0.25, painted ? '#12595c' : '#3c200e');
      if (painted) for (const y of [top + 6, b - 2.4]) { p.rect(x + 0.1, y - 0.8, 2.8, 1.6, C.red); p.oval(x + 1.5, y, 0.6, 0.6, C.gold); }
    }
    p.rect(x0 + 5, b - 4, w - 10, 1.4, painted ? C.red : C.wood);
    p.rect(x0 + 5, b - 4, w - 10, 0.4, painted ? '#f0566c' : C.lwood);
    if (painted) for (let x = x0 + 7; x < x0 + w - 6; x += 4) p.oval(x, b - 3.2, 0.5, 0.45, C.gold);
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

  if (cloth) paintCloth(c, x0, w, top, d, cloth);

  // the burner, its ring of blue flame, and the big kettle. The left end of the table is kept for the wash tub
  edged(c, d, (p) => {
    const better = has('burner');
    p.rect(x0 + KETTLE + 5, top - 1.4, 14, 1.4, better ? '#b9822a' : '#3a3038');
    p.rect(x0 + KETTLE + 5, top - 1.4, 14, 0.35, better ? '#ffe6a8' : '#6a5c6a');
    if (better) for (const x of [6, 9.5, 13, 16.5]) p.oval(x0 + KETTLE + x, top - 0.6, 0.45, 0.45, '#3a3038');
    for (let i = 0; i < (better ? 8 : 6); i++) { const x = x0 + KETTLE + 7 + i * (better ? 1.3 : 1.8); p.poly([[x, top - 1.4], [x + 0.5, top - (better ? 3.2 : 2.6)], [x + 1, top - 1.4]], i % 2 ? '#59c8ff' : '#2a8cf0'); }
    const body: Pt[] = [[x0 + KETTLE + 6, top - 2.4], [x0 + KETTLE + 6, top - 6.8], [x0 + KETTLE + 7.4, top - 8.8], [x0 + KETTLE + 9, top - 9.6], [x0 + KETTLE + 14, top - 9.6], [x0 + KETTLE + 15.6, top - 8.8], [x0 + KETTLE + 17, top - 6.8], [x0 + KETTLE + 17, top - 2.4]];
    p.poly(body, KET);
    p.rect(x0 + KETTLE + 6.8, top - 7, 1.5, 4.2, KET_L);
    p.rect(x0 + KETTLE + 14.2, top - 8.2, 2.8, 5.8, KET_D);
    p.line([[x0 + KETTLE + 6, top - 3.4], [x0 + KETTLE + 17, top - 3.4]], 0.4, KET_D);
    p.line([[x0 + KETTLE + 6.6, top - 7.6], [x0 + KETTLE + 16.4, top - 7.6]], 0.35, KET_D);
    p.oval(x0 + KETTLE + 11.5, top - 9.6, 3.6, 1.1, KET_L);
    p.oval(x0 + KETTLE + 11.5, top - 10.1, 2.8, 0.8, KET);
    p.rect(x0 + KETTLE + 10.7, top - 11.8, 1.6, 1.2, '#2a1a22');
    p.line([[x0 + KETTLE + 7, top - 9], [x0 + KETTLE + 8.4, top - 13.4], [x0 + KETTLE + 11.5, top - 14.4], [x0 + KETTLE + 14.6, top - 13.4], [x0 + KETTLE + 16, top - 9]], 0.7, '#3a3038');
    p.line([[x0 + KETTLE + 9.4, top - 13.9], [x0 + KETTLE + 13.6, top - 13.9]], 1.1, '#8a5229');
    p.poly([[x0 + KETTLE + 16.6, top - 5.4], [x0 + KETTLE + 19.2, top - 9], [x0 + KETTLE + 20.6, top - 9.4], [x0 + KETTLE + 20.4, top - 8.4], [x0 + KETTLE + 17, top - 3.6]], KET);
    p.line([[x0 + KETTLE + 17.2, top - 5.8], [x0 + KETTLE + 19.4, top - 8.8]], 0.4, KET_L);
  });

  // patti in its tin, with a leaf on the label, and sugar in a glass jar with its spoon
  edged(c, d, (p) => {
    p.rect(x0 + TIN + 21, top - 5, 4, 5, C.red);
    p.rect(x0 + TIN + 21.4, top - 4.6, 0.7, 4.2, '#f0566c');
    p.oval(x0 + TIN + 23, top - 5, 2, 0.6, C.gold);
    p.rect(x0 + TIN + 22.4, top - 6, 1.2, 0.8, C.dgold);
    p.rect(x0 + TIN + 21, top - 3.8, 4, 2.6, C.gold);
    p.poly([[x0 + TIN + 21.8, top - 2], [x0 + TIN + 22.8, top - 3.4], [x0 + TIN + 24.4, top - 3.2], [x0 + TIN + 23.4, top - 1.8]], C.green);
    p.line([[x0 + TIN + 21.9, top - 2], [x0 + TIN + 24.2, top - 3.1]], 0.25, '#14622a');
  });
  edged(c, d, (p) => {
    p.poly([[x0 + JAR + 27, top - 4.4], [x0 + JAR + 27.6, top - 5.2], [x0 + JAR + 30.4, top - 5.2], [x0 + JAR + 31, top - 4.4], [x0 + JAR + 31, top], [x0 + JAR + 27, top]], '#d9eef2');
    p.poly([[x0 + JAR + 27.4, top - 3], [x0 + JAR + 28.6, top - 3.4], [x0 + JAR + 29.6, top - 3], [x0 + JAR + 30.6, top - 3.5], [x0 + JAR + 30.6, top - 0.3], [x0 + JAR + 27.4, top - 0.3]], '#ffffff');
    p.line([[x0 + JAR + 29.2, top - 3], [x0 + JAR + 30.6, top - 7.2]], 0.45, STEEL_D);
    p.rect(x0 + JAR + 27.4, top - 6.2, 3.2, 1, C.teal);
    p.line([[x0 + JAR + 27.7, top - 4.6], [x0 + JAR + 27.7, top - 0.8]], 0.4, '#ffffff');
    for (const [x, y] of [[28.6, 2.2], [29.6, 1.2], [28.2, 0.9], [30, 2.4]]) p.rect(x0 + JAR + x, top - y, 0.3, 0.3, '#b9d4dc');
  });

  // a folded cloth for the clean glasses. The glasses themselves are counted, so they are drawn one by one
  edged(c, d, (p) => {
    p.poly([[x0 + 35, top], [x0 + 43.4, top], [x0 + 43, top - 0.9], [x0 + 35.4, top - 0.9]], C.pink);
    for (let i = 0; i < 4; i++) p.rect(x0 + 36 + i * 2, top - 0.9, 0.5, 0.9, C.white);
  });

  paintThings(c, x0, w, b, d, things, has, wet, left);
}

/** Where each pot spice jar sits on the front of the table, and how wide its picture is. */
const POT_JARS: readonly (readonly [string, number])[] = [
  ['elaichi', 3.8], ['adrak', 4.8], ['gur', 3.4], ['pudina', 5], ['malai', 6.2], ['dalcheeni', 4.8], ['zafran', 3],
];
export function potJarSpots(x0: number, width: number, top: number, things: readonly string[]): { id: string; x: number; y: number; w: number }[] {
  const owned = POT_JARS.filter(([id]) => things.includes(id));
  const gap = 0.5, total = owned.reduce((a, [, w]) => a + w, 0) + Math.max(0, owned.length - 1) * gap;
  let x = x0 + 10.4 + Math.max(0, (width - 11.2 - total) / 2);
  return owned.map(([id, w]) => {
    const spot = { id, x, y: top + 2.6, w };
    x += w + gap;
    return spot;
  });
}

// each letter as three across and five down
const LETTERS: Record<string, string> = { C: '111100100100111', H: '101101111101101', A: '111101111101101', I: '111010010010111' };

/**
 * The small things as they are bought. Those on the ground stand beside the table and behind its line, where nobody
 * walks: customers are always in front of it. When it rains, what the wet would spoil and no roof covers goes under a
 * plastic sheet, and the clay lamps are taken in.
 */
function paintThings(c: Ctx, x0: number, w: number, b: number, d: number, things: readonly string[], has: (id: string) => boolean, wet: boolean, left: (id: string) => number): void {
  const top = b - 12, roofed = has('chhappar') || has('tin') || has('pakka'), dry = roofed || has('tarpal');
  const shade = (x: number, rx: number) => new Pen(c, d).oval(x, b - 0.6, rx, 1.3, 'rgba(42,20,48,.28)');

  // wet jute wrapped round the milk can
  if (has('sacking')) edged(c, d, (p) => {
    p.poly([[x0 + 29.4, top + 6], [x0 + 32, top + 6.7], [x0 + 35, top + 5.9], [x0 + 38.6, top + 6.5], [x0 + 38.4, b], [x0 + 29.6, b]], '#a98554');
    for (let y = top + 7.6; y < b - 0.4; y += 1.3) for (let x = x0 + 30; x < x0 + 38; x += 1.6) p.rect(x + (Math.round(y) % 2) * 0.7, y, 0.7, 0.4, '#8a6a3e');
    p.line([[x0 + 29.6, top + 8.4], [x0 + 38.4, top + 8.9]], 0.45, '#6b4a26');
    p.rect(x0 + 30.2, top + 7.2, 1.2, 4, '#c3a271');
    for (const [x, y] of [[31.4, 10.4], [36.6, 9.8], [34, 11.1]]) p.oval(x0 + x, top + y, 0.35, 0.55, '#8fd4ee');
  });

  // genda strung along the front, leaving room for the slate
  if (has('garland')) edged(c, d, (p) => {
    for (const [from, to] of [[0, 9], [9, 18], [30, 39], [39, 48]]) {
      for (let i = 0; i <= 8; i++) {
        const t = i / 8, x = x0 + from + (to - from) * t, y = top + 3.9 + Math.sin(t * Math.PI) * 3;
        p.oval(x, y, 0.85, 0.85, i % 2 ? '#ff9a1f' : '#ffc928');
        p.rect(x - 0.3, y - 0.3, 0.5, 0.5, i % 2 ? '#ffc35a' : '#fff0a0');
      }
    }
    for (const x of [0, 9, 18, 30, 39, 48]) { p.oval(x0 + x, top + 3.9, 0.9, 0.9, C.green); p.line([[x0 + x, top + 4.4], [x0 + x, top + 6.6]], 0.6, '#ff9a1f'); }
  });

  // the water pot on its stand, with the steel tumbler over its mouth
  if (has('matka')) {
    shade(x0 - 7.5, 5);
    edged(c, d, (p) => {
      p.line([[x0 - 11, b - 0.2], [x0 - 9.4, b - 7]], 0.9, C.dwood);
      p.line([[x0 - 4, b - 0.2], [x0 - 5.6, b - 7]], 0.9, C.dwood);
      p.rect(x0 - 11, b - 7.4, 7, 1, C.wood);
      p.poly([[x0 - 9.4, b - 7.4], [x0 - 11.6, b - 9.6], [x0 - 11.8, b - 12], [x0 - 10, b - 14], [x0 - 9, b - 14.6], [x0 - 9, b - 15.6], [x0 - 6, b - 15.6], [x0 - 6, b - 14.6], [x0 - 5, b - 14], [x0 - 3.2, b - 12], [x0 - 3.4, b - 9.6], [x0 - 5.6, b - 7.4]], '#c2653a');
      p.line([[x0 - 10.4, b - 12.4], [x0 - 10.2, b - 9.8]], 0.7, '#e2895a');
      p.line([[x0 - 11.4, b - 11], [x0 - 3.6, b - 11]], 0.4, '#8f4424');
      for (let i = 0; i < 4; i++) p.oval(x0 - 9.9 + i * 1.6, b - 9.9, 0.3, 0.3, '#f4e6d0');
      p.rect(x0 - 9.6, b - 16.4, 4.2, 0.9, '#a5522e');
    });
  }

  // a rose in a pot painted the truck way
  if (has('gulab')) {
    shade(x0 - 17, 4);
    edged(c, d, (p) => {
      p.poly([[x0 - 20, b - 5.6], [x0 - 14, b - 5.6], [x0 - 14.8, b], [x0 - 19.2, b]], C.teal);
      p.rect(x0 - 20.4, b - 6.4, 6.8, 1.2, C.red);
      for (let i = 0; i < 3; i++) p.oval(x0 - 18.8 + i * 1.8, b - 3, 0.6, 0.6, C.gold);
      for (const [x, y, r] of [[-18.6, 8.4, 2], [-15.6, 8.8, 1.9], [-17, 10.6, 2.2], [-19, 11.4, 1.3], [-15, 11.8, 1.4]]) p.oval(x0 + x, b - y, r, r, C.green);
      for (const [x, y] of [[-19, 10.4], [-15.4, 9.6], [-16.8, 13]]) { p.oval(x0 + x, b - y, 1.25, 1.25, C.red); p.oval(x0 + x - 0.2, b - y - 0.2, 0.5, 0.5, '#ff9db0'); }
    });
  }

  // strips of nimko, paapar and biscuits, hung where they can be seen from the road
  if (has('packets') && !(wet && !dry)) {
    edged(c, d, (p) => {
      // with no roof to tie them to, a bamboo with a crosspiece holds them
      if (!roofed) p.rect(x0 - 12.6, b - 37, 1, 37, '#c9a15a');
      p.rect(x0 - 12.4, b - 37.4, 12.6, 0.8, roofed ? C.dwood : '#c9a15a');
      const kinds = [[C.red, C.gold], ['#2f7d4f', C.gold], ['#e8a020', C.red]];
      const packets = left('packet') * 2;
      for (let s = 0; s < 3; s++) {
        const x = x0 - 10.8 + s * 4;
        p.rect(x + 1.4, b - 36.8, 0.3, 14, '#d9d9d9');
        // sold from the bottom up
        for (let i = 0; i < 4 && i * 3 + s < packets; i++) {
          const y = b - 35.6 + i * 3.5 + (s % 2) * 0.8, [bag, mark] = kinds[(s + i) % 3];
          p.rect(x, y, 3.2, 2.9, bag);
          p.rect(x, y, 3.2, 0.6, '#f1e9da');
          p.rect(x + 0.8, y + 1.2, 1.6, 1, mark);
        }
      }
    });
  }

  // cake rusk in a big glass jar on a stool
  if (has('rusks')) {
    shade(x0 + w + 5, 4.6);
    edged(c, d, (p) => {
      for (const x of [w + 2, w + 7.2]) p.rect(x0 + x, b - 6, 0.9, 6, C.dwood);
      p.rect(x0 + w + 1.4, b - 7, 7.4, 1.2, C.wood);
      p.poly([[x0 + w + 2, b - 7], [x0 + w + 2, b - 13], [x0 + w + 3, b - 14], [x0 + w + 7, b - 14], [x0 + w + 8, b - 13], [x0 + w + 8, b - 7]], '#d9eef2');
      const rusks = left('rusk');
      for (let row = 0; row < 3; row++) for (let i = 0; i < 2 && row * 2 + i < rusks; i++) { const x = x0 + w + 2.5 + i * 2.7 + (row % 2) * 0.3, y = b - 8.9 - row * 1.7; p.rect(x, y, 2.3, 1.3, '#d99a3f'); p.rect(x, y, 2.3, 0.4, '#f6cf7e'); }
      p.rect(x0 + w + 2.6, b - 15.2, 4.8, 1.3, C.red);
      p.line([[x0 + w + 2.6, b - 12.4], [x0 + w + 2.6, b - 8]], 0.3, '#ffffff');
    });
  }

  // the radio on an upturned crate
  if (has('radio') && wet && !dry) paintFineCover(c, x0 + w + 9.6, b, 10, 12, d);
  else if (has('radio')) {
    shade(x0 + w + 14, 5);
    edged(c, d, (p) => {
      p.rect(x0 + w + 10, b - 5, 9, 5, C.wood);
      for (const y of [b - 3.6, b - 1.8]) p.rect(x0 + w + 10, y, 9, 0.5, C.dwood);
      p.line([[x0 + w + 16.6, b - 11], [x0 + w + 19.6, b - 17]], 0.3, '#5d6b74');
      p.rect(x0 + w + 10.4, b - 11.2, 8.2, 6.2, '#7a3b1e');
      p.rect(x0 + w + 11, b - 10.5, 4, 4.8, '#d9c9a0');
      for (let y = b - 9.9; y < b - 6; y += 1) p.rect(x0 + w + 11.3, y, 3.4, 0.4, '#7a3b1e');
      p.rect(x0 + w + 15.6, b - 10.4, 2.4, 1.6, '#f2f8fa');
      p.line([[x0 + w + 16.6, b - 10.2], [x0 + w + 16.6, b - 9]], 0.3, C.red);
      p.oval(x0 + w + 16.1, b - 7, 0.7, 0.7, C.gold);
      p.oval(x0 + w + 17.8, b - 7, 0.5, 0.5, C.gold);
    });
  }

  // the pot's jars sit along the front of the table with the other ingredients
  const potJars = potJarSpots(x0, w, top, things);
  if (potJars.length) {
    const first = potJars[0], last = potJars[potJars.length - 1], wide = last.x + last.w - first.x;
    if (wet && !dry) paintFineCover(c, first.x - 1, first.y, wide + 2, 8, d);
    else edged(c, d, (p) => {
      for (const j of potJars) {
        const ex = j.x, by = j.y;
        if (j.id === 'elaichi') {
          p.poly([[ex, by], [ex, by - 3.8], [ex + 1, by - 4.8], [ex + 2.8, by - 4.8], [ex + 3.8, by - 3.8], [ex + 3.8, by]], '#d9eef2');
          for (const [dx, dy] of [[0.6, 0.8], [1.9, 1.1], [1.2, 2.2], [2.6, 2], [0.9, 3.4], [2.2, 3.3]]) p.oval(ex + dx, by - dy, 0.6, 0.45, '#7fae4a');
          p.rect(ex + 0.6, by - 6, 2.6, 1.3, C.green);
        }
        if (j.id === 'adrak') {
          p.poly([[ex, by - 2.8], [ex + 4.8, by - 2.8], [ex + 4.2, by], [ex + 0.6, by]], '#a9743a');
          p.line([[ex + 0.2, by - 1.6], [ex + 4.6, by - 1.6]], 0.35, '#7a4f22');
          for (const [dx, dy, r] of [[1.2, 3.4, 1], [2.8, 4, 1.2], [4, 3.2, 0.8], [2.1, 4.8, 0.6]]) p.oval(ex + dx, by - dy, r, r * 0.8, '#d8b377');
          p.oval(ex + 3.2, by - 4.4, 0.4, 0.4, '#f3dcae');
        }
        if (j.id === 'gur') {
          p.poly([[ex, by], [ex + 0.4, by - 2.8], [ex + 1.6, by - 3.6], [ex + 3, by - 2.8], [ex + 3.4, by]], '#8a4b16');
          p.line([[ex + 1, by - 2.4], [ex + 2, by - 3]], 0.5, '#c57c32');
        }
        if (j.id === 'pudina') {
          for (const [dx, dy] of [[1.1, 4.8], [2.7, 5.8], [3.9, 4.6], [1.9, 6.6], [3.3, 6.8], [2.3, 4.2]]) p.oval(ex + dx, by - dy, 1.1, 0.8, dy > 5.8 ? '#5ac46a' : '#2f9a48');
          p.poly([[ex + 0.9, by - 3.4], [ex + 4.1, by - 3.4], [ex + 3.5, by], [ex + 1.5, by]], '#d9eef2');
        }
        if (j.id === 'malai') {
          p.poly([[ex + 0.2, by - 2.2], [ex + 6, by - 2.2], [ex + 5, by], [ex + 1.2, by]], '#cf6b3c');
          p.rect(ex, by - 2.7, 6.2, 0.8, '#e58a5c');
          p.oval(ex + 3.1, by - 3, 2.6, 0.9, '#fffdf4');
          p.oval(ex + 2.4, by - 3.6, 1.1, 0.6, '#fff8e6');
        }
        if (j.id === 'dalcheeni') {
          for (const [ox, tall] of [[9.6, 6.4], [10.7, 7.4], [11.8, 6], [12.6, 6.8]]) p.rect(ex + ox - 9, by - tall, 0.8, tall, ox % 2 > 1 ? '#7f3f1e' : '#a0522d');
          p.poly([[ex, by - 3.4], [ex + 4.8, by - 3.4], [ex + 4.3, by], [ex + 0.5, by]], 'rgba(217,238,242,.6)');
          p.line([[ex, by - 3.4], [ex + 4.8, by - 3.4]], 0.35, '#ffffff');
        }
        if (j.id === 'zafran') {
          p.rect(ex, by - 3, 3, 3, C.red);
          p.rect(ex, by - 3, 3, 0.7, C.gold);
          p.oval(ex + 1.5, by - 1.5, 0.6, 0.6, '#e8601c');
        }
      }
    });
  }

  // the big lassi pot with the churning stick standing in it, and a tall steel glass
  if (has('lassi') && wet) paintFineCover(c, x0 + w + 43.4, b, 12, 14, d);
  else if (has('lassi')) {
    const x = x0 + w + 47;
    shade(x + 4, 5);
    edged(c, d, (p) => {
      p.line([[x + 4.6, b - 9], [x + 6.6, b - 19]], 0.8, C.wood);
      p.line([[x + 5.4, b - 19.4], [x + 7.8, b - 18.8]], 0.9, C.dwood);
      p.poly([[x + 2, b], [x, b - 2.6], [x - 0.2, b - 6], [x + 1.8, b - 8.8], [x + 2.2, b - 10.4], [x + 6, b - 10.4], [x + 6.4, b - 8.8], [x + 8.4, b - 6], [x + 8.2, b - 2.6], [x + 6.2, b]], '#b5673c');
      p.line([[x + 1.2, b - 6.4], [x + 1.4, b - 3]], 0.7, '#dd8a5a');
      p.line([[x + 0.2, b - 5], [x + 8, b - 5]], 0.45, '#f4e6d0');
      p.oval(x + 4.1, b - 10.4, 2.4, 0.8, '#fdf8ea');
      p.poly([[x - 3.4, b - 6], [x - 1.2, b - 6], [x - 1.5, b], [x - 3.1, b]], STEEL);
      p.oval(x - 2.3, b - 6, 1.1, 0.45, '#fdf8ea');
    });
  }

  // clay lamps on the ground along the front, each with its flame
  if (has('diya') && !wet) edged(c, d, (p) => {
    for (const dx of [-1, 5.5, 12, w - 12, w - 5.5, w + 1]) {
      const x = x0 + dx;
      p.poly([[x - 1.8, b + 0.4], [x + 1.8, b + 0.4], [x + 1, b + 2], [x - 1, b + 2]], '#b5673c');
      p.poly([[x - 0.6, b + 0.4], [x, b - 1.6], [x + 0.6, b + 0.4]], '#ffc928');
      p.rect(x - 0.2, b - 0.4, 0.4, 0.8, '#fff6c0');
    }
  });

  // Nasreen Apa's clay stove, with the karahi on it and what she has fried on a tray
  if (has('nasreen')) {
    const x = x0 - 31;
    shade(x + 4, 6);
    edged(c, d, (p) => {
      p.poly([[x, b], [x + 0.8, b - 6.6], [x + 8.2, b - 6.6], [x + 9, b]], '#b5673c');
      p.poly([[x + 2.4, b], [x + 3, b - 3.6], [x + 6, b - 3.6], [x + 6.6, b]], '#3a2420');
      for (let i = 0; i < 3; i++) p.poly([[x + 3 + i * 1.1, b - 0.4], [x + 3.6 + i * 1.1, b - 3 + (i % 2)], [x + 4.2 + i * 1.1, b - 0.4]], i % 2 ? '#ffd23c' : '#ff7a1f');
      p.poly([[x - 0.8, b - 9.4], [x + 9.8, b - 9.4], [x + 8, b - 6.6], [x + 1, b - 6.6]], '#3a3038');
      p.line([[x - 0.8, b - 9.4], [x + 9.8, b - 9.4]], 0.7, '#6a5c6a');
      for (const [px, py] of [[1.6, 9.6], [3.6, 10], [5.8, 9.5], [7.6, 9.9]]) p.oval(x + px, b - py, 1, 0.75, '#e2a23b');
    });
  }

  // the tawa on a stove of its own at her other side, a paratha puffing on it. Until she is hired it stands cold
  if (has('tawa')) {
    const x = x0 - 50, lit = has('nasreen');
    shade(x + 4, 5);
    edged(c, d, (p) => {
      p.poly([[x + 0.4, b], [x + 1, b - 6.2], [x + 7.4, b - 6.2], [x + 8, b]], '#b5673c');
      p.poly([[x + 2.2, b], [x + 2.7, b - 3.4], [x + 5.7, b - 3.4], [x + 6.2, b]], '#3a2420');
      if (lit) for (let i = 0; i < 3; i++) p.poly([[x + 2.6 + i, b - 0.4], [x + 3.2 + i, b - 2.8 + (i % 2)], [x + 3.8 + i, b - 0.4]], i % 2 ? '#ffd23c' : '#ff7a1f');
      p.oval(x + 4.2, b - 6.8, 4.6, 1, '#2e2a34');
      if (!lit) return;
      p.oval(x + 4.2, b - 7.5, 3.4, 0.9, '#e8b45a');
      for (const [dx, dy] of [[2.8, 7.7], [4.6, 7.2], [5.6, 7.8]]) p.oval(x + dx, b - dy, 0.55, 0.3, '#a8682c');
    });
  }

  if (has('nasreen') && wet) edged(c, d, (p) => {
    const left = x0 - (has('tawa') ? 53 : 45), right = x0 - 20;
    for (const x of [left + 1.5, right - 2]) p.rect(x, b - 36, 0.9, 36, '#8a5f2a');
    p.poly([[left, b - 39], [right, b - 37], [right + 0.6, b - 34.6], [left - 0.6, b - 36.4]], '#2f6fc0');
    p.line([[left + 0.4, b - 38.4], [right - 0.4, b - 36.5]], 0.5, '#6aa3ea');
    for (let x = left + 4; x < right - 2; x += 6) p.line([[x, b - 38.4], [x - 0.6, b - 35.6]], 0.3, '#1f4d8a');
  });

  // the other food has a low bench to the right of the table, and a corner beside Nasreen Apa. In the rain what has
  // no roof over it is covered up
  const bench = ['qehwa', 'kabab'].filter(has);
  if (bench.length && wet && !dry) paintFineCover(c, x0 + w + 24, b, 21, 9, d);
  else if (bench.length) {
    shade(x0 + w + 34, 12);
    edged(c, d, (p) => {
      for (const x of [w + 25, w + 33.6, w + 42.6]) p.rect(x0 + x, b - 3, 1, 3, C.dwood);
      p.rect(x0 + w + 24.4, b - 4, 20, 1.3, C.wood);
      p.rect(x0 + w + 24.4, b - 4, 20, 0.4, C.lwood);
      const fire = (x: number, wide: number): void => {
        p.poly([[x, b - 4], [x + 0.6, b - 6], [x + wide - 0.6, b - 6], [x + wide, b - 4]], '#b5673c');
        p.rect(x + wide / 2 - 1.1, b - 5.4, 2.2, 1.2, '#ff8a1f');
        p.rect(x + wide / 2 - 0.5, b - 5.2, 1, 0.7, '#ffd23c');
      };
      // the green tea, in a small pot with a long spout and two bowls
      if (has('qehwa')) {
        const x = x0 + w + 25;
        fire(x, 4.6);
        p.poly([[x + 0.6, b - 6], [x + 0.2, b - 8.4], [x + 1.4, b - 9.8], [x + 3.4, b - 9.8], [x + 4.6, b - 8.4], [x + 4.2, b - 6]], '#2f8f72');
        p.line([[x + 4.4, b - 7.6], [x + 6, b - 9.4]], 0.6, '#2f8f72');
        p.line([[x + 1, b - 9.8], [x + 2.4, b - 11.2], [x + 3.8, b - 9.8]], 0.4, C.gold);
        p.line([[x + 0.6, b - 7.8], [x + 4.2, b - 7.8]], 0.35, '#f4e6d0');
      }
      // chapli kababs, wide and flat, in a shallow pan
      if (has('kabab')) {
        const x = x0 + w + 38.2;
        fire(x + 0.6, 4.8);
        p.poly([[x - 0.4, b - 7.4], [x + 6.4, b - 7.4], [x + 5.4, b - 6], [x + 0.6, b - 6]], '#3a3038');
        for (const [dx, dy] of [[1.4, 7.6], [3.2, 8], [4.8, 7.5]]) { p.oval(x + dx, b - dy, 1.3, 0.65, '#8a3f22'); p.rect(x + dx - 0.3, b - dy - 0.3, 0.6, 0.4, '#5a9a38'); }
      }
    });
  }

  // a matka of kulfi, a red cloth round its mouth and the sticks standing out of it
  if (has('kulfi') && wet) paintFineCover(c, x0 - 57.4, b, 9, 12, d);
  else if (has('kulfi')) {
    const x = x0 - 57;
    shade(x + 4, 5);
    edged(c, d, (p) => {
      for (let i = 0; i < 4; i++) { const sx = x + 1.3 + i * 1.6, sy = b - 13.6 - (i % 2); p.rect(sx + 0.3, sy + 2.6, 0.4, 2.6, C.lwood); p.rect(sx, sy, 1, 3, '#f4e2b4'); p.rect(sx, sy, 0.35, 3, '#fff8e6'); }
      p.poly([[x + 1.6, b], [x, b - 3], [x + 0.2, b - 6.6], [x + 1.6, b - 8.6], [x + 6.4, b - 8.6], [x + 7.8, b - 6.6], [x + 8, b - 3], [x + 6.4, b]], '#b5673c');
      p.line([[x + 1.2, b - 6], [x + 1.4, b - 3]], 0.7, '#dd8a5a');
      p.rect(x + 0.9, b - 9.8, 6.2, 1.6, C.red);
      for (let i = 0; i < 3; i++) p.rect(x + 1.8 + i * 1.8, b - 8.2, 0.7, 0.8, C.red);
    });
  }

  // lemons heaped in a basket, with a steel jug and a glass of nimbu pani
  if (has('nimbu') && wet) paintFineCover(c, x0 - 48.6, b, 9, 10, d);
  else if (has('nimbu')) {
    const x = x0 - 48;
    shade(x + 4, 5);
    edged(c, d, (p) => {
      for (const [dx, dy] of [[1.2, 3.8], [3, 4.1], [4.6, 3.7], [2.1, 5.3], [3.8, 5.4]]) { p.oval(x + dx, b - dy, 1.05, 0.85, '#f4d13a'); p.rect(x + dx - 0.5, b - dy - 0.5, 0.4, 0.3, '#fff6a8'); }
      p.poly([[x - 0.4, b - 3.4], [x + 6.2, b - 3.4], [x + 5.2, b], [x + 0.6, b]], '#c9a05a');
      p.line([[x, b - 1.9], [x + 5.8, b - 1.9]], 0.35, '#8a6a3a');
      p.poly([[x + 6.6, b], [x + 6.9, b - 6.4], [x + 8.8, b - 6.4], [x + 9.1, b]], STEEL);
      p.line([[x + 7.3, b - 5.8], [x + 7.2, b - 0.6]], 0.45, STEEL_L);
      p.line([[x + 6.9, b - 5.8], [x + 5.8, b - 6.6]], 0.55, STEEL_D);
    });
  }

  // samose stacked on a thaal on a stool, beside the karahi
  if (has('samosa') && wet) paintFineCover(c, x0 - 40, b, 9, 10, d);
  else if (has('samosa')) {
    const x = x0 - 39.6;
    shade(x + 4, 5);
    edged(c, d, (p) => {
      for (const dx of [1.2, 6]) p.rect(x + dx, b - 4, 0.9, 4, C.dwood);
      p.poly([[x - 0.2, b - 5.2], [x + 8.4, b - 5.2], [x + 7.4, b - 3.8], [x + 0.8, b - 3.8]], STEEL);
      for (const [dx, dy] of [[0.4, 0], [2.9, 0], [5.4, 0], [1.6, 2.2], [4.2, 2.2], [2.9, 4.2]]) { p.poly([[x + dx, b - 5.2 - dy], [x + dx + 1.3, b - 7.8 - dy], [x + dx + 2.6, b - 5.2 - dy]], '#dc9a3c'); p.line([[x + dx + 1.3, b - 7.6 - dy], [x + dx + 0.4, b - 5.6 - dy]], 0.3, '#f4c670'); }
    });
  }

  // a lantern hung from a hook on a stick, past the end of the table
  if (has('laltain')) edged(c, d, (p) => {
    const x = x0 - 2.6;
    p.rect(x, b - 30, 0.9, 30, '#6b4526');
    p.line([[x, b - 29.6], [x - 4, b - 29.6], [x - 4, b - 27.6]], 0.6, '#6b4526');
    p.line([[x - 5.4, b - 25.4], [x - 4, b - 27.6], [x - 2.6, b - 25.4]], 0.4, '#3a3038');
    p.rect(x - 6, b - 25.4, 4, 1, '#3a3038');
    p.poly([[x - 5.6, b - 24.4], [x - 2.4, b - 24.4], [x - 2.8, b - 20.6], [x - 5.2, b - 20.6]], '#ffd95a');
    p.rect(x - 4.3, b - 23.6, 0.7, 2.2, '#ff8a1f');
    p.line([[x - 5.4, b - 24.4], [x - 5.2, b - 20.6]], 0.35, '#3a3038');
    p.rect(x - 6, b - 20.6, 4, 1.2, '#3a3038');
  });

  // CHAI on a board, on a bamboo post
  if (has('board')) edged(c, d, (p) => {
    // low enough to stay clear of the button in the corner of the picture
    p.rect(x0 + w + 24.6, b - 20, 1.2, 20, '#b98a48');
    for (const y of [b - 14, b - 8, b - 3]) p.rect(x0 + w + 24.4, y, 1.6, 0.5, '#8a5f2a');
    const x = x0 + w + 14, y = b - 28;
    p.rect(x, y, 22, 10, C.gold);
    p.rect(x + 0.8, y + 0.8, 20.4, 8.4, C.dred);
    [...'CHAI'].forEach((ch, n) => [...LETTERS[ch]].forEach((on, i) => { if (on === '1') p.rect(x + 2.4 + n * 4.8 + (i % 3) * 1.2, y + 2 + Math.floor(i / 3) * 1.2, 1.2, 1.2, C.white); }));
    for (const [px, py] of [[1.4, 1.4], [20.6, 1.4], [1.4, 8.6], [20.6, 8.6]]) p.oval(x + px, y + py, 0.45, 0.45, C.gold);
  });
}

/** Paper flags on a string between two bamboo sticks behind the stall, drawn behind whoever stands there. */
export function paintFineJhandi(c: Ctx, l: Layout, d: number, under: boolean): void {
  const { x: x0 } = l.stall;
  // hung from under the eaves when there is a roof
  const b = l.stall.base + (under ? 5 : 0);
  edged(c, d, (p) => {
    if (!under) for (const x of [x0 - 12.6, x0 + 58]) p.rect(x, b - 42, 0.9, 40, '#b98a48');
    const at = (t: number): Pt => [x0 - 12 + t * 70.4, b - 41.4 + Math.sin(t * Math.PI) * 4];
    const colours = [C.red, C.gold, C.teal, C.pink, C.green];
    for (let i = 0; i < 14; i++) {
      const [ax, ay] = at((i + 0.15) / 14), [bx, by] = at((i + 0.85) / 14);
      p.poly([[ax, ay], [bx, by], [(ax + bx) / 2, (ay + by) / 2 + 4]], colours[i % colours.length]);
    }
    p.line(Array.from({ length: 15 }, (_, i) => at(i / 14)), 0.3, '#4a3440');
  });
}

/** How far along the table the kettle, the tin and the jar stand. */
const KETTLE = 5, TIN = 5, JAR = 3.5;

// each figure as three across and five down, chalked a pixel at a time
const DIGITS = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111'];

/** Where the ice sits in the mouth of the matka, in street units. */
export const matkaIceAt = (stall: { x: number; base: number }): { x: number; y: number } => ({ x: stall.x - 7.5, y: stall.base - 17.4 });

/** Where the steel tumbler sits on the matka's mouth. It is its own piece, so a drinker can take it and set it back. */
export const matkaTumblerAt = (stall: { x: number; base: number }): { x: number; y: number } => ({ x: stall.x - 7.5, y: stall.base - 17.7 });

/** The steel tumbler kept on the matka: straight sides, a bright rim and a glint of water. */
export function paintFineTumbler(d: number): HTMLCanvasElement {
  const out = sheet(3.4 * d, 3.0 * d);
  edged(out.getContext('2d')!, d, (p) => {
    p.poly([[0.3, 0.2], [3.1, 0.2], [2.8, 2.8], [0.6, 2.8]], STEEL);
    p.poly([[0.5, 0.5], [0.9, 0.5], [1.1, 2.6], [0.8, 2.6]], STEEL_L);
    p.poly([[2.6, 0.6], [2.9, 0.6], [2.7, 2.6], [2.5, 2.6]], STEEL_D);
    p.line([[1.3, 0.9], [1.4, 1.6]], 0.35, '#9fe0f0');
  });
  return out;
}

/** Ice cubes packed into the mouth of the matka, round the steel cup. */
export function paintFineIce(d: number): HTMLCanvasElement {
  const out = sheet(7 * d, 3.4 * d);
  edged(out.getContext('2d')!, d, (p) => {
    const cube = (x: number, y: number, s: number) => {
      p.poly([[x, y + s * 0.35], [x + s * 0.25, y], [x + s, y], [x + s, y + s * 0.65], [x + s * 0.75, y + s], [x, y + s * 0.7]], '#bfe4f4');
      p.poly([[x + s * 0.1, y + s * 0.35], [x + s * 0.3, y + s * 0.1], [x + s * 0.9, y + s * 0.1], [x + s * 0.75, y + s * 0.35]], '#eefaff');
      p.poly([[x + s * 0.75, y + s * 0.35], [x + s * 0.95, y + s * 0.15], [x + s * 0.95, y + s * 0.65], [x + s * 0.75, y + s * 0.9]], '#8fc2d9');
      p.line([[x + s * 0.28, y + s * 0.4], [x + s * 0.28, y + s * 0.72]], 0.22, '#ffffff');
    };
    cube(0.25, 0.55, 1.7);
    cube(5.05, 0.55, 1.7);
    cube(2.1, 1.55, 1.15);
    cube(4.0, 1.7, 1);
  });
  return out;
}

/** A black slate, 10 by 8, with the price of a cup chalked on it. */
/** A steel milk can standing on the ground. */
export function paintFineMilkCan(d: number): HTMLCanvasElement {
  const out = sheet(7 * d, 9 * d);
  edged(out.getContext('2d')!, d, (p) => {
    p.poly([[1, 2.4], [6, 2.4], [5.8, 8.4], [1.2, 8.4]], '#b9c6cc');
    p.rect(0.8, 1.8, 5.4, 1, '#8697a2').line([[2.2, 3.6], [2.3, 7.6]], 0.8, '#eef4f6').line([[1.2, 6], [5.8, 6]], 0.35, '#8697a2');
    p.line([[1.8, 2], [3.5, 0.8], [5.2, 2]], 0.5, '#5d6b74');
  });
  return out;
}

export function paintFineSlate(d: number, price: number): HTMLCanvasElement {
  const out = sheet(10 * d, 8 * d);
  const c = out.getContext('2d')!;
  edged(c, d, (p) => {
    p.rect(0.5, 0.5, 9, 7, C.wood);
    p.rect(1.2, 1.2, 7.6, 5.6, '#1d2226');
  });
  // chalk, in whole drawn pixels and as big as fits
  const text = String(price), k = Math.max(1, Math.floor((5.6 * d) / (text.length * 4 - 1)));
  const w = (text.length * 4 - 1) * k, x0 = Math.round((out.width - w) / 2), y0 = Math.round((out.height - 5 * k) / 2);
  c.fillStyle = '#f4f4ee';
  [...text].forEach((ch, n) => {
    [...DIGITS[Number(ch)]].forEach((on, i) => { if (on === '1') c.fillRect(x0 + (n * 4 + (i % 3)) * k, y0 + Math.floor(i / 3) * k, k, k); });
  });
  return out;
}

/** The big slate on its legs, in picture pixels. */
export const ROAD_SLATE = { w: 17, h: 18 } as const;
/**
 * Its middle: at the road's edge, past the end of the first charpai, and never off the picture. It stands two
 * units back from the road line so the front-left waiting place in front of it is drawn over its lower edge.
 */
export const roadSlateAt = (l: Layout): { x: number; y: number } => ({ x: l.stall.x - 60 >= ROAD_SLATE.w / 2 + 1 ? l.stall.x - 60 : l.stall.x - 6.5, y: l.road - ROAD_SLATE.h / 2 - 2 });

/** The big black slate for the road: CHAI and its price large enough for a truck, and a line of chalk for each other dish. */
export function paintFineRoadSlate(d: number, price: number, others: number): HTMLCanvasElement {
  const { w, h } = ROAD_SLATE, out = sheet(w * d, h * d), c = out.getContext('2d')!;
  edged(c, d, (p) => {
    for (const x of [2.4, w - 3.8]) p.rect(x, h - 4, 1.4, 4, '#6b4526');
    p.rect(0.4, 0.4, w - 0.8, h - 3.4, C.wood).rect(0.4, 0.4, w - 0.8, 0.5, '#e0a868');
    p.rect(1.3, 1.3, w - 2.6, h - 5.2, '#1d2226');
  });
  c.fillStyle = '#f4f4ee';
  const word = (shapes: readonly string[], top: number, k: number): void => {
    const x0 = Math.round((out.width - (shapes.length * 4 - 1) * k) / 2), y0 = Math.round(top * d);
    shapes.forEach((shape, n) => [...shape].forEach((on, i) => { if (on === '1') c.fillRect(x0 + (n * 4 + (i % 3)) * k, y0 + Math.floor(i / 3) * k, k, k); }));
  };
  const small = Math.max(1, Math.floor(0.7 * d));
  word([...'CHAI'].map((ch) => LETTERS[ch]), 2, small);
  word([...String(price)].map((ch) => DIGITS[Number(ch)]), 2.8 + (5 * small) / d, d);
  // a name and a price each, rubbed small
  const first = 3.8 + (5 * small) / d + 5, thick = Math.max(1, Math.round(d * 0.35));
  c.fillStyle = '#b9bdb8';
  for (let i = 0; i < Math.min(3, others); i++) {
    const y = Math.round((first + i * 1.3) * d);
    if (y + thick > (h - 4.2) * d) break;
    c.fillRect(Math.round(2.6 * d), y, Math.round((6.4 - (i % 2) * 1.4) * d), thick);
    c.fillRect(Math.round((w - 5) * d), y, Math.round(2.4 * d), thick);
  }
  return out;
}

/** The wash tub, 10 by 6: a steel basin with water in it. */
export function paintFineTub(d: number): HTMLCanvasElement {
  const out = sheet(10 * d, 6 * d);
  edged(out.getContext('2d')!, d, (p) => {
    p.poly([[0.6, 1.6], [9.4, 1.6], [8.6, 5.4], [1.4, 5.4]], STEEL);
    p.poly([[1.6, 2.4], [2.8, 2.4], [2.8, 4.8], [2.1, 4.8]], STEEL_L);
    p.poly([[7, 2.4], [8.9, 2.4], [8.4, 4.9], [7, 4.9]], STEEL_D);
    p.rect(0.4, 1, 9.2, 1, STEEL_L);
    p.rect(1.6, 1.3, 6.8, 0.5, '#8fd4ee');
    p.rect(2.4, 1.3, 1.4, 0.5, '#ffffff');
  });
  return out;
}

function emptyGlass(p: Pen, x: number, y: number): void {
  p.poly([[x, y], [x + 3.2, y], [x + 2.8, y + 4.5], [x + 0.4, y + 4.5]], mix('#e8f6f6', '#bfe0e4', 0.3));
  p.line([[x + 0.3, y + 0.4], [x + 2.9, y + 0.4]], 0.35, '#ffffff');
  p.line([[x + 0.8, y + 1], [x + 1, y + 3.8]], 0.4, '#ffffff');
  p.line([[x + 2.3, y + 1], [x + 2.15, y + 3.8]], 0.25, '#9fc6cc');
}

/** One glass by itself, from empty (0) to full (4). Below empty, it has been drunk from and wants washing. */
export function paintFineCup(d: number, level: number): HTMLCanvasElement {
  const out = sheet(5 * d, 6 * d);
  edged(out.getContext('2d')!, d, (p) => {
    emptyGlass(p, 0.9, 0.8);
    if (level < 0) { p.rect(1.4, 4.2, 2.2, 0.8, '#a5693c'); p.line([[1.3, 2.2], [1.7, 3.6]], 0.3, '#a5693c'); }
    if (level <= 0) return;
    const top = 0.8 + 4.2 - level * 0.8;
    p.poly([[1.2 + (top - 0.8) * 0.08, top], [3.8 - (top - 0.8) * 0.08, top], [3.6, 5], [1.4, 5]], C.tea);
    p.rect(1.4, top, 2.2, 0.45, '#e6bd8a');
    p.line([[1.8, 1.8], [1.9, 4.6]], 0.35, '#ffffff');
  }, 0, 0, '#5a7a86');
  return out;
}

/** A charpai: a wooden frame laced with string, its seat six units off the ground. `front` is the line its front legs stand on. */
export function paintFineCharpai(c: Ctx, x: number, width: number, front: number, d: number, cloth?: string): void {
  new Pen(c, d).oval(x + width / 2, front - 0.4, width / 2 + 1, 2, 'rgba(42,20,48,.28)');
  edged(c, d, (p) => {
    // the back legs and rail
    for (const at of [x + 1.6, x + width - 3.2]) p.rect(at, front - 12, 1.6, 8, C.dwood);
    p.rect(x + 1, front - 11.6, width - 2, 1.2, C.wood);
    // the laced top, seen a little from above
    p.poly([[x + 1.8, front - 10.6], [x + width - 1.8, front - 10.6], [x + width, front - 5.4], [x, front - 5.4]], '#d9bd84');
    for (let i = 0; i < width - 5; i += 2) { p.line([[x + 2.4 + i, front - 10.4], [x + 4.4 + i, front - 5.6]], 0.3, '#a9854f'); p.line([[x + 4.4 + i, front - 10.4], [x + 2.4 + i, front - 5.6]], 0.3, '#f1dcab'); }
    for (const [at, to] of [[x + 1.8, x], [x + width - 1.8, x + width]]) p.line([[at, front - 10.6], [to, front - 5.4]], 0.9, C.wood);
    if (cloth) paintSeatCloth(p, x, width, front, cloth);
    // the front rail, turned legs with painted rings
    p.rect(x - 0.3, front - 5.6, width + 0.6, 1.5, C.lwood);
    p.rect(x - 0.3, front - 4.4, width + 0.6, 0.5, C.dwood);
    for (const at of [x, x + width - 2]) {
      p.rect(at, front - 6, 2, 6, C.wood);
      p.rect(at - 0.2, front - 3.6, 2.4, 0.9, C.red);
      p.rect(at - 0.2, front - 2.3, 2.4, 0.6, C.gold);
    }
  });
}

/** A plain bench: one thick plank on two pairs of legs, its seat as high as a charpai's. `front` is the line its front legs stand on. */
export function paintFineBench(c: Ctx, x: number, width: number, front: number, d: number): void {
  new Pen(c, d).oval(x + width / 2, front - 0.4, width / 2 + 1, 1.8, 'rgba(42,20,48,.28)');
  edged(c, d, (p) => {
    // the back legs, and the rail that ties the two ends together
    for (const at of [x + 4, x + width - 5.6]) p.rect(at, front - 7, 1.6, 5, C.dwood);
    p.rect(x + 4, front - 3.4, width - 8, 1, C.dwood);
    // the plank, seen a little from above: planed wood with its grain, two nails at each end and a knot
    p.poly([[x + 1.4, front - 9.4], [x + width - 1.4, front - 9.4], [x + width, front - 5.6], [x, front - 5.6]], C.lwood);
    for (const [y, a, z] of [[8.4, 3, 18], [7.4, 8, 27], [6.6, 2, 13]] as const) p.line([[x + a, front - y], [x + Math.min(width - 2, z), front - y]], 0.35, C.wood);
    p.oval(x + width * 0.68, front - 7.9, 1, 0.5, C.dwood);
    for (const at of [x + 4.6, x + width - 5]) for (const y of [8.5, 6.7]) p.rect(at, front - y, 0.6, 0.6, '#3b2a24');
    // its front edge, and the front legs set a little apart at the foot
    p.rect(x, front - 5.7, width, 1.7, C.wood);
    p.rect(x, front - 4.5, width, 0.5, C.dwood);
    for (const [at, foot] of [[x + 3.4, x + 2.6], [x + width - 5.4, x + width - 4.6]]) p.poly([[at, front - 4], [at + 2, front - 4], [foot + 2, front], [foot, front]], C.wood);
  });
}

/** The low table by the bench: an old school desk with its legs cut down, a steel jug and two glasses on it. */
export function paintFineMez(c: Ctx, x: number, width: number, front: number, d: number): void {
  new Pen(c, d).oval(x + width / 2, front - 0.4, width / 2 + 1, 1.6, 'rgba(42,20,48,.28)');
  edged(c, d, (p) => {
    for (const at of [x + 1.6, x + width - 3]) p.rect(at, front - 6, 1.3, 4.6, C.dwood);
    p.poly([[x + 1, front - 10], [x + width - 1, front - 10], [x + width, front - 6.4], [x, front - 6.4]], C.lwood);
    p.line([[x + 2, front - 8.8], [x + width - 3, front - 8.8]], 0.35, C.wood);
    p.line([[x + 3, front - 7.5], [x + width - 2, front - 7.5]], 0.35, C.wood);
    p.rect(x, front - 6.5, width, 1.6, C.wood);
    for (const at of [x + 0.8, x + width - 2.6]) p.rect(at, front - 5, 1.8, 5, C.wood);
  });
  edged(c, d, (p) => {
    p.poly([[x + 2.6, front - 13.8], [x + 5.4, front - 13.8], [x + 6, front - 8.8], [x + 2, front - 8.8]], '#c3d0d6');
    p.rect(x + 2.6, front - 13.8, 0.7, 4.6, '#eef4f6');
    p.line([[x + 5.6, front - 13], [x + 7, front - 12], [x + 6, front - 10]], 0.5, '#8fa0a8');
    for (const at of [x + 7.8, x + 9.8]) p.rect(at, front - 10.6, 1.4, 2.2, '#dff4f0');
  });
}

/** A tarpaulin over a charpai, on two bamboos that stand at its front corners, high enough to clear a sitter's head. */
export function paintFineTarp(c: Ctx, x: number, width: number, front: number, d: number): void {
  const top = front - 40;
  edged(c, d, (p) => {
    for (const at of [x - 2, x + width + 0.6]) {
      p.rect(at, top + 6, 1.4, front - top - 6, '#c9a15a');
      p.rect(at, top + 6, 0.4, front - top - 6, '#e8c987');
      for (let y = top + 12; y < front - 2; y += 9) p.rect(at - 0.1, y, 1.6, 0.6, '#8a6a34');
    }
    // the cloth seen a little from above, sagging between the poles, with a patch and a hanging edge
    p.poly([[x, top], [x + width, top], [x + width + 4, top + 6], [x + width / 2, top + 7.4], [x - 4, top + 6]], '#2456a8');
    p.line([[x, top + 0.3], [x + width, top + 0.3]], 0.6, '#5b8bd8');
    for (const k of [0.3, 0.68]) p.line([[x + width * k, top + 0.6], [x + width * k + (k - 0.5) * 3, top + 6.6]], 0.4, '#1b417f');
    p.rect(x + width * 0.74, top + 2.4, 3.4, 2.6, '#2f7d4f');
    const n = Math.round((width + 8) / 5);
    for (let i = 0; i < n; i++) {
      const w = (width + 8) / n, at = x - 4 + i * w, sag = 1.4 * Math.sin(Math.PI * ((i + 0.5) / n));
      p.poly([[at, top + 6 + sag], [at + w, top + 6 + sag], [at + w / 2, top + 8.6 + sag]], i % 2 ? '#1b417f' : '#2456a8');
    }
  });
}

/** Where the roof's posts stand: two at the table's front line and two at its back, and how high they reach. */
export const roofPosts = (l: Layout): { front: readonly number[]; back: readonly number[]; top: number } => {
  const { x: x0, width: w, base: b } = l.stall, left = x0 - 17, right = x0 + w + 16;
  return { front: [left + 4, right - 5.4], back: [left + 9, right - 10], top: b - 40 };
};
/** The ground lines of the front and back posts, from the table's base. */
export const ROOF_FRONT_LINE = 0, ROOF_BACK_LINE = -6;

/** The roof's canopy and crossbar: high overhead, over everyone's head. The posts are their own pieces (below). */
export function paintFineRoof(c: Ctx, l: Layout, d: number, tin: boolean): void {
  const { x: x0, width: w, base: b } = l.stall;
  const left = x0 - 17, right = x0 + w + 16;
  edged(c, d, (p) => {
    p.rect(left + 3, b - 40.6, right - left - 6, 1.2, C.wood);
    if (tin) {
      p.poly([[left + 4, b - 49], [right - 4, b - 49], [right + 1, b - 41], [left - 1, b - 41]], '#aebbc3');
      for (let x = left + 1; x < right - 1; x += 3) { p.line([[x + 3.4, b - 48.6], [x, b - 41.2]], 0.7, '#8697a2'); p.line([[x + 4.4, b - 48.6], [x + 1, b - 41.2]], 0.4, '#eef4f6'); }
      p.rect(left - 1, b - 41, right - left + 2, 1.4, C.red);
      for (let x = left + 1; x < right; x += 4) p.oval(x, b - 40.3, 0.5, 0.5, C.gold);
    } else {
      p.poly([[left + 5, b - 49], [right - 5, b - 49], [right + 1, b - 40.6], [left - 1, b - 40.6]], '#c99a4a');
      p.rect(left + 5, b - 49, right - left - 10, 1, '#e6c374');
      for (let i = 0; i < (right - left) / 1.5; i++) {
        const x = left + i * 1.5;
        p.line([[x + 3, b - 48 + (i % 3)], [x + 0.6, b - 42 + (i % 2)]], 0.4, i % 2 ? '#9a6f2c' : '#e6c374');
        p.line([[x, b - 40.8], [x - 0.3, b - 39 + (i % 3) * 0.5]], 0.6, i % 2 ? '#c99a4a' : '#a97c34');
      }
      p.line([[left + 1, b - 43.6], [right - 1, b - 43.6]], 0.6, '#7a5420');
    }
  });
}

/** A truck's old blue tarpal tied over the table on four bamboos: it sags in the middle, is patched, and has cords at the corners. */
export function paintFineTarpal(c: Ctx, l: Layout, d: number): void {
  const { x: x0, width: w, base: b } = l.stall, left = x0 - 15, right = x0 + w + 14, mid = (left + right) / 2;
  edged(c, d, (p) => {
    p.poly([[left + 5, b - 47], [mid, b - 45.4], [right - 5, b - 47], [right + 1, b - 40], [mid, b - 38], [left - 1, b - 40]], '#2456a8');
    p.line([[left + 5, b - 46.7], [mid, b - 45.1], [right - 5, b - 46.7]], 0.6, '#5b8bd8');
    for (const k of [0.24, 0.5, 0.76]) p.line([[left + 5 + (right - left - 10) * k, b - 46.2], [left - 1 + (right - left + 2) * k, b - 39.2]], 0.4, '#1b417f');
    // the hem along the front, with its eyelets, and two patches from other trucks
    p.line([[left - 1, b - 40.2], [mid, b - 38.2], [right + 1, b - 40.2]], 0.9, '#1b417f');
    for (let i = 1; i < 12; i++) { const k = i / 12, x = left - 1 + (right - left + 2) * k; p.rect(x, b - 40.7 + 2 * (1 - Math.abs(k - 0.5) * 2), 0.6, 0.6, '#c9ccd8'); }
    p.poly([[left + 15, b - 44.6], [left + 22, b - 44.2], [left + 21.4, b - 41.4], [left + 14.2, b - 41.8]], '#c8553d');
    p.poly([[right - 26, b - 45], [right - 20, b - 45.2], [right - 19, b - 42.6], [right - 25.4, b - 42.4]], '#3f7f5f');
    for (const [x, to] of [[left - 1, left - 4], [right + 1, right + 4]]) p.line([[x, b - 40], [to, b - 33]], 0.4, '#e6dcc0');
  });
}

/** Its bamboos, in two pieces like the posts of a roof. */
export function paintFineTarpalPoles(c: Ctx, l: Layout, d: number, back: boolean): void {
  const { base: b } = l.stall, posts = roofPosts(l);
  edged(c, d, (p) => {
    for (const x of back ? posts.back : posts.front) {
      const foot = back ? b - 6 : b, wide = back ? 1 : 1.5;
      p.rect(x, b - 40, wide, foot - b + 40, back ? '#a9824a' : '#c9a15a');
      p.rect(x, b - 40, 0.4, foot - b + 40, back ? '#c9a15a' : '#e8c987');
      for (let y = b - 33; y < foot - 2; y += 8) p.rect(x - 0.1, y, wide + 0.2, 0.6, '#8a6a34');
    }
  });
}

/**
 * The roof's four posts as pieces of their own, sorted by the ground line each stands on: a customer at the counter
 * end or in the yard is in front of the front posts, and nobody is drawn behind a post that stands at the table.
 * `back` is the pair at the table's back line (their feet are six units behind the table's front).
 */
export function paintFineRoofPosts(c: Ctx, l: Layout, d: number, back: boolean): void {
  const { base: b } = l.stall, posts = roofPosts(l);
  edged(c, d, (p) => {
    if (back) for (const x of posts.back) p.rect(x, b - 40, 1, 34, '#6b4526');
    else for (const x of posts.front) { p.rect(x, b - 40, 1.6, 40, C.dwood); p.rect(x, b - 40, 0.5, 40, C.wood); }
  });
}

/** A striped cotton mat laid on the ground in front of the table. It is flat, so people walk on it. */
export function paintFineDari(c: Ctx, l: Layout, d: number): void {
  const { x: x0, width: w, base: b } = l.stall;
  edged(c, d, (p) => {
    p.poly([[x0 + 3, b + 2], [x0 + w - 3, b + 2], [x0 + w + 1, b + 11], [x0 - 1, b + 11]], '#8e3b52');
    for (const [y, col] of [[3.4, C.gold], [5, C.teal], [7.4, C.white], [9, C.gold]] as const) p.line([[x0 + 2.6 - (y - 2) * 0.42, b + y], [x0 + w - 2.6 + (y - 2) * 0.42, b + y]], 0.8, col);
    for (let x = 0; x < w; x += 2.4) p.line([[x0 + x, b + 11], [x0 + x - 0.4, b + 12.2]], 0.35, '#e9e2cf');
  });
}


/** A blue plastic sheet thrown over something standing on the ground, with half a brick to hold it down. */
export function paintFineCover(c: Ctx, x: number, ground: number, wide: number, tall: number, d: number): void {
  new Pen(c, d).oval(x + wide / 2, ground - 0.4, wide / 2 + 1.4, 1.4, 'rgba(42,20,48,.3)');
  edged(c, d, (p) => {
    p.poly([[x - 1.2, ground], [x, ground - tall * 0.72], [x + wide * 0.22, ground - tall], [x + wide * 0.74, ground - tall * 0.94], [x + wide, ground - tall * 0.66], [x + wide + 1.2, ground], [x + wide * 0.7, ground - 1], [x + wide * 0.45, ground], [x + wide * 0.2, ground - 1]], '#2f6fc0');
    p.line([[x + 0.6, ground - tall * 0.66], [x + wide * 0.24, ground - tall * 0.92], [x + wide * 0.7, ground - tall * 0.87]], 0.8, '#6aa3ea');
    p.line([[x + wide * 0.34, ground - tall * 0.8], [x + wide * 0.24, ground - 1.4]], 0.5, '#1f4d8a');
    p.line([[x + wide * 0.7, ground - tall * 0.8], [x + wide * 0.8, ground - 1.6]], 0.5, '#1f4d8a');
    p.line([[x + wide * 0.5, ground - tall * 0.55], [x + wide * 0.56, ground - 1]], 0.4, '#6aa3ea');
    p.rect(x + wide * 0.36, ground - tall - 1.4, 3.6, 1.6, '#b5603c');
  });
}

/** A charpai tipped up on its end, out of the wet: 14 wide and 29 tall, its legs sticking out towards the road. */
export function paintFineStoodCot(c: Ctx, x: number, ground: number, d: number, cloth?: string): void {
  new Pen(c, d).oval(x + 7, ground - 0.3, 9, 1.6, 'rgba(42,20,48,.3)');
  edged(c, d, (p) => {
    const top = ground - 29;
    // the laced bed, seen flat on
    p.rect(x + 1.4, top + 1, 11.2, 25, '#d9bd84');
    for (let y = 0; y < 23; y += 2.4) {
      p.line([[x + 2, top + 2 + y], [x + 12, top + 5 + y]], 0.3, '#a9854f');
      p.line([[x + 12, top + 2 + y], [x + 2, top + 5 + y]], 0.3, '#f1dcab');
    }
    const cover = cloth === 'khes' ? ['#2456a8', '#eef4ff'] : cloth === 'ralli' ? [C.red, C.gold] : cloth ? ['#a01234', C.gold] : null;
    if (cover) { p.rect(x + 2.6, top + 5, 8.8, 17, cover[0]); for (let y = 7; y < 21; y += 4) p.rect(x + 2.6, top + y, 8.8, 1.2, cover[1]); }
    // the long rails up the sides and the short ones across
    for (const at of [x, x + 12.2]) { p.rect(at, top, 1.8, 29, C.wood); p.rect(at, top, 0.6, 29, C.lwood); }
    for (const y of [top, top + 25.4]) { p.rect(x + 1.8, y, 10.4, 1.6, C.lwood); p.rect(x + 1.8, y + 1.2, 10.4, 0.4, C.dwood); }
    // the four turned legs with their painted rings
    for (const [at, y] of [[x - 2.4, top + 0.4], [x + 13.4, top + 0.4], [x - 2.4, top + 24], [x + 13.4, top + 24]] as const) {
      p.rect(at, y, 3, 2.6, C.wood);
      p.rect(at + 0.6, y - 0.2, 0.8, 3, C.red);
      p.rect(at + 1.8, y - 0.2, 0.5, 3, C.gold);
    }
  });
}

/** The dari rolled up and pushed under the table, clear of the wet ground. */
export function paintFineRolledDari(c: Ctx, l: Layout, d: number): void {
  const { x: x0, base: b } = l.stall;
  const x = x0 + 18.6, y = b - 2.6;
  edged(c, d, (p) => {
    p.rect(x, y - 1.6, 12, 3.6, '#8e3b52');
    for (const [at, col] of [[2, C.gold], [4.2, C.teal], [6.4, C.white], [8.6, C.gold]] as const) p.rect(x + at, y - 1.6, 1, 3.6, col);
    p.oval(x + 12, y + 0.2, 1.3, 1.9, '#c96a80');
    p.oval(x + 12, y + 0.2, 0.6, 0.9, '#8e3b52');
    p.rect(x, y - 1.6, 12, 0.5, '#d27088');
  });
}
