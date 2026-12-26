// The choices a festival puts in front of you: what may be chosen this morning, and what choosing does.
import { CHAND_RAAT, CHECKS, CLASS, COW, EIDI, FED_FULL, FED_MOST, FLAGS, GLAD_FOR, GOATS, JHANDI, LOOKS, MANDI, OFFER, PECHA_NAME, RIVALS, ROOF, SHARES, TABLES } from '../content/feasts.ts';
import { THINGS } from '../content/economy.ts';
import { festivalOn, YEAR_DAYS } from './calendar.ts';
import { makeRng } from './rng.ts';
import type { Weather } from './weather.ts';
import { keepsake, type Decor } from './decor.ts';

export interface Goat { k: number; /** what was paid, once he is yours */ paid?: number; looked: string[]; refused?: boolean; year: number }

/** What the festivals leave behind them, carried in the save. */
export interface Feasts {
  /** What has been chosen this morning, by card. */
  day: number;
  done: Record<string, string>;
  /** How many have eaten at the free table this Ramzan. */
  fed?: number;
  /** Helpers who got their Eidi are quicker until this morning. */
  glad?: { till: number; pace: number };
  /** The goat looked over or bought at this year's mandi. */
  goat?: Goat;
  /** A goat that was kept. */
  pet?: boolean;
  /** Paper flags bought to sell today. */
  flags?: number;
  /** Who has been beaten at kites. */
  beaten?: string[];
}

/** What this needs to know of the game, and may change. */
export interface Holder {
  day: number; seed: number; cash: number; stars: number; phase: string;
  things: readonly string[]; since?: readonly number[]; city?: string; feasts?: Feasts; decor?: Decor;
  people: { master: { met: number } };
  /** The morning under way, whose name is what will be carried on. */
  morning?: { stars: number } | null;
}

export interface Option { id: string; label: string; cost?: number; gain?: number; off?: boolean }
export interface Card { id: string; title: string; text: string; options: Option[]; /** said once something has been chosen */ chosen?: string }

const inYear = (day: number): number => ((day - 1) % YEAR_DAYS) + 1;
const yearOf = (day: number): number => Math.floor((day - 1) / YEAR_DAYS);
const chapter = (g: Holder): number => Math.min(2, g.since?.length ?? 0);
export const mandiOn = (day: number): boolean => (MANDI as readonly number[]).includes(inYear(day));

export const feastsOf = (g: Holder): Feasts => {
  const f = (g.feasts ??= { day: g.day, done: {} });
  if (f.day !== g.day) {
    f.day = g.day;
    f.done = {};
    delete f.flags;
  }
  return f;
};

/** The wages of whoever is hired, for Eidi. */
const wages = (g: Holder): number => (g.things.includes('nasreen') ? 200 : 0) + THINGS.reduce((a, t) => a + ('wage' in t && g.things.includes(t.id) ? t.wage : 0), 0);

/** What is wrong with each goat in the pen this year, if anything. The same every time it is asked. */
function flawOf(g: Holder, k: number): string | null {
  const random = makeRng((g.seed ^ Math.imul(yearOf(g.day) * 3 + k + 1, 0x9e3779b1)) >>> 0);
  random();
  return random() < 0.45 ? CHECKS[Math.floor(random() * CHECKS.length)].id : null;
}
const goatNow = (g: Holder): Goat | undefined => (feastsOf(g).goat?.year === yearOf(g.day) ? feastsOf(g).goat : undefined);
export const ownGoat = (g: Holder): boolean => !!goatNow(g)?.paid;

const rupees = (n: number): string => `Rs ${n.toLocaleString('en-PK')}`;

