// The people with names. Who they are, when they come, the cup they like, what they say and the story that unfolds.
// Everyone here is invented. The rules that run these pages are in rules/people.ts.
import type { Recipe } from '../rules/cup.ts';
import type { Look } from '../views/paint/people.ts';

export type Who = 'master' | 'amma';
export const WHO: readonly Who[] = ['master', 'amma'];

export interface Scene {
  id: string;
  /** Cups they have liked so far, and mornings since the scene before it (or since they were met). */
  cups: number;
  after: number;
  title: string;
  text: string;
  quote?: string;
  /** A question for the player: what each answer is called, what saying yes costs, and what then happens. */
  ask?: { yes: string; no: string; cost: number; said: { yes: string; no: string } };
  /** What is told when an earlier question was answered no, instead of the text and quote above. */
  ifNo?: { of: string; title: string; text: string; quote?: string };
}

export interface Character {
  name: string;
  /** Before their name is known. */
  stranger: string;
  job: string;
  routine: string;
  woman: boolean;
  look: Look;
  /** What they come out with when it rains. */
  rain: Pick<Look, 'rain' | 'wet'>;
  /** How much milk, patti and sugar they like, in bars. */
  cup: Recipe;
  /** The first morning they can come by, and when in the morning, in seconds from the shutters going up. */
  from: number;
  arrives: readonly [number, number];
  hello: readonly string[];
  right: readonly string[];
  /** For milk, patti and sugar: what they say when it wants more, and when it wants less. */
  wrong: readonly (readonly [readonly string[], readonly string[]])[];
  scenes: readonly Scene[];
  /** What they know of the other one, told on their page once both are known. */
  other: string;
}

