import Phaser from 'phaser';
import { answerBaba, answerSacks, babaStage } from './rules/baba.ts';
import { earnedToday } from './rules/earned.ts';
import { wireOf } from './rules/power.ts';
import { WORDS } from './content/baba.ts';
import { BABA_LOOK, BASHIR, COOK, GUDDU } from './views/street.ts';
import type { Look } from './views/paint/people.ts';
import { paintTv } from './screens/tv.ts';
import { fromPage } from './rules/notebook.ts';
import './screens/style.css';
import { DAY, EXTRAS, PRICE, THINGS } from './content/economy.ts';
import { PIECES } from './content/decor.ts';
import { PARTS } from './rules/cup.ts';
import { portrait } from './views/portrait.ts';
import { saveFor, saving, tryFocus, wares, type Group } from './rules/shop.ts';
import { coinIcon, skyIcon } from './screens/icons.ts';
import { pageToday, townSize, buyingPrices, extraPrice, answerVisit, asked as atCounter, buyLook, borrow, buy, buyThing, cashNow, change, comeBack, likelyCups, newGame, nextDay, stockAndOpen, run, topUp, weatherOf, type Game, answer, setCup, getReady, fetchMore, shutUp, buyIce, fetchIce, iceDay, buyMore, leavesTooLittle, leavesTooLittleAt, shelfNow, larderNow, advanceChapter, eveningOf, eventOf, managers, move, payPart, type Manager } from './rules/game.ts';
import { TAKE, type Spot } from './content/cities.ts';
import { festivalOn, seasonOf, mandiOn } from './rules/calendar.ts';
import { beat, choose, duel, feastsOf, ownGoat, rivalFor } from './rules/feasts.ts';
import { PEOPLE, type Who } from './content/characters.ts';
import { potWith, type BrewId, type Spice, type ThingId } from './rules/things.ts';
import { cardOf, lessonOn } from './rules/people.ts';
import type { Recipe } from './rules/cup.ts';
import { paintFinePerson } from './views/paint/fine/people.ts';
import { SPRITE } from './views/paint/people.ts';
import { advance, fullShelf, greet, openMorning, type Happening, type Morning } from './rules/morning.ts';
import { atHome, buyForHome, visit } from './rules/home.ts';
import { guestsFor } from './rules/people.ts';
import { inUse, perksOf } from './rules/things.ts';
import { packPrices, stepPrices, GOOD_IDS, amount, cupGoods, type Sweet } from './rules/stock.ts';
import { looks, putUp } from './rules/decor.ts';
import { openParcel, readLetter, writePage, canMake } from './rules/dada.ts';
import { LETTER, PAGES } from './content/dada.ts';
import { paintCopy } from './views/paint/copy.js';
import { calls, trainAt } from './views/daylight.ts';
import type { DecorKind } from './content/decor.ts';
import { Sound, SOUND_KEY, TUNE_NAMES } from './sound/sound.ts';
import type { Mood } from './sound/music.ts';
import type { Good } from './rules/stock.ts';
import { spanOf } from './rules/day.ts';
import { jarsShown, keeps, type Extra } from './rules/larder.ts';
import { paintPlace } from './views/paint/place.js';
import { CREW_LINES } from './content/lines.ts';
import { CREW_IDS, SAY, STANDS, STORIES, type Crew } from './content/crew.ts';
import type { ShopId } from './content/bazaar.ts';
import { setTray } from './rules/bazaar.ts';
import { weekday } from './rules/week.ts';
import { join, myTurn, swap } from './rules/kameti.ts';
import { breakPot, setShare, takeOut } from './rules/gullak.ts';
import { build, grown, openWork } from './rules/town.ts';
import { canCarry, degToday, setDeg } from './rules/shadi.ts';
import { feastWith } from './rules/feastfood.ts';
import { askWith, serves } from './rules/sides.ts';
import type { FeastFoodId } from './content/feastfood.ts';
import type { PlateId, WorkId } from './content/town.ts';
import { giveDay, handOf, hear as hearOut, hiredCrew, isOff } from './rules/crew.ts';
import type { Weather } from './rules/weather.ts';
import { KEY, cloudDoc, parse, pasteStall, readLocal, stallText, syncCloud, writeLocal } from './save.ts';
import { TODAY, actHtml, panelHtml, setCooking, tabName, tabsHtml, updateLive, type PlanTab, type StockTab, type Tab, type View, inAisle, type Aisle } from './screens/panel.ts';
import { DISHES } from './content/dishes.ts';
import { dishWith, plainKind, type DishId, type Kinded } from './rules/dishes.ts';
import { CART_ROOM, ROOM, SMALLEST } from './views/layout.ts';
import { Street, type Focus } from './views/street.ts';
import { zoomHtml, type Thing, type OnStreet } from './screens/zoom.ts';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const app = $('app'), panel = $('panel'), scene = $('scene'), over = $('over'), act = $('act'), tabs = $('tabs');

// What the player has, as it was left.
const fresh = () => newGame(Math.floor(Math.random() * 1e9), Date.now());
const saved = readLocal(localStorage);
let g: Game = saved && saved !== 'newer' ? saved : fresh();
/** A day and weather picked by the checks, so screenshots show what they say they do. */
let forced: { day: number; weather: Weather } | null = null;
const shownWeather = (): Weather => (forced && forced.day === g.day ? forced.weather : weatherOf(g));
/** A save from a newer version of the game is left alone: nothing is written over it. */
const tooNew = saved === 'newer';
let aisle: Aisle = 'chai', stockPart: StockTab = 'pantry';
let tab: Tab = 'today', plan: PlanTab = 'recipe', shop: Group = 'stall', trying: string | null = null, reading = false, changing = false, closing = false, erasing = false;
let person: Who | null = null;
let khataOpen = false;
let moving: View['moving'] = null;
/** While looking in on the first stall: its morning, watched and not counted. */
let visiting: Morning | null = null;
let said: View['said'] = null;
/** The unread story opened to be read, if one is. */
let story: Who | null = null;
/** How many pages back the daybook is open. */
let leaf = 0;
/** The size of kameti place picked, before a slip is drawn. */
let slip: number | null = null;
// what earned the day's money is kept for the day it was worked out for
let worked: { day: number; list: View['earned'] } | null = null;
/** With nothing kept in this browser, the other copy is waited for before a new stall is begun. */
let looking = !saved;
let changedAt = 0;
comeBack(g, Date.now());

