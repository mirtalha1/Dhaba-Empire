// Everything the stall can have, in one list: what it costs, whether it can be bought this morning, and if not, what it waits for.
import { CHAPTERS } from '../content/chapters.ts';
import { CREW_IDS } from '../content/crew.ts';
import { DECOR_KINDS, PIECES, type DecorKind } from '../content/decor.ts';
import { NAAN, STEPS, THINGS } from '../content/economy.ts';
import { room } from './decor.ts';
import { seasonOf } from './calendar.ts';
import { weatherFor } from './weather.ts';
import { cashNow, chapterOf, newToday, offeredNow, piecesNow, priceOfThing, stallDay, stepsOf, stockQuote, expectedGiveUps, type Game } from './game.ts';

export const GROUPS = [
  { id: 'stall', name: 'Stall' },
  { id: 'comfort', name: 'Comfort' },
  { id: 'kitchen', name: 'Kitchen' },
  { id: 'helpers', name: 'Helpers' },
  { id: 'building', name: 'Building' },
  { id: 'decor', name: 'Decorations' },
] as const;
export type Group = (typeof GROUPS)[number]['id'];

const GROUP_OF: Record<string, Group> = {
  rusks: 'kitchen', packets: 'kitchen', sacking: 'kitchen', kettle: 'kitchen', burner: 'kitchen', elaichi: 'kitchen', adrak: 'kitchen', gur: 'kitchen', pudina: 'kitchen', dalcheeni: 'kitchen', malai: 'kitchen', zafran: 'kitchen', lassi: 'kitchen', samovar: 'kitchen', store: 'kitchen', tandoor: 'kitchen', fridge: 'kitchen', freezer: 'kitchen', tawa: 'kitchen', nimbu: 'kitchen', qehwa: 'kitchen', samosa: 'kitchen', kabab: 'kitchen', kulfi: 'kitchen',
  matka: 'comfort', radio: 'comfort', bench: 'comfort', bench2: 'comfort', mez: 'comfort', charpai: 'comfort', charpai2: 'comfort', charpai3: 'comfort', dari: 'comfort', tarp: 'comfort', ghari: 'comfort', tv: 'comfort', generator: 'comfort',
  nasreen: 'helpers', bashir: 'helpers', guddu: 'helpers', nasreen2: 'helpers', bashir2: 'helpers', guddu2: 'helpers', nasreen3: 'helpers', bashir3: 'helpers', guddu3: 'helpers',
  tarpal: 'building', chhappar: 'building', tin: 'building', pakka: 'building', meter: 'building', hall: 'building', parking: 'building',
};

export interface Ware {
  id: string;
  /** A thing does something; a decoration is for the look, one of each kind up at a time. */
  of: 'thing' | 'piece';
  group: Group;
  kind?: DecorKind;
  name: string;
  /** Who brings it and why it is here, for a thing; a decoration has none. */
  bringer?: string;
  does: string;
  /** Nothing for what is won and never sold. */
  price?: number;
  state: 'yours' | 'buy' | 'later';
  /** Whether a decoration that is owned is up now. */
  up?: boolean;
  /** What it waits for, in words. */
  lock?: string;
  /** The morning it comes on sale, where that is known. */
  from?: number;
}

const ORDER = { buy: 0, later: 1, yours: 2 } as const;
/** What can be bought now comes first, then what is locked, and what is owned last. */
export const orderOf = (w: Ware): number => ORDER[w.state];
/** The shop's order within each of those: what comes sooner, then what costs less. */
export const byShopOrder = (a: Ware, b: Ware): number => orderOf(a) - orderOf(b) || (a.from ?? 999) - (b.from ?? 999) || (a.price ?? 1e9) - (b.price ?? 1e9);

