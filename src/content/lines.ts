// What customers say. Roman Urdu. Each line says something true.
// {man|woman} picks the word for who is speaking. {p} is the price asked.
// Nobody repeats a line until the others in its list have had their turn, so no list may be short.

/** What the people behind the stall say when you tap them, close up. */
export const CREW_LINES = {
  keeper: { name: 'You', lines: ['Aao ji, chai tayyar hai!', 'Aaj kya naya lagayein?', 'Dhaba chamakna chahiye!'] },
  bashir: { name: 'Bashir Chacha', lines: ['Bara acha lag raha hai, beta.', 'Mere zamane mein sirf ek kettle thi.', 'Patti aur dalun?'] },
  cook: { name: 'Nasreen Apa', lines: ['Yeh rang acha hai!', 'Pakoray garam hain!', 'Thora saaf bhi kar lo.'] },
  guddu: { name: 'Guddu', lines: ['Garam chai, garam chai!', 'Ji ustaad, abhi laya!', 'Tray chamka di, ustaad!'] },
} as const;

/** Said to you when you tap them: on the way or waiting, with a glass of water at the matka, and with a glass in hand. */
export const TAP_LINES: { readonly waiting: readonly string[]; readonly water: readonly string[]; readonly drinking: readonly string[] } = {
  waiting: ['Salam, ustaad!', 'Ek cup, jaldi.', 'Khushboo door tak aati hai.', 'Sab khair, ustaad?', 'Bus se pehle mil jaye gi?', 'Rasta lamba hai, ustaad.', 'Aaj bheer hai.'],
  water: ['Thanda pani, ustaad.', 'Pani pi raha hoon, chai baad mein.', 'Matke ka pani, kya baat hai.', 'Zara sa pani aur.'],
  drinking: ['Wah, ustaad.', 'Shukria, ustaad.', 'Yahin roz {aata|aati} hoon.', 'Allah barkat de.', 'Din ban gaya.', 'Kal phir {aaun ga|aaun gi}.', 'Do ghoont aur.'],
};

/** Said while they drink at the matka, on a hot morning. */
export const WATER_LINES: readonly string[] = ['Thanda pani! Shukar hai.', 'Matke mein baraf? Wah.', 'Is garmi mein yeh pani, ustaad!', 'Jaan mein jaan aayi.', 'Matke ka thanda pani! Jeete raho.', 'Allah bhala kare, thanda pani!', 'Matke ke pani ka apna hi maza.'];
/** Said once they have had their water and are going on to the chai. */
export const AFTER_WATER_LINES: readonly string[] = ['Pehle pani, phir chai.', 'Pani pi ke jaan aayi. Ab ek chai.', 'Ab chai ka maza aaye ga.', 'Chai bhi lao, jaldi.'];

/** For milk, patti and sugar: [when there is too little, when there is too much]. */
export const CUP_LINES: readonly (readonly [readonly string[], readonly string[]])[] = [
  [
    ['Doodh to daalo, ustaad!', 'Pani wali chai hai.', 'Doodh thora aur hota!', 'Doodh wala aaj nahi aaya?', 'Itni kali? Doodh kahan hai?', 'Thora doodh aur, meharbani.', 'Bhains se naraz ho, ustaad?'],
    ['Yeh chai hai ya doodh?', 'Doodh zyada ho gaya.', 'Bachon wali chai lagti hai.', 'Chai kahan gayi? Sab doodh hai.', 'Kheer bana di, ustaad?', 'Itna doodh! Bas karo.', 'Doodh pe itni meharbani!'],
  ],
  [
    ['Patti zyada daalo!', 'Karak banao, ustaad!', 'Itni halki? Neend nahi khulegi.', 'Rang hi nahi charha.', 'Patti sirf dikhai thi kya?', 'Is se aankh nahi khulti.', 'Thori aur patti, ustaad.'],
    ['Bohat karvi hai!', 'Patti kam karo, bhai.', 'Karvi hai, ustaad. Patti kam.', 'Kaleja jal gaya!', 'Yeh chai hai ya kaarha?', 'Itni patti! Raat tak jaagun {ga|gi}.', 'Zabaan pe karvahat reh gayi.'],
  ],
  [
    ['Cheeni kam hai.', 'Thori meethi karo!', 'Pheeki hai yaar.', 'Cheeni mehngi ho gayi kya?', 'Ek chamach aur, ustaad.', 'Meetha dhoondti reh jaaye zabaan.', 'Cheeni bhool gaye?'],
    ['Itni meethi? Tauba!', 'Cheeni kam, ustaad!', 'Chai hai ya sharbat?', 'Honth chipak gaye!', 'Poori bori daal di?', 'Subah subah itna meetha!', 'Mithai ki dukaan khol lo.'],
  ],
];

