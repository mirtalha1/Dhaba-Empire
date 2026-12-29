// Road traffic, drawn finely: painted trucks, a rickshaw, a motorbike, the school van and the town's ambulance.
// Each faces right and fills its box in ../vehicles.ts.
import { C, mix, sheet, type Ctx } from '../draw.ts';
import { RIDES, type Ride } from '../vehicles.ts';
import { edged, type Pen } from './pen.ts';

const STEEL = '#c3d0d6', STEEL_D = '#8697a2', STEEL_L = '#f2f8fa', TYRE = '#1b1820', GLASS = '#7fc3d8';
/** Body, trim, and two colours for the pictures. */
const PAINT = [[C.red, C.gold, C.teal, C.pink], ['#1f7f4a', C.gold, C.pink, C.red], ['#2456c7', C.gold, C.red, C.pink], ['#e0681a', '#ffe06b', C.dteal, C.red]] as const;

function wheel(p: Pen, x: number, y: number, r: number, hub: string, cap: string): void {
  p.oval(x, y, r, r, TYRE);
  p.oval(x, y, r * 0.66, r * 0.66, '#4a4552');
  p.oval(x, y, r * 0.56, r * 0.56, hub);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    p.line([[x, y], [x + Math.cos(a) * r * 0.52, y + Math.sin(a) * r * 0.52]], 0.35, cap);
  }
  p.oval(x, y, r * 0.22, r * 0.22, STEEL_L);
  p.line([[x - r * 0.75, y - r * 0.45], [x - r * 0.3, y - r * 0.82]], 0.5, '#5a5564');
}

function flower(p: Pen, x: number, y: number, r: number, petal: string, heart: string): void {
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    p.oval(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.62, r * 0.62, petal);
  }
  p.oval(x, y, r * 0.6, r * 0.6, heart);
}

/** A strip of painted diamonds, the way the trucks edge everything. */
function diamonds(p: Pen, x: number, y: number, w: number, a: string, b: string): void {
  p.rect(x, y, w, 4.4, C.dred);
  for (let i = 0; i + 5 <= w; i += 5) {
    const X = x + i, mid = y + 2.2;
    p.poly([[X, mid], [X + 2.5, mid - 2], [X + 5, mid], [X + 2.5, mid + 2]], (i / 5) % 2 ? a : b);
    p.oval(X + 2.5, mid, 0.6, 0.6, C.white);
  }
}

function peacock(p: Pen, x: number, y: number): void {
  // the tail fanned out, each feather with its eye
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (1.08 + i * 0.14), ex = x + Math.cos(a) * 5.4, ey = y + Math.sin(a) * 6.6;
    p.line([[x, y], [ex, ey]], 1.5, i % 2 ? '#1f7f4a' : C.teal);
    p.oval(ex, ey, 1.1, 1.1, C.gold);
    p.oval(ex, ey, 0.55, 0.55, C.blue);
  }
  p.oval(x, y + 1.2, 2.2, 2.8, C.blue);
  p.line([[x + 0.4, y - 0.4], [x + 1.6, y - 3.4]], 1.3, C.blue);
  p.oval(x + 1.9, y - 3.8, 1.1, 1, C.blue);
  p.rect(x + 2.2, y - 4.2, 0.4, 0.4, C.white);
  p.line([[x + 2.9, y - 3.7], [x + 3.9, y - 3.2]], 0.45, C.gold);
  for (const dx of [-0.7, 0.3, 1.3]) p.line([[x + 1.8, y - 4.6], [x + 1.4 + dx, y - 6]], 0.25, C.teal);
}

function hills(p: Pen, x: number, y: number, w: number, h: number): void {
  p.rect(x, y, w, h, '#8fd0ee');
  p.oval(x + w - 3, y + 3, 1.6, 1.6, C.gold);
  p.poly([[x, y + h], [x, y + h * 0.6], [x + w * 0.3, y + h * 0.2], [x + w * 0.62, y + h * 0.66], [x + w * 0.8, y + h * 0.42], [x + w, y + h * 0.66], [x + w, y + h]], '#5b6fae');
  p.poly([[x + w * 0.2, y + h * 0.34], [x + w * 0.3, y + h * 0.2], [x + w * 0.42, y + h * 0.4], [x + w * 0.31, y + h * 0.36]], C.white);
  p.rect(x, y + h * 0.7, w, h * 0.3, '#3f9a52');
  p.line([[x + 1, y + h - 1], [x + w * 0.5, y + h * 0.78], [x + w - 1, y + h * 0.86]], 0.9, GLASS);
  p.poly([[x + 2, y + h * 0.72], [x + 4, y + h * 0.56], [x + 6, y + h * 0.72]], '#a0522d');
  p.rect(x + 2.6, y + h * 0.72, 2.8, 2.4, '#f8e6c4');
}

