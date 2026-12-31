// The pages of the people with names: what each remembers of you, how they feel, and which part of their story is due.
import { PEOPLE, WHO, type Scene, type Who } from '../content/characters.ts';
import type { Recipe } from './cup.ts';
import { makeRng } from './rng.ts';
import type { CityId } from '../content/cities.ts';

export interface Memory {
  /** The morning they were first served, or 0. */
  met: number;
  /** Cups they have liked: one exactly right counts one, one bar out counts half. */
  cups: number;
  right: number;
  /** Wrong cups one after another. After three they come less until one is liked. */
  wrongRun: number;
  last: { day: number; off: number; line: string } | null;
  /** The cup the player makes for them, or null for the same as everyone's. */
  cup: Recipe | null;
  /** How many parts of their story have been told, and on which morning the last was. */
  scene: number;
  sceneDay: number;
  /** The last part is still waiting to be read or answered. */
  pending: boolean;
  answers: Record<string, 'yes' | 'no'>;
}
export type Memories = Record<Who, Memory>;

/** Someone with a name who is coming this morning. */
export interface Guest {
  who: Who;
  at: number;
  cup: Recipe | null;
  /** Calls you by the family word, having had a cup just right. */
  close: boolean;
  /** Has been met before, and so is no stranger to the others who have. */
  friend: boolean;
}
/** How one of their cups went. `off` is how many bars it was from their liking. */
export interface GuestCup { who: Who; off: number; line: string }

const blank = (): Memory => ({ met: 0, cups: 0, right: 0, wrongRun: 0, last: null, cup: null, scene: 0, sceneDay: 0, pending: false, answers: {} });
export const blankMemories = (): Memories => Object.fromEntries(WHO.map((who) => [who, blank()])) as Memories;

export function guestsFor(people: Memories, day: number, seed: number, since: readonly number[] = [], city?: CityId, arrived = 1): Guest[] {
  return WHO.flatMap((who, i) => {
    const page = PEOPLE[who], m = people[who];
    // those of a later chapter wait for it, and then come in their turn
    const began = page.chapter ? since[page.chapter - 2] : arrived - 1;
    // those of the home town stay there, and Lahore has its own
    if (!!page.city !== !!city || began === undefined || day < began + page.from) return [];
    const random = makeRng(seed + day * 389 + i * 7919);
    const here = random();
    // until they are met they come every morning
    if (m.met && (m.wrongRun >= 3 ? (day + i) % 3 !== 0 : here >= 0.9)) return [];
    const [first, last] = page.arrives;
    return [{ who, at: first + random() * (last - first), cup: m.cup && [...m.cup] as Recipe, close: m.right > 0, friend: m.met > 0 }];
  });
}

/** Writes the morning into their pages, and brings the next part of one story if it is due. */
export function settle(people: Memories, served: readonly GuestCup[], day: number): void {
  for (const { who, off, line } of served) {
    const m = people[who];
    m.met ||= day;
    m.cups += off === 0 ? 1 : off === 1 ? 0.5 : 0;
    if (off === 0) m.right++;
    m.wrongRun = off > 1 ? m.wrongRun + 1 : 0;
    m.last = { day, off, line };
  }
  // a one-time "met" card that has gone a week without being read is put away, not carried on
  for (const who of WHO) {
    const m = people[who], seen = PEOPLE[who].scenes[m.scene - 1];
    if (m.pending && seen?.id === 'met' && m.sceneDay < day - 6) m.pending = false;
  }
  // one new part a morning for the stall: an unread card for one person never stops another's
  for (const { who } of served) {
    const m = people[who], next = PEOPLE[who].scenes[m.scene];
    if (!next || m.pending || m.cups < next.cups || day - (m.scene ? m.sceneDay : m.met) < next.after) continue;
    m.scene++;
    m.sceneDay = day;
    m.pending = true;
    return;
  }
}

/** The part of the story that is waiting, as it is to be told to this player. */
export function cardOf(who: Who, m: Memory): { title: string; text: string; quote?: string; ask?: Scene['ask'] } | null {
  if (!m.pending) return null;
  const s = PEOPLE[who].scenes[m.scene - 1];
  return s.ifNo && m.answers[s.ifNo.of] !== 'yes' ? s.ifNo : { title: s.title, text: s.text, quote: s.quote, ask: s.ask };
}