export const PEOPLE: Record<Who, Character> = {
  master: {
    name: 'Master Akram',
    stranger: 'A man with a newspaper',
    job: 'Retired schoolteacher',
    routine: 'Comes early, with the newspaper.',
    woman: false,
    look: { skin: '#c98a5b', top: '#e9e2cf', vest: '#4a3550', hat: 3, grey: true, mush: true, specs: true, paper: true },
    rain: { rain: 'umbrella', wet: '#2b2a36' },
    cup: [2, 4, 1],
    from: 2,
    arrives: [10, 35],
    hello: ['Assalam-o-alaikum.', 'Akhbar mein aaj kuch khaas nahi.', 'Subah ki chai, phir duniya ki khabar.', 'Chalo, aaj ka imtihan lete hain.'],
    right: ['Sau mein se sau number!', 'Shabaash! Aaj koi ghalti nahi.', 'Chai bhi theek, imla bhi theek.', 'Is chai pe to main inaam deta.'],
    wrong: [
      [['Doodh thora aur daalo, beta.', 'Doodh kam reh gaya, beta.'], ['Doodh zara kam, beta. Yeh kheer nahi.', 'Itna doodh! Patti doob gayi.']],
      [['Patti tez karo. Aankh nahi khuli.', 'Thori aur patti, beta.'], ['Itni patti! Zara halki rakho.', 'Patti kam, beta. Dil dharakta hai.']],
      [['Bilkul phiki? Thori si cheeni.', 'Cheeni ka naam to ho, beta.'], ['Cheeni kam, doctor naraz hota hai.', 'Itni meethi! Cheeni bas naam ki.']],
    ],
    scenes: [
      { id: 'met', cups: 0, after: 0, title: 'Master Akram', text: 'Thirty-four years at the government school, and half of Lalamusa learned its letters from him. He folds his newspaper and looks at your kettle the way he used to look at homework.' },
      { id: 'letter', cups: 2, after: 2, title: 'A letter from Multan', text: 'He reads it to you twice. A boy he once sent out of class for sleeping is a doctor now.', quote: 'Likhta hai, “Sir, meri handwriting ab bhi kharab hai.” Doctor jo ban gaya!' },
      { id: 'slates', cups: 4, after: 3, title: 'Slates and chalk', text: 'The children who work in the shops around here do not go to school. He would like to teach them under your shisham tree, one hour in the morning. He needs slates and chalk.', ask: { yes: 'Buy the slates', no: 'Not at the stall', cost: 600, said: { yes: 'He counts the slates twice, and shakes your hand for a long time.', no: 'He nods. There are trees by the station too, he says.' } } },
      { id: 'lesson', cups: 4, after: 3, title: 'The first lesson', text: 'Eleven children are under your shisham tree, shouting the alphabet at the road. Alif, bay, pay! A truck slows down to listen.', ifNo: { of: 'slates', title: 'Under the trees by the station', text: 'He teaches by the station now. Seven children came the first day, he tells you, and one goat.' } },
      { id: 'school', cups: 6, after: 5, title: 'Into the school', text: 'Nine of the eleven were let into the school this week. He cannot find his handkerchief. From now on he reads you the market page, and the market shows which way every price goes tomorrow.', quote: 'Parhne wale bachay kabhi zaya nahi jate, beta.', ifNo: { of: 'slates', title: 'Four into school', text: 'Four of his children were let into the school this week. When he has finished with the newspaper he reads you a bit of the market page: the market shows which way patti and sugar go tomorrow.' } },
    ],
    other: 'Amma Sakina sold milk to his school for years. He taught her son.',
  },
  amma: {
    name: 'Amma Sakina',
    stranger: 'A woman with a milk can',
    job: 'Keeps two buffaloes by the railway line',
    routine: 'Comes when her milk round is done.',
    woman: true,
    look: { skin: '#a96c42', top: '#7a8f6b', dup: '#3f6c86', f: true, grey: true, can: true },
    rain: { rain: 'bag', wet: '#eef2f4' },
    cup: [5, 2, 3],
    from: 4,
    arrives: [90, 140],
    hello: ['Doodh ka round khatam hua.', 'Thak gayi, puttar.', 'Aaj ghutnay dukh rahe hain.', 'Gyarah ghar, aur ab chai.'],
    right: ['Jeete raho, puttar!', 'Bilkul meri amma jaisi chai.', 'Haddiyon mein garmi aa gayi.', 'Allah khush rakhe, puttar.'],
    wrong: [
      [['Doodh dil khol ke daalo, puttar.', 'Doodh thora aur, puttar.'], ['Itna doodh! Chai ka swaad to rahe.', 'Doodh zara kam, puttar.']],
      [['Patti thori si aur, puttar.', 'Rang halka hai, puttar.'], ['Patti thori rakho, neend ud jaye gi.', 'Bohat karak hai, puttar.']],
      [['Thori cheeni aur, puttar.', 'Phiki hai, puttar.'], ['Cheeni zyada hai, puttar.', 'Itni meethi? Moti ko pila dun?']],
    ],
    scenes: [
      { id: 'met', cups: 0, after: 0, title: 'Amma Sakina', text: 'She has walked to eleven houses with her milk before you have lit your stove. She sits down with a sigh that goes on for a while.' },
      { id: 'buffaloes', cups: 2, after: 2, title: 'Heera and Moti', text: 'She has two buffaloes. Moti gives more milk and has the worse temper. Both are better company, she says, than her son in Karachi.', quote: 'Moti roz awaaz deti hai. Beta mahine mein ek dafa.' },
      { id: 'vet', cups: 4, after: 3, title: 'Moti is not eating', text: 'Her can was half empty today. Moti has not eaten for two days, and the vet in Kharian wants to be paid before he gets on his motorcycle.', ask: { yes: 'Pay the vet', no: 'Say you are sorry', cost: 1200, said: { yes: 'The vet stays all night. In the morning Moti eats, and kicks over a bucket.', no: 'She sits up with Moti for four nights, with gur and ajwain. Moti gets up again, thinner and just as angry.' } } },
      { id: 'calf', cups: 5, after: 4, title: 'A calf called Chai', text: 'Moti has a calf with long eyelashes and no manners, and Amma Sakina has named it Chai. She will not hear of you paying the full price: milk costs you a tenth less from today.', quote: 'Chai, idhar aa! Dekho, naam pe aati hai.', ifNo: { of: 'vet', title: 'A calf called Chai', text: 'Moti has a calf at last, small and loud, and Amma Sakina has named it Chai. She lets you have your milk for a little less.', quote: 'Chai, idhar aa! Dekho, naam pe aati hai.' } },
    ],
    other: 'She says Master Akram taught her son, the one in Karachi.',
  },
};
