import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fromPage, note, sameAsPage, type Notebook } from '../src/rules/notebook.ts';
import type { Morning } from '../src/rules/morning.ts';

const day = (settings: object, sold = 20) => ({ weather: 'fog', settings: { recipe: [3, 3, 3], price: 40, ...settings }, tally: { sold } }) as unknown as Morning;

test('the notebook keeps the better cup for each kind of weather, once enough have had it', () => {
  const book: Notebook = { pages: {}, famous: [] }, fog = () => book.pages.fog;
  note(book, day({ masala: ['adrak'] }, 4));
  assert.equal(book.pages.fog, undefined);
  note(book, day({ masala: ['adrak'] }));
  note(book, day({ recipe: [1, 1, 1] }));
  assert.deepEqual(fog()?.masala, ['adrak']);
});

test('a pair with a name is told of once, and a page brings back only what the stall can still make', () => {
  const book: Notebook = { pages: {}, famous: [] };
  assert.equal(note(book, day({ masala: ['adrak', 'elaichi'] })).famous, 'Masala chai');
  assert.equal(note(book, day({ masala: ['adrak', 'elaichi'] })).famous, null);
  const now = { recipe: [2, 2, 2] as [number, number, number], price: 40 };
  const back = fromPage(now, book.pages.fog!, (x) => x === 'adrak');
  assert.deepEqual([back.recipe, back.masala, back.price], [[3, 3, 3], ['adrak'], 40]);
  assert.ok(sameAsPage(back, book.pages.fog!, (x) => x === 'adrak'));
  assert.ok(!sameAsPage(now, book.pages.fog!, (x) => x === 'adrak'));
});
