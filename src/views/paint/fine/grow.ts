// What the second and third chapters build: a brick room, a hall over it, and all that goes in and around them.
import { C, type Ctx } from '../draw.ts';
import type { Layout } from '../../layout.ts';
import { edged } from './pen.ts';
import { paintWall } from './decor.ts';

/** The room behind the table. It stands behind whoever serves, so it is painted on its own. */
export function paintFineRoom(c: Ctx, l: Layout, d: number, has: (id: string) => boolean, wall?: string): void {
  const { x: x0, width: w, base: b } = l.stall;
  const left = x0 - 13, right = x0 + w + 12;
  edged(c, d, (p) => {
    if (wall) paintWall(p, left, right, b, wall);
    else {
      p.rect(left, b - 40, right - left, 39, '#b8603c');
      for (let row = 0, y = b - 39; y < b - 2; row++, y += 2.6) {
        p.rect(left, y + 2.2, right - left, 0.35, '#e2b48a');
        for (let x = left + (row % 2) * 2.6; x < right; x += 5.2) p.rect(x, y, 0.35, 2.2, '#e2b48a');
      }
    }
    // the painted border the truck way, along the top and the foot
    p.rect(left, b - 40, right - left, 3, C.teal);
    for (let x = left + 2; x < right - 1; x += 4) p.poly([[x, b - 38.5], [x + 1.2, b - 39.8], [x + 2.4, b - 38.5], [x + 1.2, b - 37.2]], C.gold);
    p.rect(left, b - 3, right - left, 2.6, '#6b3a28');
    // a shelf with its row of jars and spare glasses
    p.rect(x0 - 2, b - 22, w + 6, 1.2, C.dwood);
    for (let i = 0; i < 9; i++) {
      const x = x0 + 26 + i * 2.4;
      if (i % 3) p.rect(x, b - 25.4, 1.7, 3.4, '#d9eef2');
      else p.rect(x, b - 26, 2, 4, [C.red, C.gold, C.teal][(i / 3) % 3]);
    }
    if (has('store')) {
      p.rect(left + 1.5, b - 30, 9, 29, '#3c200e');
      p.rect(left + 2.4, b - 29, 7.2, 28, '#2f7d78');
      p.rect(left + 5.8, b - 29, 0.4, 28, '#1f5450');
      p.oval(left + 5, b - 14, 0.5, 0.5, C.gold).oval(left + 7.2, b - 14, 0.5, 0.5, C.gold);
    }
    if (has('fridge')) {
      const x = x0 - 2;
      p.rect(x, b - 21, 9, 20, '#e8f0f2').rect(x + 7, b - 21, 2, 20, '#b9c8ce').rect(x, b - 13.6, 9, 0.5, '#8697a2');
      p.rect(x + 1.4, b - 18.6, 0.8, 3.4, '#5d6b74').rect(x + 1.4, b - 11.6, 0.8, 4, '#5d6b74');
    }
    if (has('freezer')) {
      // the deep freezer stands where the little fridge did, taller, with the frost showing at the top
      const x = x0 - 3;
      p.rect(x, b - 26, 11, 25, '#f2f8fa').rect(x + 9, b - 26, 2, 25, '#b9c8ce').rect(x, b - 17.4, 11, 0.6, '#8697a2');
      p.rect(x, b - 26, 11, 2, '#2456c7').rect(x + 1.6, b - 22.6, 0.8, 3.6, '#5d6b74').rect(x + 1.6, b - 14.6, 0.8, 5, '#5d6b74');
      for (const [dx, dy] of [[5, -21], [7, -19.6], [6.2, -22.4]]) p.rect(x + dx, b + dy, 1, 1, '#7ec8ee');
    }
    if (has('samovar')) {
      const x = x0 + 9;
      p.rect(x + 1.4, b - 23.4, 4.2, 1.4, '#8a5a1c');
      p.poly([[x + 1, b - 23.4], [x, b - 26], [x + 0.4, b - 30], [x + 2, b - 31.4], [x + 5, b - 31.4], [x + 6.6, b - 30], [x + 7, b - 26], [x + 6, b - 23.4]], '#d9962a');
      p.rect(x + 1.2, b - 29.6, 1, 4.6, '#ffe6a8');
      p.rect(x + 2.4, b - 33.4, 2.2, 2, '#a5701c').oval(x + 3.5, b - 34, 1.6, 0.8, '#d9962a');
      p.line([[x + 7, b - 26.4], [x + 9.2, b - 25.6]], 0.8, '#a5701c');
    }
    if (has('tv')) {
      const x = x0 + 22;
      p.rect(x - 0.6, b - 37, 13, 9.4, '#241a26').rect(x + 0.4, b - 36, 11, 7.4, '#3f8ac0');
      // a cricket match
      p.rect(x + 0.4, b - 31.6, 11, 3, '#4fa84a').rect(x + 5, b - 32, 1.6, 3.2, '#e2cfa0').rect(x + 3, b - 33.4, 1, 2.4, '#ffffff').rect(x + 8.4, b - 33, 1, 2.4, '#ffffff').oval(x + 7, b - 34.4, 0.5, 0.5, '#e2352f');
    }
    if (has('mural')) {
      // a peacock with its tail spread
      const x = x0 + w + 3, y = b - 10;
      p.oval(x + 4, y - 3, 7.4, 7, '#1f7a5a');
      for (const [dx, dy] of [[-1.6, -5], [1, -8], [4.4, -9.2], [7.8, -8], [10, -5], [-1.8, -1], [10.4, -1]]) p.oval(x + dx, y + dy, 1.2, 1.2, C.gold).oval(x + dx, y + dy, 0.55, 0.55, '#2a4ad0');
      p.oval(x + 4, y, 2.4, 3.4, '#2a5ad0').oval(x + 4, y - 4.6, 1.4, 1.5, '#2a5ad0');
      p.poly([[x + 4.8, y - 5], [x + 6.6, y - 4.4], [x + 4.8, y - 4]], C.gold);
      for (const dx of [2.8, 4, 5.2]) p.line([[x + 4, y - 6], [x + dx, y - 8]], 0.3, C.gold);
    }
  });
}

