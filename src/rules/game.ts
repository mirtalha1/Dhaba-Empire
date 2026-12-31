// Everything the player has, and what may be done with it from one morning to the next. Plain data, so it can be
// saved as it stands. No drawing and no page code.
import { coldKept, roomOf, runningOf, wireOf, type Wired } from './power.ts';
import { FREEZER_ICE, SOURS } from '../content/economy.ts';
import { sideOdds, hungrier, takers, SIDES, sidePrice, SIDE_IDS, soldOf, takenFor } from './sides.ts';
import { brought, workNight, type Town } from './town.ts';
import { bookShadi, cardTomorrow, degTray, type Deg, type Shadi } from './shadi.ts';
import { TOWN_LINES, type WorkId } from '../content/town.ts';
import { babaDish, babaOpens, babaShare, babaStage, type BabaState } from './baba.ts';
import { BABA } from '../content/baba.ts';
import { FAME, note, pageKey, sameChai, sameDish, type Entry, type Notebook } from './notebook.ts';
import { DISH_IDS, kinded, kindOf, levelsOf, type DishId } from './dishes.ts';
import { DISHES } from '../content/dishes.ts';
import { costOfMore, keeps, larderOf, EXTRA_IDS, type Extra, type Larder } from './larder.ts';
import { AWAY, BREWS, EXTRAS, FIRST_SHELF, GOODS, GUR, ICE, MOOD, SEAT, MORNING, NAME, PAKORA, PRICE, RUNNER, SNACK, SPICES, START_CASH, UDHAAR_CUPS, THINGS, DAY } from '../content/economy.ts';
import { STAND } from './places.ts';
import { tell, type Told } from './today.ts';
import { comingNext, cupLift, takesAway, seatHungry, inUse, newThing, offered, peopleIn, perksOf, spiceCost, stepsBy, type Came, type Spice, type ThingId } from './things.ts';
import { keepsake, buyPiece, drawOf, onSale, type Decor } from './decor.ts';
import { bookCopy, copyCheaper, copyPeople, type Copy } from './dada.ts';
import { PAGES } from '../content/dada.ts';
import { festivalById, festivalOn, type FestivalId, mandiOn } from './calendar.ts';
import { eventOn, eventPeople, eventSlow, weatherLikes } from './events.ts';
import { JHANDI } from '../content/feasts.ts';
import { feastPerks, flagsSold, newRamzan, type Feasts } from './feasts.ts';
import { LIFT, practise, starsOf, type Made } from './dishstars.ts';
import { fairPrice, starsAfter, tasteOf, value, willing, type Recipe } from './cup.ts';
import { bookTrays, newShop, wakeShops, owedByBazaar, trayCups, traysFor, type Accounts } from './bazaar.ts';
import { book as bookCrew, withCrew, type Register } from './crew.ts';
import { PEOPLE, type Who } from '../content/characters.ts';
import { blankMemories, guestsFor, milkFactor, pattiFactor, settle, lahoreFactor, thingFactor, wordFactor, type GuestCup, type Memories } from './people.ts';
import { CHAPTERS } from '../content/chapters.ts';
import { KNOWN, PARTS_OF_LAHORE, SENT, TAKE, TOWNS, type CityId, type Spot } from '../content/cities.ts';
import { dayShape, hoursOf, hourAt, spanOf } from './day.ts';
import { goalFor, goalMet, goalText, watchGoal, type DayGoal } from './goals.ts';
import { deedOf, type Deed, apply, offer, outcome, planVisits, waiting, type Debt, type Festive, type Offer, type VisitId } from './visits.ts';
import { advance, closeEarly, openMorning, type Happening, type Morning, type Settings } from './morning.ts';
import { makeRng } from './rng.ts';
import { GOOD_IDS, amount, costOfCup, costOfPacks, cupGoods, cupsFrom, noStock, packPrices, packsFor, stepPrices, type Good, type Stock } from './stock.ts';
import { weekday } from './week.ts';
import { writeDay, type Daybook } from './daybook.ts';
import { evening, kinToday, type Kameti } from './kameti.ts';
import { inPot, putBy, type Pot } from './gullak.ts';
import { weatherFor, type Weather } from './weather.ts';

export const VERSION = 6;

export type Manager = 'bashir' | 'nasreen' | 'cousin';
export interface Home {
  manager: Manager;
  sends: number;
  cash: number;
  stars: number;
  things: ThingId[];
  decor?: Decor;
  since: number[];
  served: number;
  people: Memories;
  /** Times you have stood at its kettle since, and what was done on this visit. */
  kettles?: number;
  chose?: 'tin' | 'kettle';
  pet?: boolean;
}

export interface Report {
  /** Families who came to the hall, and those who were served up in it. */
  fams?: { came: number; up: number; line?: number };
  day: number;
  sold: number;
  /** How many came after the pot had run dry. */
  missed?: number;
  /** Who walked on without a cup, and why. */
  dear?: number;
  poor?: number;
  slow?: number;
  /** The cash box: what it held before the morning's shopping, and everything that went in or out. */
  before: number;
  /** What was spent in the Shop since the last day closed. */
  fitted?: number;
  bought: number;
  took: number;
  tips: number;
  /** Taken for rusks. */
  rusks?: number;
  /** Taken for snack packets. */
  snacks?: number;
  gas: number;
  spice?: number;
  /** What came back of an advance given to one of the hands. */
  advance?: number;
  /** What was put into the kameti this evening, and what came out of it on your turn. */
  kameti?: { paid: number; got: number };
  /** What went into the gullak at closing. */
  potted?: number;
  /** The best day yet in the daybook. */
  best?: boolean;
  /** What went to the bazaar today, what that is worth, and what they paid. */
  trays?: { cups: number; worth: number; paid: number };
  wedding?: { cups: number; of: number; paid: number };
  /** Taken for pakoray, and what the cook was paid. */
  pakora?: number;
  wage?: number;
  lassi?: number;
  pink?: number;
  naan?: number;
  /** Taken for each of the other things sold beside the chai. */
  sides?: Partial<Record<DishId, number>>;
  /** Baba Karam Din's share of what he sold. */
  baba?: number;
  /** Sent on by whoever minds the stall left behind. */
  home?: number;
  /** What the day's choices brought in or cost, and what came of each. */
  other?: number;
  choices?: string[];
  /** Who came to the counter with a question, and what you did. */
  deeds?: Deed[];
  /** The best cup for this kind of day was found today. */
  found?: boolean;
  /** Dishes whose best recipe for this kind of day was found today. */
  dishes?: DishId[];
  /** Paid back today by someone trusted earlier, or not. */
  repaid?: number;
  /** The day's goal and what it paid. */
  goal?: { text: string; met: boolean };
  reward?: number;
  /** Paid to the neighbour for the use of his wire. */
  wire?: number;
  /** The electricity of a night's trading. */
  power?: number;
  /** The festival, and what was made on the thing got ready for it. */
  festival?: FestivalId | null;
  extra?: number;
  /** Taken for paper flags on 14 August. */
  flags?: number;
  lent: number;
  after: number;
  /** Steps of milk that had turned by the next morning. */
  soured: number;
  starsBefore: number;
  stars: number;
  advice: string;
  /** How the cups of the people with names went. */
  guests?: GuestCup[];
  /** What became of the page of Dada's copy that was loose. */
  copy?: string;
  /** Rupees of ice, how many stopped for the cold water and how many walked on without it. */
  ice?: number;
  drank?: number;
  parched?: number;
}

export interface AwayReport { times: number; cups: number; share: number }

export type Phase = 'before' | 'open' | 'done';

export interface Game {
  v: typeof VERSION;
  /** Goes up with every save, so that an older copy is never written over a newer one. */
  saves: number;
  seed: number;
  day: number;
  cash: number;
  /** What has been spent in the Shop since the last day closed. */
  fitted?: number;
  stars: number;
  heard: string[];
  /** Cups drunk on trust, to be paid for later. */
  debts?: Debt[];
  /** Which of the TV and the bulbs has the second place on the neighbour's wire. */
  wire?: Wired;
  /** The day a vlogger's video is going round. */
  buzz?: number;
  settings: Settings;
  /** How many of each dish have been made well, towards its stars. */
  made?: Made;
  shelf: Stock;
  /** Packs bought since the last morning, which may still be taken back. */
  basket: Stock;
  /** Rupees of the basket that the shopkeeper lent. */
  lent: number;
  /** Rupees still owed to the shopkeeper. */
  owed: number;
  /** What the runner has had today, over the market's own prices. */
  errands?: number;
  /** Blocks of ice bought for the matka this morning. */
  ice?: number;
  /** Rusks, dahi, spice and the rest, in servings; and the packs of them bought since the last morning. */
  larder?: Larder;
  more?: Larder;
  /** The small things bought for the stall. */
  things: ThingId[];
  /** What has been chosen for its look. */
  decor?: Decor;
  /** Dada's school copy, once it has come. It goes where you go. */
  dada?: Copy;
  /** The register of those who work for you. */
  crew?: Register;
  /** The clay pot being saved in. */
  pot?: Pot;
  /** Rafiq Darzi's kameti. */
  kam?: Kameti;
  works?: Town;
  /** The wedding in hand, today's deg, and the weddings served through. */
  shadi?: Shadi;
  deg?: Deg;
  weds?: number;
  /** The daybook under the counter. */
  diary?: Daybook;
  /** The account of each shop of the bazaar. */
  bazaar?: Accounts;
  /** The channel left on the TV; none goes by the hour. */
  channel?: string;
  /** The recipe notebook. */
  book?: Notebook;
  /** The town this stall stands in, and the morning it opened there; neither for Lalamusa. */
  city?: CityId;
  baba?: BabaState;
  arrived?: number;
  /** How many parts of the place in Lahore have been paid. */
  paid?: number;
  /** The stall left behind, as it was left, and what it sends each morning. */
  home?: Home;
  /** The morning of the last visit back to it. */
  visited?: number;
  /** The mornings on which chapters two and three began. */
  since?: number[];
  /** The mornings on which the steps of the first chapter came. */
  steps?: number[];
  /** The one new thing of this morning, and when each last had one. */
  told?: Told;
  /** The goal of this day, as it was set when the day began. */
  aim?: { day: number; goal: DayGoal };
  /** Cups sold since the stall began. */
  served?: number;
  /** The morning on which something was last got ready for a festival. */
  ready?: number;
  /** What festivals have left behind them, and what has been chosen this morning. */
  feasts?: Feasts;
  /** The pages of the people with names. */
  people: Memories;
  phase: Phase;
  morning: Morning | null;
  report: Report | null;
  away: AwayReport | null;
  /** When the player was last here. */
  seen: number;
  /** What was picked in the shop to save for. */
  saving?: string;
  /** What each of the last few days left in the box. */
  takings?: number[];
}

