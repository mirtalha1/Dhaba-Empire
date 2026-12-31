// One morning at the stall. No drawing and no page code: the picture is told what happens and nothing else.
import { feastComplaint, feastPull, hasRecipe } from './feastfood.ts';
import type { FeastFoodId } from '../content/feastfood.ts';
import { watchGoal, type DayGoal } from './goals.ts';
import type { Visit } from './visits.ts';
import { PEOPLE, type Who } from '../content/characters.ts';
import { IFTAR_RUSH } from '../content/calendar.ts';
import { GOODS, ICE, MOOD, SEAT, FAMILY, MORNING, BREWS, SNACK } from '../content/economy.ts';
import { festivalById, type FestivalId } from './calendar.ts';
import { DAY_RUSH, NIGHT_RUSH, dayRush, hourAt, spanOf } from './day.ts';
import type { Extra, Larder } from './larder.ts';
import { dishComplaint, dishPull, dishTaste, type DishId } from './dishes.ts';
import { GOOD_CUP, LIFT, type Made } from './dishstars.ts';
import { askOver, askPull, countSide, SIDE_IDS, SIDES, sideOdds, hungrier, sidePrice, type Course } from './sides.ts';
import { DISH_PULL } from '../content/dishes.ts';
import { cupLift, takesAway, seatHungry, peopleIn, perksOf, spiceCost, type BrewId, type Perks, type Spice, type ThingId } from './things.ts';
import { eventById, weatherLikes, type EventId, type TownEvent } from './events.ts';
import { weekday } from './week.ts';
import { MATCH_RUSH } from '../content/events.ts';
import { AFTER_WATER_LINES, CUP_LINES, DEAR_LINES, EVENT_LINES, FESTIVAL_LINES, FINE_LINES, HAPPY_LINES, PARCEL_LINES, TAP_LINES, POOR_CUP_LINES, SOLD_OUT_LINES, SPICE_LINES, BREW_LINES, GUR_LINES, WAIT_LINES, WATER_LINES, WEATHER_LINES } from '../content/lines.ts';
import { TOWNS, type CityId } from '../content/cities.ts';
import { REMEMBERED } from '../content/dada.ts';
import { fairPrice, starsAfter, tasteOf, value, willing, worstPart, type Recipe } from './cup.ts';
import { KEEP_APART, ENDS, STAND, WAIT, apartBy, endFor, mayBeBeside, type Spot } from './places.ts';
import type { Guest, GuestCup } from './people.ts';
import { makeRng, roll } from './rng.ts';
import type { Sent, Tray } from './bazaar.ts';
import { costOfGoods, cupsFrom, GOOD_IDS, shortest, stepPrices, packPrices, useCup, type Good, type Stock, type Sweet } from './stock.ts';
import type { Weather } from './weather.ts';

export type Stage = 'coming' | 'water' | 'thinking' | 'waiting' | 'pouring' | 'drinking' | 'leaving' | 'gone';
/** A spot in one of the two lists in places.ts. */
export type Place = { kind: 'wait' | 'stand'; index: number };

/** Something eaten beside the chai: one of your dishes, a snack packet, or a plate from Baba Karam Din's cart. */
export type Ate = DishId | 'packet' | 'baba';

export interface Customer {
  id: number;
  /** Which way they came and will go: -1 from the left, 1 from the right. */
  side: -1 | 1;
  look: number;
  woman: boolean;
  /** Who they came with: everyone with the same number knows each other. */
  party: number;
  /** Their number among those they came with, from 0. */
  member: number;
  /** Takes the chai away in a flask instead of drinking it here. */
  takeaway: boolean;
  stage: Stage;
  /** Seconds since this stage began. */
  t: number;
  place: Place | null;
  /** The throw that decides whether they buy at this price. Friends decide together. */
  mind: number;
  /** How long they have been in line. */
  queued: number;
  served: boolean;
  says: { text: string; until: number } | null;
  /** What they will have to say once they have tasted it: the lines to choose from. */
  verdict?: readonly string[] | null;
  cold?: boolean;
  /** Has stepped aside: there is a place, but beside a stranger, so they wait for a better one. */
  aside?: boolean;
  /** What they are eating with it. */
  ate?: Ate;
  /** Has already left something when you had a word. */
  tipped?: boolean;
  /** One of a family that sits upstairs. They take no place at the stall. */
  family?: boolean;
  /** Set on the people with names. */
  who?: Who;
  friend?: boolean;
}

/** Whether two pots hold the same, in any order. */
export const samePot = (a: readonly Spice[] | null | undefined, b: readonly Spice[] | null | undefined): boolean => [...(a ?? [])].sort().join() === [...(b ?? [])].sort().join();

export interface Settings {
  recipe: Recipe;
  price: number;
  /** What goes in the pot, if anything. */
  masala?: Spice[] | null;
  /** How long it brews: the usual time unless this says otherwise. */
  brew?: BrewId | null;
  /** What sweetens the cup: cheeni unless this says gur. */
  sweet?: Sweet | null;
  /** How each side is made, part by part, and which lassi: the plain middle step unless set. */
  dishes?: Partial<Record<DishId, readonly number[]>>;
  lassi?: string | null;
  paratha?: string | null;
  naan?: string | null;
  /** The stars each dish had earned when the day opened: people pay a little more for one that has some. */
  stars?: Record<string, number>;
  /** Rupees each dish is sold for over or under what people expect to pay: nothing unless set. */
  asks?: Partial<Record<DishId, number>>;
  /** How the food of a festival is made. */
  feast?: Partial<Record<FeastFoodId, readonly number[]>>;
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
  /** Came, or would have come, after something on the shelf ran out. */
  missed: number;
  /** What buyers complained of: [too little, too much] for milk, patti and sugar. */
  grumbles: number[][];
  happiness: number;
  /** Families who came to the hall, and those who were served up in it. */
  fams?: { came: number; up: number; line?: number };
  /** How the cups of the people with names went. */
  guests?: GuestCup[];
  /** Buyers who added a rusk. */
  rusks?: number;
  /** Snack packets taken off the strips. */
  snacks?: number;
  /** How many of the other things sold beside the chai, by name, and what their fillings fetched. */
  sides?: Partial<Record<DishId, number>>;
  topped?: Partial<Record<DishId, number>>;
  /** Servings made well, by dish, towards its stars. */
  made?: Made;
  /** Plates of pakoray sold, glasses of lassi, and of whatever was made ready for the festival. */
  pakoras?: number;
  lassis?: number;
  /** Plates Baba Karam Din has sold beside you. */
  baba?: number;
  /** Those of them that had mango in, which sell for more. */
  aam?: number;
  extras?: number;
  /** Cups of pink chai, and naan. */
  pinks?: number;
  naans?: number;
  /** Rupees of elaichi, adrak or gur used. */
  spice?: number;
  /** Who stopped for the cold water, and who walked on in the heat for want of it. */
  drank?: number;
  parched?: number;
  /** Left by people you had a word with. */
  tapped?: number;
  /** What was asked for after it had run out. */
  short?: Larder;
  /** Money the day's choices brought in or cost, apart from cups. */
  other?: number;
}

