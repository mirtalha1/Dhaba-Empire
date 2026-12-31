// The cards and buttons under the picture. It only shows what it is given and reports what was tapped.
import { atStall } from '../views/daylight.ts';
import { FREEZER_ICE } from '../content/economy.ts';
import { coldKept, roomOf, wireOf, type Wired } from '../rules/power.ts';
import type { Earned } from '../rules/earned.ts';
import type { Deed } from '../rules/visits.ts';
import { babaStage, sacksAsked } from '../rules/baba.ts';
import { babaWords } from './baba.ts';
import { pageKey, sameAsPage, spiceSuits, type Entry as Page } from '../rules/notebook.ts';
import { DISHES, KINDS } from '../content/dishes.ts';
import { dishLeans, isBought, kinded, kindOf, kindSuits, levelsOf, partsOf, type DishId } from '../rules/dishes.ts';
import { LIFT, starsOf, toNext } from '../rules/dishstars.ts';
import { anyWant, askRange, fairSide, serves, sidePrice } from '../rules/sides.ts';
import { goalSoFar, goalText } from '../rules/goals.ts';
import { drawOf, lifeOf, pieceById } from '../rules/decor.ts';
import { LIFE_FULL } from '../content/decor.ts';
import { PEOPLE, WHO, type Who } from '../content/characters.ts';
import { BREWS, EXTRAS, GOODS, ICE, ON_TOP, PRICE, SOURS, SPICES, UDHAAR_CUPS } from '../content/economy.ts';
import { SPICE_IDS, blendOf, perksOf, type BrewId, type Thing } from '../rules/things.ts';
import { CREW_NAMES, STORIES, type Crew as CrewId } from '../content/crew.ts';
import { SHOPS, SHOP_IDS, type ShopId } from '../content/bazaar.ts';
import { owedByBazaar, served, traysMost, verdict } from '../rules/bazaar.ts';
import { AGAIN, INTRO as KAMETI, WHO as KAMETI_WHO } from '../content/kameti.ts';
import { kametiOpen, needy, sizes, slips, TURNS } from '../rules/kameti.ts';
import { canBreak, inPot, SHARES } from '../rules/gullak.ts';
import { lineOf, weeks } from '../rules/daybook.ts';
import { INTRO as TOWN, PLATES, WORKS, workById, type PlateId } from '../content/town.ts';
import { canBuild, grown, townOpen } from '../rules/town.ts';
import { FEAST_FOOD, type FeastFoodId } from '../content/feastfood.ts';
import { feastLevels, hasRecipe } from '../rules/feastfood.ts';
import { ASKS, ASK_NAMES, DAYS, MORE_SAY, SAY as WEDDING_SAY } from '../content/shadi.ts';
import { asked as degAsked, boysFee, canCarry, degToday } from '../rules/shadi.ts';
import { handOf, hiredCrew, isOff, partOf } from '../rules/crew.ts';
import { kametiMet, lastChance, newsOf } from '../rules/today.ts';
import { dayWords, khata, type Entry } from '../rules/khata.ts';
import { cardOf, feeling, marketPage, milkFactor, remembered } from '../rules/people.ts';
import { comingFestival, festivalById, festivalOn, seasonStarts } from '../rules/calendar.ts';
import { CHAPTERS } from '../content/chapters.ts';
import { eventById, eventHelp, leansToday, type EventId } from '../rules/events.ts';
import { cards as feastCards } from '../rules/feasts.ts';
import { CHOICE, INTRO, LETTER, PAGES } from '../content/dada.ts';
import { canWrite, letterWaits, loose, nearText, parcelWaits, WEATHERS, canMake } from '../rules/dada.ts';
import { COPY } from '../views/paint/copy.js';
import { DEAR_LINES, POOR_CUP_LINES, SOLD_OUT_LINES, WAIT_LINES } from '../content/lines.ts';
import { coinIcon, markIcon, skyIcon, type Mark } from './icons.ts';

import type { Spice } from '../rules/things.ts';
import { bigNext, bigOf, byShopOrder, chainOf, GROUPS, nextArrival, nextBuy, nextNew, saving, savingShare, wares, type Group, type Saving, type Ware } from '../rules/shop.ts';
import type { ThingId } from '../rules/things.ts';
import { canKettle, canVisit, greetings, homeThings, nextVisit, raises, visitingToday } from '../rules/home.ts';
import { MANAGER_SAYS, VISIT } from '../content/home.ts';
import { SPOTS, TAKE, TOWNS, type Spot } from '../content/cities.ts';
import { daysToPayday, weekday, WEEK, dayOfWeek } from '../rules/week.ts';
import { asked, stillWanted, goalToday, leavesTooLittle, shutButcher } from '../rules/game.ts';
import { canAdvance, canMove, chapterOf, eveningOf, eventOf, goals, managers, newToday, nextPart, priceOfThing, type Manager } from '../rules/game.ts';
import { basketCost, buyingPrices, extraPrice, jarsLeft, larderNow, moreToBuy, shelfNow, spare, iceDay, iceOffer, icePrice, cashNow, fetchOffer, cupCostOf, cupsReady, likelyCups, needsUdhaar, pageToday, provenToday, shortages, pricesOf, stockQuote, weatherOf, dayForecast, whyComing, whyServe, type Why, type Game, type Report } from '../rules/game.ts';
import { GOOD_IDS, amount, cupGoods, cupsFrom, type Good, type Sweet } from '../rules/stock.ts';
import { keeps, servings, type Extra } from '../rules/larder.ts';
import type { Morning } from '../rules/morning.ts';
import { hourAt, spanOf } from '../rules/day.ts';
import { weatherFor, type Weather } from '../rules/weather.ts';

export interface View {
  g: Game;
  /** Which of the four tabs is up. */
  tab: Tab;
  /** Which of the three plan tabs is open. */
  plan?: PlanTab;
  /** The group the shop is open at, and what is being looked at on the stall. */
  shop: Group;
  /** The part of the market that is up. */
  aisle: Aisle;
  /** Which part of the stock is up: the pantry unless the market was asked for. */
  stock?: StockTab;
  trying: string | null;
  /** Dada's copy is open. */
  reading: boolean;
  changing: boolean;
  /** Being asked whether to close up early. */
  closing: boolean;
  erasing: boolean;
  /** Which of the Plan's two numbers is opened up. */
  why?: 'coming' | 'serve' | null;
  /** Whose page is open. */
  person: Who | null;
  /** The udhaar khata page is open. */
  khata?: boolean;
  /** What came of the answer just given. */
  /** The unread story opened to be read, if one is. */
  story?: Who | null;
  /** How many pages back the daybook is open. */
  leaf?: number;
  /** The size of kameti place being looked at, before a slip is drawn. */
  slip?: number | null;
  said: { who: Who | `crew.${CrewId}`; text: string } | null;
  /** Still asking whether there is a saved stall to carry on with. */
  looking: boolean;
  /** The choices for the move to Lahore, while they are being made. */
  moving: Moving | null;
  /** Looking in on the stall left behind. */
  visiting: boolean;
  /** The day is being run at three times the pace. */
  hurry: boolean;
  /** What earned today's money, once asked for: still being worked out, or the answer. */
  earned: 'counting' | Earned[] | null;
}

/** Each thing's part in the day just over, asked for with a tap. */
function earnedCard(v: View): string {
  if (!v.g.morning?.opened) return '';
  if (!v.g.things.length && !v.g.decor?.own.length) return '';
  if (!v.earned) return '<button class="quiet" data-do="earned">What earned it?</button>';
  if (v.earned === 'counting') return '<p class="soft">Playing the day again without each thing…</p>';
  if (!v.earned.length) return '<p class="soft">Nothing you own made much difference today.</p>';
  return `<h3>What earned it</h3><p class="soft">About how much less you would have made today without each one.</p><div class="result">${v.earned.map((e) => `<div class="row"><span>${e.name}${e.rupees < 0 ? `<br><small>${e.id === 'recipe' ? 'A plain cup would have done better today' : 'Cost more than it brought in today'}</small>` : ''}</span><span class="num">${e.rupees < 0 ? '−' : ''}${rupees(Math.abs(e.rupees))}</span></div>`).join('')}</div>`;
}
export type Tab = 'today' | 'stock' | 'grow' | 'goal';
export type StockTab = 'pantry' | 'market';
export type PlanTab = 'recipe' | 'menu' | 'price';
export interface Moving { spot: Spot; manager: Manager; take: number }

export const TODAY: Record<Weather, readonly [string]> = { heat: ['Hot'], dust: ['Dust storm'], clear: ['Clear'], fog: ['Fog'], rain: ['Rain'] };

const rupees = (n: number): string => `Rs ${n.toLocaleString('en-PK')}`;
const cups = (n: number): string => `${n} ${n === 1 ? 'cup' : 'cups'}`;
/** What is still to pay for a thing, counting the takings while the stall is open. */
const moreNeeded = (g: Game, price: number): string => {
  const short = price - cashNow(g);
  return short > 0 ? `${rupees(short)} more needed` : '';
};

/** How much of one thing goes in the cup: five bars, filled up to the amount. Tap a bar to set it, as in the first game. */
function bars(i: number, label: string, level: number, as = 'cup', word = ''): string {
  const five = [1, 2, 3, 4, 5].map((v) => `<button data-${as}="${i}.${v}" class="${v <= level ? 'on' : ''}" aria-label="${label} ${v} of 5" aria-pressed="${v === level}"></button>`).join('');
  return `<div class="rec"><span>${label}${word ? `<small>${word}</small>` : ''}</span><div class="pips" role="group" aria-label="${label}">${five}</div></div>`;
}

/** Their face, painted into the canvas by the page once it is up. */
const face = (who: Who | `crew.${CrewId}`): string => `<canvas data-face="${who}" aria-hidden="true"></canvas>`;

/** Word of Baba Karam Din, his arrival, and the sacks of a new season. */
const babaCard = (g: Game): string => {
  const stage = g.phase === 'before' ? babaStage(g) : null;
  const show = stage === 'rumour' || (stage === 'waiting' && !g.baba!.later) || sacksAsked(g);
  return show ? `<div class="note story">${babaWords(g)}</div>` : '';
};

/** What came of an answer, and the parts of a story still waiting: to be read, or answered. */
function cards(v: View): string { return heard(v) + story(v).map((x) => x.html).join(''); }

/** One thing that can wait: whose it is, for the row that gathers them, and the card itself. */
interface Waiting { name: string; html: string }

/** What is shown at once: the answer just given. */
function heard(v: View): string {
  return v.said ? `<div class="note story">${face(v.said.who)}<p>${v.said.text}</p><button class="quiet" data-do="heard">Go on</button></div>` : '';
}

/** The part of a story that has this morning, to be read or answered. The others wait for theirs. */
function story(v: View): Waiting[] {
  const g = v.g, id = newsOf(g), crew = partOf(g);
  const one = id === 'baba' ? { name: babaStage(g) === 'rumour' ? 'Word from the bus stop' : 'Baba Karam Din', html: babaCard(g) }
    : id === 'crew' ? { name: crew ? CREW_NAMES[crew.id] : '', html: crewCard(g) }
      : WHO.includes(id as Who) ? { name: PEOPLE[id as Who].name, html: storyOf(v, id as Who) } : null;
  return one?.html ? [one] : [];
}
function storyOf(v: View, who: Who): string {
    const g = v.g, card = cardOf(who, g.people[who]);
    if (!card) return '';
    // a story with no question is kept as a compact row until it is opened; only a real question waits as a card
    if (!card.ask) {
      if (v.story !== who) {
        const label = card.title === PEOPLE[who].name ? PEOPLE[who].name : `${PEOPLE[who].name}: ${card.title}`;
        return `<div class="shelf story-row"><span><b>Story</b><small>${label}</small></span><button class="pack" data-do="story.${who}" aria-label="Read ${PEOPLE[who].name}’s story">Go on</button></div>`;
      }
      return `<div class="note story">${face(who)}<h3>${card.title}</h3><p>${card.text}</p>${card.quote ? `<p class="quote">${card.quote}</p>` : ''}<button class="quiet" data-do="ans.${who}.ok">Go on</button></div>`;
    }
    const buttons = `<div class="answers"><button class="quiet" data-do="ans.${who}.yes"${g.cash >= card.ask.cost ? '' : ' disabled'}>${card.ask.yes}${card.ask.cost ? ` · ${rupees(card.ask.cost)}` : ''}</button><button class="quiet" data-do="ans.${who}.no">${card.ask.no}</button></div>${g.cash >= card.ask.cost ? '' : '<p class="soft">Not enough in the box yet. This can wait.</p>'}`;
    return `<div class="note story">${face(who)}<h3>${card.title}</h3><p>${card.text}</p>${card.quote ? `<p class="quote">${card.quote}</p>` : ''}${buttons}</div>`;
}

/** The part of a helper's own story that is waiting. */
function crewCard(g: Game): string {
  const part = partOf(g);
  if (!part) return '';
  const { id, ask } = part, short = !!ask && g.cash < ask.cost;
  const buttons = ask
    ? `<div class="answers"><button class="quiet" data-do="crew.${id}.yes"${short ? ' disabled' : ''}>${ask.yes}${ask.cost ? ` · ${rupees(ask.cost)}` : ''}</button><button class="quiet" data-do="crew.${id}.no">${ask.no}</button></div>${short ? '<p class="soft">Not enough in the box yet. This can wait.</p>' : ''}`
    : `<button class="quiet" data-do="crew.${id}.ok">Go on</button>`;
  return `<div class="note story">${face(`crew.${id}`)}<h3>${CREW_NAMES[id]}</h3><p>${part.text}</p>${part.quote ? `<p class="quote">${part.quote}</p>` : ''}${buttons}</div>`;
}

/** How the hall upstairs did today. */
function familyWords({ came, up, line = 0 }: { came: number; up: number; line?: number }): string {
  const many = came === 1 ? '1 family stopped by' : `${came} families stopped by`;
  if (up === came) return `${many}, and ${came === 1 ? 'went' : 'all of them went'} up to the hall.`;
  const rest = came - up - line;
  return `${many}, and ${up || 'none'} went up to the hall.${line ? ` ${line} saw the line and went on.` : ''}${rest > 0 ? ` ${rest} did not stay at that price or for that cup.` : ''}`;
}

/** Who works here: the days they have, how they are today, and a day off that is asked for. */
function register(g: Game): string {
  const has = hiredCrew(g);
  if (!has.length) return '';
  // whoever is simply at work is a name in one line; a face is for the one there is something to say of
  const news = has.filter((id) => { const h = handOf(g, id); return h.gone || isOff(g, id) || h.glad || h.sulk; }), usual = has.filter((id) => !news.includes(id));
  const rows = news.map((id) => {
    const h = handOf(g, id), s = STORIES[id];
    const now = h.gone ? `${s.away}. Back in ${h.gone} ${h.gone === 1 ? 'day' : 'days'}. ${s.by.who} ${s.by.does}.`
      : isOff(g, id) ? `Off today. ${s.by.who} ${s.by.does}.`
        : h.glad ? 'Happy, and working faster.' : 'Upset about a day off, and slower.';
    return `<div class="hand">${face(`crew.${id}`)}<div><b>${CREW_NAMES[id]}</b><small>${now}</small></div></div>`;
  }).join('');
  return `${usual.length ? `<p class="soft">At work: ${usual.map((id) => CREW_NAMES[id]).join(', ')}.</p>` : ''}${rows ? `<div class="hands">${rows}</div>` : ''}`;
}

