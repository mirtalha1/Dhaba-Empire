// The bazaar's account: which shops have a tray from you, what each thought of the last one, and what they owe.
import { risen } from './cup.ts';
import { SHOPS, SHOP_IDS, type ShopId } from '../content/bazaar.ts';
import { isOff } from './crew.ts';
import { dayOfWeek, PAYDAY } from './week.ts';
import type { Game } from './game.ts';

export interface Account {
  on: boolean;
  /** Has sent word, and has not been answered. */
  fresh: boolean;
  /** Cups added to the order since it began. */
  more: number;
  /** Good trays so far, and poor ones one after another. */
  good: number;
  bad: number;
  /** Written down and not yet paid. */
  owed: number;
  /** All the cups they have had. */
  cups: number;
  /** The morning they first sent word. */
  came?: number;
  /** The day they will try again, after giving up. */
  back: number;
  last?: { day: number; n: number; of: number; mood: number; taste: number };
}
export type Accounts = Partial<Record<ShopId, Account>>;
/** A tray to be made this morning, and one that went out. */
/** `shadi` is a wedding's deg: on a fire of its own, to guests who may have a deeper pocket, and perhaps carried by Guddu. */
export interface Tray { id: ShopId | 'shadi'; n: number; at: number; pay: number; own?: boolean; purse?: number; guddu?: boolean }
export interface Sent { id: ShopId | 'shadi'; n: number; of: number; worth: number; mood: number; taste: number }

/** A tray this good pleases; one this poor, or half empty, does not. Good ones in a row make the order grow. */
export const PLEASED = 0.8, CROSS = 0.62;
const STEADY = 3, SULK = 4, HANGS = 0.05;

const hasGuddu = (g: Game): boolean => (g.things as readonly string[]).includes('guddu');
/** How many shops Guddu can carry to, more with training. */
export const traysMost = (g: Game): number => (hasGuddu(g) ? 2 + ['guddu2', 'guddu3'].filter((id) => (g.things as readonly string[]).includes(id)).length : 0);
export const served = (g: Game): ShopId[] => SHOP_IDS.filter((id) => g.bazaar?.[id]?.on);
export const owedByBazaar = (g: Game): number => SHOP_IDS.reduce((a, id) => a + (g.bazaar?.[id]?.owed ?? 0), 0);

/** The trays of the day. On a day Guddu is off, a cousin gets through half of them. */
export function traysFor(g: Game): Tray[] {
  if (!hasGuddu(g)) return [];
  const on = served(g), far = isOff(g, 'guddu') ? Math.ceil(on.length / 2) : on.length;
  return on.slice(0, far).map((id) => ({ id, n: SHOPS[id].cups + g.bazaar![id]!.more, at: SHOPS[id].at, pay: SHOPS[id].pay })).sort((a, b) => a.at - b.at);
}
export const trayCups = (g: Game): number => traysFor(g).reduce((a, t) => a + t.n, 0);

/** Takes a shop on or lets it go, before the shutter is up. */
export function setTray(g: Game, id: ShopId, yes: boolean): boolean {
  const k = g.bazaar?.[id];
  if (g.phase !== 'before' || !k || k.on === yes || (yes && (k.back > g.day || served(g).length >= traysMost(g)))) return false;
  k.on = yes;
  k.fresh = false;
  if (yes) k.bad = 0;
  return true;
}

/** After a day: what each thought of it, what goes on account, and on payday the money. */
export function bookTrays(g: Game, sent: readonly Sent[]): { cups: number; worth: number; paid: number; notes: string[] } {
  const out = { cups: 0, worth: 0, paid: 0, notes: [] as string[] };
  if (!g.bazaar) return out;
  for (const r of sent) {
    if (r.id === 'shadi') continue;
    const k = g.bazaar[r.id];
    if (!k) continue;
    out.cups += r.n;
    out.worth += r.worth;
    k.owed += r.worth;
    k.cups += r.n;
    k.last = { day: g.day, n: r.n, of: r.of, mood: r.mood, taste: r.taste };
    const good = r.n === r.of && r.mood >= PLEASED, bad = r.n < r.of / 2 || r.mood < CROSS;
    k.bad = bad ? k.bad + 1 : 0;
    if (good && ++k.good % STEADY === 0 && k.more < SHOPS[r.id].cups) {
      k.more = Math.min(SHOPS[r.id].cups, k.more + Math.ceil(SHOPS[r.id].cups / 4));
      out.notes.push(`${SHOPS[r.id].name} would like more cups from now on.`);
      if (k.more === SHOPS[r.id].cups) { g.stars = risen(g.stars, HANGS); out.notes.push(`${SHOPS[r.id].name} now takes twice what they began with, and tells the whole bazaar.`); }
    }
    if (k.bad > 1) {
      Object.assign(k, { on: false, bad: 0, back: g.day + 1 + SULK });
      out.notes.push(`${SHOPS[r.id].name} has stopped the order. They may try again in a few days.`);
    }
  }
  if (dayOfWeek(g.day) === PAYDAY) {
    for (const k of Object.values(g.bazaar)) { out.paid += k.owed; k.owed = 0; }
  }
  return out;
}

/** Shops that gave up may try again once they have had their sulk. */
export function wakeShops(g: Game): void {
  for (const k of Object.values(g.bazaar ?? {})) if (k.back && k.back <= g.day) Object.assign(k, { back: 0, fresh: true });
}
/** The next shop that would like chai: they send word from the second chapter on, once the name is good enough. */
export const nextShop = (g: Game): ShopId | null =>
  hasGuddu(g) && g.since?.length ? SHOP_IDS.find((x) => !g.bazaar?.[x] && g.stars >= SHOPS[x].stars) ?? null : null;
/** It sends word, on the morning that is its own. */
export function newShop(g: Game): ShopId | null {
  const id = nextShop(g);
  if (id) (g.bazaar ??= {})[id] = { on: false, fresh: true, more: 0, good: 0, bad: 0, owed: 0, cups: 0, back: 0, came: g.day };
  return id;
}

/** What a shop thinks of its last tray: in plain words, and what they said. */
export function verdict(id: ShopId, k: Account): [string, string] | null {
  const l = k.last;
  if (!l) return null;
  const pick = (a: readonly string[]) => a[l.day % a.length], s = SHOPS[id].says;
  return l.n === 0 ? ['No chai came', pick(s.none)] : l.n < l.of ? [`Only ${l.n} of ${l.of} cups came`, pick(s.few)] : l.mood >= 0.92 ? ['They loved it', pick(s.best)]
    : l.mood >= PLEASED ? ['They were pleased', pick(s.good)] : l.taste < 0.8 ? [l.mood < CROSS ? 'It was not good' : 'It could be better', pick(s.off)] : ['It cost too much for them', pick(s.dear)];
}
