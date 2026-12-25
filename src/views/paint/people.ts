// People, carried over from the current game: drawn large, then a few rows and columns are taken out.
import { C, mix, outlined, sheet, type Ctx } from './draw.ts';
import { makeRng } from '../../rules/rng.ts';

export interface Look {
  skin: string;
  top: string;
  f?: boolean;
  dup?: string;
  hat?: number;
  beard?: boolean;
  grey?: boolean;
  shawl?: string | false;
  mush?: boolean;
  vest?: string | false;
  shal?: string;
  apron?: string;
  specs?: boolean;
}

export type Pose = 'stand' | 'walk0' | 'walk1' | 'walk2' | 'walk3' | 'sit' | 'hold' | 'sithold' | 'pour';

export const SPRITE = { w: 36, h: 38, footX: 15, footY: 35 } as const;
const KURTA = ['#e9e2cf', '#7fa6c9', '#5d8a62', '#b9a5d6', '#c98f4e', '#6d7886', '#d5c7a1', '#3f6d8c', '#d9738d', '#e2a23b'];

/** The same number always gives the same person. */
export function lookFor(seed: number, f: boolean): Look {
  const r = makeRng(seed);
  const pickOf = <T>(list: readonly T[]): T => list[Math.floor(r() * list.length)];
  return {
    skin: pickOf(C.skin), top: pickOf(KURTA), f,
    dup: pickOf([C.pink, C.gold, C.teal, C.red, '#8e5bd0']),
    hat: f ? 0 : r() < 0.45 ? 1 + Math.floor(r() * 3) : 0,
    beard: !f && r() < 0.5, grey: r() < 0.2,
    shawl: !f && r() < 0.45 && pickOf([C.dred, '#54607a', '#4b6b44']),
    mush: r() < 0.6,
    vest: !f && r() < 0.35 && pickOf(['#4a3550', '#5a3a24', '#26485a', '#6b2a3a']),
    shal: r() < 0.5 ? '#f3ead6' : undefined,
  };
}

export const KEEPER: Look = { skin: C.skin[0], top: '#fff3df', apron: C.red, hat: 0, mush: true };

const { w: SW, h: SH, footX: FX, footY: FY } = SPRITE;