export interface Morning {
  /** The shelf has been called low, and is until there is enough for everybody again. */
  low?: boolean;
  /** Where the count stood when the chai was last changed with the stall open. */
  newCup?: { sold: number; grumbles: Tally['grumbles'] };
  /** How many of each dish had been sold when its recipe was last changed today. */
  newDish?: Partial<Record<DishId, number>>;
  /** Trays still to go to the bazaar, those that have gone, and how long the stove is still on one. */
  trays?: Tray[];
  sent?: Sent[];
  brewing?: number;
  heir?: Settings;
  /** Which town the stall stands in; none for Lalamusa. */
  town?: CityId;
  seed: number;
  time: number;
  stars: number;
  weather: Weather;
  done: boolean;
  settings: Settings;
  customers: Customer[];
  tally: Tally;
  /** Those still to come, in the order they will. */
  due: Arrival[];
  /** The shelf as it stands, in steps, and what a step of each cost today. */
  shelf: Stock;
  step: Stock;
  /** What has run out, and when; and what had run out before more was fetched. */
  soldOut: { good: Good; time: number } | null;
  ranOut?: { good: Good; time: number };
  /** More on its way from the market, and the moment the runner gets back with it. */
  fetch?: { packs: Stock; due: number };
  nextId: number;
  /** Lines already said, oldest first. Carried from one morning to the next. */
  heard: string[];
  pouringId: number | null;
  /** Whoever is at the matka drinking a glass of cold water, one at a time, or null. */
  waterId: number | null;
  /** Families who saw the line and went on, by their number. */
  turned?: number[];
  /** The state of the dice, a plain number so that a morning can be saved half way. */
  dice: number;
  /** The people with names who are coming this morning. */
  guests?: Guest[];
  /** What the things on the stall do. */
  perks: Perks;
  /** The festival this morning, if it is one, and whether something was made ready for it. */
  festival?: FestivalId | null;
  ready?: boolean;
  /** What makes this morning unlike the others, if anything. */
  event?: EventId | null;
  /** On a hot morning with a matka: those who stop only for cold water, and how many more the ice will do for. */
  thirsty?: Arrival[];
  ice?: number;
  /** Rupees of ice sent for while open. */
  iceSent?: number;
  /** Rusks, dahi, spice and the rest, in servings. */
  larder?: Larder;
  /** The player's seconds the day takes and the hours it opens and shuts; none for a day saved before they varied. */
  seconds?: number;
  from?: number;
  until?: number;
  /** The weekday this morning is, 1 for Monday, and cups already sold before it. */
  weekday?: number;
  served?: number;
  /** What the choices of the day have done to the stall's name, added when it shuts. */
  nudge?: number;
  /** The day's goal, the choices that come up, and the milk that will have turned by night. */
  /** When Guddu is back from a wedding. */
  gone?: number;
  /** What people have to say of the works that stand in the town. */
  townTalk?: string[];
  goal?: DayGoal;
  /** Baba Karam Din's cart, when it is beside the stall: the chance a buyer takes his plate, and what it brings you. */
  baba?: { odds: number; share: number };
  visits?: Visit[];
  /** Litres of the fridge given up for the night to a neighbour. */
  lent?: number;
  /** The stall as the day began, to look back on. */
  opened?: { shelf: Stock; larder: Larder; things: ThingId[]; ice?: number };
  turns?: number;
}

export interface Arrival {
  at: number;
  party: number;
  member: number;
  woman: boolean;
  takeaway: boolean;
  side: -1 | 1;
  mind: number;
  who?: Who;
  /** Stopped for the cold water. */
  cold?: boolean;
  family?: boolean;
}

export type Happening =
  | { type: 'paid'; id: number; rupees: number; tip: number }
  | { type: 'ate'; id: number; what: Ate; rupees: number }
  | { type: 'said'; id: number }
  | { type: 'finished' };

const STEP = 0.1;

const throwDie = (m: Morning): number => {
  const [n, next] = roll(m.dice);
  m.dice = next;
  return n;
};

