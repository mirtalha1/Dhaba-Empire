// The choices that walk up to the stall while it is open. Each changes money, the stall's name or how somebody feels, and says which.
import { GOODS, PRICE } from '../content/economy.ts';
import { PEOPLE, type Who } from '../content/characters.ts';
import { GOATS } from '../content/feasts.ts';
import type { Morning } from './morning.ts';
import { makeRng } from './rng.ts';
import { cupsFrom, useCup } from './stock.ts';
import { spanOf } from './day.ts';

export type VisitId = 'faqir' | 'milkman' | 'bus' | 'credit' | 'family' | 'friend' | 'inspector' | 'sipahi' | 'wallet' | 'vlogger' | 'qawwal' | 'rival' | Festive;
/** The ones who only come on their own day of the year. */
export type Festive = 'bikers' | 'dor' | 'salis' | 'gosht';
export interface Visit {
  id: VisitId;
  /** When in the day it comes up, and until when it waits for an answer. */
  at: number;
  until: number;
  /** Whose favour it is. */
  who?: Who;
  /** What was answered, and what came of it. */
  answer?: 'yes' | 'no';
  said?: string;
  /** The same for the evening, when nobody remembers who "he" was. */
  deed?: Deed;
}
/** One visitor in the evening's list: who it was and what you did, and what it did to the name and the box. */
export interface Deed { text: string; stars?: number; rupees?: number }
/** Money lent over a counter, to come back on a later day, or not. */
export interface Debt { day: number; rupees: number; pays: boolean }

const ORDER: readonly VisitId[] = ['faqir', 'milkman', 'bus', 'credit', 'family', 'friend', 'inspector', 'sipahi', 'wallet', 'vlogger', 'qawwal', 'rival'];
const FROM_DAY: Partial<Record<VisitId, number>> = { bus: 2, credit: 2, family: 3, friend: 3, sipahi: 4, wallet: 4, inspector: 6, vlogger: 7, qawwal: 8, rival: 9 };

/** The two that come today: they take turns, so that nothing comes back for a few days. A festival's own one comes first. */
export function planVisits(seed: number, day: number, span: number, met: readonly Who[], festive?: Festive | null, hadFestive: (day: number) => boolean = () => false): Visit[] {
  const out: Visit[] = [];
  const come = (id: VisitId): void => {
    const at = Math.round(span * (out.length ? 0.66 : 0.28));
    out.push({ id, at, until: Math.min(span, at + Math.max(45, Math.round(span / 5))), ...(id === 'friend' && { who: met[Math.floor(makeRng(seed + day * 57)() * met.length)] }) });
  };
  let p = 0;
  for (let d = 1; d < day; d++) {
    const take = hadFestive(d) ? 1 : 2;
    for (let n = 0; n < take; n++) {
      for (let k = 0; k < ORDER.length; k++) {
        const id = ORDER[p % ORDER.length];
        p++;
        if (d >= (FROM_DAY[id] ?? 1)) break;
      }
    }
  }
  if (festive) come(festive);
  let skipped = false;
  for (let k = 0; out.length < 2 && k < ORDER.length * 2; k++) {
    const id = ORDER[p % ORDER.length];
    if (day < (FROM_DAY[id] ?? 1) || out.some((v) => v.id === id)) { p++; continue; }
    const skip = !skipped && id === 'friend' && met.length === 0 && day >= 3;
    p++;
    if (skip) { skipped = true; continue; }
    come(id);
  }
  return out;
}

/** The one waiting for an answer just now. */
export const waiting = (m: Morning): Visit | null => m.visits?.find((v) => !v.answer && m.time >= v.at && m.time < Math.min(v.until, spanOf(m))) ?? null;

export interface Ctx {
  /** What may be spent just now. */
  money: number;
  seed: number;
  day: number;
  /** A full pack of milk today, in rupees. */
  milk: number;
  /** Cups the day is likely to sell, which sets how big a party or a sum is. */
  likely: number;
}
export interface Offer {
  ask: string;
  yes: string;
  no: string;
  /** Why yes cannot be had just now. */
  cant?: string;
}
/** What an answer does. */
export interface Outcome {
  /** Cups sold at the counter's price, all at once. */
  sell?: number;
  /** Cups poured for nothing. */
  give?: number;
  /** Money in or out of the box, apart from cups. */
  money?: number;
  /** Added to the stall's name when it shuts. */
  nudge?: number;
  /** Steps of milk put on the shelf, and whether they will turn before night. */
  milk?: number;
  turns?: boolean;
  debt?: Debt;
  /** One more cup between you and someone. */
  friend?: Who;
  /** Litres of the fridge lent for the night. */
  lend?: number;
  /** Word goes round, and tomorrow's road is busier. */
  buzz?: boolean;
  said: string;
}

