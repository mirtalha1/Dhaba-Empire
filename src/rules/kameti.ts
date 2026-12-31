// The kameti: for eight evenings eight people put in the same, and each evening one of them takes it all home. Nobody
// earns on it. An early turn is money sooner, a late one is money saved. What the others do with theirs shows at the stall.
import { risen } from './cup.ts';
import { WHO } from '../content/kameti.ts';
import { babaStage } from './baba.ts';
import type { Game } from './game.ts';
import { makeRng } from './rng.ts';
import { earning } from './shop.ts';

export type Member = keyof typeof WHO;
export const TURNS = 8, REST = 3, GIFT_DAYS = 4;
/** What a place costs each evening, small, middle and large, as a share of what a day makes. */
const PART = [0.05, 0.12, 0.25];
export const KIND = 0.05, LATE = 0.05;
/** What comes of each one's evening at your stall: more people, cheaper milk, more tips, or stars once. */
const KIN: Record<Member, { foot?: number; milk?: number; tips?: number; rep?: number }> = {
  amma: { milk: 0.08 }, darzi: { tips: 0.06 }, hajjam: { foot: 0.03 }, painter: { foot: 0.03 }, master: { rep: 0.03 }, shabana: { rep: 0.03 }, karam: { foot: 0.03 }, latif: { foot: 0.03 },
};

export interface Round {
  size: number;
  /** Who has which evening. */
  order: (Member | 'me')[];
  /** Evenings gone. */
  day: number;
  in: number;
  owe: number;
  got: number;
  /** Somebody who would like your turn: asked, and answered or not. */
  ask?: { who: Member; said?: 'yes' | 'no' };
}
export interface Kameti {
  /** Rounds finished. */
  n: number;
  /** The first day another round can begin. */
  at: number;
  on?: Round;
  gifts: { who: Member; till: number }[];
}

const roundOff = (v: number): number => {
  const k = 10 ** Math.floor(Math.log10(Math.max(100, v))), m = v / k;
  return k * [1, 1.5, 2, 3, 5, 8, 10].reduce((a, x) => (Math.abs(x - m) < Math.abs(a - m) ? x : a));
};
const shuffled = <T>(list: readonly T[], seed: number): T[] => {
  const random = makeRng(seed), out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
};

/** Rafiq Darzi asks once he and Shabbir have had their first tray from you, or sent word for one. */
export const kametiOpen = (g: Game): boolean => !!g.bazaar?.darzi && !!g.bazaar.hajjam && !g.kam?.on && g.day >= (g.kam?.at ?? 0);

/** What a place would cost each evening, going by what the stall makes now. */
export function sizes(g: Game): number[] {
  const base = Math.min(12000, Math.max(2000, earning(g) ?? 2000)), out = PART.map((v) => roundOff(base * v));
  for (const i of [1, 2]) if (out[i] <= out[i - 1]) out[i] = out[i - 1] * 2;
  return out;
}

/** The eight folded slips as they lie this round: which evening each one is. */
export const slips = (g: Game): number[] => shuffled([1, 2, 3, 4, 5, 6, 7, 8], g.seed + 991 * ((g.kam?.n ?? 0) + 1) + g.day);

export function join(g: Game, size: number, slip: number): boolean {
  if (g.phase !== 'before' || !kametiOpen(g)) return false;
  const rupees = sizes(g)[size], turn = slips(g)[slip];
  if (!rupees || !turn) return false;
  // Baba sits on the rug only once he is somebody you know
  const seventh: Member = babaStage(g) === 'here' ? 'karam' : 'latif';
  const order: (Member | 'me')[] = shuffled<Member>(['amma', 'darzi', 'hajjam', 'painter', 'master', 'shabana', seventh], g.seed + 37 * g.day);
  order.splice(turn - 1, 0, 'me');
  g.kam = { n: g.kam?.n ?? 0, at: g.kam?.at ?? 0, gifts: g.kam?.gifts ?? [], on: { size: rupees, order, day: 0, in: 0, owe: 0, got: 0 } };
  return true;
}

export const myTurn = (g: Game): number => g.kam?.on ? g.kam.on.order.indexOf('me') : -1;

/** Once in a round somebody with a real need would like your turn, the day before it or on the day itself. */
export function needy(g: Game): Member | null {
  const o = g.kam?.on, mine = myTurn(g);
  if (!o) return null;
  if (o.ask) return o.ask.said ? null : o.ask.who;
  if (!o.day || mine < o.day || mine - o.day > 1 || mine > 5) return null;
  const later = o.order.slice(mine + 2) as Member[];
  if (!later.length) return null;
  o.ask = { who: later[(g.kam!.n * 5 + o.day) % later.length] };
  return o.ask.who;
}

export function swap(g: Game, yes: boolean): boolean {
  const o = g.kam?.on, ask = o?.ask;
  if (g.phase !== 'before' || !o || !ask || ask.said) return false;
  ask.said = yes ? 'yes' : 'no';
  if (yes) {
    const mine = myTurn(g), theirs = o.order.indexOf(ask.who);
    o.order[mine] = ask.who;
    o.order[theirs] = 'me';
    g.stars = risen(g.stars, KIND);
  }
  return true;
}

/** What the turns of the others bring today. */
export function kinToday(g: Game): { foot: number; milk: number; tips: number } {
  const out = { foot: 0, milk: 0, tips: 0 };
  for (const gift of g.kam?.gifts ?? []) {
    if (gift.till < g.day) continue;
    const k = KIN[gift.who];
    out.foot += k.foot ?? 0;
    out.milk = Math.max(out.milk, k.milk ?? 0);
    out.tips += k.tips ?? 0;
  }
  return out;
}

/** One evening of it, out of a box holding this much. Who is short puts in what there is, and the rest is held back. */
export function evening(g: Game, have: number): { paid: number; got: number; notes: string[] } {
  const k = g.kam, o = k?.on;
  if (!k || !o) return { paid: 0, got: 0, notes: [] };
  const due = o.size + o.owe, paid = Math.min(due, Math.max(0, have)), notes: string[] = [];
  let got = 0;
  o.in += paid;
  o.owe = due - paid;
  const who = o.order[o.day++];
  if (who === 'me') {
    if (o.ask && !o.ask.said) o.ask.said = 'no';
    got = o.got = o.size * TURNS - o.owe;
    o.owe = 0;
    notes.push(`Your turn at the kameti: Rs ${got.toLocaleString('en-PK')}.`);
  } else {
    const swapped = o.ask?.said === 'yes' && o.ask.who === who, page = WHO[who];
    const [text] = swapped ? [page.need[2]] : page.use[k.n % page.use.length];
    notes.push(`${page.name} had the kameti. ${text}`);
    if (KIN[who].rep) g.stars = risen(g.stars, KIN[who].rep!);
    else k.gifts.push({ who, till: g.day + GIFT_DAYS * (swapped ? 2 : 1) });
  }
  if (o.day >= TURNS) {
    if (o.owe) g.stars = Math.max(0, g.stars - LATE);
    k.n++;
    delete k.on;
    k.at = g.day + REST;
    notes.push('The round of the kameti is over.');
  }
  k.gifts = k.gifts.filter((x) => x.till > g.day);
  return { paid, got, notes };
}