/** Who will come by this morning: on their own, in twos and in threes. */
function arrivals(random: () => number, stars: number, weather: Weather, perks: Perks, festival: FestivalId | null, town: CityId, event: TownEvent | null, matka = false, shape?: { seconds: number; crowd: number; until: number }, day = 1): { due: Arrival[]; thirsty: Arrival[] } {
  // Lalamusa has a whole day's comings and goings; elsewhere the town's own shape is drawn out over its hours
  const whole = shape && town === 'lalamusa' ? (shape.until === 23 ? [...DAY_RUSH, ...NIGHT_RUSH] : DAY_RUSH) : null;
  const base: readonly number[] = festival === 'ramzan' ? IFTAR_RUSH : event?.late ? MATCH_RUSH : whole ?? TOWNS[town].rush;
  // Friday's prayers empty the road, then everyone comes out together
  const rush = dayRush(base, day);
  const crowd = perks.more * TOWNS[town].crowd * (festival ? festivalById(festival).people : 1) * (shape?.crowd ?? 1);
  const span = shape?.seconds ?? MORNING.seconds;
  const luck = 0.92 + random() * 0.16, sky = peopleIn(weather, perks);
  const many = Math.round(MORNING.people * (0.85 + stars * 0.1) * luck * sky * crowd);
  const total = rush.reduce((a, b) => a + b, 0);
  const slice = span / rush.length;
  // nobody sets out so late that the stall has shut before they get there
  const last = span - MORNING.walkIn - MORNING.think - MORNING.pour - 2;
  // some time in the busy hours, as often as the road is busy then
  const when = (early = 0) => {
    let pick = random() * total;
    let k = 0;
    while (pick > rush[k]) pick -= rush[k++];
    return Math.min(Math.max(0, last - early), (k + random()) * slice);
  };
  const out: Arrival[] = [];
  for (let party = 1; out.length < many; party++) {
    const size = random() < MORNING.party[0] ? 1 : random() < MORNING.party[1] / (MORNING.party[1] + MORNING.party[2]) ? 2 : 3;
    const at = when();
    // on their own mostly men; together they are friends, or a family with both in it
    const kind = random();
    const women = size === 1 ? [kind < MORNING.women] : kind < 0.45 ? Array(size).fill(false) : kind < 0.65 ? Array(size).fill(true) : [false, true, random() < 0.5].slice(0, size);
    const takeaway = random() < takesAway(perks), side = random() < 0.55 ? -1 : 1, mind = random();
    women.forEach((woman, member) => out.push({ at: at + member * 0.6, party, member, woman, takeaway, side, mind }));
  }
  out.sort((a, b) => a.at - b.at);
  // somebody is already on the way as the shutters go up, and their friends with them
  const first = out[0].at;
  for (const a of out) if (a.party === out[0].party) a.at = 0.5 + (a.at - first);
  out.sort((a, b) => a.at - b.at);
  // those the heat would keep walking, unless there is something cold: drawn last, so the others come as they would have
  const parched = matka && weather === 'heat' && sky < 1 ? Math.round(MORNING.people * (0.85 + stars * 0.1) * luck * crowd) - many : 0;
  const thirsty = Array.from({ length: Math.max(0, parched) }, (_, i): Arrival => ({ at: when(MORNING.water), party: 500 + i, member: 0, woman: random() < MORNING.women, takeaway: false, side: random() < 0.55 ? -1 : 1, mind: random(), cold: true }));
  return { due: out, thirsty: thirsty.sort((a, b) => a.at - b.at) };
}

/**
 * With a hall upstairs some of those coming are one family. The same number of people come either way: a group on the
 * road is made up to three or more from those just behind it, thrown from who they are so the running die is left alone.
 */
function families(due: readonly Arrival[], seed: number, span: number, weather: Weather): Arrival[] {
  const groups = new Map<number, Arrival[]>();
  for (const a of due) (groups.get(a.party) ?? groups.set(a.party, []).get(a.party)!).push(a);
  const line = [...groups.values()].flat(), out: Arrival[] = [];
  for (let i = 0; i < line.length;) {
    const head = line[i];
    const [chance, next] = roll((seed + head.party * 7919 + 31) | 0);
    const often = FAMILY.share[weather] * FAMILY.hours[Math.min(FAMILY.hours.length - 1, Math.floor((head.at / span) * FAMILY.hours.length))];
    // whoever is first on the road comes as they were, so the shutters never go up on an empty hall
    const want = i > 0 && chance < often ? Math.min(line.length - i, 3 + Math.floor(roll(next)[0] * 4)) : 0;
    if (want < 3) {
      out.push(head);
      i++;
      continue;
    }
    for (let k = 0; k < want; k++) out.push({ ...line[i + k], party: head.party, member: k, at: head.at + k * 0.3, side: head.side, mind: head.mind, takeaway: false, family: true, woman: k === 0 ? false : k === 1 ? true : line[i + k].woman });
    // any left of a group that was split go on together under a number of their own
    const rest = line[i + want];
    for (let k = i + want; rest && k < line.length && line[k].party === rest.party; k++) line[k] = { ...line[k], party: 2000 + rest.party };
    i += want;
  }
  return out.sort((a, b) => a.at - b.at);
}

export interface Stall {
  /** Trays to be made for the shops of the bazaar. */
  trays?: readonly Tray[];
  stars: number;
  weather: Weather;
  shelf: Stock;
  /** Today's price of a step of each thing. */
  step: Stock;
  perks: Perks;
  festival?: FestivalId | null;
  ready?: boolean;
  town?: CityId;
  event?: EventId | null;
  /** Blocks of ice in the matka, on a hot morning when there is one to put them in. */
  ice?: number;
  larder?: Larder;
  /** A cup that people here remember: Dada's, or one of your own that has a name. */
  heir?: Settings | null;
  /** How long this day is and how many it brings; none is five minutes of a full morning. */
  seconds?: number;
  crowd?: number;
  from?: number;
  until?: number;
  weekday?: number;
  served?: number;
}

/** A shelf that will not run out: for trying things where stock is not the question. */
export const fullShelf = (): Stock => ({ milk: 1e6, patti: 1e6, sugar: 1e6, gur: 1e6 });
export const usualStall = (stars: number, weather: Weather = 'clear'): Stall => ({ stars, weather, shelf: fullShelf(), step: stepPrices(packPrices(1, 0)), perks: perksOf([]) });

export function openMorning(seed: number, stall: Stall, settings: Settings, heard: readonly string[] = [], guests: readonly Guest[] = []): Morning {
  const random = makeRng(seed);
  const road = arrivals(random, stall.stars, stall.weather, stall.perks, stall.festival ?? null, stall.town ?? 'lalamusa', stall.event ? eventById(stall.event) : null, stall.ice !== undefined, stall.seconds ? { seconds: stall.seconds, crowd: stall.crowd ?? 1, until: stall.until ?? 12 } : undefined, stall.weekday ?? 1);
  const thirsty = road.thirsty, due = stall.perks.families ? families(road.due, seed, stall.seconds ?? MORNING.seconds, stall.weather) : road.due;
  guests.forEach((g, i) => { const woman = PEOPLE[g.who].woman; due.push({ at: g.at * ((stall.seconds ?? MORNING.seconds) / MORNING.seconds), party: 900 + i, member: 0, woman, takeaway: false, side: woman ? 1 : -1, mind: 0, who: g.who }); });
  due.sort((a, b) => a.at - b.at);
  return {
    seed,
    ...(stall.heir && { heir: structuredClone({ ...stall.heir }) }),
    ...(stall.trays?.length && { trays: stall.trays.map((t) => ({ ...t, at: t.at * (stall.seconds ?? MORNING.seconds) })), sent: [], brewing: 0 }),
    time: 0,
    stars: stall.stars,
    weather: stall.weather,
    done: false,
    settings: structuredClone(settings),
    customers: [],
    tally: { sold: 0, took: 0, tips: 0, cost: 0, tooDear: 0, poorCup: 0, gaveUp: 0, missed: 0, grumbles: [[0, 0], [0, 0], [0, 0]], happiness: 0, guests: [] },
    due,
    guests: structuredClone([...guests]),
    shelf: { ...stall.shelf },
    step: { ...stall.step },
    soldOut: null,
    nextId: 1,
    heard: [...heard],
    pouringId: null,
    waterId: null,
    dice: (seed ^ 0x2545f491) | 0,
    perks: { ...stall.perks },
    festival: stall.festival ?? null,
    town: stall.town,
    ready: !!stall.ready,
    event: stall.event ?? null,
    weekday: stall.weekday ?? 1,
    served: stall.served ?? 0,
    ...(stall.ice !== undefined && { thirsty, ice: stall.ice * ICE.cups }),
    ...(stall.larder && { larder: { ...stall.larder } }),
    ...(stall.seconds && { seconds: stall.seconds, from: stall.from, until: stall.until }),
  };
}