/** What there is to choose this morning. */
export function cards(g: Holder): Card[] {
  const f = feastsOf(g), on = festivalOn(g.day), out: Card[] = [];
  const card = (id: string, title: string, text: string, options: Option[], chosen?: string) =>
    out.push({ id, title, text, options: options.map((o) => ({ ...o, off: o.off || (o.cost ?? 0) > g.cash })), chosen: f.done[id] ? chosen : undefined });
  const fest = on?.festival.id;

  if (fest === 'ramzan') {
    if (on!.n === CHAND_RAAT.n) out.push({ id: 'chand', title: 'Chand raat', text: 'The last roza. If the moon is seen, tomorrow is Eid, and the whole town will be out tonight for bangles, mehndi and chai.', options: [] });
    const t = TABLES.find((x) => x.id === f.done.table);
    card('table', 'The free table', `Some at the roadside have nothing to break their fast with. Those you feed remember it at Eid.${f.fed ? ` So far: ${f.fed}.` : ''}`,
      TABLES.map((x) => ({ id: x.id, label: `${x.label} for ${x.fed}`, cost: x.cost })), t && `${t.label} is laid: ${t.fed} will eat.`);
  }
  if (fest === 'eid') {
    if (f.fed) out.push({ id: 'back', title: 'They remembered', text: `The ones who ate at your table are back, in new clothes and paying. There were ${f.fed}.`, options: [] });
    if (wages(g)) {
      const e = EIDI.find((x) => x.id === f.done.eidi);
      card('eidi', 'Eidi', 'Those who work with you are waiting, and trying not to show it. Happy workers pour faster all week.',
        EIDI.map((x) => ({ id: x.id, label: x.label, cost: wages(g) * x.days, off: !!f.glad && g.day < f.glad.till && !f.done.eidi })), e ? 'They count it, and count it again, and get to work.' : undefined);
    }
  }
  if (fest === 'azadi') {
    const flag = FLAGS.find((x) => x.id === f.done.flag);
    card('flag', 'Raise the flag', 'Every roof on the road has one going up this morning.', FLAGS.map((x) => ({ id: x.id, label: x.label, cost: x.cost })), flag && 'It is up, and it can be seen from the bend.');
    card('jhandi', 'Paper flags to sell', `They cost Rs ${JHANDI.buy} and go for Rs ${JHANDI.sell}. In the rain nobody wants one, and what is left over is wasted.`,
      JHANDI.lots.map((n) => ({ id: String(n), label: `${n} flags`, cost: n * JHANDI.buy })), f.flags ? `${f.flags} flags are on the stall.` : undefined);
    if (!g.city && g.people.master.met) card('class', 'Class five', 'Master Akram would like to bring class five before you open, if there is sharbat and laddu.', [{ id: 'yes', label: 'Let them come', cost: CLASS.cost[chapter(g)] }], 'Thirty children sang the anthem under your tree, mostly together.');
  }
  if (fest === 'basant' && g.things.includes('pakka')) {
    card('roof', 'Your roof', 'The best place for flying is up, and yours is flat.', [
      { id: 'kids', label: 'The children of the mohalla' },
      { id: 'party', label: 'A party from Lahore, paying', gain: ROOF.rent[chapter(g)] },
    ], f.done.roof === 'kids' ? 'Children all over your roof. Their parents will not forget it.' : 'Paid. Your helpers will be up and down the ladder all day, so pouring is slower.');
  }
  if (mandiOn(g.day)) {
    const goat = goatNow(g);
    if (goat?.paid) out.push({ id: 'goat', title: 'Your bakra', text: `${GOATS[goat.k].name} is tied by the tree, eating whatever is nearest.`, options: [] });
    else if (!goat || f.done.leave) {
      card('mandi', 'The bakra mandi', 'Bari Eid is near, and the open ground is full of animals, traders and people who only came to look.', GOATS.map((x, k) => ({ id: String(k), label: `${x.name}, asking ${rupees(x.ask)}` })));
    } else {
      const x = GOATS[goat.k], flaw = flawOf(g, goat.k);
      const seen = CHECKS.filter((c) => goat.looked.includes(c.id)).map((c) => (flaw === c.id ? c.bad : c.good));
      const offer = Math.round((x.ask * OFFER) / 100) * 100;
      out.push({ id: 'buy', title: x.name, text: `${seen.join(' ') || `You may look at ${LOOKS} things before the seller loses patience.`}${goat.refused ? ' “That price? Do not insult him.”' : ''}`, options: [
        ...(goat.looked.length < LOOKS ? CHECKS.filter((c) => !goat.looked.includes(c.id)).map((c) => ({ id: c.id, label: c.label })) : []),
        { id: 'pay', label: 'Pay what he asks', cost: x.ask, off: x.ask > g.cash },
        ...(goat.refused ? [] : [{ id: 'offer', label: 'Offer less', cost: offer, off: offer > g.cash }]),
        { id: 'leave', label: 'Walk away' },
      ] });
    }
  }
  if (fest === 'azha' && on!.n === 1) {
    const goat = goatNow(g);
    if (goat?.paid) {
      const young = flawOf(g, goat.k) === 'teeth';
      card('share', young ? 'He is too young' : 'Sharing on Eid', young ? 'With no big teeth he cannot be offered this year. He stays, and grows.' : 'After the prayers, every home has work to do. How will yours be shared?',
        young ? [{ id: 'keep', label: 'Keep him' }] : [...SHARES.map((s) => ({ id: s.id, label: s.label })), { id: 'keep', label: 'Keep him instead' }],
        f.done.share === 'keep' ? 'He stays by the tree, and has started on your sacking.' : 'The meat went round, and the plates came back with something on them.');
    } else card('cow', 'A share of a cow', 'Seven homes, one cow. The neighbours have one share left.', [{ id: 'yes', label: 'Take the share', cost: COW.cost }], 'Your share went round the mohalla with everyone else’s.');
  }
  return out;
}

