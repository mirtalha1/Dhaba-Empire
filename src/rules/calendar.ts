// Which season and which festival a morning falls in. A year is forty two mornings and comes round again.
import { AZADI, FESTIVALS, KITES, MANDI_DAYS, MOON, SEASONS, SEASON_DAYS } from '../content/calendar.ts';

export type Season = (typeof SEASONS)[number];
export type Festival = (typeof FESTIVALS)[number];
export type FestivalId = Festival['id'];
export type Crop = Season['crop'];

export const YEAR_DAYS = SEASONS.length * SEASON_DAYS;
const inYear = (day: number): number => ((day - 1) % YEAR_DAYS) + 1;

export const seasonOf = (day: number): Season => SEASONS[Math.floor((inYear(day) - 1) / SEASON_DAYS)];
/** The first morning of this season, the first time it comes. */
export const seasonStarts = (id: Season['id']): number => SEASONS.findIndex((s) => s.id === id) * SEASON_DAYS + 1;

export const festivalById = (id: FestivalId): Festival => FESTIVALS.find((f) => f.id === id)!;

/** Mornings since this Ramzan began, or the last one: below nothing before the first. */
const sinceRamzan = (day: number): number => (day < MOON.first ? -1 : (day - MOON.first) % MOON.moon);
/** Which of the moon's years this is. */
export const moonOf = (day: number): number => Math.floor((day - MOON.first) / MOON.moon);
export const mandiOn = (day: number): boolean => { const n = sinceRamzan(day) - MOON.mandi; return n >= 0 && n < MANDI_DAYS; };

const byMoon = (day: number): FestivalId | null => {
  const at = sinceRamzan(day);
  const [id] = ([['ramzan', 0], ['eid', MOON.eid], ['azha', MOON.azha]] as const).find(([id, from]) => at >= from && at < from + festivalById(id).days) ?? [null];
  return id;
};
/** The first morning of Basant in the year that this one is in, or nothing when the moon has taken every weekend near it. */
function kitesIn(day: number): number | undefined {
  const usual = day - inYear(day) + KITES.from;
  return KITES.move.map((by) => usual + by).find((d) => [d, d + 1].every((x) => !byMoon(x) && !mandiOn(x)));
}
function idOn(day: number): FestivalId | null {
  const moon = byMoon(day), kites = kitesIn(day);
  if (moon) return moon;
  if (kites !== undefined && day >= kites && day < kites + festivalById('basant').days) return 'basant';
  return inYear(day) === AZADI && !mandiOn(day) ? 'azadi' : null;
}

/** The festival on this morning and which of its days it is, from 1. */
export function festivalOn(day: number): { festival: Festival; n: number } | null {
  const id = idOn(day);
  if (!id) return null;
  let n = 1;
  while (idOn(day - n) === id) n++;
  return { festival: festivalById(id), n };
}

/** The next festival to begin after this morning, and in how many mornings. */
export function comingFestival(day: number): { festival: Festival; in: number } {
  for (let wait = 1; ; wait++) {
    const on = festivalOn(day + wait);
    if (on?.n === 1) return { festival: on.festival, in: wait };
  }
}
