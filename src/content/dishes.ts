// What goes into everything sold beside the chai. Each has two or three parts of five steps each, and what people
// want of them follows the weather, as it did in the first game. Level 3 throughout is the plain version.
import type { Weather } from '../rules/weather.ts';

export interface Part { name: string; words: readonly string[]; /** Said of too little, and of too much. */ say: readonly [string, string] }

const SWEET = ['Pheeki', 'Little', 'Medium', 'Sweet', 'Very meethi'], HOT = ['Pheeka', 'Mild', 'Medium', 'Teekha', 'Very teekha'];
const ICE_PART: Part = { name: 'Ice', words: ['No ice', 'A little', 'Medium', 'Plenty', 'Ice cold'], say: ['Barf aur dalo!', 'Itni barf? Daant jam gaye!'] };
const NUTS = ['None', 'A pinch', 'Some', 'Plenty', 'Loaded'], FILLING = ['Very little', 'Little', 'Medium', 'Full', 'Bursting'];

interface Dish {
  name: string;
  /** What has to stand at the stall for it to be sold. */
  thing: 'nasreen' | 'lassi' | 'samovar' | 'tandoor' | 'rusks' | 'tawa' | 'nimbu' | 'qehwa' | 'samosa' | 'kabab' | 'kulfi';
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
  paratha: {
    name: 'Paratha', thing: 'tawa', tip: 'Cold and rain want it rich and crisp. In the heat people want it lighter.',
    parts: [
      { name: 'Ghee', words: ['Dry', 'Light', 'Medium', 'Rich', 'Dripping'], say: ['Sookha paratha hai!', 'Itna ghee? Tauba!'] },
      { name: 'Tawa time', words: ['Very soft', 'Soft', 'Medium', 'Crisp', 'Extra karara'], say: ['Thora aur seko!', 'Jala diya, ustaad!'] },
    ],
    want: { clear: [3, 3], rain: [4, 5], fog: [5, 4], heat: [2, 3], dust: [3, 2] },
    shift: { convoy: [1, 0], shaadi: [1, 1], cricket: [0, 1] },
  },
  samosa: {
    name: 'Samosay', thing: 'samosa', tip: 'Cold and rain want them full and teekha. Weddings like them full but mild.',
    parts: [
      { name: 'Aloo filling', words: FILLING, say: ['Andar to khali hai!', 'Samosa phat gaya!'] },
      { name: 'Mirch', words: HOT, say: ['Thori mirch dalo!', 'Uff, mirchi lag gayi!'] },
    ],
    want: { clear: [3, 3], rain: [4, 4], fog: [4, 5], heat: [2, 2], dust: [3, 2] },
    shift: { cricket: [0, 1], convoy: [1, 0], shaadi: [1, -1] },
  },
  kabab: {
    name: 'Chapli kabab', thing: 'kabab', tip: 'Truckers want it big. Cold weather wants more masala, and weddings want it milder.',
    parts: [
      { name: 'Size', words: ['Very small', 'Small', 'Medium', 'Large', 'Big as a plate'], say: ['Itna chota kabab?', 'Yeh to poori plate hai!'] },
      { name: 'Masala', words: HOT, say: ['Masala kam hai.', 'Masala tez hai, bhai!'] },
    ],
    want: { clear: [3, 3], rain: [3, 4], fog: [4, 5], heat: [2, 3], dust: [2, 4] },
    shift: { convoy: [1, 0], shaadi: [0, -1], cricket: [0, 1] },
  },
  nimbu: {
    name: 'Nimbu pani', thing: 'nimbu', tip: 'Heat and dust call for more nimbu, kala namak and plenty of ice. In cool weather, make it mild and sweet.',
    parts: [
      { name: 'Nimbu', words: ['Very mild', 'Mild', 'Medium', 'Khatta', 'Very khatta'], say: ['Nimbu to nichoro!', 'Uff, kitna khatta!'] },
      { name: 'Sugar', words: SWEET, say: ['Cheeni kam hai is mein.', 'Yeh sharbat hai kya?'] },
      { name: 'Kala namak', words: ['None', 'A pinch', 'Medium', 'Plenty', 'Extra'], say: ['Kala namak dalo!', 'Namak zyada hai, bhai!'] },
      { ...ICE_PART, say: ['Barf daalo, garmi hai!', 'Barf hi barf hai is mein!'] },
    ],
    want: { clear: [3, 3, 3, 3], rain: [2, 4, 2, 2], fog: [2, 4, 1, 1], heat: [4, 3, 5, 5], dust: [5, 2, 4, 4] },
    shift: { cricket: [0, 1, 0, 0], convoy: [1, 0, 0, 0], shaadi: [0, 1, -1, 0] },
  },
  qehwa: {
    name: 'Qehwa', thing: 'qehwa', tip: 'Cold weather wants it strong with elaichi. In the heat, keep it light. Weddings like it sweeter.',
    parts: [
      { name: 'Sabz patti', words: ['Very light', 'Light', 'Medium', 'Strong', 'Very strong'], say: ['Qehwa halka hai.', 'Qehwa karva ho gaya!'] },
      { name: 'Elaichi', words: ['None', 'A pinch', 'Medium', 'Plenty', 'Extra'], say: ['Elaichi kahan hai?', 'Bas elaichi hi elaichi!'] },
      { name: 'Sugar', words: SWEET, say: ['Qehwa pheeka hai.', 'Qehwa itna meetha?'] },
    ],
    want: { clear: [3, 3, 2], rain: [3, 4, 3], fog: [4, 5, 3], heat: [2, 2, 1], dust: [4, 3, 2] },
    shift: { shaadi: [0, 1, 1], convoy: [1, 0, 1], cricket: [0, 0, 1] },
  },
  kulfi: {
    name: 'Kulfi', thing: 'kulfi', tip: 'Hot days want it light and not too sweet. Cold days and weddings want it rich, with plenty of pista.',
    parts: [
      { name: 'Milk', words: ['Icy', 'Light', 'Medium', 'Rich', 'Like rabri'], say: ['Yeh to baraf hai, kulfi kahan hai?', 'Itni garhi? Chammach do!'] },
      { name: 'Sugar', words: SWEET, say: ['Kulfi pheeki hai, ustaad.', 'Itni meethi? Daant dukh gaye!'] },
      { name: 'Badam pista', words: NUTS, say: ['Pista kahan hai is mein?', 'Kulfi kam, pista zyada!'] },
    ],
    want: { clear: [3, 3, 3], rain: [4, 4, 3], fog: [5, 4, 4], heat: [2, 2, 3], dust: [2, 3, 2] },
    shift: { shaadi: [1, 0, 1], cricket: [0, 1, 0], convoy: [1, 1, 0] },
  },
} as const satisfies Record<string, Dish>;

