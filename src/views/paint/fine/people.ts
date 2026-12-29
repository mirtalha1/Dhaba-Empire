// People. Each fills the same box and stands on the same spot, however finely drawn.
import { C, mix, sheet } from '../draw.ts';
import { SPRITE, type Look, type Pose } from '../people.ts';
import { edged, type Pen, type Pt } from './pen.ts';

const INK = '#2a1430';
const shade = (c: string, k = 0.28) => mix(c, '#2a1450', k);
const light = (c: string, k = 0.3) => mix(c, '#fff6dc', k);

/** `full` is how much of the chai is still in it: 1 as poured, 0 drunk. */
function glass(p: Pen, x: number, y: number, full = 1): void {
  p.poly([[x, y], [x + 3.4, y], [x + 3, y + 4.6], [x + 0.4, y + 4.6]], '#dff1f2');
  if (full > 0) {
    const top = y + 4.3 - 3.3 * full, in_ = (top - y - 1) * 0.09;
    p.poly([[x + 0.3 + in_, top], [x + 3.1 - in_, top], [x + 2.8, y + 4.3], [x + 0.6, y + 4.3]], C.tea);
    p.rect(x + 0.3 + in_, top, 2.8 - in_ * 2, 0.6, '#e6bd8a');
  }
  p.line([[x + 0.7, y + 0.4], [x + 0.9, y + 3.9]], 0.35, '#ffffff');
}

/** The matka's steel tumbler, with cold water in it. `full` is how much water is left. */
function tumbler(p: Pen, x: number, y: number, full = 1): void {
  p.poly([[x, y], [x + 3.8, y], [x + 3.4, y + 4.8], [x + 0.4, y + 4.8]], '#c3d0d6');
  p.poly([[x + 0.4, y + 0.9], [x + 0.8, y + 0.9], [x + 1.1, y + 4.3], [x + 0.7, y + 4.3]], '#f2f8fa');
  p.poly([[x + 3.1, y + 1], [x + 3.5, y + 1], [x + 3.2, y + 4.4], [x + 2.9, y + 4.4]], '#8697a2');
  if (full > 0) {
    const top = y + 4.4 - 3.2 * full;
    p.poly([[x + 0.5, top], [x + 3.3, top], [x + 3.1, y + 4.2], [x + 0.7, y + 4.2]], '#7fd0ec');
    p.rect(x + 0.5, top, 2.8, 0.5, '#c9effa');
  }
  p.rect(x - 0.2, y - 0.2, 4.2, 0.6, '#c3d0d6');
}

function hand(p: Pen, x: number, y: number, skin: string): void {
  p.oval(x, y, 1.35, 1.45, skin);
  p.oval(x + 0.35, y - 0.4, 0.7, 0.6, light(skin, 0.25));
  for (const k of [0.15, 0.75]) p.line([[x - 0.3, y + k], [x + 1, y + k + 0.15]], 0.2, shade(skin, 0.35));
}

/** An arm in its sleeve, from shoulder through elbow to wrist. */
function arm(p: Pen, pts: readonly Pt[], cloth: string, skin: string): void {
  p.line(pts, 3.1, cloth);
  p.line(pts.map(([x, y]) => [x + 0.7, y] as const), 1.1, shade(cloth, 0.2));
  p.line(pts.map(([x, y]) => [x - 0.75, y - 0.2] as const), 0.6, light(cloth, 0.22));
  const [x, y] = pts[pts.length - 1], [a, b] = pts[pts.length - 2], len = Math.hypot(x - a, y - b) || 1, dx = (x - a) / len, dy = (y - b) / len;
  p.line([[x - dx * 1.1 - dy * 1.5, y - dy * 1.1 + dx * 1.5], [x - dx * 1.1 + dy * 1.5, y - dy * 1.1 - dx * 1.5]], 0.45, shade(cloth, 0.38));
  hand(p, x + dx * 0.9, y + dy * 0.9, skin);
}

function legs(p: Pen, k: Look, step: number): void {
  const cloth = k.shal || mix(k.top, '#fff6dc', 0.22);
  // the back leg, then the front one; a walking step swings them apart and lifts one
  const swing = [[0, 0, 0, 0], [-2.2, 2.2, 0, 1.2], [0, 0, 0, 0], [1.4, -1.4, 1.2, 0]][step];
  [[-2.3, swing[0], swing[2], 0.3], [2.1, swing[1], swing[3], 0]].forEach(([x, dx, up, dim]) => {
    const col = shade(cloth, dim ? 0.2 : 0.04);
    p.poly([[x - 2.6, -10], [x + 2.6, -10], [x + 1.4 + dx, -1.6 - up], [x - 1.4 + dx, -1.6 - up]], col);
    p.line([[x - 0.9, -8.5], [x - 0.3 + dx * 0.7, -3.5 - up]], 0.35, shade(col, 0.22));
    p.line([[x + 0.9, -8.8], [x + 0.9 + dx * 0.5, -5 - up]], 0.35, light(col, 0.3));
    p.line([[x - 1.3 + dx, -2 - up], [x + 1.3 + dx, -2 - up]], 0.4, shade(col, 0.3));
    // a leather chappal with its strap
    p.poly([[x - 1.6 + dx, -1.6 - up], [x + 1.5 + dx, -1.6 - up], [x + 3 + dx, -0.7 - up], [x + 2.8 + dx, 0.1 - up], [x - 1.7 + dx, 0.1 - up]], '#6e3a22');
    p.line([[x - 1.6 + dx, -0.1 - up], [x + 2.8 + dx, -0.1 - up]], 0.4, '#3d1f14');
    p.line([[x - 0.3 + dx, -1.5 - up], [x + 1.3 + dx, -0.7 - up]], 0.45, '#b06a3a');
  });
}

