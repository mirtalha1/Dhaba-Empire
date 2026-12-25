import Phaser from 'phaser';
import './screens/style.css';
import { NAME, PRICE, START_CASH } from './content/economy.ts';
import { PARTS } from './rules/cup.ts';
import { weatherFor } from './rules/weather.ts';
import { advance, openMorning, type Happening, type Morning, type Settings } from './rules/morning.ts';
import { panelHtml, updateLive, type Phase, type View } from './screens/panel.ts';
import { SMALLEST, farScale } from './views/layout.ts';
import { Street } from './views/street.ts';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const app = $('app'), panel = $('panel'), scene = $('scene'), over = $('over');

// What the player has. It is not saved yet: saving arrives with the first week (step 3).
const stall = { cash: START_CASH, stars: NAME.start as number, day: 1, heard: [] as string[] };
const seed = Math.floor(Math.random() * 1e9);
const today = () => weatherFor(stall.day, seed);
const settings: Settings = { recipe: [3, 3, 3], price: PRICE.start };
let phase: Phase = 'before';
let morning: Morning | null = null;
let starsBefore = stall.stars;
let changing = false;
let changedAt = 0;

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
function fit(): void {
  const { clientWidth: cw, clientHeight: ch } = scene;
  if (!cw || !ch) return;
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  const px = Math.max(1, Math.floor(Math.min((cw * dpr) / SMALLEST.w, (ch * dpr) / SMALLEST.h)));
  const { unit } = farScale(px, dpr);
  const w = Math.ceil((cw * dpr) / unit), h = Math.ceil((ch * dpr) / unit);
  // the canvas has as many pixels as the screen, so that what is seen from near can be drawn finer
  zoom = 1 / dpr;
  // zoom goes last: Phaser's resize leaves the old size on screen when the new zoom is exactly 1
  game.scale.resize(w * unit, h * unit);
  game.scale.setZoom(zoom);
  street.fit(w, h, px, dpr);
}
new ResizeObserver(fit).observe(scene);
game.events.once(Phaser.Core.Events.READY, fit);

// ---- screens
const view = (): View => ({ phase, day: stall.day, weather: today(), settings, morning, starsBefore, changing });
const made = (m: Morning) => m.tally.took + m.tally.tips - m.tally.cost;

function hud(): void {
  const cash = stall.cash + (phase === 'open' && morning ? made(morning) : 0);
  const text = `Rs ${cash.toLocaleString('en-PK')}`;
  if ($('cash').textContent !== text) $('cash').textContent = text;
  const stars = stall.stars.toFixed(2);
  if ($('stars').dataset.v !== stars) {
    $('stars').dataset.v = stars;
    $('stars').setAttribute('aria-label', `${stall.stars.toFixed(1)} of 5 stars`);
    $('stars').innerHTML = [0, 1, 2, 3, 4].map((i) => `<i style="--f:${Math.round(Math.min(1, Math.max(0, stall.stars - i)) * 100)}%"></i>`).join('');
  }
}

function render(): void {
  app.dataset.phase = phase;
  panel.innerHTML = panelHtml(view());
  if (morning && phase === 'open') updateLive(panel, morning);
  hud();
}

panel.addEventListener('click', (e) => {
  const button = (e.target as Element).closest('button');
  if (!button) return;
  const { cup, price, do: act } = button.dataset;
  if (cup || price) {
    if (price) settings.price = Math.min(PRICE.max, Math.max(PRICE.min, settings.price + Number(price) * PRICE.step));
    else {
      // "1.4" is the second thing in the cup, set to four bars
      const [i, level] = cup!.split('.').map(Number);
      if (i < PARTS.length) settings.recipe[i as 0 | 1 | 2] = level;
    }
    if (morning && phase === 'open') morning.settings = structuredClone(settings);
  } else {
    // a second tap on a big button must not press whatever has just appeared under it
    if ((act === 'open' || act === 'next') && performance.now() - changedAt < 600) return;
    if (act === 'open') {
      starsBefore = stall.stars;
      morning = openMorning(Math.floor(Math.random() * 1e9), stall.stars, settings, stall.heard, today());
      street.morning = morning;
      phase = 'open';
      changing = false;
      owed = 0;
      last = Date.now();
    } else if (act === 'change') changing = true;
    else if (act === 'done-changing') changing = false;
    else if (act === 'next') {
      stall.day++;
      morning = null;
      street.morning = null;
      over.replaceChildren();
      bubbles.clear();
      phase = 'before';
      street.setWeather(today());
    }
    changedAt = performance.now();
  }
  render();
});

