// One morning at the stall. No drawing and no page code: the picture is told what happens and nothing else.
import { MOOD, MORNING, ROAD_LIKES, WEATHER_PEOPLE } from '../content/economy.ts';
import { CUP_LINES, DEAR_LINES, FINE_LINES, HAPPY_LINES, PARCEL_LINES, POOR_CUP_LINES, WAIT_LINES, WEATHER_LINES } from '../content/lines.ts';
import { cupCost, fairPrice, starsAfter, tasteOf, value, willing, worstPart, type Recipe } from './cup.ts';
import { makeRng } from './rng.ts';
import type { Weather } from './weather.ts';

export type Stage = 'coming' | 'thinking' | 'waiting' | 'pouring' | 'drinking' | 'leaving' | 'gone';
/** 'apart' is the women's end of the counter. Nobody else is ever given it, and women are given nothing else. */
export type Place = { kind: 'stand' | 'queue' | 'apart'; index: number };

export interface Customer {
  id: number;
  /** Which way they came and will go: -1 from the left, 1 from the right. */
  side: -1 | 1;
  look: number;
  /** Women wait apart from the men and take their chai with them. */
  woman: boolean;
  stage: Stage;
  /** Seconds since this stage began. */
  t: number;
  place: Place | null;
  /** How long they have been in line. */
  queued: number;
  served: boolean;
  says: { text: string; until: number } | null;
}

export interface Settings {
  recipe: Recipe;
  price: number;
}

export interface Tally {
  sold: number;
  took: number;
  tips: number;
  cost: number;
  tooDear: number;
  /** Would have bought a good cup at this price. */
  poorCup: number;
  gaveUp: number;
  /** What buyers complained of: [too little, too much] for milk, patti and sugar. */
  grumbles: number[][];
  happiness: number;
}

export interface Morning {
  seed: number;
  time: number;
  stars: number;
  weather: Weather;
  done: boolean;
  settings: Settings;
  customers: Customer[];
  tally: Tally;
  /** Arrival times still to come, in seconds. */
  due: number[];
  nextId: number;
  /** Lines already said, oldest first. Carried from one morning to the next. */
  heard: string[];
  pouringId: number | null;
  random: () => number;
}

export type Happening =
  | { type: 'paid'; id: number; rupees: number; tip: number }
  | { type: 'said'; id: number }
  | { type: 'finished' };

const STEP = 0.1;

function arrivals(random: () => number, stars: number, weather: Weather): number[] {
  const many = Math.round(MORNING.people * (0.85 + stars * 0.1) * (0.92 + random() * 0.16) * WEATHER_PEOPLE[weather]);
  const total = MORNING.rush.reduce((a, b) => a + b, 0);
  const slice = MORNING.seconds / MORNING.rush.length;
  // nobody sets out so late that the stall has shut before they get there
  const last = MORNING.seconds - MORNING.walkIn - MORNING.think - MORNING.pour;
  const times: number[] = [];
  for (let i = 0; i < many; i++) {
    let pick = random() * total;
    let k = 0;
    while (pick > MORNING.rush[k]) pick -= MORNING.rush[k++];
    times.push(Math.min(last, (k + random()) * slice));
  }
  times.sort((a, b) => a - b);
  // somebody is already on the way as the shutters go up
  times[0] = 0.5;
  return times;
}

export function openMorning(seed: number, stars: number, settings: Settings, heard: readonly string[] = [], weather: Weather = 'clear'): Morning {
  const random = makeRng(seed);
  return {
    seed,
    time: 0,
    stars,
    weather,
    done: false,
    settings: structuredClone(settings),
    customers: [],
    tally: { sold: 0, took: 0, tips: 0, cost: 0, tooDear: 0, poorCup: 0, gaveUp: 0, grumbles: [[0, 0], [0, 0], [0, 0]], happiness: 0 },
    due: arrivals(random, stars, weather),
    nextId: 1,
    heard: [...heard],
    pouringId: null,
    random,
  };
}