/**
 * What one person does about one thing is thrown from who they are and not from the running die, so that a day played
 * again with one thing fewer has the same people doing the same, and the difference is that thing's.
 */
const theirDie = (m: Morning, c: { party: number; member: number }, what: number): number => roll((m.seed + c.party * 131071 + c.member * 8191 + what * 524287) | 0)[0];

const pick = <T>(m: Morning, list: readonly T[]): T => list[Math.floor(throwDie(m) * list.length)];

export const spotOf = (place: Place): Spot => (place.kind === 'stand' ? STAND : WAIT)[place.index];

/** Whether this spot would put them beside a stranger of the other sex, given everyone who has a place. */
function proper(m: Morning, c: Customer, spot: Spot): boolean {
  return !m.customers.some((o) => o !== c && o.place && o.stage !== 'leaving' && o.stage !== 'gone' && !mayBeBeside(c, o) && apartBy(spot, spotOf(o.place)) < KEEP_APART);
}

/** How many stand to one side at once, waiting for a place that is not beside a stranger. */
export const ASIDE = 4;
/** Whether any place in the line is free, proper for them or not. */
const roomInLine = (m: Morning, c: Customer): boolean => m.customers.filter((o) => o !== c && o.place?.kind === 'wait' && o.stage !== 'leaving' && o.stage !== 'gone').length < WAIT.length;

/** A free and proper spot: near whoever they came with, else at their own side of the table. */
function freePlace(m: Morning, c: Customer, kind: Place['kind']): Place | null {
  const list = kind === 'stand' ? STAND : WAIT;
  const held = m.customers.filter((o) => o !== c && o.place && o.stage !== 'leaving' && o.stage !== 'gone');
  const friends = held.filter((o) => o.party === c.party).map((o) => spotOf(o.place!));
  const open = list.map((spot, index) => ({ spot, index })).filter(({ spot, index }) =>
    !held.some((o) => o.place!.kind === kind && o.place!.index === index) && proper(m, c, spot) && (kind === 'wait' || m.perks.carried || proper(m, c, ENDS[endFor(spot)])));
  if (!open.length) return null;
  const quiet = kind === 'stand' && m.customers.filter((o) => o !== c && (o.stage === 'waiting' || o.stage === 'thinking' || o.stage === 'coming')).length < 1;
  const rank = ({ spot, index }: { spot: Spot; index: number }) =>
    // friends keep together; when it is quiet anyone takes a seat before standing, and when there is a line people
    // keep to their own side, so that one person in the middle does not hold up everyone who may not stand beside them
    friends.length ? Math.min(...friends.map((f) => apartBy(f, spot))) : (quiet && m.perks.seats?.includes(index) ? -200 : 0) + (endFor(spot) === (c.woman ? 'right' : 'left') ? 0 : 100) + index;
  const best = open.reduce((a, b) => (rank(b) < rank(a) ? b : a));
  return { kind, index: best.index };
}

function move(c: Customer, stage: Stage): void {
  c.stage = stage;
  c.t = 0;
}

const guestOf = (m: Morning, c: Customer): Guest | undefined => m.guests?.find((g) => g.who === c.who);

/** The lines a customer may say at this hour: the morning's own words only before noon. */
export function linesAt(lines: readonly string[], hour: number): readonly string[] {
  return lines.filter((line) => !(hour >= 12 && line.startsWith('Subah ')) && !(hour >= 18 && line.includes('shaam ho jaaye')));
}

/** Says one of these lines: one not said yet if there is one, else the one said longest ago. */
function say(m: Morning, c: Customer, lines: readonly string[], out: Happening[]): void {
  lines = linesAt(lines, hourAt(m, m.time));
  const fresh = lines.filter((line) => !m.heard.includes(line));
  const line = fresh.length ? pick(m, fresh) : [...lines].sort((a, b) => m.heard.indexOf(a) - m.heard.indexOf(b))[0];
  m.heard = [...m.heard.filter((l) => l !== line), line];
  // Master Akram calls nobody beta until a cup has been just right
  const spoken = c.who === 'master' && !guestOf(m, c)?.close ? line.replace(/, beta/g, '') : line;
  const text = spoken.replace(/\{p\}/g, String(m.settings.price)).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, man, woman) => (c.woman ? woman : man));
  c.says = { text, until: m.time + 3.5 };
  out.push({ type: 'said', id: c.id });
}

/** How many sips a customer has had. Whoever is leaving has finished, so the glass they bring back is empty. */
export function sipsTaken(c: Pick<Customer, 'stage' | 't'>): number {
  if (c.stage === 'leaving' || c.stage === 'gone') return MORNING.sips.length;
  return c.stage === 'drinking' ? MORNING.sips.filter((at) => c.t >= at + MORNING.sip).length : 0;
}

/**
 * A word with someone at the stall. Whoever has tasted a cup made the way the road likes it may leave a little extra,
 * once each, and never more over a morning than a tenth of what was taken. Returns the rupees left.
 */
