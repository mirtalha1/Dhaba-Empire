// Keeping the game. A copy in this browser, and, where the page offers it, a private copy that follows the player
// to their other phone or computer. An older copy is never written over a newer one.
import { perksOf } from './rules/things.ts';
import { VERSION, type Game } from './rules/game.ts';
import { blankMemories } from './rules/people.ts';

export const KEY = 'chai-dhaba-2';

/** The saved game in this text, or null if there is none or it cannot be read. A newer version is not touched. */
export function parse(text: string | null): Game | 'newer' | null {
  if (!text) return null;
  try {
    const g = JSON.parse(text) as Game;
    if (!g || typeof g !== 'object' || typeof g.v !== 'number') return null;
    if (g.v > VERSION) return 'newer';
    if (!(typeof g.cash === 'number' && typeof g.day === 'number' && g.shelf && g.settings)) return null;
    // a stall saved before the people with names keeps everything, and meets them from here
    g.people ??= blankMemories();
    // and those who came into the story later are strangers still
    g.people = { ...blankMemories(), ...g.people };
    if (g.home) g.home.people = { ...blankMemories(), ...g.home.people };
    // the price slate was once the only thing to buy
    const old = g as Game & { slate?: boolean };
    g.things ??= old.slate ? ['slate'] : [];
    delete old.slate;
    // cups were not counted before the chapters: reckon what a stall of this age will have sold
    g.served ??= (g.day - 1) * 38;
    if (g.morning) g.morning.perks ??= perksOf(g.things);
    g.v = VERSION;
    return g;
  } catch {
    return null;
  }
}

interface Box { getItem(k: string): string | null; setItem(k: string, v: string): void }

export function readLocal(box: Box): Game | 'newer' | null {
  const text = box.getItem(KEY), g = parse(text);
  // one that cannot be read is put aside, not thrown away
  if (!g && text) box.setItem(`${KEY}-unreadable`, text);
  return g;
}

/** Writes unless what is there was saved more often, in which case that newer game is handed back instead. */
export function writeLocal(box: Box, g: Game): Game | null {
  const there = parse(box.getItem(KEY));
  if (there === 'newer') return null;
  if (there && there.saves > g.saves) return there;
  g.saves++;
  box.setItem(KEY, JSON.stringify(g));
  return null;
}

interface Snap { exists: boolean; data(): unknown; metadata?: { fromCache?: boolean } }
export interface Doc { get(): Promise<Snap>; set(v: unknown): Promise<void> }
interface Claude { use(name: string): Promise<any> }

/** The private copy in the page's own database, or null where there is none. */
export async function cloudDoc(): Promise<Doc | null> {
  const claude = (window as unknown as { claude?: Claude }).claude;
  if (!claude?.use) return null;
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    const id = db && user ? await user.id() : null;
    return id ? (db.doc(`data/users/${id}/chai2`) as Doc) : null;
  } catch {
    return null;
  }
}

export const toCloud = (g: Game): { saves: number; game: string } => ({ saves: g.saves, game: JSON.stringify(g) });

/**
 * Brings this game and the private copy into step, reading before it ever writes. Hands back the other game when that
 * is the one to carry on with, 'kept' when this one was written, and 'unsure' when nothing could safely be done.
 * `fresh` marks a stall begun only because this browser had none: whatever is kept elsewhere wins over it.
 */
export async function syncCloud(doc: Doc, mine: Game, fresh: boolean): Promise<Game | 'kept' | 'unsure'> {
  const snap = await doc.get();
  if (snap.exists) {
    const there = parse((snap.data() as { game?: string }).game ?? null);
    // one that cannot be read, or comes from a newer version, is never written over
    if (!there || there === 'newer') return 'unsure';
    if (fresh || there.saves > mine.saves) return { ...there, saves: Math.max(there.saves, mine.saves) };
  } else if (snap.metadata?.fromCache) return 'unsure';
  await doc.set(toCloud(mine));
  return 'kept';
}