// ---- what is heard. It is a choice of this device, kept apart from the stall
const sound = new Sound(localStorage.getItem(SOUND_KEY), (text) => localStorage.setItem(SOUND_KEY, text));
/** How far through the day it is: 0 while setting up, 1 once it is over. */
const passed = (): number => (g.morning ? Math.min(1, g.morning.time / spanOf(g.morning)) : 0);
const shuts = (): number => g.morning?.until ?? (g.morning ? 12 : 19);
let trainHeard = false;
/** The tune and the sounds from round about move on with the hours. */
function hear(): void {
  sound.follow(mood());
  if (visiting) return;
  const k = passed();
  sound.around(calls(k, shownWeather(), eveningOf(g), shuts()));
  const train = g.phase === 'open' && !g.city && trainAt(k) !== null;
  if (train && !trainHeard) sound.whistle();
  trainHeard = train;
}
/** The tune for what is going on: a fair, rain on the roof, lamps lit, or an ordinary morning. */
function mood(): Mood {
  const sky = shownWeather(), on = festivalOn(g.day), event = eventOf(g)?.id;
  const fair = (on && on.festival.id !== 'ramzan') || (on?.festival.id === 'ramzan' && on.n === 6) || event === 'cricket' || event === 'shaadi' || event === 'convoy';
  if (!visiting && g.phase === 'open' && fair) return 'mela';
  if (sky === 'rain') return 'rain';
  if (!visiting && eveningOf(g)) return 'night';
  // the tune turns over with the hours: first light, the busy middle and the heat of noon
  const k = passed();
  return visiting ? 'day' : k < 0.24 ? 'dawn' : k < 0.66 ? 'day' : 'noon';
}
function newerBox(): void {
  const box = document.createElement('div');
  box.id = 'toonew';
  box.setAttribute('role', 'alertdialog');
  box.setAttribute('aria-modal', 'true');
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = '<h3>Saved stall is from a newer game</h3><p>This browser has a stall saved by a newer version of Chai Dhaba 2. It has been left as it was. Reload to open the game again, or open the newer link to carry on with this stall.</p>';
  const again = document.createElement('button');
  again.textContent = 'Reload';
  again.addEventListener('click', () => location.reload());
  card.append(again);
  box.append(card);
  document.body.append(box);
}
async function putClipboard(text: string, area?: HTMLTextAreaElement): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    if (!area) return false;
    area.focus();
    area.select();
    try {
      return document.execCommand('copy');
    } catch {
      return false;
    }
  }
}
async function copyStall(): Promise<void> {
  const text = stallText(mine ?? g);
  if (await putClipboard(text)) {
    sound.play('coin');
    toast('Stall copied. Paste it on your other device.');
    return;
  }
  stallBox('copy', 'The text below is your whole stall. Copy it and paste it on your other device.');
}
function stallBox(mode: 'copy' | 'paste', noteText = ''): void {
  document.getElementById('stallbox')?.remove();
  const box = document.createElement('div');
  box.id = 'stallbox';
  const copying = mode === 'copy';
  box.innerHTML = `<div class="card"><h3>${copying ? 'Copy my stall' : 'Paste a stall'}</h3>
    <p class="soft">${copying
      ? 'This text is your whole stall. Copy it and paste it on your other phone or computer.'
      : 'Paste the text you copied on your other phone or computer. The stall will carry on here as it was.'}</p>
    <textarea id="stalltext" rows="8" spellcheck="false" autocapitalize="off" autocomplete="off"${copying ? ' readonly' : ''}></textarea>
    <p class="stallnote" role="status"></p>
    <button data-stall="${copying ? 'copy' : 'use'}">${copying ? 'Copy text' : 'Use this stall'}</button>
    <button class="quiet" data-stall="close">Back to the stall</button></div>`;
  const area = box.querySelector<HTMLTextAreaElement>('#stalltext')!;
  const note = box.querySelector<HTMLElement>('.stallnote')!;
  area.value = copying ? stallText(mine ?? g) : '';
  note.textContent = noteText;
  if (copying) {
    area.addEventListener('focus', () => area.select());
    area.select();
  } else {
    area.focus();
    void (async () => {
      try {
        const t = await navigator.clipboard.readText();
        if (!area.value && t) {
          area.value = t;
          note.textContent = 'Pasted from the clipboard. Tap Use this stall.';
        }
      } catch {
        // the player can paste it into the box by hand
      }
    })();
  }
  box.addEventListener('click', (e) => {
    const hit = (e.target as Element).closest<HTMLElement>('[data-stall]');
    if (!hit) {
      if (e.target === box) box.remove();
      return;
    }
    const deed = hit.dataset.stall;
    if (deed === 'close') {
      box.remove();
      return;
    }
    if (deed === 'copy') {
      void putClipboard(area.value, area).then((ok) => {
        note.textContent = ok ? 'Copied. Paste it on your other device.' : 'Select the text and copy it by hand.';
        if (ok) sound.play('coin');
      });
      return;
    }
    if (deed === 'use') {
      const got = pasteStall(area.value, mine ?? g);
      if (got === 'newer') {
        note.textContent = 'That stall is from a newer version of the game. Open the newer version to use it.';
        return;
      }
      if (!got) {
        note.textContent = 'That is not a saved stall. Paste the whole text from the first { to the last }.';
        return;
      }
      if (mine) {
        mine = null;
        document.body.classList.remove('practising');
      }
      box.remove();
      adopt(got);
      save();
      sound.play('coin');
      toast('Stall pasted. It is yours here now.');
    }
  });
  document.body.append(box);
}
function soundBox(): void {
  document.getElementById('soundbox')?.remove();
  const box = document.createElement('div');
  box.id = 'soundbox';
  const radio = g.things.includes('radio'), w = sound.wishes;
  const opt = (what: string, title: string, sub: string, on: boolean) => `<button class="opt" role="switch" aria-checked="${on}" data-sound="${what}"><span>${title}<small>${sub}</small></span><span class="sw"></span></button>`;
  const chip = (what: string, label: string, on: boolean, says = '') => `<button data-sound="${what}" class="${on ? 'on' : ''}" aria-pressed="${on}">${label}${says ? `<small>${says}</small>` : ''}</button>`;
  const trial = opt('practice', 'Practice dhaba', mine ? 'You are in the copy. A day lasts one minute, and nothing here is kept.' : 'A copy of your dhaba where a day lasts one minute. Try anything: nothing in it counts.', !!mine);
  const tunes = radio ? `<h3>The radio</h3><div class="chips">${chip('tune:', 'Follow the day', !w.tune)}${TUNE_NAMES.map((t) => chip(`tune:${t.id}`, t.name, w.tune === t.id, t.says)).join('')}</div>` : '';
  const moving = '<h3>My stall</h3><button class="opt" data-sound="copy-stall"><span>Copy my stall<small>Take it to another device or link</small></span><b>Copy</b></button><button class="opt" data-sound="paste-stall"><span>Paste a stall<small>Bring a copied stall here</small></span><b>Paste</b></button>';
  if (erasing) {
    box.innerHTML = `<div class="card"><h2>Start over?</h2><p class="soft">Your stall is erased. There is no way back.</p><button class="quiet danger" data-do="erase-yes">Erase it and start again</button><button class="go" data-do="keep">Keep my stall</button></div>`;
  } else {
    box.innerHTML = `<div class="card"><h2>Settings</h2>
      ${opt('music', 'Music', radio ? 'Plays what the radio is set to' : 'Rubab, bansuri, santoor and dhol', w.music)}
      ${opt('effects', 'Stall noises', 'Coins, bells and taps', w.effects)}
      ${tunes}${moving}${trial}
      ${mine ? '' : '<button class="quiet" data-do="erase">Start over</button>'}
      <button class="go" data-sound="close">Back to the stall</button></div>`;
  }
  box.addEventListener('click', (e) => {
    const what = (e.target as Element).closest<HTMLElement>('[data-sound]')?.dataset.sound;
    const deed = (e.target as Element).closest<HTMLElement>('[data-do]')?.dataset.do;
    if (deed) {
      press(e);
      // a tap too soon after the last is let go by, and the question stays
      return deed === 'erase-yes' && !erasing ? box.remove() : soundBox();
    }
    if (what === 'close' || e.target === box) { erasing = false; return box.remove(); }
    if (what === 'copy-stall') { box.remove(); erasing = false; sound.wake(); void copyStall(); return; }
    if (what === 'paste-stall') { box.remove(); erasing = false; sound.wake(); return stallBox('paste'); }
    if (what === 'practice') { box.remove(); erasing = false; return practise(!mine); }
    if (!what) return;
    sound.wake();
    if (what === 'music') sound.set({ music: !sound.wishes.music });
    else if (what === 'effects') sound.set({ effects: !sound.wishes.effects });
    else if (what.startsWith('tune:')) { sound.set({ tune: (what.slice(5) || null) as Mood | null }); sound.play('dial'); }
    else sound.play('tap');
    soundBox();
  });
  document.body.append(box);
}
$('soundbtn').addEventListener('click', () => { if (tooNew) return; sound.wake(); erasing = false; soundBox(); });
if (tooNew) newerBox();
for (const kind of ['pointerdown', 'keydown']) addEventListener(kind, () => sound.wake(), { capture: true });
addEventListener('visibilitychange', () => sound.tend());

/** On a wide screen the menus are a card on the picture, which can be folded down to its tabs. */
const wide = matchMedia('(min-width: 820px)');
let folded = false, covered = 0;
wide.addEventListener('change', () => { folded = false; render(); });

($('coin') as HTMLImageElement).src = coinIcon();
const street = new Street();
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: 195,
  height: 180,
  pixelArt: true,
  banner: false,
  audio: { noAudio: true },
  // Phaser takes no input: taps are read by the page. Left on, it swallows the tap on a touch screen
  input: { mouse: false, touch: false, keyboard: false, gamepad: false },
  scale: { mode: Phaser.Scale.NONE },
  scene: street,
});