export const HAPPY_LINES = ['Wah, maza aa gaya!', 'Kya baat hai, ustaad!', 'Dil khush ho gaya.', 'Yeh hui na chai!', 'Aankhein khul gayin.', 'Thakan utar gayi.', 'Haath mein jadoo hai.', 'Bilkul sahi bani hai.', 'Subah ban gayi.', 'Shabash, ustaad!'] as const;
export const FINE_LINES = ['Theek hai chai.', 'Chalegi.', 'Guzara ho gaya.', 'Theek thaak hai.', 'Garam hai, bas.', 'Chalo, chai to mili.', 'Safar lamba hai, chai zaroori thi.', 'Abhi door jaana hai.'] as const;
/** Said by someone taking their chai away. They have not tasted it yet. */
export const PARCEL_LINES = ['Shopper mein bandh do.', 'Ghar walay intezaar mein hain.', 'Jaldi, thandi na ho jaaye.', 'Khushbu to achi hai.', 'Raaste mein piyen ge.', 'Dhakkan zor se band karna.', 'Mehmaan aaye hue hain.', 'Ghar mein gas khatam hai aaj.'] as const;
export const DEAR_LINES = ['{p} rupay? Rehne do.', 'Itna mehnga? Na bhai.', 'Thora kam karo na, ustaad.', '{p} ki ek pyali? Tauba!', 'Itne paise nahi hain.', 'Is bhaao pe nahi.', 'Chai hai ya sona?', 'Aage sasti mil jaaye gi.', 'Na ji, {p} bohat hai.', 'Mehngai pehle hi bohat hai.'] as const;
/** Said by someone who would have bought a good cup at this price. */
export const POOR_CUP_LINES = ['Suna hai chai mein dam nahi.', 'Sab keh rahe hain chai theek nahi.', 'Pehle theek hone do, phir aayein ge.', 'Log kehte hain maza nahi.', 'Rang dekh ke mann nahi kiya.', 'Peene walay khush nahi lagte.', 'Aaj rehne hi do.', 'Aage walay dhabay pe dekhte hain.'] as const;
export const WAIT_LINES = ['Bohat der lagti hai.', 'Phir {aaun ga|aaun gi}.', 'Itni lambi line!', 'Bus nikal jaaye gi.', 'Ek hi ketli hai kya?', 'Der ho rahi hai.', 'Kal jaldi {aaun ga|aaun gi}.', 'Chai bante bante shaam ho jaaye gi.'] as const;

/** Said by someone who came for a cup after something on the shelf ran out. */
export const SOLD_OUT_LINES = ['Chai khatam?', 'Itni jaldi khatam?', 'Saman pura rakha karo, ustaad.', 'Ab kahan se piyen?', 'Kal pehle {aaun ga|aaun gi}.', 'Dukaan khuli hai, chai nahi?', 'Aage dekhte hain phir.', 'Chalo, koi baat nahi.'] as const;

/** Said only on a day with that weather. */
export const WEATHER_LINES = {
  fog: ['Thand mein chai, wah!', 'Haath to garam hue.', 'Dhund mein kuch nazar nahi aata.', 'Is sardi mein yahi dawa hai.', '{Kaanp raha tha|Kaanp rahi thi}, ab theek hai.', 'Kya dhund hai aaj!', 'Thand haddiyon tak hai.', 'Bhaap dekh ke ruk {gaya|gayi}.'],
  rain: ['Baarish mein chai ka maza!', '{Bheeg gaya|Bheeg gayi}, chai do.', 'Chhat daal lo, ustaad!', 'Paani chai mein ja raha hai!', 'Har taraf keechar hai.', 'Kya jhari lagi hai!', 'Chhatri bhool {gaya|gayi} aaj.', 'Pakoray hote to maza aata.'],
  heat: ['Uff, kitni garmi hai!', 'Garmi mein bhi chai, haan.', 'Pankha hi laga lo, ustaad.', 'Pasina pasina ho {gaya|gayi}.', 'Thanda paani hai?', 'Garam ko garam kaat ta hai.', 'Dhoop sar pe chadh gayi.', 'Lassi hoti to maza aata.'],
  dust: ['Kya andhi chali hai!', 'Aankhon mein mitti ghus gayi.', 'Pyali dhaanp ke dena.', 'Gala mitti se bhar gaya.', 'Sab kuch peela peela hai.', 'Mausam kharab hai aaj.', 'Munh pe kapra baandh lo.', 'Hawa mein chhat ur jaaye gi.'],
} as const;
/** For sweetness, when it is gur in the cup: [too little, too much]. */
export const GUR_LINES: readonly [readonly string[], readonly string[]] = [
  ['Meetha kam hai.', 'Pheeki hai yaar.', 'Gur thora aur daalo.', 'Thori meethi karo!', 'Meetha dhoondti reh jaaye zabaan.', 'Gur bhool gaye?', 'Ek dali aur, ustaad.'],
  ['Itni meethi? Tauba!', 'Gur zyada ho gaya.', 'Chai hai ya sharbat?', 'Honth chipak gaye!', 'Poori bheli daal di?', 'Subah subah itna meetha!', 'Gur kam rakho, ustaad.'],
];

