// Where things stand with Baba Karam Din: word of him, his arrival, his place beside the stall, and his sacks.
import { BABA, MAUSAM, type Dish } from '../content/baba.ts';
import { SEASON_DAYS } from '../content/calendar.ts';
import { seasonOf } from './calendar.ts';

export interface BabaState {
  /** The morning word of him came. */
  told: number;
  /** He has his place. */
  in?: boolean;
  /** He was told not now. */
  later?: boolean;
  /** The last season the sacks were spoken of, and the last one gone halves on. */
  asked?: number;
  halves?: number;
}
interface Stall { day: number; city?: string | null; cash: number; phase: string; baba?: BabaState }

/** `rumour` is the morning word of him comes, `waiting` that he has arrived and not been welcomed. */
export type BabaStage = 'rumour' | 'waiting' | 'here';

export function babaStage(g: Stall): BabaStage | null {
  // he is a man of the GT Road: the stall in Lahore has not heard of him
  if (g.city || g.day < BABA.from) return null;
  if (!g.baba || g.day <= g.baba.told) return 'rumour';
  return g.baba.in ? 'here' : 'waiting';
}

export const babaDish = (day: number): Dish => MAUSAM[seasonOf(day).id];
const season = (day: number): number => Math.floor((day - 1) / SEASON_DAYS);
/** How many mornings, this one counted, before he changes to the next season's dish. */
export const daysLeft = (day: number): number => SEASON_DAYS - ((day - 1) % SEASON_DAYS);

export const wentHalves = (g: Stall): boolean => g.baba?.halves === season(g.day);
export const babaShare = (g: Stall): number => Math.round(babaDish(g.day).share * (wentHalves(g) ? BABA.halves : 1));
/** Whether this morning there are sacks to speak of. */
export const sacksAsked = (g: Stall): boolean => babaStage(g) === 'here' && g.phase === 'before' && g.baba!.asked !== season(g.day);

export function answerBaba(g: Stall, yes: boolean): boolean {
  if (babaStage(g) !== 'waiting') return false;
  g.baba = { ...g.baba!, in: yes, later: !yes };
  return true;
}

export function answerSacks(g: Stall, yes: boolean): boolean {
  if (!sacksAsked(g) || (yes && g.cash < BABA.stake)) return false;
  if (yes) g.cash -= BABA.stake;
  g.baba = { ...g.baba!, asked: season(g.day), ...(yes && { halves: season(g.day) }) };
  return true;
}

/** Opening for the day: word of him has been heard, and sacks not spoken for are left to him. */
export function babaOpens(g: Stall): void {
  const stage = babaStage(g);
  if (stage === 'rumour') g.baba ??= { told: g.day };
  if (stage === 'here') g.baba = { ...g.baba!, asked: season(g.day) };
}