export const newGame = (seed: number, now: number): Game => ({
  v: VERSION, saves: 0, seed, day: 1, cash: START_CASH, stars: NAME.start, heard: [],
  settings: { recipe: [3, 3, 3], price: PRICE.start },
  shelf: { ...FIRST_SHELF }, basket: noStock(), lent: 0, owed: 0, things: [], since: [], steps: [], served: 0, people: blankMemories(),
  phase: 'before', morning: null, report: null, away: null, seen: now,
});

export const weatherOf = (g: Game): Weather => weatherFor(g.day, g.seed);
export const townOf = (g: Game) => TOWNS[g.city ?? 'lalamusa'];
export const eventOf = (g: Game, day: number = g.day) => eventOn(day, g.seed, g.city, g.arrived);
/** Whether the day's trading is in the evening: in Ramzan anywhere, and always among the cinemas. */
export const eveningOf = (g: Game, day: number = g.day): boolean => townOf(g).evening || festivalOn(day)?.festival.id === 'ramzan';
/** Mornings are counted on for the calendar, but a new stall's own things start again from its first one. */
const before = (g: Game): number => (g.arrived ?? 1) - 1;
/** The morning as the stall's things count it: a stall in a new city starts counting again. */
export const stallDay = (g: Game): number => g.day - before(g);
/** The mornings on which each step of the first chapter came. A game saved before there were steps has those it has earned. */
export const stepsOf = (g: Game): number[] => g.steps ?? stepsBy([], g.served ?? 0, stallDay(g) - 1, g.arrived ?? 1);
/** When everything came, as the stall counts its mornings. */
/** How far the town has come up to the stall: 0 open country, 1 a village (the third step of a new stall), 2 the town with its mosque (the last step, or chapter 2). */
export const townSize = (g: Game): 0 | 1 | 2 => {
  const n = stepsOf(g).filter((d) => d <= g.day).length;
  return chapterOf(g) > 1 || g.city || n > 3 ? 2 : n > 2 ? 1 : 0;
};

const came = (g: Game, steps: readonly number[] = stepsOf(g)): Came => ({ since: g.since?.map((d) => d - before(g)), steps: steps.map((d) => d - before(g)) });
/** Whoever minds the old stall is not there to be hired at the new one. */
const away = (g: Game) => (id: string) => !!g.city && id === g.home?.manager;
export const offeredNow = (g: Game) => offered(g.things, g.day - before(g), came(g)).filter((t) => !away(g)(t.id));
/** The pieces for the stall's look that are on sale this morning, and buying one. */
export const piecesNow = (g: Game) => onSale(g, g.day - before(g), came(g));
export const piecesBefore = (g: Game) => onSale(g, g.day - before(g) - 1, came(g));
export const buyLook = (g: Game, id: string): boolean => {
  if (g.phase !== 'before') return false;
  const was = g.cash;
  if (!buyPiece(g, id, g.day - before(g), came(g))) return false;
  g.fitted = (g.fitted ?? 0) + (was - g.cash);
  return true;
};
export const comingTomorrow = (g: Game) => comingNext(g.things, g.day - before(g), came(g, stepsBy(stepsOf(g), g.served ?? 0, stallDay(g), g.day + 1)));
export const newToday = (g: Game) => newThing(g.things, g.day - before(g), came(g));
/** What a pack of each thing costs this player on a given morning. */
export function pricesOf(g: Game, day: number = g.day): Record<Good, number> {
  const out = packPrices(day, g.seed);
  const off = (1 - perksOf(g.things).cheaper - copyCheaper(g)) * townOf(g).goods;
  out.milk = Math.round(out.milk * milkFactor(g.people) * off * (1 - (perksOf(g.things).bulk ?? 0)) * (1 - kinToday(g).milk) * brought(g, 'clear', 0).milk);
  out.patti = Math.round(out.patti * pattiFactor(g.people) * off);
  const dry = 1 - (weekday(day).cheap ?? 0);
  out.patti = Math.round(out.patti * dry);
  out.sugar = Math.round(out.sugar * off * dry);
  out.gur = Math.round(out.gur * off * dry);
  const market = eventOf(g, day)?.goods ?? 1;
  if (market !== 1) for (const good of GOOD_IDS) out[good] = Math.round(out[good] * market);
  // the Sunday bazaar promises dry goods cheaper: never let a swing or the town undo that
  const cheap = weekday(day).cheap ?? 0;
  if (cheap) for (const good of ['patti', 'sugar', 'gur'] as const) {
    const cap = Math.round((GOODS[good].rupees * (1 - cheap)) / 5) * 5;
    out[good] = Math.min(out[good], cap);
  }
  return out;
}
/** What packs cost to buy just now: a tenth more while the stall is open, for whoever is sent. */
const run10 = (g: Game, rupees: number): number => (g.phase === 'open' ? Math.ceil(rupees * RUNNER) : rupees);
export const buyingPrices = (g: Game): Record<Good, number> => {
  const out = pricesOf(g);
  for (const good of GOOD_IDS) out[good] = run10(g, out[good]);
  return out;
};
export const extraPrice = (g: Game, id: Extra): number => run10(g, EXTRAS[id].rupees);
export const cupsReady = (g: Game): number => cupsFrom(g.shelf, g.settings.recipe, g.settings.sweet);
export const cupCostOf = (g: Game): number => costOfCup(g.settings.recipe, stepPrices(pricesOf(g)), g.settings.sweet) + spiceCost(g.settings.masala);
export const basketCost = (g: Game): number => costOfPacks(g.basket, pricesOf(g)) + costOfMore(g.more ?? {}) + (g.errands ?? 0);

/** What is on the shelf and in the jars just now: the morning's own, while the stall is open. */
export const shelfNow = (g: Game): Stock => (g.phase === 'open' && g.morning ? g.morning.shelf : g.shelf);
export const larderNow = (g: Game): Larder => (g.phase === 'open' && g.morning?.larder ? g.morning.larder : larderOf(g.things, g.larder));

/** No butcher opens on the two days of the meat holiday. */
export const shutButcher = (g: Game, id: Extra): boolean => id === 'qeema' && !!weekday(g.day).nagha;

/** Buys a pack of rusks, dahi and so on, or takes back one bought this morning. */
export function buyMore(g: Game, id: Extra, packs: 1 | -1): boolean {
  if (g.phase === 'done' || !keeps(g.things).includes(id) || (packs > 0 && shutButcher(g, id))) return false;
  const { rupees: plain, pack } = EXTRAS[id], rupees = extraPrice(g, id), larder = larderNow(g), have = larder[id] ?? 0;
  if (packs > 0 ? spare(g) < rupees : g.phase !== 'before' || (g.more?.[id] ?? 0) < 1 || have < pack) return false;
  g.cash -= packs * rupees;
  if (rupees > plain) g.errands = (g.errands ?? 0) + rupees - plain;
  (g.more ??= {})[id] = (g.more[id] ?? 0) + packs;
  if (g.phase === 'open') g.morning!.larder = { ...larder, [id]: have + pack };
  else g.larder = { ...larder, [id]: have + packs * pack };
  return true;
}

/** Cups that will go out this morning, in the bazaar's trays and a wedding's deg. */
const awayCups = (g: Game): number => trayCups(g) + (degTray(g)?.n ?? 0);

/** The jars and tins worth filling first: the highest margin per serving, then the cheapest useful spices. */
function jarWorth(g: Game, id: Extra): number {
  if (id === 'packet') return SNACK.price - EXTRAS.packet.rupees / EXTRAS.packet.pack;
  const side = SIDE_IDS.find((x) => SIDES[x].good === id);
  if (side) return sidePrice(side, g.settings) - EXTRAS[id].rupees / EXTRAS[id].pack;
  return id in SPICES ? SPICES[id as keyof typeof SPICES].cup : 0;
}
const jarOrder = (g: Game): Extra[] => keeps(g.things).sort((a, b) => jarWorth(g, b) - jarWorth(g, a) || EXTRA_IDS.indexOf(a) - EXTRA_IDS.indexOf(b));

