// Chai Dhaba: food of the season. Baba Karam Din pushes his thela into the yard with what the fields give at this time of the year,
// and makes it to the player's recipe. Which dish comes when, and what it does, is in sim.js (MAUSAM). Here are its words and pictures.
const Thela = (() => {
  const WHO = 'Baba Karam Din';
  // brings: on the card of a new season. year: in the jantri. ask: what he calls out. LINES go to people who had it.
  const DISH = {
    kandi: { brings: 'roasts it in a karahi of hot sand in your yard', ask: ['Garam shakarkandi! Ret mein bhuni hui!', 'Shakarkandi le lo, meethi hai shehad jaisi!'], first: ['Is saal ki pehli shakarkandi!'], last: ['Kal se shakarkandi nahi milay gi. Do aur bandh do.'] },
    halwa: { brings: 'is in your yard with a thaal of it, red as a wedding dress', ask: ['Gajar ka halwa! Desi ghee ka, garma garam!', 'Laal gajar, khalis doodh. Aa jao!'], first: ['Gajar ka halwa aa gaya! Ab sardi pakki hai.'], last: ['Halwe ka aakhri din? Ghar ke liye bhi de do.'] },
    saag: { brings: 'has had it on a low fire in your yard since fajr', ask: ['Sarson ka saag! Upar se makhan!', 'Saag tayyar hai, roti garam hai!'], first: ['Saag ka mausam aa gaya. Shukar hai!'], last: ['Saag ka aakhri din hai. Ek plate aur.'] },
    tarbooz: { brings: 'is in your yard with the first ones of the year, cut open', ask: ['Laal laal tarbooz! Thanda meetha!', 'Kaat ke dikhata hoon, laal na ho to paise wapas!'], first: ['Tarbooz aa gaya! Matlab garmi aa rahi hai.'], last: ['Tarbooz ka aakhri din? Bari phaank dena.'] },
    falsa: { brings: 'presses it by hand in your yard, for people who do not want chai', ask: ['Falsay ka sharbat! Garmi ka dushman!', 'Thanda thanda falsa! Bas chand din!'], first: ['Falsay aa gaye! Saal bhar intezar kiya.'], last: ['Falsay kal se khatam. Do glass dena.'] },
    bhutta: { brings: 'turns them over the coals in your yard, and in the rain nobody walks past', ask: ['Garam bhutta! Nimbu masala laga ke!', 'Koylay pe bhuna bhutta! Baarish ka maza!'], first: ['Is saal ka pehla bhutta! Khushbu dekho.'], last: ['Bhuttay ka mausam gaya. Aakhri wala mera!'] },
  };
  // people who had it, when it was made just right
  const LINES = {
    kandi: ['Garam shakarkandi, upar se nimbu. Wah!', 'Bachpan mein school ke bahar milti thi.', 'Haath bhi garam, dil bhi garam.', 'Itni meethi? Cheeni to nahi dali?'],
    halwa: ['Gajar ka halwa! Ammi ke haath jaisa.', 'Is halwe ke liye sardi ka intezar karta hoon.'.replace('karta', '{karta|karti}'), 'Desi ghee ki khushbu, wah!', 'Doctor ko mat batana.'],
    saag: ['Saag aur makhan. Aur kya chahiye?', 'Pind yaad aa gaya, ustaad!', 'Saag aisa ke ungliyan chaat lo!', 'Ek roti aur, saag abhi baqi hai.'],
    tarbooz: ['Thanda tarbooz! Jaan aa gayi.', 'Itna laal, itna meetha!', 'Kala namak ke saath, bilkul theek!', 'Ek phaank aur kaato, Baba ji!'],
    falsa: ['Falsay ka sharbat! Saal mein ek dafa.', 'Khatta meetha, bilkul theek!', 'Rang dekho is ka! Aur thanda bhi.', 'Zaban jamni ho gayi, par maza aaya!'],
    bhutta: ['Garam bhutta! Wah, Baba ji.', 'Nimbu masala, bilkul theek laga hai.', 'Bhuttay ki khushbu ne rok liya.', 'Daant thak gaye, dil nahi bhara.'],
  };
  const SOLD = ['Baba ji, itni jaldi khatam?', 'Thele pe kuch bacha hi nahi?'];

  // ---- the thela: x is its left edge, y the ground. 35 wide.
  const W = 35, body = F => {
    for (const c of [7, 27]) { for (let a = -5; a <= 5; a++) { const q = Math.round(Math.sqrt(27 - a * a)), p = Math.abs(a) > 3 ? 0 : Math.round(Math.sqrt(14 - a * a)); F(c - q, -5 + a, q - p, 1, '#2a2430'); F(c + p + (p ? 1 : 0), -5 + a, q - p + (p ? 0 : 1), 1, '#2a2430'); if (!p) F(c - q, -5 + a, q * 2 + 1, 1, '#2a2430'); } F(c, -9, 1, 9, '#8d9da7'); F(c - 4, -5, 9, 1, '#8d9da7'); F(c - 1, -6, 3, 3, '#e8c04a'); }
    F(-1, -14, 37, 1, '#f0bc7c'); F(-1, -13, 37, 2, '#c98a45'); F(0, -11, 35, 4, '#1f7a5a'); F(0, -11, 35, 1, '#ffd21a'); F(0, -7, 35, 1, '#ffd21a'); for (let i = 0; i < 6; i++) { F(2 + i * 6, -10, 3, 2, i % 2 ? '#ff5f9a' : '#ffffff'); F(3 + i * 6, -9, 1, 1, '#e8453c'); } F(0, -6, 2, 2, '#8a5229'); F(33, -6, 2, 2, '#8a5229');
  };
  const steam = (T, x, y, n) => { if (!T.moving) return; for (let i = 0; i < n; i++) { const q = (T.now * .45 + i * .37) % 1; T.g.fillStyle = `rgba(255,255,255,${.5 * (1 - q)})`; T.g.fillRect(Math.round(x + i * 5 + Math.sin(T.now * 2 + i * 2) * 1.5), Math.round(y - q * 10), 2, 2); } };
  const TOP = {
    kandi(F, beat) { F(2, -18, 20, 4, '#2a2430'); F(1, -19, 22, 1, '#4a4250'); F(3, -20, 18, 1, '#d9b88a'); F(5, -21, 14, 1, '#e9cda0'); for (const [i, j] of [[4, -22], [10, -23], [15, -22], [8, -21]]) { F(i, j, 5, 2, '#a8405c'); F(i, j, 4, 1, '#d06a80'); } F(12, -21, 4, 1, '#ff9a2e'); F(5, -15, 14, 1, beat ? '#ff8a1c' : '#ffb52e'); for (const [i, j] of [[24, -16], [28, -16], [26, -18]]) { F(i, j, 5, 2, '#a8405c'); F(i, j, 4, 1, '#d06a80'); } },
    halwa(F) { F(2, -16, 23, 2, '#dfe8ec'); F(4, -14, 19, 1, '#8d9da7'); for (const [w, j] of [[19, -18], [15, -20], [9, -22]]) { F(13 - (w >> 1), j, w, 2, '#e04a18'); F(13 - (w >> 1), j, w, 1, '#ff8038'); } for (const [i, j, k] of [[7, -18, '#77b045'], [11, -20, '#fff3d8'], [15, -19, '#77b045'], [18, -18, '#fff3d8'], [13, -22, '#77b045']]) F(i, j, 2, 1, k); for (const j of [-16, -18, -20]) { F(27, j, 6, 2, '#eefaf8'); F(27, j + 1, 6, 1, '#b9cfd2'); } },
    saag(F) { F(3, -22, 15, 8, '#b5613a'); F(3, -22, 3, 8, '#d98a5c'); F(15, -22, 3, 8, '#8a4426'); F(2, -23, 17, 2, '#cf7a4c'); F(4, -24, 13, 1, '#3f7a2c'); F(6, -25, 9, 1, '#5a9a38'); F(9, -26, 4, 2, '#fff8e0'); for (let i = 0; i < 4; i++) { F(21, -16 - i * 2, 12, 2, '#d9a25a'); F(21, -16 - i * 2, 12, 1, '#f3d08c'); F(23 + i * 3 % 7, -16 - i * 2, 2, 1, '#a8682c'); } },
    tarbooz(F) { for (const [i, j] of [[1, -22], [24, -22], [27, -20]]) { F(i + 1, j, 7, 8, '#2f7a34'); F(i, j + 2, 9, 4, '#2f7a34'); F(i + 1, j + 1, 1, 6, '#8fd060'); F(i + 4, j, 1, 8, '#8fd060'); F(i + 7, j + 1, 1, 6, '#1f5a28'); } F(9, -16, 16, 2, '#f2fcff'); F(10, -15, 14, 1, '#a9dcf0'); for (const [i, w] of [[10, 6], [17, 7]]) { F(i, -22, w, 6, '#e8304a'); F(i, -22, w, 1, '#ff8090'); F(i, -17, w, 1, '#eafae0'); F(i, -16, w, 1, '#2f7a34'); F(i + 1, -20, 1, 1, '#2a1430'); F(i + 4, -19, 1, 1, '#2a1430'); F(i + 3, -21, 1, 1, '#2a1430'); } },
    falsa(F) { F(1, -16, 16, 2, '#5a9a38'); F(0, -15, 3, 1, '#77b045'); F(15, -15, 3, 1, '#77b045'); for (const [w, j] of [[14, -17], [11, -18], [8, -19], [4, -20]]) for (let i = 0; i < w; i++) F(9 - (w >> 1) + i, j, 1, 1, (i * 3 + j) % 4 ? '#6a1f4a' : '#b04a86'); F(20, -23, 8, 9, '#e4f6f2'); F(21, -21, 6, 7, '#c22a66'); F(21, -21, 1, 7, '#ff7aa8'); F(23, -20, 2, 2, '#ffd0e0'); F(28, -21, 1, 4, '#cfe6ea'); for (const i of [30, 33]) { F(i, -18, 2, 4, '#eefaf8'); F(i, -17, 2, 3, '#c22a66'); } },
    bhutta(F, beat) { F(2, -17, 17, 3, '#3a3038'); F(2, -17, 17, 1, '#5a4e5a'); for (let i = 0; i < 8; i++) F(3 + i * 2, -18, 2, 1, (i * 5 + beat * 3) % 4 < 2 ? '#ff6a1c' : '#ffb52e'); for (const [i, j] of [[2, -20], [8, -20], [14, -20]]) { F(i, j, 5, 2, '#ffd24a'); F(i, j, 5, 1, '#fff0a0'); F(i + 2, j + 1, 1, 1, '#6b3218'); F(i + 4, j, 1, 1, '#6b3218'); } for (const [i, j] of [[21, -16], [27, -16], [24, -18], [28, -19]]) { F(i, j, 6, 2, '#77b045'); F(i, j, 6, 1, '#a8d86a'); F(i + 4, j, 2, 2, '#ffe07a'); } },
  };
  const LOOK = C => ({ skin: C.skin[3], top: '#e9dcc0', shal: '#fffaf0', vest: '#7a4a2c', beard: true, grey: true, hat: 2, dup: '#e88a2a' });
  // behind the thela
  function man(T, x, y, look, id) { const t = T.moving ? T.now : 0, busy = Math.sin(t * .7) > .2; T.person(T.g, x + 23, y - 13, look, { dir: Math.sin(t * .31) > 0 ? 1 : -1, walk: 0, hold: busy ? 'cloth' + (Math.floor(t * 4) % 2) : '' }); }
  // cover: a cloth lies over it, while people fast
  const BOX = [43, 34], STEAM = { kandi: [8, -23, 3], halwa: [9, -23, 3], saag: [8, -26, 2], bhutta: [6, -21, 3] };
  // the thela by itself, drawn once for each flicker of the coals. art.js puts the dark line round it.
  function draw(T, c, id, cover, beat) {
    const F = (i, j, w, h, k) => T.R(c, 4 + i, 32 + j, w, h, k); body(F); if (!TOP[id]) return;
    if (cover) { F(1, -19, 32, 5, '#f3ead6'); F(4, -21, 24, 2, '#fffaf0'); F(1, -15, 32, 1, '#cdbb9c'); for (let i = 0; i < 6; i++) F(4 + i * 5, -18, 1, 3, '#dccdb0'); return; }
    TOP[id](F, beat);
  }
  function paint(T, id, x, y, cover) {
    T.g.fillStyle = 'rgba(28,18,38,.32)'; T.g.fillRect(x, y - 1, W, 2); const beat = T.moving ? Math.floor(T.now * 6) % 2 : 0;
    T.g.drawImage(T.sprite(['thela', id, cover ? 1 : 0, beat].join(), ...BOX, c => draw(T, c, id, cover, beat)), x - 4, y - 32); if (!cover && STEAM[id]) steam(T, x + STEAM[id][0], y + STEAM[id][1], STEAM[id][2]);
  }
  // his lantern after dark: where the light sits
  const lamp = (T, x, y) => { const F = (i, j, w, h, k) => T.R(T.g, x + i, y + j, w, h, k); F(35, -26, 1, 13, '#8a5229'); F(33, -26, 3, 1, '#8a5229'); F(32, -25, 3, 5, '#e8c04a'); F(33, -24, 1, 3, '#fff3b0'); return [x + 33, y - 22]; };

  function icons(I, { icon, R, disc, oval, C }) {
    const plate = c => { oval(c, 9, 15, 9, 3, '#c9d5dc'); oval(c, 9, 14, 9, 3, '#fff8ec'); };
    I.kandi = icon(20, 20, c => { plate(c); for (const [x, y] of [[1, 8], [9, 4]]) { oval(c, x + 4, y + 3, 5, 3, '#8a2f4a'); oval(c, x + 4, y + 2, 5, 2, '#c05a72'); R(c, x + 1, y + 1, 4, 1, '#e08a9a'); } oval(c, 11, 12, 5, 2, '#a8405c'); oval(c, 11, 11, 5, 2, '#ff9a2e'); R(c, 8, 10, 5, 1, '#ffc46a'); R(c, 12, 11, 1, 1, '#c8281e'); R(c, 9, 12, 1, 1, '#c8281e'); });
    I.halwa = icon(20, 20, c => { R(c, 2, 10, 16, 6, '#e8f2f6'); R(c, 4, 16, 12, 2, '#a9bcc6'); R(c, 2, 10, 16, 1, '#ffffff'); oval(c, 10, 9, 8, 3, '#d04014'); oval(c, 10, 7, 6, 3, '#f0601f'); oval(c, 9, 5, 3, 2, '#ff8a48'); for (const [x, y, k] of [[5, 8, '#77b045'], [9, 5, '#77b045'], [13, 8, '#fff3d8'], [8, 9, '#fff3d8'], [12, 5, '#fff3d8']]) R(c, x, y, 2, 1, k); R(c, 5, 12, 10, 1, '#5fb0d8'); });
    I.saag = icon(20, 20, c => { oval(c, 13, 6, 6, 5, '#c98f4e'); oval(c, 13, 5, 6, 5, '#f0cc88'); R(c, 11, 3, 2, 1, '#b97a40'); R(c, 15, 6, 2, 1, '#b97a40'); R(c, 1, 11, 14, 5, '#cf7a4c'); R(c, 3, 16, 10, 2, '#a5532e'); R(c, 1, 11, 14, 1, '#e8a07a'); oval(c, 7, 10, 7, 2, '#356a26'); oval(c, 7, 9, 5, 2, '#5a9a38'); R(c, 6, 7, 4, 2, '#fff8e0'); R(c, 7, 6, 2, 1, '#ffffff'); });
    I.tarbooz = icon(20, 20, c => { for (let j = 0; j < 9; j++) { const w = 18 - j * 2; R(c, 1 + j, 14 - j, w, 1, '#e8304a'); } for (let j = 0; j < 9; j++) R(c, 1 + j, 14 - j, 1, 1, '#ff8a9a'); R(c, 1, 15, 18, 1, '#eafae0'); R(c, 2, 16, 16, 2, '#2f7a34'); R(c, 4, 17, 2, 1, '#8fd060'); R(c, 10, 17, 2, 1, '#8fd060'); R(c, 15, 16, 2, 1, '#8fd060'); for (const [x, y] of [[6, 13], [9, 10], [12, 13], [10, 7], [14, 14], [4, 14]]) R(c, x, y, 1, 2, '#2a1430'); });
    I.falsa = icon(20, 20, c => { R(c, 6, 3, 9, 16, '#dff4f0'); R(c, 7, 6, 7, 12, '#c22a66'); R(c, 7, 6, 2, 12, '#ff7aa8'); R(c, 7, 6, 7, 1, '#ffd0e0'); R(c, 10, 8, 3, 3, '#f7c0d4'); R(c, 11, 1, 1, 8, '#fff8ec'); for (const [x, y] of [[1, 15], [4, 17], [2, 12], [15, 16], [17, 13]]) { disc(c, x + 1, y, 1, '#6a1f4a'); R(c, x, y - 1, 1, 1, '#b04a86'); } });
    I.bhutta = icon(20, 20, c => { for (let i = 0; i < 11; i++) for (let j = 0; j < 5; j++) { const x = 5 + i + (j >> 1), y = 13 - i + j; if (x < 19 && y > 0) R(c, x, y, 1, 1, (i + j) % 3 ? '#ffd24a' : (i * j) % 4 === 2 ? '#8a4a1c' : '#e8a81c'); } for (const [x, y, w] of [[1, 15, 6], [2, 13, 4], [3, 17, 5], [1, 17, 3]]) { R(c, x, y, w, 2, '#5a9a38'); R(c, x, y, w - 1, 1, '#8fd060'); } R(c, 15, 14, 4, 4, '#ffe45c'); R(c, 16, 15, 2, 2, '#fff6b0'); });
    I.gajar = icon(12, 12, c => { for (let i = 0; i < 8; i++) R(c, 2 + i, 9 - i, i > 4 ? 3 : 2, i > 4 ? 3 : 2, '#e03a24'); for (let i = 1; i < 7; i++) R(c, 2 + i, 9 - i, 1, 1, '#ff8a6a'); R(c, 9, 0, 1, 3, '#3f9a3c'); R(c, 10, 1, 2, 1, '#77c04a'); R(c, 10, 3, 2, 1, '#3f9a3c'); });
    I.sarson = icon(12, 12, c => { for (const [x, h] of [[2, 8], [5, 10], [8, 7]]) { R(c, x + 1, 12 - h, 1, h, '#77b045'); R(c, x, 12 - h + 2, 3, 3, '#3f8a2c'); R(c, x, 12 - h + 2, 1, 1, '#8fd060'); R(c, x, 11 - h, 3, 2, '#ffd21a'); R(c, x + 1, 11 - h, 1, 1, '#fff6a8'); } R(c, 1, 9, 10, 2, '#e8453c'); });
    I.falsay = icon(12, 12, c => { for (const [x, y] of [[2, 4], [6, 3], [9, 6], [4, 8], [7, 9]]) { disc(c, x, y, 2, '#4a1238'); disc(c, x, y, 1, '#8a2f66'); R(c, x - 1, y - 1, 1, 1, '#d080b0'); } R(c, 4, 0, 4, 2, '#5a9a38'); });
  }
  // on the shelves of the market and the pantry: x,y is where it stands, 30 wide, f is how much there is
  const goods = ({ R, C, mix, heap, at, mini, INK }) => { const basket = (F, k) => { F(0, -9, 29, 9, k); for (let i = 0; i < 29; i += 4) for (let j = 0; j < 3; j++) F(i + j % 2 * 2, -8 + j * 3, 2, 2, mix(k, INK, .22)); F(-1, -10, 31, 2, mix(k, '#ffffff', .4)); }, crate = F => { F(0, -9, 29, 9, C.lwood); for (const j of [-9, -5]) { F(0, j, 29, 1, '#e0a868'); F(0, j + 3, 29, 1, C.dwood); } }; return {
    kandi(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 9), [4, 3, 2]).forEach(([i, j]) => { const a = 1 + i * 7 | 0, b = -13 - j * 4; F(a, b + 1, 7, 3, '#a8405c'); F(a + 1, b, 5, 5, '#a8405c'); F(a + 1, b + 1, 4, 1, '#d98098'); }); basket(F, '#c9a05a'); },
    gajar(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 10), [5, 4, 3]).forEach(([i, j]) => { const a = 1 + i * 5.4 | 0, b = -19 + 5 - j * 3; F(a + 1, b, 3, 6, '#e03a24'); F(a + 2, b + 6, 1, 2, '#e03a24'); F(a + 1, b, 1, 4, '#ff8a6a'); F(a + 1, b - 3, 1, 3, '#3f9a3c'); F(a + 3, b - 2, 1, 2, '#77c04a'); }); crate(F); },
    sarson(c, x, y, f) { const F = at(c, x, y), n = Math.ceil(f * 5); for (let i = 0; i < n; i++) { const a = 1 + i * 5.6 | 0, h = 11 + i * 7 % 4; F(a + 2, -8 - h, 1, h, '#77b045'); for (let j = 0; j < 3; j++) { F(a, -6 - h + j * 4, 5, 3, j % 2 ? '#3f8a2c' : '#4f9c38'); F(a + 1, -6 - h + j * 4, 2, 1, '#8fd060'); } F(a + 1, -9 - h, 3, 2, '#ffd21a'); } basket(F, '#b98a55'); },
    tarbooz(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 5), [3, 2]).forEach(([i, j]) => { const a = i * 10, b = -10 - j * 9; F(a + 2, b, 6, 10, '#2f7a34'); F(a, b + 2, 10, 6, '#2f7a34'); F(a + 1, b + 1, 8, 8, '#2f7a34'); F(a + 2, b + 1, 1, 8, '#8fd060'); F(a + 5, b, 1, 10, '#8fd060'); F(a + 8, b + 2, 1, 6, '#1f5a28'); F(a + 4, b - 1, 2, 1, '#8a6a3a'); }); if (!f) F(0, -1, 29, 1, '#8a7a70'); },
    falsay(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 26), [11, 9, 6]).forEach(([i, j]) => { const a = 1 + i * 2.5 | 0, b = -12 - j * 2; F(a, b, 2, 2, (i * 2 + j | 0) % 3 ? '#5a1a42' : '#8a2f66'); F(a, b, 1, 1, '#c878a8'); }); F(-1, -11, 31, 1, '#5a9a38'); basket(F, '#d9b88a'); },
    bhutta(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 9), [4, 3, 2]).forEach(([i, j]) => { const a = i * 7 | 0, b = -14 - j * 4; F(a, b, 8, 4, '#5a9a38'); F(a, b, 7, 1, '#8fd060'); F(a + 5, b, 3, 4, '#ffd24a'); F(a + 5, b, 2, 1, '#fff0a0'); F(a + 8, b + 1, 1, 2, '#c98a45'); }); crate(F); },
  }; };
  return { WHO, DISH, LINES, SOLD, W, LOOK, man, paint, lamp, icons, goods };
})();
if (typeof module !== 'undefined') module.exports = Thela;
