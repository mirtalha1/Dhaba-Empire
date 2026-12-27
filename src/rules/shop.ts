// Everything the stall can have, in one list: what it costs, whether it can be bought this morning, and if not, what it waits for.
import { CHAPTERS } from '../content/chapters.ts';
import { CREW_IDS } from '../content/crew.ts';
import { DECOR_KINDS, PIECES, type DecorKind } from '../content/decor.ts';
import { THINGS } from '../content/economy.ts';
import { room } from './decor.ts';
import { cashNow, offeredNow, piecesNow, priceOfThing, stallDay, type Game } from './game.ts';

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
  matka: 'comfort', radio: 'comfort', charpai: 'comfort', charpai2: 'comfort', dari: 'comfort', tarp: 'comfort', ghari: 'comfort', tv: 'comfort', generator: 'comfort',
  nasreen: 'helpers', bashir: 'helpers', guddu: 'helpers', nasreen2: 'helpers', bashir2: 'helpers', guddu2: 'helpers', nasreen3: 'helpers', bashir3: 'helpers', guddu3: 'helpers',
  chhappar: 'building', tin: 'building', pakka: 'building', meter: 'building', hall: 'building', parking: 'building',
};

export interface Ware {
  id: string;
  /** A thing does something; a decoration is for the look, one of each kind up at a time. */
  of: 'thing' | 'piece';
  group: Group;
  kind?: DecorKind;
  name: string;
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

/** The share of the price held in the cash box and the gullak, up to the whole of it. */
export const savingShare = (g: Game, price: number): number => {
  if (price <= 0) return 0;
  const have = cashNow(g) + (g.pot?.in ?? 0);
  return Math.max(0, Math.min(100, Math.floor((have * 100) / price)));
};

/** The three big purchases: the electricity meter, the clay tandoor and the family hall. */
export const BIG_IDS = ['meter', 'tandoor', 'hall'] as const;
export type BigId = (typeof BIG_IDS)[number];

/** What each big purchase really adds, in plain words taken from the rules that use it. */
const BIG_ADDS: Record<BigId, readonly string[]> = {
  meter: [
    'On an ordinary day the stall stays open until 11 at night, with half as long again to trade and a quarter more people coming.',
    'The night’s electricity is charged at Rs 150 a day.',
    'Everything electric runs at once, with no daily charge for the neighbour’s wire.',
    'Four percent more people come.',
  ],
  tandoor: [
    'Naan goes on sale beside the chai at Rs 60 each.',
    'Each naan uses atta from the market: a pack of 10 costs Rs 150.',
    'Buyers can take a naan with their chai, more of them in fog or rain.',
    'Two percent more people come.',
  ],
  hall: [
    'Some people come as one family of three to six, more often later in the day.',
    'A family goes up together to sit, unless four or more others are already waiting.',
    'Families stay twice as long and are more likely to order something to eat.',
    'A second stove pours cups faster.',
    'Ten percent more people come, everyone waits a little longer, and tips come a little more often.',
  ],
};

export interface Big { chapter: number; adds: readonly string[] }
/** The chapter of a big purchase and what it adds, or null for anything else. */
export function bigOf(id: string): Big | null {
  const thing = THINGS.find((t) => t.id === id), adds = BIG_ADDS[id as BigId];
  return thing && 'ch' in thing && adds ? { chapter: thing.ch, adds } : null;
}

const NEEDS: Record<string, string> = { roof: 'Needs a roof first', pakka: 'Needs the brick room first', charpai: 'Needs a charpai first', fridge: 'Needs the fridge first', nasreen: 'Needs Nasreen Apa first', bashir: 'Needs Bashir Chacha first', guddu: 'Needs Guddu first', nasreen2: 'Needs the bigger karahi first', bashir2: 'Needs the second kettle first', guddu2: 'Needs the tray first' };

/** When something that is not on sale yet will be, or what it waits for. */
function waits(g: Game, p: { day?: number; ch?: 2 | 3; after?: number }): { lock?: string; from?: number } {
  const offset = g.day - stallDay(g);
  if (!p.ch) return p.day! > stallDay(g) ? { from: p.day! + offset, lock: `On sale from day ${p.day! + offset}` } : {};
  const began = g.since?.[p.ch - 2];
  if (began === undefined) return { lock: `Comes with ${CHAPTERS[p.ch - 1].name}` };
  return g.day < began + p.after! ? { from: began + p.after!, lock: `On sale from day ${began + p.after!}` } : {};
}

export interface NextNew { name: string; from?: number; lock?: string }
/** The next new thing for the stall that is not on sale yet: its morning, or what it waits for. */
export function nextNew(g: Game): NextNew | null {
  const offered = new Set(offeredNow(g).map((t) => t.id));
  const roof = ['chhappar', 'tin', 'pakka'].some((id) => (g.things as readonly string[]).includes(id));
  let dated: (NextNew & { from: number }) | null = null, waiting: NextNew | null = null;
  for (const t of THINGS) {
    if (g.things.includes(t.id) || offered.has(t.id)) continue;
    // whoever minds the old stall is not there to be hired at the new one
    if (g.city && g.home && t.id.startsWith(g.home.manager)) continue;
    const need = (t as { needs?: string }).needs;
    const ready = !need || (need === 'roof' ? roof : (g.things as readonly string[]).includes(need));
    const w = waits(g, t as { day?: number; ch?: 2 | 3; after?: number });
    const lock = !ready && need ? NEEDS[need] : w.lock;
    if (w.from !== undefined && ready) {
      if (!dated || w.from < dated.from) dated = { name: t.name, from: w.from };
    } else if (!waiting && lock) waiting = { name: t.name, lock };
  }
  return dated ?? waiting;
}

export function wares(g: Game): Ware[] {
  const things = offeredNow(g).map((t) => t.id as string), pieces = piecesNow(g).map((p) => p.id);
  const out: Ware[] = [];
  for (const t of THINGS) {
    // whoever minds the old stall is not there to be hired at the new one
    if (g.city && g.home && t.id.startsWith(g.home.manager)) continue;
    const base = { id: t.id, of: 'thing' as const, group: GROUP_OF[t.id] ?? 'stall', name: t.name, does: t.does, price: priceOfThing(g, t.id) };
    if (g.things.includes(t.id)) out.push({ ...base, state: 'yours' });
    else if (things.includes(t.id)) out.push({ ...base, state: 'buy' });
    else {
      const w = waits(g, t as { day?: number; ch?: 2 | 3; after?: number });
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