/** Whether a dish, set as it is now, has been served on a day like today. */
export const triedDish = (g: Game) => (id: DishId): boolean => sameDish(g.settings, pageToday(g), id);

/** How many of each the day may ask for. */
function wanted(g: Game): Larder {
  const cups = likelyCups(g), pot = g.settings.masala ?? [], here = cups - awayCups(g), eat = appetites(g);
  // what is sent out in a tray or a deg takes its spices, but buys nothing on the side
  const sides = Object.fromEntries(perksOf(g.things).sides.map((id) => [SIDES[id].good, here * eat.sides[id]!]));
  return { ...sides, packet: here * eat.packet, ...Object.fromEntries(pot.map((id) => [id, cups])) };
}
/** The share of today's buyers of chai who take each thing beside it: those on their feet and those who sit, each as hungry as they are. */
function appetites(g: Game): { sides: Partial<Record<DishId, number>>; packet: number } {
  const sky = weatherOf(g), hunger = weekday(g.day).food ?? 1, perks = withCrew(perksOf(g.things), g), today = todaysPerks(g);
  const odds = sideOdds(perks, g.settings, sky, eventOf(g)?.id ?? null, hunger, triedDish(g));
  const sit = (1 - takesAway(today)) * seatedShare(today), many = seatHungry(today), up = takers(odds), down = takers(hungrier(odds, many));
  const packet = perks.snacks ? SNACK.odds[sky] * hunger : 0;
  return {
    sides: Object.fromEntries(perks.sides.map((id) => [id, up[id]! * (1 - sit) + down[id]! * sit])),
    packet: Math.min(1, packet) * (1 - sit) + Math.min(1, packet * many) * sit,
  };
}

/** What is likely to be taken for food by this many buyers of chai, to the nearest ten. */
function foodTakings(g: Game, cups: number): number {
  const eat = appetites(g);
  const each = perksOf(g.things).sides.reduce((a, id) => a + eat.sides[id]! * sidePrice(id, g.settings), 0) + eat.packet * SNACK.price;
  return Math.round((cups * each) / 10) * 10;
}

/** The packs that would see the jars through today, as far as this much money goes. */
export function moreToBuy(g: Game, money: number): { packs: Larder; cost: number } {
  const need = wanted(g), have = larderNow(g), packs: Larder = {};
  let cost = 0;
  for (const id of jarOrder(g)) {
    if (shutButcher(g, id)) continue;
    let n = Math.max(0, Math.ceil(((need[id] ?? 0) - (have[id] ?? 0)) / EXTRAS[id].pack));
    while (n > 0 && cost + n * extraPrice(g, id) > money) n--;
    if (n) { packs[id] = n; cost += n * extraPrice(g, id); }
  }
  return { packs, cost };
}

/** Which jars will still be short if the jars get their share before the shelf is filled. */
export function jarsLeft(g: Game): Extra[] {
  const floor = Math.ceil(likelyCups(g) / 2), budget = Math.max(0, g.cash - topUpCost(g, floor));
  const all = moreToBuy(g, Infinity).packs, can = moreToBuy(g, budget).packs;
  return jarOrder(g).filter((id) => (all[id] ?? 0) > (can[id] ?? 0));
}

/** How much of the day's trading is after six in the evening. */
function darkShare(g: Game, day: number = g.day): number {
  const shape = dayShape(day, chapterOf(g), g.things.includes('meter'), eveningOf(g, day)), [from, until] = hoursOf(shape, eveningOf(g, day));
  return Math.max(0, until - Math.max(18, from)) / (until - from);
}

/** Whether ice is any use this morning: hot, a matka to put it in, and no lassi to sell. */
export const iceDay = (g: Game): boolean => g.things.includes('matka') && !g.things.includes('lassi') && weatherOf(g) === 'heat';
export const icePrice = (g: Game): number => (g.phase === 'open' ? ICE.rupees * ICE.later : ICE.rupees);

/** Buys a block of ice for the matka, or takes one back before opening. */
export function buyIce(g: Game, blocks: 1 | -1): boolean {
  const have = g.ice ?? 0;
  if (g.phase !== 'before' || !iceDay(g) || (blocks > 0 ? have >= ICE.most || g.cash < ICE.rupees : have < 1)) return false;
  g.cash -= blocks * ICE.rupees;
  g.ice = have + blocks;
  return true;
}

/** Blocks in the matka this morning: those bought, and those the freezer made overnight. */
export const iceBlocks = (g: Game): number => (g.ice ?? 0) + (iceDay(g) && g.things.includes('freezer') ? FREEZER_ICE : 0);

/** Whether more ice can be sent for: the matka has gone warm and there is still road left in the day. */
export const iceOffer = (g: Game): boolean => g.phase === 'open' && !!g.morning && g.morning.thirsty !== undefined && !g.morning.ice && g.morning.time < spanOf(g.morning) - 20;

export function fetchIce(g: Game): boolean {
  if (!iceOffer(g)) return false;
  const m = g.morning!, cost = icePrice(g);
  if (spare(g) < cost) return false;
  g.cash -= cost;
  m.ice = ICE.cups;
  m.iceSent = (m.iceSent ?? 0) + cost;
  return true;
}

/**
 * How many may want a cup today: as many as came the last time, with those who found the pot empty, allowing for
 * what sort of day that was and what sort this is.
 */
/** The share of the drinking places with a seat. */
const seatedShare = (perks: { seats?: readonly number[] }): number => (perks.seats?.length ?? 0) / STAND.length;

/**
 * How long each cup holds up a place to drink it. Those who take theirs away need none, though the more of them there are
 * the more they wait on each other at the ends of the table. Fitted to a thousand played days.
 */
function placeSeconds(perk: ReturnType<typeof todaysPerks>): number {
  const extra = perk.togo ?? 0, away = takesAway({}) + extra * (1 - 0.6 * extra);
  return (MORNING.drink * (1 - away) * (1 + seatedShare(perk) * (SEAT.stays - 1))) / STAND.length;
}

/** How many cups the hands, the kettle and the standing places can get through in a day like this. */
export function canServe(g: Game): number {
  const shape = dayShape(g.day, chapterOf(g), g.things.includes('meter'), eveningOf(g));
  const perk = todaysPerks(g), pour = perk.pour / BREWS[g.settings.brew ?? 'normal'].speed;
  const seat = placeSeconds(perk);
  return Math.max(0, Math.floor(shape.seconds / Math.max(pour, seat)));
}

/** How many come by wanting chai today, reckoned the way the street itself reckons them: the day, the sky, the name and everything on the stall. */
function passers(g: Game): number {
  const perks = todaysPerks(g), shape = dayShape(g.day, chapterOf(g), g.things.includes('meter'), eveningOf(g));
  const usual = MORNING.people * (0.85 + g.stars * 0.1) * perks.more * townOf(g).crowd * (festivalOn(g.day)?.festival.people ?? 1) * shape.crowd;
  const sky = peopleIn(weatherOf(g), perks);
  // and those the ice will keep from walking on
  const cold = iceDay(g) && sky < 1 ? Math.min(iceBlocks(g) * ICE.cups, usual * (1 - sky)) : 0;
  // the people with names come for their own cup whatever the day
  return usual * sky + cold + guestsFor(g.people, g.day, g.seed, g.since, g.city, g.arrived).length;
}

/** The share of them who will buy this cup at this price, by what people want this very morning. */
function buyers(g: Game, stocking = false): number {
  const { price } = g.settings, town = townOf(g), event = eventOf(g), { recipe, likes, lift } = judged(g);
  const fair = (stocking && !provenToday(g) ? DECENT : 1) * fairPrice(recipe, g.stars, likes) * (1 + LIFT[g.settings.stars?.chai ?? 0]);
  return willing(price, fair * town.fair * (event?.fair ?? 1) * (1 + lift));
}

/** The notebook's page for a day like today, if there is one. */
export const pageToday = (g: Game): Entry | undefined => g.book?.pages[pageKey(weatherOf(g), eventOf(g)?.id)];
/** Whether this very chai has been served on a day like today, so that how it goes down is known. */
export const provenToday = (g: Game): boolean => { const page = pageToday(g); return !!page && sameChai(g.settings, page); };

/** What a decent cup is worth beside the very best one. An unproven chai is stocked for as this, so that a miss does not end
    in a can of sour milk. */
const DECENT = 0.92;
const SKIES: readonly Weather[] = ['clear', 'fog', 'rain', 'heat', 'dust'];
/** What the pot and the brewing add to a cup, taken over every kind of weather. */
const usualLift = (s: Settings): number => SKIES.reduce((a, w) => a + cupLift(s, w), 0) / SKIES.length;

/** The cup as the morning's figures count it. One that is not proven yet is counted as if people like it, and its spices as
    they are liked over the year: figures that moved with each bar would give the recipe away before a cup was sold. */
function judged(g: Game): { recipe: Recipe; likes: Recipe; lift: number } {
  const sky = weatherOf(g), likes = weatherLikes(townOf(g).likes, sky, eventOf(g)), s = g.settings;
  return provenToday(g) ? { recipe: s.recipe, likes, lift: cupLift(s, sky) }
    : { recipe: likes, likes, lift: usualLift(s) };
}

/** The share who buy a cup like this on an ordinary day, for the cousin who minds the stall while you are away. */
const keenness = (s: Settings, stars: number): number => willing(s.price, fairPrice(s.recipe, stars) * (1 + LIFT[s.stars?.chai ?? 0]));