function head(p: Pen, k: Look): void {
  const skin = k.skin, dark = shade(skin, 0.3), lit = light(skin, 0.22);
  const hair = k.grey ? '#d9d3d0' : '#2b1b23', strand = k.grey ? '#ffffff' : '#5a424e';
  // neck, then the skull and jaw
  p.poly([[-1.4, -21.6], [2, -21.6], [2.2, -18.6], [-1.6, -18.6]], dark);
  if (!k.f) p.poly([[-4.3, -27], [-2, -28.6], [0, -22], [-3.4, -21.6]], hair);
  p.poly([[-3.4, -28], [-1, -29.6], [2.4, -29.4], [4.3, -27.6], [4.5, -23.4], [3.7, -21.4], [2, -20.3], [-0.3, -20.6], [-2.4, -22], [-3.6, -24.5]], skin);
  p.poly([[-3.4, -27.6], [-1.6, -28.4], [-1.4, -22], [-2.4, -22], [-3.6, -24.5]], dark);
  p.oval(2.9, -23.2, 0.9, 0.7, lit);
  // ear
  p.oval(-1.7, -24.2, 1.05, 1.4, skin);
  p.oval(-1.6, -24.1, 0.5, 0.75, dark);
  // eyes: white, iris, a lid above, a brow above that
  // drawn with few pixels, an eye is one dark one: a white round it would swallow it
  const small = p.d < 2;
  for (const [x, w] of [[1.05, 0.95], [3.5, 0.68]] as const) {
    if (small) p.rect(x - 0.2, -24.9, 1 / p.d, 1 / p.d, '#2a1a1c');
    else {
      p.oval(x, -24.6, w, 0.72, '#fdf6ee');
      p.oval(x + 0.22, -24.55, Math.min(0.5, w * 0.62), 0.6, '#2a1a1c');
      p.rect(x + 0.05, -24.95, 0.25, 0.25, '#ffffff');
      p.line([[x - w, -25.1], [x, -25.45], [x + w, -25.15]], 0.3, k.f ? INK : dark);
    }
    p.line([[x - w - 0.15, -26.35], [x + 0.1, -26.8], [x + w, -26.45]], k.f ? 0.35 : 0.65, k.grey ? '#b9b0ae' : hair);
  }
  if (k.specs) {
    const rim = '#3a3040';
    if (small) p.line([[-0.2, -25.5], [4.4, -25.5]], 0.3, rim);
    else {
      for (const [x, w] of [[1.05, 1.25], [3.6, 0.95]] as const) p.line([[x - w, -25.4], [x + w, -25.4], [x + w, -23.8], [x - w, -23.8], [x - w, -25.4]], 0.22, rim);
      p.line([[2.3, -25], [2.65, -25]], 0.22, rim);
      p.line([[-0.2, -25], [-1.7, -24.8]], 0.22, rim);
    }
  }
  // nose
  p.line([[2.7, -25], [3.5, -22.9]], 0.35, dark);
  p.oval(3.55, -22.75, 0.75, 0.55, skin);
  p.line([[2.6, -22.3], [3.9, -22.3]], 0.3, dark);
  // mouth, and what grows round it
  p.line([[1.3, -21.1], [2.5, -20.85], [3.5, -21.15]], 0.4, k.f ? '#c23a50' : '#8e4034');
  if (k.f) {
    p.line([[1.6, -20.65], [3, -20.6]], 0.4, '#e0707c');
    p.oval(0.6, -22.4, 0.85, 0.55, mix(skin, '#e0605a', 0.3));
    p.oval(-1.8, -22.4, 0.45, 0.65, C.gold);
    p.rect(3.7, -22.8, 0.4, 0.4, C.gold);
    for (const x of [0.2, 3.9]) p.line([[x, -25.2], [x + (x > 2 ? 0.5 : -0.5), -25.6]], 0.25, INK);
  } else if (k.beard) {
    p.poly([[-2.6, -23.4], [-1.2, -22.2], [1.1, -21.7], [2.2, -20.5], [3.8, -21.6], [4.6, -20.2], [3.6, -18.2], [1.4, -16.8], [-0.8, -17.6], [-2.4, -20]], hair);
    p.line([[1.2, -21.15], [3.4, -21.15]], 0.4, '#a34b40');
    p.line([[1, -21.9], [2.4, -22.1], [3, -21.7], [4.4, -21.6]], 0.6, hair);
    for (const [a, b] of [[-1.4, -20.6], [0, -19.6], [1.6, -19.2], [-0.4, -18.4], [2.8, -19.4], [0.9, -20.3]]) p.line([[a, b], [a + 0.4, b + 1.1]], 0.25, strand);
  } else if (k.mush) {
    p.poly([[0.5, -21], [1.4, -22.2], [2.8, -21.9], [4, -22.3], [4.8, -21], [3.6, -21.4], [2.6, -21.15], [1.4, -21.35]], hair);
    p.line([[1.3, -21.8], [2.4, -21.7]], 0.25, strand);
  }
}