// ---- the picture keeps whole pixels: each picture pixel is the same whole number of screen pixels
let zoom = 1;
/** How much of the street's height must fit: a hall upstairs needs more, so it is seen from a little further off. */
let tallest: number = SMALLEST.h;
const headroom = (): number => ((visiting ? g.home!.things : g.things).includes('hall') ? 156 : SMALLEST.h);
/** Whether Baba Karam Din's cart is on the street, which the picture makes room for. */
const carted = (): boolean => { const stage = visiting ? null : babaStage(g); return stage === 'here' || stage === 'waiting'; };
let madeWay = false;
function fit(): void {
  tallest = headroom();
  madeWay = carted();
  const { clientWidth: cw, clientHeight: ch } = scene;
  if (!cw || !ch) return;
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  // on a computer the menus lie over the right of the picture: the stall and its queue are set in what is left
  covered = wide.matches && !folded ? $('dock').offsetWidth + 16 : 0;
  // Baba's cart needs CART_ROOM across; on a phone that means a slightly wider picture than the bare stall, so the
  // cart is not cut off at the right edge (with the menu card open the card already takes its side into account)
  const across = covered ? (madeWay ? CART_ROOM : ROOM) : (madeWay ? CART_ROOM : SMALLEST.w);
  const px = Math.max(1, Math.floor(Math.min(((cw - covered) * dpr) / across, (ch * dpr) / tallest)));
  const w = Math.ceil((cw * dpr) / px), h = Math.ceil((ch * dpr) / px);
  // the canvas has as many pixels as the screen, so that what is seen from near can be drawn finer
  zoom = 1 / dpr;
  // zoom goes last: Phaser's resize leaves the old size on screen when the new zoom is exactly 1
  const resized = game.scale.width !== w * px || game.scale.height !== h * px || game.scale.zoom !== zoom;
  if (resized) {
    game.scale.resize(w * px, h * px);
    game.scale.setZoom(zoom);
  }
  street.fit(w, h, px, dpr, Math.round((covered * dpr) / px), madeWay);
  // a resized canvas is empty until it is drawn on again, and on a phone that shows as a blank flash:
  // draw it now, before the screen is next shown
  if (resized && game.loop.running) game.step(performance.now(), 0);
}
new ResizeObserver(fit).observe(scene);
game.events.once(Phaser.Core.Events.READY, fit);

// ---- screens
/** Which of the Plan's two numbers is opened up. */
let why: View['why'] = null;
const view = (): View => ({ g, tab, plan, stock: stockPart, shop, aisle, trying, reading, changing, closing, erasing, why, looking, person, khata: khataOpen, said, story, leaf, slip, moving, visiting: !!visiting, hurry: hurry && held < 0, earned: worked && worked.day === g.day && g.phase === 'done' ? worked.list : null });

function hud(): void {
  const text = `Rs ${cashNow(g).toLocaleString('en-PK')}`;
  if ($('money').textContent !== text) $('money').textContent = text;
  // the sky and the day, on a chip over the picture
  const sky = shownWeather(), chip = `${g.day} ${sky}${mine ? ' practice' : ''}`;
  if ($('today').dataset.v !== chip) {
    $('today').dataset.v = chip;
    $('today').innerHTML = `<img src="${skyIcon(sky)}" alt=""><b>Day ${g.day}</b><span>${weekday(g.day).name} · ${TODAY[sky][0]}</span>${mine ? '<em>Practice</em>' : ''}`;
  }
  const stars = g.stars.toFixed(2);
  if ($('stars').dataset.v !== stars) {
    $('stars').dataset.v = stars;
    $('stars').setAttribute('aria-label', `${g.stars.toFixed(1)} of 5 stars`);
    $('stars').innerHTML = [0, 1, 2, 3, 4].map((i) => `<i style="--f:${Math.round(Math.min(1, Math.max(0, g.stars - i)) * 100)}%"></i>`).join('');
  }
}

/** Brings the picture into step with the game. */
/** A morning at the old stall as it goes on without you: the same road and weather, its own things and friends. */
function homeMorning(): Morning {
  const home = g.home!;
  const m = openMorning(g.seed + g.day * 7 + 1, { stars: home.stars, weather: weatherOf(g), shelf: fullShelf(), step: stepPrices(packPrices(g.day, g.seed)), perks: perksOf(inUse(home.things, weatherOf(g))), weekday: g.day, served: home.served ?? 0 }, g.settings, [], guestsFor(home.people, g.day, g.seed, home.since));
  advance(m, 45);
  return m;
}

/** Whether there is ice beside the matka just now. */
const iced = (): boolean => (g.phase === 'open' ? !!g.morning?.ice : g.phase === 'before' && !!g.ice && iceDay(g));

/** What the town's works have put by the road, as the picture is told of them. The trees are drawn as they grow. */
const standing = (): string[] => [
  ...Object.keys(g.works?.done ?? {}).map((id) => (id === 'shajar' ? `work:shajar:${Math.round(grown(g) * 5) * 2}` : `work:${id}`)),
  ...(g.works?.on ? [`bricks:${g.works.on}`] : []),
  ...(g.works?.ready ? [`bricks:${g.works.ready}`] : []),
];

/** The dishes chalked on the big slate by the road, once there is one. */
const boardOf = (things: readonly string[]): string[] | null => (things.includes('slate2') ? serves(things) : null);

/** The street as the old stall has it. */
function showHome(): void {
  const home = g.home!, fest = festivalOn(g.day)?.festival.id ?? null;
  street.morning = visiting;
  street.plain = true;
  street.setDay(weatherOf(g), seasonOf(g.day).crop, fest, false, 'lalamusa', fest === 'ramzan', null, [...(home.pet ? ['goat'] : []), ...standing()]);
  street.setThings(home.things, looks(home));
  if (headroom() !== tallest || carted() !== madeWay) fit();
  street.setSlate(home.things.includes('slate') ? g.settings.price : null, boardOf(home.things));
  street.setIce(false);
  street.setLesson(lessonOn(home.people) && !['rain', 'dust'].includes(weatherOf(g)) && fest !== 'ramzan', home.people.amma.met > 0);
}

/** The things on the street, with Baba Karam Din's cart among them once he has come. */
const withCart = (things: readonly string[]): string[] => {
  const stage = babaStage(g);
  return stage === 'here' ? [...things, `thela:${seasonOf(g.day).id}`] : stage === 'waiting' ? [...things, 'thela:cover'] : [...things];
};

function show(): void {
  sound.follow(mood());
  if (visiting) return showHome();
  street.morning = g.morning;
  const on = festivalOn(g.day);
  const feasts = feastsOf(g), props = [
    ownGoat(g) || feasts.pet ? 'goat' : '',
    mandiOn(g.day) && !ownGoat(g) ? 'mandi' : '',
    feasts.done.table ? 'table' : '',
    on?.festival.id === 'eid' ? 'balloons' : '',
    feasts.done.flag ? `flag-${feasts.done.flag}` : '',
    ...(g.city ? [] : standing()),
  ].filter(Boolean);
  street.setDay(shownWeather(), seasonOf(g.day).crop, on?.festival.id ?? null, g.ready === g.day || !!feasts.flags, g.city ?? 'lalamusa', eveningOf(g), eventOf(g)?.id ?? null, props, townSize(g));
  // the colours are seen as they are while the stall is being chosen for, and a thing tried on stands there for now
  const choosing = tab === 'grow' && g.phase === 'before';
  street.plain = choosing;
  street.dark = wireOf(g.things, g.wire).resting === 'bulbs';
  street.setAway(hiredCrew(g).filter((id) => isOff(g, id)));
  const tried = choosing && trying ? wares(g).find((w) => w.id === trying) : undefined;
  street.setThings(withCart(tried?.of === 'thing' ? [...g.things, tried.id] : g.things), tried?.of === 'piece' ? { ...looks(g), [tried.kind!]: tried.id } : looks(g));
  if (headroom() !== tallest || carted() !== madeWay) fit();
  street.setSlate(g.things.includes('slate') ? g.settings.price : null, boardOf(tried?.of === 'thing' ? [...g.things, tried.id] : g.things));
  street.setIce(iced());
  street.setJars(jars());
  // nobody holds a class out in the rain or a dust storm, or at iftar
  street.setLesson(lessonOn(g.people) && !['rain', 'dust'].includes(weatherOf(g)) && on?.festival.id !== 'ramzan', g.people.amma.met > 0);
}