function truck(c: Ctx, d: number, paint: number): void {
  const [a, trim, one, two] = PAINT[paint % 4], dark = mix(a, C.ink, 0.35), lit = mix(a, '#ffffff', 0.25);
  const o = { x: 1, y: 58 };
  const part = (draw: (p: Pen) => void) => edged(c, d, draw, o.x, o.y);

  // the frame underneath and the fuel tank
  part((p) => {
    p.rect(0, -10, 78, 3.6, '#2c2733');
    p.rect(0, -10, 78, 0.6, '#5a5466');
    p.rect(40, -8, 13, 5.4, STEEL_D);
    p.rect(40, -8, 13, 1, STEEL_L);
    for (const x of [43, 49]) p.rect(x, -8, 0.6, 5.4, '#4a5560');
  });
  // the high painted body, with its crest along the top
  part((p) => {
    p.rect(0, -42, 50, 32, a);
    p.rect(0, -42, 2, 32, dark);
    p.rect(48, -42, 2, 32, dark);
    p.rect(0, -42, 50, 1.6, trim);
    p.rect(0, -12, 50, 2, trim);
    for (let i = 0; i < 8; i++) {
      const x = 1 + i * 6.1;
      p.poly([[x, -42], [x, -44], [x + 2.6, -46.4], [x + 5.2, -44], [x + 5.2, -42]], i % 2 ? one : two);
      p.oval(x + 2.6, -43.8, 0.9, 0.9, C.white);
      p.oval(x + 2.6, -47, 0.55, 0.55, trim);
    }
    for (let i = 0; i < 3; i++) {
      const x = 2.4 + i * 15.6;
      p.rect(x, -38.6, 14, 18, trim);
      p.rect(x + 0.8, -37.8, 12.4, 16.4, [one, '#f8f0dc', two][i]);
    }
  });
  part((p) => {
    peacock(p, 24.6, -28.4);
    hills(p, 3.2, -37.8, 12.4, 16.4);
    for (const [x, petal, heart] of [[40.6, trim, C.red]] as const) {
      flower(p, x, -32, 2.2, petal, heart);
      for (const s of [-1, 1]) p.poly([[x, -26], [x + s * 4.6, -28.6], [x + s * 3.4, -24]], '#2f9e44');
      flower(p, x, -25, 1.2, C.white, two);
    }
  });
  part((p) => {
    diamonds(p, 0.6, -19.4, 48.8, trim, two);
    // chains hanging with little bells
    for (let x = 1.6; x < 48; x += 2.4) {
      const long = 2.2 + ((x * 5) % 3) * 0.5;
      p.line([[x, -6.6], [x, -6.6 + long]], 0.35, STEEL);
      p.oval(x, -6.2 + long, 0.75, 0.75, STEEL_L);
    }
  });
  // the cab
  part((p) => {
    p.poly([[50, -41], [68, -41], [71, -36], [71, -26], [79, -25], [79, -10], [50, -10]], a);
    p.rect(50, -41, 1.4, 31, dark);
    p.rect(51.4, -41, 16, 0.9, lit);
    p.poly([[53, -38.6], [66.4, -38.6], [68.4, -35], [68.4, -27], [53, -27]], '#233246');
    p.poly([[54, -37.6], [65.6, -37.6], [67.4, -34.6], [67.4, -30], [54, -30]], GLASS);
    p.line([[64.4, -37], [60.4, -31]], 0.9, '#cfeaf2');
    p.rect(60.4, -38.6, 0.8, 11.6, dark);
    // the driver
    p.oval(56.6, -31.4, 2.6, 3, C.skin[1]);
    p.poly([[53.8, -32.6], [54.4, -35.2], [57, -35.8], [59, -34], [59.2, -32.8], [56, -33.2]], '#2b1b23');
    p.rect(57.8, -32, 0.7, 0.7, C.ink);
    p.line([[56.6, -29.8], [59, -29.8]], 0.7, '#2b1b23');
    p.poly([[53.4, -27], [54, -29], [59.4, -29], [60.6, -27]], C.white);
    // a tasselled fringe along the top of the glass
    for (let i = 0; i < 9; i++) p.poly([[53 + i * 1.5, -38.6], [54.5 + i * 1.5, -38.6], [53.75 + i * 1.5, -36.6]], i % 2 ? two : trim);
    p.rect(51.6, -26, 17.6, 1.8, trim);
    p.rect(52, -22.4, 16, 10, dark);
    p.rect(52.8, -21.6, 14.4, 8.4, a);
    flower(p, 56.6, -17.4, 1.8, trim, C.white);
    flower(p, 63.4, -17.4, 1.8, two, trim);
    p.rect(65.4, -23.6, 1.8, 0.7, STEEL_L);
    // bonnet, grille, lamp and bumper
    p.rect(70, -25, 9, 1.8, trim);
    for (let y = -21; y < -12; y += 2) p.rect(73.4, y, 5, 0.8, STEEL);
    p.oval(76.4, -21.6, 1.7, 1.7, C.gold);
    p.oval(76.8, -22, 0.8, 0.8, '#fffbe0');
    p.rect(70, -11, 11, 3.6, STEEL);
    p.rect(70, -11, 11, 0.8, STEEL_L);
    for (let x = 71.4; x < 80; x += 2.4) p.oval(x, -9, 0.5, 0.5, STEEL_D);
    // the side mirror on its arm
    p.line([[70.6, -34], [74, -35.6], [74, -33]], 0.5, STEEL_D);
    p.rect(73.2, -34, 1.8, 3.6, STEEL);
  });
  // the taj, the crown over the cab
  part((p) => {
    p.poly([[46, -41], [46, -50], [50, -53], [69, -53], [73, -48], [73, -41]], dark);
    p.poly([[47.2, -42], [47.2, -49.4], [50.6, -51.8], [68.4, -51.8], [71.8, -47.6], [71.8, -42]], one);
    for (let i = 0; i < 5; i++) {
      const x = 48.6 + i * 4.6;
      p.poly([[x, -43], [x, -48], [x + 1.8, -50.4], [x + 3.6, -48], [x + 3.6, -43]], i % 2 ? trim : two);
      p.oval(x + 1.8, -46.6, 1, 1.4, GLASS);
      p.rect(x + 1.3, -47.6, 0.5, 0.8, C.white);
    }
    p.rect(46, -42.6, 27, 1.8, trim);
    for (let i = 0; i < 6; i++) {
      const x = 49 + i * 4;
      p.poly([[x, -53], [x + 1.4, -56 - (i % 2)], [x + 2.8, -53]], i % 2 ? two : trim);
      p.oval(x + 1.4, -56.6 - (i % 2), 0.6, 0.6, C.white);
    }
  });
  part((p) => {
    for (const x of [12, 28, 66]) wheel(p, x, -6.4, 6.4, trim, two);
    // mudguards over the wheels
    for (const x of [66]) p.line([[x - 7.6, -9], [x - 5, -13.4], [x + 5, -13.4], [x + 7.6, -9]], 1.3, dark);
    p.rect(2.6, -10, 2.6, 8, TYRE);
    p.rect(2.6, -5, 2.6, 0.8, C.red);
  });
}