/** The helper a level of training belongs to, and which step it is, or null for a thing with no levels. */
function crewLevel(id: string): { base: string; level: number } | null {
  for (const base of CREW_IDS) {
    if (id === base) return { base, level: 1 };
    if (id === `${base}2`) return { base, level: 2 };
    if (id === `${base}3`) return { base, level: 3 };
  }
  return null;
}
/** Which level a thing is, or 0 where it has only the one. Each helper has two steps of training. */
export const levelOf = (id: string): number => crewLevel(id)?.level ?? 0;
/** Every level of a thing, from its first to its last. */
export function chainOf(id: string): string[] {
  const crew = crewLevel(id);
  if (!crew) return [id];
  return [crew.base, ...([2, 3] as const).map((n) => `${crew.base}${n}`)].filter((x) => THINGS.some((t) => t.id === x));
}

/** The share of the price held in the cash box and the gullak, rounded down so it never says 100% while short. */
export const savingShare = (g: Game, price: number): number => (price > 0 ? Math.max(0, Math.min(100, Math.floor(((cashNow(g) + (g.pot?.in ?? 0)) / price) * 100))) : 0);

/** The three big purchases: the electricity meter, the clay tandoor and the family hall. */
export const BIG_IDS = ['meter', 'tandoor', 'hall'] as const;
export type BigId = (typeof BIG_IDS)[number];

/** What each big purchase really adds, in short plain words taken from the rules that use it. */
const BIG_ADDS: Record<BigId, readonly string[]> = {
  meter: ['Open until 11 at night, so more people come', 'Everything electric runs at once', 'The bill is Rs 20 a day for each thing it runs, not Rs 50'],
  tandoor: [`Naan to sell beside the chai, at Rs ${NAAN.price}`, 'More takers in fog or rain', 'Naan is made from atta bought at the market'],
  hall: ['Families of three to six, mostly later in the day', 'They stay longer and often eat something', 'A second stove pours cups faster'],
};

export interface Big { chapter: number; adds: readonly string[] }
/** The chapter of a big purchase and what it adds, or null for anything else. */
export function bigOf(id: string): Big | null {
  const thing = THINGS.find((t) => t.id === id), adds = BIG_ADDS[id as BigId];
  return thing && adds ? { chapter: 'ch' in thing ? thing.ch : 1, adds } : null;
}

const NEEDS: Record<string, string> = { roof: 'Needs a roof first', pakka: 'Needs the brick room first', charpai: 'Needs a charpai first', bench: 'Needs the first bench first', charpai2: 'Needs a second charpai first', fridge: 'Needs the fridge first', nasreen: 'Needs Nasreen Apa first', bashir: 'Needs Bashir Chacha first', guddu: 'Needs Guddu first', nasreen2: 'Needs the bigger karahi first', bashir2: 'Needs the second kettle first', guddu2: 'Needs the tray first' };

/** What something that is not on sale yet waits for. `from` puts the soonest first. */
function waits(g: Game, p: { step?: number; ch?: number; day?: number }): { lock?: string; from?: number } {
  const left = (p.day ?? 0) - stallDay(g);
  if (left > 0) return { from: 0, lock: left > 1 ? `Comes in ${left} days` : 'Comes tomorrow' };
  if (p.ch) return g.since?.[p.ch - 2] === undefined ? { from: 10 * p.ch, lock: `Comes with ${CHAPTERS[p.ch - 1].name}` } : {};
  if (!p.step || p.step <= stepsOf(g).length) return {};
  const { cups, days } = STEPS[p.step];
  return { from: p.step, lock: `After ${cups} cups sold and ${days} days` };
}