/** Where the three windows of the hall are, and the ground they are drawn from. */
const hallWindows = (l: Layout): { y: number; xs: number[] } => {
  const left = l.stall.x - 13, right = l.stall.x + l.stall.width + 12;
  return { y: l.stall.base - 66, xs: [0, 1, 2].map((i) => left + 6 + i * ((right - left - 22) / 2)) };
};

/** Who is sitting upstairs, seen through the windows: up to three heads to each, one family to a window. */
export function paintFineFamilies(c: Ctx, l: Layout, d: number, families: readonly (readonly { skin: string; top: string; woman: boolean }[])[]): void {
  const { y, xs } = hallWindows(l);
  edged(c, d, (p) => {
    // the middle window first
    families.slice(0, 3).forEach((family, i) => {
      const x = xs[[1, 0, 2][i]];
      family.slice(0, 3).forEach((who, k) => {
        const cx = x + 5 + [0, -2.7, 2.7][k], cy = y + (k ? 8.6 : 7.4);
        p.rect(cx - 1.7, cy + 1.3, 3.4, y + 13 - cy - 1.3, who.top);
        if (who.woman) p.oval(cx, cy + 0.2, 1.8, 2, who.top);
        p.oval(cx, cy, 1.25, 1.4, who.skin);
        if (!who.woman) p.rect(cx - 1.1, cy - 1.5, 2.2, 0.8, '#241a26');
      });
    });
  });
}

/** What goes on the front of the room and over the roof: a meter and lamps, the hall upstairs, the signboard. */
export function paintFineUpper(c: Ctx, l: Layout, d: number, has: (id: string) => boolean): void {
  const { x: x0, width: w, base: b } = l.stall;
  const left = x0 - 13, right = x0 + w + 12;
  edged(c, d, (p) => {
    if (has('hall')) {
      p.rect(left, b - 72, right - left, 22.6, '#f1e2c4');
      p.rect(left - 1.5, b - 74.4, right - left + 3, 2.6, C.red);
      for (let x = left; x < right - 1; x += 4) p.rect(x, b - 75.6, 2, 1.4, C.dred);
      // three arched windows with their curtains drawn back
      for (const [i, x] of hallWindows(l).xs.entries()) {
        p.rect(x, b - 66, 10, 13, '#3a2c4a').oval(x + 5, b - 66, 5, 3.4, '#3a2c4a');
        const cloth = i === 1 ? C.teal : C.red;
        p.poly([[x, b - 68], [x + 3.6, b - 68], [x + 1.4, b - 60], [x + 2.6, b - 53], [x, b - 53]], cloth);
        p.poly([[x + 10, b - 68], [x + 6.4, b - 68], [x + 8.6, b - 60], [x + 7.4, b - 53], [x + 10, b - 53]], cloth);
      }
      p.rect(left - 1, b - 53, right - left + 2, 1, C.dwood);
      for (let x = left; x < right; x += 3) p.rect(x, b - 53, 0.7, 4, C.dwood);
    }
    if (has('signboard')) {
      const x = x0 + 4, y = b - 51;
      p.rect(x, y, 40, 9.6, C.gold).rect(x + 0.8, y + 0.8, 38.4, 8, C.dred);
      for (const [cx, col] of [[x + 6, '#1f7a5a'], [x + 34, '#1f7a5a']] as const) {
        p.oval(cx, y + 4.8, 3.4, 3, col).oval(cx, y + 5.4, 1.2, 1.8, '#2a5ad0').oval(cx, y + 3.2, 0.8, 0.8, '#2a5ad0');
        for (const dx of [-2, 0, 2]) p.oval(cx + dx, y + 2.6, 0.5, 0.5, C.gold);
      }
      // a rose between two leaves, and the lettering under it
      p.oval(x + 20, y + 3.4, 2, 2, C.pink).oval(x + 20, y + 3.4, 0.9, 0.9, '#ffd0dc').oval(x + 16.6, y + 4, 1.6, 0.8, C.green).oval(x + 23.4, y + 4, 1.6, 0.8, C.green);
      for (let i = 0; i < 12; i++) p.rect(x + 13 + i * 1.2, y + 6.4 + (i % 3 === 1 ? 0.6 : 0), 0.9, 1.4, C.white);
    }
    if (has('meter')) {
      // under a thatch the wire comes in behind the eaves
      if (has('pakka')) p.line([[left - 8, b - 62], [left + 1, b - 37]], 0.25, '#241a26');
      p.rect(left + 0.6, b - 37.6, 4, 5, '#8697a2').rect(left + 1.4, b - 36.6, 2.4, 1.6, '#f2f8fa');
      for (const x of [left + 9, right - 8]) {
        p.line([[x, b - 39], [x, b - 36.6]], 0.3, '#241a26');
        p.poly([[x - 2.2, b - 35], [x, b - 37], [x + 2.2, b - 35]], C.teal);
        p.oval(x, b - 34.4, 1.2, 1.1, '#fff2a8');
      }
    }
    if (has('generator')) {
      const x = right - 14, y = has('hall') ? b - 75.6 : b - 49;
      p.rect(x, y - 6, 10, 6, C.gold).rect(x, y - 6, 10, 1.2, C.red).rect(x + 1.2, y - 3.8, 4, 2.6, '#3a3038').rect(x + 6.6, y - 8.4, 1, 2.6, '#5d6b74').oval(x + 8, y - 2.4, 1, 1, '#3a3038');
    }
  });
}

