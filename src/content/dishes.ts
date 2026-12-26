// What goes into everything sold beside the chai. Each has two or three parts of five steps each, and what people
// want of them follows the weather, as it did in the first game. Level 3 throughout is the plain version.
import type { Weather } from '../rules/weather.ts';

export interface Part { name: string; words: readonly string[]; /** Said of too little, and of too much. */ say: readonly [string, string] }

const SWEET = ['Pheeki', 'Little', 'Medium', 'Sweet', 'Very meethi'], HOT = ['Pheeka', 'Mild', 'Medium', 'Teekha', 'Very teekha'];
const ICE_PART: Part = { name: 'Ice', words: ['No ice', 'A little', 'Medium', 'Plenty', 'Ice cold'], say: ['Barf aur dalo!', 'Itni barf? Daant jam gaye!'] };

interface Dish {
  name: string;
  /** What has to stand at the stall for it to be sold. */
  thing: 'nasreen' | 'lassi' | 'samovar' | 'tandoor' | 'rusks';
  parts: readonly Part[];
  tip: string;
  want: Readonly<Record<Weather, readonly number[]>>;
  shift: Readonly<Record<string, readonly number[]>>;
}

export const DISHES = {
  pakora: {
    name: 'Pakoray', thing: 'nasreen', tip: 'Rain wants them teekha. On hot days people go mild with plenty of cool chutney.',
    parts: [
      { name: 'Mirch', words: HOT, say: ['Mirch kam hai!', 'Pani! Bohat mirch hai!'] },
      { name: 'Chutney', words: ['None', 'A little', 'Medium', 'Plenty', 'Extra'], say: ['Chutney aur do!', 'Pakoray chutney mein doob gaye!'] },
    ],
    want: { clear: [3, 3], rain: [5, 4], fog: [4, 3], heat: [2, 5], dust: [3, 4] },
    shift: { cricket: [1, 0], convoy: [1, 0], shaadi: [-1, 1] },
  },
  lassi: {
    name: 'Lassi', thing: 'lassi', tip: 'Hot days call for thin lassi and lots of ice. When it is cold, make it thick and leave the ice out.',
    parts: [
      { name: 'Dahi', words: ['Very thin', 'Thin', 'Medium', 'Thick', 'Very thick'], say: ['Patli lassi hai!', 'Chamach se khaun kya?'] },
      { name: 'Sugar', words: SWEET, say: ['Lassi meethi karo thori!', 'Bohat meethi lassi hai!'] },
      ICE_PART,
    ],
    want: { clear: [3, 3, 3], rain: [4, 4, 2], fog: [5, 4, 1], heat: [2, 3, 5], dust: [2, 2, 4] },
    shift: { cricket: [0, 1, 0], convoy: [1, 1, 0], shaadi: [1, 1, 0] },
  },
  pink: {
    name: 'Pink chai', thing: 'samovar', tip: 'Cold weather calls for more milk and nuts. Wedding guests like it sweet, with plenty of pista.',
    parts: [
      { name: 'Milk', words: ['Thin', 'Light', 'Medium', 'Rich', 'Creamy'], say: ['Doodh kam hai is mein.', 'Bohat garhi ho gayi!'] },
      { name: 'Sugar', words: SWEET, say: ['Gulabi hai, meethi nahi!', 'Itni meethi gulabi chai?'] },
      { name: 'Badam pista', words: ['None', 'A pinch', 'Some', 'Plenty', 'Loaded'], say: ['Badam pista kahan hain?', 'Chai kam, badam zyada!'] },
    ],
    want: { clear: [3, 2, 3], rain: [4, 3, 3], fog: [5, 3, 4], heat: [2, 2, 2], dust: [3, 3, 2] },
    shift: { shaadi: [0, 1, 1], cricket: [0, 1, 0], convoy: [1, 1, 0] },
  },
  naan: {
    name: 'Naan', thing: 'tandoor', tip: 'Fog and rain want it crisp, with more til. In the heat people want it soft and plain.',
    parts: [
      { name: 'Til', words: ['None', 'A pinch', 'Medium', 'Plenty', 'Covered'], say: ['Til kahan hain is pe?', 'Naan kam, til zyada!'] },
      { name: 'Tandoor time', words: ['Very soft', 'Soft', 'Medium', 'Crisp', 'Extra karara'], say: ['Naan kacha hai, thora aur lagao!', 'Naan jal gaya, ustaad!'] },
    ],
    want: { clear: [3, 3], rain: [3, 4], fog: [4, 5], heat: [2, 2], dust: [2, 4] },
    shift: { convoy: [0, 1], shaadi: [1, 0], cricket: [0, 1] },
  },
  rusk: {
    name: 'Cake rusk', thing: 'rusks', tip: 'Fog makes people hungry, so add pieces and toast them well. In the heat, keep it small.',
    parts: [
      { name: 'Pieces', words: ['Very few', 'Few', 'Medium', 'Many', 'Full plate'], say: ['Bas itne se rusk?', 'Itne rusk kaun khayega?'] },
      { name: 'Toasting', words: ['Very soft', 'Soft', 'Medium', 'Crunchy', 'Extra karara'], say: ['Rusk naram hai yaar.', 'Rusk hai ya pathar?'] },
    ],
    want: { clear: [3, 3], rain: [3, 4], fog: [4, 5], heat: [2, 3], dust: [2, 4] },
    shift: { cricket: [1, 0], convoy: [1, 0], shaadi: [0, 1] },
  },
} as const satisfies Record<string, Dish>;

/**
 * The kinds of lassi. A kind that suits the day draws more. Salt lassi has salt where the sweet one has sugar, and
 * mango needs the fridge and sells for more: `extra` is what a glass brings in beyond a plain one, once the mango
 * is paid for.
 */
export const LASSI_KINDS = {
  meethi: { name: 'Meethi', likes: ['clear', 'cricket'], extra: 0, needs: null },
  namkeen: { name: 'Namkeen', likes: ['heat', 'dust', 'convoy'], extra: 0, needs: null },
  aam: { name: 'Aam', likes: ['heat', 'shaadi'], extra: 15, needs: 'fridge' },
} as const;

export const SALT: Part = { name: 'Namak', words: ['None', 'A pinch', 'Medium', 'Salty', 'Very salty'], say: ['Namak kam hai!', 'Namak zyada ho gaya!'] };
export const AAM: Part & { want: Readonly<Record<Weather, number>> } = { name: 'Aam', words: ['A hint', 'A little', 'Medium', 'Plenty', 'Loaded'], say: ['Aam ka zaiqa kahan hai?', 'Yeh lassi hai ya aam ka ras?'], want: { clear: 3, rain: 2, fog: 2, heat: 4, dust: 3 } };

/** How much a side draws: `least` when it is made quite wrong, `least + range` when it is just right. */
export const DISH_PULL = { least: 0.35, range: 0.75, suits: 1.12, grumble: 0.25 } as const;