function headwear(p: Pen, k: Look): void {
  const hair = k.grey ? '#d9d3d0' : '#2b1b23', strand = k.grey ? '#ffffff' : '#5a424e';
  const u = k.dup ?? C.teal;
  if (k.f) {
    // a parting of hair, then the dupatta over the head and down the back, with its gold edge
    p.poly([[-3.6, -27.6], [-1, -29.8], [2.6, -29.5], [4.4, -27.4], [2.4, -27.9], [1, -28.4], [-1.6, -27.4], [-2.6, -25], [-3.2, -22.6]], hair);
    p.line([[1, -29.4], [-1.8, -27], [-2.9, -24]], 0.3, strand);
    p.poly([[-4.6, -28.8], [-1.2, -31.4], [2.8, -31], [4.9, -28.4], [3.6, -28.9], [0.8, -29.9], [-2.2, -28], [-3, -25], [-2.8, -21.6], [-4, -18.4], [-6, -12], [-6.4, -5.5], [-8, -6], [-7.6, -14], [-6.2, -20], [-6, -25.4]], u);
    p.line([[-4.4, -28], [-5.6, -23], [-6.6, -15], [-7.2, -7]], 0.9, shade(u, 0.3));
    p.line([[-2.6, -30], [0.6, -30.7], [3, -30.1]], 0.7, light(u, 0.4));
    p.line([[4.6, -28.3], [3.5, -28.8], [0.8, -29.8], [-2.1, -27.9], [-2.9, -25], [-2.7, -21.6], [-4, -18.2], [-5.9, -11.8], [-6.3, -5.6]], 0.5, C.gold);
    for (const [a, b] of [[-4.6, -24.6], [-5.2, -19], [-5.6, -13.6], [-6.8, -9.4], [-2.6, -29.2]]) p.oval(a, b, 0.4, 0.4, light(u, 0.6));
  } else if (k.hat === 1) {
    // a woollen pakol, rolled at the rim
    p.poly([[-4.2, -28], [-3.2, -30.4], [0.2, -31.2], [3.6, -30.4], [4.8, -28.4]], '#c9a26b');
    p.poly([[-4.6, -28.4], [5.2, -28.6], [5.4, -27.2], [-4.6, -26.8]], '#a8814e');
    p.line([[-4.4, -27.6], [5.2, -27.9]], 0.3, '#7a5a34');
    p.line([[-2.4, -30.2], [1.2, -30.7], [3, -30.1]], 0.4, '#e2c391');
  } else if (k.hat === 2) {
    // a turban wound in folds, one end hanging behind
    p.poly([[-4.4, -26.4], [-5.4, -24], [-6.8, -18.5], [-4.8, -18], [-3.8, -24]], shade(u, 0.2));
    p.line([[-5.6, -23], [-5.8, -19]], 0.4, light(u, 0.3));
    p.poly([[-4.6, -26.4], [-4.8, -29.2], [-2.4, -31.6], [1.2, -32.2], [4.2, -30.8], [5.2, -27.4], [2, -28], [-1.6, -27.2]], u);
    for (const [a, b, c, e] of [[-4.4, -28.2, 1.6, -31.6], [-2.8, -27.2, 3.8, -30.4], [0.4, -27.8, 5, -28.8]]) p.line([[a, b], [(a + c) / 2, (b + e) / 2 - 0.4], [c, e]], 0.45, shade(u, 0.34));
    p.line([[-3, -30.4], [0, -31.7], [2.6, -31.4]], 0.5, light(u, 0.45));
  } else if (k.hat === 3) {
    // a white cap, worked in holes
    p.poly([[-3.8, -27.4], [-2.8, -30], [0.2, -30.8], [3.2, -30], [4.5, -27.8]], '#fffaf0');
    p.line([[-3.8, -27.7], [4.5, -28.1]], 0.7, '#d5ccdc');
    for (let i = 0; i < 4; i++) p.oval(-2.2 + i * 1.8, -29 - (i % 2) * 0.3, 0.35, 0.35, '#b9aec6');
  } else {
    p.poly([[-3.9, -25], [-4.4, -28], [-2.4, -30.4], [1, -30.8], [3.8, -29.6], [4.6, -27], [2.8, -28], [0, -27.8], [-1.6, -26.6], [-2.6, -25]], hair);
    for (const [a, b] of [[-2.6, -29], [-0.4, -29.8], [1.8, -29.6], [-3.4, -27]]) p.line([[a, b], [a + 1.3, b - 0.5]], 0.3, strand);
  }
}

