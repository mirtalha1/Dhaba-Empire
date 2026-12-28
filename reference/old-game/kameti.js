// Chai Dhaba: Rafiq Darzi's kameti. Eight people, eight evenings, the same amount from each, and every evening one of them takes it all home.
// Words, the picture of the eight on the rug in front of his shop, and the icon. Amounts, turns and what comes of them: KAMETI and KIN in sim.js. Everyone here is invented.
const Kameti = (() => {
  const W = 172, H = 74;
  const INTRO = {
    text: 'Rafiq Darzi has written eight numbers on the back of a cloth bill, and seven names. Every evening each of the eight puts in the same, and every evening one of them takes all of it home. In nineteen years his kameti was never short by a rupee.</p><p>The eighth place is open. He looks at you over his glasses.',
    quote: 'Aath log, aath shaamein. Sab ki bari aati hai, ustaad.', by: 'Rafiq Darzi',
    how: 'You get back exactly what you put in, and nobody earns on it. An early turn is money before you have saved it. A late one is money you have not spent.',
  };
  const AGAIN = { text: 'A new cloth bill, the same eight numbers. Baba Karam Din has already put his cap on the rug and is telling everybody to stir the papers properly this time.', quote: 'Bismillah. Kis kis ki parchi reh gayi?', by: 'Rafiq Darzi' };
  // name: under the face. use: what somebody does with the money when it is their turn, a different thing each time. need: why they would like to have it sooner, and what came of it.
  const WHO = {
    amma: { name: 'Amma Sakina', short: 'Sakina', they: 'she',
      use: [['The money goes into her dupatta, tied twice. By morning there is a third buffalo by the railway line. Her name is Sheherzadi, and she does not like trains.', 'Doodh ziada, naam lamba, dimagh garam.', 'The third buffalo'], ['The shed by the railway line has a tin roof now, with a slope to it. Heera and Moti stand under it and look at the rain as if it were somebody else’s business.', 'Bhains khush, to doodh bhi khush.', 'The roof on the shed']],
      need: ['Her son in Karachi has lost his work at the mill. He wants to come home, and has not said that he cannot pay for the ticket. She heard it anyway.', 'Beta ghar aa raha hai. Bas itna kaafi hai.', 'He came on the morning train with one bag. He carries the milk cans now, and Moti has decided not to kick him.', 'Her son with the milk cans'] },
    darzi: { name: 'Rafiq Darzi', short: 'Rafiq', they: 'he',
      use: [['His new machine has a motor. His foot still goes up and down by itself, out of habit. The first thing he sews on it is a set of cushions for your charpais.', 'Pehla kaam dost ka.', 'The new cushions'], ['He bought a whole bolt of khaddar, and what was left over became covers for your charpais. Nobody gets up from them in a hurry.', 'Kapra bach gaya tha. Jhoot nahi bolta.', 'The new covers']],
      need: ['The motor of his machine has burnt out, with eleven wedding suits lying on the table. He is holding the list, and he does not look at you.', 'Main khud apni bari ke liye kaise kahun?', 'Eleven suits, eleven weddings, all on time. He slept on the table, under the last one.', 'Eleven suits on time'] },
    hajjam: { name: 'Shabbir Hajjam', short: 'Shabbir', they: 'he',
      use: [['He has bought a chair that goes up and down. People come for a shave they already had yesterday, and while they wait they want chai.', 'Upar, neeche. Bachay bhi baray bhi, sab khush.', 'The chair that goes up and down'], ['There is a geyser on his wall, and hot water for every shave. The queue is so long that it ends on your bench.', 'Garam paani, garam khabar.', 'The hot water']],
      need: ['The big mirror came off his wall this morning, the one from his father’s time. A barber without a mirror, he says, is only a man with scissors.', 'Gahak apna sar dekhe baghair paise nahi deta.', 'The new mirror is so clear that two customers have asked for their old face back.', 'The new mirror'] },
    painter: { name: 'Ustaad Yaqub', short: 'Yaqub', they: 'he',
      use: [['A spray gun, with a compressor that sounds like a rickshaw. He tries it on the wall at the turning: a peacock, a cup, and an arrow to your dhaba as long as a bus.', 'Teer seedha hai. Mor thora terha hai.', 'The arrow at the turning'], ['Twelve tins of enamel, and one red that he has wanted since he was an apprentice. The milestone gets it first. It says Lahore now, and under that: pehle chai.', 'Yeh laal rang dukaan mein tees saal se mujhe dekh raha tha.', 'The red milestone']],
      need: ['His grandson fell off the tailboard of a truck. The boy is in the hospital in Gujrat, and they ask for the money before they ask how he is.', 'Zoya wahin baithi hai. Main paise le ke jaun ga.', 'The boy is home, with plaster on one arm. On the plaster there is a peacock.', 'The boy with the peacock'] },
    master: { name: 'Master Akram', short: 'Akram', they: 'he',
      use: [['He bought forty copies of the same book, so that for once all of class five is on the same page. He read the first chapter aloud on your charpai, and the town is still talking about it.', 'Safha teen. Sab ka safha teen!'], ['Two boys had their exam fees paid, and nobody will say by whom. Master Akram looks at the ceiling. Everybody knows that he was counting money at your dhaba last night.', 'Mujhe kya pata? Main to retire ho chuka hoon.']],
      need: ['A boy from class eight has won a place at a school in Lahore. Bus, books and a bed. He has three days, and one pair of shoes.', 'Aisa larka das saal mein aik aata hai, beta.', 'A postcard came from Lahore. Master Akram has corrected it in red and sent it back.'] },
    shabana: { name: 'Baji Shabana', short: 'Shabana', they: 'she',
      use: [['A pink scooty, second hand, and a helmet to match. She does four streets in the time of one now, and in each of them she says where she had her chai.', 'Helmet pehla kharcha tha, scooty doosra.', 'The pink scooty'], ['A cold box for the drops, with a lid that shuts. It lets her go as far as the villages across the canal, and she tells every one of them whose chai got her there.', 'Ab baraf ki fikar nahi, sirf darwazon ki.', 'The cold box']],
      need: ['Her mother has a date for her eyes at the hospital in Lahore, and it has come three weeks sooner than anybody thought.', 'Ammi ne kaha, kisi se kehna mat. Main keh rahi hoon.', 'Her mother can read the clock on the mosque from the roof. Now she tells the whole street what time it is.', 'Her mother on the roof'] },
    karam: { name: 'Baba Karam Din', short: 'Karam Din', they: 'he',
      use: [['Four new wheels for the cart, and a brass bell. You can hear him from the phatak, and people will follow a bell anywhere.', 'Tan tan! Suna? Peetal hai, asli.', 'The brass bell'], ['Half of it he put by for his granddaughter. With the other half he bought a gas lamp for the cart, so bright that the bus slows down.', 'Log samajhte hain phatak band hai.', 'The gas lamp']],
      need: ['The axle of his cart broke in front of the phatak. He pushed it home on three wheels, and he has sold nothing since.', 'Paanch din se haath khaali hain, beta.', 'The cart has a new axle, and squeaks less than he does. He says that is his best joke.', 'The new axle'] },
  };
  const KINDLY = 'Nobody says anything about it. Rafiq Darzi crosses out two numbers and writes them the other way round.', KEPT = 'Rafiq Darzi nods and folds his paper. A turn is a turn. Nobody holds it against you.';
  const MINE = { text: 'Seven people look at you. Rafiq Darzi counts it into your hand twice, because the first time somebody sneezed.', quote: 'Mubarak ho, ustaad! Ab batao, kya banao ge?' };

  // what people on the road say about it: whose evening it is, and what the others bought
  const SAY = {
    on: ['Aaj kis ki kameti nikli, ustaad?', 'Kameti chal rahi hai? Agli dafa mujhe bhi likh lena.'], darzi: [['Naye gaddey! Ab uthne ka dil nahi karta.'], ['Charpai pe naya kapra! Kis ne siya hai?']],
    hajjam: [['Shabbir ki nayi kursi dekhi? Upar bhi jati hai!'], ['Shabbir ke paas ab garam paani hai. Line wahan bhi lambi hai!']], painter: [['Deewar pe teer dekha, to mur {gaya|gayi}.'], ['Pathar pe likha tha, pehle chai. To main ruk {gaya|gayi}.']], karam: [['Baba ji ki ghanti sun ke {aaya|aayi} hoon.'], ['Itni tez batti! Main {samjha|samjhi} phatak band hai.']],
  };
  function talk(add, k, o) {
    if (k.on && o.night) add('the kameti', .7, SAY.on); if (o.fast && !o.night) return;
    for (const g of k.gifts) if (g.till >= o.day && !g.swapped && SAY[g.id]) { const w = g.use % WHO[g.id].use.length; add('the kameti, ' + g.id, .5, SAY[g.id][w]); }
  }

  // The eight on the rug, in front of the shop. order: who sits where. now: whose evening it is, a place in the order. cap: the slips are still in it.
  function painter({ R, mini, person, look }) {
    return function paint(cv, o) {
      if (cv.width !== W) { cv.width = W; cv.height = H; } const g = cv.getContext('2d'), F = (x, y, w, h, k) => R(g, x, y, w, h, k), t = o.t || 0; g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, H);
      // his shop at dusk: the sign, rolls of cloth on the shelves, the machine, and a bulb over all of it
      F(0, 0, W, 46, '#4a3f6e'); for (let i = 0; i < 9; i++) F(i * 53 % W, i * 5 % 9, 1, 1, '#fff6cf'); F(0, 10, 34, 36, '#6b5578'); F(138, 7, 34, 39, '#5d5276'); for (const [x, y] of [[8, 18], [20, 18], [146, 15], [158, 15], [8, 30], [158, 29]]) F(x, y, 6, 8, (x + y) % 5 ? '#e8b865' : '#3a3154');
      F(34, 4, 104, 42, '#c9b79a'); F(34, 4, 104, 11, '#3c2a6b'); F(34, 4, 104, 1, '#7a62b8'); F(34, 14, 104, 1, '#2a1430'); const nm = 'RAFIQ DARZI'; mini(g, nm, 86 - (mini.width(nm) >> 1), 7, '#ffd9f0');
      F(40, 17, 92, 29, '#5a3f36'); F(40, 17, 92, 3, '#3f2a28'); for (let j = 0; j < 2; j++) { F(42, 26 + j * 9, 54, 1, '#a8703c'); for (let i = 0; i < 9; i++) { const k = ['#d0264e', '#2fa39a', '#ffc21a', '#8e5bd0', '#fffaf0', '#1f8a4c', '#ff8fb4', '#2456c7'][(i * 3 + j * 5) % 8]; F(43 + i * 6, 21 + j * 9, 5, 5, k); F(43 + i * 6, 21 + j * 9, 5, 1, 'rgba(255,255,255,.4)'); } }
      F(102, 34, 26, 2, '#a8703c'); F(106, 26, 14, 3, '#1c1226'); F(106, 26, 4, 8, '#1c1226'); F(118, 26, 3, 8, '#1c1226'); F(108, 32, 12, 2, '#1c1226'); F(107, 27, 11, 1, '#ffc21a'); F(121, 27, 3, 4, '#8e9aa3'); F(86, 17, 1, 4, '#1c1226'); F(85, 21, 3, 3, '#fff3b0'); g.fillStyle = 'rgba(255,214,120,.16)'; g.fillRect(40, 17, 92, 29); g.fillRect(62, 17, 48, 29);
      // the ground, and a striped rug
      F(0, 46, W, 28, '#8a6a4c'); F(0, 46, W, 1, '#5d4532'); for (let i = 0; i < 26; i++) F(i * 61 % W, 49 + i * 7 % 24, 3, 1, i % 2 ? '#a07e5a' : '#755840'); g.fillStyle = 'rgba(255,205,110,.18)'; g.fillRect(24, 47, 124, 27); g.fillRect(44, 47, 84, 27);
      for (let i = 0; i < 37; i++) F(12 + i * 4, 56, 4, 14, ['#a8243c', '#a8243c', '#f0dcb0', '#24507a', '#a8243c', '#e0a020'][i % 6]); F(12, 56, 148, 1, 'rgba(255,255,255,.25)'); for (let i = 0; i < 74; i++) if (i % 2) F(12 + i * 2, 70, 1, 2, '#f0dcb0');
      // everybody sits, four at the back and four in front, and whoever has the evening gets the money
      const seat = i => i < 4 ? [22 + i * 20 + (i > 1 ? 48 : 0), 60] : [150 - (i - 4) * 20 - (i > 5 ? 48 : 0), 70];
      for (const row of [0, 4]) for (let i = row; i < row + 4; i++) { const id = o.order[i], [x, y] = seat(i); if (!id) { F(x - 5, y - 3, 11, 3, 'rgba(28,18,38,.25)'); mini(g, '?', x - 1, y - 14 - (Math.sin(t * 3) > 0 ? 1 : 0), '#ffc21a'); continue; } person(g, x, y, look(id), { sit: true, dir: x < 86 ? 1 : -1, raise: i === o.now && Math.sin(t * 5) > 0 }); }
      const at = o.now >= 0 ? seat(o.now) : null; if (o.cap) { F(78, 60, 17, 6, '#fffaf0'); F(80, 58, 13, 2, '#e6dccb'); F(78, 65, 17, 1, '#b9aec6'); for (let i = 0; i < 6; i++) F(79 + i * 3, 62 + i % 2, 1, 1, '#b9aec6'); for (const [x, y] of [[80, 56], [84, 55], [88, 56], [86, 57], [91, 57]]) { F(x, y, 3, 3, '#ffffff'); F(x, y + 2, 3, 1, '#c9bda4'); } }
      else { const [x, y] = at ? [at[0] + (at[0] < 86 ? 7 : -15), at[1] - 5] : [81, 60]; F(x, y, 9, 5, '#3f9a5c'); F(x, y, 9, 1, '#a8e0b4'); F(x + 3, y, 3, 5, '#ffc21a'); F(x + 1, y - 2, 9, 2, '#2f7a48'); F(x + 1, y - 2, 9, 1, '#8fd0a0'); if (at) { const u = Math.floor(t * 4) % 4; for (const [a, b] of [[-3, -5], [10, -6], [4, -9]]) if ((a + b + 20) % 4 !== u) { F(x + a, y + b, 1, 3, '#ffe89a'); F(x + a - 1, y + b + 1, 3, 1, '#ffe89a'); } } }
      F(0, 73, W, 1, '#2a1430');
    };
  }
  function icons(I, { icon, R }) {
    I.kameti = icon(24, 24, c => { const F = (x, y, w, h, k) => R(c, x, y, w, h, k); F(0, 0, 24, 24, '#1c1226'); F(1, 1, 22, 22, '#a8243c'); for (let i = 0; i < 5; i++) F(2 + i * 5, 17, 2, 6, i % 2 ? '#24507a' : '#e0a020'); for (const [x, y] of [[5, 5], [10, 3], [15, 5], [12, 7], [8, 8]]) { F(x, y, 5, 5, '#ffffff'); F(x, y + 4, 5, 1, '#c9bda4'); F(x + 1, y + 2, 3, 1, '#3b3160'); } F(4, 11, 16, 8, '#fffaf0'); F(4, 11, 16, 1, '#ffffff'); F(4, 18, 16, 1, '#b9aec6'); for (let i = 0; i < 7; i++) F(5 + i * 2, 13 + i % 2 * 2, 1, 1, '#b9aec6'); });
  }
  return { W, H, INTRO, AGAIN, WHO, KINDLY, KEPT, MINE, talk, painter, icons };
})();
if (typeof module !== 'undefined') module.exports = Kameti;
