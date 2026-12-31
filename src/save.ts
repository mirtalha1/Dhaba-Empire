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
    if (g.morning) {
      g.morning.perks ??= perksOf(g.things);
      // a morning saved before there was a water beat has nobody at the matka
      g.morning.waterId ??= null;
    }
    sweeten(g);
    mendKettle(g);
    fillPot(g);
    // the brick room comes with the second chapter now, and a stall already there is given it
    if (g.since?.length && !g.things.includes('pakka')) g.things.push('pakka');
    g.v = VERSION;
    return g;
  } catch {
    return null;
  }
}

/** The kettle that leaked is gone from the game, and so is a leak still waiting for an answer in a day already open. */
function mendKettle(g: Game): void {
  if (g.morning?.visits) g.morning.visits = g.morning.visits.filter((v) => (v.id as string) !== 'kettle');
}

/** Gur was once something for the pot, on top of the cheeni. Now it sweetens the cup in cheeni's place. */
function sweeten(g: Game): void {
  if (g.shelf.gur !== undefined) return;
  type Jars = Record<string, number | undefined>;
  // what was left of the old jar, counted in cups of the usual sweetness, goes on the shelf
  const steps = (jars: Jars | undefined) => (g.things.includes('gur') ? (jars?.gur ?? 25) * 3 : 0);
  const move = (x: { masala?: unknown; sweet?: 'gur' | null } | null | undefined) => { if (x && x.masala === 'gur') { x.masala = null; x.sweet = 'gur'; } };
  const larder = g.larder as Jars | undefined, more = g.more as Jars | undefined, m = g.morning;
  g.shelf.gur = steps(larder);
  // a pack bought this morning can still be put back
  g.basket.gur = more?.gur ?? 0;
  delete larder?.gur;
  delete more?.gur;
  if (m) {
    const jars = m.larder as Jars | undefined;
    m.shelf.gur = steps(jars);
    m.step.gur = 2;
    delete jars?.gur;
    move(m.settings);
    move(m.heir);
  }
  move(g.settings);
  move(g.dada?.mine);
}

/** The pot once held one thing. It holds a list now. */
function fillPot(g: Game): void {
  for (const x of [g.settings, g.dada?.mine, g.morning?.settings, g.morning?.heir] as ({ masala?: unknown } | null | undefined)[]) {
    if (x && x.masala !== undefined && !Array.isArray(x.masala)) x.masala = typeof x.masala === 'string' ? [x.masala] : [];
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

/** The text to copy out for another device or browser. */
export const stallText = (g: Game): string => JSON.stringify(g);

/** A stall pasted in from another device or browser. Its count carries on from this one, so it is kept when saved. */
export function pasteStall(text: string, current: Game): Game | 'newer' | null {
  const got = parse(text);
  if (!got || got === 'newer') return got;
  return { ...got, saves: Math.max(typeof got.saves === 'number' ? got.saves : 0, current.saves) };
}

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
    if (fresh || there.saves >= mine.saves) return { ...there, saves: Math.max(there.saves, mine.saves) };
  } else if (snap.metadata?.fromCache) return 'unsure';
  await doc.set(toCloud(mine));
  return 'kept';
}
