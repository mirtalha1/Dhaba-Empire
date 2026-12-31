import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PEOPLE, WHO } from '../src/content/characters.ts';
import { MOOD, NAME, PRICE } from '../src/content/economy.ts';
import { answer, newGame, open, run, type Game } from '../src/rules/game.ts';
import { advance, openMorning, spotOf, usualStall, type Settings } from '../src/rules/morning.ts';
import { blankMemories, cardOf, lessonOn, marketPage, milkFactor, settle, type Guest } from '../src/rules/people.ts';
import { KEEP_APART, apartBy, mayBeBeside } from '../src/rules/places.ts';
import { parse } from '../src/save.ts';
import { panelHtml, type View } from '../src/screens/panel.ts';
import { friends } from '../tools/players.ts';

const settings: Settings = { recipe: [3, 4, 3], price: PRICE.start };
const akram = (cup: Guest['cup']): Guest => ({ who: 'master', at: 20, cup, close: false, friend: false });
const sakina = (cup: Guest['cup']): Guest => ({ who: 'amma', at: 100, cup, close: false, friend: false });

test('one with a name is poured their own cup, likes it and says so after tasting', () => {
  const m = openMorning(3, usualStall(NAME.start), settings, [], [akram([...PEOPLE.master.cup])]);
  let tip = 0, id = 0;
  while (!m.done) {
    for (const h of advance(m, 1)) if (h.type === 'paid' && m.customers.find((c) => c.id === h.id)?.who === 'master') [tip, id] = [h.tip, h.id];
  }
  assert.ok(id, 'he was served');
  assert.equal(tip, MOOD.tip);
  assert.deepEqual(m.tally.guests!.map((g) => [g.who, g.off]), [['master', 0]]);
  // "beta" waits until a cup has been right once, so the line is heard without it
  const { line } = m.tally.guests![0];
  assert.ok(PEOPLE.master.right.some((l) => l.replace(/, beta/g, '') === line), line);
});

test('a cup that is not theirs is told apart by what is furthest out', () => {
  const m = openMorning(3, usualStall(NAME.start), settings, [], [akram(null)]);
  while (!m.done) advance(m, 1);
  const [cup] = m.tally.guests!;
  assert.equal(cup.off, 3);
  // too sweet by two bars, which is more than the one of milk
  assert.ok(PEOPLE.master.wrong[2][1].map((l) => l.replace(/, beta/g, '')).includes(cup.line), cup.line);
});

test('a morning ends even when the shelf runs out before one with a name arrives', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const stall = { ...usualStall(NAME.start), shelf: { milk: 30, patti: 40, sugar: 30, gur: 0 } };
    const m = openMorning(seed, stall, settings, [], [akram(null), sakina(null)]);
    advance(m, 600);
    assert.ok(m.done, `morning ${seed} never ended`);
  }
});

test('knowing someone by name lets them stand near you, and strangers still keep apart', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const m = openMorning(seed, usualStall(5), settings, [], [akram(null), sakina(null)]);
    while (!m.done) {
      advance(m, 0.5);
      const held = m.customers.filter((c) => c.place && c.stage !== 'leaving' && c.stage !== 'gone');
      for (const a of held) for (const b of held) {
        if (a.id < b.id && !mayBeBeside(a, b)) assert.ok(apartBy(spotOf(a.place!), spotOf(b.place!)) >= KEEP_APART, `morning ${seed}`);
      }
    }
  }
});

/** Those who come from the first chapter. */
const HOME = WHO.filter((who) => !PEOPLE[who].city);
const EARLY = HOME.filter((who) => !PEOPLE[who].chapter);

test('a player who listens reaches the lesson, the school and the calf', () => {
  for (let seed = 1; seed <= 5; seed++) {
    const { g, told } = friends(seed, 30, 'yes');
    assert.equal(told.length, EARLY.reduce((a, who) => a + PEOPLE[who].scenes.length, 0), told.map((t) => t.title).join(', '));
    assert.ok(told.find((t) => t.title === 'The first lesson')!.day <= 20);
    assert.ok(lessonOn(g.people));
    assert.equal(milkFactor(g.people), 0.9);
    assert.deepEqual(marketPage(g.people), ['milk', 'patti', 'sugar']);
  }
});

test('saying no is remembered, and the story goes its other way', () => {
  const { g, told } = friends(1, 30, 'no');
  assert.ok(told.some((t) => t.title === 'Under the trees by the station'));
  assert.ok(!lessonOn(g.people));
  assert.equal(milkFactor(g.people), 0.95);
  assert.deepEqual(marketPage(g.people), ['patti', 'sugar']);
});

test('with the same cup as everyone, they are met and nothing more', () => {
  const { g, told } = friends(1, 20, 'yes', false);
  assert.deepEqual(told.map((t) => t.who), ['master', 'amma']);
  assert.ok(EARLY.every((who) => g.people[who].wrongRun >= 3));
});

/** A stall with his slates question waiting. */
const asked = (cash: number): Game => {
  const g = { ...newGame(1, 0), cash };
  Object.assign(g.people.master, { met: 1, cups: 4, scene: 3, sceneDay: 6, pending: true });
  return g;
};

