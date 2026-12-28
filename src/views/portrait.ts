// A small picture of one thing for the shop: the stall painted without it and with it, cut down to what changed.
import { PIECES } from '../content/decor.ts';
import { THINGS } from '../content/economy.ts';
import { fixtures } from './fixtures.ts';
import { layout } from './layout.ts';
import { sheet } from './paint/draw.ts';
import { paintFinePerson } from './paint/fine/people.ts';
import { paintFineRoadSlate, paintFineSlate } from './paint/fine/stall.ts';
import { SPRITE } from './paint/people.ts';
import { BASHIR, COOK, GUDDU } from './street.ts';

const SIZE = 112, D = 4;
const HELPERS = { nasreen: COOK, bashir: BASHIR, guddu: GUDDU } as const;
const kept = new Map<string, HTMLCanvasElement | null>();

function picture(things: readonly string[], dress: Record<string, string>): HTMLCanvasElement {
  const l = layout(220, 200), c = sheet(l.w * D, l.h * D), ctx = c.getContext('2d', { willReadFrequently: true })!;
  for (const f of [...fixtures(l, things, dress, false)].sort((a, b) => a.depth - b.depth)) {
    ctx.save();
    f.paint(ctx, D);
    ctx.restore();
  }
  return c;
}

/** The box round every pixel that differs, or nothing where the two are alike. */
function changed(a: HTMLCanvasElement, b: HTMLCanvasElement): { x: number; y: number; w: number; h: number } | null {
  const of = (c: HTMLCanvasElement) => new Uint32Array(c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data.buffer);
  const one = of(a), two = of(b);
  let left = a.width, top = a.height, right = -1, bottom = -1;
  for (let i = 0; i < one.length; i++) {
    if (one[i] === two[i]) continue;
    const x = i % a.width, y = (i / a.width) | 0;
    left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  return right < 0 ? null : { x: left, y: top, w: right - left + 1, h: bottom - top + 1 };
}

function paint(id: string): HTMLCanvasElement | null {
  const out = sheet(SIZE, SIZE), c = out.getContext('2d')!;
  // a step of training is shown by the one who takes it
  const hand = id.replace(/[23]$/, '');
  if (hand in HELPERS) {
    const whole = paintFinePerson(HELPERS[hand as keyof typeof HELPERS], 'stand', D);
    c.drawImage(whole, (SPRITE.footX - 17) * D, (SPRITE.footY - 34) * D, 34 * D, 34 * D, 0, 0, SIZE, SIZE);
    return out;
  }
  // the slate is put on the table by the street itself, with the price of the day chalked on it
  if (id === 'slate') {
    c.drawImage(paintFineSlate(10, 50), 6, 16, 100, 80);
    return out;
  }
  if (id === 'slate2') {
    c.drawImage(paintFineRoadSlate(6, 50, 3), 5, 2, 102, 108);
    return out;
  }
  const thing = THINGS.find((t) => t.id === id) as { needs?: string } | undefined, piece = PIECES.find((p) => p.id === id);
  // what has to be there first for this one to be seen at all
  const needs = thing?.needs ?? (piece && { seat: 'charpai', wall: 'pakka', roof: 'roof', hang: 'roof', cloth: '', floor: '', keep: '', pic: '' }[piece.kind]);
  const under = (id: string): string[] => { const before = (THINGS.find((t) => t.id === id) as { needs?: string } | undefined)?.needs; return id === 'roof' ? ['chhappar'] : before ? [...under(before), id] : [id]; };
  const first = needs ? under(needs) : [];
  const without = picture(first, {});
  const with_ = piece ? picture(first, { [piece.kind]: id }) : picture([...first, id], {});
  const box = changed(without, with_);
  if (!box) return null;
  // square round what changed, and never so close that a small thing is all blocks
  const side = Math.max(box.w, box.h, 18 * D) + 2 * D;
  c.drawImage(with_, box.x + box.w / 2 - side / 2, box.y + box.h / 2 - side / 2, side, side, 0, 0, SIZE, SIZE);
  return out;
}

/** Paints the thing into the canvas given. False where there is nothing to see of it at the stall. */
export function portrait(el: HTMLCanvasElement, id: string): boolean {
  if (!kept.has(id)) kept.set(id, paint(id));
  const made = kept.get(id);
  el.width = el.height = SIZE;
  if (made) el.getContext('2d')!.drawImage(made, 0, 0);
  return !!made;
}