/** The cups that will be asked for at the stall today, as near as can be told. */
const wantedCups = (g: Game, stocking = false): number => passers(g) * buyers(g, stocking);

/** How many are likely to come by, to the nearest five. */
export const footfall = (g: Game): number => Math.max(5, Math.round(passers(g) / 5) * 5);

/** How many are likely to give up waiting: those the kettle cannot reach, and a share of a busy line. */
export function expectedGiveUps(g: Game): number {
  return Math.round(wantedCups(g) * lineLeaves(g));
}
/**
 * The share of a day's buyers likely to leave the line: few when the stall keeps up with ease, more as it nears its limit,
 * since people come in rushes. Fewer with somebody to carry the cups. Measured over a thousand played days.
 */
function lineLeaves(g: Game): number {
  const full = wantedCups(g) / Math.max(1, canServe(g));
  return Math.min(0.6, (full <= 1 ? 0.24 * full ** 2.6 : 0.24 + 0.42 * (full - 1)) * (todaysPerks(g).carried ? 0.82 : 1));
}
/** What is stocked over the cups expected, since no two days on the road are quite alike. */
const SPARE_CUPS = 1.12;

/** The cups worth stocking for: those expected and a few to spare, capped by what the kettle and standing places can serve. */
export function likelyCups(g: Game): number {
  // and what the bazaar has ordered goes out of the same shelf
  return Math.min(canServe(g), Math.max(10, Math.ceil((wantedCups(g, true) * SPARE_CUPS) / 5) * 5) + awayCups(g));
}

export interface DayForecast {
  /** People likely to come by. */
  stop: number;
  /** Cups the kettle and hands can pour at most today. */
  serve: number;
  /** Cups expected to sell, after the crowd and the kettle. */
  cups: number;
  /** Rupees likely taken today at this price. */
  takings: number;
  /** Rupees likely for what is sold beside the chai. */
  food: number;
  /** How far the name may move if the day goes as this cup deserves. */
  stars: number;
  minutes: number;
}

/** What a morning like this is likely to bring, from the same numbers the day itself uses. */
export function dayForecast(g: Game): DayForecast {
  const town = TOWNS[g.city ?? 'lalamusa'], event = eventOf(g), { recipe, likes, lift } = judged(g);
  const shape = dayShape(g.day, chapterOf(g), g.things.includes('meter'), eveningOf(g));
  const serve = canServe(g), stop = footfall(g), cups = Math.round(Math.min(wantedCups(g) * (1 - lineLeaves(g)), serve));
  const takings = Math.round((cups * g.settings.price) / 10) * 10;
  const taste = Math.min(1, tasteOf(recipe, likes) + lift);
  const fair = fairPrice(recipe, g.stars, likes) * (1 + LIFT[starsOf(g.made, 'chai')]) * town.fair * (event?.fair ?? 1);
  const happy = MOOD.cup * taste + MOOD.price * value(g.settings.price, fair) + MOOD.wait * 0.6 + (1 - takesAway(todaysPerks(g))) * seatedShare(todaysPerks(g)) * SEAT.glad;
  const perk = todaysPerks(g), next = starsAfter(g.stars, happy, perk.name, g.served ?? 0, perk.seats?.length ?? 0);
  return { stop, serve, cups, takings, food: foodTakings(g, cups), stars: Math.round((next - g.stars) * 100) / 100, minutes: Math.round(shape.seconds / 60) };
}

/** How far the shelf must fall behind before it is called low. The count of who is still to come is a guess that moves with
    every customer, so a cup or two either way is nothing: the runner is back in seconds. */
const cupsAdrift = (left: number): number => (left <= 5 ? 1 : Math.max(3, Math.ceil(left * 0.1)));

/** Cups still to be asked for: the whole day's before opening, and only what is left of it while open. */
export function stillWanted(g: Game): number {
  const m = g.phase === 'open' ? g.morning : null;
  if (!m) return likelyCups(g);
  const t = m.tally, unserved = m.customers.filter((c) => c.stage === 'coming' || c.stage === 'water' || c.stage === 'thinking' || c.stage === 'waiting').length;
  const been = t.sold + t.tooDear + t.poorCup + t.gaveUp + t.missed;
  const share = m.due.length / Math.max(1, m.due.length + unserved + been);
  return Math.max(0, Math.round((likelyCups(g) - awayCups(g)) * share + unserved * 0.8) + (m.trays ?? []).reduce((a, x) => a + x.n, 0));
}

/** What will not stretch to the people still expected: each thing and how many it will do for. */
export function shortages(g: Game): { need: number; goods: { good: Good; for: number }[]; extras: { id: Extra; have: number; of: number }[] } | null {
  const m = g.phase === 'open' ? g.morning : null;
  if (g.phase === 'done') return null;
  // while open, only the part of the day still to come counts, rushes and all
  let share = 1, waiting = 0;
  if (m) {
    const t = m.tally, unserved = m.customers.filter((c) => c.stage === 'coming' || c.stage === 'water' || c.stage === 'thinking' || c.stage === 'waiting').length;
    const been = t.sold + t.tooDear + t.poorCup + t.gaveUp + t.missed;
    share = m.due.length / Math.max(1, m.due.length + unserved + been);
    waiting = unserved;
  }
  const unsent = (m?.trays ?? []).reduce((a, t) => a + t.n, 0);
  const need = m ? Math.round((likelyCups(g) - awayCups(g)) * share + waiting * 0.8) + unsent : likelyCups(g);
  if (need <= 0) return null;
  const shelf = shelfNow(g), recipe = g.settings.recipe, jar = larderNow(g), want = wanted(g);
  const goods = cupGoods(g.settings.sweet).map((good, i) => ({ good, for: Math.floor(shelf[good] / recipe[i]) })).filter((x) => x.for < need && need - x.for >= (m && !m.low ? cupsAdrift(x.for) : 1));
  // spices go in every cup; the rest only some people take, so a little under is nothing to fuss about
  const extras = keeps(g.things).flatMap((id) => {
    // nothing can be done about qeema on a day no butcher opens
    if (shutButcher(g, id)) return [];
    const potted = (g.settings.masala ?? []).includes(id as Spice), of = potted ? need : Math.round((want[id] ?? 0) * share), have = Math.floor(jar[id] ?? 0);
    return of >= 3 && have < of * (potted ? 1 : 0.6) ? [{ id, have, of }] : [];
  });
  return goods.length || extras.length ? { need, goods, extras } : null;
}

/** Buys a pack, or takes back one bought this morning. */
export function buy(g: Game, good: Good, packs: 1 | -1): boolean {
  if (g.phase === 'done' || (g.phase === 'open' && packs < 0) || (good === 'gur' && packs > 0 && !g.things.includes('gur'))) return false;
  const price = buyingPrices(g)[good];
  if (packs > 0) {
    if (spare(g) < price) return false;
    g.cash -= price;
    if (g.phase === 'open') g.errands = (g.errands ?? 0) + price - pricesOf(g)[good];
    g.basket[good]++;
    shelfNow(g)[good] += GOODS[good].pack;
  } else {
    if (g.basket[good] < 1 || g.shelf[good] < GOODS[good].pack) return false;
    g.basket[good]--;
    g.shelf[good] -= GOODS[good].pack;
    // what was lent goes back to the shopkeeper before any money comes back
    const returned = Math.min(price, g.lent);
    g.lent -= returned;
    g.cash += price - returned;
  }
  return true;
}

export const topUpCost = (g: Game, cups: number): number => costOfPacks(packsFor(g.shelf, g.settings.recipe, cups, g.settings.sweet), pricesOf(g));

/** The most cups up to this many that the money will stock the shelf for. */
export function affordable(g: Game, cups: number): number {
  let n = cups;
  while (n > 0 && topUpCost(g, n) > g.cash) n--;
  return n;
}

export function topUp(g: Game, cups: number): boolean {
  let bought = false;
  // keep enough back for half the cups before the jars take the rest, so a thin morning can still open
  const floor = Math.ceil(Math.max(1, cups) / 2), jarMoney = Math.max(0, g.cash - topUpCost(g, floor));
  const jars = moreToBuy(g, jarMoney).packs;
  for (const id of jarOrder(g)) for (let i = 0; i < (jars[id] ?? 0); i++) bought = buyMore(g, id, 1) || bought;
  const packs = packsFor(g.shelf, g.settings.recipe, affordable(g, cups), g.settings.sweet);
  for (const good of GOOD_IDS) for (let i = 0; i < packs[good]; i++) bought = buy(g, good, 1) || bought;
  return bought;
}

/** Whether the shelf and the money together still fall short of a few cups. */
export const needsUdhaar = (g: Game): boolean => g.phase === 'before' && cupsReady(g) < UDHAAR_CUPS && topUpCost(g, UDHAAR_CUPS) > g.cash;

/** The shopkeeper makes up a few cups' worth, to be paid from the takings. So nobody is ever stuck. */
export function borrow(g: Game): boolean {
  if (!needsUdhaar(g)) return false;
  const packs = packsFor(g.shelf, g.settings.recipe, UDHAAR_CUPS, g.settings.sweet), cost = costOfPacks(packs, pricesOf(g));
  for (const good of GOOD_IDS) { g.basket[good] += packs[good]; g.shelf[good] += packs[good] * GOODS[good].pack; }
  g.lent += cost;
  return true;
}

/** The one tap that opens the stall: lend what is needed, stock up to the likely crowd, and open. */
export function stockAndOpen(g: Game): boolean {
  if (g.phase !== 'before') return false;
  if (needsUdhaar(g)) borrow(g);
  topUp(g, likelyCups(g));
  return open(g);
}