/** A picture from Dada's copy: the parcel, a page for one weather, or a part of the letter. */
// how much of each thing makes a full heap in the picture of the shelf
const FULL = { milk: 200, patti: 250, sugar: 170, gur: 170 } as const;
// the grocer, head and shoulders, drawn as finely as the people on the street
let keeper: HTMLCanvasElement | null = null;
function keeperFace(): HTMLCanvasElement {
  if (keeper) return keeper;
  const d = 3, whole = paintFinePerson({ skin: '#8d5633', top: '#e9e2cf', vest: '#3d4a6b', beard: true, grey: true, hat: 3 }, 'stand', d);
  keeper = document.createElement('canvas');
  keeper.width = keeper.height = 24 * d;
  keeper.getContext('2d')!.drawImage(whole, (SPRITE.footX - 12) * d, (SPRITE.footY - 35) * d, 24 * d, 24 * d, 0, 0, 24 * d, 24 * d);
  return keeper;
}
function paintPicture(el: HTMLCanvasElement, what: string): void {
  const c = el.getContext('2d')!, [kind, which] = what.split('.');
  if (kind === 'market' || kind === 'shelf') {
    const market = kind === 'market', prices = buyingPrices(g), shelf = shelfNow(g), jars = larderNow(g);
    // a full heap is what a busy morning gets through
    const wares = [
      // the market shows the part that is up, and your own shelf everything
      ...GOOD_IDS.filter((id) => (!which || which === 'chai') && (id !== 'gur' || g.things.includes('gur'))).map((id) => ({ id, full: market ? 1 : shelf[id] / FULL[id], tag: market ? `RS ${prices[id]}` : amount(id, shelf[id]).toUpperCase(), low: !market && shelf[id] < (g.settings.recipe[cupGoods(g.settings.sweet).indexOf(id)] ?? 0) })),
      ...(which && market ? inAisle(g, which as Aisle) : keeps(g.things)).map((id) => { const have = jars[id] ?? 0; return { id, full: market ? 1 : have / EXTRAS[id].pack, tag: market ? `RS ${extraPrice(g, id)}` : have ? String(have) : 'NONE', low: !market && !have }; }),
    ];
    paintPlace(el, { market, wares, keeper: market ? keeperFace() : null, built: g.things.includes('store'), cold: g.things.includes('fridge') });
    return;
  }
  if (kind === 'page') {
    const sky = which as Weather;
    paintCopy(c, { scene: sky, pair: [PAGES[sky].sweet ?? PAGES[sky].masala[0]], done: !!g.dada?.done.includes(sky) });
  } else if (kind === 'letter') paintCopy(c, { scene: Number(which), t: 1 });
  else paintCopy(c, { scene: kind as 'parcel' | 'last' });
}

/** The pictures in the shop, a few in each frame so that the list is up at once. */
let painting = 0;
function paintWares(): void {
  cancelAnimationFrame(painting);
  const waiting = [...panel.querySelectorAll<HTMLCanvasElement>('canvas[data-ware]')];
  const some = () => {
    const from = performance.now();
    while (waiting.length && performance.now() - from < 12) {
      const el = waiting.shift()!;
      // nothing to see of it at the stall: no picture, and no looking at it there
      if (!portrait(el, el.dataset.ware!)) { el.classList.add('unseen'); el.closest('.ware')?.querySelector('[data-try]')?.remove(); }
    }
    if (waiting.length) painting = requestAnimationFrame(some);
  };
  some();
}

let shownPhase = '';
function render(): void {
  // what was said about the moment before goes with it
  if (g.phase !== shownPhase) { document.getElementById('toast')?.remove(); shownPhase = g.phase; }
  app.dataset.phase = g.phase;
  app.dataset.folded = String(folded);
  const now = view();
  // a tap inside the folded records redraws the Goal tab, so keep the fold open where it was
  const open = panel.querySelector<HTMLElement>('details.more[open]')?.dataset.more;
  panel.innerHTML = panelHtml(now);
  if (open) panel.querySelector(`details.more[data-more="${open}"]`)?.setAttribute('open', '');
  act.innerHTML = actHtml(now).replace(/Rs (?=\d)/g, 'Rs\u00a0'); // an amount is never split over two lines
  tabs.innerHTML = tabsHtml(now);
  // the faces are cut from the same pictures the street uses
  panel.querySelectorAll<HTMLCanvasElement>('canvas[data-copy]').forEach((el) => paintPicture(el, el.dataset.copy!));
  paintFaces(panel);
  paintWares();
  if (g.morning && g.phase === 'open') updateLive(panel, g);
  drawZoom();
  show();
  hud();
  // folding the card away gives the picture its whole width back
  if (game.isBooted) fit();
}

// ---- keeping it
let cloud: Awaited<ReturnType<typeof cloudDoc>> = null;
/** True until the private copy has answered for a stall that this browser did not already have. */
let unmet = !saved;
let sending = 0, queue: Promise<void> = Promise.resolve();
/** Carry on from another copy that has been saved more often than this one. */
function adopt(other: Game): void {
  g = other;
  tab = 'today';
  plan = 'recipe';
  stockPart = 'pantry';
  reading = changing = closing = erasing = folded = false;
  trying = null;
  person = null;
  khataOpen = false;
  said = null;
  story = null;
  moving = null;
  visiting = null;
  comeBack(g, Date.now());
  clearOver();
  render();
}
// ---- the practice dhaba: a copy where a day lasts a minute. Your own waits as it was, and nothing in the copy is kept
let mine: Game | null = null;
const PRACTICE_DAY = 60;
/** How much faster than the clock the morning runs. */
const pace = (): number => (hurry && held < 0 ? DAY.hurry : 1) * (g.morning ? Math.max(1, spanOf(g.morning) / (mine ? PRACTICE_DAY : DAY.most)) : 1);
function practise(on: boolean): void {
  if (on === !!mine) return;
  let next: Game;
  if (on) {
    save();
    mine = g;
    next = structuredClone(g);
  } else {
    next = mine!;
    mine = null;
    // time spent in the copy is not time the stall was left
    next.seen = Date.now();
  }
  adopt(next);
  owed = 0;
  hurry = false;
  called = ',,';
  delete $('today').dataset.v;
  document.body.classList.toggle('practising', on);
  render();
  panel.scrollTop = 0;
}
/** One exchange with the private copy at a time. */
function sync(): Promise<void> {
  queue = queue.then(async () => {
    if (!cloud || tooNew) return;
    const got = await syncCloud(cloud, mine ?? g, unmet);
    if (got === 'unsure') return;
    unmet = false;
    // a newer copy found while practising waits for you, and leaves the practice alone
    if (got !== 'kept') { looking = false; if (mine) mine = got; else { adopt(got); save(); } }
  }).catch(() => {
    // no answer is not the same as nothing there: the next save tries again
  });
  return queue;
}
function save(): void {
  if (tooNew || looking || mine) return;
  const theirs = writeLocal(localStorage, g);
  if (theirs) { adopt(theirs); return; }
  clearTimeout(sending);
  sending = window.setTimeout(sync, 1500);
}
void (async () => {
  const give = window.setTimeout(() => { if (looking) { looking = false; render(); } }, 5000);
  cloud = await cloudDoc();
  await sync();
  clearTimeout(give);
  if (looking) { looking = false; render(); }
  save();
})();
addEventListener('storage', (e) => {
  const other = e.key === KEY ? parse(e.newValue) : null;
  if (other && other !== 'newer' && other.saves > g.saves) adopt(other);
});

function clearOver(): void {
  over.replaceChildren();
  bubbles.clear();
}