/** A part that only one kind of a dish has, and what is wanted of it. */
export interface Filling extends Part { want: Readonly<Record<Weather, number>> }
export interface Kind {
  name: string;
  likes: readonly string[];
  /** What one sells for beyond the plain kind, once what goes into it is paid for. */
  extra: number;
  /** The thing the stall must have to make it, and how that is said. */
  needs: string | null;
  lacking?: string;
  fill?: Filling;
  /** A part that takes the place of one of the usual ones. */
  swap?: readonly [number, Part];
}

const SALT: Part = { name: 'Namak', words: ['None', 'A pinch', 'Medium', 'Salty', 'Very salty'], say: ['Namak kam hai!', 'Namak zyada ho gaya!'] };
const AAM: Filling = { name: 'Aam', words: ['A hint', 'A little', 'Medium', 'Plenty', 'Loaded'], say: ['Aam ka zaiqa kahan hai?', 'Yeh lassi hai ya aam ka ras?'], want: { clear: 3, rain: 2, fog: 2, heat: 4, dust: 3 } };
const ALOO: Filling = { name: 'Aloo filling', words: FILLING, say: ['Aloo kahan hai, ustaad?', 'Itna aloo? Paratha phat gaya!'], want: { clear: 3, rain: 4, fog: 5, heat: 2, dust: 2 } };
const ANDA: Filling = { name: 'Anda', words: ['Very little', 'Half an egg', 'One egg', 'One and a half', 'Two eggs'], say: ['Anda nazar nahi aa raha!', 'Itne anday? Murgi bhi hairan hai!'], want: { clear: 3, rain: 3, fog: 4, heat: 2, dust: 3 } };
const KEEMA: Filling = { name: 'Qeema filling', words: FILLING, say: ['Qeema dhoondna par raha hai!', 'Itna qeema? Naan phat gaya!'], want: { clear: 3, rain: 4, fog: 4, heat: 2, dust: 3 } };

/** The kinds a dish comes in, the plain one first. A kind that suits the day draws more. */
export const KINDS: Partial<Record<keyof typeof DISHES, Readonly<Record<string, Kind>>>> = {
  lassi: {
    meethi: { name: 'Meethi', likes: ['clear', 'cricket'], extra: 0, needs: null },
    namkeen: { name: 'Namkeen', likes: ['heat', 'dust', 'convoy'], extra: 0, needs: null, swap: [1, SALT] },
    aam: { name: 'Aam', likes: ['heat', 'shaadi'], extra: 15, needs: 'fridge', lacking: 'needs a fridge', fill: AAM },
  },
  paratha: {
    sada: { name: 'Sada', likes: ['dust', 'convoy'], extra: 0, needs: null },
    aloo: { name: 'Aloo', likes: ['rain', 'fog'], extra: 15, needs: null, fill: ALOO },
    anda: { name: 'Anda', likes: ['clear', 'convoy'], extra: 25, needs: 'nasreen', lacking: 'needs Nasreen Apa', fill: ANDA },
  },
  naan: {
    roghni: { name: 'Roghni', likes: ['clear', 'fog', 'shaadi'], extra: 0, needs: null },
    qeema: { name: 'Qeema', likes: ['rain', 'convoy', 'cricket'], extra: 60, needs: 'kabab', lacking: 'needs the kabab pan', fill: KEEMA },
  },
};

/** How much a side draws: `least` when it is made quite wrong, `least + range` when it is just right. */
export const DISH_PULL = { least: 0.35, range: 0.75, suits: 1.12, grumble: 0.25 } as const;