const fives = (n: number) => Math.max(5, Math.round(n / 5) * 5);
const dice = (c: Ctx, salt: number) => makeRng(c.seed + c.day * 911 + salt)();
/** A party of about this share of the day's buyers. */
const party = (c: Ctx, share: number, least: number, most: number): number => Math.max(least, Math.min(most, fives(c.likely * share)));
/** A bus in a hurry, and what its conductor offers for a cup. */
const busCups = (c: Ctx): number => party(c, 0.3, 10, 50);
const busRate = (price: number): number => Math.max(1, Math.round(price * 0.8));
/** What a truck driver wants on his word. He says he will pay double tomorrow, and a little over half of them do. */
const driverCups = (c: Ctx): number => party(c, 0.12, 5, 20);
const DRIVER = { times: 2, pays: 0.55 } as const;
/** A fair amount of money for the stall today. */
const sum = (c: Ctx, price: number, share: number): number => Math.round((Math.max(400, c.likely * price * 0.4) * share) / 10) * 10;
/** Money out of the box, never more than is in it. */
const pay = (c: Ctx, rupees: number): number => -Math.min(rupees, c.money);

/** Two people at the mandi want a price settled. The right word is for the one nearer to what such a goat goes for. */
function quarrel(c: Ctx) {
  const goat = GOATS[Math.floor(dice(c, 11) * GOATS.length)], worth = goat.ask * 0.8, right = dice(c, 13) < 0.5 ? 0 : 1;
  const fifty = (n: number) => Math.round(n / 50) * 50;
  return { what: `this ${goat.id[0].toUpperCase()}${goat.id.slice(1)}`, ask: fifty(worth * (right ? 1.6 : 1.12)), bid: fifty(worth * (right ? 0.92 : 0.5)), right };
}
const carton = (price: number): number => Math.round((price * 12) / 50) * 50;

const stars = (n: number) => `Stars ${n > 0 ? '+' : '−'}${Math.abs(n).toFixed(2)} tonight.`;
const left = (m: Morning): number => cupsFrom(m.shelf, m.settings.recipe, m.settings.sweet);
const lacks = (m: Morning, cups: number): string | undefined => (left(m) < cups ? 'Not enough on the shelf for that.' : undefined);
const short = (c: Ctx, rupees: number): string | undefined => (c.money < rupees ? 'Not enough in the box.' : undefined);