function press(e: Event): void {
  if (tooNew) return;
  const button = (e.target as Element).closest('button');
  if (!button) return;
  const { cup, price, buy: pack, more, pcup, thing, masala, brew: brewed, sweet, cook, dish, chan, kind, ask, feastfood, spot, manager, take, feast, athome, homething, look, save: want, try: tryId, group, aisle: part, tab: to, do: what } = button.dataset;
  // "ans.master.yes" is the deed, who it is about, and the reply
  const [act, about, reply] = (what ?? '').split('.') as [string, Who, 'yes' | 'no' | 'ok'];
  if (to) {
    // on a computer, the tab that is up folds the card away, and opens it again
    folded = wide.matches && to === tab && !folded;
    goTo(to as Tab);
    sound.play('tap');
  } else if (what?.startsWith('plan.')) {
    const which = what.slice(5);
    if (which === 'recipe' || which === 'menu' || which === 'price') plan = which;
    panel.scrollTop = 0;
    sound.play('tap');
  } else if (what?.startsWith('stock.')) {
    const which = what.slice(6);
    if (which === 'pantry' || which === 'market') stockPart = which;
    panel.scrollTop = 0;
    sound.play('tap');
  } else if (part) {
    aisle = part as Aisle;
    panel.scrollTop = 0;
    sound.play('tap');
  } else if (group) {
    shop = group as Group;
    tryOn(null);
    panel.scrollTop = 0;
  } else if (want !== undefined) {
    saveFor(g, want || null);
    sound.play('tap');
    if (want) toast(`You will see how far you are on the ${tabName(g)} tab.`);
  } else if (tryId !== undefined) {
    tryOn(tryId || null);
    sound.play('tap');
  } else if (pcup && person) {
    const [i, level] = pcup.split('.').map(Number);
    const next = [...(g.people[person].cup ?? g.settings.recipe)] as Recipe;
    if (i < PARTS.length) next[i as 0 | 1 | 2] = level;
    setCup(g, person, next);
  } else if (cup || price) {
    const next = structuredClone(g.settings);
    if (price) next.price = Math.min(PRICE.max, Math.max(PRICE.min, next.price + Number(price) * PRICE.step));
    else {
      // "1.4" is the second thing in the cup, set to four bars
      const [i, level] = cup!.split('.').map(Number);
      if (i < PARTS.length) next.recipe[i as 0 | 1 | 2] = level;
    }
    change(g, next);
  } else if (moving && (spot || manager || take)) {
    moving = { spot: (spot as Spot) ?? moving.spot, manager: (manager as Manager) ?? moving.manager, take: take ? Number(take) : moving.take };
  } else if (masala !== undefined) {
    change(g, { ...g.settings, masala: masala ? potWith(g.settings.masala ?? [], masala as Spice) : [] });
  } else if (cook) {
    setCooking(cook as DishId | 'chai');
  } else if (dish) {
    // "pakora.1.4" is the second part of the pakoray, set to four
    const [id, part, level] = dish.split('.');
    change(g, { ...g.settings, dishes: dishWith(id as DishId, g.settings, Number(part), Number(level)) });
  } else if (ask) {
    // "paratha.-1" is one step less for a paratha
    const [id, steps] = ask.split('.');
    change(g, { ...g.settings, asks: askWith(id as DishId, g.settings, Number(steps)) });
  } else if (feastfood) {
    // "ramzan.0.3" is the first part of the iftari, set to three
    const [id, part, level] = feastfood.split('.');
    change(g, { ...g.settings, feast: feastWith(id as FeastFoodId, g.settings, Number(part), Number(level)) });
  } else if (chan !== undefined) {
    g.channel = chan || undefined;
    sound.play('tap');
    save();
    drawZoom();
  } else if (kind) {
    const [id, k] = kind.split('.') as [Kinded, string];
    change(g, { ...g.settings, [id]: k === plainKind(id) ? null : k });
  } else if (brewed) {
    change(g, { ...g.settings, brew: brewed === 'normal' ? null : (brewed as BrewId) });
  } else if (sweet !== undefined) {
    change(g, { ...g.settings, sweet: (sweet || null) as Sweet | null });
  } else if (athome) {
    if (performance.now() - changedAt < 500) return;
    if (atHome(g, athome as 'tin' | 'kettle')) sound.play('coin');
    changedAt = performance.now();
  } else if (homething) {
    if (performance.now() - changedAt < 500) return;
    if (buyForHome(g, homething as ThingId)) sound.play('buy');
    changedAt = performance.now();
  } else if (feast) {
    // a second tap must not choose whatever has just appeared in its place
    if (performance.now() - changedAt < 500) return;
    const [card, option] = feast.split(':');
    if (choose(g, card, option)) sound.play(card === 'mandi' || card === 'buy' || card === 'share' ? 'bleat' : card === 'flag' ? 'salute' : 'buy');
    changedAt = performance.now();
  } else if (look) {
    // "kind.id" puts up or takes down something owned, and "buy.id" pays for something new
    const [kind, id] = look.split('.');
    if (kind === 'buy') {
      if (performance.now() - changedAt < 500) return;
      const price = PIECES.find((p) => p.id === id)?.rupees;
      if (g.phase === 'before' && price !== undefined && leavesTooLittleAt(g, price) && asked !== `buy.${id}`) {
        asked = `buy.${id}`;
        sound.play('tap');
        toast('That leaves too little for stock. Tap again to buy it anyway.');
      } else if (buyLook(g, id)) { sound.play('buy'); got(id); }
      changedAt = performance.now();
    } else if (g.phase === 'before' && putUp(g, kind as DecorKind, id || null)) sound.play('tap');
  } else if (thing) {
    // a second tap must not buy whatever has just moved up into its place
    if (performance.now() - changedAt < 500) return;
    if (leavesTooLittle(g, thing as ThingId) && asked !== thing) {
      asked = thing;
      sound.play('tap');
      toast('That leaves too little for stock. Tap again to buy it anyway.');
    } else if (buyThing(g, thing as ThingId)) {
      sound.play('buy');
      toast(`${THINGS.find((t) => t.id === thing)!.name}: yours. Shabaash!`);
      got(thing);
    }
    changedAt = performance.now();
  } else if (more) {
    const [id, k] = more.split('.');
    if (buyMore(g, id as Extra, k === '1' ? 1 : -1)) sound.play('tap');
  } else if (pack) {
    const [good, n] = pack.split('.');
    if (buy(g, good as Good, n === '1' ? 1 : -1)) sound.play('tap');
  } else {
    // a second tap on a big button must not press whatever has just appeared under it
    if (['open', 'next', 'fetch', 'shut', 'shut-yes', 'stay-open', 'ice', 'ice-less', 'ice-more', 'stall', 'market', 'shop', 'closecopy', 'copy', 'parcel', 'letter', 'write', 'erase', 'erase-yes', 'topup', 'borrow', 'page', 'closepage', 'khata', 'closekhata', 'story', 'ans', 'say-yes', 'say-no', 'heard', 'ready', 'advance', 'part', 'moving', 'move', 'stay', 'visit', 'back'].includes(act) && performance.now() - changedAt < 500) return;
    if (act === 'open') {
      if (stockAndOpen(g)) {
        sound.play('open');
        changing = closing = false;
        said = null;
      }
      story = null;
      owed = 0;
    } else if (act === 'change') changing = true;
    else if (act === 'done-changing') changing = false;
    else if (act === 'why') { const which = what === 'why.serve' ? 'serve' : 'coming'; why = why === which ? null : which; sound.play('tap'); }
    else if (act === 'hurry') { hurry = held >= 0 || !hurry; held = -1; }
    else if (act === 'say-yes' || act === 'say-no') {
      const said = answerVisit(g, act === 'say-yes');
      if (said) { toast(said); sound.play('tap'); save(); }
    }
    else if (act === 'baba') {
      // "baba.yes" welcomes him, "baba.halves" goes halves on the sacks
      const word = about as string;
      if (word === 'yes' || word === 'no') {
        if (answerBaba(g, word === 'yes')) { zoomed = null; toast(word === 'yes' ? WORDS.yes : WORDS.no); sound.play('tap'); }
      } else if (answerSacks(g, word === 'halves')) sound.play(word === 'halves' ? 'coin' : 'tap');
    }
    else if (act === 'fetch') { if (fetchMore(g)) sound.play('buy'); }
    else if (act === 'ice' || act === 'ice-less') { if (buyIce(g, act === 'ice' ? 1 : -1)) sound.play('buy'); }
    else if (act === 'ice-more') { if (fetchIce(g)) sound.play('buy'); }
    else if (act === 'shut') closing = true;
    else if (act === 'stay-open') closing = false;
    else if (act === 'shut-yes') {
      if (shutUp(g)) {
        sound.play('close');
        closing = changing = false;
        stockPart = 'pantry';
        clearOver();
      }
    }
    else if (act === 'market') { zoomed = null; goTo('stock'); stockPart = 'market'; }
    else if (act === 'shelf') zoomIn('shelf');
    else if (act === 'stall') goTo('today');
    else if (act === 'shop') goTo('grow');
    else if (act === 'copy') reading = true;
    else if (act === 'closecopy') reading = false;
    else if (act === 'parcel') { if (openParcel(g)) sound.play('buy'); }
    else if (act === 'letter') { if (readLetter(g, about === undefined ? undefined : (about as string) === 'tell')) sound.play((g.dada?.n ?? 0) >= LETTER.length ? 'win' : 'tap'); }
    else if (act === 'his' || act === 'mine') {
      // his chai for this weather, or your own, set on the stall
      const brew = act === 'mine' ? g.dada?.mine : g.dada?.done.includes(weatherOf(g)) ? PAGES[weatherOf(g)] : undefined;
      if (brew && canMake(g.things, brew)) { change(g, { ...g.settings, recipe: [...brew.recipe] as Recipe, masala: [...(brew.masala ?? [])], sweet: brew.sweet ?? null, ...(act === 'mine' && { brew: g.dada?.mine?.brew ?? null }) }); sound.play('tap'); reading = false; }
    } else if (act === 'recall') {
      const page = pageToday(g);
      if (page) { change(g, fromPage(g.settings, page, (x) => (g.things as readonly string[]).includes(x))); sound.play('tap'); }
    } else if (act === 'write') { if (writePage(g, panel.querySelector<HTMLInputElement>('#pagename')?.value ?? '')) sound.play('win'); }
    else if (act === 'topup') topUp(g, likelyCups(g));
    else if (act === 'ready') getReady(g);
    else if (act === 'pecha') flyPecha();
    else if (act === 'visit') {
      if (visit(g)) {
        clearOver();
        visiting = homeMorning();
      }
    } else if (act === 'back') {
      visiting = null;
      clearOver();
    }
    else if (act === 'advance') {
      if (advanceChapter(g)) {
        sound.play('win');
        // the brick room is seen going up, from close by, with the Plan open under it
        if (g.since?.length === 1 && !g.city) roomGoesUp();
      }
    }
    else if (act === 'part') { if (payPart(g)) sound.play('buy'); }
    else if (act === 'moving') moving = { spot: 'anarkali', manager: managers(g)[0], take: TAKE[1] };
    else if (act === 'stay') moving = null;
    else if (act === 'move' && moving) {
      if (move(g, moving.spot, moving.manager, moving.take)) {
        sound.play('win');
        moving = null;
        clearOver();
      }
    }
    else if (act === 'borrow') borrow(g);
    else if (act === 'page') person = about;
    else if (act === 'closepage') person = null;
    else if (act === 'khata') khataOpen = true;
    else if (act === 'closekhata') khataOpen = false;
    else if (act === 'same' && person) setCup(g, person, null);
    else if (act === 'ans') {
      const card = cardOf(about, g.people[about]);
      if (answer(g, about, reply)) {
        if (story === about) story = null;
        if (card?.ask && reply !== 'ok') said = { who: about, text: card.ask.said[reply] };
      }
    } else if (act === 'story') {
      story = about;
      sound.play('tap');
    } else if (act === 'heard') said = null;
    else if (act === 'wire') {
      if (g.phase === 'before') g.wire = (about as string) === 'tv' ? 'tv' : 'bulbs';
    } else if (act === 'tray') {
      if (setTray(g, about as string as ShopId, (reply as string) === '1')) sound.play('tap');
    } else if (act === 'kam') {
      const word = about as string;
      if (word === 'size') slip = Number(reply);
      else if (word === 'slip' && slip !== null) {
        if (join(g, slip, Number(reply))) { sound.play('buy'); toast(`You drew evening ${myTurn(g) + 1}.`); slip = null; }
      } else if (word === 'swap') { if (swap(g, (reply as string) === 'yes')) sound.play('tap'); }
    } else if (act === 'pot') {
      // "pot.part.50" sets the share, in hundredths
      const word = about as string;
      if (word === 'part') setShare(g, Number(reply) / 100);
      else if (word === 'out') { if (takeOut(g)) sound.play('coin'); }
      else if (word === 'break') {
        const bought = breakPot(g);
        if (bought) { sound.play('smash'); setTimeout(() => sound.play('win'), 260); toast(`${bought.name}: yours. Shabaash!`); got(bought.id); }
      }
    } else if (act === 'deg') {
      const now = degToday(g), ask = (about as string) === 'ask' ? Number(reply) : (now?.ask ?? 1);
      const go = (about as string) === 'go' ? Number(reply) : (now?.go ?? (canCarry(g) ? 1 : 2));
      if (setDeg(g, go as 0 | 1 | 2, ask as 0 | 1 | 2)) sound.play('tap');
    } else if (act === 'town') {
      if ((about as string) === 'build') { if (build(g, reply as string as WorkId)) sound.play('buy'); }
      else if (openWork(g, reply as string as PlateId)) sound.play('buy');
    } else if (act === 'leaf') {
      leaf = Math.max(0, Math.min((g.diary?.days.length ?? 1) - 1, leaf + ((about as string) === 'older' ? 1 : -1)));
    } else if (act === 'leave') {
      if (giveDay(g)) sound.play('tap');
    } else if (act === 'crew') {
      const id = about as string as Crew, text = hearOut(g, id, reply);
      if (text !== false) { sound.play('tap'); if (text) said = { who: `crew.${id}`, text }; }
    } else if (act === 'earned') {
      const day = g.day, stall = g;
      worked = { day, list: 'counting' };
      void earnedToday(stall, () => new Promise((ok) => setTimeout(ok, 20))).then((list) => {
        if (stall !== g || g.day !== day || g.phase !== 'done') return;
        worked = { day, list };
        render();
      });
    }
    else if (act === 'thanks') g.away = null;
    else if (act === 'erase') erasing = true;
    else if (act === 'keep') erasing = false;
    else if (act === 'erase-yes') {
      // the count of saves carries on, so that the old stall cannot come back from another copy
      g = { ...fresh(), saves: g.saves };
      erasing = false;
      goTo('today');
      moving = null;
      visiting = null;
      story = null;
      clearOver();
    } else if (act === 'next') {
      nextDay(g);
      said = null;
      story = null;
      plan = 'recipe';
      goTo('today');
      clearOver();
    }
    changedAt = performance.now();
    if (act === 'open') goTo('today');
    if (['shut-yes', 'open', 'next', 'market', 'stall', 'shop', 'closecopy', 'copy', 'parcel', 'letter', 'erase-yes', 'page', 'closepage', 'khata', 'closekhata', 'advance', 'moving', 'move', 'stay', 'visit', 'back'].includes(act)) panel.scrollTop = 0;
  }
  g.seen = Date.now();
  render();
  save();
}
for (const el of [panel, act, tabs]) el.addEventListener('click', press);

