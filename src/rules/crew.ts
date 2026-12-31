// The register of those who work for you: days worked, their stories, the days off they ask for, and what each brings.
import { risen } from './cup.ts';
import { APART, ASKS, CREW_IDS, CREW_NAMES, LEAVE, LIFE, NAMED, SOFT, STORIES, TOLD, type Crew } from '../content/crew.ts';
import { THINGS } from '../content/economy.ts';
import type { Game } from './game.ts';
import type { Perks } from './things.ts';

export interface Hand {
  /** Days worked. */
  n: number;
  /** Parts of their story told, and the days worked when the last was. */
  beat: number;
  at: number;
  /** What was answered to their question. */
  kind?: 'yes' | 'no';
  /** Days still away, and what is left of an advance. */
  gone: number;
  owes: number;
  /** Days left of being pleased, or put out, about a day off. */
  glad: number;
  sulk: number;
  /** The last seven days: p for present, c for away. */
  log: string;
  /** Days off asked for so far. */
  asked: number;
}
export interface Wish { id: Crew; kind: number; till: number; today?: boolean }
export interface Register {
  hands: Partial<Record<Crew, Hand>>;
  /** The day a part of a story was last told: one a day for all of them. */
  told: number;
  /** The first day another day off can be asked for. */
  next: number;
  turn: number;
  wish?: Wish;
}

/** How much of a helper's good or poor day shows in the number who stop. */
const SHOWS = 0.3;
const fresh = (): Hand => ({ n: 0, beat: 0, at: -9, gone: 0, owes: 0, glad: 0, sulk: 0, log: '', asked: 0 });
const registerOf = (g: Game): Register => (g.crew ??= { hands: {}, told: 0, next: 0, turn: 0 });
export const handOf = (g: Game, id: Crew): Hand => g.crew?.hands[id] ?? fresh();
export const hiredCrew = (g: Game): Crew[] => CREW_IDS.filter((id) => (g.things as readonly string[]).includes(id));

export const isOff = (g: Game, id: Crew): boolean => handOf(g, id).gone > 0 || !!(g.crew?.wish?.today && g.crew.wish.id === id);
/** How much of their usual work gets done: 1 is all of it. */
export function effort(g: Game, id: Crew): number {
  const h = handOf(g, id);
  if (isOff(g, id)) return LIFE[id].stand;
  const lasting = h.beat < TOLD.length ? 0 : h.kind === 'yes' ? 1 : SOFT;
  return (1 + LIFE[id].gain * lasting) * (h.glad ? LEAVE.happy : h.sulk ? LEAVE.slow : 1);
}

/** How much of the pouring depends on somebody else carrying the glasses. */
const CARRIES = 0.2;

/** What their day's work does to the stall, over and above what the things themselves do. */
export function withCrew(perks: Perks, g: Game): Perks {
  const out = { ...perks }, has = hiredCrew(g);
  // what was done for them is remembered as long as they are here
  const settles = has.reduce((a, id) => { const h = handOf(g, id); return a + (h.beat >= TOLD.length && h.kind === 'yes' ? NAMED[id]?.settles ?? 0 : 0); }, 0);
  if (settles) out.name = (out.name ?? 0) + settles;
  if (has.includes('bashir')) out.pour /= effort(g, 'bashir');
  // the cooking is what draws people, so a cook in good heart, or a sister standing in, shows in how many stop
  if (has.includes('nasreen')) { out.more *= 1 + (effort(g, 'nasreen') - 1) * SHOWS; out.plates = (out.plates ?? 1) * effort(g, 'nasreen'); }
  if (has.includes('guddu')) {
    const short = effort(g, 'guddu') - 1;
    out.pour /= 1 + short * CARRIES;
    for (const t of THINGS as readonly { id: string; patience?: number; tip?: number }[]) {
      if (!t.id.startsWith('guddu') || !(g.things as readonly string[]).includes(t.id)) continue;
      out.patience += (t.patience ?? 0) * short;
      out.tip += (t.tip ?? 0) * short;
    }
  }
  return out;
}

/** Whose story has a part to tell, when the shutter is down. */
export function due(g: Game): Crew | null {
  if (g.phase === 'open' || g.crew?.told === g.day) return null;
  const ready = hiredCrew(g).filter((id) => {
    const h = handOf(g, id);
    if (h.gone || h.beat >= TOLD.length || h.n < h.at + APART || (h.beat === ASKS && g.crew?.wish?.today && g.crew.wish.id === id)) return false;
    // the one who was let go comes back with the end of it, without waiting
    return h.n >= TOLD[h.beat] || (h.beat > ASKS && h.kind === 'yes' && !!LIFE[id].days);
  });
  return ready.sort((a, b) => handOf(g, a).beat - handOf(g, b).beat || handOf(g, a).at - handOf(g, b).at)[0] ?? null;
}

