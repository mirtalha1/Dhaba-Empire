// Which season and which festival a morning falls in. A year is sixty mornings and comes round again.
import { FESTIVALS, SEASONS, SEASON_DAYS } from '../content/calendar.ts';

export type Season = (typeof SEASONS)[number];
export type Festival = (typeof FESTIVALS)[number];
export type FestivalId = Festival['id'];
export type Crop = Season['crop'];

export const YEAR_DAYS = SEASONS.length * SEASON_DAYS;
const inYear = (day: number): number => ((day - 1) % YEAR_DAYS) + 1;

export const seasonOf = (day: number): Season => SEASONS[Math.floor((inYear(day) - 1) / SEASON_DAYS)];

/** The festival on this morning and which of its days it is, from 1. */
export function festivalOn(day: number): { festival: Festival; n: number } | null {
  const at = inYear(day);
  const festival = FESTIVALS.find((f) => at >= f.from && at < f.from + f.days);
  return festival ? { festival, n: at - festival.from + 1 } : null;
}

export const festivalById = (id: FestivalId): Festival => FESTIVALS.find((f) => f.id === id)!;

/** The next festival to begin after this morning, and in how many mornings. */
export function comingFestival(day: number): { festival: Festival; in: number } {
  const at = inYear(day);
  const list = FESTIVALS.map((festival) => ({ festival, in: (festival.from - at + YEAR_DAYS) % YEAR_DAYS || YEAR_DAYS }));
  return list.reduce((a, b) => (b.in < a.in ? b : a));
}