function figure(c: Ctx, k: Look, step: number, sit: boolean, hold: boolean, raise: boolean): void {
    const F = (x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(FX + x, FY + y, w, h); }, ink = '#1c1226', dk = mix(k.top, '#2a1450', .32), lt = mix(k.top, '#fff6dc', .3), sh = mix(k.shal || k.top, '#fff6dc', .22), shd = mix(sh, '#2a1450', .25), sk = k.skin, skd = mix(sk, '#5a1f30', .32), skl = mix(sk, '#ffe2b8', .3), hair = k.grey ? '#dcd6d2' : '#2a1a22', hl = k.grey ? '#ffffff' : '#57404a';
    const bob = step % 2 ? -1 : 0, d = sit ? 2 : bob;
    if (!sit) { const [a, b, ua, ub] = [[0, 0, 0, 0], [-2, 2, 0, 1], [0, 0, 0, 0], [1, -1, 1, 0]][step]!; F(-4 + a, -6, 4, 5 - ua, shd); F(1 + b, -6, 4, 5 - ub, sh); F(-4 + a, -1 - ua, 5, 1, '#5a2d1c'); F(1 + b, -1 - ub, 5, 1, '#6e3a22'); }
    const n = sit ? 7 : k.f ? 11 : 10;
    F(-4, -16 + d, 8, 1, k.top); F(-5, -15 + d, 10, n, k.top); F(-5, -15 + d, 2, n, dk); F(3, -15 + d, 1, n - 2, lt); F(-5, -16 + d + n, 10, 1, k.f ? k.dup! : dk); if (!k.f && !k.apron) { F(0, -15 + d, 1, 5, dk); F(-1, -16 + d, 3, 1, lt); }
    if (k.f) for (let i = 0; i < 4; i++) F(-3 + i * 2, -9 + d + i % 2 * 2, 1, 1, k.dup!);
    if (k.vest) { F(-5, -15 + d, 4, n - 2, k.vest); F(2, -15 + d, 3, n - 2, mix(k.vest, '#ffffff', .14)); F(-5, -15 + d, 1, n - 2, mix(k.vest, ink, .4)); }
    if (k.apron) { F(-3, -12 + d, 7, n - 4, k.apron); F(-3, -12 + d, 7, 1, C.white); F(-2, -15 + d, 1, 3, k.apron); F(2, -15 + d, 1, 3, k.apron); F(-1, -9 + d, 3, 2, mix(k.apron!, ink, .22)); }
    if (sit) { F(-4, -9, 9, 3, sh); F(-4, -7, 9, 1, shd); F(2, -7, 3, 6, sh); F(5, -8, 2, 7, shd); F(2, -1, 4, 1, '#6e3a22'); F(6, -1, 3, 1, '#5a2d1c'); }
    // head: three quarter view with both eyes
    F(-1, -17 + d, 4, 2, skd); F(-4, -25 + d, 8, 8, sk); F(-4, -25 + d, 2, 8, skd); F(2, -23 + d, 2, 2, skl); F(4, -21 + d, 1, 2, sk); F(-3, -21 + d, 1, 2, skd);
    F(0, -22 + d, 1, 2, ink); F(3, -22 + d, 1, 2, ink); F(0, -23 + d, 2, 1, hair); F(3, -23 + d, 1, 1, hair); F(1, -20 + d, 2, 1, skd);
    if (k.beard) { F(-3, -20 + d, 2, 3, hair); F(-2, -19 + d, 6, 3, hair); F(-1, -16 + d, 4, 1, hair); F(1, -18 + d, 2, 1, '#a34b40'); F(-2, -19 + d, 1, 2, hl); }
    else { F(1, -18 + d, 2, 1, k.f ? '#c23a50' : '#8e4034'); if (!k.f && k.mush) F(0, -19 + d, 4, 1, hair); if (k.f) { F(-1, -20 + d, 1, 1, '#e07a6a'); F(-3, -19 + d, 1, 2, C.gold); } }
    if (k.f) { F(-4, -26 + d, 8, 2, hair); F(-3, -25 + d, 3, 1, hl); const u = k.dup!, ud = mix(u, '#2a1450', .3), ul = mix(u, '#ffffff', .35); F(-5, -28 + d, 8, 2, u); F(-6, -26 + d, 3, 9, u); F(-6, -26 + d, 1, 9, ud); F(-4, -28 + d, 5, 1, ul); F(-6, -17 + d, 10, 3, u); F(-6, -15 + d, 10, 1, ud); F(-6, -14 + d, 3, sit ? 6 : 9, u); F(-6, -14 + d, 1, sit ? 6 : 9, ud); F(-6, -6 + d + (sit ? -3 : 0), 3, 1, C.gold); }
    else if (k.hat === 1) { F(-4, -26 + d, 2, 5, hair); F(-5, -27 + d, 10, 3, '#a8814e'); F(-5, -25 + d, 10, 1, '#7a5a34'); F(-4, -29 + d, 8, 2, '#c9a26b'); F(-3, -29 + d, 5, 1, '#e2c391'); }
    else if (k.hat === 2) { const u = k.dup!, ud = mix(u, '#2a1450', .35), ul = mix(u, '#ffffff', .35); F(-5, -29 + d, 10, 5, u); F(-4, -31 + d, 8, 2, u); F(-4, -31 + d, 5, 1, ul); for (let i = 0; i < 3; i++) F(-4 + i * 3, -28 + d + i % 2, 3, 1, ud); F(-5, -25 + d, 10, 1, ud); F(-7, -26 + d, 2, 8, u); F(-7, -26 + d, 1, 8, ud); }
    else if (k.hat === 3) { F(-4, -26 + d, 2, 5, hair); F(-4, -28 + d, 8, 3, '#fffaf0'); F(-4, -26 + d, 8, 1, '#cfc6d4'); for (let i = 0; i < 4; i++) F(-3 + i * 2, -27 + d, 1, 1, '#b9aec6'); }
    else { F(-4, -28 + d, 8, 3, hair); F(-5, -26 + d, 3, 5, hair); F(3, -27 + d, 2, 2, hair); F(-2, -28 + d, 4, 1, hl); }
    if (k.shawl) { const u = k.shawl, ud = mix(u, '#1c1226', .3); F(-6, -16 + d, 11, 3, u); F(-6, -13 + d, 4, sit ? 5 : 8, u); F(-6, -13 + d, 1, sit ? 5 : 8, ud); F(-6, -14 + d, 11, 1, mix(u, '#ffffff', .25)); for (let i = 0; i < 2; i++) F(-6 + i * 2, -5 + d - (sit ? 3 : 0), 1, 2, ud); }
    if (k.specs) { F(-1, -23 + d, 6, 1, '#3a3040'); F(-1, -22 + d, 1, 2, '#3a3040'); F(2, -22 + d, 1, 1, '#3a3040'); } 
    // arms
    const slv = k.shawl || k.top, sd = mix(slv, '#2a1450', .28); if (!k.f && !k.shawl) F(-6, -14 + d, 2, 6, dk);
    if (raise) { F(3, -14 + d, 4, 3, slv); F(3, -12 + d, 4, 1, sd); F(6, -17 + d, 2, 4, slv); F(5, -19 + d, 2, 2, sk); } else if (hold) { F(3, -14 + d, 3, 4, slv); F(4, -11 + d, 4, 2, slv); F(4, -10 + d, 4, 1, sd); F(8, -11 + d, 2, 2, sk); } else { F(4, -14 + d, 2, 6, slv); F(5, -14 + d, 1, 6, sd); F(4, -8 + d, 2, 2, sk); }
    const X = raise ? 5 : 8, Y = (raise ? -23 : -15) + d;
    if (hold) { F(X, Y, 4, 5, '#eefaf8'); F(X, Y + 1, 4, 3, C.tea); F(X, Y + 1, 1, 3, '#dba06a'); }
}