export function greet(m: Morning, id: number): number {
  const c = m.customers.find((x) => x.id === id);
  if (!c || m.done || c.stage === 'gone') return 0;
  const drinking = c.stage === 'drinking' && c.t >= MORNING.sips[0] + MORNING.sip;
  if (c.stage !== 'leaving') say(m, c, m.townTalk && throwDie(m) < 0.5 ? m.townTalk : c.stage === 'water' ? TAP_LINES.water : drinking ? TAP_LINES.drinking : TAP_LINES.waiting, []);
  if (!drinking || c.tipped || worstPart(m.settings.recipe, todays(m).likes) || (m.tally.tapped ?? 0) + MOOD.smallTip > m.tally.took / 10) return 0;
  c.tipped = true;
  m.tally.tapped = (m.tally.tapped ?? 0) + MOOD.smallTip;
  m.tally.tips += MOOD.smallTip;
  return MOOD.smallTip;
}

function leave(c: Customer): void {
  move(c, 'leaving');
}

/** What people say of this weather, without wishing for what the stall already has. */
export function weatherLines(weather: Exclude<Weather, 'clear'>, perks: Perks, cold = false): readonly string[] {
  return WEATHER_LINES[weather].filter((line) =>
    !(perks.pakora > 0 && line.startsWith('Pakoray '))
    && !(perks.lassi > 0 && line.startsWith('Lassi '))
    // a tarpal keeps the cup dry as well as a roof does
    && !((perks.roof || perks.covered) && (line.startsWith('Chhat daal') || line.startsWith('Paani chai mein')))
    && !(!perks.roof && line.includes('chhat ur'))
    // with iced water standing in the matka, nobody asks whether there is cold water
    && !(cold && line === 'Thanda paani hai?'));
}

/** What is said on leaving the line. Nobody calls it long with hardly anyone in it. */
const waitLines = (m: Morning): readonly string[] => (m.customers.filter((o) => o.stage === 'waiting').length >= 4 ? WAIT_LINES : WAIT_LINES.filter((l) => l !== 'Itni lambi line!'));

/** Small talk, which half the time is about the weather when there is some. */
const coldWater = (m: Morning): boolean => m.ice !== undefined && ((m.ice ?? 0) > 0 || (m.tally.drank ?? 0) > 0);
const talk = (m: Morning, usual: readonly string[]): readonly string[] => (m.event && throwDie(m) < 0.6 ? EVENT_LINES[m.event] : m.festival && throwDie(m) < 0.6 ? FESTIVAL_LINES[m.festival] : m.weather !== 'clear' && throwDie(m) < 0.5 ? weatherLines(m.weather, m.perks, coldWater(m)) : usual);

  /** The town, and what people in it like and would pay on this particular morning. */
function todays(m: Morning) {
  const town = TOWNS[m.town ?? 'lalamusa'], event = m.event ? eventById(m.event) : null;
  return { likes: weatherLikes(town.likes, m.weather, event), fair: town.fair * (event?.fair ?? 1), tips: event?.tips ?? 0 };
}

/** How near the chai on the stall comes to what people like this morning, spice and brew counted. */
/** The cup people want on this morning. */
export const likesToday = (m: Morning): readonly number[] => todays(m).likes;
export const tasteToday = (m: Morning): number =>
  tasteOf(m.settings.recipe, todays(m).likes) + cupLift({ masala: potOf(m), sweet: m.settings.sweet, brew: m.settings.brew }, m.weather);

/** Takes one serving, if there is one. Asked for after it is gone, it is counted as missed. */
function take(m: Morning, id: Extra): boolean {
  if (!m.larder) return true;
  if ((m.larder[id] ?? 0) > 0) { m.larder[id]!--; return true; }
  const short = (m.tally.short ??= {});
  short[id] = (short[id] ?? 0) + 1;
  return false;
}

/** What goes in the pot just now: whatever of it there is still some of. */
const potOf = (m: Morning): Spice[] => (m.settings.masala ?? []).filter((id) => (m.larder?.[id] ?? 1) > 0);
/** Seconds to pour a cup: the hands at the kettle, and how long it is left to brew. */
export const pourOf = (m: Morning): number => (m.perks.pour / BREWS[m.settings.brew ?? 'normal'].speed) * (m.gone !== undefined && m.time < m.gone ? 1 / SHORT : 1);
/** While Guddu is away with a deg, this share of the usual get served. */
const SHORT = 0.75;

/** As much of a tray as the shelf will make goes out, and is written down. What they think of it goes with it. */
function sendTray(m: Morning, t: Tray): void {
  const { price, sweet, brew } = m.settings, recipe = m.settings.recipe, pot = potOf(m), lift = cupLift({ masala: pot, sweet, brew }, m.weather), day = todays(m);
  let n = 0;
  for (; n < t.n && cupsFrom(m.shelf, recipe, sweet) >= 1; n++) {
    useCup(m.shelf, recipe, sweet);
    for (const id of pot) take(m, id);
    m.tally.cost += Math.round(costOfGoods(recipe, m.step, sweet) + m.perks.gas) + spiceCost(pot);
    m.tally.spice = (m.tally.spice ?? 0) + spiceCost(pot);
  }
  const taste = Math.min(1, tasteOf(recipe, day.likes) + lift), fair = chaiWorth(m, recipe, day.likes) * (1 + lift) * day.fair * (t.purse ?? 1);
  (m.sent ??= []).push({ id: t.id, n, of: t.n, worth: Math.round(n * price * t.pay), mood: 0.6 * taste + 0.4 * value(price * t.pay, fair), taste });
  m.brewing = t.own ? 0 : n * pourOf(m);
  // two hours of a twelve hour day
  if (t.guddu) m.gone = m.time + spanOf(m) / 6;
}

/** What people think a cup is worth, and a little more for a chai with stars. */
const chaiWorth = (m: Morning, r: Recipe, likes: readonly number[]): number => fairPrice(r, m.stars, likes) * (1 + LIFT[m.settings.stars?.chai ?? 0]);

/** Counts a serving towards its dish's stars, if it was made well. */
const wellMade = (m: Morning, id: string, taste: number): void => {
  if (taste >= GOOD_CUP) (m.tally.made ??= {})[id] = (m.tally.made[id] ?? 0) + 1;
};

/** Whether they drink on a bench or a charpai. */
export const isSeated = (m: Morning, c: Customer): boolean => !c.takeaway && !c.family && c.place?.kind === 'stand' && !!m.perks.seats?.includes(c.place.index);