/** What that one tap would spend, and what it would borrow, worked out without doing it. */
export function stockQuote(g: Game): { cost: number; udhaar: number; cups: number } {
  if (g.phase !== 'before') return { cost: 0, udhaar: 0, cups: cupsReady(g) };
  const prices = pricesOf(g), r = g.settings.recipe, sweet = g.settings.sweet, shelf = { ...g.shelf };
  let udhaar = 0;
  if (needsUdhaar(g)) {
    const packs = packsFor(shelf, r, UDHAAR_CUPS, sweet);
    udhaar = costOfPacks(packs, prices);
    for (const good of GOOD_IDS) shelf[good] += packs[good] * GOODS[good].pack;
  }
  const costAt = (n: number): number => costOfPacks(packsFor(shelf, r, n, sweet), prices);
  const target = likelyCups(g), floor = Math.ceil(target / 2);
  const jarMoney = Math.max(0, g.cash - costAt(floor));
  const jars = moreToBuy(g, jarMoney);
  const goodsMoney = Math.max(0, g.cash - jars.cost);
  let cups = target;
  while (cups > 0 && costAt(cups) > goodsMoney) cups--;
  return { cost: jars.cost + costAt(cups), udhaar, cups: Math.max(cups, cupsFrom(shelf, r, sweet)) };
}

/** Whether spending this much would leave too little for the next shopping, so that it is worth asking twice. */
export const leavesTooLittleAt = (g: Game, price: number): boolean =>
  g.cash >= price && g.cash - price < stockQuote(g).cost;

/** Whether buying this would leave too little for the next shopping, so that it is worth asking twice. */
export const leavesTooLittle = (g: Game, id: ThingId): boolean => {
  const price = priceOfThing(g, id);
  // what brings more people also needs more on the shelf, from this very morning
  return g.cash >= price && g.cash - price < Math.max(stockQuote(g).cost, stockQuote({ ...g, things: [...g.things, id] }).cost);
};

export function buyThing(g: Game, id: ThingId): boolean {
  const thing = offeredNow(g).find((t) => t.id === id);
  if (g.phase !== 'before' || !thing || g.cash < priceOfThing(g, id)) return false;
  g.cash -= priceOfThing(g, id);
  g.fitted = (g.fitted ?? 0) + priceOfThing(g, id);
  g.things.push(thing.id);
  // the lump of gur is something to use up, so it goes on the shelf
  if (thing.id === 'gur') g.shelf.gur += GUR.first;
  return true;
}

/** The day's goal, the same before the stall opens as while it is open. */
const goalWorked = (g: Game): DayGoal => goalFor(g.seed, g.day, { likely: likelyCups(g), rusk: g.things.includes('rusks') ? perksOf(g.things).rusk : 0, evening: eveningOf(g), serve: canServe(g), giveUps: expectedGiveUps(g) });
export const goalToday = (g: Game): DayGoal => (g.phase === 'open' && g.morning?.goal) || (g.aim?.day === g.day ? { ...g.aim.goal } : goalWorked(g));
/** The people with names who have been by. */
const met = (g: Game): Who[] => (Object.keys(g.people) as Who[]).filter((w) => g.people[w].met);

const visitCtx = (g: Game) => ({ money: Math.max(0, spare(g)), seed: g.seed, day: g.day, milk: pricesOf(g).milk, likely: goalToday(g).kind === 'cups' ? goalToday(g).target : footfall(g) });
/** Who the day of the year brings to the counter, if anybody. */
function festiveOf(g: Game, day: number = g.day): Festive | null {
  const on = festivalOn(day);
  if (on?.festival.id === 'azadi') return 'bikers';
  if (on?.festival.id === 'basant' && on.n === 1) return 'dor';
  if (on?.festival.id === 'azha' && on.n === 2 && g.things.includes('fridge')) return 'gosht';
  return mandiOn(day) && !mandiOn(day + 1) ? 'salis' : null;
}
/** The choice waiting at the counter, in words. */
export function asked(g: Game): (Offer & { id: VisitId }) | null {
  const v = g.phase === 'open' && g.morning ? waiting(g.morning) : null;
  return v ? { id: v.id, ...offer(v, g.morning!, visitCtx(g)) } : null;
}
/** Answers it, and says what came of it. */
export function answerVisit(g: Game, yes: boolean): string | null {
  const m = g.morning, v = g.phase === 'open' && m ? waiting(m) : null;
  if (!v || (yes && offer(v, m!, visitCtx(g)).cant)) return null;
  const o = outcome(v, yes, m!, visitCtx(g));
  apply(m!, o);
  if (o.debt) (g.debts ??= []).push(o.debt);
  if (o.friend) g.people[o.friend].cups += 1;
  if (o.buzz) g.buzz = g.day + 1;
  v.answer = yes ? 'yes' : 'no';
  v.said = o.said;
  v.deed = deedOf(v, yes, o, m!.settings.price);
  return o.said;
}

/** Gets ready the one thing this festival sells, once each day of it. */
export function getReady(g: Game): boolean {
  const on = festivalOn(g.day);
  if (g.phase !== 'before' || !on?.festival.prep || g.ready === g.day || g.cash < on.festival.prep.cost) return false;
  g.cash -= on.festival.prep.cost;
  g.ready = g.day;
  return true;
}

/** The cup people here remember today: Dada's for this weather once its page is answered, or else your own page. */
function remembered(g: Game): Settings | null {
  const sky = weatherOf(g), brew = g.dada?.done.includes(sky) ? PAGES[sky] : g.dada?.mine;
  return brew ? { price: g.settings.price, recipe: brew.recipe, masala: brew.masala ?? [], sweet: brew.sweet ?? null } : null;
}

/** His cart stops a few people of its own. */
const babaDraws = (g: Game): number => (babaStage(g) === 'here' ? BABA.more : 1);
/** How much busier a vlogger's video makes the day it goes round. */
export const BUZZ = 1.35;
const buzzOf = (g: Game, day: number): number => (g.buzz === day ? BUZZ : 1);

/** What the things do today, with the good word of friends added. */
/** One line of the reckoning behind a number on the Plan: what it is, and how many it adds or takes away. */
export interface Why { label: string; n: number }

/** Why this many are coming, a step at a time, each on top of the last. The lines add up to everyone who comes by. */
export function whyComing(g: Game): Why[] {
  const sky = weatherOf(g), perks = todaysPerks(g), own = perksOf(inUse(runningOf(g.things, g.wire), sky)), event = eventOf(g), day = weekday(g.day);
  const shape = dayShape(g.day, chapterOf(g), g.things.includes('meter'), eveningOf(g));
  const crowd = event ? eventPeople(event, g.things) : 1, draws = THINGS.filter((t) => ((t as { more?: number }).more ?? 1) > 1.02 && g.things.includes(t.id))
    .sort((a, b) => (b as { more: number }).more - (a as { more: number }).more).map((t) => t.name.replace(/^A /, '')).slice(0, 2);
  const guests = guestsFor(g.people, g.day, g.seed, g.since, g.city, g.arrived).length;
  const steps: [string, number][] = [
    ['People on the road', MORNING.people * 0.85 * shape.crowd],
    [g.stars < 0.05 ? 'Your name' : `Your name, ${g.stars.toFixed(1)} stars`, 1 + (g.stars * 0.1) / 0.85],
    [draws.length ? `Your stall: ${draws.join(', ')}` : 'Things on your stall', own.more],
    [{ clear: 'Clear weather', fog: 'Fog: people want something hot', rain: own.rain > 0.5 ? 'Rain, with a cover over the stall' : 'Rain, and no cover over the stall', heat: 'Heat keeps people in', dust: 'Dust keeps people in' }[sky], peopleIn(sky, perks)],
    [event?.name ?? '', crowd],
    [day.name, day.people],
    ['Festival, town and word of mouth', (perks.more / (own.more * crowd * day.people)) * townOf(g).crowd * (festivalOn(g.day)?.festival.people ?? 1)],
  ];
  const out: Why[] = [];
  let many = 0, said = 0;
  for (const [label, by] of steps) {
    many = out.length || many ? many * by : by;
    const n = Math.round(many) - said;
    said += n;
    if (n) out.push({ label, n });
  }
  const more = Math.round(passers(g)) - said, cold = more - guests;
  if (cold > 0) out.push({ label: 'Cold water in the matka', n: cold });
  if (more - Math.max(0, cold)) out.push({ label: 'Regulars you know by name', n: more - Math.max(0, cold) });
  return out;
}

