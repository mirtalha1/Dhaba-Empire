// The daybook under the counter: a page for every day, written after closing, and what each week came to.
import { SKY_LINES } from '../content/daybook.ts';
import type { Weather } from './weather.ts';

export interface Page {
  d: number;
  cups: number;
  /** What the day added to the box, after what was bought for it. */
  made: number;
  sky: Weather;
  notes: string[];
}
export interface Daybook { days: Page[]; best?: { d: number; made: number } }

/** About two months are kept. */
export const KEPT = 63;

/** Writes the day in. True where it is the best so far, once there is something to compare it with. */
export function writeDay(book: Daybook, page: Page): boolean {
  const top = !book.best || page.made > book.best.made;
  book.days.push(page);
  if (book.days.length > KEPT) book.days.shift();
  if (top) book.best = { d: page.d, made: page.made };
  return top && book.days.length > 3;
}

export const lineOf = (p: Page): string => SKY_LINES[p.sky][p.d % SKY_LINES[p.sky].length];
const weekNo = (day: number): number => Math.floor((day - 1) / 7);
/** What the week holding this day has made so far, and the one before it, where there is one. */
export function weeks(book: Daybook, day: number): { now: number; before: number | null } {
  const of = (w: number) => book.days.filter((p) => weekNo(p.d) === w);
  const last = of(weekNo(day) - 1);
  return { now: of(weekNo(day)).reduce((a, p) => a + p.made, 0), before: last.length ? last.reduce((a, p) => a + p.made, 0) : null };
}
