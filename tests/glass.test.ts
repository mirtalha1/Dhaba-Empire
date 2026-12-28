import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MORNING } from '../src/content/economy.ts';
import { sipsTaken } from '../src/rules/morning.ts';

// Mir: "customers are bringing full cups back to stall when they already drank  the tea"
test('a glass goes down with every sip and comes back empty', () => {
  const all = MORNING.sips.length;
  assert.equal(sipsTaken({ stage: 'waiting', t: 60 }), 0);
  assert.equal(sipsTaken({ stage: 'drinking', t: 0 }), 0);
  MORNING.sips.forEach((at, i) => {
    assert.equal(sipsTaken({ stage: 'drinking', t: at + 0.1 }), i, 'not while it is still at the lips');
    assert.equal(sipsTaken({ stage: 'drinking', t: at + MORNING.sip + 0.01 }), i + 1);
  });
  assert.equal(sipsTaken({ stage: 'leaving', t: 0 }), all);
});