/** The question and its two answers, as they stand. */
export function offer(v: Visit, m: Morning, c: Ctx): Offer {
  const price = m.settings.price;
  if (v.id === 'faqir') return { ask: 'A faqir stops and asks for a cup, in God’s name.', yes: 'Pour him one', no: 'Not today', cant: lacks(m, 1) };
  if (v.id === 'milkman') {
    const rupees = fives(c.milk * 0.6);
    return { ask: `The milkman has a can left over, ${Math.round((1 - rupees / c.milk) * 100)}% off at Rs ${rupees}. It may turn before night.`, yes: 'Take it', no: 'Leave it', cant: short(c, rupees) };
  }
  if (v.id === 'bus') return { ask: `A bus has pulled in. ${busCups(c)} want chai in ten minutes, but the conductor wants a rate.`, yes: `Rs ${busRate(price)} a cup`, no: `Full price, Rs ${price}`, cant: lacks(m, busCups(c)) };
  if (v.id === 'credit') return { ask: `A truck driver wants ${driverCups(c)} cups on udhaar for all the drivers. “Pakka, kal double dunga.” That is Rs ${driverCups(c) * price * DRIVER.times} tomorrow, if he comes.`, yes: 'Give him credit', no: 'Cash only', cant: lacks(m, driverCups(c)) };
  if (v.id === 'friend') return { ask: `${PEOPLE[v.who!].name} sends a message: no money till the month ends. Send a cup over?`, yes: 'Send it', no: 'Say sorry', cant: lacks(m, 1) };
  if (v.id === 'sipahi') return { ask: 'A policeman says your stall is standing on the road’s land.', yes: 'Chai and Rs 50', no: 'Argue', cant: short(c, 50) ?? lacks(m, 1) };
  if (v.id === 'family') return { ask: '“Gaari kharab ho gayi. Can the children wait here a while?” A family is stranded on the road.', yes: 'Free chai for all five', no: 'They can wait', cant: lacks(m, 5) };
  if (v.id === 'inspector') return { ask: 'A food inspector: “Kitchen check! Or, you know... chai pani ka kuch?”', yes: 'Show the kitchen', no: `Give him Rs ${sum(c, price, 0.1)}`, cant: undefined };
  if (v.id === 'wallet') return { ask: '“Ustaad, someone left a fat wallet at your stall,” says a rickshaw driver.', yes: 'Find the owner', no: 'Keep it safe here' };
  if (v.id === 'vlogger') { const n = party(c, 0.08, 4, 10); return { ask: `A food vlogger: “Feed me and my crew of ${n} for a video? 200k followers, bhai!”`, yes: 'Feed them all', no: 'Everyone pays', cant: lacks(m, n) }; }
  if (v.id === 'rival') { const n = party(c, 0.15, 5, 20); return { ask: 'The stall down the road has a new board: “Chai half price today!”', yes: `Send out ${n} free cups`, no: 'Ignore them', cant: lacks(m, n) }; }
  if (v.id === 'qawwal') return { ask: 'Travelling qawwals: “Let us sing here a while, and share the tips?”', yes: 'Let them sing', no: 'Not today' };
  if (v.id === 'bikers') { const n = party(c, 0.06, 6, 16); return { ask: `Boys on motorcycles with no silencers: “Azadi Mubarak, ustaad! ${n} of us. Zara wheelie dikhayein?”`, yes: 'Bikes off, chai on us', no: 'Let them ride', cant: lacks(m, n) }; }
  if (v.id === 'dor') return { ask: `A man with a carton of chemical kite string: “Shaam tak counter ke neeche rakh lo? Rs ${carton(price)} for you.”`, yes: 'Not under my roof', no: 'Take the money' };
  if (v.id === 'salis') { const q = quarrel(c); return { ask: `From the mandi: “Faisla aap karein! He wants Rs ${q.ask.toLocaleString('en-US')} for ${q.what}, I say Rs ${q.bid.toLocaleString('en-US')}.”`, yes: 'The trader is nearer', no: 'The buyer is nearer' }; }
  return { ask: 'Apa from next door: “Hamara fridge bhar gaya hai. Kal tak chaar kilo gosht rakh lein?”', yes: 'Make room for it', no: 'There is no room' };
}