// ---- near or far
// A tap on the stall comes closer, and a tap on the picture steps back. The button does the same and can be seen.
const isCloser = () => $('closer').getAttribute('aria-pressed') === 'true';
function look(closer: boolean): void {
  $('closer').setAttribute('aria-pressed', String(closer));
  $('closer').textContent = closer ? 'Step back' : 'Look closer';
  street.setCloser(closer);
}
/** Where a pointer is on the picture, in screen pixels. */
const onPicture = (e: MouseEvent) => {
  const box = game.canvas.getBoundingClientRect();
  return [(e.clientX - box.left) / zoom, (e.clientY - box.top) / zoom] as const;
};
$('closer').addEventListener('click', () => look(!isCloser()));
$('game').addEventListener('click', (e) => {
  if (isCloser()) look(false);
  else if (street.onStall(...onPicture(e))) look(true);
});
$('game').addEventListener('pointermove', (e) => {
  $('game').style.cursor = isCloser() || street.onStall(...onPicture(e)) ? 'pointer' : '';
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isCloser()) look(false); });

// ---- words above heads and money going up
const bubbles = new Map<number, HTMLElement>();
const place = (el: HTMLElement, x: number, y: number) => {
  const half = el.offsetWidth / 2;
  el.style.left = `${Math.min(scene.clientWidth - half - 4, Math.max(half + 4, x * zoom))}px`;
  el.style.top = `${Math.max(el.offsetHeight + 4, y * zoom)}px`;
};

function coin(h: Extract<Happening, { type: 'paid' }>): void {
  const at = street.headOf(h.id);
  if (!at) return;
  const el = document.createElement('div');
  el.className = 'coin';
  el.textContent = h.tip ? `+Rs ${h.rupees} and Rs ${h.tip} tip` : `+Rs ${h.rupees}`;
  over.append(el);
  place(el, at.x, at.y + 6 * street.unit);
  setTimeout(() => el.remove(), 1400);
}

function speak(): void {
  // only the two newest remarks, so the picture is never buried in words
  const talking = (morning?.customers ?? []).filter((c) => c.says).sort((a, b) => b.says!.until - a.says!.until).slice(0, 2);
  for (const [id, el] of bubbles) if (!talking.some((c) => c.id === id)) { el.remove(); bubbles.delete(id); }
  for (const c of talking) {
    const at = street.headOf(c.id);
    if (!at) continue;
    let el = bubbles.get(c.id);
    if (!el) { el = document.createElement('div'); el.className = 'bub'; over.append(el); bubbles.set(c.id, el); }
    if (el.textContent !== c.says!.text) el.textContent = c.says!.text;
    place(el, at.x, at.y);
  }
}

// ---- time. It runs by the clock, so a morning goes on while the page is out of sight
let last = Date.now(), owed = 0;
function tick(seconds: number): void {
  if (!morning || phase !== 'open') return;
  owed += seconds;
  const steps = Math.floor(owed * 10);
  if (!steps) return;
  owed -= steps / 10;
  const happened = advance(morning, steps / 10);
  const paid = happened.filter((h) => h.type === 'paid');
  // after time away there is no shower of coins for cups already sold
  if (paid.length <= 3) paid.forEach(coin);
  if (morning.done) {
    stall.cash += made(morning);
    stall.stars = morning.stars;
    stall.heard = morning.heard;
    phase = 'done';
    changedAt = performance.now();
    render();
  }
}

function frame(): void {
  const now = Date.now();
  tick((now - last) / 1000);
  last = now;
  speak();
  if (phase === 'open' && morning) { updateLive(panel, morning); hud(); }
  requestAnimationFrame(frame);
}

render();
requestAnimationFrame(frame);

// used by the automatic checks to move time on without waiting five minutes
if (new URLSearchParams(location.search).has('check')) (window as unknown as { chaiCheck: unknown }).chaiCheck = { stallAt: () => { const box = game.canvas.getBoundingClientRect(), at = street.stallSpot; return { x: box.left + at.x * zoom, y: box.top + at.y * zoom }; }, skip: (s: number) => tick(s), state: () => ({ phase, stall: { ...stall }, morning }), day: (d: number, weather: 'clear' | 'fog' | 'rain') => { stall.day = d; street.setWeather(weather); } };