/** A plastic raincoat over the clothes, buttoned down the front, its shine showing that it is wet. */
function raincoat(p: Pen, c: string, hem: number): void {
  const dk = shade(c, 0.3), end = Math.min(hem + 1.4, -5.4);
  p.poly([[-3.4, -20.4], [3.8, -20.4], [5.8, -18.6], [5.6, -12.5], [6.6, end], [2.2, end + 0.5], [-2.2, end + 0.2], [-6.2, end], [-5.4, -12.5], [-5.8, -18.6]], c);
  p.poly([[-5.8, -18.6], [-3.6, -19.6], [-3.2, -12.5], [-4, end + 0.1], [-6.2, end], [-5.4, -12.5]], dk);
  p.line([[1.4, -19.6], [1.8, end + 0.2]], 0.4, dk);
  for (const y of [-17.4, -14.6, -11.8]) p.oval(2.6, y, 0.45, 0.45, light(c, 0.6));
  p.line([[4.4, -17.6], [4.2, -12.5], [5, end - 1]], 0.7, light(c, 0.5));
  p.line([[-6, end - 0.4], [6.4, end - 0.4]], 0.5, dk);
}

/** The hood of the raincoat, round the face and down to the shoulders. */
function hood(p: Pen, c: string): void {
  const dk = shade(c, 0.3);
  p.poly([[-5, -28.6], [-2.4, -32], [1.8, -32.6], [5, -30.4], [5.8, -27.2], [3.6, -28.6], [0.4, -29.4], [-1.8, -27.8], [-2.8, -24.6], [-2, -21.2], [0.6, -19.4], [-3.4, -18.6], [-5.6, -20.6], [-6, -25]], c);
  p.line([[-4.8, -27.4], [-5.2, -22.6], [-3.8, -19.8]], 0.8, dk);
  p.line([[-3.4, -30.4], [0, -31.8], [3, -31]], 0.6, light(c, 0.5));
  p.line([[5.6, -27.4], [3.5, -28.6], [0.4, -29.3], [-1.7, -27.7], [-2.7, -24.6], [-1.9, -21.3], [0.5, -19.6]], 0.45, dk);
}

/** A shopping bag pulled down over the head, its handles hanging by the ears. */
function shoppingBag(p: Pen, c: string, woman: boolean): void {
  const up = woman ? 1 : 0, dk = shade(c, 0.22);
  // the two bottom corners of the bag stick up like ears, which no cloth does
  p.poly([[-5.6, -25], [-6, -29.4 - up], [-7.6, -34 - up], [-3.4, -32 - up], [0, -32.2 - up], [3.6, -32 - up], [7.6, -33.6 - up], [6.2, -29.4 - up], [6.2, -27.8], [3.8, -28.8], [1, -28.2], [-1.6, -28.6], [-3.4, -26.4]], c);
  for (const [a, b, x, y] of [[-4.6, -28.6, -2, -31.4], [0, -29.4, 1.4, -32.4], [3, -29.6, 4.8, -30]] as const) p.line([[a, b - up], [x, y - up]], 0.35, dk);
  p.line([[-3.2, -31.6 - up], [-4.8, -29 - up]], 0.6, '#ffffff');
  // a shop's name in red across it
  p.line([[-1.4, -30.4 - up], [3.4, -30.6 - up]], 0.8, '#c23a50');
  p.line([[-5.4, -25.6], [-6.6, -22.8], [-5, -22.4], [-4.4, -25.4]], 0.5, c);
  p.line([[5.8, -28], [7, -25.4], [5.6, -25], [5, -27.8]], 0.5, c);
}

/** Sitting on the edge of a cot: thighs forward and shins down. How far the rest of them comes down is SAT. */
function sittingLegs(p: Pen, k: Look): void {
  const cloth = k.shal || mix(k.top, '#fff6dc', 0.22);
  for (const [x, dim] of [[-1.4, 0.22], [1.2, 0.04]]) {
    const col = shade(cloth, dim);
    p.poly([[x - 2.4, -8.4], [x + 8.4, -8], [x + 8.6, -4.6], [x - 2.4, -4.8]], col);
    p.poly([[x + 5.4, -6.4], [x + 8.6, -6.4], [x + 8.2, -1.4], [x + 6, -1.4]], col);
    p.line([[x + 0.5, -6.6], [x + 6, -6.4]], 0.35, shade(col, 0.22));
    p.poly([[x + 5.6, -1.6], [x + 8.6, -1.6], [x + 10, -0.7], [x + 9.8, 0.1], [x + 5.4, 0.1]], '#6e3a22');
    p.line([[x + 5.4, -0.1], [x + 9.8, -0.1]], 0.4, '#3d1f14');
  }
}
const SAT = 4;

