// One new thing a day. A wedding, a shop of the bazaar, Dada's book, a day off, a kameti and the stories all used to
// arrive on whatever morning they fell due, and by the third week half a dozen waited at once. Now one of them has the
// morning, and the rest wait for a morning of their own. A day with a date to it comes on its date.
import { WHO, type Who } from '../content/characters.ts';
import { babaStage, sacksAsked } from './baba.ts';
import { nextShop } from './bazaar.ts';
import { festivalOn } from './calendar.ts';
import { partOf } from './crew.ts';
import { letterWaits, loose, parcelWaits } from './dada.ts';
import { weatherOf, type Game } from './game.ts';
import { kametiOpen } from './kameti.ts';
import { asked as wedding } from './shadi.ts';

export type News = 'fest' | 'deg' | 'leave' | 'book' | 'shop' | 'kameti' | 'baba' | 'crew' | Who;
export interface Told {
  /** The morning this was chosen for, and what it was. */
  day: number;
  id: News | null;
  /** The last morning each of them had. */
  had: Partial<Record<News, number>>;
}

/** What has a date, and takes its morning whatever else is waiting. */
function dated(g: Game): News | null {
  if (festivalOn(g.day)?.n === 1) return 'fest';
  return wedding(g)?.n === 1 ? 'deg' : null;
}
/** What is waiting for a morning, whichever it is. */
function waiting(g: Game): News[] {
  const out: News[] = [];
  if (parcelWaits(g) || letterWaits(g) !== null || loose(g, weatherOf(g))) out.push('book');
  if (g.crew?.wish) out.push('leave');
  if (nextShop(g)) out.push('shop');
  if (kametiOpen(g)) out.push('kameti');
  if (babaStage(g) === 'rumour' || (babaStage(g) === 'waiting' && !g.baba!.later) || sacksAsked(g)) out.push('baba');
  if (partOf(g)) out.push('crew');
  return [...out, ...WHO.filter((w) => g.people[w].pending)];
}
/** What this morning brings: what has a date, or else whatever has waited longest for a turn. */
export function choose(g: Game): News | null {
  const set = dated(g);
  if (set) return set;
  const had = g.told?.had ?? {};
  return waiting(g).sort((a, b) => (had[a] ?? 0) - (had[b] ?? 0))[0] ?? null;
}
/** Today's, as it was chosen when the day began; a stall saved before this was kept has it worked out. */
export const newsOf = (g: Game): News | null => (g.told?.day === g.day ? g.told.id : choose(g));

/** Chooses for the morning that is beginning. */
export function tell(g: Game): void {
  const id = choose(g);
  g.told = { day: g.day, id, had: { ...g.told?.had, ...(id && { [id]: g.day }) } };
}

/** A day off that can be given today or not at all is asked for whatever else is on. */
export const lastChance = (g: Game): boolean => !!g.crew?.wish && g.crew.wish.till <= g.day;
/** The kameti keeps its place on the Plan once it has had its morning. */
export const kametiMet = (g: Game): boolean => !!g.kam?.n || !!g.kam?.on || g.told?.had.kameti !== undefined;
