// The choices that walk up to the stall while it is open. Each changes money, the stall's name or how somebody feels, and says which.
import { GOODS } from '../content/economy.ts';
import { PEOPLE, type Who } from '../content/characters.ts';
import type { Morning } from './morning.ts';
import { makeRng } from './rng.ts';
import { cupsFrom, useCup } from './stock.ts';
import { spanOf } from './day.ts';

export type VisitId = 'faqir' | 'milkman' | 'bus' | 'credit' | 'friend' | 'sipahi' | 'kettle';
export interface Visit {
  id: VisitId;
  /** When in the day it comes up, and until when it waits for an answer. */
  at: number;
  until: number;
  /** Whose favour it is. */
  who?: Who;
  /** What was answered, and what came of it. */
  answer?: 'yes' | 'no';
  said?: string;
}
/** Money lent over a counter, to come back on a later day, or not. */
export interface Debt { day: number; rupees: number; pays: boolean }

const ORDER: readonly VisitId[] = ['faqir', 'milkman', 'bus', 'credit', 'friend', 'sipahi', 'kettle'];
const FROM_DAY: Partial<Record<VisitId, number>> = { bus: 2, credit: 2, sipahi: 4, kettle: 5 };

/** The two that come today: they take turns, so that nothing comes back for a few days. */
export function planVisits(seed: number, day: number, span: number, met: readonly Who[]): Visit[] {
  const out: Visit[] = [];
  for (let k = (day - 1) * 2; out.length < 2 && k < (day - 1) * 2 + ORDER.length * 2; k++) {
    const id = ORDER[k % ORDER.length];
    if (day < (FROM_DAY[id] ?? 1) || (id === 'friend' && !met.length) || out.some((v) => v.id === id)) continue;
    const at = Math.round(span * (out.length ? 0.66 : 0.28));
    out.push({ id, at, until: Math.min(span, at + Math.max(45, Math.round(span / 5))), ...(id === 'friend' && { who: met[Math.floor(makeRng(seed + day * 57)() * met.length)] }) });
  }
  return out;
}

/** The one waiting for an answer just now. */
export const waiting = (m: Morning): Visit | null => m.visits?.find((v) => !v.answer && m.time >= v.at && m.time < Math.min(v.until, spanOf(m))) ?? null;

export interface Ctx {
  /** What may be spent just now. */
  money: number;
  seed: number;
  day: number;
  /** A full pack of milk today, in rupees. */
  milk: number;
}
export interface Offer {
  ask: string;
  yes: string;
  no: string;
  /** Why yes cannot be had just now. */
  cant?: string;
}
/** What an answer does. */
export interface Outcome {
  /** Cups sold at the counter's price, all at once. */
  sell?: number;
  /** Cups poured for nothing. */
  give?: number;
  /** Money in or out of the box, apart from cups. */
  money?: number;
  /** Added to the stall's name when it shuts. */
  nudge?: number;
  /** Steps of milk put on the shelf, and whether they will turn before night. */
  milk?: number;
  turns?: boolean;
  debt?: Debt;
  /** One more cup between you and someone. */
  friend?: Who;
  said: string;
}

const fives = (n: number) => Math.max(5, Math.round(n / 5) * 5);
export const busCups = (m: Morning): number => Math.max(4, Math.min(12, Math.round(spanOf(m) / 30)));
const DRIVER_CUPS = 5;
const dice = (c: Ctx, salt: number) => makeRng(c.seed + c.day * 911 + salt)();
const stars = (n: number) => `Stars ${n > 0 ? '+' : '−'}${Math.abs(n).toFixed(2)} tonight.`;
const lacks = (m: Morning, cups: number): string | undefined => (cupsFrom(m.shelf, m.settings.recipe, m.settings.sweet) < cups ? 'Not enough on the shelf for that.' : undefined);
const short = (c: Ctx, rupees: number): string | undefined => (c.money < rupees ? 'Not enough in the box.' : undefined);

