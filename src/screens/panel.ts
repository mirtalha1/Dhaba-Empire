// The cards and buttons under the picture. It only shows what it is given and reports what was tapped.
import { MORNING, PRICE } from '../content/economy.ts';
import { cupCost } from '../rules/cup.ts';
import { advice, type Morning, type Settings } from '../rules/morning.ts';
import type { Weather } from '../rules/weather.ts';

export type Phase = 'before' | 'open' | 'done';
export interface View {
  phase: Phase;
  day: number;
  weather: Weather;
  settings: Settings;
  morning: Morning | null;
  starsBefore: number;
  changing: boolean;
}

const TODAY: Record<Weather, readonly [string, string]> = {
  clear: ['Clear', 'A cold, clear morning on the GT Road. Make the cup, name your price, and listen to what people say.'],
  fog: ['Fog', 'Thick fog and a sharp cold. More people than usual want something hot.'],
  rain: ['Rain', 'Rain, and no roof yet. Fewer people will stop today.'],
};

const rupees = (n: number): string => `Rs ${n.toLocaleString('en-PK')}`;
const NAMES = [['milk', 'Doodh (milk)'], ['patti', 'Patti (tea)'], ['sugar', 'Cheeni (sugar)']] as const;

/** How much of one thing goes in the cup: five bars, filled up to the amount. Tap a bar to set it, as in the first game. */
function bars(i: number, label: string, level: number): string {
  const five = [1, 2, 3, 4, 5].map((v) => `<button data-cup="${i}.${v}" class="${v <= level ? 'on' : ''}" aria-label="${label} ${v} of 5" aria-pressed="${v === level}"></button>`).join('');
  return `<div class="rec"><span>${label}</span><div class="pips" role="group" aria-label="${label}">${five}</div></div>`;
}

function priceRow(price: number): string {
  const label = 'Price of a cup';
  return `<div class="step"><span>${label}</span><button data-price="-1" aria-label="Lower the price"${price <= PRICE.min ? ' disabled' : ''}>−</button><output>Rs ${price}</output><button data-price="1" aria-label="Raise the price"${price >= PRICE.max ? ' disabled' : ''}>+</button></div>`;
}

function controls(s: Settings): string {
  const cup = NAMES.map(([, label], i) => bars(i, label, s.recipe[i])).join('');
  return `<div class="steps">${cup}${priceRow(s.price)}</div>
    <p class="soft">A cup like this costs you ${rupees(cupCost(s.recipe))} to make.</p>`;
}

const clock = (t: number): string => {
  // the five minutes of a morning run from six to noon
  const mins = 360 + Math.floor((Math.min(t, MORNING.seconds) / MORNING.seconds) * 36) * 10;
  const h = Math.floor(mins / 60), m = String(mins % 60).padStart(2, '0');
  return `${h > 12 ? h - 12 : h}:${m} ${h >= 12 ? 'pm' : 'am'}`;
};

export function panelHtml(v: View): string {
  if (v.phase === 'before') {
    const [name, about] = TODAY[v.weather];
    return `<h2>Morning ${v.day} · ${name}</h2>
      <p class="soft intro">${about}</p>
      ${controls(v.settings)}
      <button class="go" data-do="open">Open the stall</button>`;
  }
  const m = v.morning!;
  if (v.phase === 'open') {
    const head = `<div class="row"><span class="num" data-live="clock">${clock(m.time)}</span><span class="num" data-live="sold"></span></div><div class="bar"><i data-live="bar"></i></div>`;
    return v.changing
      ? `${head}${controls(v.settings)}<p class="soft">Changes count from the next cup you pour.</p><button class="quiet" data-do="done-changing">Done</button>`
      : `${head}<button class="quiet" data-do="change">Cup and price</button>`;
  }
  const t = m.tally, made = t.took + t.tips - t.cost;
  const row = (label: string, value: string, cls = '') => `<div class="row ${cls}"><span>${label}</span><span class="num">${value}</span></div>`;
  return `<h2>Morning ${v.day} is over</h2>
    <div class="result">
      ${row('Cups sold', String(t.sold))}
      ${row('Money taken', rupees(t.took))}
      ${t.tips ? row('Tips', rupees(t.tips)) : ''}
      ${row('Milk, patti, sugar and gas', `− ${rupees(t.cost)}`)}
      ${row('You made', rupees(made), 'total')}
    </div>
    <p>${advice(t)}</p>
    <p class="soft">Your name: ${v.starsBefore.toFixed(2)} → ${m.stars.toFixed(2)} stars.</p>
    <button class="go" data-do="next">Set up morning ${v.day + 1}</button>`;
}

/** The numbers that move while the stall is open, changed in place so buttons under a thumb stay put. */
export function updateLive(root: HTMLElement, m: Morning): void {
  const set = (name: string, text: string) => { const el = root.querySelector<HTMLElement>(`[data-live="${name}"]`); if (el && el.textContent !== text) el.textContent = text; };
  set('clock', m.time >= MORNING.seconds ? 'Last cups' : clock(m.time));
  set('sold', `${m.tally.sold} ${m.tally.sold === 1 ? 'cup' : 'cups'} · ${rupees(m.tally.took + m.tally.tips)}`);
  const bar = root.querySelector<HTMLElement>('[data-live="bar"]');
  if (bar) bar.style.width = `${Math.min(100, (m.time / MORNING.seconds) * 100)}%`;
}
