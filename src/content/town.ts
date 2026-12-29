// Works for the town: the mohalla committee's list of what this road needs. One work at a time, each takes some days,
// and each is built where it can be seen. The words are the first game's.

export type WorkId = 'nal' | 'shajar' | 'batti' | 'van' | 'pul' | 'gaari';
export type PlateId = 'dhaba' | 'dada' | 'none';

export interface Work {
  id: WorkId;
  name: string;
  is: string;
  cost: number;
  /** Nights until it is ready. */
  days: number;
  /** Why it is on the list, what somebody says, and who. */
  ask: string;
  say: string;
  by: string;
  busy: string;
  open: string;
  /** What it does, in plain words. */
  brings: string;
  /** More people on hot days, on hot and dusty days once grown, and after dark: shares. */
  water?: number;
  shade?: number;
  grows?: number;
  dusk?: number;
  /** Stars for the name, off the price of milk, on top of the tips, and more people on any day. */
  stars?: number;
  milk?: number;
  tips?: number;
  foot?: number;
}

export const WORKS: readonly Work[] = [
  { id: 'nal', name: 'Thanda pani', is: 'A water cooler by the road', cost: 25000, days: 1, water: 0.12,
    ask: 'In summer people walk from the adda to the phatak with their tongues hanging out. A steel cooler with two taps would do it, on a line from the mosque, free for whoever is thirsty.',
    say: 'Glass zanjeer se baandhna. Main apne logon ko jaanti hoon.', by: 'Baji Shabana',
    busy: 'The plumber has measured everything twice and gone home to think about it.',
    open: 'The first glass goes to the postman, who has waited for this since he was a boy with a satchel. The second goes to a donkey, in a bucket. Four steel glasses hang on four chains.',
    brings: '12% more people stop on hot days.' },
  { id: 'shajar', name: 'Darakht', is: 'Neem and shisham along the road', cost: 40000, days: 1, shade: 0.12, grows: 14,
    ask: 'Master Akram remembers walking in the shade from here to the station. Then the road was made wider and the trees went. Class five has offered to carry the water, one child to a tree.',
    say: 'Chhaon hum na dekhen, bachay to dekhenge.', by: 'Master Akram',
    busy: 'Class five is digging. Most of the earth is on class five.',
    open: 'Every tree has a bamboo fence, a child, and a name on a card. One of them is called Boom Boom. They are as high as your knee. Give them two weeks.',
    brings: 'Once grown, in two weeks, 12% more people stop on hot and dusty days.' },
  { id: 'batti', name: 'Raah ki batti', is: 'Street lamps that run on the sun', cost: 60000, days: 2, dusk: 0.1,
    ask: 'After dark the road is black from the phatak to the school, and people hurry home before they are thirsty. Each lamp would have its own panel and its own battery, so the bijli can come and go as it likes.',
    say: 'Andhere mein ghar ka rasta lamba ho jata hai, puttar.', by: 'Amma Sakina',
    busy: 'The poles are up. Now everybody has an opinion on which way they should face.',
    open: 'At Maghrib they come on by themselves, one after the other, all the way down the road. An hour later the whole street loses its bijli, and for the first time nobody says anything. They just look up.',
    brings: '10% more people after dark, on the days you are open then.' },
  { id: 'van', name: 'School van', is: 'For the girls from across the canal', cost: 120000, days: 2, stars: 0.1,
    ask: 'Eleven girls in the chak across the canal stopped coming to school after class five. It is four kilometres, and nobody would let them walk it. Baji Shabana has been to all eleven houses, and she has found a driver every mother agrees on.',
    say: 'Kitaabein sambhal ke rakhi hain unhon ne. Main ne dekhi hain.', by: 'Baji Shabana',
    busy: 'Ustaad Yaqub is painting it. He has been told: no tigers. He is thinking about it.',
    open: 'Eleven bags, eleven white dupattas, and one small brother who got in by mistake and will not get out. On the back Ustaad Yaqub has painted a very small tiger, reading.',
    brings: 'You will see it pass. Your name stands a little higher: the stars settle 0.1 above where your chai puts them.' },
  { id: 'pul', name: 'Nehar ka pul', is: 'A bridge over the canal', cost: 180000, days: 4, milk: 0.1, foot: 0.04,
    ask: 'The planks went in the big flood and never came back. Since then the milkman goes round by the headworks, forty minutes each way, and puts it on the price. From the other bank they can smell your chai, and that is all.',
    say: 'Pul ban jaye to doodh garam garam pohanche ga!', by: 'the milkman',
    busy: 'Bricks, cement, and nine men standing in the canal with their shalwars rolled up.',
    open: 'Heera and Moti go over first, because Amma Sakina says a bridge that holds two buffaloes will hold anybody. Then the milkman, ringing his bell the whole way.',
    brings: 'Milk costs a tenth less, and 4% more people come from across the canal.' },
  { id: 'gaari', name: 'Ambulance', is: 'With a driver who sleeps beside it', cost: 250000, days: 3, stars: 0.1, tips: 0.05,
    ask: 'When somebody falls ill at night, Lalamusa looks for a neighbour with a car. Last winter it took an hour to find one, and then the phatak was closed. It turned out well. Everybody still thinks about it.',
    say: 'Allah kare kabhi zaroorat na pare. Par khari rahe.', by: 'Amma Sakina',
    busy: 'It is in a workshop in Gujranwala, getting its bed, its oxygen and its siren.',
    open: 'It stands by the road with its nose to the town. The driver has made his bed next to it. In its first night it brings somebody to the hospital in time, and by Fajr there is a new girl in the bazaar. They have asked you for a name.',
    brings: 'Stars settle 0.1 higher, and people tip 5% more often.' },
];