/** What the next step of the first chapter still needs, in one line, and the pieces the Goal tab shows for it. */
export interface NextArrival {
  title: string;
  name?: string;
  more?: boolean;
  need?: string;
  cups?: readonly [number, number];
  days?: readonly [number, number];
}
export function nextArrival(g: Game): NextArrival | null {
  const n = stepsOf(g).length + 1, step = STEPS[n];
  if (!step || chapterOf(g) > 1) {
    const ch = chapterOf(g) + 1;
    return ch <= CHAPTERS.length && THINGS.some((t) => 'ch' in t && t.ch === ch) ? { title: `More for the stall comes with ${CHAPTERS[ch - 1].name}.` } : null;
  }
  const brings = THINGS.filter((t) => 'step' in t && t.step === n && !g.things.includes(t.id));
  const lead = brings.find((t) => GROUP_OF[t.id] === 'helpers') ?? brings[0];
  if (!lead) return null;
  const cups = step.cups - (g.served ?? 0), closed = step.days - (stallDay(g) - (g.phase === 'done' ? 0 : 1));
  const need = [cups > 0 ? `${cups} more ${cups === 1 ? 'cup' : 'cups'} sold` : '', closed > 0 ? `${closed} more ${closed === 1 ? 'day' : 'days'}` : ''].filter(Boolean).join(' and ');
  const name = `${lead.name}${brings.length > 1 ? ' and other new things' : ''}`;
  return {
    title: need ? `${name}${brings.length > 1 ? ' come' : ' comes'} after ${need}.` : `${name}${brings.length > 1 ? ' come' : ' comes'} tomorrow.`,
    name, more: brings.length > 1, need: need || undefined,
    cups: [Math.min(step.cups, Math.max(0, g.served ?? 0)), step.cups],
    days: [Math.min(step.days, Math.max(0, step.days - closed)), step.days],
  };
}
export function nextNew(g: Game): string {
  return nextArrival(g)?.title ?? '';
}

export function wares(g: Game): Ware[] {
  const things = offeredNow(g).map((t) => t.id as string), pieces = piecesNow(g).map((p) => p.id);
  const out: Ware[] = [];
  for (const t of THINGS) {
    // whoever minds the old stall is not there to be hired at the new one
    if (g.city && g.home && t.id.startsWith(g.home.manager)) continue;
    const base = { id: t.id, of: 'thing' as const, group: GROUP_OF[t.id] ?? 'stall', name: t.name, bringer: t.bringer, does: t.does, ...(!('free' in t) && { price: priceOfThing(g, t.id) }) };
    if (g.things.includes(t.id)) out.push({ ...base, state: 'yours' });
    else if (things.includes(t.id)) out.push({ ...base, state: 'buy' });
    else {
      const w = waits(g, t as { step?: number; ch?: number; day?: number });
      out.push({ ...base, state: 'later', ...w, lock: w.lock ?? NEEDS[(t as { needs?: string }).needs ?? 'roof'] });
    }
  }
  for (const p of PIECES) {
    const k = DECOR_KINDS.find((x) => x.id === p.kind)!;
    const base = { id: p.id, of: 'piece' as const, group: 'decor' as const, kind: p.kind, name: p.name, does: `${k.name}.`, price: p.rupees };
    if (g.decor?.own.includes(p.id)) out.push({ ...base, state: 'yours', up: g.decor.at[p.kind] === p.id });
    else if (pieces.includes(p.id)) out.push({ ...base, state: 'buy' });
    else if (p.earn) out.push({ ...base, state: 'later', lock: `Not sold. ${p.earn}.` });
    else {
      const w = waits(g, p), needs = !room(g.things, p.kind) && 'needs' in k ? NEEDS[k.needs] : undefined;
      out.push({ ...base, state: 'later', ...w, lock: needs ?? w.lock });
    }
  }
  return out;
}

/** What a day has lately left in the box, after the stock it was bought with. Nothing until a day has been traded. */
export function earning(g: Game): number | null {
  const days = g.takings?.length ? g.takings : g.report ? [g.report.after - (g.report.before - (g.report.fitted ?? 0))] : [];
  return days.length ? Math.round(days.reduce((a, b) => a + b, 0) / days.length) : null;
}

export interface Saving { ware: Ware; short: number; days: number | null }
/** What is being saved for, how much is still to go and about how many days that is. */
export function saving(g: Game): Saving | null {
  const ware = g.saving ? wares(g).find((w) => w.id === g.saving) : undefined;
  if (!ware || ware.state === 'yours' || ware.price === undefined) return null;
  const short = Math.max(0, ware.price - cashNow(g) - (g.pot?.in ?? 0)), each = earning(g);
  return { ware, short, days: !short ? 0 : each && each > 0 ? Math.ceil(short / each) : null };
}

