import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BODY, COTS, ENDS, FRONT, RETURN, STAND, WAIT, tooClose } from '../src/rules/places.ts';
import { ROOM } from '../src/views/layout.ts';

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