export const workById = (id: WorkId): Work => WORKS.find((w) => w.id === id)!;

/** Whose name is cut into the stone, and what that brings for good. */
export const PLATES: Record<PlateId, { name: string; why: string; brings: string; foot?: number; stars?: number; tips?: number }> = {
  dhaba: { name: 'The dhaba', why: 'Everybody who reads it knows where the chai is.', brings: '1% more people', foot: 0.01 },
  dada: { name: 'Your Dada', why: 'The old people stop in front of it, and then they come and tell you about him.', brings: 'a little for your name', stars: 0.02 },
  none: { name: 'No name', why: 'By evening the whole bazaar knows, and nobody says a word. They only leave more under the cup.', brings: '4% more tips', tips: 0.04 },
};

export const INTRO = {
  text: 'Three people have stopped in front of your stall, very straight, the way people stand when they want something. Master Akram has his old school register. Baji Shabana holds the money box, because nobody argues with Baji Shabana. Amma Sakina says she only came to catch her breath. On the first page of the register it says: what this road needs.',
  quote: 'Beta, sarkar ko gyarah khat likhe. Jawab aik ka aaya: khat mil gaya.',
  by: 'Master Akram',
  how: 'Nobody asks you for anything. What you pay for is built by the road, where you can see it, one at a time.',
};

/** What people say about a work once it stands. */
export const TOWN_LINES: Record<WorkId, readonly string[]> = {
  nal: ['Thanda pani bhi muft? Khush raho!', 'Zanjeer wala glass! School yaad aa gaya.'],
  shajar: ['Neem ki chhaon aur chai. Aur kya chahiye?', 'In darakhton ne sarak badal di, ustaad.'],
  batti: ['Ab raat ko bhi rasta nazar aata hai.', 'Bazaar ki batti jaye to jaye, yeh nahi jati!'],
  van: ['Meri beti ab van mein school jati hai.', 'Gyarah ki gyarah school ja rahi hain!'],
  pul: ['Nehar paar se aana ab paanch minute ka hai.', 'Pul bana hai to hum bhi aa gaye.'],
  gaari: ['Ambulance khari ho to neend achi aati hai.', 'Allah kare ambulance khari hi rahe.'],
};