/** Why no more than this can be served: the hands or the room, and what would change it. */
export interface WhyServe { seconds: number; pour: number; room: number; wanted: number; slowed: Why[]; help: Why[] }
export function whyServe(g: Game): WhyServe {
  const now = canServe(g), perk = todaysPerks(g), brew = g.settings.brew ?? 'normal', event = eventOf(g);
  const shape = dayShape(g.day, chapterOf(g), g.things.includes('meter'), eveningOf(g));
  const pour = perk.pour / BREWS[brew].speed, slow = event ? eventSlow(event, g.things) : 1;
  const room = Math.floor(shape.seconds / placeSeconds(perk));
  const byHand = (seconds: number) => Math.min(room, Math.floor(shape.seconds / seconds));
  const slowed: Why[] = [];
  if (slow > 1) slowed.push({ label: event!.name, n: now - byHand(pour / slow) });
  if (brew === 'dum') slowed.push({ label: 'Slow dum brewing', n: now - canServe({ ...g, settings: { ...g.settings, brew: 'normal' } }) });
  const help: Why[] = offeredNow(g).filter((t) => 'pour' in t || 'quick' in t).map((t) => ({ label: `${t.name}, Rs ${t.rupees.toLocaleString('en-PK')}`, n: canServe({ ...g, things: [...g.things, t.id] }) - now }));
  if (brew === 'normal') help.push({ label: 'Quick brewing, a weaker cup', n: canServe({ ...g, settings: { ...g.settings, brew: 'quick' } }) - now });
  return { seconds: pour, pour: Math.floor(shape.seconds / pour), room, wanted: Math.round(wantedCups(g)), slowed: slowed.filter((x) => x.n), help: help.filter((x) => x.n > 0) };
}

function todaysPerks(g: Game) {
  const wire = wireOf(g.things, g.wire), on = runningOf(g.things, g.wire);
  const perks = perksOf(inUse(on, weatherOf(g))), event = eventOf(g), feast = feastPerks(g);
  const town = brought(g, weatherOf(g), darkShare(g));
  const more = perks.more * town.people * (1 + kinToday(g).foot) * weekday(g.day).people * babaDraws(g) * buzzOf(g, g.day) * drawOf(g) * copyPeople(g, weatherOf(g)) * wordFactor(g.people) * lahoreFactor(g.people) * (event ? eventPeople(event, g.things) : 1) * feast.people;
  return withCrew({ ...perks, more, wire: wire.fee, tip: perks.tip * weekday(g.day).tips * town.tips + feast.tips + kinToday(g).tips, ...(town.stars && { name: town.stars }), pour: perks.pour * (event ? eventSlow(event, g.things) : 1) * feast.slow }, g);
}

/** What a thing costs this player. */
export const priceOfThing = (g: Game, id: ThingId): number => {
  const rupees = THINGS.find((t) => t.id === id)!.rupees;
  return Math.round((rupees * thingFactor(g.people)) / 10) * 10;
};

/** The chapter the stall is in, from 1. */
export const chapterOf = (g: Game): number => 1 + (g.since?.length ?? 0);

export interface Goal { name: string; have: number; need: number; done: boolean; how: string }
const rs = (n: number): string => `Rs ${n.toLocaleString('en-PK')}`;
/** What this chapter asks before the next, and how a goal still short is moved. */
export function goals(g: Game): Goal[] {
  const c = CHAPTERS[chapterOf(g) - 1].goals;
  const goal = (name: string, have: number, need: number, how: string): Goal => ({ name, have, need, done: have >= need - 1e-9, how });
  // the last chapter in the home town is the road to Lahore
  if (chapterOf(g) === 3 && !g.city) return PARTS_OF_LAHORE.map((p, i) => goal(`${p.name}, ${p.is}`, (g.paid ?? 0) > i ? 1 : 0, 1, i ? `Pay the parts in order in the Goal tab; this one needs ${rs(p.cost)} and ${p.stars} stars.` : `Pay ${rs(p.cost)} in the Goal tab once you have ${p.stars} stars.`));
  return [
    goal('Cups sold', g.served ?? 0, c.cups, ''),
    goal('Stars', g.stars, c.stars, 'Serve a cup people like, and your name grows.'),
    ...(c.things ? [goal('Things for the stall', g.things.length, c.things, 'Buy in the Shop. Decorations do not count.')] : []),
    ...c.needs.filter((id) => !away(g)(id)).map((id) => goal(THINGS.find((t) => t.id === id)!.name, g.things.includes(id as ThingId) ? 1 : 0, 1, 'Buy it in the Shop when it is on sale.')),
  ];
}
export const canAdvance = (g: Game): boolean => g.phase === 'before' && !!CHAPTERS[chapterOf(g) - 1].next && goals(g).every((x) => x.done);
export function advanceChapter(g: Game): boolean {
  if (!canAdvance(g)) return false;
  g.since = [...(g.since ?? []), g.day];
  if (g.since.length === 1) {
    // the mason has built the room the chapter is named for, and the first note goes up on its wall, framed
    if (!g.things.includes('pakka')) g.things.push('pakka');
    keepsake(g, 'note');
  }
  return true;
}

/** The part of the place in Lahore that is to be paid next, once the dhaba is famous. */
export const nextPart = (g: Game) => {
  const part = chapterOf(g) === 3 && !g.city ? PARTS_OF_LAHORE[g.paid ?? 0] : undefined;
  // a landlord who has heard of your chai asks less key money for each of its stars
  return part?.id === 'pagri' ? { ...part, cost: Math.round((part.cost * (1 - KNOWN * starsOf(g.made, 'chai'))) / 100) * 100 } : part;
};
export function payPart(g: Game): boolean {
  const part = nextPart(g);
  if (g.phase !== 'before' || !part || g.cash < part.cost || g.stars < part.stars - 1e-9) return false;
  g.cash -= part.cost;
  g.paid = (g.paid ?? 0) + 1;
  return true;
}
export const canMove = (g: Game): boolean => g.phase === 'before' && !g.city && (g.paid ?? 0) >= PARTS_OF_LAHORE.length;
/** Who can be left in charge: those who have been hired, or else the cousin. */
export const managers = (g: Game): Manager[] => {
  const hired = (['bashir', 'nasreen'] as const).filter((id) => g.things.includes(id));
  return hired.length ? [...hired] : ['cousin'];
};

/**
 * A new stall in Lahore. The recipe, the price and the money set aside come along. Stars, things, people and the
 * shelf start afresh, and the old stall runs on under whoever is left to mind it.
 */
export function move(g: Game, spot: Spot, manager: Manager, take: number): boolean {
  if (!canMove(g) || !managers(g).includes(manager) || !TAKE.includes(take as (typeof TAKE)[number])) return false;
  g.cash += owedByBazaar(g) + inPot(g);
  delete g.pot;
  delete g.kam;
  const along = Math.min(take, g.cash);
  const sends = Math.max(500, Math.round(((g.report?.took ?? 4000) * SENT) / 50) * 50);
  g.home = { manager, sends, cash: g.cash - along, stars: g.stars, things: g.things, decor: g.decor, since: g.since ?? [], served: g.served ?? 0, people: g.people, pet: !!g.feasts?.pet };
  Object.assign(g, { city: spot, arrived: g.day, cash: along, stars: NAME.start, things: [], decor: undefined, since: [], steps: [], served: 0, people: blankMemories(), heard: [], shelf: { ...FIRST_SHELF }, basket: noStock(), lent: 0, owed: 0, report: null, morning: null, away: null });
  delete g.fitted;
  delete g.ready;
  delete g.ice;
  delete g.larder;
  delete g.more;
  delete g.errands;
  delete g.feasts;
  // nobody asks at the new stall for a day off they wanted at the old one
  if (g.crew) delete g.crew.wish;
  // the bazaar at home settles up and is left behind
  delete g.bazaar;
  // nothing of the old pot or the gur came along
  g.settings.masala = [];
  delete g.settings.sweet;
  // and the dishes have their stars to earn again, from people who never tasted them
  delete g.made;
  delete g.settings.stars;
  return true;
}

/** The bazaar's trays, and a wedding's deg with them if one is to go. */
function traysToday(g: Game) {
  const deg = degTray(g);
  return deg ? [...traysFor(g), deg].sort((a, b) => a.at - b.at) : traysFor(g);
}

/** The morning as it stands at the door: its crowd drawn from the seed, the stall as it is. */
export function morningFor(g: Game, seed: number): Morning {
  const shape = dayShape(g.day, chapterOf(g), g.things.includes('meter'), eveningOf(g));
  const m = openMorning(seed, { ...shape, stars: g.stars, weather: weatherOf(g), shelf: g.shelf, step: stepPrices(pricesOf(g)), perks: todaysPerks(g), event: eventOf(g)?.id ?? null, festival: festivalOn(g.day)?.festival.id ?? null, ready: g.ready === g.day, town: g.city, weekday: g.day, served: g.served ?? 0, heir: remembered(g), ...(iceDay(g) && { ice: iceBlocks(g) }), larder: larderOf(g.things, g.larder), trays: traysToday(g) }, g.settings, g.heard, guestsFor(g.people, g.day, g.seed, g.since, g.city, g.arrived));
  if (babaStage(g) === 'here') m.baba = { odds: babaDish(g.day).odds[weatherOf(g)], share: babaShare(g) };
  const stood = g.city ? [] : Object.keys(g.works?.done ?? {}) as WorkId[];
  if (stood.length) m.townTalk = stood.flatMap((id) => TOWN_LINES[id]);
  return m;
}

export function open(g: Game): boolean {
  if (g.phase !== 'before' || cupsReady(g) < 1) return false;
  babaOpens(g);
  const goal = goalToday(g);
  g.morning = morningFor(g, Math.floor(makeRng(g.seed + g.day * 613 + g.saves)() * 1e9));
  g.morning.goal = goal;
  g.morning.opened = { shelf: { ...g.shelf }, larder: larderOf(g.things, g.larder), things: [...g.things], ...(g.ice !== undefined && { ice: g.ice }) };
  g.morning.visits = planVisits(g.seed, g.day, spanOf(g.morning), met(g), festiveOf(g), (d) => !!festiveOf(g, d));
  g.phase = 'open';
  g.away = null;
  return true;
}

