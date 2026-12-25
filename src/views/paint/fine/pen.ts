// A pen that draws in the street's own units at any fineness. Shapes are turned into whole pixels with no soft edges,
// so the same drawing is crisp pixel art with more detail the closer it is seen from.
import { C, sheet, type Ctx } from '../draw.ts';

export type Pt = readonly [number, number];

export class Pen {
  readonly c: Ctx;
  /** Pixels per unit. */
  readonly d: number;
  private ox: number;
  private oy: number;
  /** The pixels painted so far: left, top, right, bottom. */
  readonly box: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];

  constructor(c: Ctx, d: number, ox = 0, oy = 0) {
    this.c = c;
    this.d = d;
    this.ox = ox;
    this.oy = oy;
  }

  private fill(x: number, y: number, w: number, h: number): void {
    this.c.fillRect(x, y, w, h);
    const b = this.box;
    b[0] = Math.min(b[0], x);
    b[1] = Math.min(b[1], y);
    b[2] = Math.max(b[2], x + w);
    b[3] = Math.max(b[3], y + h);
  }

  /** Draws what `draw` draws this far over from where it would have been. */
  shifted(dx: number, dy: number, draw: () => void): void {
    this.ox += dx;
    this.oy += dy;
    draw();
    this.ox -= dx;
    this.oy -= dy;
  }

  private span(x0: number, x1: number, y: number): void {
    const a = Math.round(x0), b = Math.round(x1);
    if (b > a) this.fill(a, y, b - a, 1);
  }

  poly(points: readonly Pt[], col: string): this {
    const p = points.map(([x, y]) => [(x + this.ox) * this.d, (y + this.oy) * this.d] as const);
    this.c.fillStyle = col;
    const top = Math.floor(Math.min(...p.map((q) => q[1]))), end = Math.ceil(Math.max(...p.map((q) => q[1])));
    for (let y = top; y < end; y++) {
      const at: number[] = [], mid = y + 0.5;
      p.forEach(([x1, y1], i) => {
        const [x2, y2] = p[(i + 1) % p.length];
        if ((y1 <= mid && y2 > mid) || (y2 <= mid && y1 > mid)) at.push(x1 + ((mid - y1) / (y2 - y1)) * (x2 - x1));
      });
      at.sort((a, b) => a - b);
      for (let i = 0; i + 1 < at.length; i += 2) this.span(at[i], at[i + 1], y);
    }
    return this;
  }

  rect(x: number, y: number, w: number, h: number, col: string): this {
    const x0 = Math.round((x + this.ox) * this.d), y0 = Math.round((y + this.oy) * this.d);
    this.c.fillStyle = col;
    // nothing asked for is ever too small to show
    this.fill(x0, y0, Math.max(1, Math.round((x + w + this.ox) * this.d) - x0), Math.max(1, Math.round((y + h + this.oy) * this.d) - y0));
    return this;
  }

  oval(cx: number, cy: number, rx: number, ry: number, col: string): this {
    const X = (cx + this.ox) * this.d, Y = (cy + this.oy) * this.d, RX = rx * this.d, RY = ry * this.d;
    this.c.fillStyle = col;
    for (let y = Math.floor(Y - RY); y < Y + RY; y++) {
      const k = (y + 0.5 - Y) / RY;
      if (k * k < 1) { const q = RX * Math.sqrt(1 - k * k); this.span(X - q, X + q, y); }
    }
    return this;
  }

  /** A stroke of this width through the points, round at the joints. */
  line(points: readonly Pt[], width: number, col: string): this {
    const half = Math.max(width, 1 / this.d) / 2;
    for (let i = 0; i + 1 < points.length; i++) {
      const [x1, y1] = points[i], [x2, y2] = points[i + 1];
      const len = Math.hypot(x2 - x1, y2 - y1) || 1, nx = (-(y2 - y1) / len) * half, ny = ((x2 - x1) / len) * half;
      this.poly([[x1 + nx, y1 + ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny], [x1 - nx, y1 - ny]], col);
      if (half * this.d >= 1) this.oval(x2, y2, half, half, col);
    }
    return this;
  }
}

// two spare sheets, kept and reused: a new full-size one for every object is slow on a phone
let spare: [HTMLCanvasElement, HTMLCanvasElement] | null = null;

/** Paints a thing by itself, rims it with a dark edge and lays it on the picture. */
export function edged(onto: Ctx, d: number, paint: (p: Pen) => void, ox = 0, oy = 0, edge: string = C.outline): void {
  const { width, height } = onto.canvas;
  if (!spare || spare[0].width < width || spare[0].height < height) spare = [sheet(width, height), sheet(width, height)];
  const [a, rim] = spare, ac = a.getContext('2d')!, r = rim.getContext('2d')!;
  // a sheet that holds only part of the picture is moved under the pen
  const { e: tx, f: ty } = onto.getTransform();
  ac.setTransform(1, 0, 0, 1, 0, 0);
  ac.clearRect(0, 0, a.width, a.height);
  ac.setTransform(1, 0, 0, 1, tx, ty);
  const pen = new Pen(ac, d, ox, oy);
  paint(pen);
  const k = Math.max(1, Math.round(d / 4));
  // only the part that was painted on is rimmed and copied
  const x = Math.max(0, pen.box[0] + tx - k), y = Math.max(0, pen.box[1] + ty - k), w = Math.min(width, pen.box[2] + tx + k) - x, h = Math.min(height, pen.box[3] + ty + k) - y;
  if (w <= 0 || h <= 0) return;
  r.globalCompositeOperation = 'source-over';
  r.clearRect(x, y, w, h);
  r.save();
  r.beginPath();
  r.rect(x, y, w, h);
  r.clip();
  for (const [i, j] of [[-k, 0], [k, 0], [0, -k], [0, k]]) r.drawImage(a, x, y, w, h, x + i, y + j, w, h);
  r.globalCompositeOperation = 'source-in';
  r.fillStyle = edge;
  r.fillRect(x, y, w, h);
  r.globalCompositeOperation = 'source-over';
  r.drawImage(a, x, y, w, h, x, y, w, h);
  r.restore();
  onto.save();
  onto.setTransform(1, 0, 0, 1, 0, 0);
  onto.drawImage(rim, x, y, w, h, x, y, w, h);
  onto.restore();
}
