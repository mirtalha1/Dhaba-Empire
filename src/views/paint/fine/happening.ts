// What the town's own days put out by the stall.
import { C, type Ctx } from '../draw.ts';
import type { Layout } from '../../layout.ts';
import type { EventId } from '../../../rules/events.ts';
import { poleXs } from './ground.ts';
import { edged, type Pt } from './pen.ts';

/** The wedding is next door, so its tent stands well clear of the stall, as far left as the picture allows. */
export const shamianaX = (l: Layout): number => Math.max(2, l.stall.x - 80);

/** A wedding tent goes up behind, in stripes, with strings of marigold. */
export function paintFineShamiana(c: Ctx, l: Layout, d: number): void {
  const x = shamianaX(l), b = l.stall.base - 14;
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

/** Where the petrol board stands: at the far left, back from the road. It is the pump's, and nothing of yours. */
export const petrolAt = (l: Layout): { x: number; y: number } => ({ x: 2, y: l.stall.base - 2 });

/**
 * What the town puts out on a match day and when petrol jumps. Nothing here may look like something the Shop sells or
 * stand by the table: a radio, a laltain or flags on the stall are only ever there once they are bought.
 */
export function paintFineHappening(c: Ctx, l: Layout, d: number, event: EventId): void {
  edged(c, d, (p) => {
    if (event === 'cricket') {
      // the town's green flags, strung between its electricity poles
      const [from, to] = poleXs(l.w), top = l.stall.base - 50, sag = (k: number) => top + Math.sin(k * Math.PI) * 5, many = Math.round((to - from) / 6);
      p.line(Array.from({ length: 17 }, (_, i): Pt => [from + ((to - from) * i) / 16, sag(i / 16)]), 0.25, '#5a3a2a');
      for (let i = 0; i < many; i++) {
        const k = (i + 0.5) / many, x = from + (to - from) * k - 1.5, y = sag(k);
        p.rect(x, y, 3, 2.4, '#0f7a3c').rect(x, y, 0.8, 2.4, '#ffffff');
      }
    } else if (event === 'petrol') {
      const { x, y } = petrolAt(l);
      p.rect(x + 6, y - 14, 1.2, 14, '#6a6272');
      p.rect(x, y - 26, 13, 13, '#fbf4e4').rect(x, y - 26, 13, 3, '#2f66d8');
      p.rect(x + 2.6, y - 20.6, 2.2, 5.6, '#3a3038').rect(x + 3, y - 19.6, 1.4, 1.6, '#9fd0d8');
      p.poly([[x + 6.6, y - 18], [x + 9.2, y - 22], [x + 11.8, y - 18]], C.red).rect(x + 8.3, y - 18, 1.8, 3.4, C.red);
    }
  });
}
