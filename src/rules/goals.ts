// One thing to aim at each day. Meeting it pays a small reward when the stall shuts.
import { hourAt, spanOf } from './day.ts';
import type { Morning } from './morning.ts';
import { makeRng } from './rng.ts';

export type GoalKind = 'cups' | 'line' | 'early' | 'rusks' | 'stock';
export interface DayGoal {
  kind: GoalKind;
  /** Cups or rusks to sell, or how many may give up in the line. */
  target: number;
  reward: number;
  /** It can no longer be met today. */
  failed?: boolean;
}
export interface GoalDay {
  /** Cups the day is likely to sell. */
  likely: number;
  /** The share of buyers who add a rusk; 0 with no rusks on the stall. */
  rusk: number;
  /** A day that starts at six in the evening has no nine o'clock. */
  evening: boolean;
  /** Cups the kettle and standing places can serve today. */
  serve?: number;
  /** How many are likely to leave the line before their turn. */
  giveUps?: number;
}

const KINDS: readonly GoalKind[] = ['cups', 'line', 'rusks', 'early', 'stock'];
/** More than this leaving the line is a crowd, not something to be kept down. */
const MANY = 25;
const tens = (n: number) => Math.round(n / 10) * 10;

/** The goal of this day. The first day is always a number of cups, the plainest thing to follow. */
export function goalFor(seed: number, day: number, at: GoalDay): DayGoal {
  const turn = day <= 1 ? 0 : (day - 1 + Math.floor(makeRng(seed + 41)() * KINDS.length)) % KINDS.length;
  let kind = KINDS[turn];
  // where a crowd is bound to leave the line, keeping them all is no goal
  if ((kind === 'rusks' && !at.rusk) || (kind === 'early' && at.evening) || (kind === 'line' && (at.giveUps ?? 0) > MANY)) kind = 'cups';
  // the first days ask for less, while the cup is still being found
  // a crowd that will not all be served is no reason to ask for more cups than can be sold
  const sells = at.likely - Math.max(0, (at.giveUps ?? 0) - MANY / 2);
  const target = kind === 'cups' ? Math.max(10, Math.floor((sells * (day <= 3 ? 0.7 : 0.85)) / 5) * 5)
    : kind === 'rusks' ? Math.max(3, Math.round(at.likely * at.rusk * 0.7))
    : kind === 'line' ? Math.max(3, at.giveUps === undefined ? Math.round(at.likely * 0.3) : Math.round(at.giveUps * 1.3) + 2)
    : kind === 'early' ? Math.max(2, Math.round(at.likely * 0.12))
    : 0;
  return { kind, target, reward: Math.min(200, tens(40 + 5 * day)) };
}

export function goalText(g: DayGoal): string {
  if (g.kind === 'cups') return `Sell ${g.target} cups`;
  if (g.kind === 'rusks') return `Sell ${g.target} rusks`;
  if (g.kind === 'line') return `At most ${g.target} ${g.target === 1 ? 'person leaves' : 'people leave'} the line`;
  if (g.kind === 'early') return `Sell ${g.target} cups before 9 am`;
  return 'Don’t run out of anything you sell';
}

/** Marks a goal that has just been lost. Called as the day goes. */
export function watchGoal(m: Morning): void {
  const g = m.goal;
  if (!g || g.failed) return;
  if (g.kind === 'line') g.failed = m.tally.gaveUp > g.target;
  else if (g.kind === 'stock') g.failed = !!(m.soldOut ?? m.ranOut);
  else if (g.kind === 'early') g.failed = !!(hourAt(m, m.time, false) >= 9 && m.tally.sold < g.target);
}

/** Whether it is met as things stand. What must hold all day is only met once the day has run its length. */
export function goalMet(m: Morning): boolean {
  const g = m.goal;
  if (!g || g.failed) return false;
  if (g.kind === 'cups') return m.tally.sold >= g.target;
  if (g.kind === 'rusks') return (m.tally.rusks ?? 0) >= g.target;
  if (g.kind === 'early') return hourAt(m, m.time, false) >= 9;
  return m.time >= spanOf(m);
}

/** How far along it is, in a few words. */
export function goalSoFar(m: Morning): string {
  const g = m.goal!;
  if (g.failed) return 'missed';
  if (goalMet(m)) return 'done';
  if (g.kind === 'cups') return `${m.tally.sold} of ${g.target}`;
  if (g.kind === 'rusks') return `${m.tally.rusks ?? 0} of ${g.target}`;
  if (g.kind === 'early') return m.tally.sold >= g.target ? 'done' : `${m.tally.sold} of ${g.target} so far`;
  // what must hold all day: how many of those allowed have gone, or that nothing has run out yet
  return g.kind === 'line' ? `${m.tally.gaveUp} so far` : 'holding';
}
