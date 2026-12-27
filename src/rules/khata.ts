// The udhaar khata: what is owed to the stall and what the stall owes, as the game data holds it. No drawing, no page.
import { SHOPS, SHOP_IDS } from '../content/bazaar.ts';
import { CREW_NAMES, LIFE, type Crew } from '../content/crew.ts';
import { handOf, hiredCrew } from './crew.ts';
import type { Game } from './game.ts';
import type { Kameti } from './kameti.ts';
import { daysToPayday } from './week.ts';

/** One line of the khata: who, how much, and the day it comes or how it is paid. */
export interface Entry {
  name: string;
  rupees: number;
  /** Days from today until it is due: 0 is today, 1 tomorrow. Absent where there is no fixed day. */
  days?: number;
  /** How it gets paid, where there is no fixed day. */
  how?: string;
}

export interface Khata {
  /** Owed to the stall: drivers, bazaar shops, helpers paying back an advance. */
  due: Entry[];
  /** What the stall owes: the shopkeeper, and a kameti round short. */
  owed: Entry[];
  /** Money owed to the stall. */
  theyOwe: number;
  /** Money the stall owes. */
  youOwe: number;
}

const ADVANCE_HOW = (id: Crew): string => {
  const life = LIFE[id];
  return `Paid back from the wage, a little each night (Rs ${life.cost} over ${life.back} nights).`;
};
const KAMETI_HOW = (k: Kameti | undefined): string => {
  const o = k?.on;
  if (!o) return '';
  const next = o.order[o.day] === 'me';
  const over = o.day >= o.order.length;
  return over ? 'Added to the last evening of the round.' : next ? 'Comes out of your share on your turn this evening.' : 'Added to the next evening you put in.';
};

/** What is owed each way, from the game data as it stands. A debt's `pays` is never read. */
export function khata(g: Game): Khata {
  const due: Entry[] = [];
  // truck drivers who drank on their word: the day they said they would come back
  for (const d of g.debts ?? []) due.push({ name: 'Truck driver', rupees: d.rupees, days: Math.max(0, d.day - g.day) });
  // the bazaar shops with something written down; they pay on Jumerat
  for (const id of SHOP_IDS) {
    const k = g.bazaar?.[id];
    if (k && k.owed > 0) due.push({ name: SHOPS[id].name, rupees: k.owed, days: daysToPayday(g.day) });
  }
  // helpers still paying back an advance, by name
  for (const id of hiredCrew(g)) {
    const h = handOf(g, id);
    if (h.owes > 0) due.push({ name: CREW_NAMES[id], rupees: h.owes, how: ADVANCE_HOW(id) });
  }
  const owed: Entry[] = [];
  const shop = Math.max(0, g.owed) + Math.max(0, g.lent);
  if (shop > 0) owed.push({ name: 'The shopkeeper', rupees: shop, how: 'Paid first out of each day’s takings, as much as there is.' });
  const kam = g.kam?.on?.owe ?? 0;
  if (kam > 0) owed.push({ name: 'Rafiq Darzi’s kameti', rupees: kam, how: KAMETI_HOW(g.kam) });
  return { due, owed, theyOwe: due.reduce((a, e) => a + e.rupees, 0), youOwe: owed.reduce((a, e) => a + e.rupees, 0) };
}

/** A day in plain words: today, tomorrow, or in so many days. */
export const dayWords = (days: number): string => (days <= 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`);
