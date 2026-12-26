// How the food of a festival is made: a few parts of five steps each. What people want of it follows the weather, as
// it did in the first game. Level 3 throughout is the plain version.
import type { Part } from './dishes.ts';
import type { Weather } from '../rules/weather.ts';

export type FeastFoodId = 'ramzan' | 'eid' | 'azha';
export interface FeastFood {
  name: string;
  parts: readonly Part[];
  tip: string;
  want: Readonly<Record<Weather, readonly number[]>>;
  shift: Readonly<Record<string, readonly number[]>>;
}

const SWEET = ['Pheeki', 'Little', 'Medium', 'Sweet', 'Very meethi'], HOT = ['Pheeka', 'Mild', 'Medium', 'Teekha', 'Very teekha'];

export const FEAST_FOOD: Record<FeastFoodId, FeastFood> = {
  ramzan: {
    name: 'Iftari', tip: 'After a hot day people want fruit and plenty of sharbat. Rain and cold call for more pakoray. Three dates is the custom.',
    parts: [
      { name: 'Khajoor', words: ['One', 'Two', 'Three', 'Five', 'Seven'], say: ['Bas ek khajoor?', 'Itni khajoorein kaun khayega?'] },
      { name: 'Fruit chaat', words: ['A spoon', 'A little', 'Medium', 'Plenty', 'A big bowl'], say: ['Fruit chaat thori aur do!', 'Phal hi phal hain plate mein.'] },
      { name: 'Pakoray', words: ['One', 'A few', 'Some', 'Plenty', 'Loaded'], say: ['Pakoray kam hain, ustaad.', 'Itne pakoray? Tarawih kaise parhun ga?'] },
      { name: 'Laal sharbat', words: ['A sip', 'Half a glass', 'A glass', 'A big glass', 'Two glasses'], say: ['Sharbat aur do, pyaas lagi hai!', 'Sharbat se hi pait bhar gaya!'] },
    ],
    want: { clear: [3, 3, 3, 3], rain: [3, 2, 5, 2], fog: [3, 2, 4, 2], heat: [3, 5, 2, 5], dust: [3, 3, 2, 5] },
    shift: { convoy: [0, 0, 1, 0], cricket: [0, 0, 1, 0] },
  },
  eid: {
    name: 'Sewaiyan', tip: 'Eid is a sweet day. Cold weather wants them milky, and in the heat people take a lighter bowl.',
    parts: [
      { name: 'Milk', words: ['Dry', 'Light', 'Medium', 'Milky', 'Like kheer'], say: ['Sookhi sewaiyan hain!', 'Yeh to doodh hai, sewaiyan kahan hain?'] },
      { name: 'Sugar', words: SWEET, say: ['Eid hai, meetha to dalo!', 'Bohat meethi sewaiyan!'] },
      { name: 'Badam pista', words: ['None', 'A pinch', 'Some', 'Plenty', 'Loaded'], say: ['Badam pista kahan hai?', 'Sewaiyan kam, badam zyada!'] },
    ],
    want: { clear: [3, 4, 4], rain: [4, 4, 4], fog: [5, 4, 4], heat: [2, 3, 3], dust: [3, 3, 3] },
    shift: { shaadi: [0, 0, 1] },
  },
  azha: {
    name: 'Tikka', tip: 'Dahi keeps it soft and nimbu makes it bright. In the heat people want less masala. Cold and rain want it well done on the koila.',
    parts: [
      { name: 'Dahi', words: ['None', 'A spoon', 'Medium', 'Plenty', 'Soaked'], say: ['Tikka sakht reh gaya, dahi lagana tha.', 'Yeh tikka hai ya raita?'] },
      { name: 'Masala', words: HOT, say: ['Masala to lagao ustaad, Eid hai!', 'Zuban jal gayi, pani do!'] },
      { name: 'Nimbu', words: ['None', 'A few drops', 'Medium', 'Plenty', 'Soaked'], say: ['Upar se nimbu to nichoro!', 'Itna nimbu? Gosht ka maza hi gaya.'] },
      { name: 'Koila', words: ['Barely', 'Light', 'Medium', 'Well done', 'Almost burnt'], say: ['Andar se kacha hai, wapas rakho.', 'Bilkul koila kar diya tikke ko!'] },
    ],
    want: { clear: [3, 4, 3, 3], rain: [3, 4, 2, 4], fog: [4, 4, 2, 5], heat: [4, 2, 4, 2], dust: [4, 3, 4, 3] },
    shift: { cricket: [0, 1, 0, 0] },
  },
};