function rickshaw(c: Ctx, d: number): void {
  const green = '#0f8a5f', dk = mix(green, C.ink, 0.35), lt = mix(green, '#ffffff', 0.3);
  const part = (draw: (p: Pen) => void) => edged(c, d, draw, 3, 34);
  part((p) => {
    // the hood, its frame and the open sides
    p.poly([[1.6, -20], [2.4, -24.6], [7, -26.6], [20, -26.4], [25, -23.4], [25.4, -20]], '#2a2030');
    p.line([[5, -24.8], [20, -24.8]], 0.6, '#5a4a6a');
    p.rect(2, -20, 2.6, 8, green);
    p.line([[18.4, -20], [18.4, -11]], 0.8, STEEL_D);
    p.line([[24.4, -20], [23.4, -11]], 0.8, STEEL_D);
    for (let x = 2.6; x < 24; x += 2.6) p.poly([[x, -20], [x + 2.4, -20], [x + 1.2, -18.2]], (x / 2.6) % 2 < 1 ? C.gold : C.pink);
  });
  // the passenger on the back seat and the driver in front
  part((p) => {
    p.rect(4.6, -16, 12.6, 5, '#241a2c');
    p.poly([[6.4, -11], [7, -15], [11.4, -15], [12.4, -11]], '#e9e2cf');
    p.oval(9.4, -17, 2.2, 2.5, C.skin[0]);
    p.poly([[7, -17], [7.6, -19.6], [11, -19.8], [11.8, -17.8], [9.4, -18.2]], '#d9d3d0');
    p.poly([[18.8, -11], [19.4, -15.6], [23, -15.6], [23.8, -11]], '#3f6d8c');
    p.oval(21.2, -17.4, 2, 2.3, C.skin[1]);
    p.poly([[19, -18], [19.6, -20], [22.6, -20], [23.4, -18.4]], '#2b1b23');
    p.rect(22, -17.8, 0.6, 0.6, C.ink);
    p.line([[22, -13.6], [25.4, -13]], 1.2, '#3f6d8c');
  });
  part((p) => {
    p.poly([[2, -13], [25, -13], [27.6, -17], [31, -16], [34.4, -11], [34, -6], [2, -6]], green);
    p.rect(2, -13, 23, 1, lt);
    p.rect(2, -7.4, 32, 1.4, dk);
    diamonds(p, 4, -12, 20, C.gold, C.pink);
    p.rect(25.4, -11.6, 7, 0.7, C.gold);
    flower(p, 30, -13.4, 1.1, C.gold, C.red);
    p.oval(33.2, -11.4, 1.3, 1.3, '#fff3b0');
    p.oval(33.5, -11.7, 0.55, 0.55, C.white);
    p.line([[26, -17.4], [28.6, -19.2]], 0.5, STEEL);
  });
  part((p) => {
    wheel(p, 8, -4.2, 4.4, STEEL, STEEL_D);
    wheel(p, 29, -4.2, 4.4, STEEL, STEEL_D);
    p.line([[3.4, -7.2], [6, -9.6], [10.6, -9.6], [13, -7.2]], 1, dk);
    p.line([[25.4, -7.2], [27.6, -9.4], [31, -9.4], [33.4, -7]], 1, dk);
  });
}