/** A day off somebody has asked for. */
function dayOff(g: Game): string {
  const wish = g.crew?.wish;
  if (!wish || g.phase !== 'before') return '';
  const w = STORIES[wish.id].wish[wish.kind];
    return `<div class="note story">${face(`crew.${wish.id}`)}<h3>${CREW_NAMES[wish.id]} would like a day off</h3><p>${w.ask}</p><p class="quote">${w.quote}</p>
      <button class="quiet" data-do="leave" aria-pressed="${!!wish.today}">${wish.today ? 'Off today · change your mind' : 'Give the day off today'}</button>
      <p class="soft">${wish.today ? `${STORIES[wish.id].by.who} stands in, and the wage is paid all the same.` : `Any day up to day ${wish.till}. Given, they work better for a week. Missed, they are slower for three days.`}</p></div>`;
}

/** The shop that has sent word this morning, until it is answered. */
const newWord = (g: Game, id: ShopId): boolean => newsOf(g) === 'shop' && g.phase === 'before' && g.bazaar?.[id]?.came === g.day && !!g.bazaar[id]!.fresh;
function shopWord(g: Game): string {
  const id = SHOP_IDS.find((x) => newWord(g, x));
  if (!id || !traysMost(g)) return '';
  const full = served(g).length >= traysMost(g);
  return `<div class="note story"><h3>${SHOPS[id].name} would like chai</h3><p>${SHOPS[id].ask}</p><p class="soft">Guddu carries it over ${SHOPS[id].when}. They pay ${Math.round(SHOPS[id].pay * 100)}% of your price, on Jumerat.${full ? ' His hands are full: stop another shop first.' : ''}</p>
    <button class="quiet" data-do="tray.${id}.1"${full ? ' disabled' : ''}>Send ${SHOPS[id].cups} cups a day</button></div>`;
}
/** One shop: what it takes, what it said of the last tray, and the button to send or stop. */
function shopRow(g: Game, id: ShopId): string {
  const on = served(g), most = traysMost(g);
  const s = SHOPS[id], k = g.bazaar![id]!, said = verdict(id, k), n = s.cups + k.more, waiting = !k.on && k.back > g.day, full = !k.on && on.length >= most;
  const about = k.fresh && !k.on && !k.cups ? s.ask : `${n} cups ${s.when}, at ${Math.round(s.pay * 100)}% of your price.`;
  const last = said ? `<small>${said[0]}. <span class="quote">“${said[1]}”</span></small>` : '';
  return `<div class="shop"><div><b>${s.name}</b><small>${s.job}.</small><small>${about}</small>${last}${k.owed ? `<small>Owes ${rupees(k.owed)}.</small>` : ''}</div>
    <button class="pack" data-do="tray.${id}.${k.on ? 0 : 1}" aria-pressed="${k.on}"${waiting || full ? ' disabled' : ''}>${k.on ? 'Stop' : 'Send chai'}<small>${waiting ? 'later' : k.on ? 'every day' : full ? 'hands full' : `${n} cups`}</small></button></div>`;
}
/** The shops of the bazaar: who has a tray, what they said of the last, and what they owe. */
function bazaar(g: Game): string {
  // the one that has sent word this morning is asked about above
  const ids = SHOP_IDS.filter((id) => g.bazaar?.[id] && !newWord(g, id));
  if (!ids.length || !traysMost(g)) return '';
  const on = served(g), most = traysMost(g), owed = owedByBazaar(g), left = daysToPayday(g.day);
  const rows = ids.map((id) => shopRow(g, id)).join('');
  const half = on.length && isOff(g, 'guddu') ? ' Guddu is off today, so his cousin gets to only half of them.' : '';
  return `<h3>The bazaar</h3><p class="soft">Guddu carries to ${on.length} of ${most} shops. The tray is made on your stove, so the line waits for it. ${owed ? `<b>${rupees(owed)}</b> is written down, ${left ? `paid in ${left} ${left === 1 ? 'day' : 'days'}` : 'paid tonight'}.` : 'They pay on Jumerat.'}${half}</p><div class="shops">${rows}</div>`;
}

/** A button for each one who has been met, leading to their page. */
function known(g: Game): string {
  const rows = WHO.filter((who) => g.people[who].met).map((who) => `<button class="person" data-do="page.${who}">${face(who)}<span><b>${PEOPLE[who].name}</b><small>${g.people[who].cup ? `${PEOPLE[who].woman ? 'Her' : 'His'} own cup` : 'Gets your usual cup'}</small></span></button>`).join('');
  return rows ? `<div class="people">${rows}</div>` : '';
}

/** Everything that is known of one person, and the cup that is made for them. */
function page(g: Game, who: Who): string {
  const p = PEOPLE[who], m = g.people[who], cup = m.cup ?? g.settings.recipe;
  const other = WHO.find((o) => o !== who && g.people[o].met);
  const his = p.woman ? 'her' : 'his';
  return `<div class="who">${face(who)}<div><h2>${p.name}</h2><p class="soft">${p.job}. ${p.routine}</p></div></div>
    ${m.last?.line ? `<p class="quote">Last time: “${m.last.line}”</p>` : ''}
    <p class="soft">${m.cup ? `The cup you make for ${p.woman ? 'her' : 'him'}:` : `${p.woman ? 'She' : 'He'} gets the same cup as everyone. Tap a block to make ${his} own:`}</p>
    <div class="steps">${cupGoods(g.settings.sweet).map((id, i) => bars(i, GOODS[id].name, cup[i], 'pcup', GOODS[id].words[cup[i] - 1])).join('')}</div>
    ${m.cup ? '<button class="quiet" data-do="same">Same as everyone’s</button>' : ''}
    <p><b>${feeling(m, p.woman)}</b></p>
    <ul class="memory">${remembered(m, p.woman).map((line) => `<li>${line}</li>`).join('')}${other ? `<li>${p.other}</li>` : ''}</ul>
    <button class="go" data-do="closepage">Done</button>`;
}

/** One line of the udhaar khata: who, how much, and the day or the way it comes. */
function khataLine(e: Entry): string {
  const when = e.days === undefined ? e.how ?? '' : dayWords(e.days);
  return `<div class="row khata"><span>${e.name}<br><small class="soft">${when}</small></span><span class="num">${rupees(e.rupees)}</span></div>`;
}

/** The udhaar khata as a page: what is owed to the stall, and what the stall owes. */
function khataPage(g: Game): string {
  const k = khata(g);
  return `<h2>Udhaar khata</h2>
    <h3>Owed to you</h3>
    ${k.due.length ? `<div class="result">${k.due.map(khataLine).join('')}</div>` : '<p class="soft">Nothing is owed to the stall.</p>'}
    <h3>You owe</h3>
    ${k.owed.length ? `<div class="result">${k.owed.map(khataLine).join('')}</div>` : '<p class="soft">The stall owes nothing.</p>'}
    <button class="go" data-do="closekhata">Done</button>`;
}

/** The way into the udhaar khata, when anything is owed either way. */
function khataRow(g: Game): string {
  const k = khata(g);
  if (k.theyOwe <= 0 && k.youOwe <= 0) return '';
  return `<div class="shelf"><span>Udhaar khata<small>Owed to you ${rupees(k.theyOwe)} · You owe ${rupees(k.youOwe)}</small></span><button class="pack" data-do="khata">See list</button></div>`;
}

/** What the save button says once it is pressed: how far along, or that only the unlock is awaited. */
const savedWords = (g: Game, price: number): string => (savingShare(g, price) < 100 ? `Saving ${savingShare(g, price)}%` : 'Money ready');

/** The button for what cannot be bought yet. With the money there already, only the wait is left, so there is nothing to save. */
function saveButton(g: Game, w: { id: string; name: string }, price: number): string {
  if (g.saving === w.id) return `<button class="pack on" data-save="" aria-pressed="true" aria-label="Saving for ${w.name}. Press to stop"><span data-live="save-pct">${savedWords(g, price)}</span><small>${rupees(price)}</small></button><button class="see" data-save="">Stop saving</button>`;
  if (savingShare(g, price) >= 100 && g.cash >= price) return `<button class="pack" disabled aria-label="${w.name}, Rs ${price}, not on sale yet">Not yet<small>${rupees(price)}</small></button>`;
  return `<button class="pack" data-save="${w.id}" aria-pressed="false" aria-label="Save up for ${w.name}, Rs ${price}">Save up<small>${rupees(price)}</small></button>`;
}

/** One of the plan's small pictures. The words beside it say the same, so it is not read out. */
const mark = (id: Mark): string => `<img class="mark" src="${typeof document === 'undefined' ? '' : markIcon(id)}" alt="">`;

function thingRow(g: Game, t: Thing, label = `New: ${t.name}`): string {
  const cost = priceOfThing(g, t.id);
  // what is beyond the box today can be saved for
  const button = g.cash >= cost ? `<button class="pack" data-thing="${t.id}" aria-label="Buy ${t.name} for Rs ${cost}">Buy<small>${rupees(cost)}</small></button>`
    : saveButton(g, t, cost);
  // what it does, in its first few words; who brings it and the rest are in the Shop
  return `<div class="shelf thing">${mark('box')}<span>${label}<small>${t.does.split('. ')[0].replace(/\.$/, '')}.</small></span>${button}</div>`;
}

/** How long saving will take, in words. */
function howLong(g: Game, sv: Saving): string {
  if (sv.short) return `${rupees(sv.short)} to go${sv.days === null ? '' : ` · about ${sv.days} ${sv.days === 1 ? 'day' : 'days'}`}`;
  if (sv.ware.state === 'later') return `${sv.ware.lock}.`;
  return sv.ware.of === 'thing' && leavesTooLittle(g, sv.ware.id as ThingId) ? 'You have enough, but keep some back for stock.' : 'You have enough now.';
}

/** The clay pot: how much of each day goes in, and what can be done with what is there. */
function gullak(g: Game): string {
  const sv = saving(g), has = inPot(g), part = g.pot?.part ?? 0;
  if (!sv && !has) return '';
  const shares = sv ? `<div class="groups shares" role="group" aria-label="Put by from each day">${SHARES.map((v) => `<button data-do="pot.part.${v * 100}" aria-pressed="${part === v}">${['Nothing', 'A quarter', 'Half', 'All'][SHARES.indexOf(v)]}</button>`).join('')}</div>` : '';
  const acts = `${canBreak(g) ? `<button class="quiet" data-do="pot.break">Break it and buy: ${sv!.ware.name}</button>` : ''}${has ? '<button class="quiet" data-do="pot.out">Take it back to the box</button>' : ''}`;
  return `<div class="note"><h3>Gullak · ${rupees(has)}</h3><p class="soft">${sv ? 'Put by from what each day makes, so it is not spent by mistake:' : 'There is money in the pot.'}</p>${shares}${acts}</div>`;
}

/** Rafiq Darzi's kameti: the invitation, the round as it goes, and somebody who would like your turn. */
function kameti(g: Game, size: number | null): string {
  const o = g.kam?.on;
  if (!o && !kametiOpen(g)) return '';
  if (!o) {
    const rupeesOf = sizes(g), intro = g.kam?.n ? AGAIN : KAMETI;
    const chips = rupeesOf.map((v, i) => `<button data-do="kam.size.${i}" aria-pressed="${size === i}">${rupees(v)}</button>`).join('');
    const papers = size === null ? '' : `<p class="soft">Each evening ${rupees(rupeesOf[size])}. On your evening you take ${rupees(rupeesOf[size] * TURNS)}. Now draw a slip:</p><div class="slips">${slips(g).map((_, i) => `<button data-do="kam.slip.${i}" aria-label="Slip ${i + 1}">?</button>`).join('')}</div>`;
    return `<div class="note story"><h3>Rafiq Darzi’s kameti</h3>${intro.text.map((p) => `<p>${p}</p>`).join('')}<p class="quote">${intro.quote}</p><p class="soft">${KAMETI.how}</p><div class="groups" role="group" aria-label="What to put in each evening">${chips}</div>${papers}</div>`;
  }
  const mine = o.order.indexOf('me') + 1, ask = needy(g);
  const turns = o.order.map((w, i) => `<li class="${i < o.day ? 'done' : i === o.day ? 'here' : ''}">${w === 'me' ? '<b>You</b>' : KAMETI_WHO[w].short}</li>`).join('');
  const asking = ask && g.phase === 'before' ? `<div class="note story"><h3>${KAMETI_WHO[ask].name} would like your turn</h3><p>${KAMETI_WHO[ask].need[0]}</p><p class="quote">${KAMETI_WHO[ask].need[1]}</p><div class="answers"><button class="quiet" data-do="kam.swap.yes">Take mine</button><button class="quiet" data-do="kam.swap.no">I need it too</button></div></div>` : '';
  return `${asking}<div class="note"><h3>Kameti · evening ${Math.min(TURNS, o.day + 1)} of ${TURNS}</h3><p class="soft">${rupees(o.size)} goes in each evening${o.owe ? `, and ${rupees(o.owe)} is owing` : ''}. ${o.got ? `You have had your turn: ${rupees(o.got)}.` : `Your turn is evening ${mine}: ${rupees(o.size * TURNS)}.`}</p><ol class="round">${turns}</ol></div>`;
}

/** What is being saved for, with a bar that fills, wherever the player looks for money. */
function savingRow(g: Game, to = 'shop'): string {
  const sv = saving(g);
  if (!sv) return '';
  const full = savingShare(g, sv.ware.price!);
  const { id, name, of, state, price } = sv.ware, can = state === 'buy' && g.phase === 'before' && price! <= g.cash;
  // once there is enough it is bought from here, and until then it can be given up
  const act = can ? `<button class="pack buy" ${of === 'thing' ? `data-thing="${id}"` : `data-look="buy.${id}"`} aria-label="Buy ${name} for Rs ${price}">Buy<small>${rupees(price!)}</small></button>` : '';
  return `<div class="saving-row"><button class="saving${sv.short ? '' : ' ready'}" data-do="${to}" style="--w:${full}%"><span><b>${sv.short ? 'Saving for' : 'Money ready for'}: ${name}</b><small>${howLong(g, sv)}</small></span><i></i></button><span class="act">${act}<button class="see" data-save="">${can ? 'Not now' : 'Stop saving'}</button></span></div>`;
}

/** The score of the stall's looks, the life its decorations bring, and what that is worth. */
function raunaq(g: Game): string {
  const n = lifeOf(g), more = Math.round((drawOf(g) - 1) * 1000) / 10;
  return `<div class="note"><h3>Raunaq (the look) · ${n < LIFE_FULL ? `${n} of ${LIFE_FULL}` : `${n}, full`}</h3><div class="bar"><i style="width:${Math.min(100, (n / LIFE_FULL) * 100)}%"></i></div><p class="soft">${n ? `The look of your stall brings ${more}% more people.` : 'The life your decorations bring. At its best, one in ten more people stop.'}</p></div>`;
}

