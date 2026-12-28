// Chai Dhaba: the roznamcha, the daybook under the counter. A page for every day, written after closing, and the total of every week.
// Words, and the picture of the book on the counter. What is kept of a day: writeDay and pageOfDay in sim.js. The codes in e.j are put there by jot(). Everyone here is invented.
const Roznamcha = (() => {
  const W = 172, H = 74;
  // how the day was: one line for each page, picked by the day, so a page always reads the same
  const SKY = {
    clear: ['An ordinary day. Dada wrote that most of them are, and that those are the ones that pay for the roof.', 'Clear sky, dry road, and nobody in a hurry to be anywhere.', 'Nothing special about the weather, and nobody complained about it. That is as good as it gets.', 'The mountains were out this morning. By ten the trucks had covered them up again.', 'A crow sat on the tap all day and watched me work.', 'The sun came round to the bench at four, and the bench was full by five past.', 'Swept twice, washed the glasses three times, and still found a straw in the sugar.'],
    rain: ['Rain on the tin, so loud that people shouted their orders and I shouted back.', 'It rained. Everybody came in for five minutes and stayed for two cups.', 'The road was a canal by noon. A motorcycle went past with a bow wave.', 'Rain. Wet shawls on every nail, and the whole place smelled of wool and elaichi.', 'It started just when I had wiped the tables. It always knows.', 'The drain by the bus adda gave up again. Three boys were sailing a chappal in it.', 'Rain all day. The milk came late, on a bicycle, under a fertilizer bag.'],
    fog: ['Fog so thick that I heard the bus stop, and never saw it.', 'I lit the lamp at eight in the morning. A driver said it was the first thing he had seen since Jhelum.', 'Fog. Everybody held the glass with both hands before they drank from it.', 'The trucks crept past with a boy walking in front of each, holding a torch.', 'Could not see the railway line until noon. The trains were late, and nobody was surprised.', 'Fog again. Somebody asked me if this was Kharian. I gave him a cup and the bad news.', 'Cold hands all day, mine too. I stood nearer to the stove than the kettle did.'],
    heat: ['So hot that the crows were walking.', 'Nobody wanted to stand near the stove, and I was one of them.', 'The road shook in the heat. The tar came up on people’s chappals.', 'Hot. A dog lay under the bench from ten to six and did not once look up.', 'Every single person who sat down said that it was hot. I said yes forty times.', 'I put water on the ground in front, and it was dry before I had put the bucket away.', 'The ice was gone by three. So was everybody who had any sense.'],
    dust: ['A dust storm. I shut the tins, then the door, and it came in through the keyhole.', 'Brown sky at noon. I found sand in the sugar, the salt and one ear.', 'The wind took somebody’s cap towards Gujrat. It has not come back.', 'Dust. The few who came had driven past everybody else to get out of it.', 'We ate dust all day, and in the evening I washed every glass again.'],
  };
  const EVENT = {
    cricket: ['Pakistan played. I followed the whole match by the shouting.', 'Cricket night. Nobody paid until the over was finished.', 'Match day. When the last wicket fell, a grown man kissed the kettle.'],
    convoy: ['A convoy came through, truck behind truck. It sounded like Eid with engines.', 'So many trucks that the painter came out to greet his own peacocks.', 'The convoy stopped. Twenty drivers, twenty ways to say karak.'],
    shaadi: ['There was a wedding next door. The guests came over for a real cup, and paid without looking.', 'Wedding music until midnight. I know all the words now, and I did not want to.', 'Guests in gold shoes on my wooden bench. They were very polite about it.'],
    bijli: ['The power went, and half the street came to sit where there was at least a fire.', 'Load-shedding. We counted cups by the light of the stove.', 'No bijli for hours. Somebody said it would be back in ten minutes, and he was still saying it at nine.'],
    petrol: ['Petrol went up again. People drove past slowly, looking at their needle.', 'The new petrol price was all anybody talked about, between small sips.', 'Fewer cars today. Those who stopped split one paratha in four.'],
  };
  const LOST = m => `Pakistan lost to ${m.opp[0]} in the last over. Nobody spoke for a while, and then everybody ordered chai.`;
  const FEAST = {
    ramzan: ['Quiet until the sun went down, and then everybody at once.', 'The road was empty at five. At iftar there was not a free hand in the place.', 'Dates first, then water, then nobody said a word for a whole minute.', 'I cooked all afternoon and did not taste anything. The salt was right anyway.', 'After iftar the old men stayed until the azan for Isha, on one cup each.', 'A bus driver broke his fast at my counter, with the engine running.'],
    chand: ['Everybody was on a roof, pointing at a different star. Then somebody saw the moon.'],
    eid: ['Eid Mubarak. Three hundred hugs before breakfast, and one of them nearly broke a rib.', 'Second day of Eid. New clothes, old jokes, and children with more money than I have.', 'Third day of Eid. Everybody has eaten too much and wants only chai, to help it down.'],
    raat: ['The night before Basant. The whole town is on its roofs, tying knots.'], basant: ['Basant! I looked up all day and burnt one paratha for it.'],
    mandi: ['The bakra mandi came, and half of it tried to eat my broom.', 'I heard more bargaining today than in the whole year. The goats kept out of it.', 'Last day of the mandi. The prices were falling, and so were the traders, asleep on their feet.'],
    azha: ['Bari Eid. The smell of coal and mirch came over every wall.', 'Every door in the street opened with a plate in it. One plate came back to me twice.', 'Third day. The skewers are still going, and nobody can look at them any more, but nobody stops.'],
    azadi: ['The fourteenth of August. Green everywhere, also on the goat next door.'],
  };
  const WED = (n, f, k) => [
    [`Mehndi next door for ${f.girl}. Yellow everywhere, and girls singing rude songs about ${f.boy}.`, `${f.girl}’s mehndi next door. The drum has been going since four, and so has my foot.`, `Mehndi next door. ${f.boy}’s cousins danced badly, and ${f.girl}’s cousins told them so, in rhyme.`],
    [`${f.boy} came for ${f.girl} today, two hours late, behind a band.`, `The barat came for ${f.girl}. The horse stopped in front of my dhaba and would not go on without a paratha.`, `${f.girl} left with ${f.boy} tonight. Her father carried her bag to the car, and then could not find anything to do with his hands.`],
    [`Valima next door. ${f.girl} waved at the kettle from the stage.`, `Valima next door. ${f.boy} fell asleep on the stage, sitting up.`, `The last day of the wedding. The chairs went back on a cart, and one uncle with them.`]][n - 1][k % 3];
  // what a visitor wanted; what came of it stands in the day itself
  const CAME = {
    toli: 'Boys came on motorcycles without silencers.', dor: 'A man wanted to hide a carton of chemical string under my counter.', salis: 'A buyer and a trader asked me what a fair price would be.', gosht: 'The neighbours’ fridge was full, and Apa asked about mine.', inspector: 'The food inspector came.', milkman: 'A milkman offered me cheap milk.', udhaar: 'A truck driver wanted chai for all of his friends, on credit.', family: 'A family stood here with a broken car.', vlogger: 'A food vlogger came, with a camera and a hungry crew.', bus: 'A bus stopped, and the conductor asked me for a rate.', wallet: 'Somebody had left a fat wallet on the charpai.', rival: 'The dhaba down the road put out a board: chai half price.', qawwal: 'Travelling qawwals asked if they could sing here.',
  };
  const NAMED = { 'adrak+elaichi': 'Adrak and elaichi in one cup today. Three people asked what that is, and the fourth just said: masala chai.', 'dalcheeni+gur': 'I put dalcheeni into a cup with gur. An old man drank it with his eyes shut and said that it tasted of his village.', 'elaichi+malai': 'Elaichi, and malai on top. They call it Malai special now, as if I had planned it.', 'malai+zafran': 'Zafran and malai in one cup: Shahi chai. I served it with a straight back.', 'elaichi+pudina': 'Pudina and elaichi, light and hot. Thandi hawa chai, somebody said, and fanned himself with his cap.', 'adrak+dalcheeni': 'Adrak and dalcheeni together: Sardi ki chai. It goes down to the toes.' };
  const AWAY = ['I was away. Somebody has written down the total, in pencil, and nothing else.', 'I was away today. There is a ring from a glass on this page, and a number.', 'I was not there. The page only says: all well, chai finished, tawa washed.', 'I was away. Somebody has drawn a small kettle here, and put the total inside it.'];

  // what I did, or what happened. The first number is how much it matters: a page has room for only a few.
  const STAFF = {
    bashir: ['Bashir Chacha started today. He tasted my chai, put the glass down, and asked where I keep the patti.', 'Bashir Chacha keeps two kettles going now. Nobody else may touch either of them.', 'Bashir Chacha pours without looking. People stop only to watch his hands.'],
    nasreen: ['Nasreen Apa came with her own rolling pin, and scrubbed the tawa for an hour before she put anything on it.', 'Nasreen Apa has a second tawa. She turns two parathas at once, and tells me off with her eyebrows.', 'Nasreen Apa runs three fires now. I carry the flour, and do as I am told.'],
    guddu: ['Guddu starts today. I showed him the tray. He showed me his yorker.', 'Guddu carries two trays now. I have stopped looking when he goes round the corner.', 'Guddu came back from the bazaar with four empty trays on one arm and a song.'],
  };
  const UP = {
    lights: ['We have our own meter! I stood in the yard and switched the lamps on and off until people asked if I was well.'], tandoor: ['The tandoor is burning. The first naan fell in, and the second one was the best I ever ate.'], hall: ['The family hall is open. There are curtains, and a floor above my head with children running on it.'],
    sign: ['The new board is up. A rickshaw driver read it aloud, twice, so that I could hear how it sounds.', 'A bigger board, with a peacock. People slow down for the peacock and stay for the chai.', 'The third board. You can read it from the railway bridge, and I went up there to make sure.'],
    charpai: ['Bought charpais. The first man who lay down on one slept through two buses.', 'More charpais. Now they argue about who gets the one in the shade.', 'So many charpais that from the road it looks like a wedding.'],
    slate: ['A small black slate on my counter now, with the prices in chalk. A man read it, counted his coins and ordered.', 'Stood a big slate out by the road. A bus slowed down long enough to read it.'],
    roof: ['The tin roof is on. It drummed all night when the wind came, and not one drop got into the milk.'], paint: ['Painted the walls and the counter, bright enough to be seen from a moving bus.'],
    samovar: ['A samovar! The first pink cup of chai went to a man who thought that it was strawberry.'], store: ['The pantry is finished. It has a door, a shelf and a smell of its own already.'], radio: ['A radio. It gets three stations, and between them there is one from India.'], tarp: ['Put up the tarpaulin. It was a truck’s once, and it still says Horn do.'],
    churn: ['The lassi matka came. I know now that my arms were never tired before.'], fridge: ['A fridge! We all stood round it and listened to it hum.', 'A bigger fridge, with a freezer. The kulfi sleep in there in rows.'], tv: ['Bought a TV. It took four men to put it up, and eleven to tell them how.'], parking: ['The ground next door is ours, for the trucks. The first one stood across all of it.'],
  };
  const DISH = {
    rusk: 'Cake rusk on the counter now. It is hard until it meets the chai, like most people.', nimbu: 'Nimbu pani from today. I cut my thumb, and learned something about lemons.', qehwa: 'Learned qehwa from a man from Peshawar. He made me do it four times and said nothing about the fourth.', pakora: 'Pakoray! Half of the first plate never reached the customer.', samosa: 'Nasreen Apa taught me to fold samosay. Mine look like letters that nobody wants to open.', kabab: 'Chapli kabab, as wide as a hand. One shop up the road has already closed its window.',
  };
  const SPICE = { adrak: 'Bought adrak. It burns a little, and then you want it again.', pudina: 'Pudina by the tap. Even the dog smells of it.', gur: 'A sack of gur came from the cane villages. The wasps found out before I did.', dalcheeni: 'Dalcheeni in the tin. The whole shelf smells like somebody’s wedding.', malai: 'Malai on top of the cup, for those who can wait.', zafran: 'I bought zafran, and carried it home with both hands.' };
  const ROAD = { bayana: 'I paid the bayana for the shop in Lahore, and it is written on paper. I read the paper four times on the bus.', pagri: 'The pagri is paid. I held the key to a door in Lahore, and it is heavier than it looks.', saman: 'Stoves, charpais and a sign went to Lahore on a truck that we fed for free for a year.', iftitah: 'The shop in Lahore has opened. There was a line before the shutter was up. Dada, are you watching?' };
  const WORK = { nal: 'The water cooler is running. The first glass went to a boy who did not know what to say.', shajar: 'We planted trees along the road. I will be old when they are tall, and they do not mind.', batti: 'The lamps came on, all of them at the same time, and the whole road said: oh!', van: 'Eleven girls went to school in a van today. The twelfth wants to know when there will be a bigger one.', pul: 'Amma Sakina walked across the bridge first, with both buffaloes. Then she did it again.', gaari: 'The ambulance stands by the adda, washed and ready. I hope that it gets bored there.' };
  const REG = {
    gul: ['Met Gul Khan. He parks with the nose of his truck towards the mountains.', ['Palwasha is getting married. I told Gul Khan that his bag is safe, and tied it up behind the patti.', 'Gul Khan’s wedding money is in my cashbox. I told him that it is safe. I did not tell him everything.'], ['Gul Khan danced until his knees gave up, and he brought a sack from Peshawar for me.', 'Gul Khan has his money back. He counted it, once.']],
    bilal: ['Met Bilal, who carries bricks all day and a book about trains.', ['Paid the fee for Bilal’s exam. He wrote his name on the form as if it might break.', 'Bilal folded his form and put it back into the book. The roof came first.'], ['Bilal passed! Eleventh out of four thousand. He has a stamp, and he stamped my hand.', 'Bilal has a red shirt and a porter’s number. He still has the book.']],
    master: ['Met Master Akram. He looked at my kettle the way teachers look at homework.', ['Bought slates and chalk. Eleven children shouted the alphabet at the road until the trucks gave way.', 'Master Akram teaches under the shisham tree now, by the station. I said no, and he was kind about it.'], ['Nine of the eleven got into the school. Master Akram could not find his handkerchief, so I gave him a tea towel.', 'Four of Master Akram’s children got into the school. He told me as if I had helped.']],
    amma: ['Met Amma Sakina, who had walked to eleven houses with her milk before I lit the stove.', ['Moti is ill. I paid the vet, and he stayed with her all night.', 'Moti is ill, and I had only words for Amma Sakina. She sat up with her by herself.'], ['Moti has a calf, and its name is Chai. I have never been so honoured.', 'Moti has a calf. Amma Sakina called it Chai, and she did not have to.']],
    painter: ['Met Ustaad Yaqub, who paints trucks. He looked at my sign and said nothing.', ['Bought glasses for Ustaad Yaqub. The first thing he read was my price list, aloud.', 'I told Ustaad Yaqub that his peacock looks fine. It had three legs. He knows that I can count.'], ['Ustaad Yaqub and Zoya painted a chainak for me, with far too much gold. It is perfect.', 'Zoya painted a chainak and signed it with her own name. The peacock on it has two legs.']],
    shabana: ['Met Baji Shabana. She carries polio drops in a blue box, and knows every door in town.', ['Baji Shabana had her table here. Eighty-one children by noon, and eighty of them cried.', 'Baji Shabana put her table outside the post office. I could have made room.'], ['Every child in Baji Shabana’s streets has had the drops. She told me before she told her office.', 'Baji Shabana is nearly through her list. She still drinks her chai here.']],
  };
  const CREW = {
    bashir: [['Bashir Chacha has saved enough for Umrah. Half the bazaar walked him to the bus.', 'Bashir Chacha asked to go for Umrah, and I said that I need him here. He talks a little less now.'], ['Bashir Chacha is home, with dates, Zamzam, and a voice worn out from praying for everybody by name.', 'The group came back without Bashir Chacha, because he never left. The tin is a school uniform now.']],
    nasreen: [['Iqra got into the nursing college! I gave Nasreen Apa her peshgi, and she gave me a paratha that I could not finish.', 'Nasreen Apa asked for peshgi, and I said no. Her bangles are gone, and nobody talks about it.'], ['Iqra came in white and took my blood pressure. Nasreen Apa signed the register with her name.', 'Iqra came in white and took everybody’s blood pressure. Nasreen Apa signed the register with her name.']],
    guddu: [['Guddu has a trial with the district team. I bought him the shoes, and he slept with them on.', 'Guddu asked for one day, for a trial with the district team. I said no. At three he looked at the road for a while.'], ['They picked him! Guddu is twelfth man. That means he carries the drinks, and he does not see why I laughed.', 'Guddu took six wickets on Itwaar, with tape on the ball. The bazaar has made him captain.']],
  };
  const DADA = { parcel: 'A parcel from Dadi. Dada’s old school copy, with a page for every weather. I read it with one hand and stirred with the other.', rain: 'I found out what Dada meant with his page for the rain.', fog: 'I found out what Dada put into his cup for the fog.', heat: 'Dada’s page for the heat is answered. It grew beside the tap all along.', dust: 'Dada’s page for the dust is answered. Gur, of course.', clear: 'Dada’s page for a clear day is answered. It was the simplest one, and it took me the longest to believe.', mine: 'The last page of Dada’s copy was empty. Now it has a recipe of mine on it.' };
  const KIN = { amma: 'Amma Sakina', darzi: 'Rafiq Darzi', hajjam: 'Shabbir Hajjam', painter: 'Ustaad Yaqub', master: 'Master Akram', shabana: 'Baji Shabana', karam: 'Baba Karam Din' }, TH = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];
  const KITE = { chhotu: 'Chhotu', saima: 'Saima', munna: 'Munna Bijli', billu: 'Billu Qasai', rubina: 'Miss Rubina', khalifa: 'Khalifa Sadiq' }, STAR = ['', 'bronze', 'silver', 'gold'];
  const and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

  function note(code, h) {
    const [t, a, b, c] = code.split('.'), n = +b;
    switch (t) {
      case 'ch': return [99, +a === 2 ? 'This is not a khokha any more. The bazaar calls it a pakka dhaba, and I have heard them say it.' : 'People in Gujrat know the name of this dhaba. I did not tell them. Somebody else did.'];
      case 'shut': return [40, 'You took the kettle off early and went home.'];
      case 'road': return [98, ROAD[a]]; case 'neki': return [97, WORK[a]]; case 'reg': return [n > 2 ? 90 : n ? 85 : 60, n ? (REG[a] && REG[a][n - 1] || [])[+c ? 0 : 1] : REG[a] && REG[a][0]];
      case 'crew': return [n > 2 ? 91 : 86, (CREW[a] && CREW[a][n - 2] || [])[+c ? 0 : 1]]; case 'dada': return [a === 'parcel' || a === 'mine' ? 95 : 80, DADA[a]];
      case 'staff': return [n > 1 ? 70 : 88, STAFF[a] && STAFF[a][n - 1]]; case 'up': return [/lights|tandoor|hall/.test(a) ? 96 : n > 1 ? 62 : 72, UP[a] && UP[a][n - 1]]; case 'dish': return [68, DISH[a]]; case 'spice': return [50, SPICE[a]];
      case 'combo': return [66, NAMED[code.slice(6)]];
      case 'kam': return a === 'me' ? [84, 'The kameti was mine tonight. Rafiq Darzi counted it into my hand twice.'] : a === 'join' ? [78, `I am in Rafiq Darzi’s kameti. My slip says ${n}, so mine is the ${TH[n - 1]} evening.`] : [83, `Gave my turn in the kameti to ${KIN[b]}. Rafiq Darzi crossed out two numbers and looked at me over his glasses.`];
      case 'kite': return [82, `Bo kata! I cut the kite of ${KITE[a]}.`]; case 'bakra': return [81, 'I bought a bakra. It has eaten the receipt.']; case 'flag': return [89, a === 'you' ? 'I raised the flag. The children sang, and I could not have said a word.' : 'The children raised the flag over the dhaba, and sang loud enough for Kharian.'];
      case 'azha': return [87, a === 'keep' ? 'I could not do it. The bakra looks at me as if it had known all along.' : a === 'poor' ? 'Everything went to those who had none. My own pot was empty, and it was a good Eid.' : 'Three parts: one for us, one for friends and one for those who had none. Nasty work and a good day.'];
      case 'deg': return [76, +c > 0 ? 'We sent a deg to the wedding, and it came back scraped clean.' : +c < 0 ? 'The deg for the wedding was not what they had hoped for. The mother of the bride said nothing, and that was worse.' : 'We sent a deg to the wedding. Nobody praised it, and nobody left any.'];
      case 'eidi': return [79, 'Gave eidi to everybody who works here. They went behind the stove to count it, and think that I did not see.'];
      default: return null;
    }
  }
  // things of the same kind share a sentence
  function together(j, h) {
    const of = t => j.filter(c => c.startsWith(t + '.')).map(c => c.slice(t.length + 1)), out = [], deco = of('deco').map(k => low(h.deco(k))), got = of('gift').map(k => low(h.deco(k))), stars = of('star').map(x => x.split('.'));
    if (deco.length) out.push([55, deco.length > 1 ? `Hung up ${and(deco)}, and stood on the road for a while to look at it.` : `New at the dhaba: ${deco[0]}. I moved it three times, and it hangs where it hung first.`]);
    if (got.length) out.push([58, `New at the dhaba, and nobody paid for ${got.length > 1 ? 'them' : 'it'}: ${and(got)}.`]);
    if (stars.length) { const top = Math.max(...stars.map(x => +x[1])); out.push([top > 2 ? 74 : top > 1 ? 57 : 45, `${up(and(stars.map(([k, l]) => `${low(h.dish(k))} ${stars.length > 1 ? `(${STAR[l]})` : ''}`.trim())))} ${stars.length > 1 ? 'earned stars today' : `earned ${l1(stars[0][1])} star today`}${top > 2 ? '. My hands do it by themselves now.' : '.'}`]); }
    return out;
  }
  const low = t => /^(Peshawari|Kashmiri|Hunza|Mithu|Rani|Dada|Lahore|Iqra)/.test(t) ? t : t[0].toLowerCase() + t.slice(1), up = t => t[0].toUpperCase() + t.slice(1);
  const l1 = l => +l === 1 ? 'a bronze' : +l === 2 ? 'a silver' : 'a gold';
  // The game says "you" to the player. In the book the player writes.
  const mine = t => t.replace(/ Step inside to see it\.| You can see it.*$/g, '').replace(/(^|[.!?] |, and |, so |, but )([Yy])ou (?=[a-z])/g, (m, p) => p + 'I ').replace(/\byou are\b/g, 'I am').replace(/\byou (?=could|had|were|did)/g, 'I ').replace(/\bYour\b/g, 'My').replace(/\byour\b/g, 'my').replace(/\byou\b/g, 'me');

  // h: { feast, wed, dish, deco }: what else is known about that day, and the names of things. Gives the sentences of one page.
  function page(e, h) {
    const pick = a => a[(e.d + Math.floor((e.d - 1) / 7) * 3) % a.length], out = [];
    if (e.a) out.push(pick(AWAY)); else if (e.d === 1) out.push('Lit the stove for the first time. My hands were shaking, and the chai did not notice.');
    else { const f = h.feast, F = f && FEAST[f.id]; out.push(F ? F[(f.n - 1) % F.length] : h.wed ? WED(h.wed.n, h.wed.f, h.wed.k) : e.e === 'cricket' && !Tele.match(e.d).won ? LOST(Tele.match(e.d)) : e.e && EVENT[e.e] ? pick(EVENT[e.e]) : pick(SKY[e.w] || SKY.clear)); }
    const L = [...e.j.map(c => note(c, h)), ...together(e.j, h)].filter(x => x && x[1]).sort((a, b) => b[0] - a[0]), room = 4; out.push(...L.slice(0, room).map(x => x[1]));
    if (e.g && L.length < 3) out.push(`${CAME[e.g[0]] || ''} ${mine(e.g[1])}`.trim());
    if (L.length < 4) { if (e.n < 0) out.push('More went out than came in. The kettle is still mine, and tomorrow is another day.'); else if (e.o > e.c * .3) out.push(pick([`${e.o} people wanted something that was finished. Next time I buy more.`, `Too many empty pots, too early. ${e.o} people heard the word khatam from me.`, `I ran out while the road was still full. ${e.o} people looked at me, and I looked at the pot.`])); else if (e.t && e.t < 62) out.push('The chai was not what they wanted. I drank the last glass myself, and they were right.'); else if (!L.length && !e.g && e.t >= 97) out.push('Nobody left anything in the glass today.'); }
    return out;
  }

  // The book on the counter after closing. sky: the weather of the page that is open, seen through the window. coins: 0 to 1. leaf: how full the page is.
  function painter({ R }) {
    return function paint(cv, o) {
      if (cv.width !== W) { cv.width = W; cv.height = H; } const g = cv.getContext('2d'), F = (x, y, w, h, k) => R(g, x, y, w, h, k), t = o.t || 0; g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, H);
      F(0, 0, W, 50, '#6a3d4a'); for (let y = 6; y < 50; y += 8) F(0, y, W, 1, '#5b3341'); for (let i = 0; i < 24; i++) F((i * 37 + (i * 37 / W | 0) * 9) % W, 6 + i % 6 * 8, 1, 8, '#5b3341');
      // the window, with the evening of that day in it
      const sky = { clear: ['#22285c', '#4a3f7a'], rain: ['#1d2440', '#2e3a58'], fog: ['#6d7488', '#8d93a3'], heat: ['#5a2f5c', '#c8623f'], dust: ['#6b4a2e', '#9a6d3f'] }[o.sky] || ['#22285c', '#4a3f7a']; F(10, 6, 46, 34, '#2c1a24'); F(12, 8, 42, 30, sky[0]); F(12, 24, 42, 14, sky[1]);
      if (o.sky === 'clear') { for (let i = 0; i < 9; i++) if ((i + (t * 1.5 | 0)) % 7) F(14 + i * 17 % 38, 10 + i * 7 % 13, 1, 1, '#fff6cf'); F(42, 11, 6, 6, '#fff3c4'); F(41, 12, 8, 4, '#fff3c4'); F(40, 10, 5, 5, sky[0]); }
      F(12, 32, 42, 6, 'rgba(20,14,30,.6)'); for (const [x, h] of [[13, 5], [20, 8], [29, 4], [37, 9], [46, 6]]) F(x, 34 - h, 7, h + 4, '#1c1430'); F(22, 28, 2, 2, '#ffd36b'); F(39, 27, 2, 2, '#ffd36b'); F(48, 31, 2, 2, '#ffd36b');
      if (o.sky === 'rain') for (let i = 0; i < 16; i++) { const y = (i * 13 + t * 46) % 30; F(13 + i * 11 % 40, 8 + y, 1, Math.min(4, 30 - y), 'rgba(190,215,255,.6)'); } if (o.sky === 'fog' || o.sky === 'dust') { g.fillStyle = o.sky === 'fog' ? 'rgba(214,218,228,.38)' : 'rgba(206,150,88,.4)'; for (let j = 0; j < 3; j++) { const x = Math.round(Math.sin(t * .3 + j * 2) * 6); g.fillRect(Math.max(12, 12 + x), 14 + j * 8, 42 - Math.abs(x), 5); } } if (o.sky === 'heat') { F(26, 21, 12, 5, '#ffb35c'); F(28, 19, 8, 2, '#ffb35c'); F(12, 26, 42, 12, 'rgba(28,20,48,.55)'); }
      F(32, 8, 2, 30, '#2c1a24'); F(12, 22, 42, 1, '#2c1a24'); F(8, 40, 50, 2, '#a8703c');
      // a shelf with glasses, and the lamp that everything is written by
      F(112, 18, 52, 2, '#a8703c'); F(112, 20, 52, 1, '#3f2228'); for (let i = 0; i < 6; i++) { F(115 + i * 8, 11, 5, 7, 'rgba(210,235,245,.55)'); F(115 + i * 8, 11, 1, 7, 'rgba(255,255,255,.8)'); }
      const fl = Math.sin(t * 7) * .5 + Math.sin(t * 11) * .5; g.fillStyle = `rgba(255,196,90,${.13 + fl * .015})`; g.fillRect(56, 14, 80, 46); g.fillRect(66, 8, 60, 54); g.fillStyle = 'rgba(255,214,120,.12)'; g.fillRect(74, 22, 46, 36);
      F(0, 50, W, 24, '#8a4f2a'); F(0, 50, W, 2, '#b9763f'); for (let i = 0; i < 9; i++) F(i * 47 % W, 56 + i * 5 % 16, 18, 1, '#7a4424');
      // the laltain
      F(138, 28, 8, 2, '#c4142d'); F(137, 30, 10, 2, '#8e0f22'); F(138, 32, 8, 12, 'rgba(255,240,190,.75)'); F(141, 36 + (fl > .3 ? 0 : 1), 2, 6, '#ff9a2e'); F(141, 38, 2, 3, '#fff3b0'); F(136, 44, 12, 7, '#c4142d'); F(136, 44, 12, 1, '#ff6b6b'); F(134, 51, 16, 2, '#8e0f22'); F(136, 26, 1, 18, '#5b1220'); F(147, 26, 1, 18, '#5b1220'); F(138, 23, 8, 1, '#5b1220'); F(137, 24, 1, 2, '#5b1220'); F(146, 24, 1, 2, '#5b1220');
      // the roznamcha: red cloth, long and narrow, open. The ink reaches as far as there is something to tell
      F(58, 50, 70, 19, '#7a0f22'); F(58, 50, 70, 1, '#a8243c'); F(60, 48, 32, 18, '#fbf1d6'); F(94, 48, 32, 18, '#fffaea'); F(92, 47, 2, 20, '#d9c79c'); F(60, 66, 32, 1, '#d9c79c'); F(94, 66, 32, 1, '#d9c79c'); F(120, 48, 1, 18, '#e59aa4'); F(86, 48, 1, 18, '#e59aa4');
      for (let i = 0; i < 6; i++) { F(62, 51 + i * 2.5 | 0, 14 + i * 7 % 9, 1, '#8a7a9a'); F(88, 51 + i * 2.5 | 0, 3, 1, '#8a7a9a'); } const ink = Math.max(1, Math.round((o.leaf || .3) * 6)); for (let i = 0; i < ink; i++) F(96, 51 + i * 2.5 | 0, 12 + i * 5 % 10, 1, '#2f3f8a'); F(122, 51 + (ink - 1) * 2.5 | 0, 3, 1, '#c4142d');
      F(109, 52, 9, 1, '#1c1226'); for (let i = 0; i < 6; i++) F(109 + i, 53 + i, 2, 1, i > 4 ? '#c9c9d6' : '#2456c7');
      // the money of the week, in stacks, and a last glass of chai
      const c = Math.max(0, Math.min(1, o.coins || 0)), n = Math.round(c * 26); for (let i = 0; i < 5; i++) { const q = Math.max(0, Math.min(6, Math.round(n / 5 + (i * 3 % 4) - 1.5))); for (let j = 0; j < q; j++) { F(12 + i * 8, 64 - j * 2 - (i % 2) * 2, 6, 2, j % 2 ? '#d9a21a' : '#ffd21a'); F(12 + i * 8, 64 - j * 2 - (i % 2) * 2, 1, 2, '#fff3b0'); } }
      F(156, 54, 8, 11, 'rgba(230,245,250,.5)'); F(157, 56, 6, 8, '#b5713c'); F(157, 56, 6, 1, '#e0a870'); F(156, 54, 1, 11, 'rgba(255,255,255,.85)'); for (let i = 0; i < 3; i++) { const q = (t * .4 + i / 3) % 1; g.fillStyle = `rgba(255,255,255,${.4 * (1 - q)})`; g.fillRect(Math.round(159 + Math.sin(t * 1.6 + i * 2) * 1.6), Math.round(52 - q * 12), 2, 2); }
    };
  }
  function icons(make, { R }) {
    return { bahi: make(24, 24, g => { const F = (x, y, w, h, k) => R(g, x, y, w, h, k); F(3, 3, 18, 19, '#1c1226'); F(4, 4, 16, 17, '#c4142d'); F(4, 4, 4, 17, '#8e0f22'); F(4, 4, 16, 1, '#ff6b6b'); F(10, 7, 8, 6, '#fbf1d6'); F(11, 9, 6, 1, '#2f3f8a'); F(11, 11, 4, 1, '#2f3f8a'); F(5, 6, 1, 13, '#ffd21a'); F(10, 16, 8, 1, '#ffd21a'); F(10, 18, 8, 1, '#ffd21a'); F(15, 20, 2, 4, '#ffd21a'); }) };
  }
  return { page, mine, note, painter, icons, W, H };
})();
if (typeof module !== 'undefined') module.exports = Roznamcha;
