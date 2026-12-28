// A visit from Lahore to the stall left behind.
import { STEPS, THINGS } from '../content/economy.ts';
import { BACK_HOME, VISIT } from '../content/home.ts';
import { WHO } from '../content/characters.ts';
import type { Game } from './game.ts';
import { offered, type ThingId } from './things.ts';

export const nextVisit = (g: Game): number => (g.visited === undefined ? 0 : Math.max(0, g.visited + VISIT.every - g.day));
export const canVisit = (g: Game): boolean => !!g.home && g.phase === 'before' && !nextVisit(g) && g.cash >= VISIT.fare;
export const visitingToday = (g: Game): boolean => !!g.home && g.phase === 'before' && g.visited === g.day;

/** The bus there and back. Going again the same morning costs nothing more. */
export function visit(g: Game): boolean {
  if (visitingToday(g)) return true;
  if (!canVisit(g)) return false;
  g.cash -= VISIT.fare;
  g.visited = g.day;
  delete g.home!.chose;
  return true;
}

export const canKettle = (g: Game): boolean => (g.home?.kettles ?? 0) < VISIT.kettles;

/** One thing is done on each visit: take what has been put by, or stand at the kettle and be remembered. */
export function atHome(g: Game, what: 'tin' | 'kettle'): boolean {
  const home = g.home;
  if (!home || !visitingToday(g) || home.chose || (what === 'kettle' && !canKettle(g))) return false;
  if (what === 'tin') g.cash += home.sends * VISIT.tin;
  else {
    home.sends += VISIT.kettle;
    home.kettles = (home.kettles ?? 0) + 1;
  }
  home.chose = what;
  return true;
}

/** What the old stall could still use. */
export const homeThings = (g: Game) => (g.home ? offered(g.home.things, g.day, { since: g.home.since, steps: STEPS.map(() => 0) }) : []);
/** What a thing bought for it adds to each morning's share: it pays for itself in about a month. */
export const raises = (rupees: number): number => Math.max(10, Math.round(rupees / 300) * 10);

export function buyForHome(g: Game, id: ThingId): boolean {
  const thing = homeThings(g).find((t) => t.id === id);
  if (!thing || !visitingToday(g) || g.cash < thing.rupees) return false;
  g.cash -= thing.rupees;
  g.home!.things.push(thing.id);
  g.home!.sends += raises(THINGS.find((t) => t.id === id)!.rupees);
  return true;
}

/** Who is glad to see you, and what each has to say. */
export function greetings(g: Game): string[] {
  if (!g.home) return [];
  const people = g.home.people;
  return WHO.flatMap((who) => {
    const words = BACK_HOME[who], page = people[who];
    if (!words || !page.met) return [];
    const reply = words.asked ? page.answers[words.asked] : undefined;
    return [(reply && words[reply]) || words.met];
  });
}