/** The price and the cup are read here, when the chai is poured, so a change counts from the next cup. */
function serve(m: Morning, c: Customer, out: Happening[]): void {
  const { price, sweet, brew } = m.settings, pot = potOf(m), lift = cupLift({ masala: pot, sweet, brew }, m.weather);
  for (const id of pot) take(m, id);
  // the one with a name gets the cup set on their page, when the shelf can still make it
  const own = c.who ? guestOf(m, c)?.cup : null;
  const recipe = own && cupsFrom(m.shelf, own, sweet) >= 1 ? own : m.settings.recipe;
  const day = todays(m), flavours = [...pot, ...(sweet ? [sweet] : [])];
  const fair = chaiWorth(m, recipe, day.likes) * (1 + lift) * day.fair;
  const wrong = worstPart(recipe, day.likes);
  const off = wrong ? Math.abs(recipe[wrong.part] - day.likes[wrong.part]) : 0;
  const theirs = c.who ? PEOPLE[c.who].cup : null;
  /** How many bars the cup is from what they like, and the part that is furthest out. */
  const away = theirs ? theirs.reduce((a, v, i) => a + Math.abs(recipe[i] - v), 0) : 0;
  const tip = (theirs ? away === 0 : !wrong && theirDie(m, c, 1) < m.perks.tip + (m.festival ? festivalById(m.festival).tips : 0) + day.tips) ? MOOD.tip : 0;
  m.tally.tips += tip;
  m.tally.sold++;
  m.tally.took += price;
  m.tally.cost += Math.round(costOfGoods(recipe, m.step, sweet) + m.perks.gas);
  m.tally.cost += spiceCost(pot);
  useCup(m.shelf, recipe, sweet);
  // a cup near what they like, at a price that feels fair, is what builds a name
  const taste = theirs ? (away === 0 ? 1 : away === 1 ? 0.7 : 0.3) : Math.min(1, tasteOf(recipe, day.likes) + lift);
  wellMade(m, 'chai', taste);
  const waited = Math.max(0, 1 - c.queued / (m.perks.patience * 1.5));
  const seated = isSeated(m, c);
  m.tally.happiness += Math.min(1, MOOD.cup * taste + MOOD.price * value(price, fair) + MOOD.wait * waited + (seated ? SEAT.glad : 0));
  c.served = true;
  out.push({ type: 'paid', id: c.id, rupees: price, tip });
  // the dice are only thrown for a rusk when there is a jar to sell from. A side made the way the day wants is taken
  // by more, and one made badly is grumbled about
  const eats = (id: DishId, odds: number, good: Extra, many = c.family ? FAMILY.hungry : seated ? seatHungry(m.perks) : 1): boolean => {
    const what = 10 + SIDE_IDS.indexOf(id) * 2;
    if (!(theirDie(m, c, what) < odds * many && take(m, good))) return false;
    const grumble = dishComplaint(id, m.settings, m.weather, m.event ?? null);
    if (grumble && theirDie(m, c, what + 1) < DISH_PULL.grumble) aside = [grumble];
    has(id, sidePrice(id, m.settings));
    return true;
  };
  let aside: readonly string[] | null = null;
  // a plate shows more than a rusk, and a rusk more than a packet
  const has = (what: Ate, rupees: number): void => {
    if (!c.ate || c.ate === 'packet' || c.ate === 'rusk') c.ate = what;
    out.push({ type: 'ate', id: c.id, what, rupees });
  };
  const hunger = weekday(m.weekday ?? 1).food ?? 1;
  if (m.perks.rusk && eats('rusk', m.perks.rusk * hunger * dishPull('rusk', m.settings, m.weather, m.event ?? null) * askPull('rusk', m.settings), 'rusk')) countSide(m.tally, 'rusk', askOver('rusk', m.settings));
  if (m.perks.snacks && theirDie(m, c, 2) < Math.min(1, SNACK.odds[m.weather] * hunger * (seated ? seatHungry(m.perks) : 1)) && take(m, 'packet')) { m.tally.snacks = (m.tally.snacks ?? 0) + 1; has('packet', SNACK.price); }
  // one plate and one second drink at the most, and a kulfi on top
  const plain = sideOdds(m.perks, m.settings, m.weather, m.event ?? null, hunger), odds = c.family ? hungrier(plain, FAMILY.hungry) : seated ? hungrier(plain, seatHungry(m.perks)) : plain, had = new Set<Course>();
  for (const id of SIDE_IDS) {
    const { course, good } = SIDES[id];
    if (id === 'rusk' || odds[id] === undefined || had.has(course) || !eats(id, odds[id], good, 1)) continue;
    had.add(course);
    countSide(m.tally, id, sidePrice(id, m.settings) - SIDES[id].price);
    wellMade(m, id, dishTaste(id, m.settings, m.weather, m.event ?? null));
  }
  // Baba Karam Din's plate is taken in place of one of yours
  if (m.baba && !had.has('plate') && theirDie(m, c, 3) < m.baba.odds) { m.tally.baba = (m.tally.baba ?? 0) + 1; has('baba', 0); }
  const food = m.festival && hasRecipe(m.festival) ? m.festival : null, sky = m.weather, event = m.event ?? null;
  if (m.festival && m.ready && theirDie(m, c, 4) < (festivalById(m.festival).prep?.odds ?? 0) * (food ? feastPull(food, m.settings, sky, event) : 1)) {
    m.tally.extras = (m.tally.extras ?? 0) + 1;
    const said = food && feastComplaint(food, m.settings, sky, event);
    if (said && throwDie(m) < DISH_PULL.grumble) aside = [said];
  }
  if (c.who && theirs) {
    const page = PEOPLE[c.who];
    let part = 0;
    theirs.forEach((v, i) => { if (Math.abs(recipe[i] - v) > Math.abs(recipe[part] - theirs[part])) part = i; });
    const way = recipe[part] < theirs[part] ? 0 : 1;
    c.verdict = away === 0 ? page.right : sweet && part === 2 ? GUR_LINES[way] : page.wrong[part][way];
    (m.tally.guests ??= []).push({ who: c.who, off: away, line: '' });
  } else if (c.takeaway) {
    // not tasted yet, so nothing to say about the cup
    if (throwDie(m) < MOOD.praise) say(m, c, talk(m, PARCEL_LINES), out);
  } else if (wrong && throwDie(m) < MOOD.grumble + off * MOOD.grumblePerStep) {
    m.tally.grumbles[wrong.part][wrong.way < 0 ? 0 : 1]++;
    c.verdict = sweet && wrong.part === 2 ? GUR_LINES[wrong.way < 0 ? 0 : 1] : CUP_LINES[wrong.part][wrong.way < 0 ? 0 : 1];
  } else if (m.heir && m.heir.recipe.every((v, i) => v === m.settings.recipe[i]) && samePot(m.heir.masala, pot) && (m.heir.sweet ?? null) === (sweet ?? null) && throwDie(m) < MOOD.praise) c.verdict = REMEMBERED;
  else if (!wrong && throwDie(m) < MOOD.praise) c.verdict = flavours.length && throwDie(m) < 0.5 ? SPICE_LINES[flavours[Math.floor(throwDie(m) * flavours.length)]] : brew && throwDie(m) < 0.3 ? BREW_LINES[brew as 'quick' | 'dum'] : m.festival && throwDie(m) < 0.5 ? FESTIVAL_LINES[m.festival] : HAPPY_LINES;
  else if (throwDie(m) < MOOD.remark) c.verdict = talk(m, FINE_LINES);
  // what was wrong with the side is said only when there was nothing to say of the cup
  if (aside && !c.verdict && !c.takeaway) c.verdict = aside;
}

