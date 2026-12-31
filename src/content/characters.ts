// The people with names. Who they are, when they come, the cup they like, what they say and the story that unfolds.
// Everyone here is invented. The rules that run these pages are in rules/people.ts.
import type { Recipe } from '../rules/cup.ts';
import type { Look } from '../views/paint/people.ts';

export type Who = 'master' | 'amma' | 'painter' | 'shabana' | 'gul' | 'bilal' | 'jeera' | 'hina';
export const WHO: readonly Who[] = ['master', 'amma', 'painter', 'shabana', 'gul', 'bilal', 'jeera', 'hina'];

export interface Scene {
  id: string;
  /** Cups they have liked so far, and mornings since the scene before it (or since they were met). */
  cups: number;
  after: number;
  title: string;
  text: string;
  quote?: string;
  /** A question for the player: what each answer is called, what saying yes costs, what saying no brings, and what then happens. */
  ask?: { yes: string; no: string; cost: number; gain?: number; said: { yes: string; no: string } };
  /** What is told when an earlier question was answered no, instead of the text and quote above. */
  ifNo?: { of: string; title: string; text: string; quote?: string; /** Money paid back as it is put away. */ owe?: number };
}

export interface Character {
  name: string;
  /** Before their name is known. */
  stranger: string;
  job: string;
  routine: string;
  woman: boolean;
  /** The chapter from which they can come by. */
  chapter?: 2 | 3;
  /** They are of Lahore. */
  city?: 'lahore';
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
      { id: 'lesson', cups: 4, after: 3, title: 'The first lesson', text: 'Eleven children are under your shisham tree, shouting the alphabet at the road. Alif, bay, pay! A truck slows down to listen, and whoever brings a child stays for a cup.', ifNo: { of: 'slates', title: 'Under the trees by the station', text: 'He teaches by the station now. Seven children came the first day, he tells you, and one goat.' } },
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
      { id: 'met', cups: 0, after: 0, title: 'Amma Sakina', text: 'She has walked to eleven houses with her milk before you have lit your stove. She sets her cans down with a sigh that goes on for a while.' },
      { id: 'buffaloes', cups: 2, after: 2, title: 'Heera and Moti', text: 'She has two buffaloes. Moti gives more milk and has the worse temper. Both are better company, she says, than her son in Karachi.', quote: 'Moti roz awaaz deti hai. Beta mahine mein ek dafa.' },
      { id: 'vet', cups: 4, after: 3, title: 'Moti is not eating', text: 'Her can was half empty today. Moti has not eaten for two days, and the vet in Kharian wants to be paid before he gets on his motorcycle.', ask: { yes: 'Pay the vet', no: 'Say you are sorry', cost: 1200, said: { yes: 'The vet stays all night. In the morning Moti eats, and kicks over a bucket.', no: 'She sits up with Moti for four nights, with gur and ajwain. Moti gets up again, thinner and just as angry.' } } },
      { id: 'calf', cups: 5, after: 4, title: 'A calf called Chai', text: 'Moti has a calf with long eyelashes and no manners, and Amma Sakina has named it Chai. She will not let you pay the full price: milk costs you a tenth less from today.', quote: 'Chai, idhar aa! Dekho, naam pe aati hai.', ifNo: { of: 'vet', title: 'A calf called Chai', text: 'Moti has a calf at last, small and loud, and Amma Sakina has named it Chai. She lets you have your milk for a little less.', quote: 'Chai, idhar aa! Dekho, naam pe aati hai.' } },
    ],
    other: 'She says Master Akram taught her son, the one in Karachi.',
  },
  painter: {
    name: 'Ustaad Yaqub',
    stranger: 'A man with paint on one ear',
    job: 'Truck painter',
    routine: 'Comes while his paint dries.',
    woman: false,
    chapter: 2,
    look: { skin: '#a96c42', top: '#5f86a8', dup: '#d9a020', hat: 2, grey: true, beard: true },
    rain: { rain: 'umbrella', wet: '#5f86a8' },
    cup: [4, 3, 3],
    from: 1,
    arrives: [120, 170],
    hello: ['Rang sookh raha hai, chai pila do.', 'Aaj sher ki aankhein banayi hain.', 'Haath mein abhi tak neela rang hai.', 'Ek pyali, phir brush.'],
    right: ['Wah! Is chai mein bhi rang hai.', 'Aisi chai pe to sher likhna chahiye.', 'Haath ka kaam hai, pata chalta hai.', 'Rang dekho, jaise nayi body pe varnish!'],
    wrong: [
      [['Doodh thora aur, ustaad.', 'Doodh kahan gaya, ustaad?'], ['Doodh zyada hai, ustaad.', 'Yeh chai hai ya safeda, ustaad?']],
      [['Patti thori aur, ustaad.', 'Rang phika hai, ustaad.'], ['Patti bohat tez hai, ustaad.', 'Itna gehra rang!']],
      [['Cheeni thori aur, ustaad.', 'Cheeni daali thi, ustaad?'], ['Cheeni zyada hai, ustaad.', 'Itni meethi, ustaad?']],
    ],
    scenes: [
      { id: 'met', cups: 0, after: 0, title: 'Ustaad Yaqub', text: 'There is paint on his sleeves, his shoes and one ear. He has put peacocks and poetry on trucks for forty years. He looks at your stall for a long time and says nothing, which worries you.' },
      { id: 'trucks', cups: 2, after: 2, title: 'His trucks', text: 'He tells you which ones are his. The tiger on the way to Quetta, the eyes on the green tanker. One driver sat down and cried when he saw the back of his own truck.', quote: 'Truck chala jata hai. Rang Khyber se Karachi tak jata hai.' },
      { id: 'glasses', cups: 4, after: 3, title: 'Three legs', text: 'The peacock he painted today has three legs. He laughs about it, and then he does not. He cannot see the thin brush any more, and glasses cost money.', ask: { yes: 'Buy him glasses', no: 'Say it looks fine', cost: 2000, said: { yes: 'He puts them on, looks at you, looks at your kettle, and asks when you last washed it.', no: 'He knows it does not. His daughter Zoya takes the thin brush out of his hand and finishes the peacock herself.' } } },
      { id: 'chainak', cups: 5, after: 4, title: 'A painted chainak', text: 'He and Zoya have painted a chainak for you, with roses, a peacock and far too much gold. Anything you buy for the dhaba is a fifth cheaper now, at the painters’ price.', quote: 'Dekho, mor ki do hi taangein hain!', ifNo: { of: 'glasses', title: 'Zoya’s chainak', text: 'Zoya has painted a chainak for you, the first thing she has signed with her own name. She gets you a tenth off whatever you buy for the dhaba.' } },
    ],
    other: 'Master Akram says he drew peacocks in every exercise book he ever had.',
  },
  shabana: {
    name: 'Baji Shabana',
    stranger: 'A woman with a blue box',
    job: 'Lady health worker',
    routine: 'Comes between two streets.',
    woman: true,
    chapter: 2,
    look: { skin: '#dda873', top: '#2f86b8', dup: '#fffaf0', f: true },
    rain: { rain: 'umbrella', wet: '#2f86b8' },
    cup: [4, 2, 2],
    from: 3,
    arrives: [160, 210],
    hello: ['Saat baje se chal rahi hoon.', 'Teen galiyan abhi baqi hain.', 'Do minute ruk lun, bhai.', 'Aaj kisi ne darwaza nahi khola.'],
    right: ['Bas, ab teen gali aur chal sakti hoon!', 'Thakan utar gayi.', 'Yeh hui na baat, bhai.', 'Yehi chai har ghar mein milni chahiye.'],
    wrong: [
      [['Doodh thora aur, bhai.', 'Doodh kam hai, bhai.'], ['Doodh zyada hai, bhai.', 'Yeh to kheer ban gayi, bhai.']],
      [['Patti thori aur, bhai.', 'Rang halka hai, bhai.'], ['Patti bohat tez hai, bhai.', 'Patti kam karo, bhai.']],
      [['Cheeni thori aur, bhai.', 'Bilkul phiki hai, bhai.'], ['Cheeni kam rakho, bhai.', 'Itni meethi? Daant kharab honge.']],
    ],
    scenes: [
      { id: 'met', cups: 0, after: 0, title: 'Baji Shabana', text: 'She carries polio drops in a blue box and knows every door in Lalamusa. She has been walking since seven and has three more streets to go.' },
      { id: 'door', cups: 2, after: 2, title: 'A glass of water', text: 'One door by the railway line has been shut to her for two years. Today the grandmother let her in for a glass of water. Only water, but a door is a door.', quote: 'Kal phir jaun gi. Parson bhi.' },
      { id: 'team', cups: 4, after: 3, title: 'A table for one morning', text: 'She wants to put her table here. Everybody stops for chai, so nobody can say they were not at home. Her team would need chai too, plenty of it.', ask: { yes: 'Chai for the team', no: 'Not at the dhaba', cost: 800, said: { yes: 'Eighty-one children by noon, and eighty of them cried. The last one asked for a second turn.', no: 'She sets up outside the post office. Fifty-two children, and one policeman who wanted to know if it hurts.' } } },
      { id: 'drops', cups: 5, after: 4, title: 'Every door', text: 'Every child in her part of town has had the drops. Mothers who never stopped at a dhaba stop at yours now, because Baji Shabana does.', quote: 'Woh darwaza bhi khul gaya, bhai. Chai bhi pilayi unhon ne!', ifNo: { of: 'team', title: 'Nearly every door', text: 'Nearly every child in her part of town has had the drops. She tells people where she drinks her chai, and they believe her about most things.' } },
    ],
    other: 'Amma Sakina gives her a glass of milk whether she wants one or not.',
  },
  gul: {
    name: 'Gul Khan',
    stranger: 'A very big man off a truck',
    job: 'Drives Peshawar to Lahore and back',
    routine: 'Comes late in the day, off the road.',
    woman: false,
    chapter: 3,
    look: { skin: '#dda873', top: '#6b5a45', hat: 1, beard: true, shawl: '#54607a' },
    rain: { rain: 'bag', wet: '#eef2f4' },
    cup: [2, 5, 3],
    from: 1,
    arrives: [220, 260],
    hello: ['Kamar toot gayi, yara.', 'Peshawar se seedha aaya hoon.', 'Truck thanda, main garam hota hoon.', 'Karak chahiye, neend bhagani hai.'],
    right: ['Zabardast, yara! Ab Peshawar door nahi.', 'Yeh chai nahi, engine oil hai!', 'Dil khush kar diya.', 'Is chai pe do sau kilometre aur.'],
    wrong: [
      [['Doodh thora aur, yara.', 'Sirf pani aur patti, yara?'], ['Doodh zyada hai, yara.', 'Main bacha nahi hoon, yara. Doodh kam.']],
      [['Aur karak, yara!', 'Patti kam hai. So jaun ga sarak pe.'], ['Patti zara kam, yara. Dil hai, engine nahi.', 'Itni karwi, yara?']],
      [['Cheeni thori aur, yara.', 'Phiki hai, yara.'], ['Cheeni zyada hai, yara.', 'Itni meethi, yara?']],
    ],
    scenes: [
      { id: 'met', cups: 0, after: 0, title: 'Gul Khan', text: 'He takes onions down to Lahore and cloth back up to Peshawar, and Lalamusa is where his back starts to hurt. He always parks with the nose of the truck towards the mountains, because home is there.' },
      { id: 'drawing', cups: 2, after: 2, title: 'A drawing', text: 'It lives inside his licence: a truck, a mountain and a very big man. His daughter Palwasha drew it when she was six. She is nineteen now, and he has been home for five of her Eids.', quote: 'Dekho, mujhe truck se bara banaya hai.' },
      { id: 'bag', cups: 4, after: 3, title: 'Amanat', text: 'Palwasha is getting married. He has saved for it in a cloth bag, and does not trust the road with it. He puts the bag on your counter.', quote: 'Yeh amanat hai, yara. Shaadi tak.', ask: { yes: 'Keep it, untouched', no: 'Keep it, and borrow Rs 8,000', cost: 0, gain: 8000, said: { yes: 'You put the bag under the sacks and sleep badly. Every rupee stays where it is.', no: 'Rs 8,000 of it goes into your cash box. You will put it back before he comes, you tell yourself.' } } },
      { id: 'wedding', cups: 5, after: 5, title: 'The wedding', text: 'The wedding is over. He danced until his knees gave up, and he has brought you a sack from the Peshawar bazaar. It will not be the last one: your patti costs a tenth less.', quote: 'Palwasha ne poocha, “Baba, yeh chai wala kaun hai?”', ifNo: { of: 'bag', title: 'He counts the bag', text: 'He counts it on your counter, once. You pay back the Rs 8,000. He says it is no matter. He still comes for his chai, but the sack from Peshawar on his truck is for somebody else.', quote: 'Koi baat nahi, yara. Chai pilao.', owe: 8000 } },
    ],
    other: 'He calls Ustaad Yaqub the only honest painter on the GT Road.',
  },
  bilal: {
    name: 'Bilal',
    stranger: 'A young man with a book',
    job: 'Works at the brick kiln, studies at night',
    routine: 'Comes last, with a book.',
    woman: false,
    chapter: 3,
    look: { skin: '#8d5633', top: '#3f8a7a', hat: 0 },
    rain: { rain: 'bag', wet: '#eef2f4' },
    cup: [3, 4, 5],
    from: 3,
    arrives: [240, 280],
    hello: ['Raat lambi hai, bhai jan.', 'Aaj chapter saat hai.', 'Eentein dho ke aaya hoon.', 'Ek sawal poochun?'],
    right: ['Ab poori raat parh sakta hoon!', 'Yeh sawal to sahi ho gaya, bhai jan!', 'Neend gayi. Chapter saat shuru.', 'Itni achi chai pe bhi imtihan aana chahiye.'],
    wrong: [
      [['Doodh thora aur, bhai jan.', 'Doodh kam hai, bhai jan.'], ['Doodh zyada hai, bhai jan.', 'Doodh se neend aati hai, bhai jan.']],
      [['Patti tez, bhai jan.', 'Aankh band ho rahi hai, bhai jan.'], ['Patti bohat tez hai, bhai jan.', 'Haath kaanp rahe hain, bhai jan.']],
      [['Cheeni thori aur, bhai jan.', 'Meethi karo, raat lambi hai.'], ['Cheeni zyada hai, bhai jan.', 'Yeh to sharbat hai, bhai jan.']],
    ],
    scenes: [
      { id: 'met', cups: 0, after: 0, title: 'Bilal', text: 'All day he carries bricks. Afterwards he reads here from a book called Railway Clerk Guide, and his lips move when he reads.' },
      { id: 'questions', cups: 2, after: 2, title: 'Questions from the book', text: 'Which line leaves Lalamusa for Sargodha? How many minutes may a train be late before somebody has to write it down? You get most of them wrong. He does not.', quote: 'Ghalat, bhai jan. Phir se sochein!' },
      { id: 'fee', cups: 4, after: 3, title: 'The exam form', text: 'The form has to go in tomorrow, with the fee. His father says the roof comes first. His father is not wrong.', ask: { yes: 'Pay the fee', no: 'The roof comes first', cost: 1500, said: { yes: 'He writes his name on the form in very careful letters, and forgets to drink his chai.', no: 'He folds the form and puts it in the book, to mark the page.' } } },
      { id: 'junction', cups: 5, after: 5, title: 'Lalamusa Junction', text: 'Passed! Eleventh out of four thousand. He has a uniform, a stamp and a window at the station, and he has told a whole platform where the good chai is.', quote: 'Agla station: Chai!', ifNo: { of: 'fee', title: 'A red shirt', text: 'He has a porter’s job at the station now. He will sit the exam next year. When passengers ask him about chai, he points at you.' } },
    ],
    other: 'Master Akram hears his answers, and marks them in red.',
  },
  jeera: {
    name: 'Jeera',
    stranger: 'A rickshaw driver',
    job: 'Drives an auto rickshaw',
    routine: 'Comes between fares, engine still ticking.',
    woman: false,
    city: 'lahore',
    look: { skin: '#a96c42', top: '#3f6d8c', hat: 1, mush: true },
    rain: { rain: 'coat', wet: '#c9a227' },
    cup: [3, 5, 4],
    from: 2,
    arrives: [20, 60],
    hello: ['Oye, jaldi de yaar, sawari khari hai.', 'Lahore Lahore ae!', 'Meter kharab hai, dil nahi.', 'Aaj Mall Road band thi.'],
    right: ['Ae hoi na chah!', 'Rickshaw wargi tez, wah!', 'Sara din isi pe chalega.', 'Swaad aa gaya, paaji.'],
    wrong: [
      [['Dudh hor pao, paaji.', 'Kaali chah? Dudh pao.'], ['Dudh bohta ae, paaji.', 'Eh lassi ae ke chah?']],
      [['Patti tez karo, paaji.', 'Ankh nahi khuldi.'], ['Patti kaurhi ae.', 'Zara halki, paaji.']],
      [['Cheeni hor pao.', 'Phikki ae, paaji.'], ['Cheeni ghat karo.', 'Sharbat bana dita!']],
    ],
    scenes: [
      { id: 'met', cups: 0, after: 0, title: 'Jeera', text: 'He parks across your front without asking. His rickshaw has a tiger on the back and a poem about mothers on the side. In five minutes you know which streets are dug up, which policeman takes tea money, and that he has never once left Lahore.' },
      { id: 'routes', cups: 2, after: 2, title: 'Every gali', text: 'He draws the old city on your counter with a wet finger: twelve gates and a thirteenth that only he counts. He is very firm about it.', quote: 'Jinne Lahore nai vekhya, o jamya hi nai!' },
      { id: 'meter', cups: 4, after: 3, title: 'A dead engine', text: 'The engine has seized. No rickshaw, no fares, and the owner wants his daily rent whether it runs or not. He does not ask. He just stops talking, which is worse.', ask: { yes: 'Lend him the repair', no: 'You cannot spare it', cost: 6000, said: { yes: 'He counts it twice and swears on three saints. The engine is coughing again by evening.', no: 'He nods and says of course, of course. He borrows from the man at the paan shop at a worse rate.' } } },
      { id: 'fleet', cups: 5, after: 4, title: 'Every rickshaw in Lahore', text: 'He has paid you back to the rupee, and told the whole stand where he drinks. There are rickshaws three deep outside at eight in the morning.', quote: 'Paaji, main tuhada bill board aan!', ifNo: { of: 'meter', title: 'Back on the road', text: 'He is driving again, on someone else’s money. He still stops, and now and then he brings another driver.' } },
    ],
    other: 'He gives Hina a lift on exam days and will not take the fare.',
  },
  hina: {
    name: 'Hina',
    stranger: 'A student with a tube of drawings',
    job: 'Studies art at the old college',
    routine: 'Comes after class, ink on her fingers.',
    woman: true,
    city: 'lahore',
    look: { skin: '#dda873', top: '#c4486a', dup: '#2f6f6a', f: true },
    rain: { rain: 'umbrella', wet: '#c4486a' },
    cup: [5, 3, 3],
    from: 3,
    arrives: [120, 180],
    hello: ['Ek chai, please. Raat bhar jaagi hoon.', 'Aapka stall sketch kar sakti hoon?', 'Aaj jury thi.', 'Hostel ki chai to chai hi nahi.'],
    right: ['Perfect. Bilkul ghar jaisi.', 'Is rang ki chai paint karni hai.', 'Ab drawing banegi!', 'Shukriya, bohat achi hai.'],
    wrong: [
      [['Thora aur doodh, please.', 'Zara kaali hai.'], ['Doodh zyada ho gaya.', 'Yeh to doodh hai, chai kahan?']],
      [['Patti thori aur?', 'Rang nahi aaya.'], ['Bohat karak hai.', 'Haath kaanp rahe hain.']],
      [['Thori meethi kar dein.', 'Phiki hai.'], ['Cheeni kam rakhiye.', 'Bohat meethi!']],
    ],
    scenes: [
      { id: 'met', cups: 0, after: 0, title: 'Hina', text: 'She stands at the bus stop with a board balanced on one arm and draws your kettle. She has been sent out to draw “the living city”, and you are what is nearest.' },
      { id: 'sketch', cups: 2, after: 2, title: 'Your own face', text: 'She shows you the page. It is you, pouring. You look more tired than you thought, and kinder.', quote: 'Aap hamesha pehle cup dekhte hain, phir banday ko.' },
      { id: 'stall', cups: 4, after: 3, title: 'A wall to paint', text: 'Her final project needs a wall in the open city. Hers would be truck art, but about people who are never put on trucks: a sweeper, a lady health worker, a chai maker. Paint costs money, and it is your wall.', ask: { yes: 'Buy the paint', no: 'Keep your wall', cost: 4000, said: { yes: 'She paints for nine evenings. On the tenth there is a man from a newspaper.', no: 'She finds a wall behind the college. It is a good wall, and nobody walks past it.' } } },
      { id: 'result', cups: 5, after: 4, title: 'In the newspaper', text: 'First in her year. People come to be photographed by the wall and stay for chai, and a few ask which one of the painted faces is you.', quote: 'Ammi ne akhbar ki cutting frame karwai hai!', ifNo: { of: 'stall', title: 'She passed', text: 'She passed, well enough. She still draws your kettle when she is nervous.' } },
    ],
    other: 'Jeera says she once painted his rickshaw’s tiger to look less like a cat.',
  },
};