function figure(p: Pen, k: Look, pose: Pose, full: number): void {
  const sits = pose === 'sit' || pose === 'sithold' || pose === 'sitsip';
  if (!sits) { body(p, k, pose, false, full); return; }
  sittingLegs(p, k);
  p.shifted(0, SAT, () => body(p, k, pose === 'sitsip' ? 'sip' : pose, true, full));
}

function body(p: Pen, k: Look, pose: Pose, seated = false, full = 1): void {
  const carry = pose.startsWith('carry');
  const step = carry || pose.startsWith('walk') ? Number(pose.slice(-1)) : 0;
  const hold = carry || pose === 'hold' || pose === 'sithold', pour = pose === 'pour' || pose === 'pour2';
  const top = k.top, dk = shade(top), lt = light(top);
  const coat = k.rain === 'coat' ? k.wet! : null;
  const sleeve = coat || k.shawl || top;
  const hem = k.f ? -6 : -7.5;
  // the arm on the far side
  if (k.rain === 'umbrella') {
    // raised, with the handle going up past the head
    arm(p, [[-4, -18], [-8.4, -15.6], [-7.8, -20.4]], shade(sleeve, 0.22), shade(k.skin, 0.2));
    p.line([[-7.5, -19], [-6.6, -34.6]], 0.7, '#3a2c3a').line([[-7.5, -19], [-7.8, -17.4], [-9, -17.6]], 0.6, '#8a5229');
  } else if (k.can) {
    // out from the body, so the can it carries is clear of it
    arm(p, [[-4, -18], [-7.6, -14.4], [-8.6, -10.8]], shade(sleeve, 0.22), shade(k.skin, 0.2));
    p.line([[-10.6, -9.6], [-8.6, -11.2], [-6.8, -9.6]], 0.5, '#5d6b74');
    p.poly([[-11.2, -9.4], [-6.2, -9.4], [-6.4, -2.8], [-11, -2.8]], '#b9c6cc');
    p.rect(-11.4, -9.8, 5.4, 1, '#8697a2').line([[-10, -8.4], [-9.9, -3.6]], 0.8, '#eef4f6').line([[-11, -5], [-6.4, -5]], 0.35, '#8697a2');
  } else if (!k.f) arm(p, [[-4, -18], [-6, -13.6], [-5.8 + (step === 1 ? 1.4 : step === 3 ? -1 : 0), -9.6]], shade(sleeve, 0.22), shade(k.skin, 0.2));
  if (k.paper) {
    p.poly([[-9.6, -17], [-4.6, -18], [-3.6, -11.4], [-8.4, -10.4]], '#f4efe2');
    for (const y of [-15.8, -14.4, -13, -11.8]) p.line([[-8.6, y + 0.5], [-5.2, y - 0.2]], 0.3, '#8a8494');
    p.line([[-8.8, -16.4], [-5.4, -17.1]], 0.7, '#4a4458');
  }
  if (!seated) legs(p, k, step);
  // the kameez, falling from the shoulders
  p.poly([[-3, -20], [3.4, -20], [5.2, -18.4], [5, -12.5], [5.9, hem], [2, hem + 0.5], [-2, hem + 0.2], [-5.6, hem], [-4.8, -12.5], [-5.2, -18.4]], top);
  p.poly([[-5.2, -18.4], [-3.4, -19.2], [-2.8, -12.5], [-3.6, hem + 0.1], [-5.6, hem], [-4.8, -12.5]], dk);
  p.line([[3.8, -17.4], [3.6, -12.5], [4.4, hem - 0.6]], 0.7, lt);
  p.line([[-1.6, -12.4], [-2, hem]], 0.35, dk);
  p.line([[1.8, -11.6], [2.4, hem]], 0.35, shade(top, 0.18));
  p.line([[-5.4, hem - 0.3], [5.7, hem - 0.3]], 0.6, k.f ? k.dup! : shade(top, 0.34));
  if (k.f) {
    for (const [a, b] of [[-2.6, -15.6], [0.4, -13.4], [2.6, -16], [-1.4, -10.4], [2.4, -9.4], [3.6, -12.6], [0, -17]]) { p.oval(a, b, 0.55, 0.55, k.dup!); p.rect(a - 0.15, b - 0.15, 0.3, 0.3, C.gold); }
    p.line([[-1.6, -19.6], [1, -18], [3, -19.6]], 0.5, C.gold);
  } else if (!k.apron) {
    // collar, placket and buttons
    p.line([[1.1, -19.4], [1.3, -13.2]], 0.35, dk);
    for (const y of [-18.2, -16.2, -14.2]) p.oval(1.85, y, 0.36, 0.36, mix(top, INK, 0.55));
    p.poly([[-1.8, -20.4], [1.2, -19.2], [3.4, -20.4], [3.2, -19], [1.2, -18.2], [-1.6, -19]], lt);
  }
  if (k.vest) {
    const v = k.vest;
    p.poly([[-3.2, -19.8], [-0.6, -19.4], [0.6, -16], [0.2, -10.4], [-5, -10.8], [-5, -18.2]], v);
    p.poly([[2.6, -19.6], [4.8, -18.4], [4.7, -10.6], [2, -10.4], [1.8, -16]], mix(v, '#ffffff', 0.14));
    p.line([[-0.6, -19.4], [0.6, -16], [0.2, -10.4]], 0.4, mix(v, INK, 0.45));
    p.line([[2.6, -19.4], [1.8, -16], [2, -10.6]], 0.4, mix(v, INK, 0.45));
    for (const y of [-15.2, -13, -11.6]) p.oval(2.6, y, 0.35, 0.35, C.gold);
    p.line([[-4, -13], [-1.6, -12.8]], 0.35, mix(v, INK, 0.5));
  }
  if (k.apron) {
    const a = k.apron;
    p.line([[-1.6, -19.8], [-1.8, -15.4]], 0.55, a);
    p.line([[3, -19.8], [3.2, -15.4]], 0.55, a);
    p.poly([[-2.6, -15.8], [4, -15.8], [4.6, -7], [-3.2, -7]], a);
    p.rect(-2.6, -15.8, 6.6, 0.8, C.white);
    p.line([[-4.6, -13], [4.4, -13]], 0.55, shade(a, 0.3));
    p.poly([[-0.6, -11.8], [2.8, -11.8], [2.5, -9.2], [-0.3, -9.2]], shade(a, 0.22));
    p.line([[-0.6, -11.8], [2.8, -11.8]], 0.35, light(a, 0.35));
    // a checked cloth over the shoulder, for the hot handle
    p.poly([[-4.8, -19.4], [-2, -20], [-2.4, -13.6], [-4.8, -14]], '#e9e2cf');
    for (const y of [-18, -16, -14.6]) p.line([[-4.8, y], [-2.2, y - 0.3]], 0.4, C.teal);
  }
  if (k.shawl) {
    const u = k.shawl, ud = shade(u, 0.3);
    p.poly([[-3, -20.4], [3.4, -20.2], [5.6, -18], [2, -17.2], [-0.8, -17.8], [-2.4, -10], [-6.2, -9.4], [-5.8, -18.4]], u);
    p.line([[-4.6, -18.6], [-4.4, -10.4]], 0.8, ud);
    p.line([[-3, -19.6], [1, -18.8], [4.8, -18.4]], 0.5, light(u, 0.3));
    p.line([[-6, -11], [-2.4, -11.6]], 0.6, C.gold);
    for (let x = -5.8; x < -2.4; x += 0.9) p.line([[x, -9.6], [x - 0.2, -8.2]], 0.35, ud);
  }
  if (coat) raincoat(p, coat, hem);
  head(p, k);
  headwear(p, k);
  if (coat) hood(p, coat);
  if (k.rain === 'bag') shoppingBag(p, k.wet!, !!k.f);
  // the near arm, in front of everything
  const swing = step === 1 ? -1.6 : step === 3 ? 1.6 : 0;
  if (pose === 'pawa') {
    // the measure lifted out full, held by its long handle
    arm(p, [[4, -17.8], [9.6, -18], [11.4, -23]], sleeve, k.skin);
    p.line([[12, -19.4], [12.4, -25.6], [11.2, -26.6]], 0.8, '#8697a2');
    p.poly([[8.4, -20.8], [12.4, -20.8], [12, -16.4], [8.8, -16.4]], '#aebbc3');
    p.oval(10.4, -20.8, 2, 0.6, '#eef4f6');
    p.oval(10.4, -20.8, 1.4, 0.35, C.tea);
    p.line([[9.2, -19.8], [9.4, -17.2]], 0.55, '#eef4f6');
    p.line([[8.6, -18.4], [12.2, -18.4]], 0.3, '#8697a2');
  } else if (pour) {
    // poured from a height into the glass standing on the table, the way it is done
    arm(p, [[4, -17.8], [9.8, -19.4], [12.2, -24.2]], sleeve, k.skin);
    p.line([[11.4, -22.4], [13.2, -26.8], [12.2, -27.9]], 0.8, '#8697a2');
    p.poly([[7.2, -20.6], [9.2, -24], [12.2, -22.2], [10.2, -18.8]], '#aebbc3');
    p.line([[7.3, -20.7], [9.2, -23.8]], 0.55, '#eef4f6');
    p.line([[9.8, -20.4], [11.2, -22.6]], 0.3, '#8697a2');
    // the chai falls in a stream that never quite hangs still
    const bend = pose === 'pour' ? 0.45 : -0.15;
    p.line([[7.4, -20.6], [7.5 + bend, -17.6], [7.6, -13]], 0.95, C.tea);
    p.line([[7.3 + bend, -19], [7.5 + bend, -15]], 0.3, '#e6bd8a');
    for (const [x, y] of pose === 'pour' ? [[6.3, -14.4], [9, -15]] : [[6.6, -15.4], [8.8, -14]]) p.oval(x, y, 0.4, 0.4, '#e6bd8a');
  } else if (pose === 'wash' || pose === 'wash2') {
    // both hands down in the tub, turning a glass round
    arm(p, pose === 'wash' ? [[4, -17.8], [6.6, -13], [9.4, -10.6]] : [[4, -17.8], [7.4, -13.8], [10.6, -11.6]], sleeve, k.skin);
  } else if (pose === 'sip') {
    // the glass at the lips, tipped by the hand under it
    arm(p, [[4, -17.8], [7.4, -16], [6.4, -19.4]], sleeve, k.skin);
    glass(p, 3.2, -22.4, full);
    for (const y of [-20.2, -19]) p.line([[4.4, y], [6.6, y + 0.1]], 0.75, k.skin);
    if (k.f) p.line([[6.6, -18.6], [7.4, -17.2]], 0.4, C.gold);
  } else if (pose === 'wsip') {
    // the steel tumbler from the matka at the lips
    arm(p, [[4, -17.8], [7.4, -16], [6.4, -19.4]], sleeve, k.skin);
    tumbler(p, 3.2, -22.4, 1);
    for (const y of [-20.2, -19]) p.line([[4.4, y], [6.6, y + 0.1]], 0.75, k.skin);
    if (k.f) p.line([[6.6, -18.6], [7.4, -17.2]], 0.4, C.gold);
  } else if (pose === 'whold') {
    // the tumbler held down in front, between sips
    arm(p, [[4, -17.8], [4.8, -13.2], [8.2, -13.6]], sleeve, k.skin);
    tumbler(p, 8.4, -16.8, 1);
    for (const y of [-14.6, -13.4]) p.line([[9.2, y], [10, y + 0.1]], 0.75, k.skin);
    if (k.f) for (const x of [6.4, 7.2]) p.line([[x, -14.8], [x + 0.2, -12.4]], 0.4, C.gold);
  } else if (hold || pose === 'give') {
    arm(p, [[4, -17.8], [4.8, -13.2], [8.2, -13.6]], sleeve, k.skin);
    // one handing a glass over has it drawn by itself, so that it can be full, rinsed or gone
    if (hold) glass(p, 8.4, -16.8, full);
    // round an empty glass the fingers stay at its side, or they would look like chai in it
    for (const y of [-14.6, -13.4]) p.line([[9.2, y], [full > 0 ? 11 : 9.7, y + 0.1]], 0.75, k.skin);
    if (k.f) for (const x of [6.4, 7.2]) p.line([[x, -14.8], [x + 0.2, -12.4]], 0.4, C.gold);
  } else {
    arm(p, [[4.2, -18], [5.6, -13.4], [5.2 + swing, -9.4]], sleeve, k.skin);
    if (k.f) for (const y of [-10.6, -11.4]) p.line([[4 + swing * 0.8, y], [6.4 + swing * 0.8, y + 0.2]], 0.4, C.gold);
  }
}