/** Something has run out: nobody gets a cup until more is fetched, and those who come find it finished. */
function shut(m: Morning, out: Happening[]): void {
  m.soldOut = { good: shortest(m.shelf, m.settings.recipe, m.settings.sweet), time: m.time };
  for (const c of m.customers) {
    if (c.stage !== 'waiting' && c.stage !== 'thinking') continue;
    m.tally.missed++;
    if (throwDie(m) < MOOD.sayAway) say(m, c, SOLD_OUT_LINES, out);
    leave(c);
  }
}

/** What the morning so far has made of the stall's name. */
function verdictOf(m: Morning): number {
  const t = m.tally, judged = t.sold + t.tooDear + t.poorCup + t.gaveUp;
  return judged ? starsAfter(m.stars, (t.happiness + t.gaveUp * MOOD.longLine) / (t.sold + t.gaveUp + (t.tooDear + t.poorCup) * MOOD.turnedAway), m.perks.name, m.served ?? 0, m.perks.seats?.length ?? 0) : m.stars;
}

/** The name at closing, with what the day's choices added. */
function nameAfter(m: Morning, share: number): number {
  const moved = m.stars + (verdictOf(m) - m.stars) * share;
  return Math.min(5, Math.max(0, moved + (m.nudge ?? 0)));
}

/** Shuts the stall before the day is over. The name moves only as much as the day that was open. */
export function closeEarly(m: Morning): void {
  m.stars = nameAfter(m, Math.min(1, m.time / spanOf(m)));
  m.done = true;
  m.due = [];
  m.thirsty = [];
  m.customers = [];
  m.pouringId = null;
  m.waterId = null;
}

