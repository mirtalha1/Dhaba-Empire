// What people hold beside their chai: a plate of whatever they bought, which empties as they eat.
import type { Ate } from '../../../rules/morning.ts';
import { sheet } from '../draw.ts';
import { edged, Pen } from './pen.ts';

export const PLATE = { w: 12, h: 10 } as const;

/** `load` is what lies on it, or for Baba Karam Din the season's dish. `left` is 0 to 2: gone, half, all of it. */
export function paintFinePlate(what: Ate, load: string, left: 0 | 1 | 2, d: number): HTMLCanvasElement {
  const canvas = sheet(PLATE.w * d, PLATE.h * d), c = canvas.getContext('2d')!;
  edged(c, d, (p: Pen) => {
    const y = 7.4;
    if (what === 'packet') {
      p.poly([[3.4, 2.4], [8.6, 2.4], [8.8, 8.6], [3.2, 8.6]], '#e0342c');
      p.rect(3.4, 2.4, 5.2, 0.9, '#ffd23c'); p.rect(4.2, 4.8, 3.6, 1.8, '#fff4cf');
      return;
    }
    if (what === 'nimbu' || what === 'lassi' || what === 'qehwa' || what === 'pink' || (what === 'baba' && load === 'garmi')) {
      const col = { nimbu: '#e8f0a0', lassi: '#fffaf0', qehwa: '#b8c04a', pink: '#f0a0b4' }[what as string] ?? '#c22a66';
      p.poly([[3.8, 1.4], [8.2, 1.4], [7.7, 8.8], [4.3, 8.8]], '#dff4f0');
      const top = 8.4 - left * 3;
      if (left) p.poly([[4.2, top], [7.8, top], [7.5, 8.4], [4.5, 8.4]], col);
      return;
    }
    if (what === 'kulfi' || (what === 'baba' && load === 'barsaat')) {
      const corn = what === 'baba';
      p.rect(5.6, 6.4, 0.9, 3, '#c9a15a');
      if (left) p.oval(6, 6 - left * 1.3, corn ? 1.5 : 1.7, 0.6 + left * 1.4, corn ? '#ffd24a' : '#fff0c8');
      return;
    }
    // a steel plate, seen a little from above
    p.oval(6, y, 5.2, 1.7, '#c3d0d6');
    p.oval(6, y - 0.3, 4.2, 1.1, '#eef4f6');
    if (!left) return;
    const heap = (cols: readonly string[], r = 1.2): void => [[4.2, 0.8], [6.2, 0.6], [8, 0.9], [5.2, 2.2], [7.2, 2.2]].slice(0, left * 2 + 1).forEach(([x, up], i) => p.oval(x, y - up, r, r * 0.8, cols[i % cols.length]));
    if (what === 'pakora') { heap(['#d98a2a', '#b8641c', '#e8a03c']); p.oval(9.4, y - 0.5, 0.9, 0.6, '#4a8f3a'); }
    else if (what === 'samosa') for (const x of [4.4, 7.4].slice(0, left)) p.poly([[x - 1.8, y], [x, y - 3.4], [x + 1.8, y]], '#d99a3c');
    else if (what === 'paratha' || what === 'naan') { p.oval(6, y - 0.9, 1.4 + left, 0.9, '#e0b060'); p.oval(6.5, y - 1.1, 0.8, 0.4, '#a8682a'); }
    else if (what === 'kabab') { p.oval(6, y - 0.9, 1.3 + left, 1, '#6b3a20'); p.rect(5.4, y - 1.6, 1, 0.5, '#b0402c'); }
    else if (what === 'rusk') for (const x of [4, 6.6].slice(0, left)) p.poly([[x - 0.8, y], [x, y - 2.8], [x + 2, y - 2.8], [x + 1.4, y]], '#dba050');
    else if (load === 'sardi') heap(['#e04a18', '#ff8038', '#77b045'], 1.1);
    else if (load === 'basant') { p.oval(5, y - 0.9, 1 + left * 0.8, 0.9, '#3f7a2c'); p.oval(5.2, y - 1.5, 0.7, 0.4, '#fff8e0'); p.oval(8.6, y - 0.7, 1.5, 0.6, '#e8c07a'); }
    else if (load === 'bahar') for (const x of [4.2, 7].slice(0, left)) { p.poly([[x - 1.4, y - 0.4], [x + 0.2, y - 3.2], [x + 1.8, y - 0.4]], '#e8304a'); p.rect(x - 1.4, y - 0.6, 3.2, 0.6, '#4a9a4a'); }
    else heap(['#a8405c', '#f0a860', '#8a3048'], 1.3);
  });
  return canvas;
}