/** One person in one pose, facing right, with `d` pixels to each unit of the street. `full` is what is left in a glass they hold. */
export function paintFinePerson(look: Look, pose: Pose, d: number, full = 1): HTMLCanvasElement {
  const out = sheet(SPRITE.w * d, SPRITE.h * d);
  edged(out.getContext('2d')!, d, (p) => figure(p, look, pose, full), Math.round(SPRITE.footX * d) / d, Math.round(SPRITE.footY * d) / d);
  return out;
}

export function paintFineFlask(d: number): HTMLCanvasElement {
  const out = sheet(7 * d, 10 * d);
  edged(out.getContext('2d')!, d, (p) => {
    p.poly([[1, 3.4], [2, 2.8], [5, 2.8], [6, 3.4], [6, 8.6], [5.4, 9.2], [1.6, 9.2], [1, 8.6]], C.teal);
    p.line([[1.8, 3.6], [1.8, 8.4]], 0.6, '#5fd0cc');
    p.rect(5, 3.4, 0.8, 5.4, C.dteal);
    p.rect(2, 1, 3, 1.8, C.steel);
    p.rect(2, 1, 0.7, 1.8, '#ffffff');
    p.rect(1, 6, 5, 0.9, C.gold);
    p.line([[1.4, 3], [3.5, 0.6], [5.6, 3]], 0.35, C.steel);
  });
  return out;
}