/** One thing for sale: its picture, what it does, what it costs, and what can be done about it now. */
function wareRow(g: Game, w: Ware, tried: boolean): string {
  const price = w.price === undefined ? '' : rupees(w.price);
  const can = w.price !== undefined && w.price <= g.cash;
  const buy = w.of === 'thing' ? `data-thing="${w.id}"` : `data-look="buy.${w.id}"`;
  const morning = g.phase === 'before';
  const main = w.state === 'yours'
    ? w.of === 'thing' ? '<span class="tick">✓ Yours</span>' : `<button class="pack${w.up ? ' on' : ''}" data-look="${w.kind}.${w.up ? '' : w.id}" aria-pressed="${!!w.up}"${morning ? '' : ' disabled'}>${w.up ? 'Take down' : 'Put up'}</button>`
    : w.state === 'buy' && can ? `<button class="pack buy" ${buy} aria-label="Buy ${w.name} for Rs ${w.price}"${morning ? '' : ' disabled'}>Buy<small>${price}</small></button>`
    : w.price === undefined ? ''
    : saveButton(g, w, w.price!);
  const note = w.state === 'later' ? w.lock : w.state === 'buy' && !can ? moreNeeded(g, w.price!) : '';
  const status = w.state === 'yours' ? '<span class="tag">Yours</span>'
    : w.state === 'later' ? `<span class="tag lock">Locked · ${note ?? 'Not yet'}</span>`
    : w.state === 'buy' && !can ? (savingShare(g, w.price!) >= 100 ? '<span class="tag good">Money ready</span>' : `<span class="tag">${moreNeeded(g, w.price!) || 'Save up'}</span>`)
    : '';
  // nothing can be shown on a stall that has nowhere to put it
  const shows = morning && w.state !== 'yours' && !w.lock?.startsWith('Needs');
  return `<div class="ware ${w.state}${tried ? ' tried' : ''}"><canvas data-ware="${w.id}" aria-hidden="true"></canvas><span class="what"><b>${w.name}</b>${w.bringer ? `<small class="bringer">${w.bringer}</small>` : ''}<small>${w.does}</small>${w.group === 'decor' && pieceById(w.id) ? `<small>+${pieceById(w.id)!.life} raunaq (the look)</small>` : ''}${status ? `<span class="tags">${status}</span>` : ''}</span><span class="act">${main}${shows ? `<button class="see" data-try="${tried ? '' : w.id}" aria-pressed="${tried}">${tried ? 'Take it off' : 'See it'}</button>` : ''}</span></div>`;
}

/** A big purchase on sale: its picture, chapter, what it adds, how far saving has come, and what can be done about it. */
function bigRow(g: Game, w: Ware, tried: boolean): string {
  const big = bigOf(w.id)!;
  const price = rupees(w.price!), can = w.price! <= g.cash, morning = g.phase === 'before';
  const main = can
    ? `<button class="pack buy" data-thing="${w.id}" aria-label="Buy ${w.name} for Rs ${w.price}"${morning ? '' : ' disabled'}>Buy<small>${price}</small></button>`
    : saveButton(g, w, w.price!);
  const shows = morning && !w.lock?.startsWith('Needs'), share = savingShare(g, w.price!);
  return `<div class="ware big ${w.state}${tried ? ' tried' : ''}"><canvas data-ware="${w.id}" aria-hidden="true"></canvas><div class="what"><small class="big-of">The big one of chapter ${big.chapter}</small><b>${w.name}</b>${w.bringer ? `<small class="bringer">${w.bringer}</small>` : ''}<ul class="adds">${big.adds.map((x) => `<li>${x}</li>`).join('')}</ul><div class="bar" role="img" aria-label="You have ${share}%"><i style="width:${share}%"></i></div><small data-share>You have ${share}% of ${price}</small></div><span class="act">${main}${shows ? `<button class="see" data-try="${tried ? '' : w.id}" aria-pressed="${tried}">${tried ? 'Take it off' : 'See it'}</button>` : ''}</span></div>`;
}

/** A thing that comes in levels: its dots, what is owned, and what the next step does and costs. */
function levelRow(g: Game, chain: Ware[], tried: boolean): string {
  const owned = chain.filter((w) => w.state === 'yours'), next = chain.find((w) => w.state !== 'yours');
  const base = chain[0], state = next?.state ?? 'yours', morning = g.phase === 'before';
  const can = next?.price !== undefined && next.price <= g.cash;
  const price = next?.price === undefined ? '' : rupees(next.price);
  const dots = chain.map((_, i) => `<i class="${i < owned.length ? 'on' : ''}"></i>`).join('');
  const main = !next ? '<span class="tick">✓ Yours</span>'
    : state === 'buy' && can ? `<button class="pack buy" data-thing="${next.id}" aria-label="Buy ${next.name} for Rs ${next.price}"${morning ? '' : ' disabled'}>Buy<small>${price}</small></button>`
    : next.price === undefined ? ''
    : saveButton(g, next, next.price);
  const you = owned.length ? `<small>You have: ${owned[owned.length - 1].does}</small>` : '';
  // before the first hiring there is no next level yet, only what the helper does; the price is on the button
  const more = next ? `${next.bringer ? `<small class="bringer">${next.bringer}</small>` : ''}<small>${owned.length ? 'Next level: ' : ''}${next.does}</small>` : '';
  const who = base.id as CrewId, name = owned.length ? CREW_NAMES[who] ?? base.name : base.name;
  const shows = morning && !!next && !next.lock?.startsWith('Needs');
  const status = owned.length ? (isOff(g, who) ? '<span class="tag warn">Day off</span>' : '<span class="tag good">Working</span>')
    : state === 'later' ? `<span class="tag lock">Locked · ${next?.lock ?? 'Not yet'}</span>`
    : state === 'buy' && !can ? `<span class="tag">${moreNeeded(g, next!.price!) || 'Save up'}</span>`
    : '';
  return `<div class="ware ${state}${tried ? ' tried' : ''}"><canvas data-ware="${base.id}" aria-hidden="true"></canvas><span class="what"><b>${name} <span class="dots" role="img" aria-label="${owned.length} of ${chain.length} levels">${dots}</span></b>${status ? `<span class="tags">${status}</span>` : ''}${you}${more}</span><span class="act">${main}${shows ? `<button class="see" data-try="${tried ? '' : next!.id}" aria-pressed="${tried}">${tried ? 'Take it off' : 'See it'}</button>` : ''}</span></div>`;
}

/** Everything the stall can have, a group at a time. */
function shop(g: Game, group: Group, trying: string | null): string {
  const all = wares(g), here = all.filter((w) => w.group === group);
  const bigs = here.filter((w) => w.state === 'buy' && bigOf(w.id)), bigIds = new Set(bigs.map((w) => w.id));
  const seen = new Set<string>(), cards: Ware[][] = [];
  for (const w of here) {
    if (seen.has(w.id) || bigIds.has(w.id)) continue;
    const chain = chainOf(w.id).map((id) => here.find((x) => x.id === id)).filter((x): x is Ware => !!x);
    for (const x of chain.length > 1 ? chain : [w]) seen.add(x.id);
    cards.push(chain.length > 1 ? chain : [w]);
  }
  const lead = (chain: Ware[]): Ware => chain.find((w) => w.state !== 'yours') ?? chain[chain.length - 1];
  cards.sort((a, b) => byShopOrder(lead(a), lead(b)));
  const tabs = GROUPS.map((x) => {
    const can = all.some((w) => w.group === x.id && w.state === 'buy' && w.price! <= g.cash);
    return `<button data-group="${x.id}" aria-pressed="${x.id === group}"${can ? ' class="can"' : ''}>${x.name}</button>`;
  }).join('');
  const intro = group === 'decor' ? `${raunaq(g)}<p class="soft">One of each kind is up at a time, and what you buy stays yours.</p>` : '';
  // bought only in the morning; the rest of the day is for looking and choosing what to save for
  const when = g.phase === 'open' ? '<p class="soft">Buying waits until the stall is closed.</p>' : g.phase === 'done' ? '<p class="soft">Start the next day to buy.</p>' : '';
  // things here come with cups sold and with the chapters, so the line says how far off the next are
  const nextWhen = nextNew(g);
  return `<div class="groups" role="group" aria-label="Kinds of thing">${tabs}</div>
    ${nextWhen ? `<p class="soft">${nextWhen}</p>` : ''}
    ${savingRow(g, 'stall')}
    ${when}
    ${bigs.map((w) => bigRow(g, w, trying === w.id)).join('')}
    ${intro}
    ${cards.map((c) => c.length > 1 ? levelRow(g, c, trying === lead(c).id && lead(c).state !== 'yours') : wareRow(g, c[0], trying === c[0].id)).join('')}`;
}

/** A picture from the copy, painted into the canvas by the page once it is up. */
export const picture = (what: string): string => `<canvas class="copy" data-copy="${what}" width="${COPY.w}" height="${COPY.h}" aria-hidden="true"></canvas>`;

/** What the copy has for this morning: the parcel, a part of his letter, or the page that has come loose. */
function fromCopy(g: Game): string {
  if (parcelWaits(g)) return `<div class="note story">${picture('parcel')}<h3>A parcel from Kharian</h3><p>${INTRO.text}</p><p class="quote">${INTRO.quote}</p><p>${INTRO.how}</p><button class="quiet" data-do="parcel">Keep it under the counter</button></div>`;
  const i = letterWaits(g);
  if (i !== null) {
    const part = LETTER[i];
    const answers = i === CHOICE.at ? `<div class="answers"><button class="quiet" data-do="letter.tell">${CHOICE.tell}</button><button class="quiet" data-do="letter.keep">${CHOICE.keep}</button></div>` : `<button class="quiet" data-do="letter">${part.end ?? 'Go on'}</button>`;
    return `<div class="note story">${picture(`letter.${i}`)}<h3>On the back of the page</h3><p>${part.text}${g.city ? (part.bayana ?? '') + (part.board ?? '') : ''}</p><p class="quote">“${part.quote}”${part.by ? ` (${part.by})` : ''}</p>${part.brings ? `<p>${part.brings}</p>` : ''}${answers}</div>`;
  }
  const sky = loose(g, weatherOf(g));
  if (!sky) return '';
  const p = PAGES[sky], near = g.dada!.near[sky];
  return `<div class="note story">${picture(`page.${sky}`)}<h3>A page has come loose: ${p.name}</h3><p>${p.text}</p>${near ? `<p class="soft">${nearText(sky, near)}</p>` : ''}</div>`;
}

/** The way into the copy, once the parcel has been opened. */
const copyRow = (g: Game): string => (g.dada?.opened ? `<div class="shelf"><span>Dada’s copy<small>${g.dada.done.length} of ${WEATHERS.length} pages answered.</small></span><button class="pack" data-do="copy">Read</button></div>` : '');

function cupWords(c: { recipe: readonly number[]; masala?: readonly Spice[] | null; sweet?: Sweet | null; brew?: BrewId | null }): string {
  const pot = (c.masala ?? []).map((m) => SPICES[m].name).join(' and ') || 'Nothing';
  return `${pot} in the pot. Doodh (milk) ${c.recipe[0]}, Patti (tea) ${c.recipe[1]}, ${c.sweet ? 'Gur (jaggery)' : 'Cheeni (sugar)'} ${c.recipe[2]}.${c.brew ? ` ${BREWS[c.brew].name}.` : ''}`;
}

/** Every page that has come loose so far, the letter as far as it has been read, and at the end your own page. */
function copyBook(g: Game): string {
  const d = g.dada!, sky = weatherOf(g);
  const pages = WEATHERS.filter((w) => d.seen.includes(w) || d.done.includes(w) || w === sky).map((w) => {
    const p = PAGES[w], done = d.done.includes(w), near = d.near[w];
    return `<div class="note story">${picture(`page.${w}`)}<h3>${p.name} · ${p.day}</h3><p>${p.text}</p>${done ? `<p><b>${cupWords(p)}</b></p><p class="quote">“${p.say}”</p>${w === sky && canMake(g.things, p) ? '<button class="quiet" data-do="his">Make his chai today</button>' : ''}` : near ? `<p class="soft">${nearText(w, near)}</p>` : ''}</div>`;
  }).join('');
  const glued = WEATHERS.length - (pages.match(/class="note story"/g)?.length ?? 0);
  const letter = LETTER.slice(0, d.n).map((part, i) => `<p>${part.text}</p><p class="quote">“${part.quote}”</p>${i === CHOICE.at ? `<p class="soft">${d.told ? CHOICE.told : CHOICE.kept}</p>` : ''}`).join('');
  const mine = !canWrite(g) ? '' : `<div class="note story">${picture('last')}<h3>The last page</h3>${d.mine ? `<p>${d.mine.name}: ${cupWords(d.mine)}</p>${canMake(g.things, d.mine) ? '<button class="quiet" data-do="mine">Make it today</button>' : ''}` : '<p>Set the cup and the pot the way that is yours, then give it a name. When you serve it, more people stop.</p>'}
    <p class="soft">Now set: ${cupWords(g.settings)}</p><input id="pagename" maxlength="18" placeholder="Name your chai" aria-label="Name your chai"><button class="quiet" data-do="write">${d.mine ? 'Write it again as now set' : 'Write it on the page'}</button></div>`;
  return `<h2>Dada’s copy</h2>
    ${pages}
    ${glued > 0 ? `<p class="soft">${glued} ${glued === 1 ? 'page is' : 'pages are'} still stuck. Each comes loose on a day of its own weather.</p>` : ''}
    ${letter ? `<h3>His letter</h3>${letter}` : ''}
    ${mine}
    <button class="go" data-do="closecopy">Done</button>`;
}

/** Where the climb stands: the chapter and what it still asks. A ready step lives in the fixed action bar. */
function climb(g: Game): string {
  const n = chapterOf(g), c = CHAPTERS[n - 1], all = goals(g), part = nextPart(g), nextCh = CHAPTERS[n];
  const rows = all.map((x) => {
    // a goal that is met reads as met, not as "66 of 18" or "1,300 of 1,200"
    const shown = (x.done ? x.need : Math.floor(Math.min(x.have, x.need) * 10) / 10).toLocaleString('en-PK');
    const hint = !x.done && x.how ? `<small class="soft how">${x.how}</small>` : '';
    return `<li class="${x.done ? 'done' : ''}"><span>${x.name}</span><span class="num">${shown} of ${x.need.toLocaleString('en-PK')}${x.done ? ' <span class="tick" aria-label="Done">✓</span>' : ''}</span><i style="--w:${Math.min(100, Math.round((x.have / x.need) * 100))}%"></i>${hint}</li>`;
  }).join('');
  const short = g.phase === 'before' && part && (g.stars < part.stars - 1e-9
    ? `Needs ${part.stars} stars; you have ${(Math.floor(g.stars * 10) / 10).toFixed(1)}.`
    : g.cash < part.cost ? `Needs ${rupees(part.cost)}; ${rupees(part.cost - g.cash)} more in the box.` : '');
  // not only in the morning: the evening that meets the last goal says so too
  const gift = nextCh && 'gift' in nextCh ? `<p class="goal">${mark('box')}<span>${nextCh.gift}</span></p>` : '';
  const moment = c.next && all.every((x) => x.done) ? `<p class="goal"><b>Chapter ${n} is finished.</b> Next is Chapter ${n + 1} · ${nextCh.name}.</p>` : '';
  return `<div class="note climb${ripe(g) ? ' ripe' : ''}"><ul>${rows}</ul>${short ? `<p class="soft climb-missing">${short}</p>` : ''}${moment}${gift}</div>`;
}
/** Whether the next Lahore part has both the money and the name behind it. */
const canPayPart = (g: Game): boolean => {
  const part = nextPart(g);
  return !!part && g.cash >= part.cost && g.stars >= part.stars - 1e-9;
};
/** Whether there is a step to take, so that the card is brought to the top. */
const ripe = (g: Game): boolean => canAdvance(g) || canMove(g) || canPayPart(g);

/** The one chapter step that is ready, for the fixed bar above the tabs. */
function goalAction(g: Game): string {
  if (g.phase !== 'before') return '';
  const c = CHAPTERS[chapterOf(g) - 1];
  if (canMove(g)) return '<button class="go" data-do="moving">Move to Lahore</button>';
  if (canAdvance(g)) return `<button class="go" data-do="advance">${g.city && 'cityNext' in c ? c.cityNext : c.next}</button>`;
  const part = nextPart(g);
  return part && canPayPart(g) ? `<button class="go" data-do="part">Pay ${part.name} · ${rupees(part.cost)}</button>` : '';
}

const MINDERS: Record<Manager, string> = { bashir: 'Bashir Chacha', nasreen: 'Nasreen Apa', cousin: 'Your cousin' };