const praise = (g: Holder, by: number): void => {
  g.stars = Math.min(5, g.stars + by);
  if (g.phase === 'open' && g.morning) g.morning.stars = Math.min(5, g.morning.stars + by);
};

/** Chooses one option of a card. Most choices are made once and stand for the day. */
export function choose(g: Holder, cardId: string, optionId: string): boolean {
  if (g.phase !== 'before') return false;
  const c = cards(g).find((x) => x.id === cardId), o = c?.options.find((x) => x.id === optionId), f = feastsOf(g);
  if (!c || !o || o.off || c.chosen !== undefined) return false;
  if (cardId === 'mandi') {
    f.goat = { k: Number(optionId), looked: [], year: yearOf(g.day) };
    delete f.done.leave;
    return true;
  }
  if (cardId === 'buy') {
    const goat = f.goat!, x = GOATS[goat.k];
    if (CHECKS.some((k) => k.id === optionId)) goat.looked.push(optionId);
    else if (optionId === 'leave') f.done.leave = 'yes';
    // a sound animal is not let go cheaply
    else if (optionId === 'offer' && !flawOf(g, goat.k) && makeRng((g.seed ^ Math.imul(g.day, 0x2545f491)) >>> 0)() < 0.5) goat.refused = true;
    else {
      goat.paid = optionId === 'offer' ? o.cost! : x.ask;
      g.cash -= goat.paid;
    }
    return true;
  }
  g.cash += (o.gain ?? 0) - (o.cost ?? 0);
  f.done[cardId] = optionId;
  if (cardId === 'table') {
    const t = TABLES.find((x) => x.id === optionId)!;
    f.fed = (f.fed ?? 0) + t.fed;
    praise(g, t.name);
  } else if (cardId === 'eidi') f.glad = { till: g.day + GLAD_FOR, pace: EIDI.find((x) => x.id === optionId)!.pace };
  else if (cardId === 'flag') { praise(g, FLAGS.find((x) => x.id === optionId)!.name); keepsake(g, 'parcham'); }
  else if (cardId === 'jhandi') f.flags = Number(optionId);
  else if (cardId === 'class') praise(g, CLASS.name);
  else if (cardId === 'roof' && optionId === 'kids') praise(g, ROOF.kids);
  else if (cardId === 'cow') praise(g, COW.name);
  else if (cardId === 'share') {
    keepsake(g, 'haar');
    if (optionId === 'keep') f.pet = true;
    else {
      const flaw = flawOf(g, f.goat!.k);
      praise(g, GOATS[f.goat!.k].name_ * (flaw ? 0.5 : 1) * SHARES.find((x) => x.id === optionId)!.share);
    }
    delete f.goat;
  }
  return true;
}