function bike(c: Ctx, d: number): void {
  const part = (draw: (p: Pen) => void) => edged(c, d, draw, 3, 34);
  part((p) => {
    wheel(p, 5, -4.8, 5, STEEL, STEEL_D);
    wheel(p, 24, -4.8, 5, STEEL, STEEL_D);
  });
  part((p) => {
    p.line([[5, -5], [10, -10], [20, -10], [24, -5]], 1.1, '#443650');
    p.line([[24, -5], [21.4, -16.4]], 1, STEEL);
    p.line([[21.8, -16.4], [19, -17.6]], 0.8, '#2a2030');
    p.poly([[11, -10], [13, -13.4], [19.6, -13.4], [21, -11], [17, -9]], C.red);
    p.line([[13.4, -12.8], [18.6, -12.8]], 0.5, '#f0566c');
    p.rect(2.4, -13, 11.4, 1.8, '#2a2030');
    p.rect(9, -8.4, 8, 3, STEEL_D);
    for (let x = 10; x < 17; x += 1.6) p.rect(x, -8.4, 0.5, 3, '#4a5560');
    p.line([[13, -5.6], [2, -5.2]], 1.2, STEEL);
    p.oval(23.4, -14.6, 1.5, 1.6, '#fff3b0');
  });
  // she sits sideways behind him, as is the custom, her dupatta flying a little
  part((p) => {
    p.poly([[4.4, -12.6], [5, -20], [9.6, -21.4], [11.6, -13]], '#8e5bd0');
    p.poly([[5.4, -12.6], [12, -12.6], [11.4, -5.4], [7.4, -5.4]], mix('#8e5bd0', C.ink, 0.18));
    p.line([[8, -5.2], [10.8, -5.2]], 1.2, '#6e3a22');
    for (const [x, y] of [[6.6, -16.4], [9, -10], [8.4, -18.4]]) p.oval(x, y, 0.45, 0.45, C.gold);
    p.oval(8.2, -23.6, 2.4, 2.7, C.skin[2]);
    p.poly([[5.2, -22.4], [5.6, -26.6], [8.6, -28], [11, -25.8], [9, -26], [7.4, -24.6], [7.8, -20.4], [5, -19], [0.6, -20.4], [3, -21.6]], C.pink);
    p.line([[6, -26], [8.6, -27.4], [10.4, -25.9]], 0.4, C.gold);
    p.rect(9.4, -24, 0.6, 0.6, C.ink);
  });
  part((p) => {
    p.poly([[12, -13.4], [12.6, -22.4], [17, -23.4], [19, -18], [17.4, -13.4]], '#f3ead6');
    p.line([[13.4, -21.4], [13.2, -14]], 0.8, '#c9b99a');
    p.line([[16.4, -20.6], [18.6, -17.4], [21, -17.4]], 1.6, '#f3ead6');
    p.oval(21.4, -17.4, 0.9, 0.9, C.skin[1]);
    p.line([[15, -13], [19.4, -11.4], [19, -6.4]], 2.6, '#e4d9bf');
    p.line([[18.6, -5.8], [21, -5.6]], 1.3, '#6e3a22');
    p.oval(16.2, -26.2, 2.6, 2.9, C.skin[1]);
    p.poly([[13.4, -26], [13.8, -29.2], [16.8, -30.2], [19.2, -28.6], [19, -27.6], [15.6, -27.8]], '#d8322e');
    p.line([[14, -28.6], [18, -29.4]], 0.5, '#f0766c');
    p.rect(17.4, -26.8, 0.6, 0.6, C.ink);
    p.line([[16.6, -24.6], [19, -24.6]], 0.7, '#2b1b23');
  });
}

