// Chai Dhaba: the bakra mandi and Bari Eid, in words and pictures. The rules and the numbers are in sim.js (BAKRE, seller, bid, bookAzha, FEAST.mandi, FEAST.azha).
// The breeds and what is said about them are real, the sellers are invented. What happens on the morning of Eid is left to the families: the game shows the mandi, the visits and the food.
const Bakra = (() => {
  const name = m => m.id === 'mandi' ? ['Bakra mandi', ['the first day', 'the second day', 'the last night'][m.n - 1]] : [`Bari Eid, day ${m.n}`, 'Eid ul-Azha'];
  const short = m => m.id === 'mandi' ? 'Bakra mandi' : `Bari Eid, day ${m.n}`;
  // one line for the plan
  const plan = (m, c = {}) => (m.id === 'mandi' ? ['Traders have come from all over Punjab. After dark the families come to look.', 'Traders by day, families after dark, and all of them want chai.', 'The last chance to buy. Prices fall tonight, and the best ones have gone.'][m.n - 1] : m.n === 1 ? 'An empty road until the afternoon. Then people bring their own meat for tikka.' : 'Families visit all day, and there is meat in every house.') + (c.dry ? ' Dry goods are 12% cheaper.' : '');
  const card = m => m.id === 'mandi' ? m.n === 1 ? ['The bakra mandi is here', 'Until Itwaar the ground across the road is full of animals, traders and people who only came to look. Bari Eid is on Peer.'] : m.n === 3 ? ['Last night of the mandi', 'Nobody wants to drive his animals home again, so prices fall. Look twice at the ones that are still there.'] : null
    : m.n === 1 ? ['Bari Eid Mubarak', 'First the prayers, then every home has work to do. Later people bring their own meat, so tikka banwai is on your menu for three days. No butcher opens, and dahi and nimbu are dear.'] : null;
  const eve = n => n === 1 ? 'The bakra mandi opens tomorrow.' : `The bakra mandi opens in ${n} days.`;
  const yearly = (n, m) => m && m.id === 'azha' ? 'Bari Eid, now' : m ? `Bari Eid, ${n === 1 ? 'tomorrow' : `in ${n} days`}, and the mandi is here` : `Bari Eid in ${n} days`;
  const LOOKS = { teeth: 'Teeth', walk: 'Walk', weight: 'Weight' };
  // coat: a the coat, b lighter, d darker. ear: how long. horn: 0 none, 1 small, 2 twisted, 3 a full spiral
  const KINDS = {
    teddy: { name: 'Teddy', job: 'small and round', who: 'Chacha Nazeer', from: 'Okara', look: { skin: '#a96c42', top: '#c9b79a', hat: 3, beard: true, grey: true }, coat: { a: '#c07a44', b: '#f0dcb8', d: '#8a4e28', ear: 8, horn: 1, s: 0 }, start: 'Chota hai, magar dil ka bara hai.', ok: { walk: 'Four short legs, and all four of them work.' } },
    beetal: { name: 'Beetal', job: 'long ears, a proud nose', who: 'Rana Waseem', from: 'Faisalabad', look: { skin: '#b87848', top: '#7fa6c9', mush: true }, coat: { a: '#a5482c', b: '#d47a50', d: '#6e2a18', ear: 17, horn: 2, patch: '#fff3e0', s: 1 }, start: 'Kaan dekho, kaan! Zameen ko lagte hain.' },
    kajli: { name: 'Kajli', job: 'a chhatra from Gujrat', who: 'Baba Fateh', from: 'two villages over', look: { skin: '#8a5a3a', top: '#fffaf0', hat: 3, beard: true, grey: true }, coat: { a: '#efe7d6', b: '#ffffff', d: '#c9bda6', ear: 12, tip: '#241a2c', eye: 1, horn: 0, wool: 1, s: 1 }, start: 'Surma maine nahi lagaya. Aisa hi paida hua tha.' },
    nachi: { name: 'Nachi', job: 'the one that dances', who: 'Ustaad Mithu', from: 'Jhang', look: { skin: '#a96c42', top: '#8e5bd0', mush: true }, coat: { a: '#332c3a', b: '#5a5064', d: '#1a1420', ear: 11, speckle: '#e9e2ef', horn: 2, s: 1 }, start: 'Yeh chalta nahi, nachta hai.', ok: { walk: 'He does not walk, he dances. All four feet are fine.' } },
    makhi: { name: 'Makhi Cheeni', job: 'spots like flies on sugar', who: 'Malik Sajid', from: 'Bahawalpur', look: { skin: '#b87848', top: '#e9e2cf', vest: '#6b4a2c', mush: true }, coat: { a: '#f3e2c2', b: '#fff6e2', d: '#cbb186', ear: 16, spots: '#8a4a24', horn: 2, s: 1 }, start: 'Cheeni pe makhiyan baithi hain. Isi liye Makhi Cheeni.' },
    panah: { name: 'Dera Din Panah', job: 'long hair, big as a calf', who: 'Allah Ditta', from: 'Muzaffargarh', look: { skin: '#8a5a3a', top: '#a9c4b4', hat: 1, beard: true }, coat: { a: '#2a222e', b: '#4c4154', d: '#140f18', ear: 17, horn: 3, hair: 1, s: 2 }, start: 'Yeh bakra nahi, sardar hai.' },
  };
  const OK = { teeth: 'Do daant. He is old enough for Eid.', walk: 'He puts all four feet down flat.', weight: 'Firm all along the back. That is meat, not talk.' }, BAD = { teeth: 'Not one big tooth yet. He is too young for this Eid.', walk: 'He puts one foot down softly. There is a thorn in it.', weight: 'He sloshes. Somebody filled him up with water for the scales.' };
  const CAUGHT = { teeth: 'Do din mein nikal ayein ge daant, ustaad!', walk: 'Kaanta hai, abhi nikal jaye ga.', weight: 'Garmi hai, pyaas lagi thi bechare ko.' };
  const REPLY = {
    near: ['Chalo, thora main utarta hoon, thora tum charho.', 'Ab asal baat pe aaye ho, ustaad.', 'Dil to nahi manta, magar chalo.'],
    low: ['Itne mein to is ka chaara bhi nahi aata.', 'Munasib lagao, ustaad.', 'Itna door se laya hoon, kuch to khayal karo.'],
    joke: ['Murghi lene aaye ho?', 'Itne mein is ki rassi mil jaye gi.', 'Mazaaq acha kar lete ho.'],
    done: ['Bas bhai, bohat ho gaya. Koi aur dekho.'], letgo: ['Theek hai ji. Allah hafiz.'], back: ['Acha ruko, ruko! Aakhri baat karte hain.'], deal: ['Chalo, mubarak ho! Le jao.'],
  };
  const NAMES = ['Sheru', 'Moti', 'Badal', 'Raja', 'Kalu', 'Sultan', 'Jugnu', 'Heera'];
  // which names suit whom
  const namesFor = k => ({ teddy: ['Laddu', 'Moti', 'Jugnu'], beetal: ['Sheru', 'Raja', 'Lala'], kajli: ['Badal', 'Surma', 'Moti'], nachi: ['Kalu', 'Dhola', 'Jugnu'], makhi: ['Heera', 'Shakar', 'Raja'], panah: ['Sultan', 'Sardar', 'Kalu'] })[k];
  const SHARE = [['Three equal parts', 'The old custom'], ['More for the poor', 'Most of it goes out'], ['Keep him', 'A hissa in his place']];
  const SHARESAY = c => [`A part for the house and the crew, a part for the neighbours, a part for those who have none. About ${c.rep[0].toFixed(2)} stars, and a crew that has eaten well serves ${c.glad}% more for a week.`, `You keep a little, and most of it goes to homes where nobody could buy one. About ${c.rep[1].toFixed(2)} stars.`, `${c.far ? `There is room by the road for one, and that is ${c.far}. ${c.name} goes to live in the fields outside town.` : `${c.name} stays with you for good.`} You pay ${c.hissa} for a share in a cow when you open, and that meat goes round instead. About ${c.rep[2].toFixed(2)} stars.`];
  const CAMP = [['No, thanks', ''], ['Pay now', ''], ['On the khata', '']];
  const CAMPSAY = c => ['Forty trucks of men who have slept beside their animals. Their boy asks if you could fill his kettle.', `Two kettles, ${c.cups} cups: one before you open, one after the last customer. He pays at once, but he bargains: ${c.off}% under your price.`, `Two kettles, ${c.cups} cups, at your full price. They settle on the last night, out of what they have sold. Not every one of them will have sold.`];
  const RESULT = {
    thirds: n => [`${n}’s meat went out in three equal parts`, 'The house, the neighbours, and those who had none.'], poor: n => [`Most of ${n}’s meat went to homes that had none`, 'Nobody asked you to, and everybody knows.'],
    hissa: () => ['Your part of the cow went round the mohalla', 'Seven homes, one cow, and enough for everybody.'], keep: (n, cow, far, late) => [far ? `${n} lives in the fields now` : `${n} stays`, late ? 'The three days of Eid are over and nobody decided, so he is yours for good.' : cow ? 'Your part of a cow went round the mohalla in his place.' : cow === 0 ? 'There was not enough in the cashbox for a share in a cow this year.' : 'He was too young for this Eid, and now he is yours for good.'], wait: n => [`${n} is still by the road`, 'Nobody wanted to decide without you. There is time until Budh.'], none: () => ['Three houses sent you a plate', 'Nobody on this road goes without on Bari Eid.'],
  };

  // ---- what people say
  const SAY = {
    mandi: ['Mandi ja rahe hain. Pehle chai.', 'Do ghante ghoom ke ek pasand aaya, aur woh bik gaya.', 'Rate sun ke chai ki zaroorat par gayi.', 'Bas dekhne aaye hain. Lena agle saal.'], late: ['Raat ko mandi ki raunaq hi aur hai.', 'Bachay zid kar rahe thay, mandi le chalo.'], last: ['Aaj aakhri raat hai, aaj rate giren ge.', 'Kal Eid hai aur bakra abhi tak nahi mila!'],
    trader: ['Bahawalpur se janwar laya hoon, raat bhar nahi soya.', 'Dekhne walay sau, lene wala ek.', 'Chai karak rakhna, raat lambi hai.'],
    goat: ['Kitne ka liya?', 'Ustaad, kitne ka liya?', 'Mashallah! Kitne ka para?', 'Daant dekh ke liya tha na?', 'Is ka naam kya rakha hai?'], fair: ['Itne mein? Acha sauda kiya, ustaad.'], dear: ['Is ke itne diye? Loot liya aap ko.'], pet: ['Yeh abhi tak yahin hai? Wah!', 'Yeh to dhabay ka malik lagta hai.'],
    eid: ['Eid Mubarak, ustaad!', 'Khair Mubarak! Chai pilao.', 'Subah se qasai ka intezar kar rahe thay.', 'Ghar mein gosht hi gosht hai. Chai yahan ki chahiye.', 'Hamare fridge mein ab jagah nahi bachi.'], early: ['Kaleji ka nashta ho gaya. Ab chai.'], tikka: ['Gosht hamara, masala aap ka.', 'Aap ke koilay ki baat hi aur hai.', 'Tikka zara karak rakhna.'], visits: ['Aaj phuppo ke ghar, kal mamu ke ghar.', 'Teesri dawat hai aaj. Chai hazam karwa de gi.'],
    keeperM: ['Mandi lagi hai, dahi aur nimbu sab le ja rahe hain.', 'Sab bakra le rahe hain, aur aap chai patti. Shabaash!'], keeperE: ['Eid Mubarak! Qasai sab ke ghar pe hain, qeema bhool jao.', 'Dahi aur nimbu mehnga hai, sab tikka bana rahe hain.'],
  };
  // o: { chai, food, night, trucker, goat: { ratio }, pet, tikka, first }
  function talk(add, m, v, o) {
    if (m && m.id === 'mandi') { add('the mandi', 2, SAY.mandi); if (o.night) add('the mandi at night', 1.2, SAY.late); if (m.n === 3) add('the last night of the mandi', 1.6, SAY.last); if (v.trucker) add('a trader from the mandi', 2.6, SAY.trader.slice(0, o.chai ? 3 : 2)); }
    if (m && m.id === 'azha') { add('Bari Eid', 2.2, SAY.eid); if (m.n > 1) add('visits on Eid', 1.2, SAY.visits.slice(0, o.chai ? 2 : 1)); if (m.n === 1 && !o.night && o.chai) add('after the kaleji', 1.2, SAY.early); if (o.tikka) add('tikka banwai', 2.6, SAY.tikka); }
    if (o.goat) { add('your bakra', 3, SAY.goat); if (o.goat.ratio <= 1.05) add('a good price for the bakra', 1.2, SAY.fair); if (o.goat.ratio > 1.3) add('a dear bakra', 1.2, SAY.dear); } if (o.pet) add('the bakra who stayed', .7, SAY.pet);
  }

  // ---- pictures
  const INK = '#2a1430', sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, R = (c, x, y, w, h, k) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const oval = (c, x, y, rx, ry, k) => { c.fillStyle = k; for (let j = -ry; j <= ry; j++) { const q = Math.round(rx * Math.sqrt(1 - (j / (ry + .5)) ** 2)); c.fillRect(Math.round(x - q), Math.round(y + j), q * 2, 1); } }, limb = (c, x0, y0, x1, y1, w, k) => { const n = Math.max(1, Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) R(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, 1, k); };
  const kept = new Map(); function outlined(key, w, h, paint) { let c = kept.get(key); if (c) return c; if (kept.size > 200) kept.clear(); const a = sheet(w, h); paint(a.getContext('2d')); c = sheet(w, h); const x = c.getContext('2d'); for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) x.drawImage(a, i, j); x.globalCompositeOperation = 'source-in'; x.fillStyle = INK; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over'; x.drawImage(a, 0, 0); kept.set(key, c); return c; }
  // The large one, looking right. Feet stand on y 80, 92 wide. o: step 0 to 3 (0 stands), head: how far it hangs, mouth, blink, haar (a garland), swell
  const BW = 92, BH = 84;
  function large(id, o = {}) {
    const k = KINDS[id].coat, key = ['L', id, o.step | 0, o.head | 0, +!!o.mouth, +!!o.blink, +!!o.haar, o.flick | 0, o.lift | 0, +!!o.soft].join(); return outlined(key, BW, BH, c => {
      const z = k.s === 0 ? .8 : k.s === 2 ? 1.04 : 1, X = x => 44 + (x - 44) * z, Y = y => 80 + (y - 74) * z, q = r => Math.max(1, Math.round(r * z)), O = (x, y, rx, ry, col) => oval(c, X(x), Y(y), q(rx), q(ry), col), L = (x0, y0, x1, y1, w, col) => limb(c, X(x0), Y(y0), X(x1), Y(y1), q(w), col), F = (x, y, w, h, col) => R(c, X(x), Y(y), q(w), q(h), col);
      // legs: far pair darker. step moves them, soft lifts the sore one
      const s = [[0, 0, 0, 0], [4, -4, -4, 4], [0, 0, 0, 0], [-4, 4, 4, -4]][(o.step | 0) % 4], up = (o.step | 0) % 2 ? [0, 2, 2, 0] : [0, 0, 0, 0], sore = o.soft ? 6 : 0;
      const leg = (x, i, col, hoof) => { const u = up[i] + (i === 3 ? sore : 0); L(x, 46, x + s[i] * .4, 59, 6, col); L(x + 1 + s[i] * .4, 58, x + 1 + s[i], 71 - u, 4, col); F(x + s[i], 71 - u, 5, 3, hoof); };
      leg(21, 1, k.d, '#1c1226'); leg(53, 2, k.d, '#1c1226');
      // tail, body
      L(9, 30, 5, 24 + (o.flick | 0) * 2, 4, k.a); O(37, 40, 25, 13, k.a); O(18, 39, 12, 13, k.a); O(55, 38, 12, 14, k.a); O(36, 47, 20, 6, k.d); O(37, 36, 24, 10, k.a); O(34, 31, 22, 3, k.b);
      if (k.wool) { for (let i = 0; i < 26; i++) O(10 + (i * 17) % 52, 29 + (i * 11) % 21, 4, 3, i % 3 ? k.a : k.b); for (let i = 0; i < 16; i++) F(11 + (i * 13) % 50, 31 + (i * 7) % 19, 3, 1, k.d); }
      if (k.patch) { O(29, 38, 8, 7, k.patch); O(54, 44, 6, 6, k.patch); O(43, 34, 4, 3, k.patch); }
      if (k.spots) for (let i = 0; i < 46; i++) { const x = 8 + (i * 23) % 56, y = 28 + (i * 13) % 23; F(x, y, 1 + i % 3, 1 + i % 2, i % 4 ? k.spots : '#4a2a18'); }
      leg(15, 0, k.a, '#1c1226'); leg(58, 3, k.a, '#1c1226');
      if (k.hair) for (let i = 0; i < 15; i++) { const x = 8 + i * 4; L(x, 42, x - 1, 55 + (i * 5) % 7, 3, i % 3 ? k.a : k.b); }
      // neck, head
      const h = o.head | 0, hx = 72, hy = 14 + h; for (let i = 0; i < 9; i++) L(50 + i * 1.6, 40 - i, 63 + i * .9, hy + 1 + i * .3, 6, i < 2 ? k.d : k.a); if (k.hair) for (let i = 0; i < 6; i++) L(54 + i * 2, 38 - i * 2, 53 + i * 2, 50 - i, 3, i % 2 ? k.a : k.b); if (k.spots) for (let i = 0; i < 9; i++) F(56 + i * 1.4, 36 - i * 2.2 + h * i / 9 + i % 3, 2, 1, k.spots);
      if (k.horn) { const n = k.horn, far = '#a8906a', near = '#d8c49a'; if (n === 1) { L(68, hy - 6, 65, hy - 11, 3, near); } else if (n === 2) { L(70, hy - 6, 63, hy - 14, 3, far); L(67, hy - 5, 59, hy - 13, 4, near); F(60, hy - 13, 3, 1, far); F(63, hy - 9, 3, 1, far); L(59, hy - 13, 55, hy - 11, 3, near); } else { for (let i = 0; i < 18; i++) { const a = i / 18 * 11; O(66 - i * 1.1 + Math.sin(a) * 2.2, hy - 6 - i * .7 + Math.cos(a) * 1.6, 2, 2, i % 3 ? near : far); } } }
      O(hx, hy, 8, 7, k.a); O(hx + 7, hy + 4, 6, 4, k.a); O(hx + 11, hy + 5, 3, 3, k.b); O(hx, hy - 4, 5, 2, k.b); if (k.patch) { L(hx + 3, hy - 5, hx + 9, hy + 2, 3, k.patch); } if (k.spots) for (const [a, b] of [[-3, 0], [4, -2], [7, 5], [1, 4], [9, 3]]) F(hx + a, hy + b, 2, 1, k.spots);
      if (o.mouth) { O(hx + 8, hy + 11, 5, 2, k.d); F(hx + 6, hy + 8, 8, 2, '#c4506a'); } F(hx + 13, hy + 3, 1, 1, INK); if (!o.mouth) F(hx + 8, hy + 7, 5, 1, k.d);
      if (k.eye) O(hx + 3, hy - 1, 4, 4, '#241a2c'); if (o.blink) F(hx + 2, hy, 4, 1, k.eye ? '#5a4e5a' : INK); else { F(hx + 2, hy - 2, 4, 3, '#ffd98a'); F(hx + 3, hy - 1, 3, 1, INK); F(hx + 2, hy - 2, 1, 1, '#ffffff'); }
      // the ear in front of everything, and a beard
      const e = k.ear, w = o.flick ? 3 : 0; L(hx - 6, hy - 3, hx - 9 - w, hy - 1 + e, 7, INK); L(hx - 5, hy - 2, hx - 8 - w, hy - 2 + e, 5, k.b); L(hx - 4, hy, hx - 7 - w, hy - 3 + e, 2, k.d); if (k.tip) L(hx - 7 - w * .7, hy - 2 + e * .62, hx - 8 - w, hy - 2 + e, 5, k.tip); if (k.speckle) for (let i = 0; i < 6; i++) F(hx - 6 - i * .4 + (i % 2) * 2, hy + i * 2 - 1, 1, 1, k.speckle);
      if (!k.wool) L(hx + 6, hy + 8 + (o.mouth ? 4 : 0), hx + 5, hy + 15, 3, k.hair ? k.b : k.d);
      if (o.haar) { for (let i = 0; i < 11; i++) { const a = i / 10, x = 53 + a * 16, y = 24 + h * .4 + Math.sin(a * Math.PI) * 13 + a * -2; O(x, y, 2, 2, ['#ff8a1c', '#ffd21a', '#ff4f8b'][i % 3]); } F(60, 38 + h * .4, 5, 6, '#ffd21a'); F(61, 39 + h * .4, 3, 4, '#c4142d'); } else { L(60, 25 + h * .5, 70, 31 + h * .6, 3, '#c4142d'); }
    });
  }
  // The small one for the street, looking right: 27 wide, feet at the bottom
  const SW = 28, SH = 25;
  function small(id, step = 0, haar = 0, eat = 0) {
    const k = KINDS[id].coat; return outlined(['s', id, step, haar, eat].join(), SW, SH, c => {
      const u = k.s === 0 ? 2 : 0, F = (x, y, w, h, col) => R(c, x, 24 + y, w, h, col), a = step ? 1 : 0, top = -15 + u; for (const [x, on] of [[6, a], [9, 1 - a], [16, 1 - a], [19, a]]) { F(x + (step ? on ? 1 : -1 : 0), -8, 2, 7, x === 6 || x === 19 ? k.a : k.d); F(x + (step ? on ? 1 : -1 : 0), -1, 2, 1, '#1c1226'); }
      F(5, top, 16, 8 - u + 1, k.a); F(4, top + 1, 1, 5, k.a); F(6, top, 14, 1, k.b); F(7, -8, 13, 1, k.d); F(3, top - 1, 2, 3, k.a); if (k.hair) for (let i = 0; i < 6; i++) F(6 + i * 2.5, -8, 1, 3, k.a); if (k.wool) for (let i = 0; i < 8; i++) F(6 + i * 7 % 13, top + 1 + i * 3 % 6, 2, 1, i % 2 ? k.d : k.b); if (k.patch) { F(9, top + 1, 5, 4, k.patch); F(17, top + 4, 3, 3, k.patch); } if (k.spots) for (let i = 0; i < 12; i++) F(5 + i * 7 % 15, top + 1 + i * 5 % 7, 1, 1, k.spots);
      const hx = 20, hy = eat ? -9 : top - 6; F(18, Math.min(top, hy + 3), 4, Math.abs(top - hy) + 3, k.a); if (haar) { F(18, top + 1, 5, 1, '#ff8a1c'); F(19, top + 2, 4, 1, '#ffd21a'); F(20, top + 3, 2, 2, '#ff4f8b'); } else F(18, top - 1, 4, 1, '#c4142d');
      F(hx, hy, 5, 5, k.a); F(hx + 4, hy + 2, 3, 3, k.a); F(hx + 1, hy, 3, 1, k.b); if (k.eye) F(hx + 2, hy + 1, 3, 2, '#241a2c'); F(hx + 3, hy + 2, 1, 1, k.eye ? '#ffd98a' : INK); if (k.horn) { F(hx, hy - 2, 1, 2, '#d8c49a'); F(hx - 1, hy - 3 - (k.horn > 2), 1, 2, '#d8c49a'); if (k.horn > 1) F(hx - 2, hy - 3, 1, 1, '#d8c49a'); if (k.horn > 2) F(hx - 3, hy - 4, 1, 2, '#d8c49a'); }
      const e = Math.max(3, Math.round(k.ear / 3)); F(hx - 2, hy + 1, 4, e + 1, INK); F(hx - 1, hy + 1, 2, e, k.b); if (k.tip) F(hx - 1, hy + e - 1, 2, 2, k.tip); if (k.speckle) F(hx - 1, hy + 2, 1, 1, k.speckle); if (!k.wool) F(hx + 4, hy + 5, 1, 2, k.d);
    });
  }
  // ---- the picture in the dialog. c: a 2d context of PW by PH. o: { id, act: what is being looked at, age: seconds since then, flaw, now, dark, got, sold, trader }
  const PW = 168, PH = 104, F0 = 99;
  const post = (c, x, y, h) => { R(c, x, y, 3, h, '#c9a35a'); R(c, x, y, 1, h, '#ead08a'); for (let j = 8; j < h; j += 14) R(c, x, y + j, 3, 1, '#8a6a34'); };
  // where the one who stayed lives: the grass across the road, a line of trees, a peg and a rope
  function meadow(c, d, n) {
    if (d) for (let i = 0; i < 18; i++) R(c, (i * 37 + 9) % PW, 4 + (i * 13) % 36, 1, 1, '#ffffff'); else for (const [x, y, w] of [[20, 12, 26], [28, 8, 14], [112, 20, 30], [120, 16, 14]]) R(c, (x + n * 1.2) % (PW + 30) - 15, y, w, 5, '#ffffff');
    for (let x = 0; x < PW; x += 1) { const h = 9 + Math.round(5 * Math.sin(x * .11) + 4 * Math.sin(x * .037 + 1)); R(c, x, 58 - h, 1, h + 2, d ? '#1f3a3c' : '#5f9a58'); if (x % 5 === 0) R(c, x, 58 - h + 2, 2, 2, d ? '#2a4c4a' : '#7fb868'); } R(c, 0, 58, PW, 10, d ? '#5c5a34' : '#e0c050'); for (let x = 0; x < PW; x += 3) R(c, x, 57 + x % 2, 1, 4, d ? '#767040' : '#f2dc78');
    R(c, 0, 66, PW, PH - 66, d ? '#2a4a38' : '#7ab04a'); for (let i = 0; i < 90; i++) R(c, (i * 47) % PW, 68 + (i * 29) % 34, 1 + i % 3, 1 + (i % 4 === 0), i % 2 ? (d ? '#35604a' : '#98cc62') : (d ? '#1e3a30' : '#5c9238')); for (let i = 0; i < 9; i++) { const x = (i * 53 + 11) % PW, y = 72 + (i * 17) % 28; R(c, x, y, 2, 2, ['#fff3e0', '#ffd21a', '#ff8fb4'][i % 3]); }
    post(c, 150, 62, 34); for (let i = 0; i < 48; i++) R(c, 102 + i, 62 + Math.round(16 * Math.sin(i / 48 * Math.PI) * .8 + i * .1), 1, 1, '#c4142d');
  }
  function pen(c, o) {
    const n = o.now, d = o.dark, sky = d ? ['#191640', '#2c2458', '#4a3268'] : ['#7fbdea', '#a5d3ef', '#d9ecef']; for (let i = 0; i < 3; i++) R(c, 0, i * 21, PW, 21, sky[i]); R(c, 0, 60, PW, PH - 60, d ? '#8a6a4a' : '#d0a468'); R(c, 0, 60, PW, 2, d ? '#6b4f3c' : '#b98a4e'); for (let i = 0; i < 40; i++) R(c, (i * 47) % PW, 64 + (i * 29) % 38, 3 + i % 3, 1, i % 2 ? (d ? '#a5835a' : '#e6c078') : (d ? '#6f5440' : '#b58a50'));
    if (o.home) meadow(c, d, n); else {
    // tents behind, the other animals and the men with them
    if (d) for (let i = 0; i < 14; i++) R(c, (i * 37 + 9) % PW, 17 + (i * 13) % 22, 1, 1, '#ffffff'); for (const [x, w] of [[-8, 58], [104, 70]]) { for (let i = 0; i < w; i++) { const y = 40 - Math.round(8 * Math.sin(i / w * Math.PI)); R(c, x + i, y, 1, 61 - y, (i >> 3) % 2 ? (d ? '#7a2436' : '#c4142d') : (d ? '#a58a70' : '#fff3e0')); } }
    Object.keys(KINDS).filter(k => k !== o.id).slice(0, 4).forEach((k, i) => { const x = [4, 38, 100, 132][i], eat = Math.sin(n * .8 + i * 2) > .4; c.globalAlpha = d ? .75 : .9; c.drawImage(small(k, 0, 0, +eat), x, 46 + i % 2 * 3); c.globalAlpha = 1; });
    // shamiana and lights over it all
    for (let x = 0; x < PW; x += 12) { const k = (x / 12) % 2 ? '#ffd21a' : '#c4142d'; R(c, x, 0, 12, 9, k); R(c, x + 1, 9, 10, 2, k); R(c, x + 3, 11, 6, 2, k); R(c, x + 5, 3, 2, 3, (x / 12) % 2 ? '#c4142d' : '#ffd21a'); } post(c, 3, 8, 56); post(c, PW - 6, 8, 56);
    for (let i = 0; i < 9; i++) { const x = 12 + i * 18, y = 19 + Math.round(5 * Math.sin(i / 8 * Math.PI)); if (i < 8) for (let j = 0; j < 18; j++) R(c, x + j, 19 + 5 * Math.sin((i + j / 18) / 8 * Math.PI) - 1, 1, 1, '#4a4560'); if (d) { c.fillStyle = 'rgba(255,232,150,.16)'; for (const q of [7, 5]) for (let j = -q; j <= q; j++) { const m = Math.round(Math.sqrt(q * q - j * j)); c.fillRect(x - m, y + 1 + j, m * 2 + 1, 1); } } R(c, x - 1, y, 3, 3, d ? '#fff6c8' : ['#ff8fb4', '#ffd21a', '#8fc84a'][i % 3]); }
    }
    // hay
    for (let i = 0; i < 34; i++) R(c, 128 + (i * 11) % 34 - (i % 5), 98 - (i * 7) % (5 + 9 * (1 - Math.abs(((i * 11) % 34) - 17) / 17)), 5, 1, ['#e8c45a', '#c99a34', '#f6dd8a'][i % 3]); if (o.sold) return;
    const act = o.act, t = act ? o.age : 9, dance = o.id === 'nachi', going = act === 'walk' && t < 4.2; let x = 30, step = 0, y = 0, soft = 0;
    if (going) { const q = t / 4.2, w = Math.sin(q * Math.PI * 2) * 34; x = 30 + w; step = Math.floor(t * 6) % 4; if (o.flaw === 'walk') { soft = step === 1 || step === 2; y = soft ? 2 : 0; } else if (dance) y = -Math.abs(Math.sin(t * 9)) * 5; }
    const back = going && Math.cos(t / 4.2 * Math.PI * 2) < 0, mouth = act === 'teeth' && t < 5 || !act && Math.sin(n * 1.1) > .86, hop = o.hop > 0 ? -Math.sin(Math.min(1, o.hop) * Math.PI) * 7 : 0, img = large(o.id, { step, soft, mouth, haar: o.got, blink: Math.sin(n * .9) > .97, flick: Math.sin(n * 1.7) > .8 ? 1 : 0, head: !act && !o.got && Math.sin(n * .35) > .6 ? 3 : 0 });
    c.fillStyle = 'rgba(42,20,48,.3)'; c.fillRect(Math.round(x) + 12, F0 - 1, 58, 3); const X = Math.round(x), Y = Math.round(F0 - 80 + y + hop); if (back) { c.save(); c.translate(X + BW, 0); c.scale(-1, 1); c.drawImage(img, 0, Y); c.restore(); } else c.drawImage(img, X, Y);
    if (act === 'weight' && t < 5) { const q = Math.min(1, t * 3), hy = 40 - 30 * (1 - q) + (Math.sin(t * 5) > 0 ? 1 : 0) + (KINDS[o.id].coat.s ? 0 : 9), hx = 68; R(c, hx - 1, 0, 9, hy + 2, INK); R(c, hx, 0, 7, hy, '#fffaf0'); R(c, hx - 2, hy, 11, 7, INK); R(c, hx - 1, hy, 9, 6, '#b87848'); for (let i = 0; i < 4; i++) R(c, hx - 1 + i * 2.4, hy + 5, 1, 2, INK); if (o.flaw === 'weight') { for (let i = 0; i < 5; i++) { const a = (t * 1.6 + i * .37) % 1; R(c, 48 + i * 9, 64 - Math.sin(a * Math.PI) * 9, 2, 3, '#5fc0f0'); R(c, 48 + i * 9, 64 - Math.sin(a * Math.PI) * 9, 1, 1, '#ffffff'); } R(c, 8, 88, 13, 11, '#2456c7'); R(c, 8, 88, 13, 2, '#8fd0ff'); R(c, 8, 88, 2, 11, '#6a94f0'); R(c, 7, 87, 15, 1, INK); } }
    if (act === 'teeth' && t < 5) { const q = Math.min(1, t * 4), w = Math.round(46 * q), h = Math.round(30 * q), bx = 118, by = 18; R(c, bx - 2, by - 2, w + 4, h + 4, INK); R(c, bx, by, w, h, '#ffd21a'); if (q === 1) { R(c, bx + 2, by + 2, 42, 26, '#7a1f36'); R(c, bx + 2, by + 18, 42, 10, '#e88a98'); R(c, bx + 2, by + 18, 42, 2, '#f7b4bd'); const old = o.flaw !== 'teeth'; for (let i = 0; i < 8; i++) { const mid = old && (i === 3 || i === 4), X1 = bx + 5 + i * 4.6; R(c, X1, by + (mid ? 9 : 14), mid ? 5 : 3, mid ? 10 : 5, '#fff8ec'); R(c, X1, by + (mid ? 9 : 14), 1, mid ? 10 : 5, '#e0d2b8'); if (mid) R(c, X1 + 4, by + 9, 1, 10, INK); } } }
    if (o.got) for (let i = 0; i < 16; i++) { const a = (n * .35 + i * .13) % 1; R(c, (i * 31 + Math.sin(n + i) * 5) % PW, 12 + a * 86, 2, 1, ['#ff4f8b', '#ffd21a', '#ff8a1c'][i % 3]); }
  }
  const badge = (c, id, faded) => { c.clearRect(0, 0, SW, SH); c.globalAlpha = faded ? .28 : 1; c.drawImage(small(id), 0, 0); c.globalAlpha = 1; };

  // ---- the street. T is what art.js lends out: { g, now, moving, person }. The mandi stands across the road: posts with bulbs, animals in a row, traders, and families walking past with what they bought.
  const TRADERS = Object.values(KINDS).map(k => ({ f: false, hat: 0, shal: '#fffaf0', ...k.look })), WALKERS = [{ skin: '#c98a5b', top: '#7fa6c9', shal: '#fffaf0', hat: 0, mush: true }, { skin: '#b87848', top: '#fffaf0', shal: '#fffaf0', hat: 3 }];
  const KID = { skin: '#d9a070', top: '#ff8fb4', f: true, dup: '#ffd21a', shal: '#fffaf0', hat: 0 };
  function mandi(T, { x0, x1, y, here, W, dark }) {
    const { g, now, moving, person } = T, n = moving ? now : 1, gap = 37, many = Math.min(here.length, Math.max(1, Math.floor((x1 - x0 + 8) / gap)));
    for (let x = x0 - 6; x < x1 + 8; x += 54) { R(g, x - 1, y - 41, 4, 42, INK); post(g, x, y - 40, 40); } for (let i = 0; i * 9 < x1 - x0 + 6; i++) { const x = x0 - 5 + i * 9, b = y - 39 + Math.round(4 * Math.sin((i * 9 % 54) / 54 * Math.PI)); R(g, x, b, 9, 1, '#3a3450'); R(g, x + 3, b + 1, 2, 3, dark > .15 ? '#fff6c8' : ['#ff8fb4', '#ffd21a', '#8fc84a', '#ffffff'][i % 4]); }
    for (let i = 0; i < many; i++) { const x = x0 + i * gap, id = here[(i * 5 + 2) % here.length] || here[i]; for (let j = 0; j < 9; j++) R(g, x + 22 + (j * 5) % 11, y - (j * 3) % 4, 4, 1, ['#e8c45a', '#c99a34', '#f6dd8a'][j % 3]); if (i % 2 === 0) person(g, x + 3, y - 4, TRADERS[Object.keys(KINDS).indexOf(id)], { dir: 1 }); g.drawImage(small(id, 0, 0, +(Math.sin(n * .7 + i * 1.9) > -.1)), x + 4, y - 23); }
    if (!moving) return; const span = W + 340, q = (now * 9) % span, X = Math.round(W + 60 - q), k = here[Math.floor(now * 9 / span) % here.length]; lead(T, X, y + 3, k, -1, WALKERS[0], now); if (X > -40) { g.save(); g.translate(X + 38, y + 3); g.scale(.75, .75); person(g, 0, 0, KID, { dir: -1, walk: now * 1.2, raise: Math.sin(now * 2) > .3 }); g.restore(); }
  }
  // somebody with an animal on a rope
  function lead(T, x, y, id, d, k, now) { const { g, person } = T, s = small(id, Math.floor(now * 4) & 1), a = d < 0 ? x + 6 : x - SW - 6; for (let i = 0; i < 9; i++) R(g, d < 0 ? x + 3 + i * .8 : x - 3 - i * .8, y - 10 - i * .3, 1, 1, '#c4142d'); g.save(); if (d < 0) { g.translate(a + SW, 0); g.scale(-1, 1); g.drawImage(s, 0, y - 24); } else g.drawImage(s, a, y - 24); g.restore(); person(g, x, y, k, { dir: d, walk: now }); }
  // yours, on a peg. calm: he lies about and eats, hop: 0 to 1 after a tap
  function mine(T, id, x, y, { haar, hop = 0 }) { const { g, now, moving } = T, eat = moving ? Math.sin(now * .9) > .1 : 1, up = hop > 0 ? Math.round(Math.sin(hop * Math.PI) * 6) : 0; g.fillStyle = 'rgba(42,20,48,.28)'; g.fillRect(x + 4, y - 1, 20, 2); R(g, x - 5, y - 7, 2, 8, '#6b4a2c'); R(g, x - 5, y - 7, 1, 8, '#b07a4a'); for (let i = 0; i < 12; i++) R(g, x - 3 + i * 1.9, y - 5 + Math.sin(i / 11 * Math.PI) * 3 - i * .55, 1, 1, '#d8c49a'); g.drawImage(small(id, 0, +!!haar, +(eat && !up)), x, y - 24 - up); if (eat && !up) for (let i = 0; i < 6; i++) R(g, x + 21 + i * 2 % 9, y - i % 3, 3, 1, ['#5a9a38', '#8fd060', '#e8c45a'][i % 3]); }
  // the angeethi: a long tray of koila with seekhs over it
  function grill(T, x, y) { const { g, now, moving } = T, n = moving ? now : 0; R(g, x - 1, y - 12, 28, 6, INK); R(g, x, y - 11, 26, 4, '#5a4e5a'); R(g, x, y - 11, 26, 1, '#8d8494'); for (const X of [2, 22]) { R(g, x + X - 1, y - 7, 4, 8, INK); R(g, x + X, y - 7, 2, 7, '#5a4e5a'); } for (let i = 0; i < 12; i++) R(g, x + 1 + i * 2, y - 12, 2, 2, Math.sin(n * 5 + i * 1.7) > 0 ? '#ff7a2a' : '#c4341a'); for (let i = 0; i < 5; i++) { R(g, x + 2 + i * 5, y - 17, 1, 7, '#d5dee3'); for (let j = 0; j < 2; j++) { R(g, x + 1 + i * 5, y - 16 + j * 3, 3, 2, (i + j) % 2 ? '#8a3a1c' : '#c4602a'); } } for (let i = 0; i < 5; i++) { const a = (n * .4 + i * .2) % 1; g.fillStyle = `rgba(235,228,232,${.4 * (1 - a)})`; const r = 2 + a * 4; g.fillRect(Math.round(x + 5 + i * 4 + Math.sin(n + i) * 3), Math.round(y - 20 - a * 26), Math.round(r), Math.round(r)); } }

  function icons(I, { icon }) {
    I.bakra = icon(24, 24, c => { R(c, 0, 0, 24, 24, '#1c1226'); R(c, 1, 1, 22, 22, '#ffd21a'); R(c, 1, 17, 22, 6, '#c9a35a'); c.imageSmoothingEnabled = false; c.save(); c.beginPath(); c.rect(1, 1, 22, 22); c.clip(); c.drawImage(small('beetal', 0, 1), -3, -1); c.restore(); });
    I.azha = icon(24, 24, c => { R(c, 0, 0, 24, 24, '#1c1226'); R(c, 1, 1, 22, 22, '#14614a'); oval(c, 15, 7, 5, 5, '#ffe89a'); oval(c, 17, 6, 4, 4, '#14614a'); R(c, 1, 19, 22, 4, '#c9a35a'); c.save(); c.beginPath(); c.rect(1, 1, 22, 22); c.clip(); c.drawImage(small('makhi', 0, 1), -4, 0); c.restore(); });
    I.tikka = icon(20, 20, c => { for (let i = 0; i < 18; i++) R(c, 1 + i, 18 - i, 1, 1, '#d5dee3'); for (const [x, y, k] of [[4, 11, '#c4602a'], [8, 7, '#a8441c'], [12, 3, '#c4602a']]) { R(c, x - 1, y - 1, 6, 6, INK); R(c, x, y, 4, 4, k); R(c, x, y, 3, 1, '#f09a5a'); R(c, x + 2, y + 2, 1, 1, '#3a1810'); } R(c, 13, 13, 6, 5, '#8fbf3a'); R(c, 14, 14, 4, 3, '#e6f2a0'); R(c, 1, 2, 3, 2, '#c4508a'); R(c, 2, 5, 3, 1, '#e88ab4'); });
    I.camp = icon(24, 24, c => { R(c, 6, 9, 13, 11, INK); R(c, 7, 10, 11, 9, '#8d9da7'); R(c, 7, 10, 3, 9, '#d5dee3'); R(c, 9, 6, 7, 4, INK); R(c, 10, 7, 5, 2, '#b9c6ce'); R(c, 12, 4, 2, 2, INK); R(c, 1, 9, 6, 3, INK); R(c, 2, 10, 5, 1, '#d5dee3'); R(c, 19, 10, 3, 7, INK); R(c, 20, 11, 1, 5, '#d5dee3'); R(c, 8, 20, 9, 2, '#ff8a1c'); R(c, 2, 5, 1, 2, '#ffffff'); R(c, 3, 2, 1, 2, '#ffffff'); });
  }
  // for the close-up: the haar on a hook, and the bakra who stayed, looking over the edge of a wooden pen
  const near = { haar: F => { F(8, 0, 1, 3, '#8d9da7'); for (let i = 0; i < 15; i++) { const a = i / 14 * Math.PI, x = 7 - Math.cos(a) * 6.5, y = 2 + Math.sin(a) * 14; F(Math.round(x), Math.round(y), 4, 3, ['#ff8a1c', '#ffd21a', '#ff4f8b'][i % 3]); F(Math.round(x), Math.round(y), 2, 1, '#fff3b0'); } F(5, 16, 7, 7, '#c4142d'); F(6, 17, 5, 5, '#ffd21a'); F(7, 18, 3, 3, '#c4142d'); F(6, 23, 1, 3, '#ffd21a'); F(8, 23, 1, 4, '#ffd21a'); F(10, 23, 1, 3, '#ffd21a'); },
    bakra: F => { const d = small(stays, 0, 1).getContext('2d').getImageData(0, 0, SW, SH).data; for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) { const i = (y * SW + x) * 4; if (d[i + 3] > 128) F(x, y, 1, 1, `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`); } } };
  let stays = 'beetal'; const keep = id => { stays = id; }, who = () => stays;
  return { pen, badge, keep, who, mandi, lead, mine, grill, icons, near, PW, PH, name, short, plan, card, eve, yearly, LOOKS, KINDS, OK, BAD, CAUGHT, REPLY, NAMES, namesFor, SHARE, SHARESAY, CAMP, CAMPSAY, RESULT, SAY, talk, large, small, BW, BH, SW, SH };
})();
if (typeof module !== 'undefined') module.exports = Bakra;
