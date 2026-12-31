import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EVENTS } from '../src/content/events.ts';
import { eventById, leansToday, weatherLikes } from '../src/rules/events.ts';
import { readFileSync } from 'node:fs';
import { newGame, run, stockAndOpen, type Game } from '../src/rules/game.ts';
import { POOR_CUP_LINES, SOLD_OUT_LINES } from '../src/content/lines.ts';
import { wantWords, actHtml, panelHtml, tabName, type View } from '../src/screens/panel.ts';

const view = (g: Game, plan?: View['plan']): View => ({
  g, tab: 'today', plan, shop: 'stall', aisle: 'chai', trying: null, reading: false, changing: false, closing: false,
  erasing: false, person: null, said: null, looking: false, moving: null, visiting: false, hurry: false, earned: null,
});

test('the morning plan shows one of three parts at a time, under the forecast', () => {
  const g = newGame(1, 0);
  const recipe = panelHtml(view(g)), price = panelHtml(view(g, 'price')), menu = panelHtml(view(g, 'menu'));
  assert.ok(recipe.includes('data-cup=') && !recipe.includes('data-price='));
  assert.ok(price.includes('data-price=') && !price.includes('data-cup='));
  assert.ok(menu.includes('Nothing else is sold beside the chai yet.'));
  for (const html of [recipe, price, menu]) assert.ok(html.indexOf('class="fore"') < html.indexOf('plan-tabs'));
});

test('the bottom tab is named for what it shows', () => {
  const g = newGame(1, 0);
  assert.equal(tabName(g), 'Plan');
  assert.equal(tabName({ ...g, phase: 'done' }), 'Result');
});

test('the morning stocks up and opens in one tap, and shelf-filling has one name', () => {
  const g = newGame(1, 0), day1 = view(g);
  const first = panelHtml(day1) + actHtml(day1);
  assert.doesNotMatch(first, /Not enough for today|Buy stock first|Top up|Buy what you can|Stock up for/);
  assert.match(actHtml(day1), /<button class="go" data-do="open">Open the stall<small>Up to Rs [\d,]+ taken · Stars up to \+0\.\d\d<\/small><\/button>/);
  const short = { ...newGame(1, 0), day: 5, cash: 5000, shelf: { milk: 0, patti: 0, sugar: 0, gur: 0 } } as Game;
  const text = panelHtml(view(short)) + actHtml(view(short));
  // what the button is about to buy is not worth a word
  assert.doesNotMatch(actHtml(view(short)), /short-note/);
  assert.match(actHtml(view(short)), /<button class="go" data-do="open">Stock up & open<small>Rs [\d,]+ to stock · Up to Rs [\d,]+ taken · Stars (?:hold|(?:up to \+|−)[\d.]+)<\/small><\/button>/);
  assert.doesNotMatch(text, /Buy stock first|Top up|Buy what you can|Stock up for/);
  const broke = { ...short, cash: 0 } as Game;
  assert.match(actHtml(view(broke)), /You can only afford \d+ cups today\. About \d+ may want one\./);
  assert.match(actHtml(view(broke)), /<button class="go" data-do="open">Stock up & open<small>10 cups on udhaar · Up to Rs [\d,]+ taken · Stars (?:hold|(?:up to \+|−)[\d.]+)<\/small><\/button>/);
  const market = { ...view(short), tab: 'stock', stock: 'market' } as View;
  assert.match(panelHtml(market), /<button class="quiet" data-do="topup">Stock up · Rs [\d,]+<\/button>/);
});

