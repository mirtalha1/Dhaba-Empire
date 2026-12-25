// Road traffic, carried over from the current game. Each is painted facing right.
import { C, R, mix, oval, outlined, type Ctx } from './draw.ts';

export type Ride = 'truck0' | 'truck1' | 'truck2' | 'truck3' | 'rickshaw' | 'bike';
/** w and h of each picture, and how many logical pixels it covers in a second. */
export const RIDES: Record<Ride, { w: number; h: number; speed: number }> = {
  truck0: { w: 82, h: 60, speed: 26 }, truck1: { w: 82, h: 60, speed: 24 }, truck2: { w: 82, h: 60, speed: 28 }, truck3: { w: 82, h: 60, speed: 22 },
  rickshaw: { w: 40, h: 34, speed: 34 }, bike: { w: 36, h: 34, speed: 46 },
};

const PAINT = [[C.red, C.gold, C.teal, C.pink], ['#1f7f4a', C.gold, C.pink, C.red], ['#2456c7', C.gold, C.red, C.pink], ['#e0681a', '#ffe06b', C.dteal, C.red]];
const flower = (c: Ctx, x: number, y: number, a: string, b: string): void => { R(c, x + 1, y, 1, 3, a); R(c, x, y + 1, 3, 1, a); R(c, x + 1, y + 1, 1, 1, b); };
function band(c: Ctx, x: number, y: number, w: number, a: string, b: string, d: string): void {
  R(c, x, y, w, 5, C.dred);
  for (let i = 0; i < w; i++) {
    const k = i % 6, h = k < 3 ? k : 5 - k;
    R(c, x + i, y + 2 - h, 1, 1 + h * 2, Math.floor(i / 6) % 2 ? a : b);
    if (k === 0 || k === 5) R(c, x + i, y + 2, 1, 1, d);
  }
}

function paintTruck(c: Ctx, x: number, y: number, p: number, roll: number): void {
    x = Math.round(x); y = Math.round(y); const [a, b, d, e] = PAINT[p % 4], da = mix(a, '#1c1226', .3), F = (i: number, j: number, w: number, h: number, k: string) => R(c, x + i, y + j, w, h, k);
    F(0, -42, 50, 32, a); F(0, -42, 50, 2, b); F(0, -12, 50, 2, b); F(0, -10, 78, 4, '#2c2733'); for (let i = 0; i < 8; i++) { F(1 + i * 6, -45, 4, 3, i % 2 ? d : e); F(2 + i * 6, -46, 2, 1, b); F(2 + i * 6, -44, 2, 1, C.white); } F(0, -40, 1, 28, da); F(48, -40, 2, 28, da);
    for (let i = 0; i < 3; i++) { const X = 2 + i * 16, col = [d, '#f8f0dc', e][i]; F(X, -38, 14, 17, b); F(X + 1, -37, 12, 15, col); if (i === 1) { F(X + 4, -33, 3, 7, C.blue); F(X + 6, -35, 2, 3, C.blue); F(X + 8, -34, 1, 1, b); F(X + 2, -28, 4, 4, C.green); F(X + 1, -26, 3, 3, C.teal); F(X + 2, -25, 1, 1, C.gold); F(X + 9, -26, 1, 3, C.green); flower(c, x + X + 8, y - 29, C.red, b); } else { flower(c, x + X + 2, y - 35, C.white, C.red); flower(c, x + X + 8, y - 35, b, C.red); F(X + 5, -32, 4, 4, C.white); F(X + 6, -31, 2, 2, C.red); flower(c, x + X + 2, y - 27, b, C.red); flower(c, x + X + 8, y - 27, C.white, C.red); } }
    band(c, x, y - 19, 50, b, C.white, d);
    // the taj, the crown over the cab
    F(46, -52, 27, 12, da); F(47, -51, 25, 8, d); F(46, -53, 27, 1, b); for (let i = 0; i < 5; i++) { F(48 + i * 5, -50, 3, 5, i % 2 ? b : C.pink); F(49 + i * 5, -49, 1, 3, C.white); F(47 + i * 5, -55, 3, 2, i % 2 ? C.pink : b); F(48 + i * 5, -56, 1, 1, C.white); } F(46, -43, 27, 2, b);
    F(50, -41, 20, 31, a); F(53, -38, 14, 11, '#233246'); F(54, -37, 12, 5, '#7fc3d8'); F(60, -38, 1, 11, da); F(56, -34, 6, 7, C.skin[1]); F(56, -34, 2, 7, '#8a5232'); F(55, -36, 7, 3, C.gold); F(55, -34, 7, 1, C.dgold); F(60, -31, 1, 2, C.ink); F(58, -29, 4, 1, '#20161c'); F(55, -28, 8, 1, C.white); F(54, -38, 12, 1, e); for (let i = 0; i < 5; i++) F(54 + i * 3, -37, 1, 2, i % 2 ? b : C.white);
    F(51, -25, 18, 2, b); F(52, -21, 16, 9, da); flower(c, x + 55, y - 18, b, C.white); flower(c, x + 61, y - 18, C.pink, b);
    F(70, -25, 9, 15, a); F(70, -25, 9, 2, b); F(77, -21, 2, 9, C.steel); F(75, -20, 2, 3, C.gold); F(70, -10, 11, 3, C.steel);
    for (let i = 0; i < 25; i++) F(2 + i * 3, -7 + (i % 2), 1, 3 + (i + Math.floor(roll * 6)) % 2, C.steel);
    for (const wx of [12, 28, 66]) { for (let j = -6; j <= 6; j++) { const q = Math.round(Math.sqrt(40 - j * j)); F(wx - q, -6 + j, q * 2, 1, '#1b1820'); } F(wx - 3, -9, 6, 6, b); F(wx - 2, -8, 4, 4, e); const m = Math.floor(roll * 8) % 2; F(wx - 1, m ? -9 : -7, 2, m ? 6 : 2, C.white); }
}