test('a yes is paid for once, and cannot be said without the money', () => {
  const poor = asked(500);
  assert.equal(answer(poor, 'master', 'yes'), false);
  assert.equal(poor.cash, 500);
  assert.ok(cardOf('master', poor.people.master), 'the question waits');
  const g = asked(700);
  assert.equal(answer(g, 'master', 'ok'), false);
  assert.ok(answer(g, 'master', 'yes'));
  assert.equal(g.cash, 100);
  assert.equal(answer(g, 'master', 'yes'), false);
  assert.equal(g.cash, 100);
});

test('nothing is answered while the stall is open', () => {
  const g = asked(5000);
  assert.ok(open(g));
  assert.equal(answer(g, 'master', 'yes'), false);
  run(g, 10);
});

test('a stall saved before the people with names keeps everything and meets them from here', () => {
  const now = { ...newGame(4, 0), cash: 4321, day: 9, things: ['slate' as const] };
  const { people, ...before } = now;
  const g = parse(JSON.stringify({ ...before, v: 1 }));
  assert.ok(g && g !== 'newer');
  assert.deepEqual(g, now);
});

test('once the later chapters are reached, all six stories can be heard to their end, either way', () => {
  for (const reply of ['yes', 'no'] as const) {
    const { g, told, lowest } = friends(2, 60, reply, true, [1, 1]);
    assert.equal(told.length, HOME.reduce((a, who) => a + PEOPLE[who].scenes.length, 0), told.map((t) => `${t.day} ${t.title}`).join(', '));
    assert.ok(lowest >= 0);
    assert.ok(HOME.every((who) => !g.people[who].pending));
  }
});

test('an unread story for one person never blocks another, and a met card is put away after a week unread', () => {
  const people = blankMemories();
  Object.assign(people.master, { met: 1, cups: 4, scene: 2, sceneDay: 2, pending: true });
  Object.assign(people.amma, { met: 1, cups: 0, scene: 0, sceneDay: 0 });
  settle(people, [{ who: 'master', off: 0, line: '' }, { who: 'amma', off: 0, line: '' }], 3);
  assert.equal(people.master.scene, 2, 'the unread part is still waiting');
  assert.equal(people.master.pending, true);
  assert.equal(people.amma.scene, 1, 'the other person’s story still comes');
  assert.equal(people.amma.pending, true);
  assert.equal(people.amma.sceneDay, 3);

  const question = blankMemories();
  Object.assign(question.master, { met: 1, cups: 4, scene: 3, sceneDay: 2, pending: true });
  Object.assign(question.amma, { met: 1, cups: 0, scene: 0, sceneDay: 0 });
  settle(question, [{ who: 'amma', off: 0, line: '' }], 3);
  assert.equal(question.master.scene, 3, 'a real question waits for its answer');
  assert.equal(question.master.pending, true);
  assert.equal(question.amma.scene, 1, 'and still does not block another person');

  const met = blankMemories();
  Object.assign(met.painter, { met: 2, cups: 1, scene: 1, sceneDay: 2, pending: true });
  settle(met, [], 2);
  assert.equal(met.painter.pending, true, 'the met card is shown on the morning after');
  settle(met, [], 8);
  assert.equal(met.painter.pending, true, 'it may have to wait for a morning of its own');
  settle(met, [], 9);
  assert.equal(met.painter.pending, false, 'left unread for a week, it is put away');
  assert.equal(cardOf('painter', met.painter), null);
});

test('only a real question waits for an answer; an unread story is a compact row above the recipe', () => {
  const view = (g: Game, extra: Partial<View> = {}): View => ({
    g, tab: 'today', plan: 'recipe', shop: 'stall', aisle: 'chai', trying: null, reading: false, changing: false, closing: false,
    erasing: false, person: null, said: null, looking: false, moving: null, visiting: false, hurry: false, earned: null, ...extra,
  });
  const g = newGame(1, 0);
  Object.assign(g.people.master, { met: 1, cups: 1, scene: 1, sceneDay: 2, pending: true });
  Object.assign(g.people.amma, { met: 1, cups: 2, scene: 2, sceneDay: 2, pending: true });
  const page = panelHtml(view(g));
  assert.match(page, /class="shelf story-row"/);
  // one of the two has this morning, and the other the next
  assert.equal((page.match(/data-do="story\.(master|amma)"/g) ?? []).length, 1);
  const next = panelHtml(view({ ...g, told: { day: 1, id: 'amma', had: { amma: 1, master: 0 } } }));
  assert.match(next, /data-do="story\.amma"/);
  assert.match(page, /<b>Story<\/b>/);
  assert.match(page, /Go on/);
  assert.ok(page.indexOf('story-row') < page.indexOf('plan-tabs'), 'the story row sits above the recipe');
  assert.ok(!page.includes('Thirty-four years'), 'the long story text waits until it is opened');
  assert.ok(!page.includes('data-do="ans.master.ok"'));
  const open = panelHtml(view(g, { story: 'master' }));
  assert.ok(open.includes('Thirty-four years'));
  assert.match(open, /data-do="ans\.master\.ok"/);

  const q = newGame(1, 0);
  Object.assign(q.people.master, { met: 1, cups: 4, scene: 3, sceneDay: 6, pending: true });
  const question = panelHtml(view(q));
  assert.match(question, /data-do="ans\.master\.yes"/);
  assert.ok(!question.includes('data-do="story.master"'));
  assert.equal(answer(g, 'master', 'yes'), false, 'a story is not a question');
  assert.ok(answer(g, 'master', 'ok'));
  assert.equal(answer(g, 'master', 'ok'), false);
});