/**
 * The school van for the girls from across the canal: cream body, gold band, their heads at the windows and the
 * small tiger at the back. The first game's 60 by 34, in the same units as its 36 by 38 people; drawn at half that
 * once, beside 32-unit-tall people, and it looked like a toy.
 */
function van(c: Ctx, d: number): void {
  edged(c, d, (p) => {
    // the body, the cab nose and the luggage rack the driver straps on top
    p.rect(2, 5, 48, 24, '#fbf5e6');
    p.rect(2, 5, 48, 1.4, '#ffffff');
    p.rect(2, 26.4, 48, 1.6, '#d8cdb4');
    p.poly([[50, 5], [54.8, 6.2], [58, 11], [58, 29.4], [50, 29.4]], '#fbf5e6');
    p.line([[2.6, 5.8], [50, 5.8]], 0.8, '#e6dcc4');
    p.rect(6.4, 3.4, 27, 1.2, '#6a4a2c');
    p.rect(9, 1.6, 10, 2, '#b0703c').rect(9, 1.6, 10, 0.7, '#d99a5e');
    p.rect(21, 1.8, 9, 1.8, C.red).rect(21, 1.8, 9, 0.6, '#ef5468');
    // the gold band down the side, painted like the trucks
    diamonds(p, 4.4, 20.2, 42, C.gold, C.teal);
    p.rect(2, 25, 48, 1.6, C.gold);
    // four windows with the girls inside, white dupattas round their heads, and the little brother in the second
    const kids = [[C.skin[2], '#5d8a62'], [C.skin[0], C.pink], [C.skin[3], C.gold], [C.skin[1], '#7fa6c9']] as const;
    [7, 18, 29, 40].forEach((x, i) => {
      const [skin, top] = kids[i];
      p.rect(x, 8.4, 9.4, 9.4, '#2d4456');
      p.rect(x, 8.4, 9.4, 1.4, '#86c6d8');
      p.rect(x + 0.6, 9.8, 1.2, 6.6, '#5a7a94');
      p.poly([[x + 2.2, 13.8], [x + 2.6, 10.6], [x + 4.9, 9.4], [x + 7.2, 11], [x + 7.4, 13.6], [x + 6.6, 15.6], [x + 3.2, 15.6], [x + 2.4, 15]], '#fffaf0');
      p.oval(x + 5, 13, 1.9, 2.2, skin);
      p.rect(x + 4.5, 12.4, 0.5, 0.5, C.ink).rect(x + 6, 12.4, 0.5, 0.5, C.ink);
      p.rect(x + 4.4, 14.2, 1.4, 0.4, '#a34b40');
      p.rect(x + 3, 16.4, 3.4, 1.4, top);
      p.rect(x + 8.2, 9, 1, 8.4, '#233246');
    });
    // the driver's cab, with a girl given the front seat and her dupatta over the glass
    p.poly([[50.8, 8.2], [54.6, 8.2], [57, 12.6], [57, 18], [50.8, 18]], '#2d4456');
    p.poly([[51.4, 9.2], [54.2, 9.2], [56.1, 12.8], [51.4, 12.8]], '#86c6d8');
    p.rect(51.8, 9.4, 1, 3.4, '#cfeef6');
    p.oval(54.2, 14.8, 2, 2.3, C.skin[2]);
    p.poly([[51.6, 13.4], [53.2, 11.8], [56, 11.8], [57.2, 13.6], [56.6, 16.6], [51.6, 16.6]], '#fffaf0');
    p.oval(54.6, 14.6, 1.5, 1.8, C.skin[2]);
    p.rect(54, 14, 0.5, 0.5, C.ink).rect(55.4, 14, 0.5, 0.5, C.ink);
    p.rect(49.2, 9.6, 1.4, 8.4, '#e8dfc8');
    // the small tiger at the back, as Ustaad Yaqub was told to paint it
    p.rect(3.4, 17.6, 5.4, 4.2, '#ff8a1c');
    p.rect(3.4, 17.6, 5.4, 1, '#ffb45c');
    for (const x of [4.2, 5.6, 7]) p.rect(x, 18, 0.8, 3.4, '#2a1430');
    p.rect(3.6, 15.8, 1, 1.8, '#ff8a1c').rect(5.6, 15.8, 1, 1.8, '#ff8a1c');
    p.rect(7.2, 16.2, 0.4, 0.4, C.white);
    // lamps, bumper and the tail light
    p.rect(2, 27, 56, 2.4, '#c9bda4');
    p.rect(2, 27, 56, 0.8, '#e6ddc8');
    p.rect(56.6, 21.6, 1.6, 3.4, '#fff3b0');
    p.rect(2.4, 21, 1.4, 3, C.red);
    p.line([[50, 18], [50, 27]], 0.6, '#a89878');
    // the wheels, with their arches
    wheel(p, 14, 29.3, 4.4, C.gold, '#3a2430');
    wheel(p, 46, 29.3, 4.4, C.gold, '#3a2430');
    p.line([[8.6, 25.4], [9.6, 23.8], [18.4, 23.8], [19.4, 25.4]], 1, '#a89878');
    p.line([[40.6, 25.4], [41.6, 23.8], [50.4, 23.8], [51.4, 25.4]], 1, '#a89878');
  });
}