/** Back at the first stall for a while: what has been put by, who is about, and what it could use. */
function homeVisit(g: Game): string {
  const home = g.home!, glad = greetings(g), could = homeThings(g);
  const chosen = home.chose === 'tin' ? 'The notes from the tin are in your pocket.' : home.chose === 'kettle' ? 'The old faces had their chai from your hand. They will keep coming.' : '';
  return `<h2>Lalamusa</h2>
    <p>${MANAGER_SAYS[home.manager]}</p>
    <p class="soft">It sends you <b>${rupees(home.sends)}</b> every day.</p>
    ${chosen ? `<p class="note">${chosen}</p>` : `<div class="note fest"><h3>While you are here</h3><p>There is time for one of these.</p><div class="picks">
      <button class="pack" data-athome="tin">Take what is in the tin<small>+ ${rupees(home.sends * VISIT.tin)}</small></button>
      ${canKettle(g) ? `<button class="pack" data-athome="kettle">Stand at the kettle<small>${rupees(VISIT.kettle)} more every day</small></button>` : ''}</div></div>`}
    ${glad.length ? `<div class="note story"><h3>Who came to see you</h3>${glad.map((line) => `<p>${line}</p>`).join('')}</div>` : ''}
    ${could.length ? `<h3>The old stall could use</h3>${could.map((t) => `<div class="shelf thing"><span>${t.name}<small>${rupees(raises(t.rupees))} more every day.</small></span><button class="pack" data-homething="${t.id}"${g.cash >= t.rupees ? '' : ' disabled'}>Buy<small>${rupees(t.rupees)}</small></button></div>`).join('')}` : '<p class="soft">It has everything it can hold for now.</p>'}
    <button class="go" data-do="back">Take the bus back</button>`;
}

/** The way to the bus, offered each morning in Lahore. */
function bus(g: Game): string {
  if (!g.home) return '';
  const wait = nextVisit(g), there = visitingToday(g);
  return `<div class="shelf"><span>Lalamusa<small>${there ? 'You went today.' : wait ? `The next visit can be in ${wait} ${wait === 1 ? 'day' : 'days'}.` : 'Your old stall, your old customers, and the tin.'}</small></span><button class="pack" data-do="visit"${there || canVisit(g) ? '' : ' disabled'}>Visit<small>${there ? 'again' : rupees(VISIT.fare)}</small></button></div>`;
}

/** Where to open, who minds the old stall, and how much to take. */
function moving(g: Game, m: Moving): string {
  const chip = (key: string, value: string | number, label: string, on: boolean) => `<button data-${key}="${value}" class="${on ? 'on' : ''}" aria-pressed="${on}">${label}</button>`;
  const town = TOWNS[m.spot];
  return `<h2>To Lahore</h2>
    <div class="pot"><span>Where</span><div>${SPOTS.map((id) => chip('spot', id, TOWNS[id].name, id === m.spot)).join('')}</div></div>
    <p class="soft">${town.name}, ${town.place}. ${town.is}</p>
    <div class="pot"><span>In charge here</span><div>${managers(g).map((id) => chip('manager', id, MINDERS[id], id === m.manager)).join('')}</div></div>
    <div class="pot"><span>Take along</span><div>${TAKE.map((v) => chip('take', v, rupees(v), v === m.take)).join('')}</div></div>
    <p>You start again with a bare stall and nobody who knows you. Your cup and your price come with you. ${MINDERS[m.manager]} keeps this stall open and sends a share every day. <b>You can visit the old stall now and then.</b></p>
    <button class="go" data-do="move">Open in ${town.name}</button>
    <button class="link" data-do="stay">Not yet</button>`;
}

function priceRow(price: number): string {
  const label = 'Price of a cup';
  return `<div class="step"><span>${label}</span><button data-price="-1" aria-label="Lower the price"${price <= PRICE.min ? ' disabled' : ''}>−</button><output>Rs ${price}</output><button data-price="1" aria-label="Raise the price"${price >= PRICE.max ? ' disabled' : ''}>+</button></div>`;
}

/** Cheeni (sugar) or gur (jaggery), never both, once there is gur to choose. */
function sweetRow(g: Game): string {
  if (!g.things.includes('gur')) return '';
  const chip = (id: string, name: string) => `<button data-sweet="${id}" class="${(g.settings.sweet ?? '') === id ? 'on' : ''}" aria-pressed="${(g.settings.sweet ?? '') === id}">${name}</button>`;
  return `<div class="pot"><span>Sweeten with</span><div>${chip('', 'Cheeni (sugar)')}${chip('gur', 'Gur (jaggery)')}</div></div>`;
}

/** The goods this stall has a use for: gur only once there is a lump of it. */
const stocked = (g: Game): Good[] => GOOD_IDS.filter((id) => id !== 'gur' || g.things.includes('gur'));

/** What goes in the pot, once there is anything to put in it: two at once, and malai on top. */
function potRow(g: Game): string {
  const have = SPICE_IDS.filter((id) => g.things.includes(id));
  if (!have.length) return '';
  const jar = larderNow(g), pot = g.settings.masala ?? [];
  const chip = (id: string, name: string, on: boolean) => `<button data-masala="${id}" class="${on ? 'on' : ''}" aria-pressed="${on}">${name}</button>`;
  const blend = blendOf(pot, g.settings.sweet);
  const note = blend ? `<b>${blend}.</b> These go well together.` : have.filter((id) => id !== ON_TOP).length > 1 ? `Up to two${have.includes(ON_TOP) ? ', and malai on top' : ''}. Some pairs go well together.` : '';
  // what serving them has taught, and nothing before that
  const sky = weatherOf(g), known = have.filter((id) => g.book?.knows?.includes(`${id}.${sky}`)).map((id) => `${SPICES[id].name} ${spiceSuits(id, sky) ? 'suits' : 'does not suit'} this weather.`).join(' ');
  return `<div class="pot many"><span>In the pot</span><div>${chip('', 'Nothing', !pot.length)}${have.map((id) => chip(id, jar[id] ? SPICES[id].name : `${SPICES[id].name}, none left`, pot.includes(id))).join('')}</div></div>${note || known ? `<p class="soft">${[note, known].filter(Boolean).join(' ')}</p>` : ''}`;
}

/** Before the meter the neighbour's wire carries two things, and with three the player says which is left dark. */
function wireRow(g: Game): string {
  const wire = wireOf(g.things, g.wire);
  if (!wire.fee) return '';
  const what = `${rupees(wire.fee)} a day to the neighbour for his wire, until you have a meter.`;
  if (!wire.resting) return `<p class="soft">${what}</p>`;
  const chip = (id: Wired, name: string) => `<button class="pack" data-do="wire.${id}" aria-pressed="${wire.resting !== id}"${g.phase === 'before' ? '' : ' disabled'}>${name}</button>`;
  return `<div class="shelf"><span>The borrowed wire<small>It carries the fridge and one more. ${what}</small></span><span class="pair">${chip('tv', 'TV')}${chip('bulbs', 'Bulbs')}</span></div>`;
}

/** What is said about tonight: what turns, and what the fridge holds back from turning. */
const overnight = (g: Game): string => (roomOf(g.things) ? `The fridge keeps ${roomOf(g.things)} litres of anything cold fresh. What will not go in starts to turn.`
  : `${perksOf(g.things).sours === 0.5 ? 'Half' : 'Some'} of any ${turning(g)} left over turns overnight. The rest keeps.`);

/** What goes off overnight here: the milk, and whatever else does as milk does. */
const turning = (g: Game): string => {
  const all = ['doodh (milk)', ...keeps(g.things).filter((id) => EXTRAS[id].sours).map((id) => EXTRAS[id].name.toLowerCase())];
  return all.length > 1 ? `${all.slice(0, -1).join(', ')} or ${all.at(-1)}` : all[0];
};

/** Which recipe the card shows: the chai, or one of the sides. */
let cooking: DishId | 'chai' = 'chai';
export const setCooking = (id: DishId | 'chai'): void => { cooking = id; };

/** What the stall sells beside the chai, so far. */
const sides = (g: Game): DishId[] => serves(g.things).filter((id) => !isBought(id));

/** The price of one of something, with a step down and a step up. */
function askRow(g: Game, id: DishId, label: string): string {
  const s = g.settings, now = sidePrice(id, s), [least, most] = askRange(id, s), one = DISHES[id].name;
  return `<div class="step"><span class="ask">${label}<small>People expect ${rupees(fairSide(id, s))}</small></span><button data-ask="${id}.-1" aria-label="Lower the price of ${one}"${now <= least ? ' disabled' : ''}>−</button><output>${rupees(now)}</output><button data-ask="${id}.1" aria-label="Raise the price of ${one}"${now >= most ? ' disabled' : ''}>+</button></div>`;
}
/** What comes ready made is only priced. */
const boughtRows = (g: Game): string => serves(g.things).filter(isBought).map((id) => `<div class="steps">${askRow(g, id, DISHES[id].name)}</div>`).join('');

function whose(have: readonly DishId[]): string {
  const chip = (id: DishId | 'chai', name: string) => `<button data-cook="${id}" class="${cooking === id ? 'on' : ''}" aria-pressed="${cooking === id}">${name}</button>`;
  return `<div class="pot many${have.length > 2 ? ' full' : ''}"><span>Recipe for</span><div>${chip('chai', 'Chai')}${have.map((id) => chip(id, DISHES[id].name)).join('')}</div></div>`;
}

/** The stars a dish has earned, and how far the next one is. */
function starRow(g: Game, id: string): string {
  const stars = starsOf(g.made, id), next = toNext(g.made, id);
  return `<p class="soft stars-of"><span aria-label="${stars} of 3 stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span> ${next ? `${next.have.toLocaleString('en-US')} of ${next.need.toLocaleString('en-US')} good ${id === 'chai' ? 'cups of chai' : 'plates'} to the next star. It sells for ${Math.round(LIFT[stars + 1] * 100)}% more.` : `The best on this road. It sells for ${Math.round(LIFT[3] * 100)}% more.`}</p>`;
}

/** What people want of a dish today, as the sky and the day lean it, and what was learnt the last time: a direction, never how far. */
function dishHint(g: Game, id: DishId): string {
  const parts = partsOf(id, g.settings), lean = dishLeans(id, g.settings, weatherOf(g), eventOf(g)?.id ?? null), page = pageToday(g)?.dishes?.[id];
  const more = (way: number) => parts.filter((_, i) => lean[i] === way).map((x) => x.name.toLowerCase());
  const bits = [more(1).length ? `more ${more(1).join(' and ')}` : '', more(-1).length ? `less ${more(-1).join(' and ')}` : ''].filter(Boolean);
  if (!anyWant(id, weatherOf(g))) return `<p class="soft">Nobody asks for ${DISHES[id].name.toLowerCase()} in this weather.</p>`;
  const last = page?.found ? 'You know this recipe' : page?.clue ? `Last time: ${page.clue[1] ? 'less' : 'more'} ${parts[page.clue[0]]?.name.toLowerCase()}` : '';
  return `<p class="want dish">People want ${bits.length ? bits.join(', ') : `${DISHES[id].name.toLowerCase()} as usual`}${last ? `<span class="last">${last}</span>` : ''}</p>`;
}

function dishControls(g: Game, id: DishId): string {
  const s = g.settings, levels = levelsOf(id, s);
  const rows = partsOf(id, s).map((part, i) => `<div class="rec"><span>${part.name}<small>${part.words[levels[i] - 1]}</small></span><div class="pips" role="group" aria-label="${part.name}">${[1, 2, 3, 4, 5].map((v) => `<button data-dish="${id}.${i}.${v}" class="${v <= levels[i] ? 'on' : ''}" aria-pressed="${v === levels[i]}" aria-label="${part.name} ${v} of 5"></button>`).join('')}</div></div>`).join('');
  const kinds = kinded(id) ? `<div class="pot"><span>Kind</span><div>${Object.entries(KINDS[id]!).map(([k, kind]) => {
    const ok = !kind.needs || (g.things as readonly string[]).includes(kind.needs);
    return `<button data-kind="${id}.${k}" class="${kindOf(s, id) === k ? 'on' : ''}" aria-pressed="${kindOf(s, id) === k}"${ok ? '' : ' disabled'}>${kind.name}${ok ? '' : ` (${kind.lacking})`}</button>`;
  }).join('')}</div></div>${kindSuits(id, s, weatherOf(g), eventOf(g)?.id ?? null) ? '<p class="soft">This kind suits today.</p>' : ''}` : '';
  const ask = askRow(g, id, 'Price');
  return `${dishHint(g, id)}<div class="steps">${kinds}${rows}${ask}</div>${starRow(g, id)}`;
}

/** How long it is left to brew. */
function brewRow(g: Game): string {
  const now = g.settings.brew ?? 'normal';
  const say = { quick: 'Faster, weaker', normal: 'Balanced', dum: 'Slower, better' } as const;
  const chips = (Object.keys(BREWS) as BrewId[]).map((id) => `<button data-brew="${id}" class="${now === id ? 'on' : ''}" aria-pressed="${now === id}">${BREWS[id].name}<small>${say[id]}</small></button>`).join('');
  return `<div class="pot"><span>Brewing</span><div>${chips}</div></div>`;
}

function controls(g: Game): string {
  const have = sides(g);
  if (cooking !== 'chai' && !have.includes(cooking)) cooking = 'chai';
  const top = `${recallRow(g)}${have.length ? `<div class="steps">${whose(have)}</div>` : ''}`;
  if (cooking !== 'chai') return `${top}${dishControls(g, cooking)}`;
  return `${top}<div class="steps">${chaiRecipe(g)}${priceRow(g.settings.price)}</div>${boughtRows(g)}
    <p class="soft">A cup like this costs you ${rupees(cupCostOf(g))} to make today.</p>${starRow(g, 'chai')}`;
}

/** The chai cup itself: the bars, sweetener, pot and brew, without the price. */
const chaiRecipe = (g: Game): string => `${cupGoods(g.settings.sweet).map((id, i) => bars(i, GOODS[id].name, g.settings.recipe[i])).join('')}${sweetRow(g)}${potRow(g)}${brewRow(g)}`;

const clock = (m: Morning, night: boolean): string => {
  const mins = Math.floor(hourAt(m, m.time, night) * 6 + 1e-6) * 10;
  const h = Math.floor(mins / 60) % 24, mm = String(mins % 60).padStart(2, '0');
  return `${h % 12 || 12}:${mm} ${h >= 12 ? 'pm' : 'am'}`;
};
/** A day's trading runs from dawn, except in Ramzan and among the cinemas, where it starts at sunset. */
const morningOf = (g: Game, day: number): string => (eveningOf(g, day) ? 'Evening' : 'Day');

/** A morning that is not like the others, and what it asks for. */
function townDay(g: Game): string {
  const event = eventOf(g);
  if (!event) return '';
  const help = eventHelp(event, g.things);
  return `<b>${event.name}.</b> ${EVENT_BRIEF[event.id]}${help ? ` ${help}` : ''}`;
}
const EVENT_BRIEF: Record<EventId, string> = {
  cricket: 'It fills up as the match goes on.',
  convoy: 'Truckers all day long.',
  shaadi: 'Guests pay more.',
  bijli: 'Every pour takes longer.',
  petrol: 'People spend less, and stock costs more.',
};

/** What is worth knowing of this day of the week, and nothing on the days when it changes nothing for this stall. */
function dayLine(g: Game): string {
  const w = weekday(g.day), eats = sides(g).length > 0;
  return w.prayer ? 'Juma. The road empties for prayers, then fills at once.' : w.cheap ? 'Sunday bazaar: patti and cheeni are cheaper.'
    : w.tips > 1 ? 'Jumerat. People tip more.' : w.nagha && eats ? 'Meat holiday: more people eat.' : '';
}