/** Said when something from the pot is noticed. */
export const SPICE_LINES = {
  elaichi: ['Elaichi ki khushbu!', 'Wah, elaichi wali.', 'Elaichi daali hai, haan?', 'Khushbu door tak aati hai.'],
  adrak: ['Adrak wali! Wah.', 'Gala khul gaya.', 'Sardi bhaag gayi.', 'Adrak ne jaan daal di.'],
  pudina: ['Pudina! Taazgi aa gayi.', 'Thandak si par gayi.', 'Garmi mein yahi theek hai.', 'Wah, pudinay wali.'],
  dalcheeni: ['Dalcheeni wali! Wah.', 'Khushbu se hi garmi aa gayi.', 'Yeh meethi si khushbu kis ki hai?', 'Dalcheeni, kya baat hai.'],
  malai: ['Malai maar ke! Wah.', 'Upar malai, maza aa gaya.', 'Yeh to shahi cup hai.', 'Malai wali, ek aur!'],
  zafran: ['Zafran! Shaadi ka maza.', 'Rang dekho zara is ka.', 'Kesar wali chai, wah ustaad.', 'Aisi chai Lahore mein bhi nahi.'],
  gur: ['Gur wali chai, gaon yaad aa gaya.', 'Gur ka apna maza hai.', 'Nani aise banati thin.', 'Gur ne garam kar diya.'],
} as const;
/** Said of a cup that was hurried, or one that was left to sit. */
export const BREW_LINES = {
  quick: ['Jaldi mein banayi hai, haan?', 'Kachi si lagti hai.', 'Jaldi mili, yeh achi baat hai.', 'Dum thora aur dete.'],
  dum: ['Dum wali chai! Wah.', 'Intezar ka phal meetha.', 'Kya dum diya hai, ustaad.', 'Yeh hoti hai chai.'],
} as const;

/** Said on a festival. */
export const FESTIVAL_LINES = {
  basant: ['Bo kata!', 'Aaj to asmaan bhara hua hai.', 'Basant mubarak, ustaad!', 'Meri guddi dekhi?', 'Chai pi ke chhat pe jaana hai.', 'Peela rang har taraf.'],
  ramzan: ['Roza khul gaya, chai do.', 'Ramzan mubarak!', 'Iftar ke baad chai zaroori hai.', 'Taraweeh se pehle ek pyali.', 'Din bhar chai yaad aati rahi.', 'Allah barkat de.'],
  eid: ['Eid Mubarak, ustaad!', 'Eidi mil gayi, chai meri taraf se.', 'Naye kapray, nayi chai.', 'Eid pe to meetha banta hai.', 'Gale milo pehle!', 'Sasural ja {raha|rahi} hoon.'],
  azadi: ['Pakistan Zindabad!', 'Aazadi mubarak!', 'Hara jhanda khoob sajta hai.', 'Aaj to sab chhutti pe hain.', 'Bachon ne baaje baja baja ke thaka diya.', 'Dil dil Pakistan!'],
  azha: ['Bari Eid mubarak!', 'Gosht kha kha ke chai chahiye.', 'Bakra bara achha tha.', 'Qurbani qabool ho.', 'Hazme ke liye chai.', 'Mehmaan hi mehmaan hain aaj.'],
} as const;

/** Said on the town's own days. */
export const EVENT_LINES = {
  cricket: ['Score kya hua?', 'Captain abhi khel raha hai!', 'Ek wicket aur, phir chai.', 'Match ke saath chai lazmi hai.', 'Chhakka! Ek cup aur!', 'Aaj jeet gaye to sab ko chai.'],
  convoy: ['Peshawar se aa rahe hain.', 'Karak chai, neend bhagani hai.', 'Pandrah truck peechhe aur hain.', 'Raat bhar chalaye hain, ustaad.', 'Meethi zyada, safar lamba hai.', 'Karachi tak jana hai.'],
  shaadi: ['Barat aane wali hai!', 'Dulhay walay abhi tak nahi aaye.', 'Shaadi ki chai yahan se jaye gi.', 'Baja walon ko bhi pilao.', 'Raat bhar dholki baji hai.', 'Khana der se mile ga, chai abhi do.'],
  bijli: ['Bijli phir chali gayi.', 'Ghar mein pankha bhi band hai.', 'UPS bhi jawab de gaya.', 'Andhere mein baithne se chai achi.', 'Pata nahi kab aaye gi.', 'Phone charge kahan karein?'],
  petrol: ['Petrol phir mehnga!', 'Aaj paidal aaye hain.', 'Har cheez ko aag lagi hai.', 'Tankhwa wahi, bhao naya.', 'Motorcycle ghar chhor aaye.', 'Ab to saikal hi theek hai.'],
} as const;