/**
 * The town's ambulance: white body with a red cross and band, a light bar over the cab, the driver in front. The
 * first game's 62 by 36, in the same units as its 36 by 38 people; drawn at half that once, beside 32-unit-tall
 * people, and it looked like a toy car.
 */
function ambulance(c: Ctx, d: number): void {
  edged(c, d, (p) => {
    // the rear body with the bed in it, the red band and the thin orange one under it
    p.rect(2, 5.6, 44, 24.6, '#fdf8ec');
    p.rect(2, 5.6, 44, 1.6, '#ffffff');
    p.rect(2, 26.6, 44, 2.4, '#e2d7c0');
    p.rect(2, 20.2, 45, 3, C.red);
    p.rect(2, 20.2, 45, 0.7, '#ef5468');
    p.rect(2, 23.4, 45, 1, '#ff8a1c');
    // the red cross, big on the side
    p.rect(11.6, 11.8, 3.6, 8.6, C.red).rect(9.4, 14.2, 8, 3.8, C.red);
    p.rect(12.2, 12.4, 0.9, 6.6, '#ef5468');
    // a louvred vent at the back and the seam of the rear doors
    p.rect(3.4, 8.6, 4.6, 5.6, '#d9e4ea');
    for (let y = 9.2; y < 14; y += 1.3) p.rect(4, y, 3.4, 0.5, '#7f95a2');
    p.line([[8.8, 6.6], [8.8, 19.6]], 0.6, '#c8bfa8');
    p.rect(8.2, 14.2, 1.2, 1.6, '#8d9da7');
    // the side window with the attendant, and the oxygen bottle beside it
    p.rect(28.6, 9.2, 10.4, 8.4, '#2d4456');
    p.rect(28.6, 9.2, 10.4, 1.4, '#86c6d8');
    p.rect(29.4, 10.2, 1.2, 5.8, '#5a7a94');
    p.poly([[32.2, 12.4], [32.6, 10.2], [34.6, 9.6], [36.8, 10.6], [37.4, 12.4], [35.6, 12], [35.8, 14.6], [32.6, 14.6]], '#2b1b23');
    p.oval(34.2, 13.4, 2.2, 2.4, C.skin[1]);
    p.rect(35, 12.8, 0.5, 0.5, C.ink);
    p.rect(33.2, 15.4, 2.6, 1.4, '#fffaf0');
    p.rect(40.6, 12.6, 3.4, 6.4, '#bfe0e6');
    p.rect(41, 11.6, 2.6, 1.4, '#4f9ec4');
    p.rect(41.4, 14, 1.8, 1.8, '#e8f6f8');
    // the roof, and the light bar with its flash
    p.rect(2, 5.6, 45, 0.8, '#e6dcc4');
    p.rect(39.6, 2, 9.6, 3.6, '#2f66d8');
    p.rect(39.6, 2, 4.6, 3.6, '#e0261c');
    p.rect(39.6, 2, 9.6, 0.8, '#ffffff');
    p.rect(45.6, 2.6, 1.6, 1.6, '#fff6c8');
    // the cab: nose to the town, the driver in a white coat, a mirror on its arm
    p.poly([[46, 29.6], [46, 8], [50.4, 5.4], [57.6, 5.4], [60, 10], [60, 29.6]], '#fdf8ec');
    p.poly([[46.6, 9], [50.6, 6.6], [57, 6.6], [59.2, 10.6], [59.2, 15.6], [46.6, 15.6]], '#7fc3d8');
    p.poly([[47.4, 9.4], [50.8, 7.6], [56.4, 7.6], [58.2, 10.8], [58.2, 14.6], [47.4, 14.6]], '#2d4456');
    p.line([[48.6, 12.6], [51.2, 8.8]], 0.8, '#86c6d8');
    p.poly([[50.8, 11], [51.6, 8.8], [54, 8.4], [56, 9.6], [56.4, 11.2], [54, 10.6], [54.2, 14.2], [51, 14.2]], '#2b1b23');
    p.oval(53.4, 11.8, 2.2, 2.5, C.skin[0]);
    p.rect(54.2, 11.4, 0.6, 0.6, C.ink);
    p.rect(51.6, 14, 4.6, 1.6, '#fffaf0');
    p.rect(47.4, 16.4, 11.8, 2.6, C.red).rect(47.4, 16.4, 11.8, 0.7, '#ef5468');
    // headlight, grille, bumper and the mirror
    p.rect(57.6, 20.6, 2.4, 3.6, '#fff3b0').rect(58.4, 21.4, 1.2, 1.6, '#ffffff');
    for (const y of [22, 24.4]) p.rect(55.8, y, 2.4, 0.8, '#8d9da7');
    p.rect(2.4, 28.4, 57.6, 3, '#c9bda4');
    p.rect(2.4, 28.4, 57.6, 0.8, '#e6ddc8');
    p.rect(2.4, 18.4, 1.8, 4, C.red);
    p.line([[57.6, 9.6], [59.6, 8.4], [59.6, 10.8]], 0.8, '#8697a2');
    p.rect(59, 8, 1.8, 3.4, '#c3d0d6');
    // the wheels and their arches
    wheel(p, 14, 30.8, 4.8, C.gold, '#3a2430');
    wheel(p, 48, 30.8, 4.8, C.gold, '#3a2430');
    p.line([[8, 26.6], [9.4, 24.6], [18.6, 24.6], [20, 26.6]], 1.1, '#cfc3a8');
    p.line([[42, 26.6], [43.4, 24.6], [52.6, 24.6], [54, 26.6]], 1.1, '#cfc3a8');
  });
}

export function paintFineRide(ride: Ride, d: number): HTMLCanvasElement {
  const { w, h } = RIDES[ride];
  const out = sheet(w * d, h * d), c = out.getContext('2d')!;
  if (ride === 'van') van(c, d);
  else if (ride === 'gaari') ambulance(c, d);
  else if (ride === 'rickshaw') rickshaw(c, d);
  else if (ride === 'bike') bike(c, d);
  else truck(c, d, Number(ride.slice(5)));
  return out;
}