/** The clay oven beyond the cook, with a naan coming out of it. */
export function paintFineTandoor(c: Ctx, l: Layout, d: number): void {
  const x = l.stall.x - 46, b = l.stall.base - 4;
  edged(c, d, (p) => {
    p.poly([[x, b], [x - 0.6, b - 4], [x + 1, b - 9], [x + 3, b - 11], [x + 7, b - 11], [x + 9, b - 9], [x + 10.6, b - 4], [x + 10, b]], '#c2754a');
    p.line([[x + 0.4, b - 5], [x + 9.6, b - 5]], 0.5, '#8f4424');
    p.oval(x + 5, b - 11, 2.8, 1.1, '#2a1a22').oval(x + 5, b - 11.2, 1.6, 0.6, '#ff7a1f');
    p.oval(x + 11.4, b - 8, 2.6, 1.8, '#e9c27a').oval(x + 11.8, b - 8.4, 0.6, 0.4, '#a5701c');
    p.line([[x + 11, b - 6.4], [x + 10.6, b]], 0.5, '#5d6b74');
  });
}

/** By the road: a blue P on a post, for the trucks. */
export function paintFineParking(c: Ctx, l: Layout, d: number): void {
  const x = 8, b = l.road - 1;
  edged(c, d, (p) => {
    p.rect(x - 0.6, b - 18, 1.2, 18, '#8697a2');
    p.rect(x - 5, b - 26, 10, 9, '#f2f8fa').rect(x - 4.3, b - 25.3, 8.6, 7.6, '#1f55b0');
    p.rect(x - 2, b - 24, 1.4, 5.4, '#ffffff').rect(x - 2, b - 24, 3.8, 1.2, '#ffffff').rect(x + 0.8, b - 24, 1.2, 3.4, '#ffffff').rect(x - 2, b - 21.6, 3.8, 1.2, '#ffffff');
  });
}

/** A board up the road, seen over the fields: a glass of chai as tall as a man. */
export function paintFineBillboard(c: Ctx, l: Layout, d: number): void {
  const x = Math.round(l.w * 0.07), b = l.horizon + 8;
  edged(c, d, (p) => {
    for (const dx of [3, 19]) p.rect(x + dx, b - 8, 1.2, 9, '#6b4526');
    p.rect(x, b - 24, 24, 16, C.gold).rect(x + 1, b - 23, 22, 14, C.teal);
    p.poly([[x + 4, b - 20], [x + 11, b - 20], [x + 10, b - 11], [x + 5, b - 11]], '#d9eef2').poly([[x + 4.4, b - 18], [x + 10.6, b - 18], [x + 9.8, b - 11.6], [x + 5.2, b - 11.6]], '#c57c32');
    for (const dx of [6, 8.6]) p.line([[x + dx, b - 20.6], [x + dx + 0.8, b - 22.4]], 0.4, '#ffffff');
    p.rect(x + 14, b - 19, 7, 1.6, C.white).rect(x + 14, b - 16, 6, 1.6, C.white).poly([[x + 14, b - 12.6], [x + 19, b - 12.6], [x + 19, b - 13.8], [x + 22, b - 11.8], [x + 19, b - 9.8], [x + 19, b - 11], [x + 14, b - 11]], C.gold);
  });
}
