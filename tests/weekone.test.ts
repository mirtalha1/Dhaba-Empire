// The final review of week 1 (31 December). Mir: "we cant control cake rusk recipe"
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dishPull } from '../src/rules/dishes.ts';
import { change, eventOf, newGame, pageToday, run, stockAndOpen, asked, answerVisit, weatherOf, whyServe, type Game } from '../src/rules/game.ts';
import { pageKey } from '../src/rules/notebook.ts';
import { nextBuy } from '../src/rules/shop.ts';
import { THINGS } from '../src/content/economy.ts';
import { panelHtml, type View } from '../src/screens/panel.ts';

const view = (g: Game, plan?: View['plan']): View => ({
  g, tab: 'today', plan, shop: 'stall', aisle: 'chai', trying: null, reading: false, changing: false, closing: false,
  erasing: false, person: null, said: null, looking: false, moving: null, visiting: false, hurry: false, earned: null,
});
const stall = (things: string[], more: Partial<Game> = {}): Game => ({ ...newGame(1, 0), day: 6, cash: 6000, things, ...more }) as Game;

test('cake rusk is bought from the baker: it has a price and no recipe', () => {
  const menu = panelHtml(view(stall(['rusks']), 'menu'));
  assert.doesNotMatch(menu, /Pieces|Toasting|data-dish/);
  assert.match(menu, /data-ask="rusk\.1"/);
  // the chooser is only there when there is something else to cook
  assert.doesNotMatch(menu, /Recipe for/);
  assert.match(panelHtml(view(stall(['rusks', 'nasreen']), 'menu')), /data-ask="rusk\.1"/);
});

test('levels set for the rusk in an older save change nothing', () => {
  for (const sky of ['clear', 'fog', 'rain', 'heat', 'dust'] as const)
    assert.equal(dishPull('rusk', { dishes: { rusk: [5, 1] } }, sky, null), 1);
  const g = stall(['rusks']);
  change(g, { ...g.settings, dishes: { rusk: [5, 1] } });
  assert.ok(stockAndOpen(g));
  while (g.phase === 'open') { run(g, 1); if (asked(g)) answerVisit(g, false); }
  assert.ok(g.report!.rusks! > 0);
});

test('what the last such day taught is beside the hint, and never the amounts', () => {
  const g = stall([]), key = pageKey(weatherOf(g), eventOf(g)?.id);
  const page = { recipe: [3, 3, 3], masala: [], sweet: null, brew: null, taste: 0.8, clue: [1, false] };
  (g as { book?: unknown }).book = { pages: { [key]: page }, spices: {} };
  if (!pageToday(g)) assert.fail('the page was not found under its own key');
  assert.match(panelHtml(view(g)), /Last time: more patti/);
  Object.assign(page, { found: true, clue: undefined });
  assert.match(panelHtml(view(g)), /You know this cup/);
});

test('the kettle is put forward once more would want a cup than the hands can pour', () => {
  let tight = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const g = { ...newGame(seed, 0), day: 6, cash: 9000, stars: 0.6, steps: [4], things: ['slate', 'matka', 'sacking', 'rusks', 'board', 'tarpal'] } as Game;
    const w = whyServe(g);
    if (w.wanted > w.pour && w.pour <= w.room) { tight++; assert.equal(nextBuy(g)!.id, 'kettle', `seed ${seed}`); }
  }
  assert.ok(tight > 3, `${tight} tight mornings`);
});

test('what a thing does in the first weeks is said in its first sentence, the only one the list shows', () => {
  const plain: Record<string, RegExp> = {
    garland: /more people stop/, rusks: /takes a rusk/, packets: /take a packet/, radio: /tip more often/, gulab: /more people stop/,
    jhandi: /more people stop/, elaichi: /cup a little better/, adrak: /cup better in fog and rain/, bench: /name grows faster/, laltain: /more people stop/, bashir: /Pours faster/,
  };
  for (const [id, says] of Object.entries(plain)) assert.match(THINGS.find((t) => t.id === id)!.does.split('. ')[0], says, id);
});