/** The question and its two answers, as they stand. */
export function offer(v: Visit, m: Morning, c: Ctx): Offer {
  const price = m.settings.price;
  if (v.id === 'faqir') return { ask: 'A faqir stops and asks for a cup, in God’s name.', yes: 'Pour him one', no: 'Not today', cant: lacks(m, 1) };
  if (v.id === 'milkman') {
    const rupees = fives(c.milk * 0.6);
    return { ask: `The milkman has a can left over, ${Math.round((1 - rupees / c.milk) * 100)}% off at Rs ${rupees}. It may turn before night.`, yes: 'Take it', no: 'Leave it', cant: short(c, rupees) };
  }
  if (v.id === 'bus') return { ask: `A bus has pulled in. ${busCups(m)} want chai at once, and your regulars are waiting.`, yes: 'Serve the bus first', no: 'Keep the line’s turn', cant: lacks(m, busCups(m)) };
  if (v.id === 'credit') return { ask: `A truck driver wants ${DRIVER_CUPS} cups now and says he will pay Rs ${fives(DRIVER_CUPS * price * 1.5)} in three days.`, yes: 'Trust him', no: 'Cash only', cant: lacks(m, DRIVER_CUPS) };
  if (v.id === 'friend') return { ask: `${PEOPLE[v.who!].name} sends a message: no money till the month ends. Send a cup over?`, yes: 'Send it', no: 'Say sorry', cant: lacks(m, 1) };
  if (v.id === 'sipahi') return { ask: 'A policeman says your bench is on the road.', yes: 'Chai and Rs 50', no: 'Argue', cant: short(c, 50) ?? lacks(m, 1) };
  return { ask: 'The kettle has sprung a leak. A man who mends pots is passing and wants Rs 120.', yes: 'Have it fixed', no: 'Leave it', cant: short(c, 120) };
}

export function outcome(v: Visit, yes: boolean, m: Morning, c: Ctx): Outcome {
  const price = m.settings.price;
  if (v.id === 'faqir') return yes ? { give: 1, nudge: 0.03, said: `The bench saw you pour it. ${stars(0.03)}` } : { nudge: -0.02, said: `He moved on, and someone noticed. ${stars(-0.02)}` };
  if (v.id === 'milkman') {
    if (!yes) return { said: 'He cycled on with his can.' };
    const rupees = fives(c.milk * 0.6);
    return { money: -rupees, milk: GOODS.milk.pack, turns: dice(c, 3) < 0.3, said: `Rs ${rupees} paid, and a full can of milk is on the shelf.` };
  }
  if (v.id === 'bus') {
    const n = busCups(m);
    return yes ? { sell: n, nudge: -0.03, said: `${n} cups and Rs ${n * price} in one go. Your regulars grumbled. ${stars(-0.03)}` } : { nudge: 0.03, said: `The bus left dry, and your regulars saw you keep their turn. ${stars(0.03)}` };
  }
  if (v.id === 'credit') {
    if (!yes) return { nudge: -0.01, said: `He drove on muttering. ${stars(-0.01)}` };
    return { give: DRIVER_CUPS, debt: { day: c.day + 3, rupees: fives(DRIVER_CUPS * price * 1.5), pays: dice(c, 5) < 0.75 }, said: `${DRIVER_CUPS} cups on his word. Watch for him on day ${c.day + 3}.` };
  }
  if (v.id === 'friend') {
    const name = PEOPLE[v.who!].name;
    return yes ? { give: 1, friend: v.who, said: `${name} will not forget it. You two are one cup closer.` } : { nudge: -0.01, said: `${name} went without. ${stars(-0.01)}` };
  }
  if (v.id === 'sipahi') {
    if (yes) return { give: 1, money: -50, said: 'He finished his cup and saw nothing. Rs 50 gone.' };
    const won = dice(c, 7) < 0.5, fine = Math.min(150, Math.max(0, c.money));
    return won ? { nudge: 0.02, said: `You held your ground and the bench stayed. ${stars(0.02)}` } : { money: -fine, said: `He wrote you a fine of Rs ${fine}.` };
  }
  if (yes) return { money: -120, nudge: 0.01, said: `The kettle works again. Rs 120 paid. ${stars(0.01)}` };
  return dice(c, 9) < 0.5 ? { nudge: -0.04, said: `It dripped soot into a cup, and people talked. ${stars(-0.04)}` } : { said: 'A dab of dough held it for the day.' };
}

/** Puts the outcome on the morning: the shelf, the takings and the name. Money and friendships that outlive the day are the caller's. */
export function apply(m: Morning, o: Outcome): void {
  const t = m.tally, price = m.settings.price;
  for (let i = 0; i < (o.sell ?? 0) + (o.give ?? 0); i++) useCup(m.shelf, m.settings.recipe, m.settings.sweet);
  if (o.sell) {
    // a cup sold in a rush is judged like the rest of the day's
    t.happiness += o.sell * (t.sold ? t.happiness / t.sold : 0);
    t.sold += o.sell;
    t.took += o.sell * price;
  }
  if (o.money) t.other = (t.other ?? 0) + o.money;
  if (o.milk) {
    m.shelf.milk += o.milk;
    if (o.turns) m.turns = (m.turns ?? 0) + o.milk;
    m.soldOut = m.soldOut?.good === 'milk' ? null : m.soldOut;
  }
  if (o.nudge) m.nudge = (m.nudge ?? 0) + o.nudge;
}