/** A new cup or price during the morning counts from the next cup. */
export function change(g: Game, settings: Settings): void {
  // a new chai has to prove itself from here: what was sold before it says nothing of it
  const m = g.phase === 'open' ? g.morning : null;
  if (m) for (const id of DISH_IDS) if (JSON.stringify([levelsOf(id, settings), kinded(id) && kindOf(settings, id)]) !== JSON.stringify([levelsOf(id, m.settings), kinded(id) && kindOf(m.settings, id)])) (m.newDish ??= {})[id] = soldOf(m.tally, id);
  if (m && !sameChai(settings, m.settings)) m.newCup = { sold: m.tally.sold, grumbles: structuredClone(m.tally.grumbles) };
  g.settings = settings;
  if (m) m.settings = structuredClone(settings);
}

/** The one thing most worth doing differently tomorrow. */
export function advice(m: Morning, soured: number): string {
  const t = m.tally;
  const names = ['doodh (milk)', 'patti (tea)', m.settings.sweet ? 'gur (jaggery)' : 'cheeni (sugar)'];
  const out = m.soldOut ?? (t.missed >= 3 ? m.ranOut : undefined);
  const lostOf = (id: Extra): number => {
    if (id === 'packet') return SNACK.price;
    const side = SIDE_IDS.find((x) => SIDES[x].good === id);
    return side ? sidePrice(side, m.settings) : (id in SPICES ? SPICES[id as keyof typeof SPICES].cup : 0);
  };
  const missedJars = EXTRA_IDS.map((id) => ({ id, n: t.short?.[id] ?? 0 })).filter((x) => x.n >= 3)
    .map((x) => ({ ...x, loss: x.n * lostOf(x.id) })).sort((a, b) => b.loss - a.loss)[0];
  const goodsLoss = out ? t.missed * m.settings.price : 0;
  if (missedJars && missedJars.loss > goodsLoss) return `The ${EXTRAS[missedJars.id].name.toLowerCase()} ran out and ${missedJars.n} went without.`;
  if (out) {
    const hour = Math.floor(hourAt(m, out.time)), when = `${hour % 12 || 12}:00 ${hour >= 12 ? 'pm' : 'am'}`;
    const what = GOODS[out.good].name.toLowerCase();
    return `The ${what} ran out at ${when}. ${t.missed} went without.`;
  }
  let most = 0, part = 0, way = 0;
  t.grumbles.forEach((pair, p) => pair.forEach((n, w) => { if (n > most) { most = n; part = p; way = w; } }));
  if (t.poorCup >= 6 && t.poorCup >= most) return `${t.poorCup} went elsewhere${most >= 3 ? `. People wanted ${way === 0 ? 'more' : 'less'} ${names[part]}.` : ' for a better cup.'}`;
  if ((t.parched ?? 0) >= 6) return `${t.parched} walked on thirsty. ${t.drank ? 'Buy more ice' : 'Buy ice'} on hot days.`;
  if (most >= 3) return `People wanted ${way === 0 ? 'more' : 'less'} ${names[part]}.`;
  // some always walk on; it is worth a word only when they are many
  if (t.tooDear >= 14 && t.tooDear > t.sold / 2) return `${t.tooDear} found it too expensive. Try Rs ${Math.max(PRICE.min, m.settings.price - PRICE.step)}.`;
  if (t.gaveUp >= 8) return `${t.gaveUp} left the slow line.${m.settings.brew === 'quick' ? '' : ' Quick brewing is faster.'}`;
  // the spare that is bought for luck always turns; it is worth a word only when it is a good part of what was poured
  const poured = (m.opened?.shelf.milk ?? 0) - m.shelf.milk;
  if (soured * GOODS.milk.step >= 500 && soured > poured * 0.25) return `${amount('milk', soured)} of doodh (milk) turned overnight.${m.opened?.things.includes('fridge') ? ' The fridge was full.' : ''}`;
  if (!t.tooDear && t.sold > 15 && m.settings.price < PRICE.max) return 'Nobody minded the price. Ask a little more?';
  return t.sold ? 'A good day. Nobody complained.' : 'Nobody bought a cup.';
}

/** Cash in hand, counting what the open stall has taken so far. */
export const cashNow = (g: Game): number => (g.morning && g.phase === 'open' ? g.cash + g.morning.tally.took + g.morning.tally.tips + (g.morning.tally.other ?? 0) : g.cash);

/** What may be spent just now. While open the takings may be, but not the gas already burnt. */
export const spare = (g: Game): number => (g.phase === 'open' && g.morning ? cashNow(g) - (g.morning.tally.sold + sentCups(g.morning)) * g.morning.perks.gas : g.cash);
/** Cups that have gone to the bazaar this morning. */
const sentCups = (m: Morning): number => (m.sent ?? []).reduce((a, t) => a + t.n, 0);

const STAR_WORDS = ['first', 'second', 'third'] as const;

function close(g: Game): void {
  const m = g.morning!, t = m.tally;
  const gas = (t.sold + sentCups(m)) * m.perks.gas, rusks = takenFor(t, 'rusk'), bought = basketCost(g), lent = g.lent, spice = t.spice ?? 0;
  const snacks = (t.snacks ?? 0) * SNACK.price;
  const lassi = takenFor(t, 'lassi'), extra = m.festival ? (t.extras ?? 0) * (festivalById(m.festival).prep?.gain ?? 0) : 0;
  const flags = m.festival === 'azadi' ? flagsSold(g, t.sold, m.weather) * JHANDI.sell : 0;
  // the goal is judged, debts fall due and a night's trading pays for its light
  watchGoal(m);
  const met = goalMet(m), reward = met ? m.goal!.reward : 0, other = t.other ?? 0;
  const owing = (g.debts ?? []).filter((d) => d.day <= g.day), repaid = owing.reduce((a, d) => a + (d.pays ? d.rupees : 0), 0);
  g.debts = (g.debts ?? []).filter((d) => d.day > g.day);
  const power = m.until === DAY.night ? DAY.power * (1 + wireOf(g.things, g.wire).on) : 0;
  const deeds: Deed[] = (m.visits ?? []).flatMap((v) => (v.deed ? [v.deed] : v.said ? [{ text: v.said }] : []));
  deeds.push(...owing.map((d): Deed => (d.pays ? { text: 'The truck driver came back and paid', rupees: d.rupees } : { text: `The truck driver never paid his Rs ${d.rupees.toLocaleString('en-PK')}` })));
  const choices: string[] = [];
  const pakora = takenFor(t, 'pakora'), wage = (m.perks.pakora ? PAKORA.wage : 0) + (m.perks.wage ?? 0);
  const pink = takenFor(t, 'pink'), naan = takenFor(t, 'naan');
  // the newer dishes are written up together
  const sides = Object.fromEntries(Object.keys(t.sides ?? {}).map((id) => [id, takenFor(t, id as DishId)]));
  const plates = Object.values(sides).reduce((a, v) => a + v, 0);
  const baba = (t.baba ?? 0) * (m.baba?.share ?? 0);
  // the shopkeeper is paid first, out of what came in; the box never goes below nothing
  const due = g.owed + lent;
  const wire = m.perks.wire ?? 0;
  // some of what happens at closing is said of the stall, and counts on top of what the counter made of its name
  const was = g.stars;
  // the register is written up for the night, and an advance comes back a little
  const crew = bookCrew(g);
  choices.push(...crew.notes);
  // a night's work on whatever the town is building
  choices.push(...workNight(g));
  // what went to the bazaar is written down, and on payday it is paid
  const trays = bookTrays(g, m.sent ?? []);
  choices.push(...trays.notes);
  // a wedding pays at once
  const wed = bookShadi(g, m.sent ?? []), card = cardTomorrow(g);
  choices.push(...(wed?.notes ?? []), ...(card ? [card] : []));
  // what these did for the name, on top of what the counter made of it
  const spoken = g.stars - was + (wed?.stars ?? 0);
  const box = g.cash + t.took + t.tips + rusks + snacks + pakora + lassi + pink + naan + plates + baba + extra + flags + (g.home?.sends ?? 0) + reward + repaid + other + crew.advance + trays.paid + (wed?.paid ?? 0) - gas - spice - wage - power - wire;
  const paid = Math.min(due, Math.max(0, box));
  const ice = (g.ice ?? 0) * ICE.rupees + (m.iceSent ?? 0);
  const fitted = g.fitted ?? 0;
  const before = g.cash + bought - lent + ice + fitted;
  g.cash = Math.max(0, box - paid);
  g.owed = due - paid;
  g.lent = 0;
  delete g.fitted;
  g.basket = noStock();
  delete g.more;
  delete g.errands;
  // a fridge keeps only so much: of what will not go in, the usual share turns
  if (m.fetch) {
    for (const good of GOOD_IDS) m.shelf[good] += m.fetch.packs[good] * GOODS[good].pack;
    delete m.fetch;
  }
  const room = roomOf(g.things) - (m.lent ?? 0), kept = coldKept((m.shelf.milk * GOODS.milk.step) / 1000, m.larder);
  const sours = roomOf(g.things) && kept > room ? SOURS * (1 - Math.max(0, room) / kept) : m.perks.sours;
  if (m.larder) {
    for (const id of keeps(g.things)) if (EXTRAS[id].sours) m.larder[id] = Math.ceil((m.larder[id] ?? 0) * (1 - sours));
    g.larder = { ...m.larder };
  }
  g.shelf = { ...m.shelf };
  // the milkman's can, if it was a bad one, has turned on top of what always does
  const turned = Math.min(g.shelf.milk, m.turns ?? 0);
  g.shelf.milk -= turned;
  const spoiled = Math.floor(g.shelf.milk * sours), soured = spoiled + turned;
  g.shelf.milk -= spoiled;
  const guests = t.guests ?? [];
  g.report = { ...(plates && { sides }), ...(baba && { baba }), ...(other && { other }), ...(deeds.length && { deeds }), ...(choices.length && { choices }), ...(repaid && { repaid }), ...(m.goal && { goal: { text: goalText(m.goal), met } }), ...(reward && { reward }), ...(power && { power }), ...(wire && { wire }), ...(crew.advance && { advance: crew.advance }), ...(t.fams?.came && { fams: { ...t.fams } }), ...((trays.cups || trays.paid) && { trays: { cups: trays.cups, worth: trays.worth, paid: trays.paid } }), ...(wed && { wedding: { cups: wed.cups, of: wed.of, paid: wed.paid } }), guests, day: g.day, sold: t.sold, before, ...(fitted > 0 && { fitted }), bought, took: t.took, tips: t.tips, missed: t.missed, dear: t.tooDear, poor: t.poorCup, slow: t.gaveUp, rusks, ...(snacks && { snacks }), pakora, lassi, pink, naan, extra, flags, home: g.home?.sends, festival: m.festival ?? null, gas, spice, wage, lent: paid, after: g.cash, soured, starsBefore: g.stars, stars: m.stars, advice: advice(m, soured), ...((ice > 0 || m.thirsty !== undefined) && { ice, drank: t.drank ?? 0, parched: t.parched ?? 0 }) };
  delete g.ice;
  const page = bookCopy(g, m.weather, t.sold);
  if (page) g.report.copy = page;
  const { famous, found, dishes, spices } = note((g.book ??= { pages: {}, famous: [] }), m);
  if (found) g.report.found = true;
  if (dishes.length) g.report.dishes = dishes;
  for (const { id, suits } of spices) (g.report.choices ??= []).push(suits ? `${SPICES[id].name} went down well in this weather.` : `${SPICES[id].name} was wrong for this weather. People left some of it.`);
  if (famous) (g.report.choices ??= []).push(`People are asking for your ${famous} by name. It is in your notebook.`);
  const skill = practise(g.made ?? {}, t.made ?? {});
  g.made = skill.made;
  g.settings.stars = Object.fromEntries(Object.keys(skill.made).map((id) => [id, starsOf(skill.made, id)]));
  for (const { id, star } of skill.earned) (g.report.choices ??= []).push(`${id === 'chai' ? 'Your chai' : DISHES[id as DishId].name} earned its ${STAR_WORDS[star - 1]} star. People pay ${Math.round(LIFT[star] * 100)}% more for it now.`);
  g.stars = Math.min(5, Math.max(0, m.stars + (famous ? FAME : 0) + spoken + skill.name));
  g.report.stars = g.stars;
  const away = trays.cups + (wed?.cups ?? 0);
  g.served = (g.served ?? 0) + t.sold + away;
  // the last few days' earnings, to say how long saving for something will take
  g.takings = [...(g.takings ?? []), g.cash - (before - fitted)].slice(-3);
  g.heard = m.heard;
  settle(g.people, guests, g.day);
  const potted = putBy(g, g.cash - (before - fitted));
  if (potted) Object.assign(g.report, { potted, after: g.cash });
  if (writeDay((g.diary ??= { days: [] }), { d: g.day, cups: t.sold + away, made: g.cash + potted - (before - fitted), sky: m.weather, notes: [...deeds.map((d) => `${d.text}.`), ...(found ? ['Found the cup people want on a day like this.'] : []), ...(g.report.choices ?? [])] })) g.report.best = true;
  // the kameti comes last, so that its money is neither the day's takings nor anything to save from
  const kam = evening(g, g.cash);
  if (kam.paid || kam.got || kam.notes.length) {
    g.cash += kam.got - kam.paid;
    (g.report.choices ??= []).push(...kam.notes);
    g.diary.days.at(-1)!.notes.push(...kam.notes);
    Object.assign(g.report, { kameti: { paid: kam.paid, got: kam.got }, after: g.cash, stars: g.stars });
  }
  g.phase = 'done';
}

