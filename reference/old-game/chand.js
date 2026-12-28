// Chai Dhaba: Ramzan and Eid in Lalamusa, in words and pictures. The hours and the numbers are in sim.js (FEAST).
// Everything said here about people is said with respect: nobody is seen eating before the azan of maghrib.
const Chand = (() => {
  const NTH = ['', 'First', 'Second', 'Third'], bucks = v => 'Rs ' + Math.round(v).toLocaleString('en-US');
  // one line for the plan. m: { id, n }. c.nagha, c.pays (the bazaar pays today)
  const plan = (m, c = {}) => m.id === 'ramzan' ? 'A rush at iftar, quiet at tarawih, busy again for sehri.' + (c.nagha ? ' No butcher opens today.' : c.pays ? ' The bazaar pays its khata tonight.' : '')
    : m.id === 'chand' ? 'After iftar everybody looks for the moon, and then the bazaar is full until late. No sehri crowd tonight.'
    : (m.n === 1 ? 'A slow morning after the Eid prayers, then families in new clothes all day.' : m.n === 2 ? 'Everybody visits everybody, and stops here on the way.' : 'One more day out before work begins again.') + (c.nagha ? ' No butcher opens today.' : '');
  const name = m => m.id === 'ramzan' ? ['Ramzan', `day ${m.n} of 7`] : m.id === 'chand' ? ['Chand raat', 'the last roza'] : [`${NTH[m.n]} day of Eid`, 'Eid ul-Fitr'];
  // the card on the first day of each
  const card = (m, c = {}) => m.id === 'ramzan' ? ['Ramzan Mubarak', 'For a week nobody eats or drinks outside while the sun is up. So you open in the late afternoon and close when sehri is over. People buy iftari to take home, or sit down with it at the azan. They go to tarawih, come back for chai, and return before dawn for sehri. Iftari is on your menu now.' + (c.season ? ` ${c.season} has come too: see the jantri.` : '')]
    : m.id === 'chand' ? ['Chand raat', 'The last roza. If the moon is seen after iftar, tomorrow is Eid. Then the whole town comes out for bangles, mehndi and the suit the tailor promised, and they all want chai.']
    : m.n === 1 ? ['Eid Mubarak!', 'Three days of new clothes and open hands. People tip half as much again. Sewaiyan are on your menu. The shops of the bazaar are shut, so no trays go out.' + (c.gave ? ` You gave away ${c.gave} plates of iftari, and people have not forgotten: ${c.back}% more of them come these three days.` : '')] : null;
  const eve = n => n === 1 ? 'Ramzan begins tomorrow.' : `Ramzan begins in ${n} days.`;
  // the hours of a night in Ramzan, for the jantri
  const NIGHT = [['Asr', 'You open. People buy iftari to take home.', 0, 2], ['Iftar', 'The azan. Everybody opens the fast at the same moment.', 2, 4], ['Tarawih', 'The town is at prayers. Then chai, and long talks.', 4, 10], ['Sehri', 'The dhol wakes the town. Parathay, dahi and chai before dawn.', 10, 12]],
    MOONLIT = [NIGHT[0], NIGHT[1], ['Chand raat', 'The moon has been seen, and the bazaar stays open.', 4, 12]];
  const night = m => m.id === 'chand' ? MOONLIT : NIGHT;

  // when the people from the khata and the shops of the bazaar come in Ramzan
  const WHEN = { master: 'In Ramzan he comes after tarawih', amma: 'In Ramzan she comes right after iftar', painter: 'In Ramzan he comes late, when the paint dries slowly', shabana: 'In Ramzan she comes after iftar', gul: 'In Ramzan he stops for sehri', bilal: 'In Ramzan he comes for sehri, with his book', darzi: 'late in the evening, with Eid suits up to the ceiling', hajjam: 'after tarawih', station: 'after iftar', adda: 'around midnight' };

  // The town's own clock runs on through the evening while the dhaba keeps the hours of Ramzan: asr is about 6.3 on it, sunset 7.65, night from 9.
  const CLOCK = [[0, 6.3], [2, 7.65], [4, 8.95], [5, 9.3], [7, 9.55], [8, 9.8], [10, 10.3], [12, 11.8]], SUN = [[0, .5], [2, .745], [2.6, .82], [3.2, .9], [4, 1], [12, 1]];
  const along = (T, h) => { for (let i = 1; i < T.length; i++) if (h <= T[i][0]) { const [a, x] = T[i - 1], [b, y] = T[i]; return x + (y - x) * Math.max(0, h - a) / (b - a); } return T[T.length - 1][1]; }, clock = h => along(CLOCK, h), sun = h => along(SUN, h);
  const AZAN = [2, 3.7, 11.8];
  // the week of Ramzan in the jantri: what is different from one night to the next
  const DAYS = {
    peer: () => 'The first roza.', mangal: c => `Gosht ka nagha: no butcher opens today or tomorrow.${c.meat ? ' A dish with meat is worth more.' : ''}`, budh: () => 'The second day of the nagha.',
    jumerat: c => `People give with an open hand: they tip half as much again.${c.owed ? ' The bazaar pays what is in its khata.' : ''}`, juma: () => 'Juma prayers are over before you open.', hafta: () => 'The bazaar is busy with Eid shopping already.',
    itwaar: () => 'The last roza, and then Chand raat: the whole town is out until late. Dry goods are cheaper too.',
  };
  const day = (id, c = {}) => DAYS[id](c);
  // the line on the page of the year. to: days until the next Ramzan
  const yearly = (m, to, day) => m && m.id === 'eid' ? `It is Eid. The next Ramzan begins in ${to} days, one season earlier than this one.` : m ? `It is Ramzan. Eid is ${m.id === 'chand' ? 'tomorrow' : `in ${8 - m.n} days`}.` : `Ramzan begins ${to === 1 ? 'tomorrow' : `in ${to} days`}, on day ${day + to}. A week later it is Eid. It comes one season earlier every time.`;

  // ---- what people say
  const SAY = {
    home: ['Do plate bandh do, azan hone wali hai!', 'Shopper mein daal do, bachay intezar mein hain.', 'Aaj iftari yahin se. Ghar pe sab thak gaye.', 'Yeh khushbu roza mein imtehan hai!', 'Aaj azan kitne baje hai?', 'Jaldi karo ustaad, ghar pohanchna hai.'],
    iftar: ['Bismillah. Pehle khajoor.', 'Shukar Alhamdulillah.', 'Sharbat ka pehla ghoont, jaan aa gayi!', 'Sara din isi ka intezar tha.', 'Musafir hoon, roza yahin khul gaya.'],
    after: ['Iftari ke baad chai. Ab sar dard gaya.', 'Sara din chai yaad aati rahi!', 'Roze mein bas chai ki kami lagti hai.'],
    tarawih: ['Tarawih parh ke seedha yahan.', 'Aaj qari sahib ne lambi parhai.', 'Ramzan ki raatein, kya raunaq hai!', 'Sehri tak yahin baithte hain.'],
    sehri: ['Sehri mein kitna waqt reh gaya?', 'Dhol wale ne uthaya, warna so jate.', 'Azan se pehle ek cup aur!', 'Kal lamba din hai, pani bhi dena.'],
    chand: ['Chand nazar aa gaya!', 'Kal Eid hai! Mubarak ho.', 'Darzi ne abhi tak suit nahi diya!', 'Choorian lene nikle the, chai yaad aa gayi.', 'Mehndi abhi geeli hai, cup pakra do.'],
    look: ['Chand nikla kya? Kuch nazar nahi aata.', 'Sab chhat pe khare hain, chand dhoond rahe hain.'],
    eid: ['Eid Mubarak, ustaad!', 'Aap ko bhi Eid Mubarak!', 'Naye kapray hain, chai sambhal ke dena.', 'Eid pe bhi dhaba khula? Shabaash.'],
    kids: ['Bachay Eidi gin rahe hain, chup hain shukar hai.', 'Pehle Eidi, phir sewaiyan!'],
    back: ['Ramzan mein yahin iftar kiya tha. Yaad hai?', 'Aap ke dastarkhwan pe {baitha tha|baithi thi}. Aaj paise de ke {piyun ga|piyun gi}.'],
    keeper: ['Ramzan Mubarak, ustaad! Khajoor dekho, taazi hai.', 'Iftari ka saman yahin hai: khajoor, phal, sharbat.'], keeperEid: ['Eid Mubarak! Aaj bas thori der khula hoon.', 'Eid Mubarak, ustaad! Sewaiyan chahiye?'],
  };
  // lines that belong to an ordinary day and are never true at night in Ramzan
  const NOT = /subah|shaam|dopahar|dhoop|din theek|kaam se|chhaon|nashta|din bhar/i, DARK = /dhoop|chhaon|din theek/i,
    EARLY = /chai|cup|karak|chakh|\bpi\b|munh|aadha chhor/i, // nobody has eaten or drunk anything before the azan
    CARRY = /^(weather|on the road|parking|event|Guddu|famous|Lahore)/; // and what somebody who takes iftari home may talk about
  // add: from talk.js. v: the visitor, h: the hour, c: the day
  function talk(add, m, v, h, { chai, back }) {
    if (m.id === 'eid') { add('Eid', 2.6, SAY.eid); if (v.size) add('Eid with children', 2.2, SAY.kids); if (back) add('sat at the free table', 1.6, SAY.back); return; }
    if (h >= 2 && h < 3 && v.got === 'iftari') add('iftar', 3, SAY.iftar); if (h >= 3 && h < 5 && chai) add('chai after iftar', 2, SAY.after);
    if (m.id === 'chand') { if (h >= 2 && h < 2.7) add('looking for the moon', 2.5, SAY.look); if (h >= 2.7) add('Chand raat', 3, SAY.chand); return; }
    if (h >= 5 && h < 9) add('after tarawih', 2, SAY.tarawih); if (h >= 10) add('sehri', 2.8, SAY.sehri);
  }

  // ---- pictures. T: { R, oval, mix, g, now, moving, person, C }
  // small lights along the minarets and the dome, as every mosque has in these weeks
  function mosque(T, x, b, dark) {
    const { R, now, moving } = T, K = ['#7dff9a', '#fff3b0', '#7dff9a', '#ffd21a']; if (dark < .05) return;
    const dot = (X, Y, i) => { const on = !moving || Math.sin(now * 2.2 + i * 1.3) > -.55; if (on) R(T.g, X, Y, 1, 1, K[i % 4]); };
    for (let j = 0; j < 13; j++) for (const [i, X] of [[0, -1], [1, 5], [2, 39], [3, 45]]) dot(x + X, b - 6 - j * 4, i + j); // both towers
    for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; dot(Math.round(x + 23 - Math.cos(a) * 11), Math.round(b - 41 - Math.sin(a) * 13), i); } // the dome
  }
  // a wire across the yard with paper moons and stars
  function wire(T, x0, y0, x1, y1, dark) {
    const { R, g, now, moving } = T, n = Math.max(5, Math.round((x1 - x0) / 13)), at = k => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * 6]; for (let i = 0; i <= (x1 - x0); i += 2) { const [X, Y] = at(i / (x1 - x0)); R(g, X, Y, 1, 1, '#4a3550'); }
    for (let i = 1; i < n; i++) { const [X, Y] = at(i / n), x = Math.round(X), y = Math.round(Y + 1 + (moving ? Math.sin(now * 1.4 + i) * .6 : 0)), k = ['#ffd21a', '#7dff9a', '#ff8fb4', '#fffaf0'][i % 4];
      if (i % 2) { R(g, x, y, 3, 1, k); R(g, x - 1, y + 1, 2, 3, k); R(g, x, y + 4, 3, 1, k); } else { R(g, x, y, 1, 5, k); R(g, x - 2, y + 2, 5, 1, k); R(g, x - 1, y + 1, 3, 3, k); }
      if (dark > .1) { g.fillStyle = `rgba(255,214,120,${dark * .35})`; g.fillRect(x - 3, y - 2, 7, 9); } }
  }
  // The free table: a cloth on the ground with a plate for everybody. fill: how many have sat down, of n. ate: from 0 before the azan to 1 when the plates are empty.
  const SITS = [['#fffaf0', 3, 1], ['#c98f4e', 1, 1], ['#7fa6c9', 0, 0], ['#5d8a62', 2, 1], ['#e9e2cf', 3, 0], ['#6d7886', 1, 1], ['#b9a5d6', 0, 0], ['#d5c7a1', 2, 1], ['#fffaf0', 0, 0], ['#8c5a3a', 1, 1]];
  let men = null;
  function table(T, x, y, n, fill, ate, room, row) {
    const { R, g, C, now, moving, person } = T; men = men || SITS.map(([top, hat, beard], i) => ({ skin: C.skin[i % 4], top, hat, dup: [C.gold, C.pink, C.teal, '#fffaf0'][i % 4], beard: !!beard, grey: i % 5 === 0, mush: true }));
    // they sit side by side behind the cloth, and whoever does not fit there sits in front of it (row: there is room for one row only)
    const back = Math.min(n, Math.max(4, Math.floor((room - 8) / 9))), w = back * 9 + 6, step = (w - 12) / Math.max(1, Math.min(back, n - back));
    const seat = (i, X, Y) => { if (i >= fill) return; const k = men[(i * 3 + (i >= back ? 5 : 0)) % 10], sip = ate > 0 && ate < 1 && moving && Math.sin(now * 1.1 + i * 2.1) > .5; g.save(); g.beginPath(); g.rect(X - 14, Y - 40, 30, 40); g.clip(); person(g, X, Y + 6, k, { dir: i % 2 ? -1 : 1, hold: ate > 0 && ate < 1 && i % 2 ? 'sharbat' : null, raise: sip }); g.restore(); R(g, X - 5, Y - 1, 10, 2, k.top); R(g, X - 5, Y, 10, 1, 'rgba(42,20,72,.35)'); };
    for (let i = 0; i < back; i++) seat(i, x + 7 + i * 9, y);
    R(g, x, y, w, 7, '#c4142d'); R(g, x, y, w, 1, '#ff8fb4'); R(g, x, y + 6, w, 1, '#8c0f26'); for (let i = 0; i < w - 2; i += 6) R(g, x + i + 1, y + 5, 2, 1, C.gold);
    for (let i = 0; i < back; i++) { const X = x + 5 + i * 9; R(g, X, y + 2, 5, 2, '#fff8ec'); if (ate < 1) { R(g, X + 1, y + 1, 3, 2, i % 3 ? '#f0a02c' : '#77b045'); R(g, X - 2, y + 1, 1, 3, '#e0264e'); } }
    if (!row) for (let i = back; i < Math.min(n, back * 2); i++) seat(i, Math.round(x + 6 + (i - back + .5) * step), y + 15);
  }
  // the man with the balloons, on the days of Eid
  function balloons(T, x, y, dir, walk) {
    const { R, oval, g, C, now, moving, person } = T, K = [C.pink, '#ffd21a', '#3fae5c', '#2f6fc4', C.red, '#8e5bd0', '#ff8a1c', '#7fd4ff']; R(g, x + dir * 6, y - 34, 1, 26, C.lwood);
    K.forEach((k, i) => { const a = x + dir * 6 + [-7, 0, 7, -10, 9, -4, 4, 0][i] + (moving ? Math.round(Math.sin(now * 1.3 + i) * 1.2) : 0), b = y - [40, 45, 41, 34, 34, 49, 50, 37][i]; oval(g, a, b, 3, 4, k); R(g, a - 1, b - 2, 1, 1, '#ffffff'); });
    person(g, x, y, balloons.who = balloons.who || { skin: C.skin[1], top: '#fffaf0', hat: 3, dup: C.gold, beard: true, grey: true }, { dir, walk });
  }
  // children with sparklers
  function sparks(T, x, y, seed) { const { R, g, now, moving } = T, m = moving ? now : 0; for (let i = 0; i < 9; i++) { const a = (i * 2.4 + Math.floor(m * 12) * 1.7 + seed) % 6.28, r = 1 + (i * 7 + Math.floor(m * 12)) % 5; R(g, x + Math.cos(a) * r, y + Math.sin(a) * r, 1, 1, i % 3 ? '#fff3b0' : '#ffb52e'); } R(g, x, y, 1, 1, '#ffffff'); }

  function icons(I, { icon, R, C, disc, oval, plate }) {
    I.chand = icon(24, 24, c => { R(c, 0, 0, 24, 24, '#1c1226'); R(c, 1, 1, 22, 22, '#17407a'); R(c, 1, 14, 22, 9, '#0f7a58'); R(c, 1, 14, 22, 1, '#3fae7c'); disc(c, 10, 9, 6, '#fff3c4'); disc(c, 13, 8, 5, '#17407a'); R(c, 16, 6, 1, 5, '#fffaf0'); R(c, 14, 8, 5, 1, '#fffaf0'); R(c, 15, 7, 3, 3, '#fffaf0'); R(c, 4, 15, 2, 8, '#fffaf0'); R(c, 4, 13, 2, 2, C.gold); R(c, 18, 15, 2, 8, '#fffaf0'); R(c, 18, 13, 2, 2, C.gold); disc(c, 12, 20, 4, '#7dd8a8'); R(c, 7, 20, 10, 3, '#fffaf0'); });
    I.iftari = icon(20, 20, c => { oval(c, 9, 14, 9, 4, '#c9d5dc'); oval(c, 9, 13, 9, 4, '#fff8ec'); for (const x of [2, 5, 8]) { R(c, x, 13, 2, 3, '#5a2a18'); R(c, x, 13, 1, 1, '#a8622a'); } for (const [x, y] of [[4, 9], [8, 8], [7, 11]]) { disc(c, x + 1, y + 1, 2, '#c8741c'); R(c, x, y, 2, 1, '#ffc860'); } for (const [x, y, k] of [[11, 11, '#e8453c'], [13, 12, '#ffd21a'], [11, 14, '#77b045'], [14, 14, '#fff3b0']]) R(c, x, y, 2, 2, k); R(c, 14, 1, 5, 10, '#eefaf8'); R(c, 15, 3, 3, 7, '#e0264e'); R(c, 15, 3, 1, 7, '#ff8fa8'); });
    I.sewaiyan = icon(20, 20, c => { R(c, 2, 8, 16, 7, '#7fb4d8'); R(c, 4, 15, 12, 2, '#5a86a0'); R(c, 7, 17, 6, 1, '#5a86a0'); R(c, 2, 8, 16, 1, '#d4ecf6'); oval(c, 10, 7, 8, 3, '#fff3d8'); for (let i = 0; i < 6; i++) R(c, 4 + i * 2, 5 + i % 3, 3, 1, '#e8b765'); for (const [x, y, k] of [[6, 5, '#77b045'], [11, 5, '#c97b4a'], [14, 7, '#77b045'], [9, 8, '#c97b4a']]) R(c, x, y, 2, 1, k); R(c, 5, 11, 10, 1, '#fffaf0'); });
    I.khajoor = icon(12, 12, c => { for (const [x, y] of [[1, 5], [5, 2], [7, 7]]) { R(c, x, y + 1, 4, 3, '#6b3218'); R(c, x + 1, y, 2, 5, '#6b3218'); R(c, x + 1, y + 1, 1, 2, '#c47a4a'); } });
    I.phal = icon(12, 12, c => { disc(c, 4, 7, 3, '#e8453c'); R(c, 3, 5, 1, 1, '#ffb0a0'); R(c, 4, 3, 1, 2, '#4a7a2c'); for (let i = 0; i < 4; i++) R(c, 7 + (i > 2 ? 0 : 1) + (i === 0 ? 1 : 0), 2 + i * 2, 3, 2, i % 2 ? '#f0c020' : '#ffd84a'); R(c, 9, 1, 1, 1, '#6b4630'); disc(c, 8, 10, 1, '#8e5bd0'); disc(c, 10, 10, 1, '#8e5bd0'); });
    I.sharbat = icon(12, 12, c => { R(c, 4, 0, 4, 2, '#ffd21a'); R(c, 5, 2, 2, 2, '#e0264e'); R(c, 3, 4, 6, 8, '#e0264e'); R(c, 3, 4, 1, 8, '#ff8fa8'); R(c, 3, 6, 6, 3, '#fff8ec'); R(c, 5, 7, 2, 1, '#e0264e'); });
    I.sewai = icon(12, 12, c => { R(c, 1, 2, 10, 9, '#d4ecf6'); R(c, 1, 1, 10, 2, '#0f7a58'); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) R(c, 2 + i * 2 + j % 2, 4 + j * 2, 2, 1, j % 2 ? '#c98f4e' : '#e8b765'); R(c, 1, 10, 10, 1, '#9cc4d6'); });
  }
  // on the shelves of the market and the pantry: x,y is where it stands, 30 wide, f is how much there is
  const goods = ({ R, C, mix, heap, block, at, mini, INK }) => ({
    khajoor(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 11), [5, 4, 2]).forEach(([i, j]) => { const a = 2 + i * 5.2 | 0, b = -11 - j * 3; F(a, b, 5, 3, '#6b3218'); F(a + 1, b, 2, 1, '#c47a4a'); }); F(0, -9, 29, 9, '#c9a05a'); for (let i = 0; i < 29; i += 4) for (let j = 0; j < 3; j++) F(i + j % 2 * 2, -8 + j * 3, 2, 2, '#a87c3a'); F(-1, -10, 31, 2, '#e0bc7a'); },
    phal(c, x, y, f) { const F = at(c, x, y), K = [['#e8453c', '#ffb0a0'], ['#ffd84a', '#fff6b0'], ['#ff9a2e', '#ffd9a0'], ['#77b045', '#c4e38f']]; heap(Math.ceil(f * 12), [5, 4, 3]).forEach(([i, j]) => { const [k, l] = K[(i * 2 + j | 0) % 4], a = 1 + i * 5.4 | 0, b = -13 - j * 5; F(a, b + 1, 6, 4, k); F(a + 1, b, 4, 6, k); F(a + 1, b + 1, 1, 1, l); }); F(0, -9, 29, 9, C.lwood); for (const j of [-9, -5]) { F(0, j, 29, 1, '#e0a868'); F(0, j + 3, 29, 1, C.dwood); } },
    sharbat(c, x, y, f) { const F = at(c, x, y); for (let i = 0; i < Math.ceil(f * 4); i++) { const a = 1 + i * 7; F(a + 1, -19, 3, 2, C.gold); F(a + 1, -17, 3, 3, '#c01a40'); F(a, -14, 6, 14, '#e0264e'); F(a, -14, 1, 14, '#ff8fa8'); F(a + 5, -14, 1, 14, '#8c0f26'); F(a, -10, 6, 6, '#fff8ec'); F(a + 2, -8, 2, 2, '#e0264e'); } if (!f) F(0, -1, 29, 1, '#8a7a70'); },
    sewai(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 5), [3, 2]).forEach(([i, j]) => { const a = i * 10, b = -12 * (j + 1); block(F, a, b, 9, 12, '#d4ecf6'); F(a, b, 9, 3, '#0f7a58'); for (let q = 0; q < 3; q++) F(a + 1 + q % 2, b + 5 + q * 2, 6, 1, q % 2 ? '#c98f4e' : '#e8b765'); }); },
  });
  return { plan, name, card, eve, night, clock, sun, AZAN, day, yearly, WHEN, SAY, NOT, DARK, EARLY, CARRY, talk, mosque, wire, table, balloons, sparks, icons, goods, bucks };
})();
if (typeof module !== 'undefined') module.exports = Chand;