/** Whether a part of their story has been told. */
export const told = (who: Who, m: Memory, id: string): boolean => PEOPLE[who].scenes.slice(0, m.scene).some((s) => s.id === id);

/** What Amma Sakina's gratitude takes off the price of milk. */
export const milkFactor = (p: Memories): number => (!told('amma', p.amma, 'calf') ? 1 : p.amma.answers.vet === 'yes' ? 0.9 : 0.95);
/** What Master Akram reads out of the market page: which way these will go tomorrow. */
export const marketPage = (p: Memories): readonly ('milk' | 'patti' | 'sugar')[] => (!told('master', p.master, 'school') ? [] : p.master.answers.slates === 'yes' ? ['milk', 'patti', 'sugar'] : ['patti', 'sugar']);
/** What Ustaad Yaqub's friendship takes off the price of things for the dhaba. */
export const thingFactor = (p: Memories): number => (!told('painter', p.painter, 'chainak') ? 1 : p.painter.answers.glasses === 'yes' ? 0.8 : 0.9);
/** How many more stop because Baji Shabana and Bilal send them, and for the lesson under the tree. */
export const wordFactor = (p: Memories): number => (lessonOn(p) ? 1.02 : 1) * (!told('shabana', p.shabana, 'drops') ? 1 : p.shabana.answers.team === 'yes' ? 1.06 : 1.03) * (!told('bilal', p.bilal, 'junction') ? 1 : p.bilal.answers.fee === 'yes' ? 1.06 : 1.03);
/** What Gul Khan's sack from Peshawar takes off the price of patti. */
export const pattiFactor = (p: Memories): number => (told('gul', p.gul, 'wedding') && p.gul.answers.bag === 'yes' ? 0.9 : 1);
/** What Jeera's and Hina's friendship does for a stall in Lahore. */
export const lahoreFactor = (p: Memories): number => (!told('jeera', p.jeera, 'fleet') ? 1 : p.jeera.answers.meter === 'yes' ? 1.08 : 1.03) * (!told('hina', p.hina, 'result') ? 1 : p.hina.answers.stall === 'yes' ? 1.08 : 1.03);
export function lessonOn(p: Memories): boolean { return told('master', p.master, 'lesson') && p.master.answers.slates === 'yes'; }

export function feeling(m: Memory, woman: boolean): string {
  if (!m.met) return 'Does not know you yet.';
  if (m.wrongRun >= 3) return 'Disappointed, and coming less often.';
  const warmth = m.cups + Object.values(m.answers).filter((a) => a === 'yes').length * 3;
  return warmth >= 10 ? 'Treats you like family.' : warmth >= 5 ? 'Fond of you.' : warmth >= 2 ? 'Warming to you.' : `Still making up ${woman ? 'her' : 'his'} mind.`;
}

const REMEMBERED: Record<string, { yes: string; no: string }> = {
  slates: { yes: 'You bought the slates.', no: 'You did not want lessons at the stall.' },
  vet: { yes: 'You paid the vet.', no: 'You could only say you were sorry.' },
  glasses: { yes: 'You bought the glasses.', no: 'You said the peacock looked fine.' },
  team: { yes: 'You gave the team their chai.', no: 'Her table went to the post office.' },
  bag: { yes: 'You kept the bag untouched.', no: 'You borrowed from what was left with you.' },
  fee: { yes: 'You paid the exam fee.', no: 'You told him the roof comes first.' },
  meter: { yes: 'You lent him the money for the repair.', no: 'You could not spare it.' },
  stall: { yes: 'You let them paint your wall.', no: 'You kept your wall as it was.' },
};

export function remembered(m: Memory, woman: boolean): string[] {
  if (!m.met) return [];
  return [
    `First had your chai on day ${m.met}.`,
    ...(m.right ? [`${m.right} ${m.right === 1 ? 'cup' : 'cups'} exactly to ${woman ? 'her' : 'his'} liking.`] : []),
    ...Object.entries(m.answers).map(([id, a]) => REMEMBERED[id][a]),
  ];
}