function slim(c: Ctx, k: Look, step: number, sit: boolean, hold: boolean, raise: boolean): void {
  const a = sheet(SW, SH);
  figure(a.getContext('2d')!, k, step, sit, hold, raise);
  const d = sit ? 2 : step % 2 ? -1 : 0;
  const rows = [-24 + d, -20 + d, -13 + d, -8 + d, sit ? -5 : -4].map((y) => FY + y);
  const cols = [FX - 2, FX + 1];
  let to = SH - 1;
  for (let y = SH - 1; y >= 0; y--) {
    if (rows.includes(y)) continue;
    let x0 = 0;
    for (const [end, shift] of [[cols[0], 1], [cols[1], 0], [SW, -1]]) {
      if (end > x0) c.drawImage(a, x0, y, end - x0, 1, x0 + shift, to, end - x0, 1);
      x0 = end + 1;
    }
    to--;
  }
}

/** One person in one pose, facing right. */
export function paintPerson(look: Look, pose: Pose): HTMLCanvasElement {
  const step = pose.startsWith('walk') ? Number(pose[4]) : 0;
  const sit = pose === 'sit' || pose === 'sithold';
  return outlined(SW, SH, (c) => slim(c, look, step, sit, pose === 'hold' || pose === 'sithold', pose === 'pour'));
}

/** A small steel flask of chai, to carry away. */
export function paintFlask(): HTMLCanvasElement {
  return outlined(7, 10, (c) => {
    c.fillStyle = C.teal; c.fillRect(1, 3, 5, 6);
    c.fillStyle = C.steel; c.fillRect(2, 1, 3, 2); c.fillRect(1, 5, 5, 1); c.fillRect(2, 3, 1, 2);
  });
}
