// A wedding in the mohalla: mehndi on the first evening, the barat on the next, the walima at noon on the third. The
// family asks for a deg of chai each day. The people and the words are the first game's.
export interface Family {
  id: string;
  head: string;
  job: string;
  girl: string;
  hint: string;
  /** What they can pay without a sigh, next to other people, and what they put on top for a good deg. */
  purse: number;
  tip: number;
  /** How many guests, against an ordinary wedding. */
  size: number;
  /** What each of the three prices does for the name with them. */
  rep: readonly [number, number, number];
  kind: 'hard' | 'fair' | 'rich' | 'careful';
}

export const FAMILIES: readonly Family[] = [
  { id: 'fitter', head: 'Ustaad Aslam', job: 'railway fitter', girl: 'Sadia', hint: 'Twenty years on the railway, paid on the first of the month. He can pay what a cup costs.', purse: 1, tip: 0.1, size: 1, rep: [0.02, 0.01, -0.02], kind: 'fair' },
  { id: 'silai', head: 'Khala Zubaida', job: 'sews for the whole street', girl: 'Rukhsana', hint: 'She has sewn for this street for fifteen years and never sent a bill twice. She does not ask you for less. You can see it.', purse: 0.85, tip: 0, size: 0.85, rep: [0.05, 0.01, -0.05], kind: 'hard' },
  { id: 'chawal', head: 'Haji Basharat', job: 'rice trader', girl: 'Mahnoor', hint: 'He sells rice by the truckload, and eleven cars are parked outside his house already.', purse: 1.25, tip: 0.2, size: 1.3, rep: [0, 0, 0], kind: 'rich' },
  { id: 'munshi', head: 'Munshi Liaqat', job: 'keeps accounts at the grain market', girl: 'Hina', hint: 'Thirty years of other people’s accounts. He knows what a kilo of sugar costs today, and he will tell you.', purse: 0.92, tip: 0.03, size: 1.1, rep: [0.01, 0, -0.04], kind: 'careful' },
  { id: 'mistri', head: 'Mistri Ghulam Rasool', job: 'mason', girl: 'Shazia', hint: 'He has built half the walls on this road. This month he sold his motorbike.', purse: 0.85, tip: 0, size: 0.85, rep: [0.05, 0.01, -0.05], kind: 'hard' },
  { id: 'fauji', head: 'Subedar Riaz', job: 'retired', girl: 'Ayesha', hint: 'He has a list, a watch and a pension. Hot, and on time, and he is a happy man.', purse: 1.08, tip: 0.15, size: 1, rep: [0.01, 0.01, 0], kind: 'fair' },
];

export const DAYS = ['Mehndi', 'Barat', 'Walima'] as const;
/** The cups asked for on each day, by chapter. */
export const DEG: readonly (readonly [number, number, number])[] = [[10, 18, 14], [14, 26, 20], [36, 70, 50]];
/** When the deg leaves, as a share of the day, and the price asked against your own. */
export const DEG_AT = [0.8, 0.68, 0.36] as const;
export const ASKS = [0.6, 1, 1.25] as const;
export const ASK_NAMES = ['Kind', 'Your price', 'Wedding price'] as const;
/** What two boys from the street take to carry it, by chapter. */
export const BOYS = [150, 300, 700] as const;

export const SAY: readonly ((cups: number) => string)[] = [
  (n) => `Beti ki mehndi hai aaj. ${n} cup chai ho jaye gi?`,
  (n) => `Aaj barat aa rahi hai. ${n} cup ki deg charha dein, ustaad.`,
  (n) => `Larke walay bhi yehi chai maang rahe hain. Walimay ke liye ${n} cup chai.`,
];
export const MORE_SAY = ['', 'Kal sab chai ka pooch rahe thay. ', 'Barat wale abhi tak chai ki baat kar rahe hain. '] as const;

/** What is said of the price, by the kind of family. */
export const PRICED: Record<Family['kind'], readonly [string, string, string]> = {
  hard: ['You asked for what it cost you, and the whole street knows it.', '', 'They paid it. The street heard what you asked them for.'],
  fair: ['A kind price, and it was noticed.', '', 'They paid, but they counted it twice.'],
  rich: ['They would have paid more without looking.', '', ''],
  careful: ['He checked the sum, and shook your hand.', '', 'He showed your bill to half the grain market.'],
};
