// What Baba Karam Din has to say: on the morning card, and at his cart.
import { BABA, WORDS } from '../content/baba.ts';
import { SEASON_DAYS } from '../content/calendar.ts';
import { babaDish, babaShare, babaStage, daysLeft, sacksAsked, wentHalves } from '../rules/baba.ts';
import type { Game } from '../rules/game.ts';

const rupees = (n: number): string => `Rs ${n.toLocaleString('en-PK')}`;
const face = '<canvas data-face="baba" aria-hidden="true"></canvas>';
const answer = (act: string, words: string, off = false): string => `<button class="quiet" data-do="${act}"${off ? ' disabled' : ''}>${words}</button>`;

export function babaWords(g: Game): string {
  const stage = babaStage(g);
  if (stage === 'rumour') return `<h3>Word from the bus stop</h3><p>${WORDS.rumour}</p>`;
  if (!stage) return '';
  const dish = babaDish(g.day), left = daysLeft(g.day);
  if (stage === 'waiting') {
    return `${face}<h3>Baba Karam Din</h3><p class="quote">${WORDS.hello}</p><p>${WORDS.story}</p><p>${WORDS.deal}</p>
      <p class="soft">Just now he has ${dish.name.toLowerCase()}. Your part is ${rupees(dish.share)} a plate, and it costs you nothing.</p>
      <div class="answers">${answer('baba.yes', 'Welcome, Baba ji')}${g.baba!.later ? '' : answer('baba.no', 'Not now')}</div>`;
  }
  if (sacksAsked(g)) {
    return `${face}<h3>Baba Karam Din: ${dish.name}</h3><p class="quote">${WORDS.halves}</p>
      <p class="soft">Go halves for ${rupees(BABA.stake)} and your part of a plate goes from ${rupees(dish.share)} to ${rupees(Math.round(dish.share * BABA.halves))} for ${left === SEASON_DAYS ? 'the whole season' : `the ${left} days left of this season`}. How much he sells hangs on the weather.</p>
      <div class="answers">${answer('baba.halves', `Go halves · ${rupees(BABA.stake)}`, g.cash < BABA.stake)}${answer('baba.leave', 'Leave it to him')}</div>`;
  }
  return `${face}<h3>Baba Karam Din: ${dish.name}</h3><p class="quote">“${dish.calls[g.day % dish.calls.length]}”</p><p>${dish.does}</p>
    <p class="soft">He buys his own goods and cooks his own way. ${rupees(babaShare(g))} of every plate comes to you${wentHalves(g) ? ', as you went halves on the sacks' : ''}. ${left === 1 ? 'Today is the last day of this.' : `${left} days of this left.`}</p>`;
}