/** What people want of the cup today, as a nudge: which way to lean, never how far. */
export function wantWords([milk, patti, sugar]: readonly number[]): string {
  if (!milk && !patti && !sugar) return 'People want their usual cup';
  if (milk < 0 && patti < 0 && sugar < 0) return 'People want it light';
  const words = [patti > 0 && 'strong', patti < 0 && 'mild', milk > 0 && 'milky', sugar > 0 && 'sweet', sugar < 0 && 'less sweet', milk < 0 && 'less milky'].filter((x): x is string => !!x);
  return `People want it ${words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words.at(-1)}` : words[0]}`;
}

/** What there is to decide this morning because of the time of year. */
function choices(g: Game): Waiting[] {
  return feastCards(g).map((c) => {
    const buttons = c.chosen ? '' : c.options.map((o) => `<button class="pack" data-feast="${c.id}:${o.id}"${o.off ? ' disabled' : ''}>${o.label}${o.cost ? `<small>${rupees(o.cost)}</small>` : o.gain ? `<small>+ ${rupees(o.gain)}</small>` : ''}</button>`).join('');
    return { name: c.title, html: `<div class="note fest"><h3>${c.title}</h3><p>${c.chosen ?? c.text}</p>${buttons ? `<div class="picks">${buttons}</div>` : ''}</div>` };
  });
}

/** The festival that is on, with what can be got ready for it, or the one that is near. */
function festive(g: Game): string {
  const on = festivalOn(g.day);
  if (!on) {
    const soon = comingFestival(g.day);
    return soon.in <= 4 ? `<p class="soft intro">${soon.festival.name} ${soon.in === 1 ? 'starts tomorrow' : `is ${soon.in} days away`}.</p>` : '';
  }
  const { festival: f, n } = on, p = f.prep;
  const buy = !p ? ''
    : g.ready === g.day
    ? `<p class="soft">${p.row} ready for today: Rs ${p.gain} made on each one sold.</p>`
    : `<div class="shelf thing"><span>${p.name}<small>For today only. Some buyers of chai take one, and you make Rs ${p.gain} on each.</small></span><button class="pack" data-do="ready" aria-label="${p.name} for Rs ${p.cost}"${g.cash >= p.cost ? '' : ' disabled'}>Buy<small>${rupees(p.cost)}</small></button></div>`;
  return `<div class="note fest"><h3>${f.name}${f.days > 1 ? ` · day ${n} of ${f.days}` : ''}</h3><p>${f.intro}</p>${buy}${p && hasRecipe(f.id) ? feastRecipe(g, f.id) : ''}</div>`;
}

/** How the festival's food is made, a row of five steps for each part. */
function feastRecipe(g: Game, id: FeastFoodId): string {
  const food = FEAST_FOOD[id], levels = feastLevels(id, g.settings);
  const rows = food.parts.map((part, i) => `<div class="rec"><span>${part.name}<small>${part.words[levels[i] - 1]}</small></span><div class="pips" role="group" aria-label="${part.name}">${[1, 2, 3, 4, 5].map((v) => `<button data-feastfood="${id}.${i}.${v}" class="${v <= levels[i] ? 'on' : ''}" aria-pressed="${v === levels[i]}" aria-label="${part.name} ${v} of 5"></button>`).join('')}</div></div>`).join('');
  return `<h4>How you make the ${food.name.toLowerCase()}</h4><div class="steps">${rows}</div><p class="soft">${food.tip} The closer to what today wants, the more people take it.</p>`;
}

function away(g: Game): string {
  const a = g.away;
  if (!a) return '';
  return `<div class="note"><p>While you were away your cousin minded the stall ${a.times === 1 ? 'once' : `${a.times} times`}. He brought his own supplies, sold ${cups(a.cups)} and kept half of what was made. Your share: <b>${rupees(a.share)}</b>.</p><button class="quiet" data-do="thanks">Good</button></div>`;
}

/** Whether a thing costs less or more than usual today. */
function tag(good: Good, price: number): string {
  const usual = GOODS[good].rupees;
  return price < usual ? '<span class="tag good">Cheap today</span>' : price > usual ? '<span class="tag warn">Costs more today</span>' : '';
}

/** What Master Akram has read out of the market page. */
function next(g: Game, good: Good): string {
  if (!(marketPage(g.people) as readonly Good[]).includes(good)) return '';
  const now = pricesOf(g)[good], then = pricesOf(g, g.day + 1)[good];
  return `<em class="soft">${then > now ? '↑ costs more tomorrow' : then < now ? '↓ cheaper tomorrow' : 'same tomorrow'}</em>`;
}

/** Ice for the matka, on the mornings when it is worth anything. */
export function iceRow(g: Game): string {
  if (!iceDay(g)) return '';
  const n = g.ice ?? 0, made = g.things.includes('freezer') ? `<p class="soft">Your freezer made ${FREEZER_ICE} blocks overnight.</p>` : '';
  return `${made}<div class="shelf ice"><span>Ice for the matka${n ? `: <b>${n} ${n === 1 ? 'block' : 'blocks'}</b>` : ''}<small>${n ? `Cold water for ${n * ICE.cups} who would leave in this heat.` : `Many leave in this heat. A block keeps water cold for ${ICE.cups} of them.`} What is not used melts.</small></span><span class="pair">${n ? '<button class="pack" data-do="ice-less" aria-label="One block of ice less">−</button>' : ''}<button class="pack" data-do="ice" aria-label="Buy a block of ice"${g.cash >= ICE.rupees && n < ICE.most ? '' : ' disabled'}>+ ice<small>${rupees(ICE.rupees)}</small></button></span></div>`;
}

/** Why there is no ice to buy, for someone who has a matka and looks for it in the market. */
export const iceLater = (g: Game): string => (!g.things.includes('matka') || g.things.includes('lassi') || iceDay(g) ? ''
  : `<p class="soft">Ice for the matka is sold on hot mornings. ${g.day < seasonStarts('garmi') ? `They start with summer, on day ${seasonStarts('garmi')}.` : 'Summer and the rains bring them.'}</p>`);

/** The matka while the stall is open, filled in as the morning goes. */
export const iceLive = (g: Game): string => (g.morning?.thirsty === undefined ? '' : '<p class="soft" data-live="ice"></p><button class="rise" data-do="ice-more" data-live="ice-more" hidden></button>');

/** The jars and tins that the things on the stall need filling. */
function moreRows(g: Game, ids: readonly Extra[]): string {
  const have = larderNow(g);
  return ids.map((id) => {
    const x = EXTRAS[id], n = have[id] ?? 0, shut = shutButcher(g, id);
    return `<div class="good"><span><b>${x.name}</b><small>${n ? `${servings(id, n)} on the shelf` : '<em class="dear">None left</em>'}${shut ? '. No butcher opens today.' : ''}</small></span>
      <button data-more="${id}.-1" aria-label="Put back ${x.name}"${g.phase === 'before' && g.more?.[id] ? '' : ' disabled'}>−</button>
      <button class="pack" data-more="${id}.1" aria-label="Buy ${x.name}"${spare(g) >= extraPrice(g, id) && !shut ? '' : ' disabled'}>+ ${x.pack}<small>${rupees(extraPrice(g, id))}</small></button></div>`;
  }).join('');
}

/** The market's three parts, so that what the other dishes need is not left far down under what chai needs. */
export type Aisle = 'chai' | 'food' | 'pot';
const AISLES: readonly (readonly [Aisle, string])[] = [['chai', 'Chai'], ['food', 'Other dishes'], ['pot', 'Spices']];
export const inAisle = (g: Game, aisle: Aisle): Extra[] => keeps(g.things).filter((id) => aisle !== 'chai' && (id in SPICES) === (aisle === 'pot'));
/** The part to show: the one asked for, while this stall has anything in it. */
const aisleNow = (g: Game, aisle: Aisle): Aisle => (aisle !== 'chai' && inAisle(g, aisle).length ? aisle : 'chai');

/** What each dish's stock is called by the dish it makes, where the sack's own name would not say. */
const DISH_LEFT: Partial<Record<Extra, string>> = { rusk: 'rusks', packet: 'snack packets', besan: 'pakoray', dahi: 'lassi', mewa: 'pink chai', atta: 'naan', ghee: 'parathas', lemon: 'nimbu pani', sabz: 'qehwa', aloo: 'samosay', qeema: 'kababs', kulfi: 'kulfi' };

/** How many of each other dish there is stock for, in one line. */
export function dishesLeft(g: Game): string {
  const have = larderNow(g), all = inAisle(g, 'food').map((id) => `${DISH_LEFT[id] ?? EXTRAS[id].name} ${have[id] || 'none'}`);
  return all.length ? `Food left: ${all.join(', ')}.` : '';
}

const STOCK_TABS: readonly (readonly [StockTab, string])[] = [['pantry', 'Pantry'], ['market', 'Market']];

/** The two parts of the stock, with their own action so the bottom tabs keep theirs. */
function stockTabs(part: StockTab): string {
  return `<div class="groups plan-tabs stock-tabs" role="group" aria-label="Parts of the stock">${STOCK_TABS.map(([id, name]) => `<button data-do="stock.${id}" aria-pressed="${part === id}">${name}</button>`).join('')}</div>`;
}

/** How a jar that goes off overnight goes. */
const spoilsWord = (id: Extra): string => (id === 'lemon' ? 'go soft' : id === 'kulfi' ? 'melt' : 'go sour');

/** What is kept on the shelf and in the jars, what it makes today's way, and what the night will take. */
function pantry(g: Game): string {
  const shelf = shelfNow(g), jars = larderNow(g), way = cupGoods(g.settings.sweet);
  const m = g.phase === 'open' ? g.morning : null;
  const ready = m ? cupsFrom(shelf, g.settings.recipe, g.settings.sweet) : cupsReady(g), likely = stillWanted(g), lack = shortages(g);
  // the same share of what is left over that the day's end takes from the milk and the jars
  const room = roomOf(g.things) - (m?.lent ?? 0), kept = coldKept((shelf.milk * GOODS.milk.step) / 1000, jars);
  const sours = roomOf(g.things) > 0 && kept > room ? SOURS * (1 - Math.max(0, room) / kept) : perksOf(g.things).sours;
  const turned = m ? Math.min(shelf.milk, m.turns ?? 0) : 0;
  const milkGone = Math.floor((shelf.milk - turned) * sours) + turned;
  const summaryTag = ready < likely ? `<span class="tag warn">Short by ${cups(likely - ready)}</span>` : lack?.extras.length ? '<span class="tag warn">Sides short</span>' : '<span class="tag">Enough</span>';
  const summary = `<p class="soft">Shelf covers <b>${cups(ready)}</b> · about <b>${likely}</b> ${m ? 'more ' : ''}may want one. ${summaryTag}</p>`;
  const goods = stocked(g).map((id) => {
    const i = way.indexOf(id), makes = i < 0 ? null : Math.floor(shelf[id] / g.settings.recipe[i]);
    // once the day is over, the night's share has already been taken
    const gone = id === 'milk' && g.phase !== 'done' ? milkGone : 0;
    const line = `${amount(id, shelf[id])}${makes === null ? '' : ` · enough for ${cups(makes)}`}`;
    const tag = makes === null ? '' : makes < likely ? `<span class="tag warn">Short by ${cups(Math.max(0, likely - makes))}</span>` : gone ? `<span class="tag warn">Sours ${amount(id, gone)}</span>` : '<span class="tag">Covers today</span>';
    return `<div class="good"><span><b>${GOODS[id].name}</b><small>${line}</small></span>${tag}</div>`;
  }).join('');
  const jarsRows = keeps(g.things).map((id) => {
    const n = jars[id] ?? 0, gone = EXTRAS[id].sours && g.phase !== 'done' ? n - Math.ceil(n * (1 - sours)) : 0;
    const tag = !n ? '<span class="tag warn">Out</span>' : gone ? `<span class="tag warn">${servings(id, gone)} will ${spoilsWord(id)}</span>` : '<span class="tag">In stock</span>';
    return `<div class="good"><span><b>${EXTRAS[id].name}</b><small>${n ? servings(id, n) : '<em class="dear">None left</em>'}</small></span>${tag}</div>`;
  }).join('');
  return `<h2>Pantry</h2>${summary}${picture('shelf')}${goods}${jarsRows}<button class="quiet" data-do="stock.market">Go to the market</button>`;
}

/** Who goes to the market while the stall is open. */
const runner = (g: Game): string => (!g.things.includes('guddu') ? 'the boy from the next shop' : isOff(g, 'guddu') ? 'Guddu’s cousin' : 'Guddu');

function market(v: View): string {
  const g = v.g, prices = buyingPrices(g), likely = likelyCups(g), open = g.phase === 'open', shelf = shelfNow(g);
  // between the day's end and the morning there is only the shelf to look at
  if (g.phase === 'done') {
    return `<h2>Your shelf</h2>${picture('shelf')}
      ${stocked(g).map((id) => `<div class="good"><span><b>${GOODS[id].name}</b><small>${amount(id, shelf[id])} left</small></span></div>`).join('')}
      <p class="soft">The market opens again in the morning.</p>`;
  }
  const rows = stocked(g).map((id) => `<div class="good"><span><b>${GOODS[id].name}</b>${id === 'milk' && milkFactor(g.people) < 1 ? '<em class="cheap">Amma’s price</em>' : tag(id, prices[id])}${next(g, id)}<small>${amount(id, shelf[id])} on the shelf</small></span>
      <button data-buy="${id}.-1" aria-label="Put back ${amount(id, GOODS[id].pack)} of ${id}"${!open && g.basket[id] ? '' : ' disabled'}>−</button>
      <button class="pack" data-buy="${id}.1" aria-label="Buy ${amount(id, GOODS[id].pack)} of ${id}"${spare(g) >= prices[id] ? '' : ' disabled'}>+ ${amount(id, GOODS[id].pack)}<small>${rupees(prices[id])}</small></button></div>`).join('');
  const cost = open ? 0 : stockQuote(g).cost;
  const top = cost === 0 ? '' : `<button class="quiet" data-do="topup">Stock up · ${rupees(cost)}</button>`;
  const lend = needsUdhaar(g) ? `<button class="quiet" data-do="borrow">Take ${cups(UDHAAR_CUPS)} on udhaar, pay when you sell</button>` : '';
  const aisle = aisleNow(g, v.aisle), have = larderNow(g);
  const tabs = AISLES.filter(([id]) => id === 'chai' || inAisle(g, id).length).map(([id, name]) => {
    const short = id !== 'chai' && inAisle(g, id).some((x) => !have[x]);
    return `<button data-aisle="${id}" aria-pressed="${id === aisle}"${short ? ' class="can short"' : ''}>${name}</button>`;
  });
  const spent = basketCost(g) ? `Spent today: ${rupees(basketCost(g) - g.lent)}${g.lent ? `, and ${rupees(g.lent)} on udhaar` : ''}. ` : '';
  return `<h2>Market · ${morningOf(g, g.day).toLowerCase()} ${g.day}</h2>
    ${tabs.length > 1 ? `<div class="groups aisles" role="group" aria-label="Parts of the market">${tabs.join('')}</div>` : ''}
    ${picture(`market.${aisle}`)}
    <p class="soft">${open ? `The stall is open, so ${runner(g)} goes for you. Prices are a tenth higher now, and that tenth is ${g.things.includes('guddu') ? 'what it costs to buy in a hurry' : 'his'}.` : `Enough to make <b>${cups(cupsReady(g))}</b> your way. About ${likely} may want one today.`}</p>
    ${aisle === 'chai' ? rows : moreRows(g, inAisle(g, aisle))}${top}${lend}
    ${aisle === 'chai' ? `${iceRow(g)}${iceLater(g)}` : ''}
    <p class="soft">${spent}${overnight(g)}</p>`;
}

/** What is on the shelf against what the morning may ask for, with the quick way to make up the difference. */
function stockRow(g: Game, ready: number): string {
  const likely = likelyCups(g), cost = stockQuote(g).cost;
  const short = ready < likely, more = moreToBuy(g, Infinity).packs;
  const low = keeps(g.things).filter((id) => more[id] && !larderNow(g)[id]).map((id) => EXTRAS[id].name.toLowerCase());
  const left = jarsLeft(g).map((id) => EXTRAS[id].name.toLowerCase());
  const jarNote = left.length ? ` · ${left.slice(0, 2).join(', ')} short` : '';
  const up = cost ? `<button class="pack" data-do="topup">Stock up<small>${rupees(cost)}${jarNote}</small></button>` : '';
  return `<div class="shelf${short || low.length ? ' short' : ''}"><button class="look" data-do="shelf" title="Look at your shelf">On the shelf: enough for <b>${cups(ready)}</b><small>About ${likely} may want one today.${short ? ' You may run out.' : ''}${low.length ? ` No ${low.join(' or ')} left.` : ''}</small>${dishesLeft(g) ? `<small>${dishesLeft(g)}</small>` : ''}</button><span class="pair">${up}<button class="pack" data-do="market">Market</button></span></div>`;
}

/** A screen that takes the whole space, with no tabs under it: the move to Lahore, and a visit home. */
const taken = (v: View): boolean => v.g.phase === 'before' && (!!v.moving || (v.visiting && !!v.g.home));

/** What the next new thing asks for, with the same kind of bar as the chapter goals. */
function nextArrive(g: Game): string {
  const a = nextArrival(g);
  if (!a) return '';
  if (!a.cups || !a.days) return `<div class="note next-arrive"><h3>Next to arrive</h3><p>${a.title}</p></div>`;
  const pct = Math.min(100, Math.round(Math.min(a.days[0] / a.days[1], a.cups[0] / a.cups[1]) * 100));
  return `<div class="note next-arrive"><h3>Next to arrive</h3><p>${a.title}</p>
    <div class="bar"><i style="width:${pct}%"></i></div></div>`;
}

/** What looks back or looks around: not the next step, so it waits behind one tap. */
function more(g: Game, leaf = 0): string {
  const where = townOpen(g) ? 'Road works · ' : '';
  return `<details class="more" data-more="stall"><summary><span>More about your stall</span><small>${where}Raunaq · notebook · week ahead · records</small></summary>
    <div class="more-body">${town(g)}${raunaq(g)}${notebookRow(g)}${daybook(g, leaf)}${copyRow(g)}${jantri(g)}</div></details>`;
}

/** Where the story has got to, the climb, and what is being saved for. */
function goalTab(g: Game, leaf = 0): string {
  const n = chapterOf(g), c = CHAPTERS[n - 1], at = g.city ? 3 : n - 1;
  const road = [...CHAPTERS.map((x) => x.name), 'Lahore'].map((name, i) => `<li class="${i < at ? 'done' : i === at ? 'here' : ''}">${name}</li>`).join('');
  const city = g.city ? TOWNS[g.city] : null;
  const heading = g.city ? `Lahore · Chapter ${n} · ${c.name}` : `Chapter ${n} · ${c.name}`;
  const text = g.city
    ? ('cityBegins' in c ? c.cityBegins : `${(city as { is?: string }).is ?? 'A new stall in Lahore.'} You start again as a new stall in Lahore.`)
    : 'begins' in c ? c.begins : 'One kettle and a table by the GT Road. Get people talking about your chai.';
  return `<ol class="road">${road}</ol>
    <div><h2>${heading}</h2><p class="soft">${n === 3 && !g.city ? 'The road to Lahore. ' : ''}${text}</p></div>
    ${climb(g)}
    ${nextArrive(g)}
    ${savingRow(g)}
    ${more(g, leaf)}`;
}

/** A wedding in the mohalla: what they ask for, at what price, and who carries it. */
function wedding(g: Game): string {
  const a = degAsked(g);
  if (!a) return '';
  const d = degToday(g), ask = d?.ask ?? 1, go = d?.go ?? 0, f = a.family, liked = g.shadi?.at === a.at && g.shadi.mood > 0;
  const prices = ASK_NAMES.map((name, i) => `<button data-do="deg.ask.${i}" aria-pressed="${i === ask}">${name}<small>${rupees(Math.round(g.settings.price * ASKS[i]))} a cup</small></button>`).join('');
  const carry = (['No thanks', 'Guddu', 'Two boys'] as const).map((name, i) => `<button data-do="deg.go.${i}" aria-pressed="${i === go}"${i === 1 && !canCarry(g) ? ' disabled' : ''}>${name}<small>${i === 1 ? (canCarry(g) ? 'gone two hours' : (g.things as readonly string[]).includes('guddu') ? 'off today' : 'not hired yet') : i === 2 ? rupees(boysFee(g)) : 'not today'}</small></button>`).join('');
  const what = go === 1 ? 'Guddu takes the deg over on a handcart and pours. For about two hours you serve a quarter fewer people.' : go === 2 ? `Two boys from the street carry it for ${rupees(boysFee(g))}, and Guddu stays with you.` : 'Say who carries it, and the deg goes on its own fire in the yard. It takes no place at your stove. What goes into it is today’s recipe.';
  return `<div class="note story"><h3>${DAYS[a.n - 1]} at ${f.head}’s · ${cups(a.cups)}</h3><p class="quote">${liked ? MORE_SAY[a.n - 1] : ''}${WEDDING_SAY[a.n - 1](a.cups)}</p><p class="soft">${f.head}, ${f.job}. ${f.hint}</p>
    <h4>What they pay</h4><div class="groups" role="group" aria-label="What they pay for a cup">${prices}</div>
    <h4>Who carries the deg</h4><div class="groups" role="group" aria-label="Who carries the deg">${carry}</div>
    <p>${what}${go ? ` They pay <b>${rupees(Math.round(a.cups * g.settings.price * ASKS[ask]))}</b> when it arrives. Make sure the shelf has enough.` : ''}</p></div>`;
}

/** The committee's register: what this road needs, what stands already, and what each one brings. */
function town(g: Game): string {
  if (!townOpen(g)) return '';
  const t = g.works, shut = g.phase !== 'before';
  const intro = t ? '' : `<p>${TOWN.text}</p><p class="quote">${TOWN.quote}</p><p class="soft">${TOWN.by}. ${TOWN.how}</p>`;
  const ready = t?.ready ? `<p><b>${workById(t.ready).name} is ready.</b> ${workById(t.ready).open}</p><p>There is a marble stone with nothing on it yet. What should it say?</p>${(Object.keys(PLATES) as PlateId[]).map((by) => `<button class="quiet wide" data-do="town.by.${by}"><b>${PLATES[by].name}</b> · ${PLATES[by].brings} for good</button>`).join('')}` : '';
  const on = t?.on ? `<p><b>${workById(t.on).name}: ${t.left === 1 ? 'one more night' : `${t.left} more nights`}.</b> ${workById(t.on).busy}</p>` : '';
  const next = WORKS.find((w) => !t?.done[w.id] && t?.on !== w.id && t?.ready !== w.id);
  const rows = WORKS.map((w) => {
    const done = t?.done[w.id];
    if (done) return `<li><b>${w.name}</b> <span class="soft">built. ${w.brings}${w.id === 'shajar' && grown(g) < 1 ? ` The trees are ${Math.round(grown(g) * 100)}% grown.` : ''}</span></li>`;
    if (t?.on === w.id || t?.ready === w.id) return '';
    const why = w === next ? `<br>${w.ask}<br><i>“${w.say}”</i> <span class="soft">${w.by}</span>` : '';
    const short = w.cost - g.cash, busy = !!(t?.on || t?.ready);
    return `<li><b>${w.name}</b>: ${w.is.toLowerCase()}.${why}<br><span class="soft">${w.brings} It takes ${w.days === 1 ? 'one night' : `${w.days} nights`}.</span><br><button class="quiet" data-do="town.build.${w.id}"${canBuild(g, w.id) ? '' : ' disabled'}>Pay ${rupees(w.cost)}</button>${short > 0 ? ` <span class="soft">${rupees(short)} more to go</span>` : busy ? ' <span class="soft">One work at a time</span>' : shut ? ' <span class="soft">Before you open</span>' : ''}</li>`;
  }).join('');
  return `<div class="note story"><h3>What this road needs</h3>${intro}${ready}${on}<ul class="week">${rows}</ul></div>`;
}

/** The calendar on the wall: what each day of the week is like, with today and tomorrow marked. */
function jantri(g: Game): string {
  const today = dayOfWeek(g.day);
  const days = WEEK.map((d, i) => `<li class="${i === today ? 'here' : ''}"><b>${d.name}</b> <span class="soft">${d.english}${i === today ? ', today' : i === (today + 1) % 7 ? ', tomorrow' : ''}</span><br>${d.about}</li>`).join('');
  return `<div class="note"><h3>Jantri · the week ahead</h3><ul class="week">${days}</ul></div>`;
}

/** The daybook: the last days written up, one page at a time, and what the weeks came to. */
function daybook(g: Game, leaf: number): string {
  const days = g.diary?.days ?? [];
  if (!days.length) return '';
  const at = Math.max(0, days.length - 1 - leaf), p = days[at], w = weeks(g.diary!, days.at(-1)!.d), best = g.diary!.best!;
  return `<div class="note daybook"><h3>Daybook</h3>
    <p><b>${weekday(p.d).name}, day ${p.d}.</b> ${cups(p.cups)}, ${p.made < 0 ? '−' : '+'} ${rupees(Math.abs(p.made))} made.</p>
    <p class="quote">${lineOf(p)}</p>${p.notes.map((n) => `<p>${n}</p>`).join('')}
    <div class="answers"><button class="quiet" data-do="leaf.older"${at ? '' : ' disabled'}>Earlier</button><button class="quiet" data-do="leaf.newer"${leaf && at < days.length - 1 ? '' : ' disabled'}>Later</button></div>
    <p class="soft">This week: ${rupees(w.now)}.${w.before === null ? '' : ` Last week: ${rupees(w.before)}.`} Best day: day ${best.d}, ${rupees(best.made)}.</p></div>`;
}

/** The dishes on a page: which are known, and which are not right yet. */
function dishWords(p: Page): string {
  const all = Object.entries(p.dishes ?? {}) as [DishId, { found?: boolean }][], name = (x: [DishId, unknown]) => DISHES[x[0]].name.toLowerCase();
  const got = all.filter(([, d]) => d.found).map(name), not = all.filter(([, d]) => !d.found).map(name);
  return `${got.length ? ` <b>★ ${got.join(', ')}.</b>` : ''}${not.length ? ` Not right yet: ${not.join(', ')}.` : ''}`;
}

/** What the notebook holds: the best recipe served in each kind of weather, and the blends with a name. */
function notebookRow(g: Game): string {
  const pages = Object.entries(g.book?.pages ?? {}).flatMap(([key, p]) => {
    const [sky, event] = key.split('+') as [Weather, EventId?];
    return p ? [[`${TODAY[sky][0]}${event ? `, ${eventById(event).name.toLowerCase()}` : ''}`, p] as const] : [];
  });
  if (!pages.length) return '<div class="note"><h3>Recipe notebook</h3><p class="soft">Serve ten cups and what you made goes in here, a page for each kind of weather.</p></div>';
  const rows = pages.map(([day, p]) => `<p><b>${day}${p.found ? ' ★' : ''}.</b> ${cupWords(p)}${p.found ? '' : ' Not right yet.'}${dishWords(p)}</p>`).join('');
  const famous = g.book!.famous.length ? `<p><b>Asked for by name:</b> ${g.book!.famous.join(', ')}.</p>` : '<p class="soft">Some pairs of spices have a name. Serve one and see who asks for it.</p>';
  return `<div class="note"><h3>Recipe notebook</h3>${rows}${famous}</div>`;
}

/** The way back to the best recipe for a day like this one, where the plan is not already it. */
function recallRow(g: Game): string {
  const page = pageToday(g);
  if (!page || sameAsPage(g.settings, page, (x) => (g.things as readonly string[]).includes(x))) return '';
  return '<button class="ripe-row" data-do="recall">Your notebook has a recipe for a day like this. <b>Use it</b></button>';
}

const CUP_PARTS = ['doodh (milk)', 'patti (tea)', 'sweetness'] as const;

/** The recipe notebook's page for today: whether it is right yet, and the way back to it. */
function bestRecipeRow(g: Game): string {
  const page = pageToday(g);
  if (!page) return '';
  const same = sameAsPage(g.settings, page, (x) => (g.things as readonly string[]).includes(x));
  const how = page.found ? '<b>You know this one.</b> It is the cup people want on a day like this.' : `Your best try on a day like this is not right yet.${page.clue ? ` People wanted ${page.clue[1] ? 'less' : 'more'} ${CUP_PARTS[page.clue[0]]}.` : ''}`;
  return `<p class="soft">${how}</p><button class="ripe-row" data-do="recall"${same ? ' disabled' : ''}>${page.found ? 'Use the recipe you found' : 'Start from your best try'}</button>`;
}

const PLAN_TABS: readonly (readonly [PlanTab, string])[] = [['recipe', 'Recipe'], ['menu', 'Menu'], ['price', 'Price and amount']];

/** The three parts of the plan, with their own action so the bottom tabs keep theirs. */
function planTabs(v: View): string {
  const now = v.plan ?? 'recipe';
  return `<div class="groups plan-tabs" role="group" aria-label="Parts of the plan">${PLAN_TABS.map(([id, name]) => `<button data-do="plan.${id}" aria-pressed="${now === id}">${name}</button>`).join('')}</div>`;
}

/** The chai recipe and the notebook's best for today. */
const recipeTab = (g: Game): string => `<div class="steps cup">${chaiRecipe(g)}</div>${bestRecipeRow(g)}`;

/** What else the stall sells, and how each is made. */
function menuTab(g: Game): string {
  const have = sides(g);
  if (cooking !== 'chai' && !have.includes(cooking)) cooking = 'chai';
  if (!have.length && !serves(g.things).length) return '<p class="soft">Nothing else is sold beside the chai yet.</p>';
  const made = cooking === 'chai' ? starRow(g, 'chai') : dishControls(g, cooking);
  return `${have.length ? `<div class="steps">${whose(have)}</div>` : ''}${made}${boughtRows(g)}${dishStock(g)}`;
}

/** What is left for the dishes, and the same button as everywhere that fills the whole shelf again. */
function dishStock(g: Game): string {
  const left = dishesLeft(g);
  if (!left) return '';
  const cost = stockQuote(g).cost, packs = moreToBuy(g, Infinity).packs, short = inAisle(g, 'food').some((id) => packs[id]);
  const up = short && cost > 0 ? `<button class="pack" data-do="topup">Stock up<small>${rupees(cost)}</small></button>` : '';
  return `<div class="shelf${short ? ' short' : ''}"><span>${left.replace('Food left: ', 'Left: ')}</span><span class="pair">${up}<button class="pack" data-do="market">Market</button></span></div>`;
}

/** The price, what a cup costs to make, and the stock it makes. */
const priceTab = (g: Game, ready: number): string => `${priceRow(g.settings.price)}<p class="soft">A cup like this costs you ${rupees(cupCostOf(g))} to make today.</p>${stockRow(g, ready)}`;

/** What was learnt the last time a day like this came: the clue people gave, or that the cup is known. */
function lastTime(g: Game): string {
  const page = pageToday(g);
  if (!page) return '';
  const part = ['doodh', 'patti', 'cheeni'];
  return page.found ? '<span class="last">You know this cup</span>' : page.clue ? `<span class="last">Last time: ${page.clue[1] ? 'less' : 'more'} ${part[page.clue[0]]}</span>` : '';
}

/** The sum behind one of the two numbers, opened with a tap on it. */
function reckoning(g: Game, which: 'coming' | 'serve', f: { stop: number; serve: number }): string {
  const row = (label: string, value: string, cls = '') => `<div class="row ${cls}"><span>${label}</span><span class="num">${value}</span></div>`;
  const signed = ({ label, n }: Why) => row(label, `${n < 0 ? '−' : '+'}${Math.abs(n)}`, n < 0 ? 'less' : '');
  if (which === 'coming') {
    const [first, ...rest] = whyComing(g);
    return `<div class="why">${row(first.label, `${first.n}`)}${rest.map(signed).join('')}${row('Coming today, about', `${f.stop}`, 'all')}</div>`;
  }
  const w = whyServe(g), hands = w.pour <= w.room;
  return `<div class="why">${row(`Pouring: ${w.seconds.toFixed(1)} seconds a cup`, cups(w.pour), hands ? 'all' : '')}${row('Room to stand and drink', cups(w.room), hands ? '' : 'all')}${w.slowed.map(signed).join('')}
    <p class="soft">${w.wanted > f.serve ? `If they like it, ${w.wanted} will want a cup. ${hands ? 'Pouring' : 'Room'} is what holds you back.` : `About ${w.wanted} will want a cup, so this is enough today.`}</p>
    ${w.help.length ? `<h3>To serve more</h3>${w.help.map(signed).join('')}` : ''}</div>`;
}

/** Today at a glance: the sky, what people want of the cup, who is coming and what can be served. Read in five seconds. */
function forecast(g: Game, why: View['why'] = null): string {
  const tile = (id: 'coming' | 'serve', cls: string, inside: string) => `<button class="ask ${cls}" data-do="why.${id}" aria-expanded="${why === id}">${inside}</button>`;
  const sky = weatherOf(g), f = dayForecast(g), lent = eveningOf(g) && atStall(g.things, true).length > g.things.length;
  const icon = typeof document === 'undefined' ? '' : skyIcon(sky), notes = [townDay(g), dayLine(g), lent ? 'A neighbour lends you his laltain for the dark hours.' : '', g.buzz === g.day ? 'The vlogger’s video is out: a bigger crowd.' : ''].filter(Boolean);
  return `<div class="fore"><img src="${icon}" alt=""><div><h2>${morningOf(g, g.day)} ${g.day} · ${TODAY[sky][0]}</h2>
    <p class="want">${wantWords(leansToday(sky, eventOf(g)))}${lastTime(g)}</p></div></div>
    <div class="glance">${tile('coming', '', `${mark('people')}<b>${f.stop}</b> coming`)}${tile('serve', f.cups + 5 > f.serve ? 'tight' : '', `${mark('cup')}can serve <b>${f.serve}</b>`)}</div>${why ? reckoning(g, why, f) : ''}${notes.length ? `<p class="today-line">${notes.join(' ')}</p>` : ''}`;
}

/** Whatever can wait is one row above the recipe, naming what is in it, so that the cup is never pushed off the screen.
    A single small row stands by itself. */
function gather(all: Waiting[]): string {
  const html = all.map((x) => x.html).join('');
  if (all.length < 2) return html;
  return `<details class="more waits" data-more="waits"><summary><span>${all.length} waiting</span><small>${all.map((x) => x.name).join(' · ')}</small></summary><div class="more-body">${html}</div></details>`;
}

/** The morning's plan: the forecast, what needs an answer, and the cup to be made. */
function plan(v: View): string {
  const g = v.g;
  const ready = cupsReady(g), goal = goalToday(g);
  // the newest thing is kept in sight, so that there is always something small to do; the rest is in the shop
  const first = nextBuy(g), fresh = !!first && newToday(g)?.id === first.id, big = bigNext(g);
  // the newest chapter opens with a word on what has changed
  const began = g.since?.at(-1) === g.day ? CHAPTERS[chapterOf(g) - 1] : null;
  const news = began && 'built' in began && !g.city ? `<div class="note mubarak"><h3>Mubarak ho! It’s a ${began.name.toLowerCase()}</h3><p>${began.built}</p><button class="quiet" data-tab="grow">See what’s new in the shop</button></div>`
    : began && 'begins' in began ? `<div class="note story"><h3>${began.name}</h3><p>${g.city && 'cityBegins' in began ? began.cityBegins : began.begins}</p></div>` : '';
  const risen = ripe(g) ? `<button class="ripe-row" data-tab="goal">${canAdvance(g) || canMove(g) ? `Chapter ${chapterOf(g)} is done.` : 'The next step is within reach.'} <b>See Goal</b></button>` : '';
  const townNews = !townOpen(g) ? '' : g.works?.ready ? `<button class="ripe-row" data-tab="goal">${workById(g.works.ready).name} is ready. <b>See Goal</b></button>` : !g.works ? '<button class="ripe-row" data-tab="goal">The committee has left a register on your counter. <b>See Goal</b></button>' : '';
  const feast = festive(g), on = festivalOn(g.day), deg = degAsked(g), today = newsOf(g);
  const waiting: Waiting[] = [
    ...(first && first.id !== g.saving ? [{ name: first.name, html: thingRow(g, first, fresh ? `New: ${first.name}` : `For your stall: ${first.name}`) }] : []),
    ...(big && big.id !== first?.id ? [{ name: `Save for ${big.name.charAt(0).toLowerCase()}${big.name.slice(1)}`, html: thingRow(g, big, `Save for: ${big.name}`) }] : []),
    ...(on ? [{ name: on.festival.name, html: feast + choices(g).map((x) => x.html).join('') }] : choices(g)),
    { name: 'The wedding deg', html: deg ? wedding(g) : '' },
    // and of everything else, the one that has this morning
    { name: 'Dada’s recipe book', html: today === 'book' ? fromCopy(g) : '' }, ...story(v), { name: 'The bazaar', html: today === 'shop' ? shopWord(g) : '' }, { name: 'Rafiq Darzi’s kameti', html: today === 'kameti' ? kameti(g, v.slip ?? null) : '' },
    { name: 'A day off', html: today === 'leave' || lastChance(g) || g.crew?.wish?.today ? dayOff(g) : '' },
  ].filter((x) => x.html);
  const which = v.plan ?? 'recipe';
  const open = which === 'recipe' ? recipeTab(g) : which === 'menu' ? menuTab(g) : priceTab(g, ready);
  return `${forecast(g, v.why)}
    <p class="goal today-goal">${mark('flag')}<span class="sr">Today’s goal: </span><span>${goalText(goal)}</span> <span class="reward">+${rupees(goal.reward)}</span></p>
    ${away(g)}${heard(v)}${news}${gather(waiting)}${on ? '' : feast}${planTabs(v)}${open}${risen}${townNews}
    ${wireRow(g)}
    ${savingRow(g)}
    ${gullak(g)}
    ${iceRow(g)}
    ${register(g)}
    ${bazaar(g)}
    ${today !== 'kameti' && kametiMet(g) ? kameti(g, v.slip ?? null) : ''}
    ${khataRow(g)}
    ${known(g)}
    ${bus(g)}`;
}

/** The stall while it trades. */
function running(v: View): string {
  const g = v.g, m = g.morning!;
  // while the cup is being changed these two ride at the foot, where the change is made
  const short = '<p class="short-line" data-live="short" role="status"></p>', send = '<button class="rise" data-do="fetch" data-live="fetch" hidden></button>';
  const lackRows = v.changing ? { line: '', send: '' } : { line: short, send };
  // as in the first game: the takings, how far the day has got, and then what can be done, before anything to read
  const acts = v.changing ? '' : v.closing
    ? '<p class="soft">Close the stall for today? Those still in line go home, and any wages are paid for the whole day.</p><div class="answers"><button class="quiet" data-do="shut-yes">Close stall</button><button class="quiet" data-do="stay-open">Stay open</button></div>'
    : `<div class="acts"><button class="quiet" data-do="hurry" aria-pressed="${v.hurry}" title="Hurry the quiet hours">${v.hurry ? 'Slow down' : 'Hurry ▸▸'}</button><button class="quiet" data-do="change">${serves(g.things).length ? 'Menu & prices' : 'Cup and price'}</button><button class="quiet" data-do="shut">Close stall</button></div>`;
  const head = `${counter(g)}<div class="row"><span class="num" data-live="clock">${clock(m, eveningOf(g))}</span><span class="num" data-live="sold"></span></div><div class="bar"><i data-live="bar"></i></div>${acts}${v.changing ? '' : `<div class="glance"><span data-live="pour">${mark('cup')}<span data-live="pour-word"></span> <b data-live="pour-n"></b></span><span data-live="gone">${mark('gone')}walked off <b data-live="gone-n"></b></span></div>`}${lackRows.send}${m.goal && !v.changing ? `<p class="goal today-goal">${mark('flag')}<span class="sr">Today’s goal: </span><span>${goalText(m.goal)}</span> <span class="reward" data-live="goal"></span></p>` : ''}${lackRows.line}<p class="today-line" data-live="lost"></p>${v.changing ? '' : '<p class="today-line" data-live="dishes"></p>'}${iceLive(g)}`;
  if (v.changing) return `${head}${controls(g)}<p class="soft">Changes count from the next ${serves(g.things).length ? 'order' : 'cup you pour'}.</p><div class="foot">${short}${send}<button class="quiet" data-do="done-changing">Done</button></div>`;
  return `${head}${festivalOn(g.day)?.festival.id === 'basant' ? '<button class="rise" data-do="pecha">A kite from the next roof: take it on</button>' : ''}`;
}

/** A visitor of the day: what you did, and what it brought or cost at the side. */
const deedRow = (d: Deed): string => {
  const sign = (n: number) => (n < 0 ? '−' : '+');
  const fx = [d.stars ? `<b class="${d.stars < 0 ? 'bad' : ''}">${mark('star')}${sign(d.stars)}${Math.abs(d.stars).toFixed(2)}</b>` : '', d.rupees ? `<b class="${d.rupees < 0 ? 'bad' : ''}">${sign(d.rupees)}${rupees(Math.abs(d.rupees))}</b>` : ''].join('');
  return `<p><span>${d.text}</span>${fx}</p>`;
};
/** The kind of day a recipe was found for, such as "Fog" or "Clear, truck convoy". */
const foundDay = (g: Game, day: number, what = 'cup'): string => {
  const event = eventOf(g, day);
  return `The best ${what} for: ${TODAY[weatherFor(day, g.seed)][0].toLowerCase()}${event?.likes.some((v) => v) ? `, ${event.name.toLowerCase()}` : ''}`;
};

/** What the day itself made: the box at night against the morning, leaving out what was bought for the stall or put by. */
const madeToday = (r: Report): number => r.after - r.before + (r.fitted ?? 0) + (r.potted ?? 0) + (r.kameti?.paid ?? 0) - (r.kameti?.got ?? 0);

/** What was wrong with the food today, in a line under what was wrong with the cup. */
function dishLesson(g: Game, day: number): string {
  const page = g.book?.pages[pageKey(weatherFor(day, g.seed), eventOf(g, day)?.id)];
  const bits = sides(g).flatMap((id) => {
    const d = page?.dishes?.[id], sold = id === 'pakora' ? g.report!.pakora : id === 'lassi' ? g.report!.lassi : id === 'pink' ? g.report!.pink : id === 'naan' ? g.report!.naan : g.report!.sides?.[id];
    return sold && d?.clue ? [`${DISHES[id].name}: ${d.clue[1] ? 'less' : 'more'} ${partsOf(id, g.settings)[d.clue[0]]?.name.toLowerCase()}`] : [];
  });
  return bits.length ? `<p class="lesson food">${bits.join(' · ')}</p>` : '';
}

/** Those with a name who wanted another cup than the one they got, with the way to make them their own. */
function ownCups(g: Game): string {
  const off = (g.report!.guests ?? []).filter((c) => c.off > 0 && c.line);
  return off.slice(0, 2).map((c) => {
    const p = PEOPLE[c.who];
    return `<button class="person" data-do="page.${c.who}">${face(c.who)}<span><b>${p.name} wants ${p.woman ? 'her' : 'his'} own cup</b><small>“${c.line}”</small></span></button>`;
  }).join('');
}

/** How the day went. */
function result(v: View): string {
  const g = v.g;
  const r = g.report!, event = eventOf(g, r.day + 1), sky = weatherFor(r.day + 1, g.seed);
  const row = (label: string, value: string, cls = '') => `<div class="row ${cls}"><span>${label}</span><span class="num">${value}</span></div>`;
  const gone = (r.dear ?? 0) + (r.poor ?? 0) + (r.slow ?? 0) + (r.missed ?? 0), made = madeToday(r), stars = r.stars - r.starsBefore;
  const signed = (n: number, text: string) => `${n < 0 ? '−' : '+'}${text}`;
  // how it went, one lesson, and tomorrow. The money and the reasons are behind one tap, and the chapter is on the Goal tab
  return `${away(g)}<h2>${morningOf(g, r.day)} ${r.day} is over</h2>
    <div class="glance"><span>${mark('cup')}sold <b>${r.sold}</b></span><span${gone > r.sold / 2 ? ' class="tight"' : ''}>${mark('gone')}walked off <b>${gone}</b></span><span${made < 0 ? ' class="tight"' : ''}><img class="mark" src="${typeof document === 'undefined' ? '' : coinIcon()}" alt="">made <b>${signed(made, rupees(Math.abs(made)))}</b></span><span${stars < -0.004 ? ' class="tight"' : ''}>${mark('star')}stars <b>${signed(stars, Math.abs(stars).toFixed(2))}</b></span></div>
    ${r.best ? '<p class="goal">The best day yet in your daybook.</p>' : ''}
    ${r.found ? `<div class="found">${mark('cup')}<span><b>Recipe found!</b><small>${foundDay(g, r.day)}. It is in your notebook.</small></span></div>` : ''}
    ${r.dishes?.length ? `<div class="found">${mark('cup')}<span><b>${r.dishes.length > 1 ? 'Recipes' : 'Recipe'} found!</b><small>${foundDay(g, r.day, r.dishes.map((id) => DISHES[id].name.toLowerCase()).join(' and '))}. In your notebook.</small></span></div>` : ''}
    <p class="lesson">${r.advice}</p>
    ${dishLesson(g, r.day)}
    ${r.goal ? `<p class="goal today-goal">${mark('flag')}<span class="sr">${r.goal.met ? 'Goal met: ' : 'Goal not met: '}</span><span>${r.goal.text}</span> <span class="reward">${r.goal.met ? `✓ +${rupees(r.reward ?? 0)}` : 'missed'}</span></p>` : ''}
    <p class="goal today-goal"><img class="mark" src="${typeof document === 'undefined' ? '' : skyIcon(sky)}" alt=""><span>Tomorrow: ${TODAY[sky][0].toLowerCase()}${event ? `, ${event.name.toLowerCase()}` : ''}</span></p>
    ${ownCups(g)}
    ${cards(v)}
    ${r.copy ? `<p class="note story">${r.copy}</p>` : ''}
    ${r.deeds?.length ? `<div class="deeds">${r.deeds.map(deedRow).join('')}</div>` : ''}
    ${r.choices ? `<ul class="choices">${r.choices.map((c) => `<li>${c}</li>`).join('')}</ul>` : ''}
    ${savingRow(g)}
    ${goals(g).every((x) => x.done) ? climb(g) : ''}
    <details class="more" data-more="today"><summary><span>More about today</span><small>Money in and out · who walked off</small></summary><div class="more-body">
    ${lost(r, g.settings.price)}
    <div class="result">
      ${row('Cash box at the start', rupees(r.before))}
      ${r.fitted ? row('Bought for the stall', `− ${rupees(r.fitted)}`) : ''}
      ${r.bought ? row('Bought for the shelf', `− ${rupees(r.bought)}`) : ''}
      ${row('Taken for chai', `+ ${rupees(r.took)}`)}
      ${r.tips ? row('Tips', `+ ${rupees(r.tips)}`) : ''}
      ${r.rusks ? row('Rusks sold', `+ ${rupees(r.rusks)}`) : ''}
      ${r.snacks ? row('Snack packets sold', `+ ${rupees(r.snacks)}`) : ''}
      ${r.spice ? row('For the pot', `− ${rupees(r.spice)}`) : ''}
      ${r.pakora ? row('Pakoray sold', `+ ${rupees(r.pakora)}`) : ''}
      ${r.lassi ? row('Lassi sold', `+ ${rupees(r.lassi)}`) : ''}
      ${r.festival && r.extra ? row(`${festivalById(r.festival).prep?.row ?? ''} sold`, `+ ${rupees(r.extra)}`) : ''}
      ${r.flags ? row('Paper flags sold', `+ ${rupees(r.flags)}`) : ''}
      ${r.home ? row('Sent from Lalamusa', `+ ${rupees(r.home)}`) : ''}
      ${r.pink ? row('Pink chai', `+ ${rupees(r.pink)}`) : ''}
      ${r.naan ? row('Naan', `+ ${rupees(r.naan)}`) : ''}
      ${r.baba ? row('Baba Karam Din’s share', `+ ${rupees(r.baba)}`) : ''}
      ${Object.entries(r.sides ?? {}).map(([id, v]) => row(`${id === 'paratha' ? 'Parathas' : DISHES[id as DishId].name} sold`, `+ ${rupees(v)}`)).join('')}
      ${r.ice ? row('Ice for the matka', `− ${rupees(r.ice)}`) : ''}
      ${r.reward ? row('Goal met', `+ ${rupees(r.reward)}`) : ''}
      ${r.repaid ? row('Paid back by the driver', `+ ${rupees(r.repaid)}`) : ''}
      ${r.trays?.paid ? row('The bazaar paid its account', `+ ${rupees(r.trays.paid)}`) : ''}
      ${r.wedding ? row(`The wedding, ${r.wedding.cups} of ${r.wedding.of} cups`, `${r.wedding.paid < 0 ? '−' : '+'} ${rupees(Math.abs(r.wedding.paid))}`) : ''}
      ${r.advance ? row('Paid back from the advance', `+ ${rupees(r.advance)}`) : ''}
      ${r.other ? row('Today’s choices', `${r.other > 0 ? '+' : '−'} ${rupees(Math.abs(r.other))}`) : ''}
      ${r.power ? row('Electricity', `− ${rupees(r.power)}`) : ''}
      ${r.wire ? row('The neighbour’s wire', `− ${rupees(r.wire)}`) : ''}
      ${r.wage ? row(g.things.includes('bashir') || g.things.includes('guddu') ? 'Wages' : 'Nasreen Apa', `− ${rupees(r.wage)}`) : ''}
      ${row('Gas', `− ${rupees(r.gas)}`)}
      ${r.lent ? row('Udhaar paid back', `− ${rupees(r.lent)}`) : ''}
      ${r.kameti?.paid ? row('Into the kameti', `− ${rupees(r.kameti.paid)}`) : ''}
      ${r.kameti?.got ? row('Your turn at the kameti', `+ ${rupees(r.kameti.got)}`) : ''}
      ${r.potted ? row('Put by in the gullak', `− ${rupees(r.potted)}`) : ''}
      ${row('Cash box now', rupees(r.after), 'total')}
    </div>
    ${r.fams ? `<p class="soft">${familyWords(r.fams)}</p>` : ''}
    ${r.trays?.cups ? `<p class="soft">${cups(r.trays.cups)} went to the bazaar, ${rupees(r.trays.worth)} written down.</p>` : ''}
    ${r.soured && !r.advice.includes('turned overnight') ? `<p class="soft">${amount('milk', r.soured)} of doodh (milk) will turn by morning.</p>` : ''}
    ${(r.guests ?? []).map((c) => (c.line ? `<p>${PEOPLE[c.who].name} had a cup: <span class="quote">“${c.line}”</span></p>` : '')).join('')}
    ${r.drank || r.parched ? `<p class="soft">${r.drank ? `${r.drank} had a glass of cold water.` : ''}${r.parched ? ` ${r.parched} walked on in the heat.` : ''}</p>` : ''}
    ${earnedCard(v)}</div></details>`;
}

export function panelHtml(v: View): string {
  const g = v.g;
  if (g.phase === 'before' && v.moving) return moving(g, v.moving);
  if (g.phase === 'before' && v.visiting && g.home) return homeVisit(g);
  // a choice waiting at the counter is in front of you whichever tab is up
  const front = g.phase === 'open' ? counter(g) : '';
  if (v.reading && g.dada) return front + copyBook(g);
  if (v.person) return front + page(g, v.person);
  if (v.khata) return front + khataPage(g);
  if (v.tab === 'stock') {
    const part = v.stock ?? 'pantry';
    return front + stockTabs(part) + (part === 'market' ? market(v) : pantry(g));
  }
  if (v.tab === 'grow') return front + shop(g, v.shop, v.trying);
  if (v.tab === 'goal') return front + goalTab(g, v.leaf);
  return g.phase === 'before' ? plan(v) : g.phase === 'open' ? running(v) : result(v);
}

/** The one big button, which stays put above the tabs. */
export function actHtml(v: View): string {
  const g = v.g;
  if (taken(v) || g.phase === 'open') return '';
  // somebody's page has its own way out
  if (g.phase === 'done' && v.person) return '';
  if (g.phase === 'done') return `<button class="go" data-do="next">Set up ${morningOf(g, g.day + 1).toLowerCase()} ${g.day + 1}</button>`;
  if (v.tab === 'goal' && !v.person && !v.reading && !v.khata) {
    const action = goalAction(g);
    if (action) return action;
  }
  if (v.tab !== 'today' || v.person || v.reading || v.khata) return '';
  const f = dayForecast(g), { cost, udhaar, cups: made } = stockQuote(g), brings = Math.min(f.takings, Math.round((made * g.settings.price) / 10) * 10) + Math.round((f.food * Math.min(1, made / Math.max(1, f.cups))) / 10) * 10, stocking = cost > 0 || udhaar > 0, sure = provenToday(g);
  const bits = [
    ...(udhaar > 0 ? [`${cups(UDHAAR_CUPS)} on udhaar`] : []),
    ...(cost > 0 ? [`${rupees(cost)} to stock`] : []),
    `${sure ? 'About' : 'Up to'} ${rupees(brings)} taken`,
    Math.abs(f.stars) < 0.005 ? 'Stars hold' : `Stars ${f.stars > 0 ? (sure ? '+' : 'up to +') : '−'}${Math.abs(f.stars).toFixed(2)}`,
  ];
  const under = v.looking ? '' : `<small>${bits.join(' · ')}</small>`;
  return `${shortNote(g)}<button class="go" data-do="open"${v.looking ? ' disabled' : ''}>${v.looking ? 'Looking for your stall…' : stocking ? 'Stock up & open' : 'Open the stall'}${under}</button>`;
}

/** What the last tab of the row reads just now: Plan before opening, Today while open, Result when done. */
export const tabName = (g: Game): string => (g.phase === 'before' ? 'Plan' : g.phase === 'open' ? 'Today' : 'Result');

/** Plan, stock, shop and goal, with a dot on whichever has something waiting. */
export function tabsHtml(v: View): string {
  const g = v.g;
  if (taken(v)) return '';
  const dot: Partial<Record<Tab, boolean>> = {
    today: g.phase === 'open' && v.tab !== 'today' && !!asked(g),
    stock: g.phase === 'before' && !!shortages(g),
    grow: g.phase === 'before' && wares(g).some((w) => w.state === 'buy' && w.price! <= g.cash),
    goal: ripe(g),
  };
  const names: [Tab, string][] = [['today', tabName(g)], ['stock', 'Stock'], ['grow', 'Shop'], ['goal', 'Goal']];
  return names.map(([id, name]) => `<button data-tab="${id}" aria-current="${v.tab === id}"${dot[id] ? ' class="new"' : ''}>${name}</button>`).join('');
}

/** Those who did not get a cup, by what sent them off, the most first. */
type LostWhy = 'dear' | 'poor' | 'slow' | 'out';
const LOST_LABEL: Record<LostWhy, string> = { dear: 'Too expensive for them', poor: 'Didn’t like the chai', slow: 'The line was too long', out: 'The chai ran out' };
const LOST_LINES: Record<LostWhy, readonly string[]> = { dear: DEAR_LINES, poor: POOR_CUP_LINES, slow: WAIT_LINES, out: SOLD_OUT_LINES };
const walked = (dear: number, poor: number, slow: number, out: number): [LostWhy, string, number][] =>
  ([['dear', dear], ['poor', poor], ['slow', slow], ['out', out]] as [LostWhy, number][])
    .filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([why, n]) => [why, LOST_LABEL[why], n]);
const lostLine = (why: LostWhy, day: number, price: number): string => {
  const pool = LOST_LINES[why].filter((line) => !line.includes('{aaun'));
  return pool[Math.abs(day + price) % pool.length].replace(/\{p\}/g, String(price));
};
function lost(r: Report, price: number): string {
  const why = walked(r.dear ?? 0, r.poor ?? 0, r.slow ?? 0, r.missed ?? 0);
  if (!why.length) return '';
  const most = Math.max(r.sold, ...why.map(([, , n]) => n));
  const line = lostLine(why[0][0], r.day, price);
  return `<div class="lost"><h3>Who bought and who left</h3>${[['Had a cup', r.sold] as const, ...why.map(([, label, n]) => [label, n] as const)].map(([label, n], i) => `<span>${label}</span><i class="${i ? 'bad' : ''}" style="--w:${Math.round((n / most) * 100)}%"></i><b>${n}</b>`).join('')}<p class="quote">“${line}”</p></div>`;
}

/** What will run out first while the stall is open; nothing when there is enough. */
function lacking(g: Game): string {
  const s = g.phase === 'open' ? shortages(g) : null;
  if (!s) return '';
  const [least] = [...s.goods].sort((x, y) => x.for - y.for);
  if (least) return least.for ? `${GOODS[least.good].name} will run out after ${cups(least.for)}.` : `Out of ${GOODS[least.good].name.toLowerCase()}.`;
  const jar = s.extras[0], name = EXTRAS[jar.id].name;
  return jar.have ? `${name}: only ${jar.have} left.` : `Out of ${name.toLowerCase()}.`;
}
/** What will still be short once the big button has stocked up: said only when the money does not stretch to it. */
function shortNote(g: Game): string {
  if (g.phase !== 'before') return '';
  const need = likelyCups(g), can = stockQuote(g).cups, pot = g.settings.masala ?? [];
  const none = jarsLeft(g).filter((id) => pot.includes(id as Spice) && !larderNow(g)[id]).map((id) => EXTRAS[id].name.toLowerCase());
  const text = can < need ? `You can only afford ${cups(can)} today. About ${need} may want one.` : none.length ? `You can’t afford any ${none.join(' or ')} for the pot.` : '';
  return text ? `<div class="note short-note" role="status"><p>${text}</p></div>` : '';
}

/** The choice waiting at the counter, if there is one. */
function counter(g: Game): string {
  const a = asked(g);
  if (!a) return '';
  return `<div class="note choice" role="group" aria-label="A choice"><p>${a.ask}</p><div class="pair"><button class="pack" data-do="say-yes" data-live="say-yes">${a.yes}</button><button class="pack" data-do="say-no">${a.no}</button></div><p class="soft" data-live="cant"></p></div>`;
}

/** What the runner brings and what it costs, the tenth he keeps already in it. The Market says who goes and why it is dearer. */
export const fetchWords = (offer: { cost: number; cups: number; left: number }): string => {
  const more = Math.max(1, offer.cups - offer.left);
  return `Send for ${more} more ${more === 1 ? 'cup' : 'cups'} · ${rupees(offer.cost)}`;
};
const PLAIN: Record<Good, string> = { milk: 'doodh', patti: 'patti', sugar: 'cheeni', gur: 'gur' };

/** The numbers that move while the stall is open, changed in place so buttons under a thumb stay put. */
export function updateLive(root: HTMLElement, g: Game): void {
  const m: Morning = g.morning!;
  const set = (name: string, text: string) => { const el = root.querySelector<HTMLElement>(`[data-live="${name}"]`); if (el && el.textContent !== text) el.textContent = text; };
  set('clock', m.time >= spanOf(m) ? 'Last cups' : clock(m, eveningOf(g)));
  set('sold', `${cups(m.tally.sold)} · ${rupees(m.tally.took + m.tally.tips)}`);
  const left = cupsFrom(m.shelf, m.settings.recipe, m.settings.sweet);
  // the tile says the shelf is low by its colour, and names what has run out; no sentence says it again
  const low = shortages(g);
  set('pour-word', m.soldOut ? `no ${PLAIN[m.soldOut.good]} left` : 'can pour');
  set('pour-n', m.soldOut ? '' : `${left}`);
  root.querySelector('[data-live="pour"]')?.classList.toggle('tight', !!(m.soldOut || low?.goods.length));
  set('dishes', dishesLeft(g));
  const lack = root.querySelector('[data-do="done-changing"]') || !low?.goods.length ? lacking(g) : '';
  root.querySelectorAll<HTMLElement>('[data-live="short"]').forEach((el) => { if (el.textContent !== lack) el.textContent = lack; });
  const why = walked(m.tally.tooDear, m.tally.poorCup, m.tally.gaveUp, m.tally.missed), all = why.reduce((a, [, , n]) => a + n, 0);
  // a reason is named only when it is clearly the main one, so one or two people never put the price in front of the player
    const clear = why[0] && why[0][2] >= 3 && why[0][2] > (why[1]?.[2] ?? 0);
    set('gone-n', `${all}`);
    set('lost', clear ? `Why they walked off: ${why[0][1].toLowerCase()}.` : '');
  const offer = fetchOffer(g), fetch = root.querySelector<HTMLElement>('[data-live="fetch"]');
  if (fetch) {
    const away = g.phase === 'open' && !!m.fetch;
    fetch.hidden = !offer && !away;
    (fetch as HTMLButtonElement).disabled = away;
    if (away) {
      set('fetch', 'More is on its way…');
    } else if (offer) set('fetch', fetchWords(offer));
  }
  if (m.thirsty !== undefined) {
    set('ice', m.ice ? `Cold water in the matka for ${m.ice} more.` : m.tally.parched ? `No ice left. ${m.tally.parched} walked on in the heat.` : 'No ice in the matka.');
    const more = root.querySelector<HTMLElement>('[data-live="ice-more"]');
    if (more) {
      more.hidden = !iceOffer(g) || cashNow(g) - m.tally.sold * m.perks.gas < icePrice(g);
      if (!more.hidden) set('ice-more', `Send for ice · ${rupees(icePrice(g))}`);
    }
  }
  if (m.goal) set('goal', goalSoFar(m));
  const yes = root.querySelector<HTMLButtonElement>('[data-live="say-yes"]');
  if (yes) {
    const cant = asked(g)?.cant ?? '';
    yes.disabled = !!cant;
    set('cant', cant);
  }
  const saved = root.querySelector<HTMLElement>('[data-live="save-pct"]'), sv = saved && saving(g);
  if (saved && sv && sv.ware.price !== undefined) {
    const text = savedWords(g, sv.ware.price);
    if (saved.textContent !== text) saved.textContent = text;
    // a big purchase has its own bar and words, which move with the button
    const card = saved.closest('.ware.big'), share = savingShare(g, sv.ware.price);
    if (card) {
      card.querySelector<HTMLElement>('.bar i')!.style.width = `${share}%`;
      card.querySelector('[data-share]')!.textContent = `You have ${share}% of ${rupees(sv.ware.price)}`;
    }
  }
  const bar = root.querySelector<HTMLElement>('[data-live="bar"]');
  if (bar) bar.style.width = `${Math.min(100, (m.time / spanOf(m)) * 100)}%`;
}
