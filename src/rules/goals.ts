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
}

const KINDS: readonly GoalKind[] = ['cups', 'line', 'rusks', 'early', 'stock'];
const tens = (n: number) => Math.round(n / 10) * 10;

/** The goal of this day. The first day is always a number of cups, the plainest thing to follow. */
export function goalFor(seed: number, day: number, at: GoalDay): DayGoal {
  const turn = day <= 1 ? 0 : (day - 1 + Math.floor(makeRng(seed + 41)() * KINDS.length)) % KINDS.length;
  let kind = KINDS[turn];
  if ((kind === 'rusks' && !at.rusk) || (kind === 'early' && at.evening)) kind = 'cups';
  // the first days ask for less, while the cup is still being found
  const target = kind === 'cups' ? Math.max(10, Math.floor((at.likely * (day <= 3 ? 0.7 : 0.9)) / 5) * 5) : kind === 'rusks' ? Math.max(3, Math.round(at.likely * at.rusk * 0.7)) : kind === 'line' ? Math.max(1, Math.round(at.likely / 25)) : 0;
  return { kind, target, reward: Math.min(200, tens(40 + 5 * day)) };
}

export function goalText(g: DayGoal): string {
  if (g.kind === 'cups') return `Sell ${g.target} cups`;
  if (g.kind === 'rusks') return `Sell ${g.target} rusks`;
  if (g.kind === 'line') return `No more than ${g.target} give up waiting in the line`;
  if (g.kind === 'early') return 'Nobody gives up waiting before nine';
  return 'Do not run out of anything';
}

/** Marks a goal that has just been lost. Called as the day goes. */
export function watchGoal(m: Morning): void {
  const g = m.goal;
  if (!g || g.failed) return;
  if (g.kind === 'line') g.failed = m.tally.gaveUp > g.target;
  else if (g.kind === 'stock') g.failed = !!(m.soldOut ?? m.ranOut);
  else if (g.kind === 'early') g.failed = m.tally.gaveUp > 0 && hourAt(m, m.time, false) < 9;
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
  if (g.failed) return 'missed today';
  if (goalMet(m)) return 'done';
  if (g.kind === 'cups') return `${m.tally.sold} of ${g.target}`;
  if (g.kind === 'rusks') return `${m.tally.rusks ?? 0} of ${g.target}`;
  return 'so far so good';
}
