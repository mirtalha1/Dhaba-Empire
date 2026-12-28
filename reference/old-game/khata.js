// Chai Dhaba: the people in the khata. Who they are, what they say, and their stories in four parts. The rules are in sim.js (REG, BEATS).
// Everyone here is invented. The drawing tools come from art.js: paint() draws the picture at the top of somebody's page.
const Khata = (() => {
  // look: as in art.js. later: how they look once their story has been heard, after a yes and after a no.
  const WHO = {
    master: {
      job: 'Retired schoolteacher', when: 'Comes early, with the newspaper', call: 'beta', look: { skin: '#c98a5b', top: '#e9e2cf', vest: '#4a3550', hat: 3, grey: true, mush: true, specs: 1 },
      story: [
        { text: 'Thirty-four years at the government school, and half of Lalamusa learned its letters from him. He folds his newspaper, sits down and looks at your kettle the way he used to look at homework.', quote: 'Patti tez, doodh kam. Cheeni bas naam ki, doctor naraz hota hai.' },
        { text: 'A letter has come, and he reads it to you twice. A boy he once sent out of class for sleeping is a doctor in Multan now.', quote: 'Likhta hai, ‘Sir, meri handwriting ab bhi kharab hai.’ Doctor jo ban gaya!' },
        { text: 'The children who work in the shops around here do not go to school. He would like to teach them at your dhaba, one hour in the afternoon. He needs slates and chalk.', a: 'Buy the slates', b: 'Not at the dhaba', yes: 'By evening eleven children are shouting the alphabet at the road. Alif, bay, pay! A truck slows down to listen.', no: 'He nods, and takes them under the shisham tree by the station. The shade is better there anyway, he says.' },
        { yes: 'Nine of his eleven children were let into the school this week. He cannot find his handkerchief. From now on he reads you the market page before anything else.', no: 'Four of his children were let into the school this week. When he has finished with the newspaper, he reads you a bit of the market page.', quote: 'Parhne wale bachay kabhi zaya nahi jate, beta.' },
      ],
      brings: ['The market page. Every price in the market shows whether it goes up or down the next day.', 'A bit of the market page. Dry goods show whether they get cheaper or dearer the next day.'],
      top: ['Sau mein se sau number!', 'Shabaash! Aaj koi ghalti nahi.', 'Chai bhi theek, imla bhi theek.', 'Is chai pe to main inaam deta.'], good: ['Pass ho gaye, beta. Par first nahi aaye.', 'Achi hai. Mehnat jaari rakho.'], out: ['Chai khatam? Yeh to chhutti ho gayi.'],
    },
    amma: {
      job: 'Keeps two buffaloes by the railway line', when: 'Comes in the morning, after the milk round', call: 'puttar', look: { skin: '#a96c42', top: '#7a8f6b', dup: '#f3ead6', f: true, grey: true },
      story: [
        { text: 'Amma Sakina has walked to eleven houses with her milk before you have lit your stove. She sits down with a sigh that goes on for a while.', quote: 'Doodh dil khol ke, puttar. Patti thori, cheeni theek theek. Aur adrak, meri haddiyon ke liye.' },
        { text: 'She has two buffaloes, Heera and Moti. Moti gives more milk and has the worse temper. Both are better company, she says, than her son in Karachi.', quote: 'Moti roz awaaz deti hai. Beta mahine mein ek dafa.' },
        { text: 'Today she comes without her milk cans. Moti has not eaten for two days, and the vet in Kharian wants to be paid before he gets on his motorcycle.', a: 'Pay the vet', b: 'Tell her you are sorry', yes: 'The vet stays all night and goes home with a cold of his own. In the morning Moti eats, and kicks over a bucket.', no: 'She sits up with Moti for four nights, with gur and ajwain. Moti gets up again, thinner and just as angry.' },
        { yes: 'Moti has a calf! It has long eyelashes and no manners, and Amma Sakina has named it Chai. She will not hear of you paying the full price for milk again.', no: 'Moti has a calf at last, small and loud. Amma Sakina has named it Chai. She lets you have some of your milk for less.', quote: 'Chai, idhar aa! Dekho, naam pe aati hai.' },
      ],
      brings: ['Milk from Heera and Moti. It costs you 10% less.', 'Some milk from Heera and Moti. It costs you 5% less.'],
      top: ['Jeete raho, puttar!', 'Bilkul meri amma jaisi chai.', 'Haddiyon mein garmi aa gayi.', 'Allah khush rakhe, puttar.'], good: ['Achi hai, puttar. Bas thori si kasar hai.', 'Theek hai, pi leti hoon.'], out: ['Chai nahi? Doodh main la deti, puttar!'],
    },
    painter: {
      job: 'Truck painter', when: 'Comes at midday, when the paint has to dry', call: 'ustaad', look: { skin: '#a96c42', top: '#5f86a8', dup: '#d9a020', hat: 2, grey: true, beard: true, spots: 1 },
      story: [
        { text: 'There is paint on Ustaad Yaqub’s sleeves, his shoes and one ear. He has put peacocks and poetry on trucks for forty years. He looks at your sign for a long time and says nothing, which worries you.', quote: 'Doodh zyada, patti aur cheeni beech ki. Upar malai, to rang khil jata hai.' },
        { text: 'He tells you which trucks are his. The tiger on the way to Quetta, the eyes on the green tanker. One driver sat down and cried when he saw the back of his own truck.', quote: 'Truck chala jata hai. Rang Khyber se Karachi tak jata hai.' },
        { text: 'The peacock he painted today has three legs. He laughs about it, and then he does not. He cannot see the thin brush any more, and glasses cost money.', a: 'Buy him glasses', b: 'Say it looks fine', yes: 'He puts them on, looks at you, looks at your kettle, and asks when you last washed it.', no: 'He knows it does not. His daughter Zoya takes the thin brush out of his hand and finishes the peacock herself. Two legs.' },
        { yes: 'He and Zoya have painted a chainak for you, with roses, a peacock and far too much gold. Anything for your dhaba comes at the painters’ price now.', no: 'Zoya has painted a chainak for you, the first thing she has signed with her own name. She can get you a little off when you decorate.', quote: 'Dekho, mor ki do hi taangein hain!' },
      ],
      brings: ['A painted chainak for your dhaba, and every decoration for 20% less.', 'A painted chainak for your dhaba, and every decoration for 10% less.'],
      top: ['Wah! Is chai mein bhi rang hai.', 'Aisi chai pe to sher likhna chahiye.', 'Malai dekho, jaise pehli baraf!', 'Haath ka kaam hai, pata chalta hai.'], good: ['Rang acha hai, bas ek coat aur.', 'Theek hai ustaad, thori si touching chahiye.'], out: ['Khaali kettle bhi bas dabba hi hai, ustaad.'],
    },
    shabana: {
      job: 'Lady health worker', when: 'Comes after noon, between two streets', call: 'bhai', look: { skin: '#dda873', top: '#2f86b8', dup: '#fffaf0', f: true, bag: 1 },
      story: [
        { text: 'Baji Shabana carries polio drops in a blue box and knows every door in Lalamusa. She has been walking since seven and has three more streets to go.', quote: 'Halki si, bhai. Doodh zyada, patti aur cheeni kam. Elaichi zaroor.' },
        { text: 'One door by the railway line has been shut to her for two years. Today the grandmother let her in for a glass of water. Only water, but a door is a door.', quote: 'Kal phir jaun gi. Parson bhi.' },
        { text: 'She wants to put her table here for one morning. Everybody stops for chai, so nobody can say they were not at home. Her team would need chai too, plenty of it.', a: 'Chai for the team', b: 'Not at the dhaba', yes: 'Eighty-one children by noon, and eighty of them cried. The last one asked for a second turn.', no: 'She sets up outside the post office. Fifty-two children, and one policeman who wanted to know if it hurts.' },
        { yes: 'Every child in her part of town has had the drops. Mothers who never stopped at a dhaba stop at yours now, because Baji Shabana does.', no: 'Nearly every child in her part of town has had the drops. She tells people where she drinks her chai, and they believe her about most things.', quote: 'Woh darwaza bhi khul gaya, bhai. Chai bhi pilayi unhon ne!' },
      ],
      brings: ['The good word of every mother in town. Your reputation climbs a little higher, for good.', 'A good word here and there. Your reputation climbs a tiny bit higher, for good.'],
      top: ['Bas, ab teen gali aur chal sakti hoon!', 'Elaichi ki khushbu se thakan utar gayi.', 'Yeh hui na baat, bhai.', 'Yehi chai har ghar mein milni chahiye.'], good: ['Achi hai, bhai. Thori si aur theek ho sakti hai.', 'Chalo, itni bhi buri nahi.'], out: ['Chai nahi? Phir pani hi pila do, bhai.'],
    },
    gul: {
      job: 'Drives Peshawar to Lahore and back', when: 'Comes late in the day, off the road', call: 'yara', look: { skin: '#dda873', top: '#6b5a45', hat: 1, beard: true, shawl: '#54607a' },
      story: [
        { text: 'Gul Khan takes onions down to Lahore and cloth back up to Peshawar, and Lalamusa is where his back starts to hurt. He always parks with the nose of the truck towards the mountains, because home is there.', quote: 'Karak, yara! Patti poori, doodh kam. Cheeni nahi, gur daalo. Aur dalcheeni.' },
        { text: 'He shows you a drawing that lives inside his licence. A truck, a mountain and a very big man. His daughter Palwasha drew it when she was six. She is nineteen now, and he has been home for five of her Eids.', quote: 'Dekho, mujhe truck se bara banaya hai.' },
        { text: 'Palwasha is getting married. He has saved Rs 40,000 for it in a cloth bag, and does not trust the road with it. He puts the bag on your counter.', quote: 'Yeh amanat hai, yara. Shaadi tak.', a: 'Keep it, untouched', b: 'Keep it, and borrow Rs 8,000', yes: 'You put the bag under the sacks and sleep badly. Every rupee stays where it is.', no: 'Rs 8,000 of it goes into your cashbox. You will put it back before he comes, you tell yourself.' },
        { yes: 'The wedding is over. He danced until his knees gave up, and he has brought you a sack from the Peshawar bazaar. It will not be the last one.', no: 'He counts the bag on your counter, once. You pay back {paid}. He says it is no matter. He still comes for his chai, but the sack from Peshawar on his truck is for somebody else.', quote: 'Palwasha ne poocha, ‘Baba, yeh chai wala kaun hai?’', quoteNo: 'Koi baat nahi, yara. Chai pilao.' },
      ],
      brings: ['A sack from Peshawar. Elaichi, dalcheeni, zafran, badam and mirch cost you 20% less.', 'His company. The bag he left with you was not full when he came for it.'],
      top: ['Zabardast, yara! Ab Peshawar door nahi.', 'Yeh chai nahi, engine oil hai!', 'Gur wali! Dil khush kar diya.', 'Is chai pe do sau kilometre aur.'], good: ['Achi hai, yara. Thori aur karak.', 'Chalegi. Magar truck bhi chalta hai.'], out: ['Chai khatam? Yara, main Lahore se bhooka aa raha hoon!'],
    },
    bilal: {
      job: 'Works at the brick kiln, studies at night', when: 'Comes in the evening, with a book', call: 'bhai jan', look: { skin: '#8d5633', top: '#3f8a7a', hat: 0 }, later: [{ skin: '#8d5633', top: '#2b4a7d', hat: 0, badge: 1 }, { skin: '#8d5633', top: '#c4142d', hat: 0, badge: 1 }],
      story: [
        { text: 'All day Bilal carries bricks. In the evening he sits here with a book called Railway Clerk Guide, and his lips move when he reads.', quote: 'Raat lambi hai. Patti tez, cheeni bohat zyada. Adrak aur elaichi dono.' },
        { text: 'He asks you questions from the book now. Which line leaves Lalamusa for Sargodha? How many minutes may a train be late before somebody has to write it down? You get most of them wrong. He does not.', quote: 'Ghalat, bhai jan. Phir se sochein!' },
        { text: 'The form for the exam has to go in tomorrow, with the fee. His father says the roof comes first. His father is not wrong.', a: 'Pay the fee', b: 'The roof comes first', yes: 'He writes his name on the form in very careful letters, and forgets to drink his chai.', no: 'He folds the form and puts it in the book, to mark the page. The roof holds through the next rain.' },
        { yes: 'Passed! Eleventh out of four thousand. He has a uniform, a stamp and a window at Lalamusa Junction, and he has told a whole platform where the good chai is.', no: 'He has a porter’s job at Lalamusa Junction now, and a red shirt. He will sit the exam next year. When passengers ask him about chai, he points at you.', quote: 'Agla station: Chai!' },
      ],
      brings: ['Passengers from the evening train. 6% more people in the evening, and they take their chai with them, so nobody waits longer.', 'Some passengers from the evening train. 3% more people in the evening, and they take their chai with them, so nobody waits longer.'],
      top: ['Ab poori raat parh sakta hoon!', 'Yeh sawal to sahi ho gaya, bhai jan!', 'Neend gayi. Chapter saat shuru.', 'Itni achi chai pe bhi MCQ aana chahiye.'], good: ['Pass, bhai jan. Distinction nahi.', 'Achi hai, magar neend abhi baqi hai.'], out: ['Chai ke baghair chapter saat? Mushkil hai.'],
    },
  };
  // what they say about a cup that is not theirs yet, and the same in plain words for their page
  const GOOD = { elaichi: ['elaichi', 'Elaichi'], adrak: ['adrak', 'Adrak'], pudina: ['pudina', 'Pudina'], dalcheeni: ['dalcheeni', 'Dalcheeni'], malai: ['malai', 'Malai'], zafran: ['zafran', 'Zafran'] }, HE = ['pudina', 'zafran', 'adrak'];
  const PART = [[['Doodh thora aur, {c}.', 'Doodh kahan gaya, {c}?'], ['Doodh zyada hai, {c}.', 'Yeh chai hai ya doodh, {c}?']], [['Patti thori aur, {c}.', 'Patti kam hai, {c}. Rang dekho.'], ['Patti bohat tez hai, {c}.', 'Patti kam karo, {c}.']], [['Cheeni thori aur, {c}.', 'Cheeni daali thi, {c}?'], ['Cheeni zyada hai, {c}.', 'Itni meethi, {c}?']]], PARTS = ['milk', 'patti', 'sweetness'];
  const fill = (id, t) => t.replace(/\{c\}/g, WHO[id].call);
  // off is [what, which, side] from Sim.hint. none are the spices their cup should have had, but the pantry had run out of.
  function about(id, off, none) {
    if (none) { const g = GOOD[none.split(',')[0]]; if (g) return [[`${g[1]} khatam ho ${HE.includes(g[0]) ? 'gaya' : 'gayi'} kya, {c}?`], `Their cup had no ${g[0]}, because it ran out`]; }
    if (!off) return [WHO[id].top, 'Just right']; const [k, x, side] = off;
    if (k === 'part') return [PART[x][side > 0 ? 1 : 0], `${side > 0 ? 'Too much' : 'Not enough'} ${PARTS[x]}`];
    if (k === 'sweet') return [x === 'gur' ? ['Cheeni nahi, {c}. Gur daalo!'] : ['Gur nahi, {c}. Cheeni hi theek hai.'], x === 'gur' ? 'It should be gur, not sugar' : 'It should be sugar, not gur'];
    return side < 0 ? [[`${GOOD[x][1]} ${HE.includes(x) ? 'hota' : 'hoti'} to baat ban jati, {c}.`, `Is mein ${GOOD[x][0]} daalo na, {c}.`], `There was no ${GOOD[x][0]} in it`] : [[`${GOOD[x][1]} kis ne kaha tha, {c}?`, `Bina ${GOOD[x][0]} ke, {c}.`], `Better without ${GOOD[x][0]}`];
  }
  const pick = a => a[Math.random() * a.length | 0];
  // one line for the street, going by the cup they were given
  function line(v) { const w = WHO[v.reg]; if (!v.got) return pick(w.out); if (v.fit >= .97) return pick(w.top); const [say] = about(v.reg, v.off, v.none); return fill(v.reg, v.fit >= .8 && Math.random() < .4 ? pick(w.good) : pick(say)); }
  // how they look now: some of them change with their story
  const seen = {}; function look(id, k) { const w = WHO[id], late = k && (k.beat > 3 ? 2 : k.beat > 2 ? 1 : 0); if (id === 'painter' && late && k.kind) return seen.painter = seen.painter || { ...w.look, specs: 1 }; return late > 1 && w.later ? w.later[k.kind ? 0 : 1] : w.look; }

  // ---- the picture at the top of a page: the person, and the place they come from
  const W = 172, H = 74;
  function painter({ R, mix, oval, mini, flower, C, bust }) {
    const INK = '#2a1430', sky = (F, a, b, h = H) => { for (let y = 0; y < h; y += 2) F(0, y, W, 2, mix(a, b, y / h)); };
    const buffalo = (F, x, y, dir, small) => { const q = small ? .55 : 1, k = '#3a3040', l = '#574a5e', X = (a, w) => dir > 0 ? x + a * q : x - (a + w) * q, f = (a, b, w, h, c) => F(Math.round(X(a, w)), Math.round(y + b * q), Math.max(1, Math.round(w * q)), Math.max(1, Math.round(h * q)), c); f(0, -20, 30, 13, k); f(1, -21, 27, 2, l); for (const a of [2, 8, 20, 26]) f(a, -8, 3, 8, a % 4 ? k : '#2a2230'); f(28, -23, 10, 9, k); f(36, -19, 5, 6, '#4a3e50'); f(38, -16, 2, 1, INK); f(33, -21, 2, 2, '#ffffff'); f(34, -21, 1, 1, INK); f(27, -26, 3, 3, '#cbbfae'); f(24, -25, 4, 2, '#cbbfae'); f(25, -22, 4, 3, '#2a2230'); f(-2, -18, 2, 11, '#2a2230'); f(-3, -8, 3, 3, k); };
    const BACK = {
      // a classroom wall: the blackboard, the wall map, the bell
      master(F, k) { F(0, 0, W, H, '#cfd9b8'); F(0, 46, W, 28, '#7f9a86'); F(0, 45, W, 2, '#5d7765'); F(66, 8, 78, 38, C.dwood); F(68, 10, 74, 34, '#24483f'); mini(F.c, 'A B C D E', 74, 15, '#eef4ea'); mini(F.c, '1 2 3 4 5', 74, 25, '#eef4ea'); mini(F.c, 'CHAI', 116, 34, '#ffd75a'); F(74, 36, 26, 1, '#eef4ea88'); F(120, 46, 10, 2, '#ffffff'); F(152, 10, 1, 6, INK); oval(F.c, 152, 20, 5, 5, C.dgold); oval(F.c, 151, 19, 3, 3, C.gold); F(151, 24, 3, 3, INK);
        const n = k && k.beat > 2 ? k.kind ? 5 : 3 : 0; for (let i = 0; i < n; i++) { const x = 70 + i * 18, t = [C.pink, '#3f6d8c', C.gold, '#5d8a62', '#8e5bd0'][i]; F(x, 60, 12, 14, t); F(x + 2, 50, 8, 9, ['#c98a5b', '#a96c42', '#8d5633'][i % 3]); F(x + 2, 48, 8, 4, '#2a1a22'); F(x + 4, 54, 1, 1, INK); F(x + 7, 54, 1, 1, INK); F(x + 3, 64, 7, 6, '#2f3f3a'); F(x + 4, 66, 4, 1, '#eef4ea'); } },
      // the field by the railway line at dawn, with Heera, Moti and later the calf
      amma(F, k) { sky(F, '#f7b98a', '#fbe7b8', 44); oval(F.c, 140, 26, 9, 9, '#ffe9a0'); for (let i = 0; i < W; i += 9) oval(F.c, i, 43, 8, 4 + i % 4, '#7f9a5a'); F(0, 43, W, 31, '#8fae55'); for (let i = 0; i < 40; i++) F(i * 47 % W, 46 + i * 13 % 27, 2, 1, i % 2 ? '#a8c46a' : '#6f9044'); F(0, 41, W, 1, '#5a4a4a'); for (let i = 0; i < W; i += 6) F(i, 42, 3, 1, '#8a7a6a'); buffalo(F, 70, 62, 1); buffalo(F, 164, 68, -1); if (k && k.beat > 3) { buffalo(F, 111, 72, 1, 1); F(125, 60, 5, 1, C.red); } F(62, 66, 6, 6, C.steel); F(63, 64, 4, 2, C.dtin); F(62, 66, 1, 6, '#ffffff'); },
      // the side of a truck he is painting: a peacock between flowers
      painter(F, k) { F(0, 0, W, H, C.dred); F(0, 0, W, 5, C.gold); for (let i = 0; i < W; i += 8) { F(i + 1, 1, 6, 3, i % 16 ? C.teal : C.pink); F(i + 3, 2, 2, 1, C.white); } F(62, 9, 106, 56, C.gold); F(64, 11, 102, 52, '#0b5e74'); for (const [x, y] of [[69, 16], [158, 16], [69, 54], [158, 54], [80, 57], [148, 57]]) { flower(F.c, x, y, C.pink, C.gold); F(x + 3, y + 2, 3, 1, C.green); }
        const x = 118, y = 46; for (let i = 0; i < 9; i++) { const a = Math.PI * (1.08 + i * .105), r = 27, X = Math.round(x + Math.cos(a) * r), Y = Math.round(y + Math.sin(a) * r); for (let q = 6; q < r; q += 2) F(Math.round(x + Math.cos(a) * q), Math.round(y + Math.sin(a) * q), 2, 2, '#2f9e6a'); oval(F.c, X, Y, 3, 3, C.gold); oval(F.c, X, Y, 1, 1, '#2456c7'); } oval(F.c, x, y + 2, 7, 6, '#2f6fd0'); F(x - 2, y - 13, 5, 14, '#2f6fd0'); oval(F.c, x, y - 14, 3, 3, '#4a8af0'); F(x + 1, y - 15, 1, 1, '#ffffff'); F(x + 3, y - 14, 3, 1, C.gold); for (const q of [-2, 0, 2]) F(x + q, y - 20, 1, 3, C.gold); const three = k && k.beat === 2; for (const q of three ? [-4, 0, 4] : [-3, 3]) { F(x + q, y + 8, 1, 7, C.gold); F(x + q - 1, y + 14, 3, 1, C.gold); } F(0, 66, W, 8, '#8c5a34'); for (let i = 0; i < 4; i++) { F(66 + i * 9, 67, 7, 6, C.dtin); F(66 + i * 9, 67, 7, 2, [C.pink, C.gold, C.teal, C.white][i]); } },
      // a street of doors, one of them shut until she gets in
      shabana(F, k) { F(0, 0, W, H, '#e8c49a'); F(0, 60, W, 14, '#b98a5c'); F(0, 59, W, 1, '#8a5f3c'); [['#2f7f8f', '#5fb0bd'], ['#7a3a5a', '#b06a8a'], ['#4a7a3a', '#7aaa5a']].forEach(([a, b], i) => { const x = 66 + i * 36, open = i !== 1 || k && k.beat > 1; F(x - 4, 0, 34, 60, ['#f2d8b0', '#e0ab7c', '#f0cfa8'][i]); F(x, 18, 24, 42, INK); if (open) { F(x + 1, 20, 22, 40, '#5a3a34'); F(x + 1, 20, 7, 40, a); F(x + 2, 22, 4, 36, b); if (i === 1) { F(x + 11, 34, 9, 26, '#f3ead6'); F(x + 12, 38, 7, 7, '#a96c42'); F(x + 14, 41, 1, 1, INK); F(x + 17, 41, 1, 1, INK); } } else { F(x + 1, 20, 22, 40, a); F(x + 12, 20, 1, 40, INK); for (const q of [3, 14]) for (const y of [24, 42]) F(x + q, y, 7, 14, b); F(x + 9, 40, 2, 3, C.gold); } F(x + 1, 12, 22, 5, mix(a, '#ffffff', .4)); mini(F.c, String(14 + i), x + 8, 6, INK); F(x - 3, 50, 3, 1, '#2456a8'); F(x - 3, 46, 1, 5, '#2456a8'); }); },
      // mountains, the road and his truck with its nose towards home
      gul(F) { sky(F, '#5b6fb0', '#f3b58a', 52); for (const [x, h, w, k] of [[70, 34, 40, '#6a6a94'], [120, 42, 46, '#5c5c88'], [160, 30, 34, '#72729a'], [20, 26, 40, '#7d7da4']]) for (let y = 0; y < h; y++) { const q = Math.round(w * y / h); F(x - q, 52 - h + y, q * 2 + 1, 1, y < 7 ? '#f5f0ea' : k); } F(0, 50, W, 10, '#8a8a5a'); F(0, 60, W, 14, '#4c4658'); for (let i = 0; i < W; i += 14) F(i, 66, 8, 1, C.gold);
        F(92, 36, 46, 24, C.red); F(90, 32, 50, 5, C.gold); for (let i = 0; i < 6; i++) { F(93 + i * 8, 28, 5, 4, i % 2 ? C.teal : C.pink); F(95 + i * 8, 27, 2, 1, C.gold); } for (const [x, a] of [[95, C.teal], [109, C.white], [123, C.pink]]) { F(x, 40, 12, 14, a); F(x, 40, 12, 1, C.gold); flower(F.c, x + 5, 45, C.red, C.gold); } F(74, 42, 18, 18, C.teal); F(76, 44, 9, 7, '#8fd3ea'); F(72, 38, 20, 4, C.gold); F(73, 55, 3, 2, '#fff3b0'); F(74, 58, 64, 3, INK); for (const x of [82, 104, 128]) { oval(F.c, x, 62, 5, 5, '#14101c'); oval(F.c, x, 62, 2, 2, C.gold); } },
      // the junction at night: the signal, the platform and, at the end, his window
      bilal(F, k) { sky(F, '#141a44', '#3a3f7a', 50); for (let i = 0; i < 26; i++) F(i * 41 % W, i * 17 % 34, 1, 1, '#e9e4ff'); oval(F.c, 152, 12, 6, 6, '#fdf3cf'); oval(F.c, 149, 11, 5, 5, '#1a2150'); F(0, 58, W, 16, '#5d5468'); F(0, 58, W, 2, '#8a8098'); F(0, 60, W, 2, C.gold); F(70, 14, 2, 44, C.dtin); F(66, 12, 10, 12, INK); oval(F.c, 71, 15, 2, 2, k && k.beat > 3 ? '#5a2a30' : '#ff4a3a'); oval(F.c, 71, 20, 2, 2, k && k.beat > 3 ? '#4bf08a' : '#20402a');
        F(84, 26, 84, 32, '#2f6b4a'); F(84, 26, 84, 3, C.gold); F(84, 52, 84, 2, C.gold); for (let i = 0; i < 4; i++) { F(89 + i * 20, 33, 14, 12, '#ffdf8a'); F(89 + i * 20, 38, 14, 1, '#2f6b4a'); } for (let i = 0; i < 6; i++) oval(F.c, 92 + i * 14, 57, 3, 3, '#14101c'); if (k && k.beat > 3) { F(104, 3, 52, 11, C.gold); F(105, 4, 50, 9, '#fffaf0'); mini(F.c, 'LALAMUSA', 111, 6, INK); F(116, 14, 1, 12, C.dtin); F(143, 14, 1, 12, C.dtin); } },
    };
    return function paint(cv, id, k, o = {}) {
      if (cv.width !== W) { cv.width = W; cv.height = H; } const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const F = (x, y, w, h, col) => R(g, x, y, w, h, col); F.c = g; BACK[id](F, k); const x = 31; F(x - 21, H - 2, 43, 2, '#2a143055'); bust(g, x, H + 1, look(id, k), { hold: o.hold, up: o.up, shut: o.shut });
    };
  }
  return { WHO, line, about, fill, look, painter, W, H };
})();
if (typeof module !== 'undefined') module.exports = Khata;