function paintRickshaw(c: Ctx): void {
  const F = (x: number, y: number, w: number, h: number, k: string) => R(c, 3 + x, 34 + y, w, h, k); F(2, -24, 24, 4, '#2a2030'); F(4, -26, 19, 2, '#443650'); F(2, -20, 20, 14, '#0f8a5f'); F(2, -12, 32, 6, '#0f8a5f'); F(5, -19, 12, 8, '#241a2c'); F(8, -18, 5, 6, C.skin[0]); F(7, -20, 7, 3, C.pink); F(22, -21, 2, 10, '#e8c04a'); F(24, -20, 6, 8, '#a9dcea'); F(25, -19, 2, 4, '#fff'); F(30, -16, 4, 6, '#0f8a5f'); F(33, -12, 2, 3, '#fff3b0'); band(c, 5, 25, 20, C.gold, C.white, C.red); F(3, -5, 30, 2, C.gold); for (const X of [8, 29]) { oval(c, 3 + X, 30, 4, 4, '#1b1820'); oval(c, 3 + X, 30, 1, 1, C.steel); }
}

function paintBike(c: Ctx): void {
  const F = (x: number, y: number, w: number, h: number, k: string) => R(c, 3 + x, 34 + y, w, h, k); for (const X of [5, 24]) { oval(c, 3 + X, 29, 5, 5, '#1b1820'); oval(c, 3 + X, 29, 3, 3, '#8a8494'); oval(c, 3 + X, 29, 1, 1, '#1b1820'); } F(6, -10, 16, 3, '#443650'); F(12, -13, 9, 4, C.red); F(13, -13, 6, 1, C.pink); F(2, -13, 11, 2, '#2a2030'); F(22, -17, 2, 10, C.steel); F(20, -18, 4, 1, '#2a2030'); F(25, -14, 2, 3, '#fff3b0'); F(12, -23, 7, 10, '#f3ead6'); F(12, -23, 2, 10, '#c9b99a'); F(17, -20, 5, 2, '#f3ead6'); F(15, -11, 3, 8, '#f3ead6'); F(13, -31, 7, 7, '#d8322e'); F(17, -29, 3, 3, C.skin[1]); F(4, -21, 7, 8, '#8e5bd0'); F(5, -29, 6, 7, C.skin[2]); F(3, -30, 6, 9, C.pink); F(0, -25, 4, 3, C.pink); F(9, -27, 1, 1, C.ink); F(6, -12, 5, 5, '#8e5bd0');
}

export function paintRide(ride: Ride): HTMLCanvasElement {
  const { w, h } = RIDES[ride];
  return outlined(w, h, (c) => {
    if (ride === 'rickshaw') paintRickshaw(c);
    else if (ride === 'bike') paintBike(c);
    else paintTruck(c, 1, 58, Number(ride.slice(5)), 0);
  });
}
