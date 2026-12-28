// Chai Dhaba: a wedding in the mohalla. Who sends the card, what they say, and the pictures: the mehndi, the barat on the road, the walima, the deg on its fire.
const Shadi = (() => {
  const INK = '#2a1430', GOLD = '#ffd21a', RED = '#c4142d', DAY = ['Mehndi', 'Barat', 'Walima'], WHEN = ['after dark', 'this evening', 'at noon'], HAAR = ['#ff9a1f', '#ffc93a', '#ff7a1c'];
  // The daughter's family sends the card. The walima belongs to the boy's side, who have heard about the chai by then.
  const FAM = {
    fitter: { head: 'Ustaad Aslam', job: 'railway fitter', girl: 'Sadia', boy: 'Kashif', look: { skin: '#a96c42', top: '#7fa6c9', mush: true, grey: true }, hint: 'Twenty years on the railway, paid on the first of the month. He can pay what a cup costs.' },
    silai: { head: 'Khala Zubaida', job: 'sews for the whole street', girl: 'Rukhsana', boy: 'Irfan', look: { skin: '#b87848', top: '#b8a0d0', f: true, dup: '#efe7f5' }, hint: 'She has sewn for this street for fifteen years and never sent a bill twice. She does not ask you for less. You can see it.' },
    chawal: { head: 'Haji Basharat', job: 'rice trader', girl: 'Mahnoor', boy: 'Hamza', look: { skin: '#c98a5b', top: '#fffaf0', vest: '#5a2d1c', hat: 3, beard: true, grey: true }, hint: 'He sells rice by the truckload, and eleven cars are parked outside his house already.' },
    munshi: { head: 'Munshi Liaqat', job: 'keeps accounts at the grain market', girl: 'Hina', boy: 'Faisal', look: { skin: '#b87848', top: '#e9e2cf', vest: '#3d4a6b', mush: true, grey: true }, hint: 'Thirty years of other people’s accounts. He knows what a kilo of sugar costs today, and he will tell you.' },
    mistri: { head: 'Mistri Ghulam Rasool', job: 'mason', girl: 'Shazia', boy: 'Waqas', look: { skin: '#8a5a3a', top: '#c9b79a', hat: 2, dup: '#fffaf0', beard: true }, hint: 'He has built half the walls on this road. This month he sold his motorbike.' },
    fauji: { head: 'Subedar Riaz', job: 'retired', girl: 'Ayesha', boy: 'Usman', look: { skin: '#a96c42', top: '#6b7a4a', mush: true, grey: true, hat: 0 }, hint: 'He has a list, a watch and a pension. Hot, and on time, and he is a happy man.' },
  };
  const SAY = [n => `Beti ki mehndi hai aaj. ${n} cup chai ho jaye gi?`, n => `Aaj barat aa rahi hai. ${n} cup ki deg charha dein, ustaad.`, (n, k) => `Larke walay bhi yehi chai maang rahe hain. Walimay ke liye ${n} cup ${k === 'pink' ? 'Kashmiri ' : ''}chai.`], MORE = ['', 'Kal sab chai ka pooch rahe thay. ', 'Barat wale abhi tak chai ki baat kar rahe hain. '];
  const ASK = ['Kind', 'Your price', 'Wedding price'], CARRY = ['No thanks', 'Guddu', 'Two boys'];
  const say = (n, cups, liked, k) => (liked ? MORE[n - 1] : '') + SAY[n - 1](cups, k);
  // the line under the choice
  const WHO = c => [c.liked === -1 ? 'They have asked somebody else.' : 'Say who carries it, and the deg goes on its own fire in the yard. It takes no place at your stove. What goes into it is today’s recipe.', `Guddu takes the deg over on a handcart and pours. For about two hours you serve a quarter fewer people.`, `Two boys from the street carry it for ${c.fee}, and Guddu stays with you.`];
  // how it went
  const RESULT = r => { const f = FAM[r.id], d = DAY[r.n - 1].toLowerCase(), all = r.cups === r.of; return r.bad ? r.cups < r.of * .6 ? [`The ${d} ran out of chai`, `${r.cups} of ${r.of} cups, and the guests were still coming.`] : [`The ${d} left its chai standing`, `Not a cup for guests. ${f.head} will ask somebody else.`]
    : r.good ? [`The ${d} emptied the deg`, `${r.cups} cups, and people asked whose chai it was.`] : [`Chai for the ${d}`, all ? `${r.cups} cups, and nobody said much about it.` : `${r.cups} of ${r.of} cups. The last table went without.`]; };
  // who hears about the price
  const PRICED = { hard: ['You asked for what it cost you, and the whole street knows it.', '', 'They paid it. The street heard what you asked them for.'], fair: ['A kind price, and it was noticed.', '', 'They paid, but they counted it twice.'], rich: ['They would have paid more without looking.', '', ''], careful: ['He checked the sum, and shook your hand.', '', 'He showed your bill to half the grain market.'] };
  const KIND = { fitter: 'fair', silai: 'hard', chawal: 'rich', munshi: 'careful', mistri: 'hard', fauji: 'fair' };
  const priced = (id, ask) => PRICED[KIND[id]][ask];
  // the jantri
  const line = m => ['Mehndi next door.', 'A barat next door.', 'Walima next door.'][m.n - 1], eve = f => `${f.head} has sent a wedding card. The mehndi is tomorrow.`;
  const TALK = [
    [['Mehndi pe ja rahi hoon. Rang dekho!', 'f'], ['Dholki ki awaaz yahan tak aa rahi hai.', ''], ['Peelay kapre dekh ke samajh gaye na? Mehndi hai.', 'f'], ['Ghar mein dholki hai, main yahan bhaag aaya.', 'm']],
    [['Barat do ghante late hai. Hamesha ki tarah.', ''], ['Dulha ghori pe dar raha tha!', ''], ['Barat aane se pehle ek garam cup.', ''], ['Dhol sun ke pair khud chal parte hain.', '']],
    [['Walimay ka khana zyada ho gaya. Ek chai.', ''], ['Dulha dulhan bohat pyare lag rahe thay.', 'f'], ['Raat ki barat, subah ka walima. Neend kahan?', '']],
  ];
  // add(reason, weight, lines). o: m the wedding day, night, deg 1 when today's deg was yours and has gone out
  function talk(add, m, v, o) {
    const L = TALK[m.n - 1].filter(x => !x[1] || x[1] === (v.f ? 'f' : 'm')).map(x => x[0]).filter(t => o.chai || !/chai|cup/i.test(t)); if (!v.trucker && L.length && (m.n === 1 ? o.night : m.n === 2 ? v.t > .3 : v.t > .3 && v.t < .75)) add(['a mehndi next door', 'a barat next door', 'a walima next door'][m.n - 1], 1.7, L);
    if (o.deg && o.chai) add('your deg at the wedding', 1.6, ['Shaadi mein yehi chai thi! Seedha yahan aa gaye.', 'Deg wali chai yahin se gayi thi na?']);
  }
  const KEEPER = ['Beti ki shaadi hai kisi ki. Chai achi honi chahiye.', 'Deg pe nazar rakhna, doodh ubal jata hai.'];

  // ---- pictures
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, R = (c, x, y, w, h, k) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const oval = (c, x, y, rx, ry, k) => { c.fillStyle = k; for (let j = -ry; j <= ry; j++) { const q = Math.round(rx * Math.sqrt(1 - (j / (ry + .5)) ** 2)); c.fillRect(Math.round(x - q), Math.round(y + j), q * 2, 1); } };
  const genda = (c, x, y, i = 0) => { R(c, x, y, 3, 3, HAAR[i % 3]); R(c, x + 1, y + 1, 1, 1, '#fff0a8'); };
  // The groom's white horse with him on it, facing left. x is the horse's chest, y the ground; 38 wide, 46 high. One sheet for each step.
  const horses = [], horse = step => horses[step] || (() => {
    const s = sheet(46, 52), c = s.getContext('2d'), F = (x, y, w, h, k) => R(c, 4 + x, 50 + y, w, h, k), W = '#fff8ec', D = '#d8c8c0', S = '#b8a4a8';
    for (const [x, a, k] of [[6, 1, S], [10, 0, W], [24, 0, S], [28, 1, W]]) { const u = (step + a) % 2; F(x - (u ? 1 : 0), -11, 3, 10 - u * 2, k); F(x - (u ? 1 : 0), -2 - u * 2, 3, 2, INK); }
    F(5, -23, 27, 13, W); F(5, -12, 27, 2, D); F(31, -22, 3, 11, S); F(33, -20, 2, 9, D); F(3, -31, 8, 14, W); F(-2, -35, 10, 7, W); F(-4, -32, 4, 5, W); F(-4, -29, 1, 1, INK); F(0, -33, 1, 1, INK); F(5, -38, 2, 4, D); F(9, -34, 3, 12, D);
    // what the ghori wears: a red cloth with a gold edge, a bridle with a plume
    F(11, -24, 16, 11, RED); F(11, -14, 16, 2, GOLD); for (let i = 0; i < 5; i++) F(12 + i * 3, -12, 1, 2, i % 2 ? '#ff8fb4' : GOLD); for (let i = 0; i < 4; i++) F(13 + i * 4, -20, 2, 2, GOLD); F(-3, -31, 1, 4, RED); F(1, -35, 1, 7, RED); F(4, -29, 2, 10, RED); for (let i = 0; i < 4; i++) genda(c, 4 + 3 + i, 50 - 27 + i * 3, i); F(4, -42, 2, 5, '#ff4f8b'); F(3, -43, 4, 2, GOLD);
    // him: cream sherwani, red pag, and the sehra hanging over his face
    F(14, -39, 9, 16, INK); F(15, -38, 7, 15, '#fff3dc'); F(15, -38, 2, 15, '#e0cfae'); F(18, -37, 1, 10, GOLD); F(12, -34, 4, 2, '#fff3dc'); F(11, -33, 2, 2, '#c98a5b'); F(16, -24, 4, 9, '#f3e3c4'); F(15, -15, 5, 2, '#8a4a2c'); F(15, -46, 7, 8, '#c98a5b'); F(14, -50, 9, 5, RED); F(14, -50, 7, 1, '#ff6f7f'); F(21, -48, 3, 9, RED); F(15, -51, 3, 2, GOLD); for (let i = 0; i < 4; i++) F(13 + i * 2, -45, 1, 9 + i % 2, i % 2 ? '#ffffff' : GOLD); F(13, -46, 8, 1, GOLD);
    return horses[step] = s;
  })();
  const DHOL = [{ skin: '#a96c42', top: '#fff3df', vest: RED, mush: true, hat: 2, dup: GOLD }, { skin: '#b87848', top: '#fff3df', vest: '#1f7f4a', mush: true, hat: 2, dup: '#ff8a1c' }], BAND = { skin: '#b87848', top: '#c4142d', shal: '#fffaf0', hat: 3, mush: true }, BARATI = [{ skin: '#c98a5b', top: '#fffaf0', vest: '#5a2d1c', hat: 0, mush: true }, { skin: '#a96c42', top: '#2f8fb0', hat: 0 }, { skin: '#d9a070', top: '#e8b93c', f: true, dup: '#c4142d' }, { skin: '#b87848', top: '#8e2a8a', f: true, dup: GOLD }, { skin: '#c98a5b', top: '#ff8fb4', f: true, dup: '#2fa39a' }];
  function drum(g, x, y, n, d, still) { const b = still ? 0 : Math.floor(n * 9) % 2; R(g, x - 7, y - 14, 13, 8, INK); R(g, x - 6, y - 13, 11, 6, '#a5432c'); R(g, x - 6, y - 13, 2, 6, '#f3ead6'); R(g, x + 3, y - 13, 2, 6, '#f3ead6'); R(g, x - 3, y - 13, 1, 6, GOLD); R(g, x, y - 13, 1, 6, GOLD); R(g, x - 9, y - 14 + b * 3, 3, 1, '#5d3318'); R(g, x + 5, y - 11 - b * 3, 3, 1, '#5d3318'); if (b) { R(g, x - 10, y - 18, 1, 2, '#ffffff'); R(g, x + 8, y - 17, 1, 2, '#ffffff'); } }
  function horn(g, x, y, n) { const u = Math.floor(n * 4) % 2; R(g, x - 9, y - 19 - u, 7, 2, '#e8b93c'); R(g, x - 12, y - 21 - u, 3, 6, '#e8b93c'); R(g, x - 12, y - 21 - u, 1, 6, '#fff3b0'); }
  // the men with the gas lamps, who walk along so that everybody can see the groom
  const lamps = (x, wide) => [x + 22, x + Math.min(wide - 26, 134)];
  // The barat. x is where its first drummer stands, y the ground, all of them facing left. It walks (walk) or it stands and dances. wide: how much room there is.
  function barat(T, x, y, o) {
    const { g, now: n, moving, person } = T, st = !moving, hop = i => st ? 0 : Math.round(Math.abs(Math.sin(n * 5.2 + i * 1.7)) * 3), step = o.walk ? n : 0, many = o.wide > 210 ? 3 : o.wide > 150 ? 2 : 1; let X = x;
    const one = (k, dy, look, p) => person(g, k, y + dy, look, { dir: -1, walk: step, ...p });
    // behind, the people who only walk along
    for (let i = 0; i < 2 + many; i++) one(x + 26 + i * 16, -5, BARATI[(i * 2 + 1) % 5], {});
    for (let i = 0; i < Math.min(2, many); i++) { one(X, 0, DHOL[i], {}); drum(g, X, y, n + i * .3, -1, st); X += 15; }
    for (let i = 0; i < 1 + many; i++) { const u = hop(i); one(X + (st ? 0 : Math.round(Math.sin(n * 2.1 + i * 2) * 3)), 3 - u, BARATI[(i + (i > 1 ? 1 : 0)) % 5], { raise: true, dir: Math.sin(n * 1.7 + i * 2.3) > 0 ? 1 : -1, walk: st ? 0 : n + i }); X += 14; }
    // notes over the dancers, and the children who are after them
    if (!st && !o.walk) for (let i = 0; i < 7; i++) { const a = (n * .45 + i * .37) % 1; R(g, X - 44 + (i * 17) % 40 + Math.sin(n * 3 + i * 2) * 4, y - 34 + a * 32, 3, 2, i % 3 ? '#8fc84a' : '#ff8fb4'); }
    X += 4; g.fillStyle = 'rgba(42,20,48,.3)'; g.fillRect(X - 2, y - 1, 38, 3); g.drawImage(horse(o.walk ? Math.floor(n * 4) % 2 : 0), X - 4, y - 50 + (o.walk && !st ? Math.floor(n * 8) % 2 : 0)); X += 45;
    for (const q of lamps(x, o.wide)) { R(g, q, y - 38, 1, 36, '#5a4a52'); R(g, q - 2, y - 44, 5, 6, INK); R(g, q - 1, y - 43, 3, 4, '#fff6c8'); R(g, q - 1, y - 46, 3, 2, '#c9d2da'); }
    for (let i = 0; i < many; i++) { one(X, 1, BAND, {}); if (i < 2) horn(g, X, y + 1, n + i * .5); X += 13; } return X - x;
  }
  // The girls who bring the mehndi, with candles on their plates. 4 or 5 in a row, facing left.
  const GIRLS = ['#ffc93a', '#8fc84a', '#ffd21a', '#ff9a1f', '#5fae4a'].map((top, i) => ({ skin: ['#c98a5b', '#b87848', '#d9a070'][i % 3], top, f: true, dup: ['#ff4f8b', '#ffd21a', '#c4142d', '#8fc84a', '#ff8fb4'][i] }));
  function mehndi(T, x, y, o) { const { g, now: n, person } = T; for (let i = 0; i < (o.wide > 170 ? 5 : 4); i++) { const X = x + i * 15, Y = y + i % 2 * 2; person(g, X, Y, GIRLS[i], { dir: -1, walk: o.walk ? n + i * .2 : 0 }); R(g, X - 11, Y - 14, 9, 2, '#e8b93c'); R(g, X - 10, Y - 15, 7, 1, '#4f7a2f'); for (const q of [0, 3, 6]) { R(g, X - 10 + q, Y - 17, 1, 2, '#fff8ec'); R(g, X - 10 + q, Y - 19 + (Math.floor(n * 6 + q + i) % 2), 1, 2, '#ffb43a'); } } }
  // the deg on three bricks with wood under it. 24 wide, 22 high
  function deg(T, x, y, o = {}) {
    const { g, now: n, moving } = T, f = moving ? Math.floor(n * 7) % 3 : 0; g.fillStyle = 'rgba(42,20,48,.3)'; g.fillRect(x - 1, y - 1, 27, 3); for (const X of [1, 11, 20]) { R(g, x + X, y - 5, 4, 5, '#a5432c'); R(g, x + X, y - 5, 4, 1, '#d97b48'); } R(g, x - 3, y - 2, 10, 2, '#7a4a28'); R(g, x + 17, y - 2, 11, 2, '#8a5229');
    for (let i = 0; i < 5; i++) { const h = 3 + (i * 2 + f) % 4; R(g, x + 5 + i * 3, y - 1 - h, 2, h, '#ff8a1c'); R(g, x + 5 + i * 3, y - 1 - h + 2, 1, h - 2, '#ffe06b'); }
    for (let j = 0; j < 12; j++) { const w = [16, 20, 22, 24, 24, 24, 24, 24, 22, 20, 18, 14][j]; R(g, x + 12 - w / 2, y - 18 + j, w, 1, j > 8 ? '#3a3440' : '#c9d2da'); R(g, x + 12 - w / 2, y - 18 + j, 3, 1, j > 8 ? '#2a2430' : '#8d9da7'); if (j > 1 && j < 8) R(g, x + 9 + w / 2 - 2, y - 18 + j, 2, 1, '#ffffff'); }
    R(g, x + 1, y - 21, 22, 3, INK); R(g, x + 2, y - 20, 20, 2, '#aebbc3'); R(g, x + 10, y - 23, 4, 2, '#8d9da7'); R(g, x + 5, y - 18, 14, 2, RED); R(g, x + 7, y - 16, 3, 2, RED); if (moving) for (let i = 0; i < 4; i++) { const a = (n * .5 + i * .25) % 1; g.fillStyle = `rgba(255,255,255,${.5 * (1 - a)})`; g.fillRect(Math.round(x + 7 + i * 3 + Math.sin(n * 2 + i) * 2), Math.round(y - 23 - a * 14), 2, 2); }
  }
  // Guddu's way of doing it: the deg on a handcart, in front of him
  function cart(T, x, y, full) { const { g, now: n } = T, u = Math.floor(n * 7) % 2; g.fillStyle = 'rgba(42,20,48,.3)'; g.fillRect(x - 11, y - 1, 24, 2); for (const X of [-6, 7]) { oval(g, x + X, y - 4, 3, 3, INK); R(g, x + X - 1, y - 5, 2, 2, u ? '#c9d2da' : '#8d9da7'); } R(g, x - 11, y - 10, 24, 2, '#a86c38'); R(g, x - 11, y - 10, 24, 1, '#d9a05a'); R(g, x + 13, y - 13, 5, 1, '#8a5229'); R(g, x + 12, y - 13, 1, 4, '#8a5229'); const Y = y - 10 - (u && full ? 1 : 0); R(g, x - 7, Y - 9, 16, 9, '#c9d2da'); R(g, x - 7, Y - 9, 2, 9, '#8d9da7'); R(g, x - 8, Y - 10, 18, 2, '#aebbc3'); R(g, x - 5, Y - 8, 12, 2, full ? RED : '#8d9da7'); }
  // two boys with the deg between them on a pole, walking left
  const LADS = [{ skin: '#b87848', top: '#5d8a62', hat: 0 }, { skin: '#c98a5b', top: '#e2a23b', hat: 0 }];
  function lads(T, x, y) { const { g, now: n, person } = T; person(g, x, y, LADS[0], { dir: -1, walk: n }); person(g, x + 26, y, LADS[1], { dir: -1, walk: n + .3 }); const u = Math.floor(n * 7) % 2; R(g, x - 3, y - 18 + u, 33, 1, '#8a5229'); R(g, x + 9, y - 17 + u, 1, 4, '#5d3318'); R(g, x + 16, y - 17 + u, 1, 4, '#5d3318'); R(g, x + 6, y - 14 + u, 14, 9, '#c9d2da'); R(g, x + 7, y - 5 + u, 12, 1, '#8d9da7'); R(g, x + 5, y - 15 + u, 16, 2, '#aebbc3'); R(g, x + 6, y - 14 + u, 2, 9, '#8d9da7'); R(g, x + 8, y - 13 + u, 10, 2, RED); }

  // ---- the card, one picture for each day, 168 by 72
  const PW = 168, PH = 72, T0 = (c, now, person) => ({ g: c, now, moving: true, person });
  function scene(c, n, now, person) {
    const night = n < 3, sky = night ? ['#1d1748', '#33285e', '#5a3a6e'] : ['#7fbdea', '#a5d3ef', '#dcecf0']; for (let i = 0; i < 3; i++) R(c, 0, i * 17, PW, 17, sky[i]); if (night) for (let i = 0; i < 16; i++) R(c, (i * 37 + 9) % PW, 3 + (i * 13) % 30, 1, 1, '#ffffff'); R(c, 0, 50, PW, 22, night ? '#6e4f42' : '#d0a468'); R(c, 0, 50, PW, 1, night ? '#8a6652' : '#e6c078');
    // the house, with lights down its front
    R(c, 6, 14, 52, 37, night ? '#8a5a6a' : '#e8b898'); R(c, 6, 12, 52, 3, night ? '#a87a80' : '#f6d6b8'); for (const x of [13, 29, 45]) { R(c, x, 21, 8, 10, INK); R(c, x + 1, 22, 6, 8, night ? '#ffc45a' : '#5fa0b8'); R(c, x + 3, 22, 1, 8, INK); } R(c, 26, 35, 13, 16, INK); R(c, 27, 36, 11, 15, '#1f7a6a'); for (let i = 0; i < 9; i++) for (let j = 0; j < 7 - i % 3; j++) { const on = (i + j + Math.floor(now * 2)) % 3; R(c, 8 + i * 6, 16 + j * 4, 1, 1, on ? ['#ffd84a', '#ff8fb4', '#7fe0d0'][(i + j) % 3] : '#5a4460'); }
    // the shamiana
    for (let i = 0; i < 96; i += 6) R(c, 68 + i, 22, 6, 29, i / 6 % 2 ? '#c4263f' : '#e8a93c'); for (let i = 0; i < 100; i += 5) { R(c, 66 + i, 18, 5, 5, i / 5 % 2 ? GOLD : '#fffaf0'); R(c, 67 + i, 23, 3, 2, i / 5 % 2 ? GOLD : '#fffaf0'); } for (let i = 0; i < 25; i++) genda(c, 66 + i * 4, 15 + Math.round(3 * Math.sin(i / 24 * Math.PI * 3)), i);
    if (n === 1) { // the big plate of mehndi, leaves and candles
      oval(c, 116, 56, 34, 9, INK); oval(c, 116, 55, 33, 8, '#e8b93c'); oval(c, 116, 54, 29, 6, '#4f7a2f'); for (let i = 0; i < 7; i++) genda(c, 90 + i * 8, 50 + Math.round(5 * Math.sin(i / 6 * Math.PI)), i); oval(c, 116, 51, 12, 5, '#6b8f3a'); for (const [x, h] of [[95, 9], [106, 13], [126, 13], [137, 9]]) { R(c, x, 52 - h, 3, h, '#fff8ec'); R(c, x + 2, 52 - h, 1, h, '#e8d8c0'); const f = Math.floor(now * 6 + x) % 2; R(c, x + 1, 48 - h + f, 1, 3, '#ffb43a'); c.fillStyle = 'rgba(255,200,90,.16)'; c.fillRect(x - 5, 43 - h, 13, 12); } person(c, 74, 66, GIRLS[0], { dir: 1 }); person(c, 158, 66, GIRLS[1], { dir: -1 }); person(c, 48, 67, GIRLS[4], { dir: 1, raise: Math.sin(now * 3) > 0 });
    } else if (n === 2) { const T = T0(c, now, person); barat(T, 20, 67, { wide: 151 }); }
    else { // the two of them on the stage
      R(c, 84, 46, 64, 12, '#8e1a3c'); R(c, 84, 46, 64, 1, GOLD); R(c, 92, 30, 48, 17, INK); R(c, 93, 31, 46, 15, '#e8b93c'); R(c, 95, 33, 42, 13, RED); for (const x of [97, 107, 117, 127]) R(c, x, 35, 7, 6, '#e23a56'); person(c, 108, 52, { skin: '#c98a5b', top: '#fff3dc', vest: '#3a2a4a', hat: 0, mush: true }, { dir: 1, sit: true }); person(c, 123, 52, { skin: '#d9a070', top: '#e88aa8', f: true, dup: '#ffd7e2' }, { dir: -1, sit: true }); for (let i = 0; i < 9; i++) genda(c, 84 + i * 8, 57, i); person(c, 72, 67, BARATI[0], { dir: 1, hold: 'chai' }); person(c, 156, 67, BARATI[4], { dir: -1, hold: 'chai' }); person(c, 40, 67, BARATI[3], { dir: 1 }); }
    // a gold edge with paisley corners
    for (const [x, y, w, h] of [[0, 0, PW, 2], [0, PH - 2, PW, 2], [0, 0, 2, PH], [PW - 2, 0, 2, PH]]) R(c, x, y, w, h, '#e9b62f'); for (const [x, y] of [[2, 2], [PW - 8, 2], [2, PH - 8], [PW - 8, PH - 8]]) { R(c, x, y, 6, 6, RED); genda(c, x + 1, y + 1, 1); }
  }
  // icons: the card, and the deg
  function icons(I, { icon }) {
    I.shadi = icon(20, 20, c => { R(c, 3, 1, 14, 18, '#8c0f26'); R(c, 4, 2, 12, 16, RED); for (let i = 0; i < 6; i++) { R(c, 4 + i * 2, 2, 1, 1, GOLD); R(c, 4 + i * 2, 17, 1, 1, GOLD); } R(c, 5, 4, 10, 12, '#ffe9b0'); R(c, 6, 5, 8, 10, '#fff8ec'); R(c, 9, 6, 2, 3, '#ff4f8b'); R(c, 8, 7, 4, 1, '#ff4f8b'); R(c, 7, 11, 6, 1, '#c8803c'); R(c, 8, 13, 4, 1, '#c8803c'); });
    I.deg = icon(20, 20, c => { R(c, 5, 1, 1, 2, '#ffffff'); R(c, 10, 0, 1, 2, '#ffffff'); R(c, 2, 5, 16, 2, '#aebbc3'); R(c, 8, 3, 4, 2, '#8d9da7'); R(c, 2, 7, 16, 7, '#c9d2da'); R(c, 3, 14, 14, 1, '#8d9da7'); R(c, 2, 7, 2, 7, '#8d9da7'); R(c, 5, 8, 10, 2, RED); for (const x of [5, 9, 13]) { R(c, x, 16, 2, 3, '#ff8a1c'); R(c, x, 18, 1, 1, '#ffe06b'); } R(c, 2, 19, 16, 1, '#7a4a28'); });
  }
  // for the close-up: the sehra, 15 by 28, hung on the wall
  const near = { sehra: F => { F(1, 0, 13, 4, RED); F(1, 0, 13, 1, '#ff6f7f'); F(2, 3, 11, 2, GOLD); F(6, 1, 3, 3, GOLD); F(7, 2, 1, 1, '#ffffff'); for (let i = 0; i < 5; i++) { const X = 1 + i * 3 - (i > 3 ? 1 : 0), h = [19, 16, 19, 16, 19][i]; F(X, 5, 2, h, '#f0c040'); for (let j = 0; j < h - 2; j += 3) F(X, 5 + j, 2, 2, (i + j / 3) % 3 === 0 ? '#e23a56' : '#fffaf0'); F(X, 5 + h - 2, 2, 2, RED); F(X, 5 + h, 1, 1, GOLD); } } };
  return { FAM, DAY, WHEN, ASK, CARRY, WHO, RESULT, priced, say, line, eve, talk, KEEPER, barat, lamps, mehndi, deg, cart, lads, scene, icons, near, PW, PH };
})();
if (typeof module !== 'undefined') module.exports = Shadi;