/** A child sitting on the ground with a slate on their knees, facing right. The box is 14 by 16, feet at (7, 14). */
export const CHILD = { w: 14, h: 16, footX: 7, footY: 14 } as const;
export function paintFineChild(top: string, skin: string, girl: boolean, up: boolean, d: number): HTMLCanvasElement {
  const out = sheet(CHILD.w * d, CHILD.h * d);
  edged(out.getContext('2d')!, d, (p) => {
    // crossed legs, then the shirt
    p.oval(0.4, -1.4, 4.6, 1.6, mix(top, INK, 0.3));
    p.poly([[-2.4, -7.2], [2, -7.2], [3, -1.6], [-3.4, -1.6]], top);
    p.oval(0, -9.2, 2.7, 2.7, skin);
    p.poly([[-2.8, -9.2], [-2.6, -11.4], [0, -12.4], [2.4, -11.4], [2.8, -10], [0.4, -10.8], [-1.6, -9.8], [-2.2, -7.6]], '#2b1b23');
    // a plait down the back, tied with a red ribbon
    if (girl) p.line([[-2.2, -8.4], [-3.4, -4.6]], 1.2, '#2b1b23').rect(-4.2, -4.6, 1.6, 1.2, '#d1384a');
    p.rect(0.6, -9.4, 0.7, 0.8, '#2a1a1c').rect(2, -9.4, 0.5, 0.8, '#2a1a1c');
    // the slate, and a hand that writes or holds it up
    const y = up ? -7 : -4.6;
    p.rect(1.4, y, 5, 3.6, '#2e3238').rect(1.4, y, 5, 0.5, '#b98a50').rect(2.4, y + 1.2, 2.6, 0.45, '#f4efe2').rect(2.4, y + 2.3, 1.6, 0.45, '#f4efe2');
    p.line([[-1, -5.6], [1.6, y + 2.6]], 0.9, mix(top, '#ffffff', 0.15));
    p.oval(1.7, y + 2.7, 0.8, 0.8, skin);
  }, CHILD.footX, CHILD.footY);
  return out;
}