function stepOne(m: Morning, out: Happening[]): void {
  m.time += STEP;
  // the runner is back with what was sent for
  if (m.fetch && m.time >= m.fetch.due) {
    for (const good of GOOD_IDS) m.shelf[good] += m.fetch.packs[good] * GOODS[good].pack;
    delete m.fetch;
  }
  // more has been fetched, or the cup now takes less of what was left
  if (m.soldOut && cupsFrom(m.shelf, m.settings.recipe, m.settings.sweet) >= 1) {
    m.ranOut ??= m.soldOut;
    m.soldOut = null;
  }
  // cold water brings them in, while it lasts
  while (m.thirsty?.length && m.thirsty[0].at <= m.time) {
    const a = m.thirsty.shift()!;
    if (m.ice) { m.ice--; m.due.unshift(a); }
    else m.tally.parched = (m.tally.parched ?? 0) + 1;
  }
  while (m.due.length && m.due[0].at <= m.time) {
    const a = m.due.shift()!;
    // those with a woman among them all come by the side she waits on, so they arrive together
    const side = m.customers.find((o) => o.party === a.party)?.side ?? (a.woman || m.due.some((d) => d.party === a.party && d.woman) ? 1 : a.side);
    const c: Customer = { id: m.nextId++, party: a.party, member: a.member, woman: a.woman, takeaway: a.takeaway, mind: a.mind, side, look: Math.floor(throwDie(m) * 1e6), stage: 'coming', t: 0, place: null, queued: 0, served: false, says: null };
    if (a.cold) c.cold = true;
    if (a.family) {
      c.family = true;
      if (a.member === 0) (m.tally.fams ??= { came: 0, up: 0 }).came++;
    }
    if (a.who) { c.who = a.who; c.friend = !!guestOf(m, c)?.friend; }
    m.customers.push(c);
  }
  for (const c of m.customers) {
    c.t += STEP;
    if (c.says && m.time >= c.says.until) c.says = null;
    if (c.stage === 'coming' && c.t >= MORNING.walkIn) {
      // whoever stopped for the cold water drinks it first: one at the matka, and not while a cup is being handed over there
      if (c.cold) {
        const free = (m.waterId ?? null) === null && m.pouringId === null;
        if (free) {
          m.waterId = c.id;
          move(c, 'water');
          if (throwDie(m) < MOOD.praise) say(m, c, WATER_LINES, out);
        }
      } else move(c, 'thinking');
    } else if (c.stage === 'water' && c.t >= MORNING.water) {
      // the glass is finished and set back; now they think about a cup of chai like anyone else
      m.waterId = null;
      m.tally.drank = (m.tally.drank ?? 0) + 1;
      move(c, 'thinking');
    }
    else if (c.stage === 'thinking' && c.t >= MORNING.think) {
      const { recipe, price } = m.settings, lifted = 1 + cupLift({ ...m.settings, masala: potOf(m) }, m.weather);
      // whoever arrives while the shelf is empty is told so, and goes
      if (m.soldOut) {
        m.tally.missed++;
        if (c.who || throwDie(m) < MOOD.sayAway) say(m, c, SOLD_OUT_LINES, out);
        leave(c);
        continue;
      }
      // those with a name come for their cup, whatever it costs today
      const day = todays(m), worth = (r: Recipe) => chaiWorth(m, r, day.likes) * day.fair * lifted;
      if (!c.who && c.mind >= willing(price, worth(recipe))) {
        // with the same throw: would a good cup at this price have done it? Then it was the cup, not the price
        if (c.mind < willing(price, worth(day.likes))) {
          m.tally.poorCup++;
          if (throwDie(m) < MOOD.sayAway) say(m, c, POOR_CUP_LINES, out);
        } else {
          m.tally.tooDear++;
          if (throwDie(m) < MOOD.sayAway) say(m, c, DEAR_LINES, out);
        }
        leave(c);
        continue;
      }
      // a family waits upstairs for its tray, and will not climb up to a long line: then they all go on
      if (c.family) {
        const theirs = m.customers.some((o) => o !== c && o.party === c.party && o.stage === 'waiting');
        if (m.turned?.includes(c.party) || (!theirs && m.customers.filter((o) => o.stage === 'waiting' && !o.family).length >= FAMILY.line)) {
          if (!m.turned?.includes(c.party) && throwDie(m) < MOOD.sayAway) say(m, c, waitLines(m), out);
          if (!m.turned?.includes(c.party)) {
            (m.turned ??= []).push(c.party);
            const f = (m.tally.fams ??= { came: 1, up: 0 });
            f.line = (f.line ?? 0) + 1;
          }
          m.tally.gaveUp++;
          leave(c);
        } else move(c, 'waiting');
        continue;
      }
      const spot = freePlace(m, c, 'wait');
      // and wait for room rather than walk on
      if (!spot && c.who) continue;
      // with a place free, but only beside a stranger, they stand to one side and let the next one clear
      if (!spot && !c.family && c.queued <= m.perks.patience && (c.aside || (roomInLine(m, c) && m.customers.filter((o) => o.aside).length < ASIDE))) {
        c.aside = true;
        c.queued += STEP;
        continue;
      }
      if (!spot) {
        m.tally.gaveUp++;
        if (throwDie(m) < MOOD.sayAway) say(m, c, waitLines(m), out);
        delete c.aside;
        leave(c);
        continue;
      }
      c.place = spot;
      delete c.aside;
      move(c, 'waiting');
      if (c.cold && throwDie(m) < MOOD.praise) say(m, c, AFTER_WATER_LINES, out);
      // a greeting from someone you know
      if (c.who && c.friend) say(m, c, PEOPLE[c.who].hello, out);
    } else if (c.stage === 'waiting') {
      c.queued += STEP;
      if (c.queued > m.perks.patience * (c.family ? FAMILY.waits : 1) && !c.who) {
        m.tally.gaveUp++;
        if (throwDie(m) < MOOD.sayAway) say(m, c, waitLines(m), out);
        leave(c);
      }
    } else if (c.stage === 'pouring' && c.t >= pourOf(m)) {
      serve(m, c, out);
      m.pouringId = null;
      move(c, c.takeaway ? 'leaving' : 'drinking');
    } else if (c.stage === 'drinking') {
      // nothing is said about a cup until it has been tasted
      if (c.verdict && c.t >= MORNING.sips[0] + MORNING.sip) {
        say(m, c, c.verdict, out);
        c.verdict = null;
        const cup = m.tally.guests?.find((g) => g.who === c.who);
        if (cup && c.says) cup.line = c.says.text;
      }
      if (c.t >= MORNING.drink * (c.family ? FAMILY.sits : isSeated(m, c) ? SEAT.stays : 1)) leave(c);
    }
    // someone taking an empty glass back may have to wait for a busy end of the table to clear
    else if (c.stage === 'leaving' && c.t >= MORNING.walkOut + (c.served && !c.takeaway ? MORNING.returnGrace : 0) + (c.ate === 'baba' ? MORNING.cart : 0)) move(c, 'gone');
  }
  // a tray for a shop is made on the same stove, so while it brews the line waits
  if (m.brewing) m.brewing = Math.max(0, m.brewing - STEP);
  if (m.pouringId === null && !m.brewing && m.trays?.length && m.trays[0].at <= m.time) sendTray(m, m.trays.shift()!);
  // the kettle takes whoever has waited longest of those who can be served: one drinking here needs somewhere to stand
  if (m.pouringId === null && !m.soldOut && !m.brewing) {
    const waiting = m.customers.filter((c) => c.stage === 'waiting').sort((a, b) => b.queued - a.queued);
    for (const next of waiting) {
      if (next.family) {
        // the tray goes up once, when all of them are in, and holds the kettle for as long as that many cups take
        if ([...m.due, ...m.customers.filter((o) => o.stage === 'coming' || o.stage === 'thinking')].some((o) => o.party === next.party)) continue;
        const all = waiting.filter((o) => o.party === next.party).sort((a, b) => a.member - b.member);
        let up = 0;
        for (const o of all) {
          if (cupsFrom(m.shelf, m.settings.recipe, m.settings.sweet) < 1) { shut(m, out); break; }
          serve(m, o, out);
          o.verdict = null;
          move(o, 'drinking');
          up++;
        }
        if (up) (m.tally.fams ??= { came: 1, up: 0 }).up++;
        m.brewing = up * pourOf(m);
        break;
      }
      const room = next.takeaway ? (proper(m, next, ENDS[endFor(spotOf(next.place!))]) ? next.place : null) : freePlace(m, next, 'stand');
      if (!room) continue;
      // the left end is the matka's end: while someone is drinking water there, the cup is handed over at the right
      if ((m.waterId ?? null) !== null && endFor(spotOf(room)) === 'left' && (next.takeaway || !m.perks.carried)) continue;
      if (cupsFrom(m.shelf, m.settings.recipe, m.settings.sweet) < 1) { shut(m, out); break; }
      next.place = room;
      m.pouringId = next.id;
      move(next, 'pouring');
      break;
    }
  }
  m.customers = m.customers.filter((c) => c.stage !== 'gone');
  if (m.time >= spanOf(m) && !m.due.length && !m.customers.length) {
    m.done = true;
    m.stars = nameAfter(m, 1);
    out.push({ type: 'finished' });
  }
}

/** Moves the morning on by this many seconds and says what happened. */
export function advance(m: Morning, seconds: number): Happening[] {
  const out: Happening[] = [];
  for (let left = Math.round(seconds / STEP); left > 0 && !m.done; left--) {
    stepOne(m, out);
    watchGoal(m);
  }
  return out;
}