export function saveFor(g: Game, id: string | null): void {
  if (id && wares(g).some((w) => w.id === id && w.state !== 'yours' && w.price !== undefined)) g.saving = id;
  else delete g.saving;
}

/** Things seen from far away, not at the stall: trying one on stays at the road view. */
export const TRY_ROAD: readonly string[] = ['parking', 'billboard'];
export const tryFocus = (id: string | null): 'road' | 'stall' => (id && !TRY_ROAD.includes(id) ? 'stall' : 'road');

/**
 * What the Plan puts forward: the best next thing for a young stall, by what it brings in for its price, and what makes
 * its name. Played out over week 2 a day of each brings about: packets Rs 210 for their 300, a charpai 250 for 1,200,
 * Nasreen Apa 700 for 3,000, electricity 1,500 for 6,000 and a roof. The benches bring stars. Hands come once people are
 * leaving the line: on a quiet stall their wage is more than they bring.
 */
const BEST_FIRST: readonly string[] = ['slate', 'matka', 'sacking', 'rusks', 'board', 'packets', 'bench', 'charpai', 'nasreen', 'chhappar', 'meter', 'burner', 'mez', 'bench2', 'tawa', 'tin',
  // the second chapter: what draws people, what they drink and eat, and then what saves money
  'signboard', 'qehwa', 'samovar', 'charpai2', 'tandoor', 'store', 'nasreen2', 'samosa', 'tv', 'fridge', 'slate2',
  // the third
  'hall', 'parking', 'billboard', 'charpai3', 'kabab', 'generator'];
const HANDS: readonly string[] = ['guddu', 'bashir', 'kettle'];
/** Training pays its wage only where a good many are leaving the line, as they are once the signboard is up. */
const TRAINED: readonly string[] = ['bashir2', 'guddu2', 'bashir3', 'guddu3'];
/** Cold drinks bring next to nothing before the hot weather. */
const COLD: readonly string[] = ['lassi', 'nimbu', 'kulfi'];
/** This many leaving the line in a day are worth a pair of hands. */
export const BUSY = 14, PACKED = 25;
export function nextBuy(g: Game): ReturnType<typeof offeredNow>[number] | undefined {
  const all = offeredNow(g), today = newToday(g), left = g.cash - stockQuote(g).cost;
  // with rain today or tomorrow, a cover comes before anything else
  const wet = [g.day, g.day + 1].some((day) => weatherFor(day, g.seed) === 'rain');
  const line = expectedGiveUps(g), hot = seasonOf(g.day).id === 'garmi';
  const order = BEST_FIRST.flatMap((id) => [...(id === 'chhappar' && line >= BUSY ? HANDS : []), ...(id === 'samovar' && line >= PACKED ? TRAINED : []), ...(id === 'tawa' && hot ? COLD : []), id]);
  const best = [...new Set([...(wet ? ['tarpal'] : []), ...order])].flatMap((id) => all.filter((t) => t.id === id));
  // the small thing that comes on each of the first mornings is that morning's news
  const cover = wet && best[0]?.id === 'tarpal' ? best[0] : undefined;
  if (cover && cover.rupees <= left) return cover;
  const fresh = today && all.find((t) => t.id === today.id);
  if (fresh && (!best.length || (fresh as { step?: number }).step === 0)) return fresh;
  // one that still leaves enough for today's stock; but nothing small is put before the big one once it is next
  for (const t of best) if (t.rupees <= left || t.id === 'meter') return t;
  const byPrice = [...all].sort((a, b) => a.rupees - b.rupees);
  // when all that earns is there, the small pleasures come next, the cheapest first
  return best[0] ?? byPrice[0];
}

/** The big thing worth saving for, from the morning it comes: beyond today's money, and not being saved for already. */
export function bigNext(g: Game): (typeof THINGS)[number] | undefined {
  if (saving(g) || g.phase !== 'before') return undefined;
  const has = g.things as readonly string[], t = THINGS.find((x) => x.id === 'meter')!;
  return !has.includes('meter') && has.length >= 6 && (stepsOf(g)[1] ?? Infinity) <= g.day && g.cash < priceOfThing(g, 'meter') ? t : undefined;
}
