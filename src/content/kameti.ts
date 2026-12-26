// Rafiq Darzi's kameti: eight people, eight evenings, the same from each, and every evening one takes it all home.
// Words from the first game. Everyone here is invented.
export const INTRO = {
    text: 'Rafiq Darzi has written eight numbers on the back of a cloth bill, and seven names. Every evening each of the eight puts in the same, and every evening one of them takes all of it home. In nineteen years his kameti was never short by a rupee.</p><p>The eighth place is open. He looks at you over his glasses.',
    quote: 'Aath log, aath shaamein. Sab ki bari aati hai, ustaad.', by: 'Rafiq Darzi',
    how: 'You get back exactly what you put in, and nobody earns on it. An early turn is money before you have saved it. A late one is money you have not spent.',
  };
export const AGAIN = { text: 'A new cloth bill, the same eight numbers. Shabbir Hajjam has put his cap on the rug and is telling everybody to stir the papers properly this time.', quote: 'Bismillah. Kis kis ki parchi reh gayi?', by: 'Rafiq Darzi' };

export const WHO = {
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
  // stands in at the rug until Baba Karam Din has come to your corner
  latif: { name: 'Latif Sahib', short: 'Latif', they: 'he',
    use: [['He has bought a second hand clock for the platform, one that goes. Passengers who find they are early come over for a cup.', 'Ab gaari late ho to sab ko pata chalta hai.', 'The new clock'], ['A new green flag and a whistle with a pea in it. He tries the whistle all evening, and half the road looks round at your stall.', 'Signal down!', 'The new whistle']],
    need: ['The railway has asked for his old uniform back before the new one has come, and the inspector is due.', 'Banyan mein station master acha lagta hai?', 'The inspector came and went, and saluted him.'] },
} as const;

export const KINDLY = 'Nobody says anything about it. Rafiq Darzi crosses out two numbers and writes them the other way round.';
export const KEPT = 'Rafiq Darzi nods and folds his paper. A turn is a turn. Nobody holds it against you.';
export const MINE = { text: 'Seven people look at you. Rafiq Darzi counts it into your hand twice, because the first time somebody sneezed.', quote: 'Mubarak ho, ustaad! Ab batao, kya banao ge?' };