export function outcome(v: Visit, yes: boolean, m: Morning, c: Ctx): Outcome {
  const price = m.settings.price;
  if (v.id === 'faqir') return yes ? { give: 1, nudge: 0.03, said: `Everyone at the stall saw you pour it. ${stars(0.03)}` } : { nudge: -0.02, said: `He moved on, and someone noticed. ${stars(-0.02)}` };
  if (v.id === 'milkman') {
    if (!yes) return { nudge: 0.03, said: `He cycled on with his can. Your regulars like that you did not. ${stars(0.03)}` };
    const rupees = fives(c.milk * 0.6);
    return { money: -rupees, milk: GOODS.milk.pack, turns: dice(c, 3) < 0.3, said: `Rs ${rupees} paid, and a full can of milk is on the shelf.` };
  }
  if (v.id === 'bus') {
    const n = busCups(c), rate = busRate(price);
    if (yes) return { sell: n, money: -n * (price - rate), said: `${n} cups in ten minutes, and Rs ${n * rate} for them. Shabaash!` };
    if (left(m) >= n && dice(c, 29) < Math.min(0.75, Math.max(0.1, 1.05 / (1 + Math.exp((price / PRICE.fair - 1.27) * 7.5)) - 0.3))) return { sell: n, said: `He grumbled and paid full price: Rs ${n * price} for ${n} cups.` };
    return { nudge: -0.03, said: `Too much for him. The bus went on to the next dhaba. ${stars(-0.03)}` };
  }
  if (v.id === 'credit') {
    if (!yes) return left(m) ? { sell: 1, said: 'He shrugged and paid for one cup.' } : { said: 'He shrugged and drove on.' };
    const n = driverCups(c);
    return { give: n, nudge: 0.03, debt: { day: c.day + 1, rupees: n * price * DRIVER.times, pays: dice(c, 5) < DRIVER.pays }, said: `He took ${n} cups on his word and drove off. We will see tomorrow. ${stars(0.03)}` };
  }
  if (v.id === 'friend') {
    const name = PEOPLE[v.who!].name;
    return yes ? { give: 1, friend: v.who, said: `${name} will not forget it. You two are one cup closer.` } : { nudge: -0.01, said: `${name} went without. ${stars(-0.01)}` };
  }
  if (v.id === 'sipahi') {
    if (yes) return { give: 1, money: -50, said: 'He finished his cup and saw nothing. Rs 50 gone.' };
    const won = dice(c, 7) < 0.5, fine = Math.min(150, Math.max(0, c.money));
    return won ? { nudge: 0.02, said: `You held your ground and the stall stayed. ${stars(0.02)}` } : { money: -fine, said: `He wrote you a fine of Rs ${fine}.` };
  }
  if (v.id === 'family') return yes ? { give: 5, nudge: 0.13, said: `They will tell the whole road about you. ${stars(0.13)}` } : { nudge: 0.02, said: `They waited and moved on. ${stars(0.02)}` };
  if (v.id === 'inspector') {
    if (!yes) return { money: pay(c, sum(c, price, 0.1)), nudge: -0.07, said: `He left smiling. Your customers saw all of it. ${stars(-0.07)}` };
    if (dice(c, 15) < 0.55) return { nudge: 0.12, said: `Spotless. He told everyone in town. ${stars(0.12)}` };
    const fine = pay(c, sum(c, price, 0.6));
    return { money: fine, said: `He found a dirty pateela and wrote a fine of Rs ${-fine}.` };
  }
  if (v.id === 'wallet') {
    if (!yes) return { nudge: 0.03, said: `The owner came back for it, very relieved. ${stars(0.03)}` };
    if (dice(c, 17) < 0.3) { const reward = sum(c, price, 0.2); return { money: reward, nudge: 0.1, said: `It took an hour, and the owner gave you Rs ${reward}. ${stars(0.1)}` }; }
    return { money: pay(c, sum(c, price, 0.2)), nudge: 0.1, said: `You found the owner, who cried with relief. The hour away cost you some trade. ${stars(0.1)}` };
  }
  if (v.id === 'vlogger') {
    if (!yes) return { sell: 1, said: 'One of them paid for a cup, and took one photo.' };
    const hit = dice(c, 19) < 0.65;
    return { give: party(c, 0.08, 4, 10), nudge: 0.02, buzz: hit, said: hit ? 'The video is out! Tomorrow will be busy.' : 'They drank it all. The video never came out.' };
  }
  if (v.id === 'rival') {
    if (yes) return dice(c, 21) < 0.7 ? { give: party(c, 0.15, 5, 20), nudge: 0.08, said: `One sip and they came back to you. ${stars(0.08)}` } : { give: party(c, 0.15, 5, 20), said: 'They drank the free chai and went off again.' };
    return dice(c, 21) < 0.5 ? { said: 'Their chai was half as good too.' } : { nudge: -0.04, said: `You lost a few regulars today. ${stars(-0.04)}` };
  }
  if (v.id === 'qawwal') {
    if (!yes) return { said: 'They sang one line anyway.' };
    if (dice(c, 23) < 0.5) { const tips = sum(c, price, 0.3); return { money: tips, nudge: 0.06, said: `The whole road stopped to listen. Your share is Rs ${tips}. ${stars(0.06)}` }; }
    return { money: pay(c, sum(c, price, 0.3)), nudge: 0.03, said: `They sang for an hour, and ate for two. ${stars(0.03)}` };
  }
  if (v.id === 'bikers') {
    if (yes) return { give: party(c, 0.06, 6, 16), nudge: 0.07, said: `They parked in a row and drank it like gentlemen. ${stars(0.07)}` };
    if (dice(c, 25) < 0.5) return { money: sum(c, price, 0.2), nudge: -0.01, said: `A crowd came out to watch, and stayed for chai. ${stars(-0.01)}` };
    return { money: pay(c, sum(c, price, 0.15)), nudge: -0.1, said: `One of them came down on the road, and the doctor’s bill was one you could not leave to him. ${stars(-0.1)}` };
  }
  if (v.id === 'dor') {
    if (yes) return { nudge: 0.05, said: `You sent him off. That string cuts throats, and everybody heard you say so. ${stars(0.05)}` };
    if (dice(c, 27) < 0.45) return { money: carton(price), said: 'He came back for it after dark. You did not sleep well.' };
    const fine = pay(c, price * 20);
    return { money: fine, nudge: -0.12, said: `The police found it. A fine of Rs ${-fine}, and the whole road knows. ${stars(-0.12)}` };
  }
  if (v.id === 'salis') {
    return quarrel(c).right === (yes ? 0 : 1) ? { nudge: 0.06, said: `A fair word. They shook hands on it, and both had chai. ${stars(0.06)}` } : { nudge: -0.02, said: `A man behind them said that was not worth half of it. ${stars(-0.02)}` };
  }
  return yes ? { lend: 4, nudge: 0.06, said: `Your fridge holds 4 litres less tonight. She has told the whole street how kind you are. ${stars(0.06)}` } : { said: 'She tried the bakery next. Everybody’s fridge is full today.' };
}

