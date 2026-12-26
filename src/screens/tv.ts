// The TV: what is on it this minute, and the card it comes up in when tapped. It changes no rules.
import { eventOf, pricesOf, weatherOf, type Game } from '../rules/game.ts';
import { festivalOn } from '../rules/calendar.ts';
import { hourAt, hoursOf, spanOf } from '../rules/day.ts';
import { GOODS } from '../content/economy.ts';
import { CREW, Tele, tele, type TvNow } from '../views/paint/tele.js';

const PHASE = { before: 'plan', open: 'day', done: 'result' } as const;

export function tvNow(g: Game): TvNow {
  const m = g.phase === 'open' ? g.morning : null, night = g.things.includes('meter'), prices = pricesOf(g), event = eventOf(g)?.id ?? null, feast = festivalOn(g.day)?.festival.id ?? '';
  const by = (['milk', 'sugar', 'patti'] as const).map((id) => [id, prices[id] / GOODS[id].rupees] as const).sort((a, b) => a[1] - b[1]), [low, high] = [by[0], by[by.length - 1]];
  const o: TvNow = {
    day: g.day, sky: weatherOf(g), event, odds: 100, phase: PHASE[g.phase], chan: g.channel ?? '', feast, stars: g.stars, town: '', fast: false,
    hour: m ? hourAt(m, m.time, night) - hoursOf(m, night)[0] : 0, p: m ? Math.min(1, m.time / spanOf(m)) : 0,
    dear: g.phase !== 'done' && high[1] > 1.12 ? high[0] : '', cheap: g.phase !== 'done' && low[1] < 0.9 ? low[0] : '', lit: event !== 'bijli' || g.things.includes('generator'),
  };
  o.show = Tele.show(o);
  return o;
}

export function tvHtml(): string {
  return `<div class="tv-top"><h2 data-tv="title"></h2><p class="soft" data-tv="sub"></p></div>
    <canvas data-tv="set" width="170" height="142" role="img" aria-label="The TV, with the people of the dhaba in front of it"></canvas>
    <div class="tv-words"><p lang="ur-Latn" data-tv="said"></p><p class="soft" data-tv="meant"></p></div>
    <div class="pot many" role="group" aria-label="Channel"><div>${Object.entries(Tele.CHAN).map(([id, name]) => `<button data-chan="${id}">${name}</button>`).join('')}</div></div>`;
}

/** Draws the picture for this moment, and puts the words under it. `now` is in seconds. */
export function paintTv(card: HTMLElement, g: Game, now: number, moving: boolean): void {
  const at = (name: string) => card.querySelector<HTMLElement>(`[data-tv="${name}"]`);
  const canvas = at('set') as HTMLCanvasElement | null;
  if (!canvas) return;
  const o = tvNow(g), show = o.show!, live = show === 'match', off = show === 'off';
  const watching = [CREW.me, ...(['bashir', 'nasreen', 'guddu'] as const).filter((id) => (g.things as readonly string[]).includes(id)).map((id) => CREW[id])];
  tele.set(canvas, show, o, now, moving, watching);
  const [title, sub] = off ? ['No picture', 'The bijli is gone'] : Tele.title(show, o), [said, meant] = off ? ['Bijli ka intezar...', 'The TV comes back when the bijli does.'] : Tele.words(show, o, now);
  const set = (name: string, text: string) => { const el = at(name); if (el && el.textContent !== text) el.textContent = text; };
  set('title', title); set('sub', live ? `${sub}. Nobody gives up the remote while Pakistan is playing.` : sub); set('said', said); set('meant', meant);
  card.querySelectorAll<HTMLButtonElement>('[data-chan]').forEach((b) => {
    const on = live ? b.dataset.chan === 'match' : b.dataset.chan === o.chan;
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.disabled = live || off;
  });
}
