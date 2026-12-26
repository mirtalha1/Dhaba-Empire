// Paying for a work, the nights it takes, opening it, and what the town's works bring the stall.
import { PLATES, WORKS, workById, type PlateId, type WorkId } from '../content/town.ts';
import type { Weather } from './weather.ts';

export interface Town {
  /** Being built, and the nights still to go. */
  on?: WorkId;
  left?: number;
  /** Built and waiting for the name on its stone. */
  ready?: WorkId;
  done: Partial<Record<WorkId, { day: number; by: PlateId }>>;
}
export interface Townsman {
  cash: number;
  day: number;
  city?: string;
  since?: number[];
  works?: Town;
  phase: string;
}

/** The committee comes to a famous dhaba at home that has the money for the first thing on its list. */
export const townOpen = (g: Townsman): boolean => !g.city && (g.since?.length ?? 0) >= 2 && (!!g.works || g.cash >= WORKS[0].cost);

export const canBuild = (g: Townsman, id: WorkId): boolean => g.phase === 'before' && townOpen(g) && !g.works?.on && !g.works?.ready && !g.works?.done[id] && g.cash >= workById(id).cost;

export function build(g: Townsman, id: WorkId): boolean {
  if (!canBuild(g, id)) return false;
  const w = workById(id), town = (g.works ??= { done: {} });
  g.cash -= w.cost;
  town.on = id;
  town.left = w.days;
  return true;
}

export function openWork(g: Townsman, by: PlateId): boolean {
  const town = g.works, id = town?.ready;
  if (!town || !id || !(by in PLATES)) return false;
  town.done[id] = { day: g.day, by };
  delete town.ready;
  return true;
}

/** A night's work on whatever is being built. Gives back what there is to tell. */
export function workNight(g: Townsman): string[] {
  const town = g.works;
  if (!town?.on) return [];
  town.left = (town.left ?? 1) - 1;
  if (town.left > 0) return [];
  const w = workById(town.on);
  town.ready = town.on;
  delete town.on;
  delete town.left;
  return [`${w.name} is ready. Say whose name goes on its stone, on the Goal page.`];
}

/** How far the trees are grown, from 0 to 1. */
export function grown(g: Townsman): number {
  const done = g.works?.done.shajar;
  return done ? Math.min(1, Math.max(0, (g.day - done.day) / workById('shajar').grows!)) : 0;
}

export interface Brought {
  /** How many times as many come by, the stars added to the name, how many times the tips, and how much of milk's price is left. */
  people: number;
  stars: number;
  tips: number;
  milk: number;
}

/** What the works bring today. `dark` is the share of the day's trading that is after dark. */
export function brought(g: Townsman, weather: Weather, dark: number): Brought {
  const out: Brought = { people: 1, stars: 0, tips: 1, milk: 1 };
  if (g.city) return out;
  for (const [id, done] of Object.entries(g.works?.done ?? {}) as [WorkId, { by: PlateId }][]) {
    const w = workById(id), plate = PLATES[done.by];
    const hot = weather === 'heat' ? (w.water ?? 0) : 0;
    const shade = weather === 'heat' || weather === 'dust' ? (w.shade ?? 0) * grown(g) : 0;
    out.people *= 1 + hot + shade + (w.dusk ?? 0) * dark + (w.foot ?? 0) + (plate.foot ?? 0);
    out.stars += (w.stars ?? 0) + (plate.stars ?? 0);
    out.tips *= 1 + (w.tips ?? 0) + (plate.tips ?? 0);
    out.milk *= 1 - (w.milk ?? 0);
  }
  return out;
}