export interface Part { id: Crew; text: string; quote?: string; ask?: { yes: string; no: string; cost: number } }
/** The part that is waiting, as it is to be told. */
export function partOf(g: Game): Part | null {
  const id = due(g);
  if (!id) return null;
  const h = handOf(g, id), s = STORIES[id].story;
  if (h.beat === ASKS) { const q = s[2]; return { id, text: q.text, ask: { yes: q.a, no: q.b, cost: LIFE[id].cost } }; }
  if (h.beat < ASKS) { const p = s[h.beat] as { text: string; quote: string }; return { id, text: p.text, quote: p.quote }; }
  const end = s[3] as { yes: string; no: string; quote: string; quoteNo?: string };
  return h.kind === 'yes' ? { id, text: end.yes, quote: end.quote } : { id, text: end.no, quote: end.quoteNo ?? end.quote };
}

/** Puts a part away, answering it where it asks. Returns what is said to that, or false where it cannot be done. */
export function hear(g: Game, id: Crew, reply: 'yes' | 'no' | 'ok'): string | false {
  if (due(g) !== id) return false;
  const h = { ...handOf(g, id) }, life = LIFE[id];
  let said = '';
  if (h.beat === ASKS) {
    if (reply === 'ok' || (reply === 'yes' && g.cash < life.cost)) return false;
    h.kind = reply;
    said = STORIES[id].story[2][reply];
    if (reply === 'yes') {
      g.cash -= life.cost;
      if (life.back) h.owes = life.cost;
      if (life.days) { h.gone = life.days; if (g.crew?.wish?.id === id) delete g.crew.wish; }
    }
  } else if (reply !== 'ok') return false;
  h.beat++;
  h.at = h.n;
  const register = registerOf(g);
  register.hands[id] = h;
  register.told = g.day;
  if (h.beat === TOLD.length) {
    said = STORIES[id].brings[h.kind === 'yes' ? 0 : 1];
    g.stars = risen(g.stars, NAMED[id]?.[h.kind === 'yes' ? 'yes' : 'no'] ?? 0);
  }
  return said;
}

/** Gives the day off that is asked for, or takes it back, before the shutter goes up. */
export function giveDay(g: Game): boolean {
  if (g.phase !== 'before' || !g.crew?.wish) return false;
  g.crew.wish.today = !g.crew.wish.today;
  return true;
}

/** The night after a day: the register is written up, an advance comes back a little, and days away run out. */
export function book(g: Game): { advance: number; notes: string[] } {
  const has = hiredCrew(g), notes: string[] = [];
  let advance = 0;
  if (!has.length) return { advance, notes };
  const register = registerOf(g), wish = register.wish;
  for (const id of has) {
    const h = (register.hands[id] ??= fresh()), off = isOff(g, id);
    h.log = (h.log + (off ? 'c' : 'p')).slice(-7);
    if (!off) h.n++;
    if (h.glad) h.glad--;
    if (h.sulk) h.sulk--;
    if (h.gone && --h.gone === 0) { h.at = h.n - APART + 1; notes.push(`${CREW_NAMES[id]} is back.`); }
    if (h.owes) {
      const pay = Math.min(h.owes, LIFE[id].cost / LIFE[id].back!);
      h.owes -= pay;
      advance += pay;
      if (!h.owes) notes.push(`${CREW_NAMES[id]} has paid back the whole advance.`);
    }
  }
  if (wish) {
    const h = register.hands[wish.id], asked = STORIES[wish.id].wish[wish.kind];
    if (h && wish.today) { h.glad = LEAVE.glad; notes.push(asked.did); delete register.wish; }
    else if (!h || g.day >= wish.till) { if (h) { h.sulk = LEAVE.sulk; notes.push(asked.miss); } delete register.wish; }
  }
  if (!register.wish && g.day >= register.next) {
    const can = has.filter((id) => register.hands[id]!.n >= LEAVE.from && !register.hands[id]!.gone);
    if (can.length) {
      const id = can[register.turn++ % can.length], h = register.hands[id]!;
      register.wish = { id, kind: h.asked++ % STORIES[id].wish.length, till: g.day + LEAVE.days };
      register.next = g.day + LEAVE.every;
    }
  }
  return { advance, notes };
}
