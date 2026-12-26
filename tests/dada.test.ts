import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LETTER, PAGES } from '../src/content/dada.ts';
import { bookCopy, canWrite, copyCheaper, copyPeople, heirloom, letterWaits, loose, nearText, openParcel, readLetter, writePage, WEATHERS, type Heir } from '../src/rules/dada.ts';
import type { Recipe } from '../src/rules/cup.ts';

const heir = (day = 20): Heir => ({ day, stars: 2, settings: { recipe: [3, 3, 3], masala: null } });

test('the parcel comes on its morning, and pages loosen only once it is opened', () => {
  assert.ok(!openParcel(heir(10)));
  const g = heir();
  assert.equal(loose(g, 'rain'), null);
  assert.ok(openParcel(g));
  assert.equal(loose(g, 'rain'), 'rain');
});

test('a try says how close it was, and the right cup answers the page', () => {
  const g = heir();
  openParcel(g);
  bookCopy(g, 'fog', 20);
  assert.match(nearText('fog', g.dada!.near.fog!), /not in yours/);
  g.settings = { recipe: [3, 4, 3], masala: ['adrak'] };
  bookCopy(g, 'fog', 20);
  assert.match(nearText('fog', g.dada!.near.fog!), /too little patti/);
  g.settings = { recipe: [...PAGES.fog.recipe] as Recipe, masala: PAGES.fog.masala };
  assert.match(bookCopy(g, 'fog', 2), /too few/);
  assert.match(bookCopy(g, 'fog', 9), /has its answer/);
  assert.equal(loose(g, 'fog'), null);
  assert.equal(heirloom(g, 'fog'), 'his');
  assert.equal(heirloom(g, 'rain'), null);
  assert.ok(copyPeople(g, 'fog') > 1);
});

test('every page answered reads out the whole letter, with one choice, and a page of your own', () => {
  const g = heir();
  openParcel(g);
  for (const w of WEATHERS) { g.settings = { recipe: [...PAGES[w].recipe] as Recipe, masala: PAGES[w].masala, sweet: PAGES[w].sweet }; bookCopy(g, w, 10); }
  assert.equal(g.dada!.done.length, LETTER.length);
  assert.ok(readLetter(g));
  assert.ok(readLetter(g));
  assert.ok(!readLetter(g));
  assert.ok(readLetter(g, false));
  assert.equal(copyCheaper(g), 0.03);
  assert.ok(readLetter(g));
  assert.ok(!canWrite(g));
  assert.ok(readLetter(g));
  assert.equal(letterWaits(g), null);
  assert.ok(g.decor!.own.includes('ketli'));
  assert.ok(!writePage(g, '  <> '));
  assert.ok(writePage(g, 'Mir’s <chai>'));
  assert.equal(g.dada!.mine!.name, 'Mir’s chai');
  assert.equal(heirloom(g, 'rain'), 'mine');
});
