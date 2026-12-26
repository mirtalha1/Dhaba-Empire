// What there is to decide on a festival day, beyond the one thing got ready for the stall. All the numbers here.

/** The free table at iftar: what it costs, how many sit at it, and what it does for your name. */
export const TABLES = [
  { id: 'small', label: 'A small table', cost: 300, fed: 10, name: 0.02 },
  { id: 'long', label: 'A long table', cost: 900, fed: 30, name: 0.05 },
] as const;
/** Those who ate free come back at Eid: this many of them make the most difference there can be. */
export const FED_FULL = 150;
export const FED_MOST = 0.3;
/** The last evening of Ramzan, when the moon is looked for: how much busier and freer it is. */
export const CHAND_RAAT = { n: 6, people: 1.35, tips: 0.15 } as const;

/** Eidi, in days of the helpers' wages, and how much quicker they are for it, for so many mornings. */
export const EIDI = [
  { id: 'one', label: 'A day’s wages each', days: 1, pace: 0.93 },
  { id: 'two', label: 'Two days’ wages each', days: 2, pace: 0.86 },
] as const;
export const GLAD_FOR = 8;

export const FLAGS = [
  { id: 'small', label: 'A flag on a bamboo', cost: 150, name: 0.02 },
  { id: 'big', label: 'The biggest on the road', cost: 800, name: 0.06 },
] as const;
/** Paper flags to sell on 14 August: what each costs and fetches, and the share of buyers who want one in each weather. */
export const JHANDI = { buy: 25, sell: 60, lots: [20, 40, 80], wish: { clear: 0.75, heat: 0.65, fog: 0.55, dust: 0.35, rain: 0.15 } } as const;
/** Sharbat and laddu for Master Akram's class five, by chapter, and what it does for your name. */
export const CLASS = { cost: [400, 900, 1800], name: 0.05 } as const;

/** Who gets the roof on Basant. A party pays, by chapter, and keeps the helpers running up the ladder. */
export const ROOF = { kids: 0.03, rent: [1500, 2500, 5000], slower: 1.1 } as const;

/** Whoever flies from the next roof. `wide` is the good stretch, `fast` how it moves, and the two times what each needs to cut. */
export const RIVALS = [
  { id: 'chhotu', name: 'Chhotu', job: 'sweeps up at the barber’s', wide: 0.46, fast: 0.5, you: 4, him: 9, start: 'Meri guddi ko haath to laga ke dikhao!', won: 'Bo kata! Aur chai bhi mujh se seekh lo.', lost: 'Meri dor geeli thi, warna dekhte!' },
  { id: 'saima', name: 'Saima', job: 'the tailor’s daughter', wide: 0.41, fast: 0.62, you: 4.5, him: 8.5, start: 'Yeh guddi maine khud banayi hai.', won: 'Bo kata! Abba, dekha aap ne?', lost: 'Acha, ab main bari wali laati hoon.' },
  { id: 'munna', name: 'Munna Bijli', job: 'from the electric shop', wide: 0.37, fast: 0.75, you: 5, him: 8, start: 'Mera pecha current ki tarah lagta hai!', won: 'Bo kata! Fuse ur gaya, bhai?', lost: 'Load-shedding ho gayi, aur kya.' },
  { id: 'billu', name: 'Billu Qasai', job: 'the butcher', wide: 0.33, fast: 0.9, you: 5.5, him: 7.6, start: 'Meri dor chhuri se bhi tez hai.', won: 'Bo kata! Saaf kaam hai mera.', lost: 'Nagha kabhi mera bhi hota hai.' },
  { id: 'rubina', name: 'Miss Rubina', job: 'teaches class five', wide: 0.3, fast: 1, you: 6, him: 7.2, start: 'Class shuru. Pehla sabaq: dheel do.', won: 'Bo kata! Sabaq yaad kar ke aana.', lost: 'Shabaash. Das mein se das.' },
  { id: 'khalifa', name: 'Khalifa Sadiq', job: 'an ustaad for forty years', wide: 0.27, fast: 1.12, you: 6.5, him: 7, start: 'Chalees saal se ura raha hoon, beta.', won: 'Bo kata. Jaldi kis baat ki thi?', lost: 'Aisa haath bohat arsay baad dekha.' },
] as const;
export const PECHA_NAME = 0.01;

/** The bakra mandi stands for two mornings before Bari Eid: these mornings of the year. */
export const MANDI = [53, 54] as const;
export const GOATS = [
  { id: 'teddy', name: 'The small Teddy', ask: 4000, name_: 0.06 },
  { id: 'beetal', name: 'The long-eared Beetal', ask: 7000, name_: 0.09 },
  { id: 'kajli', name: 'The black-eyed Kajli', ask: 11000, name_: 0.13 },
] as const;
export const CHECKS = [
  { id: 'teeth', label: 'Look at his teeth', good: 'Two big teeth. He is old enough for Eid.', bad: 'Not one big tooth yet. He is too young to be offered.' },
  { id: 'walk', label: 'Watch him walk', good: 'He puts all four feet down flat.', bad: 'He limps on his back leg.' },
  { id: 'back', label: 'Feel along his back', good: 'Firm all along. That is meat, not talk.', bad: 'All fluff and water. There is little on him.' },
] as const;
/** How many of the three may be looked at before the seller loses patience. */
export const LOOKS = 2;
export const OFFER = 0.8;
/** Sharing on the day: in thirds, or nearly all of it to those who have none. */
export const SHARES = [
  { id: 'thirds', label: 'Three equal parts', share: 1, tips: 0.1 },
  { id: 'poor', label: 'Nearly all to the poor', share: 1.4, tips: 0 },
] as const;
export const COW = { cost: 3000, name: 0.05 } as const;