/** Answers the part of a story that is waiting: yes or no to a question, or read and put away. */
export function answer(g: Game, who: Who, reply: 'yes' | 'no' | 'ok'): boolean {
  const m = g.people[who];
  if (g.phase === 'open' || !m.pending) return false;
  const scene = PEOPLE[who].scenes[m.scene - 1];
  if (scene.ask) {
    if (reply === 'ok' || (reply === 'yes' && g.cash < scene.ask.cost)) return false;
    if (reply === 'yes') g.cash -= scene.ask.cost;
    else g.cash += scene.ask.gain ?? 0;
    m.answers[scene.id] = reply;
  } else if (reply !== 'ok') return false;
  // what was borrowed is paid back, as far as the box allows
  if (scene.ifNo?.owe && m.answers[scene.ifNo.of] !== 'yes') g.cash = Math.max(0, g.cash - scene.ifNo.owe);
  m.pending = false;
  return true;
}

/** The cup made for one of them from now on; null for the same as everyone's. */
export function setCup(g: Game, who: Who, cup: Recipe | null): void {
  g.people[who].cup = cup;
  const guest = g.morning && g.phase === 'open' ? g.morning.guests?.find((x) => x.who === who) : undefined;
  if (guest) guest.cup = cup && [...cup] as Recipe;
}

/** What may be fetched while the stall is open, once the shelf is nearly bare: the packs and what they cost. */
export function fetchOffer(g: Game): { packs: Stock; cost: number; cups: number; left: number } | null {
  const m = g.morning;
  if (g.phase !== 'open' || !m || m.fetch) return null;
  const left = cupsFrom(m.shelf, m.settings.recipe, m.settings.sweet), short = shortages(g)?.goods.length ? shortages(g)!.need : 0;
  // too late in the day for anyone else to come
  if ((!short && !m.soldOut) || m.time > spanOf(m) - 20) return null;
  const rest = Math.max(8, Math.ceil(Math.max(short, likelyCups(g) * (1 - m.time / spanOf(m))) / 5) * 5);
  const money = spare(g), prices = buyingPrices(g);
  for (let cups = rest; cups > left; cups--) {
    const packs = packsFor(m.shelf, m.settings.recipe, cups, m.settings.sweet), cost = costOfPacks(packs, prices);
    if (cost <= money) return cost ? { packs, cost, cups, left } : null;
  }
  return null;
}

/** Sends the runner to the market. The money is paid now and what he brings reaches the shelf when he gets back. */
export function fetchMore(g: Game): boolean {
  const offer = fetchOffer(g);
  if (!offer) return false;
  const m = g.morning!;
  for (const good of GOOD_IDS) g.basket[good] += offer.packs[good];
  m.fetch = { packs: { ...offer.packs }, due: m.time + MORNING.fetch };
  g.cash -= offer.cost;
  g.errands = (g.errands ?? 0) + offer.cost - costOfPacks(offer.packs, pricesOf(g));
  return true;
}

/** Closes up for the day before it is over. Wages are still owed for all of it. */
export function shutUp(g: Game): boolean {
  if (g.phase !== 'open' || !g.morning) return false;
  closeEarly(g.morning);
  close(g);
  return true;
}

/** Moves an open morning on, and closes the books when it ends. */
export function run(g: Game, seconds: number): Happening[] {
  if (g.phase !== 'open' || !g.morning) return [];
  const out = advance(g.morning, seconds);
  g.morning.low = !g.morning.done && !!shortages(g)?.goods.length;
  if (g.morning.done) close(g);
  return out;
}

export function nextDay(g: Game): boolean {
  if (g.phase !== 'done') return false;
  g.steps = stepsBy(stepsOf(g), g.served ?? 0, stallDay(g), g.day + 1);
  g.day++;
  g.morning = null;
  g.phase = 'before';
  newRamzan(g);
  wakeShops(g);
  // one new thing has the morning, and where it is a shop of the bazaar, that is when it sends word
  tell(g);
  if (g.told!.id === 'shop') newShop(g);
  // the goal is set when the day begins, and does not move with what is bought for the stall
  g.aim = { day: g.day, goal: goalWorked(g) };
  return true;
}

/**
 * Time the player was not here. It never moves the calendar, never costs anything, and takes nothing off the shelf.
 * An open stall is finished by the clock first.
 */
export function comeBack(g: Game, now: number): void {
  let gone = Math.max(0, (now - g.seen) / 1000);
  g.seen = now;
  if (g.phase === 'open' && g.morning) {
    const span = spanOf(g.morning), left = Math.max(0, span - g.morning.time);
    run(g, Math.min(gone, span * 2));
    gone -= left;
  }
  // nobody minds a stall that has never opened
  if (g.phase === 'before' && g.day === 1) return;
  const times = Math.min(AWAY.most, Math.floor(gone / (AWAY.hours * 3600)));
  if (times < 1) return;
  const { price } = g.settings;
  const cups = Math.round(AWAY.cups * keenness(g.settings, g.stars)) * times;
  const share = Math.max(0, Math.floor((cups * (price - cupCostOf(g))) / 2));
  g.cash += share;
  g.away = { times: (g.away?.times ?? 0) + times, cups: (g.away?.cups ?? 0) + cups, share: (g.away?.share ?? 0) + share };
}
