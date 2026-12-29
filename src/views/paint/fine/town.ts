// What the works for the town look like once they stand by the road, and the heap of bricks while one is being made.
import type { WorkId } from '../../../content/town.ts';
import type { Layout } from '../../layout.ts';
import { C, type Ctx } from '../draw.ts';
import { edged, type Pen } from './pen.ts';

/** How far each stands forward, and where the foot of the heap goes while it is being made. */
export function townSpot(l: Layout, id: WorkId): { x: number; y: number; depth: number } {
  const seen = l.stone.x + 16;
  switch (id) {
    case 'nal': return { x: 4, y: l.road - 3, depth: l.road - 3 };
    case 'shajar': return { x: 30, y: l.yard + 3, depth: l.yard + 3 };
    case 'batti': return { x: 16, y: l.yard + 6, depth: l.yard + 6 };
    // the van is on the road, not parked
    case 'van': return { x: 18, y: l.yard + 8, depth: l.yard + 8 };
    case 'pul': return { x: 6, y: l.horizon + 12, depth: l.horizon + 12 };
    // on the road shoulder, in front of Baba's cart, so the two do not cover each other when both are there
    case 'gaari': return { x: seen - 31, y: l.road + 6, depth: l.road + 6 };
  }
}

function cooler(p: Pen, x: number, y: number): void {
  p.rect(x - 1.5, y - 2, 14, 2, '#fffaf0');
  for (let i = 0; i < 4; i++) p.rect(x + i * 3.2, y - 1.3, 1.8, 1, i % 2 ? C.teal : C.blue);
  p.rect(x, y - 14, 1, 12, '#8d9da7').rect(x + 10, y - 14, 1, 12, '#8d9da7');
  p.rect(x + 0.5, y - 13, 10, 10, '#cfd8dc').rect(x + 0.5, y - 13, 2, 10, '#f4f8fa').rect(x + 8.5, y - 13, 2, 10, '#9fb0b8');
  p.rect(x + 3, y - 11, 5, 2.6, C.blue).rect(x + 3.6, y - 10.2, 3.8, 0.6, '#e8f4ff');
  p.rect(x + 3, y - 7, 1, 1.8, C.gold).rect(x + 7, y - 7, 1, 1.8, C.gold).rect(x + 3.2, y - 5, 0.6, 2, '#7fd0ec');
  p.rect(x - 1.5, y - 16.4, 14, 2.4, C.red).rect(x - 1.5, y - 16.4, 14, 0.8, '#ef5468');
}

/** A neem or a shisham, grown from 0 to 1, inside its bamboo fence while it is small. */
function tree(p: Pen, x: number, y: number, g: number, i: number): void {
  const h = 4 + g * 10, r = 1.6 + g * 6, leaf = i % 2 ? '#3f8f3a' : '#2f7f3f', lit = i % 2 ? '#7cc45a' : '#5aad4c';
  p.rect(x - 0.4 - g * 0.5, y - h, 0.8 + g, h, '#7a4c2c');
  p.oval(x, y - h - r * 0.5, r, r * 0.85, leaf).oval(x - r * 0.3, y - h - r * 0.8, r * 0.55, r * 0.45, lit);
  if (g < 0.6) for (const q of [-3, 0, 3]) p.rect(x + q - 0.3, y - 5, 0.6, 5, '#d9b36a');
  if (g < 0.6) p.rect(x - 3.3, y - 3.6, 6.6, 0.6, '#d9b36a');
}

/** A lamp post with its own panel on top. */
function lamp(p: Pen, x: number, y: number, lit: boolean): void {
  p.rect(x, y - 40, 1.4, 40, '#8d9da7').rect(x - 1, y - 2, 3.4, 2, '#5f6d78');
  p.rect(x - 6, y - 39, 6.4, 0.9, '#8d9da7').rect(x - 8, y - 38.4, 4.6, 1.8, '#e8eef0').rect(x - 8, y - 36.8, 4.6, 1, lit ? '#fff1a8' : '#c9d4d8');
  p.poly([[x - 2.6, y - 40], [x + 3.4, y - 43.6], [x + 6.8, y - 43.6], [x + 0.8, y - 40]], '#24407f');
  if (lit) p.oval(x - 5.6, y - 34.6, 3.4, 1.8, 'rgba(255,240,160,.45)');
}

