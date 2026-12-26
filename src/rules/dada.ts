// The mystery in Dada's copy: which page is loose, whether his chai was made, and what comes of it.
import { CHOICE, CUPS, HEIRLOOM, LETTER, PAGES, PARCEL } from '../content/dada.ts';
import { keepsake, type Decor } from './decor.ts';
import type { Recipe } from './cup.ts';
import type { Weather } from './weather.ts';
import type { BrewId, Spice } from './things.ts';
import { samePot } from './morning.ts';
import type { Sweet } from './stock.ts';

/** A cup as it is made: what goes in, and what goes in the pot. */
export interface Brew { recipe: Recipe; masala?: Spice[] | null; sweet?: Sweet | null; /** How long it brews, kept with your own page. */ brew?: BrewId | null }
/** Whether the stall owns what this cup calls for. */
export const canMake = (things: readonly string[], b: Brew): boolean => [...(b.masala ?? []), b.sweet].every((x) => !x || things.includes(x));
/** How close the last try at a page was: whether the pot had his flavour, and if so which part of the cup was out. */
export interface Near { flavour: boolean; /** Only the sweetening was wrong. */ sweet?: boolean; part?: 0 | 1 | 2; way?: -1 | 1 }

export interface Copy {
  /** The parcel has been opened. */
  opened: boolean;
  /** Parts of the letter read. */
  n: number;
  /** Pages that have come loose, and those answered, by their weather. */
  seen: Weather[];
  done: Weather[];
  near: Partial<Record<Weather, Near>>;
  /** Whether the bazaar was told whose names are on the list. */
  told?: boolean;
  /** Your own page. */
  mine?: Brew & { name: string };
}

export interface Heir { day: number; stars: number; settings: Brew; dada?: Copy; decor?: Decor }

export const WEATHERS = Object.keys(PAGES) as Weather[];
const blank = (): Copy => ({ opened: false, n: 0, seen: [], done: [], near: {} });
export const copyOf = (g: Heir): Copy => (g.dada ??= blank());

/** The parcel is at the stall, waiting to be opened. */
export const parcelWaits = (g: Heir): boolean => g.day >= PARCEL && !g.dada?.opened;
export function openParcel(g: Heir): boolean {
  if (!parcelWaits(g)) return false;
  copyOf(g).opened = true;
  return true;
}

/** The page that has come loose this morning and is still to be answered. */
export const loose = (g: Heir, weather: Weather): Weather | null => (g.dada?.opened && !g.dada.done.includes(weather) ? weather : null);

export const sameBrew = (a: Brew, b: Brew): boolean => a.recipe.every((v, i) => v === b.recipe[i]) && samePot(a.masala, b.masala) && (a.sweet ?? null) === (b.sweet ?? null);

/** Whether this cup is his, on a day of its page, once the page is answered; or your own. */
export function heirloom(g: Heir, weather: Weather, brew: Brew = g.settings): 'his' | 'mine' | null {
  if (g.dada?.done.includes(weather) && sameBrew(brew, PAGES[weather])) return 'his';
  return g.dada?.mine && sameBrew(brew, g.dada.mine) ? 'mine' : null;
}

/** After a day: whether anybody had the chai of the page. Returns what there is to say of it. */
export function bookCopy(g: Heir, weather: Weather, sold: number): string {
  const d = g.dada, page = PAGES[weather];
  if (!d?.opened || d.done.includes(weather)) return '';
  if (!d.seen.includes(weather)) d.seen.push(weather);
  const pot = samePot(g.settings.masala, page.masala), flavour = pot && (g.settings.sweet ?? null) === (page.sweet ?? null);
  const off = g.settings.recipe.map((v, i) => v - page.recipe[i]);
  if (flavour && off.every((v) => !v)) {
    if (sold < CUPS) return `That is how he made it, but too few drank it for the page to come loose. It takes ${CUPS} cups.`;
    d.done.push(weather);
    delete d.near[weather];
    return `The page called ${page.name} has its answer. Something is written on the back of it.`;
  }
  const part = off.reduce((best, v, i) => (Math.abs(v) > Math.abs(off[best]) ? i : best), 0) as 0 | 1 | 2;
  d.near[weather] = flavour ? { flavour, part, way: off[part] > 0 ? 1 : -1 } : { flavour, ...(pot && { sweet: true }) };
  return '';
}

const PART_NAMES = ['milk', 'patti', 'sweetness'] as const;
export function nearText(weather: Weather, near: Near): string {
  const last = `Last ${PAGES[weather].day}:`;
  return near.flavour ? `${last} what was in the pot was right, but there was too ${near.way! > 0 ? 'much' : 'little'} ${PART_NAMES[near.part!]}.` : near.sweet ? `${last} he did not sweeten it like that.` : `${last} what he put in the pot was not in yours.`;
}

/** The part of the letter waiting to be read, counted from 0. */
export const letterWaits = (g: Heir): number | null => (g.dada && g.dada.n < g.dada.done.length ? g.dada.n : null);

/** Reads the part that is waiting. The third takes an answer: whether to tell the bazaar. */
export function readLetter(g: Heir, tell?: boolean): boolean {
  const i = letterWaits(g);
  if (i === null || (i === CHOICE.at) !== (tell !== undefined)) return false;
  const d = g.dada!;
  d.n++;
  if (i === CHOICE.at) d.told = tell;
  // she brings the kettle from the bus
  if (i === LETTER.length - 1) keepsake(g, 'ketli');
  return true;
}

export const canWrite = (g: Heir): boolean => g.dada?.n === LETTER.length;
/** Writes your own page: the cup as it is now set, under a name. */
export function writePage(g: Heir, name: string): boolean {
  const clean = name.replace(/[<>&"]/g, '').trim().slice(0, 18);
  if (!canWrite(g) || !clean) return false;
  g.dada!.mine = { name: clean, recipe: [...g.settings.recipe] as Recipe, masala: [...(g.settings.masala ?? [])], sweet: g.settings.sweet ?? null, brew: g.settings.brew ?? null };
  return true;
}

/** How many times the usual number stop, for what the copy has brought. */
export const copyPeople = (g: Heir, weather: Weather): number => (g.dada?.told ? CHOICE.more : 1) * (heirloom(g, weather) ? HEIRLOOM : 1);
/** What the old man at the market takes off every bill. */
export const copyCheaper = (g: Heir): number => (g.dada?.told === false ? CHOICE.cheaper : 0);
