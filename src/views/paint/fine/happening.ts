// What the town's own days put out by the stall.
import { C, type Ctx } from '../draw.ts';
import type { Layout } from '../../layout.ts';
import type { EventId } from '../../../rules/events.ts';
import { edged, type Pt } from './pen.ts';

/** A wedding tent goes up behind, in stripes, with strings of marigold. */
export function paintFineShamiana(c: Ctx, l: Layout, d: number): void {
  const x = l.stall.x - 54, b = l.stall.base - 14;
  edged(c, d, (p) => {
    for (const px of [x, x + 44]) p.rect(px, b - 30, 1.2, 30, '#7a4a2a');
    const stripes = ['#d92f4a', '#fff3df', '#2f9e7a', '#fff3df', '#d92f4a', '#fff3df', '#8a5ab0', '#fff3df', '#d92f4a'];
    stripes.forEach((col, i) => {
      const a = x - 2 + i * 5.4;
      p.poly([[x + 22, b - 44], [a, b - 30], [a + 5.4, b - 30]], col);
      p.poly([[a, b - 30], [a + 5.4, b - 30], [a + 2.7, b - 26.4]], col);
    });
    p.oval(x + 22, b - 44.6, 1.2, 1.2, C.gold);
    for (let i = 0; i < 22; i++) p.oval(x + 1 + i * 2, b - 25 + Math.sin((i / 7) * Math.PI) ** 2 * 3, 0.9, 0.9, i % 3 ? '#ff9a1f' : '#ffc928');
  });
}

/** The thing that stands on a low stool, or by the road, on the other kinds of day. */
export function paintFineHappening(c: Ctx, l: Layout, d: number, event: EventId): void {
  const { x: x0, width: w, base } = l.stall;
  // the stool stands beside the right end, behind whoever is at the counter there; the petrol sign stands by the road
  const x = x0 + w + 4, b = base + 3;
  edged(c, d, (p) => {
    const stool = () => {
      for (const leg of [x + 1, x + 13]) p.rect(leg, b - 5, 1, 5, C.dwood);
      p.rect(x, b - 6.2, 15, 1.4, C.wood).rect(x, b - 6.2, 15, 0.4, C.lwood);
      return b - 6.2;
    };
    if (event === 'cricket') {
      const t = stool();
      p.rect(x + 3, t - 7, 10, 7, '#8a3a2a').rect(x + 3, t - 7, 10, 1, '#b05a40').oval(x + 6.2, t - 3.4, 2, 2, '#e9dcc4').oval(x + 6.2, t - 3.4, 1, 1, '#3a3038').rect(x + 9.4, t - 5.6, 2.6, 1.4, '#ffe06b').rect(x + 9.4, t - 3, 2.6, 0.8, '#3a3038');
      p.line([[x + 11, t - 7], [x + 16, t - 13]], 0.3, '#c3d0d6');
      // green flags from the stall to either side
      for (let i = 0; i < 16; i++) {
        const fx = x0 - 20 + i * ((w + 40) / 16), fy = base - 48 + Math.sin((i / 15) * Math.PI) * 4;
        p.poly([[fx, fy], [fx + 3, fy], [fx + 3, fy + 2.4], [fx, fy + 2.4]], '#0f7a3c').rect(fx, fy, 0.8, 2.4, '#ffffff');
      }
      p.line([[x0 - 21, base - 48], [x0 + w / 2, base - 44], [x0 + w + 21, base - 48]], 0.25, '#5a3a2a');
    } else if (event === 'bijli') {
      const t = stool(), cx = x + 7.5;
      p.oval(cx, t - 6, 5, 6, '#ffe79a55');
      p.rect(cx - 2.6, t - 1.6, 5.2, 1.6, '#3f7a8a').rect(cx - 2, t - 3, 4, 1.4, '#59a0b0');
      p.oval(cx, t - 5.6, 1.8, 2.8, '#fff6c8').oval(cx, t - 5, 0.7, 1.4, '#ff9a1f');
      p.rect(cx - 2, t - 9.4, 4, 1.2, '#3f7a8a').line([[cx - 2.4, t - 3], [cx - 3, t - 9], [cx, t - 12], [cx + 3, t - 9], [cx + 2.4, t - 3]] as Pt[], 0.35, '#3f7a8a');
    } else if (event === 'petrol') {
      // by the road, behind the standing row and clear of the waiting places and the right counter end
      const px = x + 12, py = l.road - 3;
      p.rect(px + 6, py - 14, 1.2, 14, '#6a6272');
      p.rect(px, py - 26, 13, 13, '#fbf4e4').rect(px, py - 26, 13, 3, '#2f66d8');
      p.rect(px + 2.6, py - 20.6, 2.2, 5.6, '#3a3038').rect(px + 3, py - 19.6, 1.4, 1.6, '#9fd0d8');
      p.poly([[px + 6.6, py - 18], [px + 9.2, py - 22], [px + 11.8, py - 18]], C.red).rect(px + 8.3, py - 18, 1.8, 3.4, C.red);
    }
  });
}