function van(p: Pen, x: number, y: number): void {
  p.rect(x, y - 13, 24, 10.5, C.gold).poly([[x + 24, y - 11], [x + 28.5, y - 7.5], [x + 29, y - 2.5], [x + 24, y - 2.5]], C.gold);
  p.rect(x, y - 14.4, 24, 1.6, '#fff8ec').rect(x, y - 5.4, 29, 1, C.red);
  for (let i = 0; i < 4; i++) p.rect(x + 2 + i * 5.4, y - 11.4, 4, 3.8, '#2a3f6a').rect(x + 3 + i * 5.4, y - 10.2, 1.8, 2.6, '#fffaf0').oval(x + 3.9 + i * 5.4, y - 9.8, 0.9, 0.9, '#c98a5b');
  p.oval(x + 6, y - 2, 2.6, 2.6, '#1c1226').oval(x + 22, y - 2, 2.6, 2.6, '#1c1226').oval(x + 6, y - 2, 1, 1, '#cfd8dc').oval(x + 22, y - 2, 1, 1, '#cfd8dc');
}

function ambulance(p: Pen, x: number, y: number): void {
  p.rect(x, y - 15, 17, 12.5, '#fffaf0').poly([[x + 17, y - 12], [x + 22, y - 12], [x + 26, y - 7.5], [x + 26, y - 2.5], [x + 17, y - 2.5]], '#fffaf0');
  p.rect(x, y - 6.6, 26, 1.4, C.red).rect(x + 6.6, y - 13.6, 2, 6, C.red).rect(x + 4.6, y - 11.6, 6, 2, C.red);
  p.rect(x + 18.4, y - 11, 3.8, 3.4, '#7fb6d6').rect(x + 9, y - 16.4, 4, 1.4, C.blue);
  p.oval(x + 5.4, y - 2, 2.6, 2.6, '#1c1226').oval(x + 20.6, y - 2, 2.6, 2.6, '#1c1226').oval(x + 5.4, y - 2, 1, 1, '#cfd8dc').oval(x + 20.6, y - 2, 1, 1, '#cfd8dc');
}

/** The canal through the fields, with the new bridge over it. */
function bridge(p: Pen, x: number, y: number, width: number): void {
  p.rect(0, y - 3.4, width, 3.4, '#4f9ec4').rect(0, y - 3.4, width, 0.7, '#9fd4ea');
  p.rect(x, y - 6, 18, 3, '#a9583a').rect(x, y - 6, 18, 0.8, '#d98a62');
  p.rect(x, y - 3, 2.4, 3, '#a9583a').rect(x + 7.8, y - 3, 2.4, 3, '#a9583a').rect(x + 15.6, y - 3, 2.4, 3, '#a9583a');
  for (const q of [0, 8.2, 16.4]) p.rect(x + q, y - 8.6, 1.6, 2.6, '#fffaf0').rect(x + q, y - 8.6, 1.6, 0.7, C.red);
}

function heap(p: Pen, x: number, y: number): void {
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) { const a = x + i * 3.6 + j * 1.8, b = y - 2 - j * 2; p.rect(a, b, 3, 1.8, (i + j) % 2 ? '#c4603c' : '#a9583a').rect(a, b, 3, 0.6, '#d98a62'); }
  p.rect(x + 16.6, y - 7, 0.8, 7, '#7a4c2c').rect(x + 14, y - 11, 6.4, 4.6, C.gold).rect(x + 15, y - 10, 4.4, 0.7, C.outline).rect(x + 15, y - 8.4, 3.2, 0.7, C.outline);
}

/** The school van, to be driven along the road. */
export function paintFineVan(c: Ctx, d: number): void {
  edged(c, d, (p) => van(p, 0.8, 16.2));
}

export function paintFineWork(c: Ctx, l: Layout, d: number, id: WorkId, grown: number, night: boolean): void {
  const at = townSpot(l, id), seen = l.stone.x + 16;
  edged(c, d, (p) => {
    if (id === 'nal') cooler(p, at.x, at.y);
    else if (id === 'shajar') [at.x, at.x + 20, seen - 50, seen - 30].forEach((x, i) => tree(p, x, at.y, grown, i));
    // the right lamp stands inside the cart's place if it goes any further right, so it stands short of it
    else if (id === 'batti') { lamp(p, at.x, at.y, night); lamp(p, seen - 44, at.y, night); }
    else if (id === 'pul') bridge(p, at.x, at.y, l.w);
    else if (id === 'gaari') ambulance(p, at.x, at.y);
  });
}

export function paintFineBricks(c: Ctx, l: Layout, d: number, id: WorkId): void {
  const at = townSpot(l, id);
  edged(c, d, (p) => heap(p, at.x, id === 'pul' ? l.yard + 6 : at.y));
}
