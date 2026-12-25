// Pixel drawing. Everything in the picture is made of small rectangles on a canvas.
export type Ctx = CanvasRenderingContext2D;

export const C = {
  red: '#c4142d', dred: '#8c0f26', gold: '#ffc21a', dgold: '#d98a0b', teal: '#0aa3a0', dteal: '#04686c', pink: '#ff4f8b',
  green: '#2f9e44', blue: '#2456c7', white: '#fff8ec', ink: '#1c1226', wood: '#8a5229', dwood: '#5d3318', lwood: '#b97a40',
  steel: '#d5dee3', tea: '#b8713a', outline: '#2a1430',
  skin: ['#c98a5b', '#a96c42', '#dda873', '#8d5633'],
} as const;

export const R = (c: Ctx, x: number, y: number, w: number, h: number, col: string): void => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};

export const mix = (a: string, b: string, k: number): string => {
  const p = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const x = p(a), y = p(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('');
};

export const oval = (c: Ctx, x: number, y: number, rx: number, ry: number, col: string): void => {
  c.fillStyle = col;
  for (let j = -ry; j <= ry; j++) {
    const q = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.5)) ** 2));
    c.fillRect(Math.round(x - q), Math.round(y + j), q * 2, 1);
  }
};

export const sheet = (w: number, h: number): HTMLCanvasElement => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

/** Paints once, then gives the shape a dark edge so it stands out from what is behind it. */
export function outlined(w: number, h: number, paint: (c: Ctx) => void): HTMLCanvasElement {
  const a = sheet(w, h);
  paint(a.getContext('2d')!);
  const out = sheet(w, h);
  const x = out.getContext('2d')!;
  for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) x.drawImage(a, i, j);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = C.outline;
  x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'source-over';
  x.drawImage(a, 0, 0);
  return out;
}

const FONT: Record<string, string[]> = {
  C: ['01110', '11001', '11000', '11000', '11000', '11001', '01110'],
  H: ['11001', '11001', '11001', '11111', '11001', '11001', '11001'],
  A: ['01110', '11001', '11001', '11111', '11001', '11001', '11001'],
  I: ['1111', '0110', '0110', '0110', '0110', '0110', '1111'],
  D: ['11110', '11001', '11001', '11001', '11001', '11001', '11110'],
  B: ['11110', '11001', '11001', '11110', '11001', '11001', '11110'],
  ' ': ['000', '000', '000', '000', '000', '000', '000'],
};

export const textWidth = (s: string): number => [...s].reduce((a, ch) => a + FONT[ch][0].length + 1, -1);

export function text(c: Ctx, s: string, x: number, y: number, col: string): void {
  for (const ch of s) {
    const f = FONT[ch];
    f.forEach((row, j) => [...row].forEach((b, i) => b === '1' && R(c, x + i, y + j, 1, 1, col)));
    x += f[0].length + 1;
  }
}