const pick = <T>(random: () => number, list: readonly T[]): T => list[Math.floor(random() * list.length)];

function freePlace(m: Morning, kind: Place['kind'], places: number): Place | null {
  for (let index = 0; index < places; index++) {
    if (!m.customers.some((c) => c.place?.kind === kind && c.place.index === index && c.stage !== 'leaving' && c.stage !== 'gone')) {
      return { kind, index };
    }
  }
  return null;
}

function move(c: Customer, stage: Stage): void {
  c.stage = stage;
  c.t = 0;
}

/** Says one of these lines: one not said yet if there is one, else the one said longest ago. */
function say(m: Morning, c: Customer, lines: readonly string[], out: Happening[]): void {
  const fresh = lines.filter((line) => !m.heard.includes(line));
  const line = fresh.length ? pick(m.random, fresh) : [...lines].sort((a, b) => m.heard.indexOf(a) - m.heard.indexOf(b))[0];
  m.heard = [...m.heard.filter((l) => l !== line), line];
  const text = line.replace(/\{p\}/g, String(m.settings.price)).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, man, woman) => (c.woman ? woman : man));
  c.says = { text, until: m.time + 3.5 };
  out.push({ type: 'said', id: c.id });
}

function leave(c: Customer): void {
  move(c, 'leaving');
}

/** Small talk, which half the time is about the weather when there is some. */
const talk = (m: Morning, usual: readonly string[]): readonly string[] => (m.weather !== 'clear' && m.random() < 0.5 ? WEATHER_LINES[m.weather] : usual);

/** The price and the cup are read here, when the chai is poured, so a change counts from the next cup. */
function serve(m: Morning, c: Customer, out: Happening[]): void {
  const { recipe, price } = m.settings;
  const fair = fairPrice(recipe, m.stars);
  const wrong = worstPart(recipe);
  const off = wrong ? Math.abs(recipe[wrong.part] - ROAD_LIKES[wrong.part]) : 0;
  const tip = !wrong && m.random() < MOOD.tipChance ? MOOD.tip : 0;
  m.tally.tips += tip;
  m.tally.sold++;
  m.tally.took += price;
  m.tally.cost += cupCost(recipe);
  // a cup near what they like, at a price that feels fair, is what builds a name
  const taste = tasteOf(recipe);
  const waited = Math.max(0, 1 - c.queued / (MORNING.patience * 1.5));
  m.tally.happiness += MOOD.cup * taste + MOOD.price * value(price, fair) + MOOD.wait * waited;
  c.served = true;
  out.push({ type: 'paid', id: c.id, rupees: price, tip });
  if (wrong && m.random() < MOOD.grumble + off * MOOD.grumblePerStep) {
    m.tally.grumbles[wrong.part][wrong.way < 0 ? 0 : 1]++;
    say(m, c, CUP_LINES[wrong.part][wrong.way < 0 ? 0 : 1], out);
  } else if (c.woman) {
    if (m.random() < MOOD.praise) say(m, c, talk(m, PARCEL_LINES), out);
  } else if (!wrong && m.random() < MOOD.praise) say(m, c, HAPPY_LINES, out);
  else if (m.random() < MOOD.remark) say(m, c, talk(m, FINE_LINES), out);
}