/** A child on the way to school, in uniform with a satchel, walking right. The box and feet are as for a sitting child. */
export function paintFineScholar(skin: string, girl: boolean, step: 0 | 1, d: number): HTMLCanvasElement {
  const out = sheet(CHILD.w * d, CHILD.h * d);
  edged(out.getContext('2d')!, d, (p) => {
    const trousers = girl ? '#f4f1e8' : '#3f4a63';
    for (const [x, lift] of [[-1.6, step ? 1.6 : -1.6], [1, step ? -1.6 : 1.6]] as const) p.line([[x * 0.5, -3.6], [x + lift * 0.6, -0.6]], 1.3, trousers).rect(x + lift * 0.6 - 0.7, -0.8, 1.8, 0.9, '#2b1b23');
    // the shirt, or the kameez with its sash, and the satchel on the back
    p.poly([[-2, -8.4], [2, -8.4], [girl ? 3 : 2.2, -3.2], [girl ? -3 : -2.2, -3.2]], girl ? '#4f7fb8' : '#f4f1e8');
    if (girl) p.line([[-1.8, -8], [1.8, -4.6]], 0.8, '#f4f1e8');
    p.rect(-4.2, -7.8, 2.6, 3.6, '#8a4a2a').rect(-4.2, -7.8, 2.6, 0.9, '#b98a50');
    p.oval(0, -10.4, 2.5, 2.5, skin);
    p.poly([[-2.6, -10.4], [-2.4, -12.4], [0, -13.4], [2.2, -12.4], [2.6, -11.2], [0.2, -12], [-1.6, -11], [-2, -9]], '#2b1b23');
    if (girl) p.line([[-2, -9.6], [-3.2, -7]], 1.1, '#2b1b23').rect(-4, -7.2, 1.4, 1, '#d1384a');
    p.rect(0.6, -10.6, 0.7, 0.8, '#2a1a1c');
  }, CHILD.footX, CHILD.footY);
  return out;
}

/** The top of an umbrella. The box is 22 by 9; its handle meets it at (5.4, 7.4). */
export const BROLLY = { w: 22, h: 9, handleX: 5.4, handleY: 7.4 } as const;
export function paintFineBrolly(col: string, d: number): HTMLCanvasElement {
  const out = sheet(BROLLY.w * d, BROLLY.h * d);
  edged(out.getContext('2d')!, d, (p) => {
    p.poly([[0.6, 7.2], [2.6, 3.6], [6.4, 1.6], [11, 1], [15.6, 1.6], [19.4, 3.6], [21.4, 7.2], [17.8, 6.2], [14.6, 7.4], [11, 6.2], [7.4, 7.4], [4.2, 6.2]], col);
    for (const x of [4.2, 11, 17.8]) p.line([[11, 1.2], [(11 + x) / 2, 3], [x, 6.2]], 0.3, shade(col, 0.4));
    p.line([[3.6, 4], [7, 2.4], [10, 1.9]], 0.6, light(col, 0.35));
    p.rect(10.6, 0, 0.8, 1.2, '#3a2c3a');
  }, 0, 0);
  return out;
}