/** What the morning's choices, and those still being felt, do to the road and the hands. */
export function feastPerks(g: Holder): { people: number; tips: number; slow: number } {
  const f = feastsOf(g), on = festivalOn(g.day), out = { people: 1, tips: 0, slow: 1 };
  if (on?.festival.id === 'ramzan' && on.n === CHAND_RAAT.n) { out.people *= CHAND_RAAT.people; out.tips += CHAND_RAAT.tips; }
  if (on?.festival.id === 'eid') out.people *= 1 + FED_MOST * Math.min(1, (f.fed ?? 0) / FED_FULL);
  if (f.done.class) out.people *= 1.1;
  if (f.done.roof === 'party') out.slow *= ROOF.slower;
  out.tips += SHARES.find((x) => x.id === f.done.share)?.tips ?? 0;
  if (f.glad && g.day < f.glad.till) out.slow *= f.glad.pace;
  return out;
}

/** The paper flags, at the end of the day: how many went, and for how much. */
export function flagsSold(g: Holder, buyers: number, weather: Weather): number {
  const n = feastsOf(g).flags ?? 0;
  return Math.min(n, Math.round(buyers * JHANDI.wish[weather]));
}
/** The free table is counted afresh each Ramzan. */
export function newRamzan(g: Holder): void {
  const on = festivalOn(g.day);
  if (on?.festival.id === 'ramzan' && on.n === 1) feastsOf(g).fed = 0;
}

/** Who is on the next roof: the first not yet beaten, or the ustaad. */
export const rivalFor = (g: Holder) => RIVALS.find((r) => !(feastsOf(g).beaten ?? []).includes(r.id)) ?? RIVALS[RIVALS.length - 1];
export function beat(g: Holder, id: string): void {
  const f = feastsOf(g);
  if (f.beaten?.includes(id)) return;
  (f.beaten ??= []).push(id);
  keepsake(g, 'guddi');
  praise(g, PECHA_NAME);
}

/**
 * A kite fight. Holding draws the string in, letting go gives it line. While the string is in the good stretch it
 * is cutting theirs, and outside it, being cut.
 */
export function duel(rival: (typeof RIVALS)[number], seed: number) {
  const wide = rival.wide as number;
  const d = { wide, at: 0.4, speed: 0, middle: 0.5, mine: 0, his: 0, age: 0, over: 0, step(dt: number, hold: boolean) {
    if (d.over) return;
    d.age += dt;
    const a = d.age * rival.fast;
    d.middle = Math.max(wide / 2, Math.min(1 - wide / 2, 0.5 + 0.3 * Math.sin(a + seed) + 0.13 * Math.sin(a * 2.3 + seed * 2)));
    d.speed = (d.speed + (hold ? 1.6 : -1.6) * dt) * Math.exp(-1.7 * dt);
    d.at += d.speed * dt;
    if (d.at < 0) { d.at = 0; d.speed = 0; }
    if (d.at > 1) { d.at = 1; d.speed = 0; }
    if (Math.abs(d.at - d.middle) < wide / 2) d.mine += dt / rival.you; else d.his += dt / rival.him;
    d.over = d.mine >= 1 ? 1 : d.his >= 1 ? -1 : 0;
  } };
  return d;
}
