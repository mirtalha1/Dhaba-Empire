// Weddings: when one comes, what the family asks for, who carries the deg, and what came of it.
import { ASKS, BOYS, DEG, DEG_AT, FAMILIES, PRICED, DAYS, type Family } from '../content/shadi.ts';
import { PLEASED, CROSS, type Sent, type Tray } from './bazaar.ts';
import { festivalOn, seasonOf } from './calendar.ts';
import { isOff } from './crew.ts';
import { keepsake } from './decor.ts';
import type { Game } from './game.ts';

/** This wedding so far: the day of its barat, how the last deg went down, and how many went well enough. */
export interface Shadi { at: number; mood: number; ok: number }
/** Who carries today's deg (1 Guddu, 2 two boys) and which price is asked. */
export interface Deg { day: number; go: 1 | 2; ask: 0 | 1 | 2 }
export interface Asked { n: 1 | 2 | 3; at: number; family: Family; cups: number }

/** The first weeks are for learning the stall. */
const FIRST = 15;

/** The barat of this week, on a Hafta, or a Budh when a feast is in the way. Nobody marries in the heat. */
export function baratIn(week: number): number {
  if (week < 0) return 0;
  for (const d of [7 * week + 6, 7 * week + 3]) if (seasonOf(d).id !== 'garmi' && [d - 1, d, d + 1].every((x) => !festivalOn(x))) return d;
  return 0;
}

/** The wedding on this day, if one is on: which of its days, and which family's. */
export function weddingOn(day: number): { n: 1 | 2 | 3; at: number; family: Family } | null {
  if (day < FIRST) return null;
  const week = Math.floor((day - 1) / 7), at = baratIn(week);
  if (!at || Math.abs(day - at) > 1) return null;
  let before = 0;
  for (let k = 2; k < week; k++) if (baratIn(k)) before++;
  return { n: (day - at + 2) as 1 | 2 | 3, at, family: FAMILIES[before % FAMILIES.length] };
}

const chapter = (g: Game): number => Math.min(2, g.since?.length ?? 0);
export const boysFee = (g: Game): number => BOYS[chapter(g)];

/** What is asked of the stall today. A family that was let down asks somebody else for the rest of its wedding. */
export function asked(g: Game): Asked | null {
  const w = g.city ? null : weddingOn(g.day);
  if (!w) return null;
  const s = g.shadi?.at === w.at ? g.shadi : null;
  if (s && s.mood < 0) return null;
  const cups = 2 * Math.round((DEG[chapter(g)][w.n - 1] * w.family.size * (s && s.mood > 0 ? 1.25 : 1) * (1 + 0.1 * Math.min(5, g.weds ?? 0))) / 2);
  return { ...w, cups };
}

export const degToday = (g: Game): Deg | null => (g.deg && g.deg.day === g.day && asked(g) ? g.deg : null);
export const canCarry = (g: Game): boolean => (g.things as readonly string[]).includes('guddu') && !isOff(g, 'guddu');

/** Yes, no, who carries and at what price, before the shutter is up. */
export function setDeg(g: Game, go: 0 | 1 | 2, ask: 0 | 1 | 2): boolean {
  if (g.phase !== 'before' || !asked(g) || (go === 1 && !canCarry(g)) || !(ask in ASKS)) return false;
  if (go) g.deg = { day: g.day, go, ask }; else delete g.deg;
  return true;
}

/** The deg as a tray of the morning: it boils on a fire of its own, so the stove is not held up. */
export function degTray(g: Game): Tray | null {
  const d = degToday(g);
  if (!d) return null;
  const a = asked(g)!;
  return { id: 'shadi', n: a.cups, at: DEG_AT[a.n - 1], pay: ASKS[d.ask], own: true, purse: a.family.purse, ...(d.go === 1 && { guddu: true }) };
}

export interface Wedding { paid: number; cups: number; of: number; worth: number; tip: number; fee: number; stars: number; notes: string[] }

/** After a day with a wedding on: the money, the name and, after three good days, the groom's sehra. */
export function bookShadi(g: Game, sent: readonly Sent[]): Wedding | null {
  const a = asked(g), d = degToday(g);
  delete g.deg;
  if (!a) return null;
  const s = (g.shadi = g.shadi?.at === a.at ? g.shadi : { at: a.at, mood: 0, ok: 0 }), r = sent.find((x) => x.id === 'shadi');
  if (!d || !r) { s.mood = Math.min(0, s.mood); return null; }
  const good = r.n === r.of && r.mood >= PLEASED, bad = r.n < r.of * 0.6 || r.mood < CROSS;
  const tip = good ? Math.round(r.worth * a.family.tip) : 0, fee = d.go === 2 ? boysFee(g) : 0, day = DAYS[a.n - 1].toLowerCase();
  s.mood = good ? 1 : bad ? -1 : 0;
  if (!bad) s.ok++;
  const notes = [bad ? (r.n < r.of * 0.6 ? `The ${day} ran out of chai: ${r.n} of ${r.of} cups, and the guests were still coming.` : `The ${day} left its chai standing. ${a.family.head} will ask somebody else.`)
    : good ? `The ${day} emptied the deg: ${r.n} cups, and people asked whose chai it was.` : `Chai for the ${day}: ${r.n} of ${r.of} cups.`];
  const priced = PRICED[a.family.kind][d.ask];
  if (priced) notes.push(priced);
  const stars = a.family.rep[d.ask] + (good ? 0.02 : bad ? -0.04 : 0);
  if (a.n === 3 && s.ok === 3) {
    g.weds = (g.weds ?? 0) + 1;
    if (!g.decor?.own.includes('sehra')) { keepsake(g, 'sehra'); notes.push('Three days, three degs. The groom’s sehra is yours, for the wall.'); }
  }
  return { paid: r.worth + tip - fee, cups: r.n, of: r.of, worth: r.worth, tip, fee, stars, notes };
}

/** Said the evening before a mehndi. */
export function cardTomorrow(g: Game): string | null {
  const w = g.city ? null : weddingOn(g.day + 1);
  return w && w.n === 1 ? `${w.family.head} has sent a wedding card. ${w.family.girl}’s mehndi is tomorrow.` : null;
}
