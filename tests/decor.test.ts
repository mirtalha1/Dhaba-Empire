import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PIECES } from '../src/content/decor.ts';
import { buyPiece, drawOf, keepsake, looks, onSale, putUp, type Decorated } from '../src/rules/decor.ts';

const stall = (cash: number, things: string[] = []): Decorated => ({ cash, things });

const all = { steps: [1, 1, 1, 1] };

test('pieces come on sale a few at a time, and only where there is room for them', () => {
  assert.deepEqual(onSale(stall(0), 1), []);
  assert.ok(['patti', 'calendar', 'pahar'].every((id) => onSale(stall(0), 6, all).some((p) => p.id === id)));
  assert.ok(!onSale(stall(0), 16, all).some((p) => p.kind === 'seat'));
  assert.ok(onSale(stall(0, ['charpai']), 16, all).some((p) => p.id === 'khes'));
  assert.ok(onSale(stall(0, ['pakka']), 40, { since: [30] }).some((p) => p.id === 'gulabi'));
});

test('a piece is paid for once, and then changed as often as wanted', () => {
  const g = stall(2000);
  assert.ok(buyPiece(g, 'patti', 14, all));
  assert.ok(buyPiece(g, 'ajrak', 14, all));
  assert.equal(g.cash, 300);
  assert.equal(looks(g).cloth, 'ajrak');
  assert.ok(putUp(g, 'cloth', 'patti'));
  assert.ok(putUp(g, 'cloth', null));
  assert.equal(looks(g).cloth, undefined);
  assert.ok(!putUp(g, 'cloth', 'chamak'));
  assert.ok(!buyPiece(g, 'patti', 14, all));
  assert.equal(g.cash, 300);
});

test('a good-looking stall stops more people, up to a tenth', () => {
  const g = stall(100000, ['charpai', 'pakka']);
  assert.equal(drawOf(g), 1);
  for (const id of ['chamak', 'tiles', 'takiya', 'sheesh', 'taj']) assert.ok(buyPiece(g, id, 90, { since: [30, 60] }));
  assert.ok(Math.abs(drawOf(g) - 1.1) < 1e-9);
});

test('a keepsake is given once, and every piece can be had somehow', () => {
  const g = stall(0);
  keepsake(g, 'parcham');
  keepsake(g, 'guddi');
  keepsake(g, 'parcham');
  assert.deepEqual(g.decor, { own: ['parcham', 'guddi'], at: { keep: 'parcham' } });
  for (const p of PIECES) assert.ok(p.earn ? p.rupees === undefined : p.rupees! > 0 && !!(p.ch || p.step), p.id);
});
