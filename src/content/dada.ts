// Dada's copy: the school notebook your grandfather left, a page for each kind of weather, and his letter on the backs.
// Everyone here is invented. The places are real: Lalamusa, Kharian, the GT Road, Bhati Gate in Lahore.
import type { Recipe } from '../rules/cup.ts';
import type { Weather } from '../rules/weather.ts';
import type { Spice } from '../rules/things.ts';
import type { Sweet } from '../rules/stock.ts';

/** The morning the parcel comes, and how many cups of a page's chai must be sold for the page to count. */
export const PARCEL = 14, CUPS = 5;

export const INTRO = {
  text: 'The milkman has a parcel for you from your Dadi in Kharian: a school copy with the times tables on the back, tied up with the string from a mithai box. It was your Dada’s. He poured chai on this very corner for thirty-six years, until the road was made wider and his khokha had to go. Yours stands where it stood.',
  quote: '“Tumhare Dada ki copy hai. Mujhe to is mein sirf doodh ka hisaab milta hai. Tum dekho.” (Dadi)',
  how: 'He wrote a page for every kind of weather. Steam and sugar have glued them together, so each one only comes loose on a day of its own kind. Work out the chai he means: what goes in the pot, and how much milk, patti and cheeni. Serve it on a day like that, then look at the back of the page.',
};

export interface Page { name: string; day: string; say: string; text: string; masala: Spice[]; sweet?: Sweet; recipe: Recipe }
/** The riddles name nothing, but it is all there. */
export const PAGES: Record<Weather, Page> = {
  rain: { name: 'Baarish', day: 'rainy day', say: 'Zameen pe paani, chulhe pe itminaan.', text: 'Rain on the tin, and nobody is in a hurry. Give them something to hold on to. The green pod, crushed, not counted. Be kind with the milk, and do not save on the sugar. Patti as you would for anyone.', masala: ['elaichi'], recipe: [4, 3, 4] },
  fog: { name: 'Dhund', day: 'foggy day', say: 'Dhund mein chai nahi, chiragh banta hai.', text: 'You hear the trucks before you see them. One thing from under the ground that bites a little. All the patti you dare: he has to see the road as far as Kharian. Milk and sugar as you would for anyone.', masala: ['adrak'], recipe: [3, 5, 3] },
  heat: { name: 'Garmi', day: 'hot day', say: 'Nalkay ke paas jo ugta hai, wohi garmi ka ilaj hai.', text: 'They come for the shade, so make it light or do not make it at all. The leaves that grow beside the tap, torn by hand. A little patti, a little milk, a little sugar.', masala: ['pudina'], recipe: [2, 2, 2] },
  dust: { name: 'Aandhi', day: 'dusty day', say: 'Gur galay ka dost hai, cheeni sirf zubaan ki.', text: 'First shut the tins, then the door. No cheeni at all. What comes in brown lumps from the cane villages takes the dust out of a throat: sweeten with that, the least there can be, and put nothing else in the pot. Patti enough to taste it, a shade over. Milk as for anyone.', masala: [], sweet: 'gur', recipe: [3, 4, 1] },
  clear: { name: 'Saaf din', day: 'clear day', say: 'Roz ka gahak hi asal gahak hai.', text: 'An ordinary day, and most of them are. Milk and patti in the middle. The cheeni a shade under, for men with a day’s work ahead. And the green pod, so that they know whose it was.', masala: ['elaichi'], recipe: [3, 3, 2] },
};

export interface Part { text: string; quote: string; by?: string; end?: string; bayana?: string; board?: string; brings?: string }
/** The letter on the backs, a part for each page answered, whichever comes first. The third asks something of you. */
export const LETTER: readonly Part[] = [
  { text: '“If you can read this, the chai was right. The page does not come loose for bad chai.” He never meant to stay in Lalamusa. He was eighteen, on the bus to Lahore with a kettle, two cups and an uncle’s address, when the bus broke down on this corner. He made chai so that the passengers would stop shouting at the driver. By the time it was mended he had sold sixty cups, and he told the conductor that he would take the next one.', quote: 'Agli bus se jaun ga. Chhattees saal se yehi keh raha hoon.', end: 'Aur?' },
  { text: 'For Lahore he saved behind the stove, in a brick that he had made hollow with a spoon. It took nine years. Then he took the bus, sat in it to the end this time, and paid the bayana for a shop near Bhati Gate with room for six tables. He had the board painted the same day, before he could be afraid. He did not tell Dadi. He told the kettle.', bayana: ' You know how that feels now. You have paid a bayana too.', quote: 'Jaldi mein board pe naam bhi ghalat likha gaya.', end: 'Phir?' },
  { text: 'That summer the nullah came over its banks in the night and took eleven houses behind the railway line. He went to Lahore and asked for his bayana back, and got half. By the next morning it had gone round the mohalla, with all that was in the brick, under eleven doors, wrapped in patti paper. Here is the list. You know the names. They are the grandfathers of half the bazaar. Below it he wrote: they do not know who it was.', quote: 'Neki kar, darya mein daal. Darya to ghar tak aa gaya tha.' },
  { text: 'He went to Lahore once more, on an Itwaar, only to look. There was another man’s chai in his shop, so he sat down and had a cup. It was bad. He came home the happiest man on the bus. And further down, in different ink, there is something about you: “The little one sat on the counter today, and told a truck driver that he takes too much sugar.”', board: ' There is a board with your name on it in Lahore now. You had them check the spelling twice.', quote: 'Mera shutter inhi haathon mein jaye ga.', end: 'Main aur driver…' },
  { text: 'The last thing he wrote is about Dadi. In thirty-six years she never once sat down at his khokha like a customer. She said that she had better chai at home. He always meant to ask her. This afternoon a chingchi stops outside, and your Dadi gets down with her stick and her good dupatta. She sits right in front, waits for her turn, and says nothing until the cup is empty.', quote: 'Bilkul waisi hai. Cheeni zyada hai. Us ki bhi zyada hoti thi.', by: 'Dadi', end: 'Dadi!', brings: 'She has carried his brass kettle all the way from Kharian, the one from the bus. And the last page of the copy is empty. He put a number on it, so he did not forget it. It is yours.' },
];

export const CHOICE = {
  at: 2,
  tell: 'Tell the bazaar', keep: 'Keep it between us',
  told: 'You read it out on a quiet afternoon. For a while nobody says anything. Then the shutters go down one after the other, and they come back with their fathers’ photographs, to hold them next to his handwriting. From today a few more people come, every day.',
  kept: 'You tie the string round it again. Only the old man at the wholesale market keeps looking at you when you pay. He was twelve that night, and he was awake. He takes a little off every bill, and he will not say why.',
  more: 1.03, cheaper: 0.03,
};

/** What people who remember him say over a cup that is his. */
export const REMEMBERED = ['Yeh zaiqa... main ne pehle kahin chakha hai.', 'Bilkul tumhare Dada wali chai!', 'Woh bhi aise mausam mein yehi banate thay.', 'Dada ka haath hai is mein, qasam se.', 'Purane khokhay ki yaad aa gayi.'] as const;

/** How many more stop for his chai on its day, or for your own. */
export const HEIRLOOM = 1.05;