/** How the evening tells it. Each line names the visitor, since it is read hours after they left. */
export function deedOf(v: Visit, yes: boolean, o: Outcome, price: number): Deed {
  const name = v.who ? PEOPLE[v.who].name : '', good = (o.nudge ?? 0) > 0, up = (o.money ?? 0) > 0;
  const words: Record<VisitId, string> = {
    faqir: yes ? 'You gave a faqir a cup' : 'You sent a faqir away',
    milkman: yes ? 'You bought the milkman’s spare can' : 'You refused the milkman’s old milk',
    bus: yes ? `${o.sell} cups for a bus, at a lower rate` : o.sell ? `${o.sell} cups for a bus, at full price` : 'A bus wanted a lower rate and left',
    credit: yes ? `${o.give} cups on udhaar for a truck driver` : 'No udhaar for a truck driver',
    friend: yes ? `You sent ${name} a cup` : `${name} went without a cup`,
    sipahi: yes ? 'You gave the policeman chai and money' : good ? 'You argued with the policeman and won' : 'The policeman fined you',
    family: yes ? 'Free chai for a stranded family' : 'A stranded family waited here',
    inspector: !yes ? 'You paid off the food inspector' : good ? 'The food inspector found a clean kitchen' : 'The food inspector fined you',
    wallet: yes ? 'You found the owner of a lost wallet' : 'You kept a lost wallet safe',
    vlogger: !yes ? 'The vlogger paid for one cup' : o.buzz ? 'The vlogger’s video is out. Tomorrow will be busy' : 'The vlogger’s video never came out',
    rival: yes ? (good ? 'Your free cups won people back' : 'Your free cups won nobody back') : o.nudge ? 'The half-price stall took some regulars' : 'The half-price stall took nobody',
    qawwal: !yes ? 'You turned the qawwals away' : up ? 'The qawwals drew a crowd' : 'The qawwals ate more than they earned',
    bikers: yes ? 'Free chai for the bikers' : up ? 'The bikers drew a crowd' : 'A biker fell, and you paid the doctor',
    dor: yes ? 'You refused the chemical kite string' : up ? 'You hid the chemical kite string' : 'The police found the chemical kite string',
    salis: good ? 'You settled the goat’s price fairly' : 'You misjudged the goat’s price',
    gosht: yes ? 'You kept Apa’s gosht in your fridge' : 'You had no room for Apa’s gosht',
  };
  const rupees = (o.money ?? 0) + (o.sell ?? 0) * price;
  return { text: words[v.id], ...(o.nudge && { stars: o.nudge }), ...(rupees && { rupees }) };
}

/** Puts the outcome on the morning: the shelf, the takings and the name. Money and friendships that outlive the day are the caller's. */
export function apply(m: Morning, o: Outcome): void {
  const t = m.tally, price = m.settings.price;
  for (let i = 0; i < (o.sell ?? 0) + (o.give ?? 0); i++) useCup(m.shelf, m.settings.recipe, m.settings.sweet);
  if (o.sell) {
    // a cup sold in a rush is judged like the rest of the day's
    t.happiness += o.sell * (t.sold ? t.happiness / t.sold : 0);
    t.sold += o.sell;
    t.took += o.sell * price;
  }
  if (o.lend) m.lent = o.lend;
  if (o.money) t.other = (t.other ?? 0) + o.money;
  if (o.milk) {
    m.shelf.milk += o.milk;
    if (o.turns) m.turns = (m.turns ?? 0) + o.milk;
    m.soldOut = m.soldOut?.good === 'milk' ? null : m.soldOut;
  }
  if (o.nudge) m.nudge = (m.nudge ?? 0) + o.nudge;
}