/** Turns to a tab. Whatever was open over it is put away. */
function goTo(next: Tab): void {
  if (next !== 'grow') tryOn(null);
  // the shop opens at whatever is being saved for
  else if (tab !== 'grow') shop = saving(g)?.ware.group ?? shop;
  if (next === 'stock') stockPart = 'pantry';
  tab = next;
  person = null;
  khataOpen = false;
  reading = closing = changing = false;
  panel.scrollTop = 0;
}

// ---- a short word at the foot of the picture, which goes away by itself
let toasted = 0;
// the thing that has been warned about once, so that a second tap buys it
let asked = '';
// which of their few lines the people behind the stall are on
let spoken = 0;
function toast(text: string): void {
  let el = document.getElementById('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); $('scene').append(el); }
  el.textContent = text;
  clearTimeout(toasted);
  toasted = window.setTimeout(() => el!.remove(), 3200);
}

/** Stands a thing on the stall to be looked at before it is paid for, and takes it off again. */
function tryOn(id: string | null): void {
  if (id === trying) return;
  trying = id;
  look(tryFocus(id));
}
/** Something bought is no longer being saved for or tried on. */
function got(id: string): void {
  if (g.saving === id) delete g.saving;
  if (trying === id) tryOn(null);
}

// ---- near or far
// A tap on the stall or the milestone comes closer, and a tap on the picture steps back. The button does the same
// for the stall and can be seen.
let focus: Focus = 'road';
/** The brick room going up, seen from close by with the Plan open under it. */
function roomGoesUp(): void {
  tab = 'today';
  document.getElementById('toast')?.remove();
  look('stall');
  street.cheer();
  // and back to the road when the petals are down, unless the player has already gone
  setTimeout(() => { if (focus === 'stall') look('road'); }, 7000);
}
function look(to: Focus): void {
  focus = to;
  $('closer').setAttribute('aria-pressed', String(to !== 'road'));
  $('closer').textContent = to === 'road' ? 'Look closer' : 'Step back';
  street.look(to, trying);
}
/** Where a pointer is on the picture, in screen pixels. */
const onPicture = (e: MouseEvent) => {
  const box = game.canvas.getBoundingClientRect();
  return [(e.clientX - box.left) / zoom, (e.clientY - box.top) / zoom] as const;
};
$('closer').addEventListener('click', () => look(focus === 'road' ? 'stall' : 'road'));
/** What a tap there would come closer to, if anything. */
const under = (e: MouseEvent): Focus | null => (street.onStall(...onPicture(e)) ? 'stall' : street.onStone(...onPicture(e)) ? 'stone' : null);

// ---- one thing, up close
let zoomed: Thing | null = null;
const card = document.createElement('div');
card.id = 'zoom';
card.hidden = true;
document.body.append(card);
function drawZoom(): void {
  card.hidden = !zoomed;
  if (!zoomed) return;
  card.innerHTML = `<div class="sheet ${zoomed}" role="dialog" aria-label="${zoomed === 'slate' ? 'Price slate' : 'A closer look'}">${zoomHtml(g, zoomed)}</div>`;
  card.querySelectorAll<HTMLCanvasElement>('canvas[data-copy]').forEach((el) => paintPicture(el, el.dataset.copy!));
  paintFaces(card);
  if (zoomed === 'tv') showTv();
  if (g.phase === 'open') updateLive(card, g);
}
/** The TV moves while it is being watched, unless the player has asked for stillness. */
let shown = 0;
function showTv(): void {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  shown = performance.now();
  paintTv(card, g, still ? 0 : shown / 1000, !still);
}
const HANDS = { bashir: BASHIR, nasreen: COOK, guddu: GUDDU } as const;
function lookOfFace(face: string): Look {
  if (face === 'baba') return BABA_LOOK;
  return face.startsWith('crew.') ? HANDS[face.slice(5) as Crew] : PEOPLE[face as Who].look;
}
function paintFaces(root: Element): void {
  root.querySelectorAll<HTMLCanvasElement>('canvas[data-face]').forEach((el) => {
    const d = 4, whole = paintFinePerson(lookOfFace(el.dataset.face!), 'stand', d);
    el.width = el.height = 18 * d;
    el.getContext('2d')!.drawImage(whole, (SPRITE.footX - 9) * d, (SPRITE.footY - 33) * d, 18 * d, 18 * d, 0, 0, 18 * d, 18 * d);
  });
}
function zoomIn(what: Thing): void {
  if (what === 'radio') { sound.wake(); soundBox(); return; }
  zoomed = what;
  sound.play('tap');
  drawZoom();
  changedAt = performance.now();
  // it grows out of the thing that was tapped
  if (what === 'shelf' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const from = street.thingBox(what), box = game.canvas.getBoundingClientRect(), sheet = card.firstElementChild as HTMLElement, to = sheet.getBoundingClientRect();
  const dx = box.left + (from.x + from.w / 2) * zoom - (to.left + to.width / 2), dy = box.top + (from.y + from.h / 2) * zoom - (to.top + to.height / 2);
  sheet.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${Math.max(0.05, (from.w * zoom) / to.width)})`, opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-out' });
}
function zoomOut(): void {
  zoomed = null;
  drawZoom();
}
card.addEventListener('click', (e) => {
  // the tap that opened it must not land on what is inside
  if (performance.now() - changedAt < 350) return;
  if (e.target === card || (e.target as Element).closest('[data-do="zoom-close"]')) zoomOut();
  else press(e);
});
const onSomeone = (e: MouseEvent): boolean => g.phase === 'open' && street.personAt(...onPicture(e)) !== null;
const thingUnder = (e: MouseEvent): Thing | null => (visiting || tab === 'grow' ? null : street.thingAt(...onPicture(e)));
/** What the one behind the stall has to say: more of their own life as it is told, or a relative's where one stands in. */
function crewSays(key: string): { name: string; lines: readonly string[] } | null {
  const standing = key.endsWith('-in'), own = standing ? key.slice(0, -3) : key, id = own === 'cook' ? 'nasreen' : own;
  if (standing) return { name: STORIES[id as Crew].by.name, lines: STANDS[id as Crew] };
  if (!(own in CREW_LINES)) return null;
  const usual = CREW_LINES[own as keyof typeof CREW_LINES], beat = (CREW_IDS as readonly string[]).includes(id) ? handOf(g, id as Crew).beat : 0;
  return beat ? { name: usual.name, lines: SAY[id as Crew][beat - 1] } : usual;
}

$('game').addEventListener('click', (e) => {
  const what = thingUnder(e);
  if (what) return zoomIn(what);
  // a word with whoever was tapped
  const who = !visiting && tab !== 'grow' && g.phase === 'open' && g.morning ? street.personAt(...onPicture(e)) : null;
  if (who !== null) {
    const rupees = greet(g.morning!, who);
    sound.play(rupees ? 'coin' : 'tap');
    if (rupees) coin({ type: 'paid', id: who, rupees: 0, tip: rupees });
    return;
  }
  const crew = !visiting && tab !== 'grow' ? street.crewAt(...onPicture(e)) : null;
  const word = crew && crewSays(crew);
  if (word) {
    sound.play('tap');
    return toast(`${word.name}: “${word.lines[spoken++ % word.lines.length]}”`);
  }
  const to = focus === 'road' ? under(e) : 'road';
  if (to) look(to);
});
$('game').addEventListener('pointermove', (e) => {
  $('game').style.cursor = focus !== 'road' || under(e) || thingUnder(e) || onSomeone(e) ? 'pointer' : '';
});
document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (zoomed) zoomOut(); else if (focus !== 'road') look('road'); });

// ---- words above heads and money going up
const bubbles = new Map<number, HTMLElement>();
const place = (el: HTMLElement, x: number, y: number) => {
  const half = el.offsetWidth / 2;
  el.style.left = `${Math.min(scene.clientWidth - covered - half - 4, Math.max(half + 4, x * zoom))}px`;
  el.style.top = `${Math.max(el.offsetHeight + 4, y * zoom)}px`;
};

/** Whether there is anyone to see at this spot: up close, most of the street is out of the picture. */
const inSight = (x: number, y: number) => x * zoom > -8 && x * zoom < scene.clientWidth - covered + 8 && y * zoom > 0 && y * zoom < scene.clientHeight;

const hit = (a: DOMRect, b: DOMRect): boolean => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
function coin(h: Extract<Happening, { type: 'paid' }>, ate: readonly Extract<Happening, { type: 'ate' }>[] = []): void {
  const at = street.headOf(h.id);
  if (!at || !inSight(at.x, at.y)) return;
  const el = document.createElement('div');
  el.className = 'coin';
  const own = ate.filter((x) => x.rupees), all = h.rupees + own.reduce((a, x) => a + x.rupees, 0);
  el.textContent = !h.rupees ? `+Rs ${h.tip} tip` : h.tip ? `+Rs ${all} and Rs ${h.tip} tip` : `+Rs ${all}`;
  // what they had with it
  if (own.length) el.append(Object.assign(document.createElement('small'), { textContent: own.map((x) => (x.what === 'packet' ? 'packet' : DISHES[x.what as DishId].name.toLowerCase())).join(', ') }));
  over.append(el);
  place(el, at.x, at.y + 6 * street.unit);
  // keep the coin off the words or coins already there
  const box = el.getBoundingClientRect(), sceneBox = scene.getBoundingClientRect();
  let top = parseFloat(el.style.top) || 0;
  for (const b of over.querySelectorAll<HTMLElement>('.bub, .coin')) {
    if (b === el) continue;
    const r = b.getBoundingClientRect();
    if (r.right < box.left || r.left > box.right) continue;
    top = Math.min(top, r.top - sceneBox.top - 2);
  }
  el.style.top = `${Math.max(el.offsetHeight + 4, top)}px`;
  setTimeout(() => el.remove(), 1400);
}

function speak(): void {
  // only the two newest remarks, so the picture is never buried in words
  const talking = ((visiting ?? g.morning)?.customers ?? []).filter((c) => c.says).sort((a, b) => b.says!.until - a.says!.until).slice(0, 2);
  for (const [id, el] of bubbles) if (!talking.some((c) => c.id === id)) { el.remove(); bubbles.delete(id); }
  const shown: DOMRect[] = [];
  for (const c of talking) {
    const at = street.headOf(c.id);
    if (!at || !inSight(at.x, at.y)) { bubbles.get(c.id)?.remove(); bubbles.delete(c.id); continue; }
    let el = bubbles.get(c.id);
    if (!el) { el = document.createElement('div'); el.className = 'bub'; over.append(el); bubbles.set(c.id, el); }
    // until a morning is over with them in it, they are only who they look like
    const page = c.who && (visiting ? g.home!.people : g.people)[c.who];
    const name = !c.who ? '' : page && page.met ? PEOPLE[c.who].name : PEOPLE[c.who].stranger;
    const words = `${name}|${c.says!.text}`;
    if (el.dataset.words !== words) {
      el.dataset.words = words;
      const tag = document.createElement('b');
      tag.textContent = name;
      el.replaceChildren(...(name ? [tag] : []), c.says!.text);
    }
    place(el, at.x, at.y);
    const box = el.getBoundingClientRect();
    if (shown.some((r) => hit(r, box))) { el.remove(); bubbles.delete(c.id); continue; }
    shown.push(box);
    const sceneBox = scene.getBoundingClientRect();
    for (const co of over.querySelectorAll<HTMLElement>('.coin')) {
      if (!hit(co.getBoundingClientRect(), box)) continue;
      co.style.top = `${Math.max(co.offsetHeight + 4, box.top - sceneBox.top - 2)}px`;
    }
  }
}

/** A board on the stall while there is nothing left to pour, so that an empty street is never a puzzle. */
let board: HTMLElement | null = null;
function finished(): void {
  const gone = !visiting && g.phase === 'open' && !!g.morning?.soldOut;
  if (!gone) {
    board?.remove();
    board = null;
    return;
  }
  if (!board || !board.isConnected) {
    board = document.createElement('div');
    board.className = 'khatam-board';
    board.textContent = 'Khatam!';
    over.append(board);
  }
  const at = street.stallSpot;
  place(board, at.x, at.y - 34 * street.unit);
}

// ---- a kite fight, over the top of everything while the stall trades
function flyPecha(): void {
  if (document.getElementById('pecha')) return;
  const rival = rivalFor(g), fight = duel(rival, Math.random() * 6);
  const box = document.createElement('div');
  box.id = 'pecha';
  box.innerHTML = `<div class="card"><h3>${rival.name}, ${rival.job}</h3><p class="say">“${rival.start}”</p>
    <p class="soft">Hold to pull, let go to give line. Keep your string (gold) in the green stretch.</p>
    <div class="line"><div class="good"></div><div class="mine"></div></div>
    <label>You are cutting<progress class="you" max="1" value="0"></progress></label><label>They are cutting<progress class="him" max="1" value="0"></progress></label>
    <button class="pull">Hold to pull</button><button class="link away">Let it go</button></div>`;
  document.body.append(box);
  const q = (s: string) => box.querySelector<HTMLElement>(s)!;
  const pull = q('.pull');
  let hold = false, last = performance.now(), live = true;
  const down = (e: Event) => { e.preventDefault(); hold = true; }, up = () => { hold = false; };
  pull.addEventListener('pointerdown', down);
  pull.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') down(e); });
  pull.addEventListener('keyup', up);
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  const shut = () => { live = false; removeEventListener('pointerup', up); removeEventListener('pointercancel', up); box.remove(); render(); };
  q('.away').addEventListener('click', shut);
  const step = (now: number) => {
    if (!live) return;
    fight.step(Math.min(0.05, (now - last) / 1000), hold);
    last = now;
    q('.good').style.left = `${(fight.middle - fight.wide / 2) * 100}%`;
    q('.good').style.width = `${fight.wide * 100}%`;
    q('.mine').style.left = `${fight.at * 100}%`;
    (q('.you') as HTMLProgressElement).value = fight.mine;
    (q('.him') as HTMLProgressElement).value = fight.his;
    if (!fight.over) { requestAnimationFrame(step); return; }
    if (fight.over > 0) { beat(g, rival.id); save(); }
    sound.play(fight.over > 0 ? 'dhol' : 'close');
    q('.say').textContent = `“${fight.over > 0 ? rival.lost : rival.won}”`;
    q('.soft').textContent = fight.over > 0 ? 'Bo kata! You cut their string.' : 'Your kite sails off over the fields.';
    pull.remove();
    q('.away').textContent = 'Back to the chai';
  };
  requestAnimationFrame(step);
}

// ---- time. It runs by the clock, so a morning goes on while the page is out of sight
let owed = 0, owedHome = 0, kept = Date.now();
/** What at the stall is asking for you: a choice at the counter, something run out, or no ice left. */
const calling = (): string => [atCounter(g)?.id ?? '', g.morning?.soldOut?.good ?? '', g.morning?.thirsty !== undefined && !g.morning.ice && g.morning.tally.parched ? 'ice' : ''].join();
/** A hurried day goes at its usual pace while something new asks for you, and hurries on by itself when that is over. `held` is
    which of the three it was, or -1. */
let hurry = false, held = -1, called = ',,';
/** Puts up or takes down the choice at the counter, and slows a hurried day when something new needs you. */
function mind(): void {
  if (g.phase !== 'open') { hurry = false; held = -1; called = ',,'; street.pace = 1; return; }
  const now = calling();
  if (now !== called) {
    const before = called.split(','), after = now.split(',');
    const fresh = after.findIndex((x, i) => x && x !== before[i]);
    if (held >= 0 && !after[held]) held = -1;
    if (fresh >= 0) {
      if (hurry) held = fresh;
      if (after[0] !== before[0]) sound.play('call');
    }
    called = now;
    changedAt = performance.now();
    if (atCounter(g)) folded = false;
    render();
    if (atCounter(g)) panel.scrollTop = 0;
  }
  street.pace = pace();
}
/** The rusk jar and the snack strips against what the day began with. */
const jars = (): string[] => jarsShown(g.things, larderNow(g), g.phase === 'before' ? {} : g.morning?.opened?.larder);

function tick(seconds: number): void {
  if (g.phase !== 'open') return;
  owed += seconds * pace();
  const steps = Math.floor(owed * 10);
  if (!steps) return;
  owed -= steps / 10;
  const happened = run(g, steps / 10);
  street.setJars(jars());
  const paid = happened.filter((h) => h.type === 'paid');
  // after time away there is no shower of coins for cups already sold
  // a family's tray is paid for all at once
  const family = new Set((g.morning?.customers ?? []).filter((c) => c.family).map((c) => c.id)), tray = paid.filter((h) => family.has(h.id));
  const heard = paid.filter((h) => !family.has(h.id));
  if (tray.length) heard.push({ ...tray[0], rupees: tray.reduce((n, h) => n + h.rupees, 0), tip: tray.reduce((n, h) => n + h.tip, 0) });
  const ate = happened.filter((h) => h.type === 'ate');
  if (heard.length <= 3) heard.forEach((h) => coin(h, ate.filter((x) => x.id === h.id)));
  if (heard.length && heard.length <= 3) sound.play('coin');
  if ((g.phase as string) === 'done') {
    sound.play('close');
    changedAt = performance.now();
    changing = closing = false;
    stockPart = 'pantry';
    clearOver();
    render();
    panel.scrollTop = 0;
    save();
  }
}

function frame(): void {
  const now = Date.now();
  if (now - g.seen > 30000) {
    // the page slept: the stall catches up, and a long absence is counted
    comeBack(g, now);
    changing = hurry = false;
    render();
    save();
  } else {
    const seconds = (now - g.seen) / 1000;
    g.seen = now;
    tick(seconds);
    mind();
    if (visiting) {
      // the morning moves in tenths of a second, so frames are added up until there is one
      owedHome += seconds;
      const steps = Math.floor(owedHome * 10);
      owedHome -= steps / 10;
      advance(visiting, steps / 10);
      // another morning follows, for as long as you stay to watch
      if (visiting.done) street.morning = visiting = homeMorning();
    }
  }
  speak();
  hear();
  finished();
  if (zoomed === 'tv' && now - shown > 140) showTv();
  if (g.phase === 'open') {
    updateLive(panel, g);
    if (zoomed) updateLive(card, g);
    hud();
    if (now - kept > 5000) { kept = now; save(); }
  }
  requestAnimationFrame(frame);
}
// on the way out there may be no time to wait, so the private copy is sent at once
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { save(); clearTimeout(sending); void sync(); } });
addEventListener('pagehide', save);

render();
requestAnimationFrame(frame);

// used by the automatic checks to move time on without waiting five minutes
if (new URLSearchParams(location.search).has('check')) (window as unknown as { chaiCheck: unknown }).chaiCheck = { stallAt: () => { const box = game.canvas.getBoundingClientRect(), at = street.stallSpot; return { x: box.left + at.x * zoom, y: box.top + at.y * zoom }; }, thingAt: (what: OnStreet) => { const box = game.canvas.getBoundingClientRect(), at = street.thingBox(what); return { x: box.left + (at.x + at.w / 2) * zoom, y: box.top + (at.y + at.h / 2) * zoom }; }, tryAt: (id: string) => { const box = game.canvas.getBoundingClientRect(), at = street.tryBox(id); return { left: box.left + at.x * zoom, top: box.top + at.y * zoom, right: box.left + (at.x + at.w) * zoom, bottom: box.top + (at.y + at.h) * zoom }; }, stoneAt: () => { const box = game.canvas.getBoundingClientRect(), at = street.stoneSpot; return { x: box.left + at.x * zoom, y: box.top + at.y * zoom }; }, skip: (s: number) => tick(s), glasses: () => street.glasses(), inTheTable: () => street.inTheTable(), inACot: () => street.inACot(), crowding: () => street.crowding(), keeperAt: () => { const box = game.canvas.getBoundingClientRect(), at = street.keeperSpot(); return { x: box.left + at.x * zoom, y: box.top + at.y * zoom }; }, sitting: () => street.sitting(), guddu: () => street.gudduInfo(), reach: () => { const box = game.canvas.getBoundingClientRect(), r = street.reach(); return { left: box.left + r.left * zoom, right: box.left + r.right * zoom }; }, someone: () => { const box = game.canvas.getBoundingClientRect(); const ids = (g.morning?.customers ?? []).filter((c) => !c.family && (c.stage === 'drinking' || c.stage === 'waiting')).map((c) => c.id); for (const id of ids) { const at = street.someone([id]); if (!at) continue; const x = box.left + at.x * zoom, y = box.top + at.y * zoom; if (document.elementFromPoint(x, y)?.closest('#game')) return { x, y }; } return null; }, state: () => ({ phase: g.phase, stall: { cash: g.cash, stars: g.stars, day: g.day, things: g.things }, morning: g.morning, game: g }), day: (d: number, weather: Weather) => { forced = { day: d, weather }; g.day = d; render(); }, give: (rupees: number) => { g.cash += rupees; render(); } };
