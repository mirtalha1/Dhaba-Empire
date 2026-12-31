import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BODY, COTS, ENDS, FRONT, GAP, RETURN, seatsOut, STAND, WAIT, tooClose } from '../src/rules/places.ts';
import { layout, ROOM } from '../src/views/layout.ts';
import { newGame, nextDay, offeredNow, run, stockAndOpen, type Game } from '../src/rules/game.ts';
import { inUse, perksOf, type ThingId } from '../src/rules/things.ts';

// Mir: "some wait behind the stall on the wfield? or wall i cant tell what it is".
test('every place to wait, stand, take a cup or put one down is in front of the table', () => {
  for (const [name, list] of [['wait', WAIT], ['stand', STAND], ['ends', [ENDS.left, ENDS.right]], ['return', [RETURN.left, RETURN.right]]] as const) {
    for (const spot of list) assert.ok(spot.y > FRONT, `${name} place ${JSON.stringify(spot)} is behind the table line`);
  }
  for (const cot of COTS) assert.ok(cot.gate.y > FRONT, `${cot.thing} gate is in front`);
});

// Mir: "people returning cups overlap with people wait".
test('waiting people are clear of the counter ends, and of one another and the standing row', () => {
  for (const [i, a] of WAIT.entries()) {
    for (const [name, b] of [['counter', ENDS.left], ['counter', ENDS.right], ['return', RETURN.left], ['return', RETURN.right]] as const) {
      assert.ok(!tooClose(a, b), `waiting place ${i} ${JSON.stringify(a)} overlaps the ${name} end ${JSON.stringify(b)}`);
    }
    for (const [j, b] of STAND.entries()) assert.ok(!tooClose(a, b), `waiting place ${i} overlaps standing place ${j}`);
    for (const b of WAIT.slice(i + 1)) assert.ok(!tooClose(a, b), `waiting places ${JSON.stringify(a)} and ${JSON.stringify(b)} overlap`);
  }
  for (const [i, a] of STAND.entries()) {
    for (const [name, b] of [['counter', ENDS.left], ['counter', ENDS.right], ['return', RETURN.right], ['return', RETURN.left]] as const) {
      assert.ok(!tooClose(a, b), `standing place ${i} overlaps the ${name} end`);
    }
    for (const b of STAND.slice(i + 1)) assert.ok(!tooClose(a, b), `standing places ${JSON.stringify(a)} and ${JSON.stringify(b)} overlap`);
  }
});

test('the queue and the stall fit the room the picture leaves them', () => {
  const xs = [...WAIT, ...STAND, ENDS.left, ENDS.right].flatMap((s) => [s.x - 8, s.x + 8]);
  assert.ok(Math.max(...xs) - Math.min(...xs) <= ROOM, `the places span ${Math.max(...xs) - Math.min(...xs)} of ${ROOM}`);
  assert.ok(WAIT.every((s) => s.y < 26), 'no waiting place is out in the road');
  assert.ok(WAIT.length >= 6, 'there is still an overflow place on each side for a full queue');
  assert.ok(BODY.x > 11.5 && BODY.y > 4, 'the body metric covers the drawn kameez and a step');
});

// Mir: "shoudnt having some benches for seating high proiroty for a chaidhaba?"
test('the bench comes in the first week, seats two, is put away in rain and makes way for the third charpai', () => {
  const g = { ...newGame(1, 0), day: 3, served: 70, phase: 'done' } as Game;
  assert.ok(!offeredNow(g).some((t) => t.id === 'bench'), 'a bare start');
  nextDay(g);
  assert.ok(offeredNow(g).some((t) => t.id === 'bench'), 'on sale from day 4');
  assert.deepEqual(perksOf(['bench']).seats, [0, 2]);
  assert.equal(perksOf(inUse(['bench', 'tarp'], 'rain')).seats, undefined);
  assert.deepEqual(seatsOut(['bench', 'charpai', 'charpai2', 'charpai3'], false).map((s) => s.thing), ['charpai', 'charpai2', 'charpai3']);
});

// Mir: "bench is too close to the road and maybe allow two benches to be bought?"
test('a second bench follows the first, seats two more, and makes way for the second charpai', () => {
  const g = { ...newGame(1, 0), day: 5, served: 90, steps: [4] } as Game;
  assert.ok(!offeredNow(g).some((t) => t.id === 'bench2'), 'not before the first');
  g.things = ['bench'];
  assert.ok(offeredNow(g).some((t) => t.id === 'bench2'));
  assert.deepEqual([...perksOf(['bench', 'bench2']).seats!].sort(), [0, 2, 4, 5]);
  assert.equal(perksOf(inUse(['bench', 'bench2'], 'rain')).seats, undefined);
  assert.deepEqual(seatsOut(['bench', 'bench2', 'charpai', 'charpai2'], false).map((s) => s.thing), ['charpai', 'charpai2', 'bench']);
});

// Mir: "standing and drinking people are overlaooing"
test('nobody drinks right in front of someone waiting or taking a cup', () => {
  for (const [i, a] of STAND.entries()) for (const b of [ENDS.left, ENDS.right, ...WAIT.slice(0, 4)]) assert.ok(Math.abs(a.x - b.x) >= GAP, `drinking place ${i} hides ${JSON.stringify(b)}`);
});

test('there is bare ground between the front row of seats and the road, at every size', () => {
  for (const [w, h] of [[160, 130], [195, 160], [240, 200], [400, 300]]) {
    const l = layout(w, h);
    assert.ok(l.road - (l.stall.base + 21) >= 10, `${w} by ${h}: ${l.road - l.stall.base - 21}`);
    assert.ok(l.horizon > 20, 'and the sky is still there');
  }
});

test('whoever sits enjoys the cup more, and a stall with seats makes its name faster', () => {
  const played = (things: ThingId[]) => {
    let glad = 0, sold = 0, stars = 0;
    for (let seed = 0; seed < 30; seed++) {
      const g: Game = { ...newGame(seed, 0), day: 5, cash: 9000, served: 160, things: ['slate', ...things] };
      g.settings = { ...g.settings, recipe: [3, 4, 3], price: 55 };
      assert.ok(stockAndOpen(g));
      const m = g.morning!;
      while (g.phase === 'open') run(g, 1);
      glad += m.tally.happiness; sold += m.tally.sold; stars += g.stars;
    }
    return { glad: glad / sold, stars: stars / 30 };
  };
  const stood = played([]), sat = played(['bench']);
  assert.ok(sat.glad > stood.glad + 0.02, `${sat.glad} against ${stood.glad}`);
  assert.ok(sat.stars > stood.stars * 1.1, `${sat.stars} against ${stood.stars}`);
});