function stepOne(m: Morning, out: Happening[]): void {
  m.time += STEP;
  while (m.due.length && m.due[0] <= m.time) {
    m.due.shift();
    const woman = m.random() < MORNING.women;
    // women come and go by the side they wait on, so they do not walk through the men
    m.customers.push({ id: m.nextId++, woman, side: woman || m.random() >= 0.55 ? 1 : -1, look: Math.floor(m.random() * 1e6), stage: 'coming', t: 0, place: null, queued: 0, served: false, says: null });
  }
  for (const c of m.customers) {
    c.t += STEP;
    if (c.says && m.time >= c.says.until) c.says = null;
    if (c.stage === 'coming' && c.t >= MORNING.walkIn) move(c, 'thinking');
    else if (c.stage === 'thinking' && c.t >= MORNING.think) {
      const { recipe, price } = m.settings;
      const roll = m.random();
      if (roll >= willing(price, fairPrice(recipe, m.stars))) {
        // with the same dice: would a good cup at this price have done it? Then it was the cup, not the price
        if (roll < willing(price, fairPrice([...ROAD_LIKES], m.stars))) {
          m.tally.poorCup++;
          if (m.random() < MOOD.sayAway) say(m, c, POOR_CUP_LINES, out);
        } else {
          m.tally.tooDear++;
          if (m.random() < MOOD.sayAway) say(m, c, DEAR_LINES, out);
        }
        leave(c);
        continue;
      }
      const spot = c.woman ? freePlace(m, 'apart', MORNING.apartPlaces) : freePlace(m, 'queue', MORNING.queuePlaces);
      if (!spot) {
        m.tally.gaveUp++;
        if (m.random() < MOOD.sayAway) say(m, c, WAIT_LINES, out);
        leave(c);
        continue;
      }
      c.place = spot;
      move(c, 'waiting');
    } else if (c.stage === 'waiting') {
      c.queued += STEP;
      if (c.queued > MORNING.patience) {
        m.tally.gaveUp++;
        if (m.random() < MOOD.sayAway) say(m, c, WAIT_LINES, out);
        leave(c);
      }
    } else if (c.stage === 'pouring' && c.t >= MORNING.pour) {
      serve(m, c, out);
      m.pouringId = null;
      // she takes it with her; a man drinks his at the stall
      move(c, c.woman ? 'leaving' : 'drinking');
    } else if (c.stage === 'drinking' && c.t >= MORNING.drink) leave(c);
    else if (c.stage === 'leaving' && c.t >= MORNING.walkOut) move(c, 'gone');
  }
  // the kettle takes whoever has waited longest of those who can be served: a man once there is somewhere for him to stand with it
  if (m.pouringId === null) {
    const room = freePlace(m, 'stand', MORNING.standingPlaces);
    const next = m.customers.filter((c) => c.stage === 'waiting' && (c.woman || room)).sort((a, b) => b.queued - a.queued)[0];
    if (next) {
      if (!next.woman) next.place = room;
      m.pouringId = next.id;
      move(next, 'pouring');
    }
  }
  m.customers = m.customers.filter((c) => c.stage !== 'gone');
  if (m.time >= MORNING.seconds && !m.due.length && !m.customers.length) {
    m.done = true;
    m.stars = m.tally.sold + m.tally.tooDear + m.tally.poorCup ? starsAfter(m.stars, m.tally.happiness / (m.tally.sold + (m.tally.gaveUp + m.tally.tooDear + m.tally.poorCup) * MOOD.turnedAway)) : m.stars;
    out.push({ type: 'finished' });
  }
}

/** Moves the morning on by this many seconds and says what happened. */
export function advance(m: Morning, seconds: number): Happening[] {
  const out: Happening[] = [];
  for (let left = Math.round(seconds / STEP); left > 0 && !m.done; left--) stepOne(m, out);
  return out;
}

/** What the morning's buyers would most like changed, if enough of them said so. */
export function advice(t: Tally): string {
  let most = 0;
  let text = '';
  const names = ['doodh (milk)', 'patti (tea leaves)', 'cheeni (sugar)'];
  t.grumbles.forEach((pair, part) =>
    pair.forEach((n, way) => {
      if (n > most) {
        most = n;
        text = `${n} said it wanted ${way === 0 ? 'more' : 'less'} ${names[part]}.`;
      }
    }),
  );
  if (t.poorCup > most && t.poorCup >= 6) return `${t.poorCup} went elsewhere for a better cup.`;
  if (t.tooDear > most && t.tooDear >= 6) return `${t.tooDear} walked away at your price.`;
  if (most >= 3) return text;
  if (t.gaveUp >= 6) return `${t.gaveUp} left because the line was slow.`;
  return t.sold ? 'Nobody had much to complain about.' : 'Nobody bought a cup.';
}
