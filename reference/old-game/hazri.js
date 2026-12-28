// Chai Dhaba: the hazri register. Who works here, what they tell you when the shutter is down, and the days off they ask for. The rules are in sim.js (LIFE, TOLD, LEAVE).
// Everyone here is invented. The places are real: the junction, the canal, the college in Gujrat, Khari Sharif.
const Hazri = (() => {
  const WHO = {
    bashir: {
      by: { name: 'Shahid', who: 'His nephew Shahid', does: 'makes three kettles where he makes four', look: { skin: '#c98a5b', top: '#7a8f6b', apron: '#1f6b45', hat: 0, mush: true } },
      away: 'He is on Umrah', sign: 'Bashir Ahmed', later: { skin: '#c98a5b', top: '#fffaf0', apron: '#1f6b45', grey: true, beard: true, hat: 3 },
      story: [
        { text: 'For thirty-one years Bashir Chacha sold chai on platform 1 of Lalamusa Junction. When a horn blows he still looks up, and tells you which train it is and how late. The big kettle he pours from is the one he carried along the windows.', quote: 'Do minute ka stop, chalees cup. Haath kabhi nahi ruka, beta.' },
        { text: 'When the stove is off he counts his notes into a biscuit tin. It is for Umrah. The tin has been full twice. The first time it became his daughter’s wedding, the second time a new roof after the rain.', quote: 'Dabba bharta hai, khaali hota hai. Jab Allah bulaye ga, tab jaun ga.' },
        { text: 'The tin is full for the third time, and the group leaves for Lahore airport in the morning. He would be gone for seven days. For a month he has been showing his nephew Shahid the stove, and he has not dared to ask you.', a: 'Go, Chacha. We will manage', b: 'We need you here', yes: 'Half the bazaar walks him to the bus with garlands. He turns round three times: about the milk, about the patti, and about the milk again.', no: 'He nods, and puts the tin back behind the patti. The chai is as good as ever. He only talks a little less.' },
        { yes: 'He is home. There are dates from Madina and a sip of Zamzam for everybody who comes to shake his hand, and half the town comes. In front of the Kaaba, he says, he prayed for his family, for the country, and for your dhaba by name. He hangs up his old brass badge from platform 1. This is his place now.', no: 'The group is back without him. The tin has become school books and a uniform for his grandson. He laughs about it, and starts again from the bottom.', quote: 'Tumhara naam le kar dua ki, beta. Kettle ke liye bhi.', quoteNo: 'Allah ne kaam le liya paison se. Phir bhar jaye ga.' },
      ],
      brings: ['He is lighter on his feet, and gets a good deal more done at the stove, for good. Your reputation went up a little too.', 'He gets a little more done at the stove, for good.'],
      wish: [
        { ask: 'An old friend is about to drive his last train. He has put it off until Bashir Chacha can sit beside him in the engine, as far as Jhelum.', quote: 'Us ki pehli gaari bhi main ne dekhi thi, beta.', did: 'He rode in the engine as far as Jhelum and was allowed to blow the horn. Twice.', miss: 'His friend drove the last train without him.' },
        { ask: 'His new grandson in Kharian is to be named after him, and the aqiqa waits until he can come.', quote: 'Naam Bashir rakh rahe hain. Bechara!', did: 'The boy is called Bashir. He is three weeks old and bald, and he already has the temper.', miss: 'They held the aqiqa without the older Bashir.' },
        { ask: 'His knees have had enough of standing, and there is a hakeem in Dinga he believes in.', quote: 'Ghutne kehte hain chhutti do. Main kehta hoon ustaad se pucho.', did: 'The hakeem gave him an oil that smells of old goat. The knees are better. The stove is suffering.', miss: 'His knees never saw the hakeem.' },
        { ask: 'There is kabaddi in his village every afternoon this week. He used to play himself, when he had other knees.', quote: 'Bas dekhna hai, beta. Khelna nahi. Wada.', did: 'His village won. He showed everybody the move he was known for in 1979, and now his back hurts too.', miss: 'His village won, and he heard it from a bus conductor.' },
      ],
    },
    nasreen: {
      by: { name: 'Shamim', who: 'Her sister Shamim', does: 'cooks about half as many plates', look: { skin: '#c98a5b', top: '#a8436e', f: true, dup: '#e7d28a', apron: '#6b7a3a' } },
      away: '', sign: 'Nasreen',
      story: [
        { text: 'Nasreen Apa came with her own rolling pin, wrapped in a dupatta. It was her mother’s. She looked at your tawa, sighed, and scrubbed it for an hour before she would put anything on it.', quote: 'Tawa saaf ho to paratha khud phoolta hai, beta.' },
        { text: 'In the evenings a girl with a school bag sits at the end of the counter and does chemistry. That is Iqra, her daughter. She checks Nasreen Apa’s shopping sums as well. Nasreen Apa cannot read them, so she signs the register with her thumb.', quote: 'Main ne belna seekha, yeh kitabein seekhe gi.' },
        { text: 'Iqra has a place at the nursing college in Gujrat! The fee is due this week, and there is less under the flour tin than there should be. Nasreen Apa does not want a present. She wants peshgi, and to pay it back out of her wage.', a: 'Give the peshgi', b: 'I cannot, Apa', yes: 'She counts it twice, folds it into her dupatta and ties a knot. Then she makes you a paratha with so much ghee that you have to sit down.', no: 'She says it does not matter. In the evening her two gold bangles are gone, and the fee is paid. She keeps her sleeves pulled down.' },
        { yes: 'Iqra came in her white uniform to show you. She took Nasreen Apa’s blood pressure, twice, and told her to eat less ghee. Every customer has heard about it. And look at the register: there is no thumbprint tonight. Iqra has taught her to write her name.', no: 'Iqra came by in her white uniform and took everybody’s blood pressure. The bangles are still at the jeweller’s, and Nasreen Apa says she never liked them. But look at the register: there is no thumbprint tonight. Iqra has taught her to write her name.', quote: 'Meri beti ka blood pressure wala aala dekha hai?' },
      ],
      brings: ['She sings while she works, and gets a good deal more plates out of the kitchen, for good.', 'She gets a few more plates out of the kitchen, for good.'],
      wish: [
        { ask: 'She wants to take a chadar to Khari Sharif, as she has done every year since she was a girl.', quote: 'Dhaba ke liye bhi dua karun gi, beta.', did: 'She came back with sweets from the shrine, and a thread for every wrist in the dhaba.', miss: 'The chadar for Khari Sharif is still folded in her bag.' },
        { ask: 'Her cousin in Gujrat has had a baby, and somebody has to make the panjeeri.', quote: 'Bazaar ki panjeeri? Tauba!', did: 'A girl, three kilos, with a voice like a railway horn. The panjeeri is finished, and so is Nasreen Apa.', miss: 'Her cousin was given panjeeri out of a box. It is not spoken of.' },
        { ask: 'The women of her street make achar together on one roof. The recipe is hers, so they wait for her day.', quote: 'Mere baghair namak kaun dale ga?', did: 'Forty kilos of achar in one day. She has brought you a jar, and you are not to open it for three weeks.', miss: 'The achar was made without her, and has too much salt.' },
        { ask: 'Her brother is moving house, and she trusts nobody else with the good plates.', quote: 'Woh jahez wali plates hain. Bhai se tootein gi.', did: 'Every plate arrived whole. Her brother dropped the clock.', miss: 'Four of the good plates were broken in the move.' },
      ],
    },
    guddu: {
      by: { name: 'Bobby', who: 'His cousin Bobby', does: 'carries about half as much', look: { skin: '#a96c42', top: '#3f6d8c', shal: '#e6dcc4', hat: 0 } },
      away: 'He is at the trial in Gujranwala', sign: 'Guddu 10',
      story: [
        { text: 'Guddu is nineteen and never walks if he can run. He says he is the fastest tape-ball bowler between Jhelum and Gujrat. A tray with eight cups is nothing, he says. It is all in the wrist.', quote: 'Ustaad, yorker dekhi hai kabhi?' },
        { text: 'There is a wicket on the back wall now, in chalk. Two kettle lids have a dent in them, and so has the milkman’s motorcycle. Guddu says it was the wind.', quote: 'Hawa tez thi, ustaad. Qasam se.' },
        { text: 'Somebody has put his name down for the trial of the district team in Gujranwala, with a hard ball and real grass. He needs one day, and shoes with spikes. He has only ever bowled in chappals.', a: 'Go, and buy the shoes', b: 'I need you here', yes: 'In the morning he is at the bus stop before the first azan, with the new shoes round his neck.', no: 'He says ‘Koi baat nahi, ustaad’ and picks up the tray. At three o’clock, when the trial starts, he looks at the road for a while.' },
        { yes: 'They have picked him! He is twelfth man, which means that he carries the drinks. He has never been so proud of a tray. The cap hangs at the dhaba, where everybody can see it.', no: 'On the ground behind the station he took six wickets on Itwaar, with tape on the ball and chappals on his feet. The bazaar’s team has made him captain, and he has forgiven you. Mostly.', quote: 'Ustaad, wahan bhi chai main hi le ke jata hoon!', quoteNo: 'Agle saal phir trial hai, ustaad. Bas bata raha hoon.' },
      ],
      brings: ['He runs faster than ever: he carries more, the tips are better and waiting feels shorter, for good.', 'He carries a little more, for good.'],
      wish: [
        { ask: 'The tape-ball final in Dinga waits for him. They have nobody else who can bowl at the end.', quote: 'Aakhri over mera hai, ustaad!', did: 'They lost by two runs. The ball was wet, the light was bad, and the umpire is the batsman’s uncle.', miss: 'They lost the final without him, and he tells everybody by how much.' },
        { ask: 'A friend in Kharian gets married this week, with a dhol every evening. He has promised to dance at least once.', quote: 'Bhangra ke baghair shaadi kaisi?', did: 'He danced until the dhol player gave up. He cannot lift his left arm, so he carries the tray with the right.', miss: 'The dhol played all week without him.' },
        { ask: 'He has had a toothache for three days, and is more afraid of the dentist than of the tooth.', quote: 'Dard nahi hai, ustaad. Bilkul nahi. Aah!', did: 'The tooth is out. He carries it about in a matchbox and shows people.', miss: 'He still has the tooth, and holds his cheek when he thinks you are not looking.' },
        { ask: 'He has bought a third of a motorcycle with two friends, and wants one whole day with it.', quote: 'Teesra hissa hai, ustaad. Agla pahiya mera!', did: 'He rode it as far as the canal and pushed it back. A third of a motorcycle comes with a third of a tank.', miss: 'His two friends rode the motorcycle all week. His third stood still.' },
      ],
    },
  };
  // what they say when you tap them at the dhaba, once you know a bit about them, and what a stand-in says
  const SAY = {
    bashir: [['Tezgam hai. Das minute late.', 'Platform par itna araam kahan tha!'], ['Dabba phir bhar raha hai, beta.', 'Do minute, chalees cup. Yaad hai mujhe.'], ['Shahid theek seekh raha hai. Theek theek.', 'Doodh pe nazar rakhna, beta.'], ['Madine ki khajoor lo, beta.', 'Dua karta hoon tumhare liye.']],
    nasreen: [['Meri maa ka belan hai yeh.', 'Tawa phir se saaf karun?'], ['Iqra kehti hai hisaab theek hai.', 'Chemistry kya hoti hai, beta?'], ['Iqra kal bhi college gayi, bus se!', 'Gujrat door hai. Magar itna bhi nahi.'], ['Dekho, naam main ne khud likha!', 'Sister Iqra ki ammi hoon main!']],
    guddu: [['Yorker dekhi hai, ustaad?', 'Tray ghumana kalai ka kaam hai!'], ['Dhakkan? Kaunsa dhakkan, ustaad?', 'Wicket chalk ki hai, ball asli.'], ['Is baar inswing bhi dalun ga!', 'Bas thori si practice, ustaad.'], ['Drinks aa gaye! Yaani, chai aa gayi!', 'Meri topi dekhi, ustaad?']],
  }, STANDS = { bashir: ['Main Shahid hoon, Chacha ka bhatija.', 'Chacha ne kaha tha, doodh pe nazar.', 'Do kettle ek saath? Abhi seekh raha hoon.'], nasreen: ['Main Shamim hoon, Nasreen ki behen.', 'Meri roti gol nahi, magar garam hai.', 'Itne parathay? Apa kaise karti hai?'], guddu: ['Main Bobby hoon. Guddu ka cousin.', 'Kaunsi charpai? Woh wali?', 'Guddu bhai kab wapas aayein ge?'] };

  // ---- the picture at the top of a page: the person, or whoever stands in for them, and the place their story comes from
  const W = 172, H = 74;
  function painter({ R, mix, oval, mini, flower, C, bust, crew }) {
    const INK = '#2a1430', sky = (F, a, b, h) => { for (let y = 0; y < h; y += 2) F(0, y, W, 2, mix(a, b, y / h)); };
    const BACK = {
      // platform 1: the green train standing at it, the board, the clock and the kettle on its trolley. Later the tin, and what he brought back.
      bashir(F, k) {
        sky(F, '#8fc6d6', '#f7e2b0', 30); F(56, 12, W, 34, '#1f6b45'); F(56, 12, W, 3, '#dfe6d8'); F(56, 30, W, 3, '#f0c93a'); for (let i = 0; i < 6; i++) { const x = 62 + i * 19; F(x, 17, 13, 11, INK); F(x + 1, 18, 11, 9, i % 3 === 1 ? '#ffdf8a' : '#bfe3ea'); F(x + 1, 22, 11, 1, INK); if (i === 1 || i === 4) { F(x + 4, 21, 5, 6, '#a96c42'); F(x + 4, 20, 5, 2, i > 2 ? '#fffaf0' : '#2a1a22'); } } F(56, 46, W, 4, '#3a3040'); for (let i = 0; i < 5; i++) oval(F.c, 66 + i * 24, 49, 4, 4, '#1c1226');
        F(0, 52, W, 22, '#c9b79a'); F(0, 52, W, 2, '#f0c93a'); for (let i = 0; i < W; i += 18) F(i, 62, 17, 1, '#a8957a'); F(0, 0, W, 5, '#7a3a2a'); for (let i = 0; i < W; i += 6) F(i, 5, 3, 2, '#7a3a2a'); F(148, 5, 2, 49, '#5d7765'); F(56, 5, 2, 49, '#5d7765'); F(70, 7, 54, 9, INK); F(71, 8, 52, 7, '#f0c93a'); mini(F.c, 'LALAMUSA JN', 75, 9, INK); oval(F.c, 158, 14, 6, 6, INK); oval(F.c, 158, 14, 5, 5, '#fffaf0'); F(158, 11, 1, 4, INK); F(158, 14, 3, 1, INK);
        F(92, 58, 34, 3, '#8a5232'); F(92, 57, 34, 1, '#c98a4a'); F(95, 61, 2, 8, '#5d3318'); F(121, 61, 2, 8, '#5d3318'); oval(F.c, 97, 70, 3, 3, INK); oval(F.c, 121, 70, 3, 3, INK); F(98, 46, 12, 11, '#b8c2c8'); F(98, 46, 3, 11, '#dfe6ea'); F(101, 44, 6, 2, '#8e9aa3'); F(103, 42, 2, 2, INK); F(110, 48, 3, 2, '#b8c2c8'); F(112, 46, 2, 3, '#b8c2c8'); F(95, 47, 3, 1, '#8e9aa3'); F(95, 47, 1, 6, '#8e9aa3'); for (let i = 0; i < 3; i++) { F(115 + i * 4, 53, 3, 4, '#eefaf8'); F(115 + i * 4, 54, 3, 3, '#b0693a'); }
        if (k.beat > 1 && (k.beat < 4 || !k.kind)) { F(134, 56, 15, 11, '#c4142d'); F(134, 56, 15, 3, '#f0c93a'); F(135, 60, 13, 1, '#8c0f26'); F(138, 62, 7, 3, '#fffaf0'); } if (k.beat > 3 && k.kind) { F(133, 58, 18, 8, '#fffaf0'); F(133, 58, 18, 1, '#1f6b45'); for (let i = 0; i < 9; i++) F(135 + i % 5 * 3, 60 + (i / 5 | 0) * 2, 2, 2, i % 2 ? '#5a2a1c' : '#7a3a24'); F(153, 57, 4, 9, '#dff0f4'); F(153, 56, 4, 2, '#1f6b45'); }
      },
      // the kitchen: steel plates on the shelf, a paratha on the tawa, and Iqra’s books at the end of the counter. Later her picture.
      nasreen(F, k) {
        F(0, 0, W, H, '#e8b98a'); F(0, 0, W, 44, '#7fc3b4'); for (let i = 0; i < W; i += 11) F(i, 0, 1, 44, '#6cb0a2'); for (let j = 10; j < 44; j += 11) F(0, j, W, 1, '#6cb0a2'); F(62, 18, 62, 2, '#8a5232'); for (let i = 0; i < 6; i++) { oval(F.c, 68 + i * 10, 12, 4, 6, '#8e9aa3'); oval(F.c, 68 + i * 10, 11, 3, 5, '#dfe6ea'); F(67 + i * 10, 8, 1, 3, '#ffffff'); }
        F(0, 50, W, 24, '#9b6a3c'); F(0, 48, W, 3, '#d6a066'); F(70, 40, 24, 8, INK); F(73, 42, 18, 4, '#ff7a1c'); F(77, 43, 3, 3, '#ffd75a'); F(84, 43, 3, 3, '#ffd75a'); F(66, 37, 32, 3, '#2b2530'); F(71, 35, 22, 2, '#e0a650'); F(76, 34, 11, 1, '#f1c67a'); F(74, 35, 2, 1, '#a8682a'); F(85, 35, 3, 1, '#a8682a');
        F(104, 45, 22, 3, '#c98a4a'); F(101, 46, 3, 1, '#8a5232'); F(126, 46, 3, 1, '#8a5232'); if (k.beat > 0) { F(136, 32, 16, 16, '#c4142d'); F(136, 32, 16, 4, '#ff6f7f'); F(139, 40, 10, 6, '#8c0f26'); F(143, 41, 2, 2, C.gold); F(141, 29, 6, 3, '#8c0f26'); F(155, 45, 14, 3, '#2456a8'); F(156, 42, 12, 3, '#fffaf0'); F(156, 41, 12, 1, '#1f6b45'); F(157, 38, 12, 3, C.gold); }
        if (k.beat > 3) { F(134, 4, 22, 24, C.gold); F(136, 6, 18, 20, '#bfe3ea'); F(142, 12, 7, 7, '#c98a5b'); F(140, 9, 11, 4, '#fffaf0'); F(140, 12, 2, 9, '#fffaf0'); F(149, 12, 2, 9, '#fffaf0'); F(143, 15, 1, 1, INK); F(147, 15, 1, 1, INK); F(139, 20, 13, 6, '#fffaf0'); F(142, 20, 1, 3, '#0a6a6c'); F(148, 20, 1, 3, '#0a6a6c'); F(143, 23, 5, 1, '#0a6a6c'); F(147, 24, 2, 2, '#0a6a6c'); }
      },
      // the back wall with the chalk wicket, the dented lids and the ball. Later the ground, and the cap.
      guddu(F, k) {
        const up = k.beat > 3; if (up) { sky(F, '#7cc0e0', '#dff0ea', 34); for (const x of [70, 154]) { F(x, 6, 2, 34, '#8e9aa3'); F(x - 5, 3, 12, 6, '#5d7077'); for (let i = 0; i < 6; i++) F(x - 4 + i % 3 * 4, 4 + (i / 3 | 0) * 2, 2, 1, '#fffbe0'); } for (let i = 0; i < 26; i++) F(60 + i * 37 % 110, 30 + i * 5 % 9, 2, 3, ['#c4142d', '#f0c93a', '#fffaf0', '#1f6b45', '#2456a8'][i % 5]); F(0, 40, W, 34, '#6fa64a'); for (let i = 0; i < W; i += 16) F(i, 40, 8, 34, '#64993f'); F(84, 46, 62, 14, '#d9b77a'); F(84, 46, 62, 1, '#eed6a4'); F(92, 46, 1, 14, '#fffaf0'); F(138, 46, 1, 14, '#fffaf0'); }
        else { F(0, 0, W, H, '#b5654a'); for (let y = 0; y < 58; y += 6) { F(0, y, W, 1, '#93493a'); for (let x = y % 12 ? 0 : 7; x < W; x += 14) F(x, y, 1, 6, '#93493a'); } F(0, 58, W, 16, '#c99a66'); F(0, 58, W, 1, '#8a5f3c'); if (k.beat > 0) { for (const x of [98, 104, 110]) F(x, 30, 2, 28, '#fffaf0'); F(97, 28, 7, 2, '#fffaf0'); F(105, 28, 7, 2, '#fffaf0'); F(118, 34, 3, 1, '#fffaf0aa'); F(88, 40, 3, 1, '#fffaf0aa'); } }
        if (up) { for (const x of [100, 104, 108]) F(x, 36, 2, 18, '#f0dcae'); F(100, 35, 5, 1, '#c98a4a'); F(105, 35, 5, 1, '#c98a4a'); if (k.kind) { F(124, 60, 19, 3, '#0f5a3a'); F(127, 53, 13, 7, '#1f7a4c'); F(129, 52, 9, 1, '#1f7a4c'); F(132, 55, 3, 3, C.gold); } else { F(123, 53, 3, 14, '#c98a4a'); F(122, 50, 5, 4, '#5d3318'); } oval(F.c, 154, 64, 4, 4, k.kind ? '#c4142d' : '#f4f0e6'); F(152, 63, 5, 1, k.kind ? '#ffd9c0' : '#c4142d'); return; }
        for (const [x, y] of k.beat > 0 ? [[136, 62], [150, 65]] : [[150, 65]]) { oval(F.c, x, y, 7, 3, '#8e9aa3'); oval(F.c, x, y - 1, 6, 2, '#dfe6ea'); F(x - 1, y - 4, 2, 2, INK); if (k.beat > 0) F(x + 2, y - 2, 3, 2, '#6d7880'); } oval(F.c, 118, 64, 4, 4, '#f4f0e6'); F(116, 63, 5, 1, '#c4142d');
      },
    };
    return function paint(cv, id, k, o = {}) {
      if (cv.width !== W) { cv.width = W; cv.height = H; } const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const F = (x, y, w, h, col) => R(g, x, y, w, h, col); F.c = g; BACK[id](F, k); F(10, H - 2, 43, 2, '#2a143055'); bust(g, 31, H + 1, crew(id, o.off, k), { hold: o.hold, shut: o.shut });
    };
  }
  // for the close-up: his brass badge, her daughter’s picture and the twelfth man’s cap
  const near = {
    billa: F => { F(6, 0, 1, 5, '#2a1430'); F(1, 5, 12, 12, '#8a5a12'); F(0, 7, 14, 8, '#8a5a12'); F(2, 6, 10, 10, '#e0a92e'); F(1, 8, 12, 6, '#e0a92e'); F(3, 6, 6, 1, '#fff0b0'); F(1, 8, 1, 5, '#fff0b0'); F(4, 8, 6, 1, '#7a4a10'); F(6, 9, 2, 5, '#7a4a10'); F(5, 9, 1, 1, '#7a4a10'); F(4, 14, 6, 1, '#7a4a10'); },
    iqra: F => { F(0, 0, 20, 23, '#8a5a12'); F(1, 1, 18, 21, '#ffc21a'); F(3, 3, 14, 17, '#bfe3ea'); F(7, 7, 6, 7, '#c98a5b'); F(5, 4, 10, 4, '#fffaf0'); F(5, 7, 2, 9, '#fffaf0'); F(13, 7, 2, 9, '#fffaf0'); F(8, 10, 1, 1, '#1c1226'); F(11, 10, 1, 1, '#1c1226'); F(9, 12, 2, 1, '#c23a50'); F(4, 15, 12, 5, '#fffaf0'); F(9, 15, 2, 5, '#d8e6ea'); F(6, 15, 1, 3, '#0a6a6c'); F(13, 15, 1, 2, '#0a6a6c'); F(7, 18, 6, 1, '#0a6a6c'); F(12, 17, 2, 2, '#0a6a6c'); },
    topi: F => { F(8, 0, 1, 3, '#2a1430'); F(3, 3, 11, 2, '#1f7a4c'); F(2, 5, 13, 6, '#1f7a4c'); F(2, 5, 2, 6, '#0f5a3a'); F(4, 3, 5, 1, '#5fc08a'); F(8, 4, 1, 7, '#0f5a3a'); F(7, 6, 4, 4, '#ffc21a'); F(8, 7, 1, 2, '#1f7a4c'); F(9, 8, 1, 1, '#1f7a4c'); F(1, 11, 16, 2, '#0f5a3a'); F(3, 13, 13, 1, '#0a4029'); },
  };
  return { WHO, SAY, STANDS, painter, near, W, H };
})();
if (typeof module !== 'undefined') module.exports = Hazri;