test('the settings menu keeps the standard list layout: left rows, switches, headings and gold Back', () => {
  const src = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/screens/style.css', import.meta.url), 'utf8');
  assert.match(src, /<h2>Settings<\/h2>/);
  assert.match(src, /class="opt" role="switch" aria-checked="\$\{on\}"/);
  assert.match(src, /<button class="go" data-sound="close">Back to the stall<\/button>/);
  assert.match(css, /#soundbox \.opt \{[^}]*justify-content: space-between;[^}]*text-align: left/);
  assert.match(css, /#soundbox \.sw \{/);
  assert.match(css, /\[aria-checked="true"\] \.sw::before \{[^}]*background: var\(--gold\)/);
});

test('the Plan can be read at a glance: what people want, who is coming, the goal and one new thing before the recipe', () => {
  const page = panelHtml(view(newGame(1, 0)));
  const order = ['class="fore"', 'People want their usual cup', '</b> coming', 'can serve <b>40</b>', 'Today’s goal:', '+Rs 50', 'For your stall: Price slate', 'plan-tabs', 'Doodh (milk)', 'Faster, weaker', 'Slower, better'];
  let last = -1;
  for (const text of order) {
    const at = page.indexOf(text);
    assert.ok(at > last, `${text} should come after ${order[order.indexOf(text) - 1] ?? 'start'} (at ${at}, last ${last})`);
    last = at;
  }
  assert.ok(!page.includes('No best recipe for a day like this yet'));
});

test('the day-over is a score, one lesson and tomorrow, with the money and the reasons behind a tap', () => {
  const g = newGame(3, 0);
  assert.ok(stockAndOpen(g));
  while (g.phase === 'open') run(g, 10);
  g.report!.missed = 5;
  const page = panelHtml({ ...view(g), tab: 'today' });
  const order = ['sold <b>', 'walked off <b>', 'made <b>', 'stars <b>', 'class="lesson"', 'Goal met:', 'Tomorrow: ', '<details class="more" data-more="today">', 'Who bought and who left', 'Cash box at the start', 'Cash box now'];
  let last = -1;
  for (const text of order) {
    const at = page.indexOf(text);
    assert.ok(at > last, `${text} should come after ${order[order.indexOf(text) - 1] ?? 'start'} (at ${at}, last ${last})`);
    last = at;
  }
});

// Mir: "menu topup doesnt show as a button"
test('running low on the menu dishes always leaves a top up button on the Menu tab', () => {
  const g = { ...newGame(5, 0), day: 12, things: ['rusks', 'packets'], larder: { rusk: 0, packet: 0 }, cash: 5000 } as Game;
  const page = panelHtml(view(g, 'menu'));
  assert.match(page, /Left: rusks none, snack packets none/);
  assert.match(page + actHtml(view(g, 'menu')), /<button[^>]*data-do="topup"/);
  // and it is drawn as a button, not as plain text on the same dark ground
  const css = readFileSync(new URL('../src/screens/style.css', import.meta.url), 'utf8');
  assert.match(css, /button\[data-do="topup"\] \{ background: var\(--gold\)/);
});

test('the day-over and lost list use plain words, and tomorrow’s event is said plainly', () => {
  const g = { ...newGame(1, 0), day: 2 } as Game;
  assert.ok(stockAndOpen(g));
  while (g.phase === 'open') run(g, 10);
  const page = panelHtml(view(g));
  assert.match(page, /Tomorrow: [a-z ]+, truck convoy/);
  assert.ok(!page.includes('Word on the road'));
  Object.assign(g.report!, { dear: 0, poor: 6, slow: 0, missed: 0, sold: 10 });
  const poor = panelHtml(view(g));
  assert.ok(poor.includes('Didn’t like the chai'));
  assert.ok(!poor.includes('Wanted a better cup'));
  assert.ok(POOR_CUP_LINES.some((line) => poor.includes(line)), 'one voice line for the top reason');
  Object.assign(g.report!, { poor: 0, missed: 5 });
  const out = panelHtml(view(g));
  assert.ok(out.includes('The chai ran out'));
  assert.ok(!out.includes('It had run out'));
  assert.ok(SOLD_OUT_LINES.filter((line) => !line.includes('{aaun')).some((line) => out.includes(line)));
});

test('a bare Day 1 has no dead “What earned it?” button until something is owned', () => {
  const g = newGame(3, 0);
  assert.ok(stockAndOpen(g));
  while (g.phase === 'open') run(g, 10);
  assert.ok(!panelHtml(view(g)).includes('What earned it?'));
  g.things = ['garland'];
  assert.ok(panelHtml(view(g)).includes('data-do="earned"'));
});

test('Jantri, Raunaq and the sweetener labels carry their plain-word glosses', () => {
  const g = newGame(1, 0);
  assert.ok(panelHtml({ ...view(g), tab: 'goal' }).includes('Jantri · the week ahead'));
  assert.ok(panelHtml({ ...view(g), tab: 'grow', shop: 'decor' }).includes('Raunaq (the look)'));
  const withGur = { ...newGame(1, 0), things: ['gur'] } as Game;
  const plan = panelHtml(view(withGur));
  assert.match(plan, /data-sweet=""[^>]*>Cheeni \(sugar\)<\/button>/);
  assert.match(plan, /data-sweet="gur"[^>]*>Gur \(jaggery\)<\/button>/);
});

// Mir, 30 December: "do you tihnk text presented this way might be too much exposition for a game"
test('the top of the Plan stays short on any day of the first two weeks, and says what people want', () => {
  for (let seed = 0; seed < 12; seed++) for (let day = 1; day <= 14; day++) {
    const g = { ...newGame(seed, 0), day, cash: 3000 } as Game, page = panelHtml(view(g));
    const top = page.slice(0, page.search(/class="(?:shelf thing|more waits)/)).replace(/<[^>]+>/g, ' ').trim().split(/\s+/);
    assert.ok(top.length <= 48, `seed ${seed} day ${day}: ${top.length} words: ${top.join(' ')}`);
    assert.match(page, /class="want">People want /);
    assert.ok(!page.includes('class="bringer"'), 'who brings a thing is told in the Shop');
  }
});

test('the hint leans the way the day does, and never gives the amount', () => {
  assert.equal(wantWords(leansToday('clear')), 'People want their usual cup');
  assert.equal(wantWords(leansToday('fog')), 'People want it strong');
  assert.equal(wantWords(leansToday('heat')), 'People want it light');
  assert.equal(wantWords(leansToday('rain')), 'People want it milky and sweet');
  assert.equal(wantWords(leansToday('clear', eventById('convoy'))), 'People want it strong and sweet');
  for (const sky of ['clear', 'fog', 'heat', 'rain', 'dust'] as const) for (const e of [null, ...EVENTS]) {
    const words = wantWords(leansToday(sky, e));
    assert.doesNotMatch(words, /undefined|\d/, words);
    assert.deepEqual(weatherLikes([3, 4, 3], sky, e), leansToday(sky, e).map((v, i) => Math.min(5, [3, 4, 3][i] + v)), 'the hint and the rules agree');
  }
});

// Mir, 31 December, pasted a day 9 with an offer, Baba's sacks, a story, the dish stars and the staff list one after another
test('however much is waiting, it is one row that names it, and the recipe comes straight after', () => {
  const g = { ...newGame(1, 0), day: 9, cash: 3000, things: ['slate', 'garland', 'elaichi', 'matka', 'rusks', 'bashir'] } as Game;
  Object.assign(g.people.master, { met: 1, cups: 1, scene: 1, sceneDay: 8, pending: true });
  Object.assign(g.people.amma, { met: 1, cups: 2, scene: 2, sceneDay: 8, pending: true });
  g.told = { day: 9, id: 'master', had: { master: 9 } };
  const page = panelHtml(view(g)), fold = page.indexOf('<details class="more waits"'), end = page.indexOf('</details>', fold);
  assert.ok(fold > 0, 'gathered');
  const names = page.slice(fold, page.indexOf('</summary>', fold));
  assert.match(names, /\d waiting/);
  // one new thing a day: the other story waits for a morning of its own
  assert.equal([/Master Akram/, /Amma Sakina/].filter((x) => x.test(names)).length, 1);
  // with the row closed, this is all there is to read before the bars
  const shut = (page.slice(0, page.indexOf('</summary>', fold)) + page.slice(end, page.indexOf('Doodh (milk)', end))).replace(/<[^>]+>/g, ' ').trim().split(/\s+/);
  assert.ok(shut.length <= 60, `${shut.length} words: ${shut.join(' ')}`);
  assert.ok(!/days worked|Choose a dish|Your people/.test(page));
});
