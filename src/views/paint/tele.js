// Brought over from the first game (tv.js, with the faces of decor.js). What is on the TV, the words and the
// pictures. It changes no rules. Edit with care: the drawings are dense.
// Brought over from the first game (place.js and the lettering of art.js). Edit with care: the drawings are dense.
  const C = { red: '#c4142d', dred: '#8c0f26', gold: '#ffc21a', dgold: '#d98a0b', teal: '#0aa3a0', dteal: '#04686c', pink: '#ff4f8b', green: '#2f9e44', dgreen: '#1f6b35', blue: '#2456c7', white: '#fff8ec', ink: '#1c1226', wood: '#8a5229', dwood: '#5d3318', lwood: '#b97a40', tin: '#9fb0b8', dtin: '#6d7f8a', steel: '#d5dee3', skin: ['#c98a5b', '#a96c42', '#dda873', '#8d5633'], tea: '#b8713a' };
  const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const mix = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const FONT = { C: ['01110', '11001', '11000', '11000', '11000', '11001', '01110'], H: ['11001', '11001', '11001', '11111', '11001', '11001', '11001'], A: ['01110', '11001', '11001', '11111', '11001', '11001', '11001'], I: ['1111', '0110', '0110', '0110', '0110', '0110', '1111'], D: ['11110', '11001', '11001', '11001', '11001', '11001', '11110'], B: ['11110', '11001', '11001', '11110', '11001', '11001', '11110'], S: ['01111', '11000', '11000', '01110', '00011', '00011', '11110'], T: ['111111', '001100', '001100', '001100', '001100', '001100', '001100'], O: ['01110', '11001', '11001', '11001', '11001', '11001', '01110'], R: ['11110', '11001', '11001', '11110', '11100', '11010', '11001'], E: ['11111', '11000', '11000', '11110', '11000', '11000', '11111'], ' ': ['000', '000', '000', '000', '000', '000', '000'],
    F: ['11111', '11000', '11000', '11110', '11000', '11000', '11000'], G: ['01111', '11000', '11000', '11011', '11001', '11001', '01111'], J: ['00111', '00011', '00011', '00011', '11011', '11011', '01110'], K: ['11001', '11010', '11100', '11100', '11110', '11011', '11001'], L: ['1100', '1100', '1100', '1100', '1100', '1100', '1111'], M: ['110011', '111111', '111111', '110011', '110011', '110011', '110011'], N: ['11001', '11101', '11111', '11011', '11001', '11001', '11001'], P: ['11110', '11001', '11001', '11110', '11000', '11000', '11000'], Q: ['01110', '11001', '11001', '11001', '11001', '11011', '01111'],
    U: ['11001', '11001', '11001', '11001', '11001', '11001', '01110'], V: ['11001', '11001', '11001', '11001', '11001', '01110', '00100'], W: ['110011', '110011', '110011', '110011', '111111', '111111', '010010'], X: ['11001', '11001', '01110', '00100', '01110', '11001', '11001'], Y: ['110011', '110011', '011110', '001100', '001100', '001100', '001100'], Z: ['11111', '00011', '00110', '01100', '11000', '11000', '11111'], '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'], "'": ['11', '11', '01', '00', '00', '00', '00'], '-': ['0000', '0000', '0000', '1111', '0000', '0000', '0000'],
    0: ['01110', '11001', '11011', '11101', '11001', '11001', '01110'], 1: ['0110', '1110', '0110', '0110', '0110', '0110', '1111'], 2: ['01110', '11011', '00011', '00110', '01100', '11000', '11111'], 3: ['11110', '00011', '00011', '01110', '00011', '00011', '11110'], 4: ['00110', '01110', '11010', '11010', '11111', '00010', '00010'], 5: ['11111', '11000', '11110', '00011', '00011', '11011', '01110'], 6: ['01110', '11000', '11000', '11110', '11001', '11001', '01110'], 7: ['11111', '00011', '00011', '00110', '01100', '01100', '01100'], 8: ['01110', '11001', '11001', '01110', '11001', '11001', '01110'], 9: ['01110', '11001', '11001', '01111', '00001', '00011', '01110'] };
  const textWidth = s => [...s].reduce((a, ch) => a + (FONT[ch] || FONT[' '])[0].length + 1, -1);
  function text(c, s, x, y, col) { for (const ch of s) { const f = FONT[ch] || FONT[' ']; f.forEach((r, j) => [...r].forEach((b, i) => b === '1' && R(c, x + i, y + j, 1, 1, col))); x += f[0].length + 1; } return x; }
  // a 3 by 5 alphabet for street signs and long names. M and W need two more columns to be readable.
  const TINY = { A: '757,55', B: '656,56', C: '744,47', D: '655,56', E: '746,47', F: '746,44', G: '745,57', H: '557,55', I: '722,27', J: '311,56', K: '556,55', L: '444,47', M: 'hrl,hh', N: '9db,99', O: '755,57', P: '757,44', Q: '755,63', R: '756,55', S: '747,17', T: '722,22', U: '555,57', V: '555,52', W: 'hhl,rh', X: '552,55', Y: '552,22', Z: '712,47', 0: '755,57', 1: '262,27', 2: '717,47', 3: '717,17', 4: '557,11', 5: '747,17', 6: '747,57', 7: '711,11', 8: '757,57', 9: '757,17', "'": '220,00', '-': '007,00', '&': '252,56', '.': '000,02' };
  const tinyRow = ch => ({ h: 17, r: 27, l: 21 })[ch] ?? parseInt(ch, 16), tinyW = ch => ch === ' ' ? 2 : 'MW'.includes(ch) ? 5 : ch === 'N' ? 4 : 3;
  function mini(c, s, x, y, col) { for (const ch of s) { const w = tinyW(ch); if (TINY[ch]) [...TINY[ch].replace(',', '')].forEach((r, j) => { const v = tinyRow(r); for (let i = 0; i < w; i++) if (v >> (w - 1 - i) & 1) R(c, x + i, y + j, 1, 1, col); }); x += w + 1; } return x; }
  mini.width = s => [...s].reduce((a, ch) => a + tinyW(ch) + 1, -1);
  const oval = (c, x, y, rx, ry, col) => { c.fillStyle = col; for (let j = -ry; j <= ry; j++) { const q = Math.round(rx * Math.sqrt(1 - (j / (ry + .5)) ** 2)); c.fillRect(Math.round(x - q), Math.round(y + j), q * 2, 1); } };
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const at = (c, x, y) => (i, j, w, h, col) => R(c, x + i, y + j, w, h, col), INK = '#2a1430';
  const OUT = '#2a1430', kept = new Map();
  function sprite(key, w, h, paint, edge = OUT) {
    let c = kept.get(key); if (c) return c; if (kept.size > 700) kept.clear();
    const a = sheet(w, h); paint(a.getContext('2d')); c = sheet(w, h); const x = c.getContext('2d');
    for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) x.drawImage(a, i, j); x.globalCompositeOperation = 'source-in'; x.fillStyle = edge; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over'; x.drawImage(a, 0, 0); kept.set(key, c); return c;
  }
  function bust(c, x, y, k, o = {}) {
    const sp = sprite(['b', idOf(k), o.hold || '', +!!o.up, +!!o.shut, o.sit | 0, +!!o.talk, o.stand ?? ''].join(), 44, o.sit || o.stand != null ? 92 : 60, q => { const F = at(q, 21, 58); paintBust(F, k, o); }); x = Math.round(x); y = Math.round(y);
    if (o.dir < 0) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(sp, -21, y - 58); c.restore(); } else c.drawImage(sp, x - 21, y - 58);
  }
  let nid = 0; const idOf = k => k.nid || (k.nid = ++nid);
  function paintBust(F, k, o) {
    const dk = mix(k.top, '#2a1450', .3), lt = mix(k.top, '#ffffff', .25), sk = k.skin, sd = mix(sk, '#5a1f30', .28), sl = mix(sk, '#ffe2b8', .35), hair = k.grey ? '#dcd6d2' : '#2a1a22', hl = k.grey ? '#ffffff' : '#57404a', ink = '#1c1226';
    // body
    F(-8, -21, 16, 1, k.top); F(-11, -20, 22, 1, k.top); F(-13, -19, 26, 2, k.top); F(-14, -17, 28, 17, k.top); F(-14, -17, 5, 17, dk); F(10, -17, 2, 17, lt); F(-9, -14, 1, 14, dk); F(9, -13, 1, 13, dk);
    F(-3, -24, 7, 5, sd); F(-2, -20, 5, 2, sk); F(-4, -21, 2, 2, lt); F(3, -21, 2, 2, lt); if (!k.f) { F(0, -18, 1, 9, dk); F(1, -15, 1, 1, '#fff8ec'); F(1, -12, 1, 1, '#fff8ec'); }
    if (k.vest) { F(-13, -19, 10, 19, k.vest); F(4, -19, 9, 19, k.vest); F(-13, -19, 3, 19, mix(k.vest, ink, .35)); F(4, -19, 1, 19, mix(k.vest, '#ffffff', .25)); F(-4, -19, 1, 19, mix(k.vest, '#ffffff', .25)); F(6, -14, 3, 1, C.gold); }
    if (k.apron) { F(-8, -13, 17, 13, k.apron); F(-8, -13, 17, 1, '#fff8ec'); F(-6, -20, 2, 7, k.apron); F(6, -20, 2, 7, k.apron); F(-3, -7, 8, 6, mix(k.apron, ink, .2)); F(-3, -7, 8, 1, '#fff8ec'); }
    if (k.shawl) { const u = k.shawl; F(-14, -20, 28, 6, u); F(-14, -14, 9, 14, u); F(-14, -14, 3, 14, mix(u, ink, .35)); F(-12, -15, 24, 1, mix(u, '#ffffff', .25)); F(-6, -14, 1, 14, mix(u, '#ffffff', .2)); }
    // head
    F(-6, -45, 13, 1, sk); F(-8, -44, 17, 2, sk); F(-9, -42, 19, 12, sk); F(-8, -30, 17, 2, sk); F(-7, -28, 15, 1, sk); F(-5, -27, 11, 1, sk); F(-3, -26, 8, 1, sk); F(-9, -42, 4, 12, sd); F(-8, -30, 4, 2, sd); F(-5, -27, 4, 1, sd); F(5, -34, 3, 3, sl); F(-11, -37, 2, 5, sd); F(-10, -36, 1, 3, sk);
    const blink = o.shut; for (const e of [-3, 4]) { if (blink) F(e, -35, 4, 1, ink); else { F(e, -37, 4, 1, ink); F(e, -36, 4, 3, '#ffffff'); F(e + 2, -36, 2, 3, ink); F(e + 2, -36, 1, 1, '#8a7a90'); } F(e, -40, 4, k.f ? 1 : 2, hair); }
    F(2, -34, 2, 3, sd); F(2, -32, 3, 1, sd); F(3, -31, 2, 1, mix(sd, ink, .2));
    if (k.beard) { F(-9, -34, 4, 6, hair); F(-8, -29, 17, 4, hair); F(-6, -25, 13, 2, hair); F(-3, -23, 8, 1, hair); F(-2, -31, 9, 2, hair); F(0, -29, 5, 1, '#a34b40'); F(-8, -29, 2, 3, hl); F(-4, -25, 4, 1, hl); }
    else { F(-1, -29, 6, 1, k.f ? '#c23a50' : '#8e4034'); F(0, -28, 4, 1, k.f ? '#e0607a' : sd); if (!k.f && k.mush) { F(-2, -31, 9, 2, hair); F(-3, -30, 1, 1, hair); F(7, -30, 1, 1, hair); } if (k.f) { F(-2, -32, 2, 1, '#e58a7a'); F(7, -32, 1, 1, '#e58a7a'); F(5, -32, 1, 1, C.gold); F(-11, -32, 2, 3, C.gold); } }
    if (o.talk) { F(-1, -30, 6, 4, sk); F(0, -30, 5, 3, '#5a1420'); F(0, -30, 5, 1, '#fff8ec'); if (k.beard || k.mush && !k.f) F(-2, -31, 9, 1, hair); }
    // hair and hats
    if (k.f) { F(-7, -47, 15, 3, hair); F(-9, -45, 5, 5, hair); F(-5, -46, 6, 1, hl); const u = k.dup, ud = mix(u, '#2a1450', .3), ul = mix(u, '#ffffff', .35); F(-8, -50, 15, 4, u); F(-10, -48, 6, 4, u); F(-12, -46, 5, 24, u); F(-12, -46, 2, 24, ud); F(-7, -50, 9, 1, ul); F(7, -47, 2, 2, u); F(-13, -24, 27, 6, u); F(-13, -19, 27, 2, ud); F(-14, -18, 7, 18, u); F(-14, -18, 2, 18, ud); F(-7, -44, 1, 20, C.gold); F(-7, -18, 1, 18, C.gold); }
    else if (k.hat === 1) { F(-9, -43, 3, 7, hair); F(-10, -47, 21, 5, '#a8814e'); F(-10, -43, 21, 1, '#7a5a34'); F(-8, -51, 17, 4, '#c9a26b'); F(-6, -52, 12, 1, '#e2c391'); F(-8, -48, 17, 1, '#8a6a3e'); }
    else if (k.hat === 2) { const u = k.dup, ud = mix(u, '#2a1450', .35), ul = mix(u, '#ffffff', .35); F(-10, -50, 21, 8, u); F(-8, -54, 17, 4, u); F(-5, -55, 11, 1, u); F(-7, -54, 9, 1, ul); for (let i = 0; i < 5; i++) { F(-9 + i * 4, -49 + i % 2 * 2, 5, 1, ud); F(-7 + i * 4, -52 + i % 2, 3, 1, ul); } F(-10, -43, 21, 1, ud); F(-13, -46, 3, 16, u); F(-13, -46, 1, 16, ud); }
    else if (k.hat === 3) { F(-9, -43, 3, 7, hair); F(-8, -49, 17, 6, '#fffaf0'); F(-6, -50, 13, 1, '#fffaf0'); F(-8, -44, 17, 1, '#cfc6d4'); for (let i = 0; i < 8; i++) F(-7 + i * 2, -47 + i % 2 * 2, 1, 1, '#b9aec6'); }
    else { F(-7, -49, 15, 5, hair); F(-9, -47, 6, 10, hair); F(-9, -46, 18, 3, hair); F(7, -45, 3, 5, hair); F(-3, -49, 8, 1, hl); F(-5, -47, 5, 1, hl); }
    if (k.specs) for (const e of [-3, 4]) { F(e - 1, -38, 6, 1, '#b07a24'); F(e - 1, -33, 6, 1, '#b07a24'); F(e - 1, -38, 1, 6, '#b07a24'); F(e + 4, -38, 1, 6, '#b07a24'); if (e < 0) { F(e + 5, -36, 2, 1, '#b07a24'); F(e - 5, -36, 4, 1, '#b07a24'); } }
    if (k.spots) for (const [x, y, c] of [[-10, -12, C.pink], [-6, -7, C.gold], [2, -14, '#ffffff'], [5, -6, C.teal], [-2, -4, C.pink], [-9, -32, C.gold]]) F(x, y, 2, 2, c);
    if (k.badge) { F(-8, -14, 7, 3, C.gold); F(-7, -13, 5, 1, ink); }
    if (k.bag) { for (let i = 0; i < 12; i++) F(-9 + i, -18 + i, 3, 2, '#1d4f7a'); F(2, -9, 14, 9, '#2456c7'); F(2, -9, 14, 2, '#fffaf0'); F(8, -6, 2, 5, '#ffffff'); F(7, -4, 4, 1, '#ffffff'); }
    // the near arm, with whatever is in the hand
    const slv = k.shawl || k.top, X = 11, Y = o.up ? -32 : -14; if (o.up) { F(10, -18, 6, 12, slv); F(12, -26, 5, 10, slv); F(10, -8, 6, 1, dk); F(12, -30, 5, 5, sk); F(12, -26, 5, 1, sd); } else if (o.hold) { F(8, -15, 6, 9, slv); F(8, -8, 10, 5, slv); F(8, -4, 10, 1, dk); F(13, -12, 6, 5, sk); F(13, -8, 6, 1, sd); }
    const cup = (a, b, m, n, top) => { F(a, b, m, n, '#eefaf8'); F(a, b + 2, m, n - 3, top); F(a, b + 2, 1, n - 3, mix(top, '#ffffff', .4)); };
    const q = X + 3, z = Y - 8; if (o.hold === 'chai') cup(q, z, 6, 9, C.tea); else if (o.hold === 'pink') { F(q - 1, z + 2, 8, 6, '#fff3ee'); F(q, z + 2, 6, 2, '#f59ab0'); F(q + 7, z + 3, 2, 3, '#fff3ee'); } else if (o.hold === 'qehwa') cup(q, z + 1, 6, 8, '#b7c94a'); else if (o.hold === 'nimbu') { cup(q, z - 2, 6, 11, '#f4e36a'); F(q + 4, z - 5, 1, 4, C.pink); } else if (o.hold === 'lassi') { F(q, z - 3, 6, 12, C.steel); F(q, z - 4, 6, 3, '#ffffff'); F(q + 4, z - 3, 1, 12, '#aebbc3'); }
    else if (o.hold === 'iftari') { cup(q, z - 2, 6, 11, '#e0264e'); } else if (o.hold === 'falsa') { cup(q, z - 2, 6, 11, '#c22a66'); } else if (o.hold === 'ladle') { F(q, z - 4, 1, 14, C.dtin); F(q - 2, z - 6, 5, 3, C.steel); } else if (o.hold === 'cloth') { F(q - 1, z + 3, 9, 4, '#fff8ec'); F(q + 1, z + 7, 8, 3, '#fff8ec'); F(q - 1, z + 5, 9, 1, C.pink); F(q + 5, z + 7, 4, 3, '#e6dccb'); } else if (o.hold === 'plate' || o.hold === 'cups') { F(5, -14, 18, 2, C.steel); F(5, -12, 18, 1, C.dtin); if (o.hold === 'cups') for (const i of [6, 12, 18]) { F(i, -21, 4, 7, '#dff0ee'); F(i, -15, 4, 1, C.tea); F(i, -21, 1, 7, '#ffffff'); } }
    else if (o.hold === 'tray') { F(5, -14, 18, 2, C.steel); F(5, -12, 18, 1, C.dtin); for (const i of [6, 12, 18]) cup(i, -21, 4, 7, C.tea); }
  }
  // a small figure for the men on the cricket field, feet at x, y
  function person(c, x, y, k, o = {}) {
    const F = (i, j, w, h, col) => R(c, x + (o.dir < 0 ? -i - w : i), y + j, w, h, col), step = o.walk ? Math.floor(o.walk * 7) % 2 : 0;
    F(-5, -1, 11, 2, 'rgba(42,20,48,.28)');
    F(-4 - step, -8, 3, 8, '#fff8ec'); F(1 + step, -8, 3, 8, '#e8e0d0'); F(-5 - step, -1, 4, 2, '#2a1430'); F(1 + step, -1, 4, 2, '#2a1430');
    F(-5, -20, 11, 13, '#2a1430'); F(-4, -19, 9, 11, k.top); F(-4, -19, 2, 11, mix(k.top, '#1c1226', .3));
    F(-4, -28, 9, 9, '#2a1430'); F(-3, -27, 7, 7, k.skin); F(2, -25, 1, 1, '#1c1226'); F(-4, -29, 9, 3, k.top);
    if (o.raise) { F(4, -28, 3, 10, k.top); F(4, -30, 3, 3, k.skin); } else { F(4, -18, 3, 8, k.top); F(4, -11, 3, 2, k.skin); }
  }
export const Tele = (() => {
  const W = 140, H = 92, SK = ['#c98d62', '#a9683f', '#e0ac80'];
  const CHAN = { '': 'By the hour', news: 'Khabrain', drama: 'Drama', film: 'Film', match: 'Cricket' };
  // what is on. hour counts from opening (0 to 12), p is how much of the day is over.
  const LIVE = .55, live = o => o.event === 'cricket' && o.phase === 'day' && o.p >= LIVE;
  function show(o) {
    if (!o.lit) return 'off'; if (live(o)) return 'match'; if (o.chan) return o.chan === 'match' ? 'final' : CHAN[o.chan] ? o.chan : 'news';
    if (o.phase === 'plan') return 'news'; if (o.phase === 'result') return 'drama'; const h = o.hour; if (o.fast && h < 2) return 'iftar';
    return h < 2 ? 'news' : h < 4 ? 'drama' : h < 8 ? 'film' : h < 9 ? 'news' : h < 11 ? 'drama' : 'news';
  }

  // ---- the match. Ball by ball, made from the day's number, so everybody sees the same one. Pakistan bats first.
  const TEAMS = [['Sri Lanka', 'SL', '#1f3f9a'], ['New Zealand', 'NZ', '#1c1c24'], ['Australia', 'AUS', '#f2c21a'], ['South Africa', 'SA', '#c9a227'], ['West Indies', 'WI', '#7a1836'], ['England', 'ENG', '#2f6ad8'], ['India', 'IND', '#2a8fe0'], ['Bangladesh', 'BAN', '#c4142d']];
  const dice = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  function innings(R, target) { const L = []; let r = 0, w = 0; while (L.length < 120 && w < 10 && (!target || r < target)) { const q = R(), b = q < .05 ? 'w' : q < .37 ? 0 : q < .72 ? 1 : q < .8 ? 2 : q < .93 ? 4 : q < .98 ? 6 : 3; if (b === 'w') w++; else r += b; L.push([b, r, w]); } return L; }
  const known = new Map();
  function match(day) {
    let m = known.get(day); if (m) return m; const R = dice(day * 7919 + 17), opp = TEAMS[Math.floor(R() * TEAMS.length)], won = R() > .2; let a, b;
    for (let i = 0; i < 6000; i++) { a = innings(R); const A = a[a.length - 1]; if (a.length < 120 || A[1] < 135) continue; b = innings(R, A[1] + 1); const B = b[b.length - 1], by = A[1] - B[1]; if (won ? by > 0 && by < 17 && B[2] === 10 && b.length > 111 : by < 0 && b.length > 114) break; }
    const A = a[a.length - 1], B = b[b.length - 1]; m = { opp, a, b, won: A[1] > B[1], by: A[1] - B[1], left: 10 - B[2], total: A[1] }; known.set(day, m); return m;
  }
  const overs = n => `${Math.floor(n / 6)}.${n % 6}`;
  function score(day, p) {
    const m = match(day), f = (p - LIVE) / (1 - LIVE), q = f < .43 ? 1 : f < .48 ? 0 : 2, L = q === 2 ? m.b : m.a, end = q === 2 && f >= .95, i = q === 1 ? Math.floor(f / .43 * L.length) : q === 2 ? Math.min(L.length - 1, Math.floor((f - .48) / .45 * L.length)) : L.length - 1, x = L[Math.max(0, i)];
    return { m, part: q === 0 ? 'break' : end ? 'end' : q, i, ball: x[0], runs: x[1], out: x[2], overs: overs(i + 1), need: m.total + 1 - x[1], balls: 120 - i - 1 };
  }
  const nRuns = n => `${n} ${n === 1 ? 'run' : 'runs'}`, result = m => m.won ? `Pakistan won by ${nRuns(m.by)}` : `${m.opp[0]} won with ${m.left} ${m.left === 1 ? 'wicket' : 'wickets'} left`;

  // ---- the drama. One episode a day, in the evening, and shown again the next morning. Who speaks, the words, what it means, and 1 for a close-up.
  const CAST = {
    ammi: { skin: SK[0], top: '#e7dcc6', f: true, dup: '#fbf6ea', grey: true, specs: true }, sana: { skin: SK[2], top: '#a82850', f: true, dup: '#f0b429' }, kamran: { skin: SK[0], top: '#4a6aa8', mush: true, hat: 0 },
    phupho: { skin: SK[1], top: '#4d2a63', f: true, dup: '#a24a9a' }, abba: { skin: SK[1], top: '#d9d2c4', grey: true, beard: true, hat: 3 }, naukar: { skin: SK[1], top: '#8a6a4a', hat: 0 },
    hero: { skin: SK[1], top: '#c4142d', mush: true, hat: 2, dup: '#fffaf0', vest: '#2a1a3a' }, villain: { skin: SK[0], top: '#24242e', mush: true, hat: 2, dup: '#1c1226', shawl: '#4a1c1c' }, rano: { skin: SK[2], top: '#1f9a5a', f: true, dup: '#ff5fa0' }, thana: { skin: SK[0], top: '#b08d4e', mush: true, hat: 0, badge: true }, maa: { skin: SK[1], top: '#8a7a9a', f: true, dup: '#efe6f4', grey: true },
    readerA: { skin: SK[2], top: '#0f6c66', f: true, dup: '#f4e7d0' }, readerB: { skin: SK[0], top: '#2a3350', mush: true, specs: true, hat: 0, grey: true },
  };
  const SERIAL = 'Almari ki Chabi', EPS = [
    ['ammi', 'sana', [0, 'Almari ki chabi kahan hai?', 'Where is the key to the cupboard?'], [1, 'Ammi, main ne to nahi dekhi.', 'Ammi, I have not seen it.'], [0, 'Is ghar mein chabiyan khud nahi chalteen, beta.', 'In this house keys do not walk by themselves.', 1], [1, 'Aap mujh pe shak kar rahi hain?', 'Do you suspect me?', 1]],
    ['kamran', 'sana', [1, 'Aap ki ammi mujhe chor samajhti hain.', 'Your mother thinks I am a thief.'], [0, 'Pehlay chai pi lein? Phir baat karte hain.', 'Shall we have chai first, and talk after?'], [1, 'Kamran! Har baat ka jawab chai nahi hota.', 'Kamran! Chai is not the answer to everything.', 1], [0, 'Kis ne kaha?', 'Who told you that?', 1]],
    ['phupho', 'ammi', [0, 'Bhabhi, main to sirf aap ka haal poochne aayi thi.', 'I only came to ask how you are.'], [1, 'Teen suitcase le kar?', 'With three suitcases?'], [0, 'Suna hai almari ki chabi gum ho gayi?', 'I hear the cupboard key is lost?', 1], [1, 'Tumhein kis ne bataya?', 'Who told you?', 1]],
    ['abba', 'ammi', [0, 'Us almari mein hai kya, begum?', 'What is in that cupboard, begum?'], [1, 'Kuch nahi. Purani cheezein hain.', 'Nothing. Old things.'], [0, 'To phir tala kyun hai?', 'Then why is it locked?', 1], [1, 'Khana lagwa deti hoon.', 'I will have dinner served.']],
    ['naukar', 'sana', [0, 'Bibi ji, main ne raat ko kisi ko dekha tha.', 'Bibi ji, I saw somebody last night.'], [1, 'Kis ko? Almari ke paas?', 'Who? Near the cupboard?', 1], [0, 'Andhera tha, ji. Bijli gayi hui thi.', 'It was dark. The bijli was gone.'], [1, 'Har dafa bijli!', 'The bijli, every time!', 1]],
    ['phupho', 'kamran', [0, 'Beta, biwi ki har baat nahi maante.', 'A man should not agree with all his wife says.'], [1, 'Phupho, aap ke haath mein kya hai?', 'Phupho, what is that in your hand?', 1], [0, 'Yeh? Yeh to meri tasbeeh hai.', 'This? These are my prayer beads.'], [1, 'Tasbeeh se chabi ki awaaz aati hai?', 'Do prayer beads jingle like a key?', 1]],
    ['sana', 'ammi', [0, 'Ammi, main ghar chhor ke ja rahi hoon.', 'Ammi, I am leaving this house.', 1], [1, 'Jao. Lekin khana kha ke jana.', 'Go. But eat before you go.'], [0, 'Kya banaya hai?', 'What have you made?'], [1, 'Tumhari pasand ki daal.', 'The daal you like.', 1]],
    ['ammi', 'phupho', [0, 'Almari khul gayi hai.', 'The cupboard is open.', 1], [1, 'Kaise? Chabi to mere... mera matlab hai...', 'How? The key is with my... I mean...', 1], [0, 'Tumhare kya?', 'With your what?', 1], [1, 'Meri train ka time ho gaya!', 'It is time for my train!']],
    ['kamran', 'ammi', [0, 'Ammi, almari mein to sirf khat hain.', 'Ammi, there are only letters in the cupboard.'], [1, 'Tumhare abba ke. Jab woh Dubai mein thay.', 'Your father’s. From when he was in Dubai.'], [0, 'Aap ne sab sambhal ke rakhe?', 'You kept them all?', 1], [1, 'Sona to koi bhi rakh leta hai, beta.', 'Anybody can keep gold, beta.', 1]],
    ['ammi', 'sana', [0, 'Yeh lo. Ab chabi tum rakho.', 'Here. You keep the key now.', 1], [1, 'Main? Ammi...', 'Me? Ammi...', 1], [0, 'Rona nahi. Khat parhne hain to chai banao.', 'No tears. If you want to read them, make chai.'], [1, 'Do cup ya teen?', 'Two cups, or three?']],
  ];
  const drama = o => { const n = Math.max(1, o.day - (o.phase === 'day' && o.hour < 9 || o.phase === 'plan' ? 1 : 0)); return { n, e: EPS[(n - 1) % EPS.length], again: o.phase === 'plan' || o.phase === 'day' && o.hour < 9 }; };
  // ---- old Punjabi films. Three of them, and everybody knows them by heart.
  const FILMS = [
    ['Sher Puttar Chenab Da', 'hero', 'villain', [1, 'Oye! Eh saari zameen meri ay!', 'All this land is mine!', 1], [0, 'Zameen maa hundi ay, Chaudhry. Maa vikdi nahi!', 'Land is a mother, Chaudhry. A mother is not for sale!', 1], [1, 'Mere kol veeh banday ne!', 'I have twenty men!'], [0, 'Te mere kol meri maa di dua ay!', 'And I have my mother’s prayers!', 1]],
    ['Gandasa te Gulab', 'hero', 'rano', [1, 'Tu larhda ee rehnda ay, ya gal vi karda ay?', 'Do you only fight, or do you also talk?'], [0, 'Gal te akhaan naal hundi ay, Rano.', 'Talking is done with the eyes, Rano.', 1], [1, 'Pehlan chah pee lai. Thandi ho rahi ay.', 'Drink your chai first. It is getting cold.'], [0, 'Chah layi te main dunya chhad daan!', 'For chai I would leave the whole world!', 1]],
    ['Thanedar te Chor', 'hero', 'thana', [0, 'Thanedar sahab, main bequsoor aan!', 'Thanedar sahab, I am innocent!'], [1, 'Har chor eho kehnda ay!', 'Every thief says that!', 1], [0, 'Chor main nahi. Chor tuhada bhra ay!', 'I am not the thief. Your brother is!', 1], [1, 'Mera bhra? Jehra melay vich gwach gaya si?', 'My brother? The one who got lost at the mela?', 1]],
  ];
  const film = o => FILMS[o.day % FILMS.length];

  // ---- the news. The first items are true of the player's own day, then come two from around the country.
  const SKY = {
    clear: ['Aaj mausam saaf rahay ga.', 'Clear skies today.'], rain: ['Aaj baarish ka imkaan hai. Chhatri saath rakhein.', 'Rain today. Take an umbrella.'], fog: ['GT Road par dhund hai. Gaari aahista chalayein.', 'Fog on the GT Road. Drive slowly.'],
    heat: ['Shadeed garmi. Paani zyada piyein, saaye mein baithein.', 'Very hot. Drink plenty and sit in the shade.'], dust: ['Aandhi ka khatra hai. Khirkiyan band rakhein.', 'A dust storm is likely. Keep the windows shut.'],
  };
  const NOWSKY = { clear: ['Mausam saaf hai.', 'The sky is clear.'], rain: ['Lalamusa mein is waqt baarish ho rahi hai.', 'It is raining in Lalamusa right now.'], fog: ['GT Road par ab bhi dhund hai. Gaari aahista chalayein.', 'Still fog on the GT Road. Drive slowly.'], heat: ['Garmi ka zor hai. Saaye mein baithein.', 'The heat is on. Sit in the shade.'], dust: ['Aandhi chal rahi hai. Khirkiyan band rakhein.', 'There is a dust storm. Keep the windows shut.'] };
  const EVENTS = { shaadi: ['dulha', 'Shehar mein shaadiyon ka mausam hai. Baja walay sab busy.', 'Wedding season in town. Every band is booked.'], convoy: ['truck', 'GT Road par truckon ki lambi qatar.', 'A long line of trucks on the GT Road.'], petrol: ['mandiup', 'Petrol mehnga. Mandi ke bhao bhi oopar.', 'Petrol is up, and so are prices in the market.'] };
  const FEAST = { ramzan: ['moon', 'Ramzan Mubarak. Iftar ka waqt screen par dekhein.', 'Ramzan Mubarak. Iftar times are on your screen.'], chand: ['moon', 'Chand nazar aa gaya! Kal Eid hai.', 'The moon has been sighted! Tomorrow is Eid.'], eid: ['moon', 'Poori qaum ko Eid Mubarak.', 'Eid Mubarak to the whole country.'], basant: ['kite', 'Basant! Aasman patangon se bhara hai.', 'Basant! The sky is full of kites.'], mandi: ['goat', 'Bakra mandi mein raunaq. Bhao poochne walay zyada, lene walay kam.', 'The bakra mandi is busy. Many ask the price, few buy.'], azha: ['goat', 'Bari Eid Mubarak. Parosiyon ko mat bhooliye ga.', 'Bari Eid Mubarak. Remember your neighbours.'], azadi: ['flag', 'Azadi Mubarak! Har chhat par parcham.', 'Happy Independence Day! A flag on every roof.'] };
  const TOWN = { nal: 'a water cooler', shajar: 'shade trees', batti: 'street lamps', van: 'a school van for girls', pul: 'a new bridge', gaari: 'its own ambulance' };
  const GOOD = { milk: ['doodh', 'Milk'], sugar: ['cheeni', 'Sugar'], patti: ['patti', 'Patti'], atta: ['atta', 'Atta'], ghee: ['ghee', 'Ghee'] };
  const AROUND = [
    ['train', 'Karachi se aane wali train teen ghantay late. Musafir kehte hain, aaj jaldi aa gayi.', 'The train from Karachi is three hours late. Passengers say it came early today.'],
    ['cup', 'Mahireen kehte hain din mein do cup chai kaafi hai. Awaam ne mashwara rad kar diya.', 'Experts say two cups of chai a day are enough. The public has rejected the advice.'],
    ['bijli', 'Wazir sahab ka elaan: load-shedding agle saal khatam. Pichhle saal bhi yahi kaha tha.', 'The minister says load-shedding ends next year. He said so last year too.'],
    ['ball', 'Sialkot ki football phir puri dunya mein.', 'Footballs from Sialkot are off around the world again.'],
    ['fan', 'Gujrat ke pankhon ki maang barh gayi.', 'More people are asking for fans made in Gujrat.'],
    ['cup', 'Gujranwala mein pehelwan ne ek nashte mein do kilo lassi pi li. Doosri bari bhi mangi.', 'A wrestler in Gujranwala drank two kilos of lassi at breakfast, and asked for more.'],
    ['train', 'Lalamusa junction ki ghari theek ho gayi. Ab trainon ki der bilkul sahi pata chalti hai.', 'The clock at Lalamusa junction works again. Now everyone knows exactly how late the trains are.'],
    ['truck', 'Truck art ki numaish. Pehla inaam us truck ko jis par sab se zyada mor thay.', 'A truck art show. First prize went to the truck with the most peacocks.'],
  ];
  function news(o) {
    const L = [], s = o.phase === 'plan' ? SKY[o.sky] : NOWSKY[o.sky]; if (s) L.push([o.sky, s[0], o.phase === 'plan' && o.odds < 100 ? `${s[1]} The met office is ${o.odds}% sure.` : s[1]]);
    if (o.event === 'cricket') { const m = match(o.day); L.push(['match', ...(o.phase === 'result' ? m.won ? [`Pakistan jeet gaya! ${m.opp[0]} ko ${m.by} run se haraya.`, result(m) + '.'] : [`Kaante ka muqabla tha, lekin ${m.opp[0]} jeet gaya.`, result(m) + '.'] : [`Aaj shaam Pakistan ka muqabla ${m.opp[0]} se.`, `Pakistan plays ${m.opp[0]} this evening.`])]); }
    if (EVENTS[o.event]) L.push(EVENTS[o.event]); if (FEAST[o.feast]) L.push(FEAST[o.feast]);
    if (GOOD[o.dear]) L.push(['mandiup', `Mandi mein ${GOOD[o.dear][0]} mehnga.`, `${GOOD[o.dear][1]} costs more than usual in the market.`]); if (GOOD[o.cheap]) L.push(['mandidown', `Mandi mein ${GOOD[o.cheap][0]} sasta. Aaj le lein.`, `${GOOD[o.cheap][1]} is cheap in the market. A good day to buy.`]);
    if (TOWN[o.town]) L.push(['town', 'Lalamusa ke ek dhabay ne poori sarak ka kaam kar diya.', `A dhaba in Lalamusa has given its road ${TOWN[o.town]}.`]);
    if (o.stars >= 4.5) L.push(['cup', 'Lalamusa ka ek dhaba poori GT Road par mashhoor.', 'One dhaba in Lalamusa is famous all along the GT Road.']);
    for (const i of [0, 3]) L.push(AROUND[(o.day * 3 + i * 5) % AROUND.length]); return L;
  }

  // ---- the final of 1992, shown again whenever there is no match
  const FINAL = [['Melbourne, 25 March 1992. Pakistan 249, chhe out.', 'Pakistan made 249 for 6.'], ['Yeh do gendein yaad hain? Do gend, do wicket.', 'Remember these two balls? Two balls, two wickets.'], ['Sab ko pata hai kya hoga. Phir bhi koi nahi uthta.', 'Everyone knows how it ends. Still nobody gets up.'], ['England 227 par all out. Pakistan world champion!', 'England all out for 227. Pakistan are world champions!']];

  // ---- the words under the picture: [Urdu, English]
  const SPAN = 5.4, beat = (n, now) => Math.floor(now / SPAN) % n;
  function lines(k, o) { return k === 'news' ? news(o) : k === 'drama' ? drama(o).e.slice(2) : k === 'film' ? film(o).slice(3) : k === 'final' ? FINAL : []; }
  function words(k, o, now) {
    if (k === 'off') return ['', '']; if (k === 'news') { const x = news(o), i = beat(x.length, now); return [x[i][1], x[i][2]]; }
    if (k === 'drama' || k === 'film') { const L = lines(k, o), x = L[beat(L.length, now)]; return [x[1], x[2]]; } if (k === 'final') return FINAL[beat(4, now)];
    if (k === 'iftar') { const m = Math.max(1, Math.round((2 - o.hour) * 60)); return ['Sabr ka phal meetha hota hai.', `${m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} minutes`} to iftar.`]; }
    const s = score(o.day, o.p), T = s.m.opp[0]; if (s.part === 'break') return ['Waqfa. Ek cup chai ka time hai.', `Pakistan made ${s.runs}. ${T} needs ${s.m.total + 1} to win.`];
    if (s.part === 'end') return [s.m.won ? 'Jeet gaye! Jeet gaye!' : 'Haar gaye. Lekin kya khele!', result(s.m) + '.']; const b = s.ball, say = b === 'w' ? s.part === 1 ? 'Out! Oh ho, yeh kya kiya?' : 'Out! Out hai! Udaa di wicket!' : b === 6 ? s.part === 1 ? 'Chakka! Gend stadium se bahar!' : 'Chakka khaya. Koi baat nahi.' : b === 4 ? s.part === 1 ? 'Chauka! Kya shot hai!' : 'Chauka. Fielder kahan tha?' : b === 0 ? s.part === 1 ? 'Koi run nahi.' : 'Shabash! Khaali gend.' : `${b === 1 ? 'Ek run' : b === 2 ? 'Do run' : 'Teen run'}.`;
    return [say, s.part === 1 ? `Pakistan ${s.runs} for ${s.out} after ${s.overs} overs.` : `${T} ${s.runs} for ${s.out}. ${nRuns(Math.max(0, s.need))} needed from ${s.balls} balls.`];
  }
  // every pair of lines a programme can show today, so that the box under the picture can keep one height
  const all = (k, o) => k === 'news' ? news(o).map(x => x.slice(1)) : k === 'drama' || k === 'film' ? lines(k, o).map(x => x.slice(1, 3)) : k === 'final' ? FINAL : k === 'match' ? [['Chakka! Gend stadium se bahar!', `${match(o.day).opp[0]} 188 for 8. 188 runs needed from 88 balls.`], ['Waqfa. Ek cup chai ka time hai.', `Pakistan made 188. ${match(o.day).opp[0]} needs 188 to win.`]] : [];
  function title(k, o) {
    if (k === 'news') return ['Khabrain', 'The news']; if (k === 'drama') { const d = drama(o); return [SERIAL, `Drama, episode ${d.n}${d.again ? ', shown again' : ''}`]; } if (k === 'film') return [film(o)[0], 'Old Punjabi film']; if (k === 'final') return ['The 1992 final', 'World Cup, shown again'];
    if (k === 'match') return [`Pakistan v ${match(o.day).opp[0]}`, 'Live']; if (k === 'iftar') return ['Iftar transmission', 'Until the azan']; return ['No picture', ''];
  }

  // ---- pictures. T holds the drawing tools of art.js.
  function painter(T) {
    const { R, mix, oval, mini, text, textWidth, bust, person, C } = T, up = s => s.toUpperCase().replace(/’/g, "'").replace(/%/g, ' PERCENT').replace(/[^A-Z0-9'&. -]/g, ' ');
    const PIC = {
      clear(F, n) { F(0, 0, 48, 34, '#6fc3ea'); F(30, 4, 10, 10, '#ffd84a'); F(28, 6, 14, 6, '#ffd84a'); F(6 + n % 6, 8, 12, 3, '#ffffff'); F(0, 24, 48, 10, '#6ab04a'); F(0, 24, 48, 1, '#a5d86a'); },
      heat(F, n) { F(0, 0, 48, 34, '#ff9a3a'); F(14, 3, 20, 18, '#ffe06b'); F(12, 6, 24, 12, '#ffe06b'); F(0, 24, 48, 10, '#c98a3a'); for (let i = 0; i < 5; i++) F(4 + i * 9, 20 + (i + (n * 2 | 0)) % 3, 5, 1, '#fff3b0'); },
      rain(F, n) { F(0, 0, 48, 34, '#5a7896'); F(8, 5, 32, 8, '#dce8f0'); F(14, 2, 16, 4, '#dce8f0'); F(8, 11, 32, 2, '#a9bccb'); for (let i = 0; i < 12; i++) F(4 + i * 7 % 42, 14 + (i * 5 + n * 16 | 0) % 18, 1, 3, '#cfe8ff'); },
      fog(F, n) { F(0, 0, 48, 34, '#b9c4ca'); F(0, 24, 48, 10, '#8a949a'); for (let i = 0; i < 5; i++) F((i * 13 + n * 3 | 0) % 60 - 12, 5 + i * 6, 22, 2, '#dfe6ea'); F(18, 21, 3, 3, '#fff3b0'); F(28, 21, 3, 3, '#fff3b0'); },
      dust(F, n) { F(0, 0, 48, 34, '#c98a4a'); for (let i = 0; i < 9; i++) F((i * 17 + n * 30 | 0) % 60 - 12, 2 + i * 4, 14, 1, i % 2 ? '#e8b878' : '#9a6230'); F(30, 10, 2, 22, '#5d3318'); F(24, 8, 14, 5, '#5a7a3a'); },
      match(F) { F(0, 0, 48, 34, '#3da84f'); F(18, 0, 12, 34, '#d9c48a'); for (const x of [20, 23, 26]) F(x, 12, 1, 14, '#fff8ec'); F(20, 11, 7, 1, '#fff8ec'); F(34, 20, 6, 6, '#c4142d'); F(36, 20, 1, 6, '#ffffff'); F(6, 6, 5, 18, '#e9c48a'); F(7, 24, 2, 6, '#5d3318'); },
      moon(F, n) { F(0, 0, 48, 34, '#1a2352'); F(20, 5, 10, 18, '#ffe89a'); F(17, 8, 14, 12, '#ffe89a'); F(23, 6, 9, 14, '#1a2352'); F(36, 7, 2, 2, '#ffffff'); F(8, 12, 1, 1, '#ffffff'); F(41, 18, 1, 1, '#ffffff'); F(0, 28, 48, 6, '#0c1230'); F(6, 22, 8, 6, '#0c1230'); F(9, 18, 2, 4, '#0c1230'); },
      kite(F, n) { F(0, 0, 48, 34, '#8fd0f0'); const y = Math.round(Math.sin(n * 2) * 2); for (let i = 0; i < 6; i++) F(18 - i, 6 + i + y, 1 + i * 2, 1, '#ff5fa0'); for (let i = 0; i < 6; i++) F(13 + i, 12 + i + y, 11 - i * 2, 1, '#ffc93c'); for (let i = 0; i < 8; i++) F(19 + i * 3, 17 + i * 2 + y, 2, 1, '#ffffff'); F(34, 6, 5, 5, '#2fa6a4'); },
      goat(F) { F(0, 0, 48, 34, '#f0cf94'); F(0, 26, 48, 8, '#b97a40'); F(14, 13, 18, 9, '#fffaf0'); F(30, 7, 7, 8, '#fffaf0'); F(36, 10, 3, 3, '#e8c8b0'); F(30, 4, 2, 4, '#5d3318'); F(33, 9, 1, 1, '#1c1226'); F(27, 9, 4, 2, '#8a5a34'); for (const x of [15, 19, 27, 30]) F(x, 22, 2, 7, '#e8dcc8'); F(29, 15, 9, 2, '#c4142d'); },
      flag(F, n) { F(0, 0, 48, 34, '#bfe6f6'); F(9, 3, 2, 31, '#8a949a'); for (let i = 0; i < 28; i++) { const y = 5 + Math.round(Math.sin(i * .35 - n * 4)); F(11 + i, y, 1, 17, i < 7 ? '#ffffff' : '#0f6a3a'); } F(24, 9, 7, 9, '#ffffff'); F(26, 9, 6, 7, '#0f6a3a'); F(31, 9, 2, 2, '#ffffff'); },
      train(F, n) { F(0, 0, 48, 34, '#9fcfe6'); F(0, 26, 48, 8, '#a58a5a'); F(0, 27, 48, 1, '#5a5a64'); const x = Math.round(48 - n * 7 % 110); F(x, 11, 20, 14, '#1f7a4a'); F(x, 16, 20, 2, '#ffc93c'); F(x + 2, 13, 5, 4, '#dff0ff'); for (const q of [22, 45]) { F(x + q, 13, 21, 12, '#c4142d'); for (let i = 0; i < 3; i++) F(x + q + 2 + i * 6, 15, 4, 4, '#fff3b0'); } for (let i = 0; i < 9; i++) F(x + 2 + i * 7, 25, 3, 2, '#1c1226'); },
      cup(F, n) { F(0, 0, 48, 34, '#0c6f6c'); F(17, 11, 14, 18, '#eefaf8'); F(17, 14, 14, 13, '#c47a3a'); F(17, 14, 3, 13, '#e0a868'); for (let i = 0; i < 3; i++) F(20 + i * 4 + Math.round(Math.sin(n * 3 + i)), 3 + i % 2 * 2, 1, 5, '#ffffff'); F(12, 29, 24, 2, '#dfe8ec'); },
      bijli(F, n) { F(0, 0, 48, 34, '#20203a'); F(10, 4, 2, 30, '#6b4020'); F(4, 8, 14, 2, '#6b4020'); F(12, 9, 36, 1, '#4a4a5a'); const on = n % 3 > 2.2; F(30, 12, 9, 9, on ? '#ffe06b' : '#6a6a7a'); F(32, 21, 5, 4, '#8a949a'); F(34, 9, 1, 3, '#4a4a5a'); },
      ball(F, n) { F(0, 0, 48, 34, '#6ab04a'); const y = 8 + Math.round(Math.abs(Math.sin(n * 3)) * -5); F(18, y + 3, 13, 9, '#ffffff'); F(20, y + 1, 9, 13, '#ffffff'); F(23, y + 5, 4, 4, '#1c1226'); F(18, y + 4, 2, 3, '#1c1226'); F(29, y + 8, 2, 3, '#1c1226'); F(19, 28, 11, 2, '#4a8a34'); },
      fan(F, n) { F(0, 0, 48, 34, '#f0d8a8'); F(23, 18, 3, 12, '#8a949a'); F(17, 30, 15, 2, '#5a6a74'); F(15, 3, 19, 17, '#dfe8ec'); F(16, 4, 17, 15, '#a9bccb'); const q = Math.floor(n * 10) % 2; if (q) { F(23, 5, 3, 13, '#2456c7'); F(18, 10, 13, 3, '#2456c7'); } else for (let i = 0; i < 5; i++) { F(19 + i * 2, 6 + i * 2, 3, 2, '#2456c7'); F(28 - i * 2, 6 + i * 2, 3, 2, '#2456c7'); } },
      truck(F, n) { F(0, 0, 48, 34, '#f0b060'); F(0, 25, 48, 9, '#5a5560'); const x = 6 + Math.round(Math.sin(n * 8) * .6); F(x + 10, 4, 24, 19, '#c4142d'); F(x + 12, 6, 20, 5, '#ffc93c'); F(x + 12, 13, 6, 7, '#2fa6a4'); F(x + 20, 13, 6, 7, '#ff5fa0'); F(x, 9, 10, 14, '#1f7a4a'); F(x + 1, 11, 6, 5, '#dff0ff'); F(x, 5, 12, 4, '#ffc93c'); for (const q of [2, 16, 27]) F(x + q, 22, 6, 6, '#1c1226'); },
      dulha(F, n) { F(0, 0, 48, 34, '#6a1836'); for (let i = 0; i < 8; i++) F(2 + i * 6, 2 + i % 2 * 2, 2, 3, (i + (n * 3 | 0)) % 2 ? '#ffe06b' : '#ff8ab8'); F(17, 14, 14, 13, '#c98d62'); F(15, 8, 18, 7, '#fffaf0'); F(22, 4, 4, 5, '#c4142d'); for (let i = 0; i < 6; i++) F(16 + i * 3, 14, 1, 12, '#ffc93c'); F(12, 27, 24, 7, '#fffaf0'); },
      mandiup(F, n, d = 1) { F(0, 0, 48, 34, '#c9a06a'); for (const [x, y] of [[4, 18], [15, 20], [9, 8]]) { F(x, y, 11, 13, '#e8d4a8'); F(x, y, 11, 2, '#8a6a3a'); F(x + 2, y + 5, 7, 3, '#c4142d'); } const k = d > 0 ? '#c4142d' : '#1f8a4c', o = Math.round(Math.sin(n * 4)); for (let i = 0; i < 6; i++) F(35 - i, (d > 0 ? 6 + i : 26 - i) + o, 2 + i * 2, 1, k); F(33, (d > 0 ? 12 : 8) + o, 6, 13, k); },
      mandidown(F, n) { PIC.mandiup(F, n, -1); },
      town(F, n) { F(0, 0, 48, 34, '#8fd0f0'); F(0, 25, 48, 9, '#8a7a6a'); for (const x of [6, 34]) { F(x + 3, 14, 2, 12, '#5d3318'); F(x, 6, 9, 10, '#4a9a3a'); F(x + 1, 5, 5, 3, '#7ac25a'); } F(22, 5, 1, 21, '#5a6a74'); F(22, 5, 6, 1, '#5a6a74'); F(26, 6, 3, 2, '#ffe06b'); F(17, 29, 14, 1, '#fff8ec'); },
    };
    const at = (c, x, y) => (i, j, w, h, col) => R(c, x + i, y + j, w, h, col);
    const clip = (c, x, y, w, h, f) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); f(); c.restore(); };
    const talks = (now, v = true) => v && Math.sin(now * 13) + Math.sin(now * 7.3) > .1, shut = (now, q) => (now + q) % 4.1 < .13;
    const paint = {
      news(c, o, now, mv) {
        const F = at(c, 0, 0), L = news(o), i = beat(L.length, now), x = L[i], k = now % SPAN; for (let j = 0; j < 12; j++) F(0, j * 7, W, 7, mix('#0f2a66', '#2f6ab8', j / 13)); for (let j = 0; j < 7; j++) for (let q = 0; q < 14; q++) if ((q * 7 + j * 11) % 9 < 5) F(3 + q * 10, 5 + j * 9, 5, 2, '#3f7ac8');
        F(82, 9, 52, 38, '#fff8ec'); F(83, 10, 50, 36, '#c4142d'); clip(c, 84, 11, 48, 34, () => (PIC[x[0]] || PIC.cup)(at(c, 84, 11), mv ? now : 1)); if (mv && k < .16) F(84, 11, 48, 34, '#ffffff');
        bust(c, 42, 77, o.day % 2 ? CAST.readerA : CAST.readerB, { talk: mv && k < SPAN - .7 && talks(now), shut: mv && shut(now, 1) });
        F(0, 73, W, 12, '#7d1424'); F(0, 73, W, 2, '#ffc93c'); F(0, 75, W, 1, '#b8324a'); mini(c, 'KHABRAIN', 96, 77, '#fff8ec'); F(6, 69, 14, 4, '#fff8ec'); F(6, 72, 14, 1, '#c9d5dc'); F(64, 66, 2, 7, '#1c1226'); F(63, 63, 4, 4, '#4a4a5a');
        F(0, 84, W, 8, '#0c1a40'); const t = L.map(z => up(z[2])).join('   -   ') + '   -   ', n = mini.width(t) + 1, X = mv ? -Math.floor(now * 22 % n) : 4; clip(c, 0, 84, W, 8, () => { mini(c, t, X, 86, '#ffe89a'); if (mv && X + n < W) mini(c, t, X + n, 86, '#ffe89a'); });
      },
      talk(c, o, now, mv, E, room) {
        const L = E.slice(E.length - 4), i = beat(L.length, now), x = L[i], k = mv ? now % SPAN : 1, z = x[3] && mv ? k < .5 ? 1 : k < .85 ? 2 : 3 : 1, who = x[0], X = who ? 104 : 36, Y = 90;
        c.save(); if (z > 1) { c.translate(70, 48); c.scale(z, z); c.translate(-X - (who ? -1 : 1), -(Y - 34)); } room.back(at(c, 0, 0), now); [0, 1].forEach(j => bust(c, j ? 104 : 36, Y + (mv && j === who && k < 2.6 && Math.sin(now * 6) > .5 ? -1 : 0), CAST[E[E.length - 6 + j]], { dir: j ? -1 : 1, talk: mv && j === who && k < 2.8 && talks(now), shut: mv && shut(now, j * 2), up: room.arm && room.arm(j, who, x[3]) })); if (room.front) room.front(c, at(c, 0, 0), now, who, x[3], E); c.restore();
        if (z > 1 && (k < .56 || k > .85 && k < .91)) R(c, 0, 0, W, H, '#ffffff');
      },
      drama(c, o, now, mv) {
        paint.talk(c, o, now, mv, drama(o).e, { back(F) {
          F(-60, -40, 260, 180, '#d9a77c'); for (let x = -60; x < 200; x += 12) F(x, -40, 5, 180, '#e2b58c'); F(-60, 72, 260, 60, '#8a4a34'); F(-60, 72, 260, 2, '#5d2c1c');
          F(4, 6, 24, 34, '#7a1836'); F(7, 8, 18, 30, '#bfe0f0'); F(4, 6, 6, 40, '#a82850'); F(22, 6, 6, 40, '#a82850'); F(2, 4, 28, 3, '#c99a3a'); F(108, 10, 22, 16, '#c99a3a'); F(110, 12, 18, 12, '#8fbf9a'); F(110, 18, 18, 6, '#5a8a5a');
          F(52, 8, 36, 72, '#5d2c14'); F(54, 10, 15, 66, '#8a4a22'); F(71, 10, 15, 66, '#8a4a22'); for (const x of [56, 73]) { F(x, 14, 11, 22, '#a8602e'); F(x, 42, 11, 28, '#a8602e'); } F(67, 38, 2, 4, '#ffc93c'); F(71, 38, 3, 6, '#ffc93c'); F(72, 40, 1, 2, '#1c1226'); F(50, 5, 40, 4, '#7a3a1c');
        } });
      },
      film(c, o, now, mv) {
        const f = film(o); paint.talk(c, o, now, mv, f, { back(F, n) {
          for (let j = -5; j < 9; j++) F(-60, j * 7, 260, 7, mix('#ffcf5a', '#e8743a', Math.max(0, 1 - j / 9))); oval(c, 70, 40, 13, 13, '#fff0a8'); F(-60, 56, 260, 80, '#b8941c'); for (let i = 0; i < 90; i++) F(-58 + i * 37 % 256, 57 + i * 7 % 40, 2, 2, i % 3 ? '#ffdf3a' : '#7a8a24'); F(-60, 55, 260, 2, '#6a7a24');
          F(62, 46, 16, 11, '#a8703a'); F(60, 43, 20, 4, '#7a4a1c'); F(68, 50, 4, 7, '#3a1c10'); F(16, 24, 4, 34, '#4a2c14'); F(4, 12, 28, 16, '#4a6a24'); F(9, 7, 18, 8, '#5a7a2c');
        }, arm: (j, who, hot) => !j && who === 0 && hot && f[0] !== 'Gandasa te Gulab', front(c2, F, n, who, hot) { if (f[1] === 'hero' && f[0] !== 'Thanedar te Chor') { const h = who === 0 && hot ? 0 : 14; F(52, 20 + h, 2, 74, '#6b4020'); F(54, 20 + h, 7, 3, '#dfe8ec'); F(54, 23 + h, 9, 7, '#dfe8ec'); F(54, 30 + h, 6, 3, '#aebbc3'); F(62, 24 + h, 1, 5, '#ffffff'); } if (f[2] === 'rano') for (let i = 0; i < 5; i++) F(78 + i * 11, 84 - i % 2 * 3, 3, 3, i % 2 ? '#ff5fa0' : '#fffaf0'); } });
        R(c, 0, 0, W, H, 'rgba(120,64,16,.2)'); R(c, 0, 0, W, 7, '#0c080a'); R(c, 0, H - 7, W, 7, '#0c080a'); if (mv) { const q = Math.floor(now * 9); for (const i of [0, 1]) if ((q + i * 3) % 5 < 2) R(c, (q * 53 + i * 71) % W, 7, 1, H - 14, 'rgba(255,240,200,.35)'); R(c, (q * 31) % W, 7 + (q * 17) % 74, 2, 1, '#1c1208'); R(c, (q * 67) % W, 7 + (q * 29) % 74, 1, 2, '#fff3d0'); if (q % 23 === 0) R(c, 0, 0, W, H, 'rgba(255,240,200,.18)'); }
      },
      iftar(c, o, now, mv) {
        const F = at(c, 0, 0), m = Math.max(1, Math.round((2 - o.hour) * 60)); for (let j = 0; j < 14; j++) F(0, j * 7, W, 7, mix('#2a1f5a', '#ff8a4a', (j / 13) ** 1.4)); for (let i = 0; i < 14; i++) if (!mv || Math.sin(now * 2 + i) > -.6) F(i * 41 % W, 4 + i * 13 % 34, 1, 1, '#ffffff'); F(108, 10, 8, 14, '#ffe89a'); F(106, 12, 11, 10, '#ffe89a'); F(110, 10, 8, 11, '#4a2f66');
        const k = '#1c1230'; F(0, 76, W, 16, k); F(48, 56, 44, 22, k); oval(c, 70, 54, 15, 13, k); F(69, 34, 2, 8, k); F(67, 32, 3, 3, '#ffe89a'); for (const x of [26, 108]) { F(x, 34, 6, 44, k); F(x - 1, 44, 8, 2, k); F(x + 1, 28, 4, 6, k); F(x + 2, 24, 2, 4, k); } for (const x of [54, 67, 80]) { F(x, 64, 6, 12, '#ffb84a'); F(x + 1, 62, 4, 2, '#ffb84a'); }
        F(0, 82, W, 10, '#0f5a3a'); F(0, 82, W, 1, '#ffc93c'); const t = `IFTAR ${Math.floor(m / 60)} H ${String(m % 60).padStart(2, '0')} MIN`; mini(c, t, 70 - (mini.width(t) >> 1), 85, '#fff8ec');
      },
      final(c, o, now, mv) { const i = beat(4, now); play(c, now, mv, { ball: i === 1 || i === 3 ? 'w' : i === 0 ? 4 : 1, key: 'f' + Math.floor(now / SPAN), bat: i === 0 ? ['#8fd68a', '#8fd68a'] : ['#9ad0f0', '#9ad0f0'], bowl: i === 0 ? '#9ad0f0' : '#8fd68a', left: ['PAK 249-6', '', 'ENG 208-9', 'ENG 227'][i] || 'ENG 141-6', right: ['50.0', '35.0', '', '49.2'][i], tag: '1992', party: i === 3 }); },
      match(c, o, now, mv) { const s = score(o.day, o.p), M = s.m.opp, green = '#0f8a4a', pak = s.part === 1 || s.part === 'break'; play(c, now, mv, { ball: s.part === 'break' ? null : s.ball, key: s.part + ':' + s.i, bat: pak ? [green, green] : [M[2], M[2]], bowl: pak ? M[2] : green, left: `${pak ? 'PAK' : M[1]} ${s.runs}-${s.out}`, right: s.overs, mid: pak ? '' : s.part === 'end' ? '' : `NEED ${s.need}`, tag: 'LIVE', party: s.part === 'end' && s.m.won, rest: s.part === 'break' || s.part === 'end' && !s.m.won, end: s.part === 'end' ? up(s.m.won ? 'PAKISTAN WON' : M[0] + ' WON') : '' }); },
      off(c, o, now) { const F = at(c, 0, 0); F(0, 0, W, H, '#14141c'); for (let i = 0; i < 26; i++) F(18 + i, 10 + i, 10, 1, '#1d1d28'); for (let i = 0; i < 20; i++) F(40 + i, 10 + i, 4, 1, '#1d1d28'); },
    };
    // one ball: the run-up, the ball down the pitch, the shot. big is for the shout of the crowd.
    let ball = { key: '', from: -99, was: null }, big = -99; const BALL = 3.6, DIR = [[-1, -.5], [1, -.35], [-.6, .7], [.9, .5], [-.2, -1], [.35, -1]];
    function play(c, now, mv, d) {
      const F = at(c, 0, 0); if (d.key !== ball.key && now - ball.from > BALL) ball = { key: d.key, from: now, b: d.ball, n: (ball.n | 0) + 1 }; const k = mv ? Math.min(1, (now - ball.from) / BALL) : .72, b = mv ? ball.b : d.ball, idle = mv && now - ball.from > BALL + 1.6 || d.rest || d.party;
      const crowd = (y0, y1, jump) => { for (let j = 0, y = y0; y < y1; y += 4, j++) for (let x = j % 2 * 2 - 1; x < W; x += 5) { const q = (x * 7 + j * 13) % 11, h = jump && Math.sin(now * 9 + q) > .2 ? -1 : 0; F(x, y + h, 3, 3, ['#0f8a4a', '#ffffff', '#e8c090', '#0f8a4a', '#c4142d', '#ffc93c', '#8a5a34', '#2456c7', '#0f6a3a', '#e0ac80', '#1c1226'][q]); } };
      if (idle && (d.party || (now * .13 | 0) % 2 || d.rest)) { // the stands, from close by
        F(0, 0, W, H, '#2a3a5a'); crowd(0, 40, d.party); for (let i = 0; i < 5; i++) { const x = 16 + i * 27, hop = mv && (d.party || Math.sin(now * 2 + i) > .8) ? Math.round(Math.abs(Math.sin(now * 7 + i * 2)) * 4) : 0, kf = i % 3 === 1; F(x - 9, 66 - hop, 18, 30, i % 2 ? '#0f8a4a' : '#ffffff'); F(x - 6, 50 - hop, 12, 14, SK[i % 3]); F(x - 7, 46 - hop, 14, 6, kf ? '#ff5fa0' : '#2a1a22'); if (kf) F(x - 8, 48 - hop, 3, 20, '#ff5fa0'); F(x - 3, 56 - hop, 2, 2, '#1c1226'); F(x + 2, 56 - hop, 2, 2, '#1c1226'); F(x - 2, 60 - hop, 5, d.party ? 3 : 1, '#7a2430'); if (d.party || i % 2) { F(x + 9, 40 - hop, 3, 30, SK[i % 3]); F(x + 10, 28 - hop, 1, 16, '#8a949a'); F(x + 11, 28 - hop + Math.round(Math.sin(now * 8 + i)), 13, 9, '#0f6a3a'); F(x + 11, 28 - hop + Math.round(Math.sin(now * 8 + i)), 3, 9, '#ffffff'); } }
      } else {
        F(0, 0, W, 20, '#2a3a5a'); crowd(1, 17, now - big < 1.6); F(0, 18, W, 5, '#fff8ec'); ['CHAI', 'LASSI', 'RUSK', 'GHEE'].forEach((t, i) => { F(i * 35, 18, 34, 5, ['#c4142d', '#2456c7', '#1f7a4a', '#b8620c'][i]); mini(c, t, i * 35 + 17 - (mini.width(t) >> 1), 18, '#ffffff'); });
        F(0, 23, W, H, '#4aa84a'); for (let j = 0; j < 7; j++) F(0, 23 + j * 10, W, 5, '#54b454'); for (let y = 30; y < H; y++) { const w = 8 + (y - 30) * .5; F(Math.round(70 - w), y, Math.round(w * 2), 1, y % 9 < 1 ? '#cdb478' : '#d9c48a'); } F(56, 41, 28, 1, '#ffffff'); F(44, 78, 52, 1, '#ffffff');
        const hit = b !== null && k > .52, out = b === 'w' && hit; for (const x of [67, 70, 73]) F(x + (out ? (x - 70) * Math.min(3, Math.round((k - .52) * 14)) : 0), 31 - (out ? Math.round(Math.sin(Math.min(1, (k - .52) * 3) * Math.PI) * 6) : 0), 1, 9, '#fff8ec'); if (!out) F(67, 30, 7, 1, '#fff8ec');
        const man = (x, y, s, o2) => { c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(s, s); person(c, 0, 0, o2.k, o2); c.restore(); }, run = hit && b >= 1 && b <= 3 && k < .92;
        for (const [x, y, q] of [[18, 40, 0], [122, 38, 1], [26, 62, 2], [118, 64, 3]]) man(x + (hit && !mv ? 0 : hit ? Math.sin(now * 9 + q) * 1.5 : 0), y, .55, { k: suit(d.bowl, q), dir: q % 2 ? -1 : 1, walk: hit && mv ? now * 1.4 : 0 }); man(81, 33, .5, { k: suit('#fffaf0', 4), dir: -1 });
        // batsman and his partner, the ball, the bowler
        man(61 + (run ? 22 * Math.sin(k * 14) : 0), 43, .75, { k: suit(d.bat[0], 5), dir: 1, walk: run && mv ? now * 1.6 : 0 }); if (!run) { const s = hit ? 1 : 0; F(66 + s * 2, 30 - s * 4, 2, 11, '#e9c48a'); F(66 + s * 2, 28 - s * 4, 2, 2, '#5d3318'); }
        if (k < .44) man(82, 96 - k * 30, 1.15, { k: suit(d.bowl, 6), dir: -1, walk: mv ? now * 1.8 : 0, raise: k > .34 }); else man(80, 84 + (k - .44) * 4, 1.1, { k: suit(d.bowl, 6), dir: -1, raise: out });
        let x = 76, y = 60, r = 2; if (k < .4) y = -9; else if (k < .52) { const q = (k - .4) / .12; x = 77 - 8 * q; y = 56 - 20 * q + Math.sin(q * Math.PI) * 6; } else if (b === 'w' || !b) { x = 70 + (k - .52) * 14; y = 34 - (k - .52) * 8; } else { const q = Math.min(1, (k - .52) / .3), [a, e] = DIR[(ball.n | 0) % DIR.length], far = b === 6 ? 1.25 : b === 4 ? 1 : .55; x = 69 + a * 62 * q * far; y = 38 + e * (e < 0 ? 24 : 44) * q * far - (b === 6 ? Math.sin(q * Math.PI * .8) * 26 : 0); r = b === 6 ? 2 + Math.round(Math.sin(q * Math.PI) * 2) : 2; } if (y > -4 && b !== null) { F(x - 1, y - 1, r + 2, r + 2, '#5a0c18'); F(x, y, r, r, '#ffffff'); }
        const shout = b === 'w' ? 'OUT' : b === 6 ? 'CHAKKA' : b === 4 ? 'CHAUKA' : ''; if (hit && k > .62 && shout) { if (mv && ball.said !== ball.key) { ball.said = ball.key; big = now; } if (!mv || now * 5 % 1 < .75) { const w = textWidth(shout), X = 70 - (w >> 1); F(X - 5, 54, w + 10, 15, b === 'w' ? '#c4142d' : '#ffc93c'); F(X - 5, 54, w + 10, 1, '#ffffff'); text(c, shout, X, 58, b === 'w' ? '#ffffff' : '#7d1424'); } }
      }
      if (d.party && now - big > 1) big = now; if (d.end) { const w = mini.width(d.end); F(66 - (w >> 1), 8, w + 8, 11, '#c4142d'); F(66 - (w >> 1), 8, w + 8, 1, '#ffc93c'); mini(c, d.end, 70 - (w >> 1), 11, '#ffffff'); }
      F(0, H - 11, W, 11, '#0c1a40'); F(0, H - 11, W, 1, '#ffc93c'); mini(c, d.left, 4, H - 8, '#ffffff'); mini(c, d.right, W - 4 - mini.width(d.right), H - 8, '#ffe89a'); if (d.mid) mini(c, d.mid, 74 - (mini.width(d.mid) >> 1), H - 8, '#8ff0c8'); const w = mini.width(d.tag); F(W - w - 8, 3, w + 6, 9, d.tag === 'LIVE' ? '#c4142d' : '#0c1a40'); mini(c, d.tag, W - w - 5, 5, '#ffffff');
    }
    const suits = {}, suit = (col, i) => suits[col + i] || (suits[col + i] = { skin: SK[i % 3], top: col, shal: col === '#fffaf0' ? '#2a2a34' : col, hat: 0 });
    const screen = (c, k, o, now, mv) => { c.imageSmoothingEnabled = false; paint[k](c, o, now, mv); };
    // the TV up close: 170 by 142, with the people of the dhaba watching from below
    const pane = typeof document === 'undefined' ? null : document.createElement('canvas'); if (pane) { pane.width = W; pane.height = H; }
    function set(cv, k, o, now, mv, heads, wall = ['#1f8f94', '#2fa8aa', '#146a70']) {
      const c = cv.getContext('2d'), F = at(c, 0, 0); c.imageSmoothingEnabled = false; F(0, 0, 170, 142, wall[2]); for (let j = 0; j < 18; j++) for (let x = -(j % 2) * 10; x < 170; x += 20) F(x, j * 8, 19, 7, (x * 7 + j * 5 + 40) % 11 < 2 ? wall[1] : wall[0]);
      for (const d of [-1, 1]) for (let i = 0; i < 22; i++) F(85 + d * (6 + i), 13 - (i * .55 | 0), 2, 1, '#aebbc3'); F(5, 13, 160, 108, '#2a1430'); F(6, 14, 158, 106, '#7a4622'); F(6, 14, 158, 2, '#b97a40'); for (let i = 0; i < 9; i++) F(8 + i * 41 % 140, 17 + i * 23 % 90, 14, 1, '#6b3a1a'); F(6, 118, 158, 2, '#4a2712');
      F(11, 18, 148, 97, '#1c1218'); F(12, 19, 146, 95, '#0c080c'); const p = pane.getContext('2d'); screen(p, k, o, now, mv); c.drawImage(pane, 15, 20); if (k !== 'off') { c.fillStyle = 'rgba(10,6,20,.13)'; for (let y = 21; y < 112; y += 3) c.fillRect(15, y, W, 1); } c.fillStyle = 'rgba(255,255,255,.1)'; for (let i = 0; i < 26; i++) c.fillRect(20 + i, 22 + i, 9, 1); for (const [x, y] of [[15, 20], [154, 20], [15, 111], [154, 111]]) F(x, y, 1, 1, '#0c080c');
      F(150, 116, 3, 2, k === 'off' ? '#5a3a3a' : '#ff3a3a'); for (let i = 0; i < 9; i++) F(16 + i * 3, 116, 2, 2, '#3a1f10'); mini(c, 'NOOR', 78, 115, '#e8c078');
      // the crochet cover every good TV wears
      for (let i = 0; i < 14; i++) { const x = 45 + i * 6, h = 7 + Math.round((1 - Math.abs(i - 6.5) / 7) * 5); F(x, 11, 6, h - 3, '#fff8ec'); F(x + 1, 11 + h - 3, 4, 2, '#fff8ec'); F(x + 2, 14, 2, 2, '#ff8ab8'); F(x + 2, 12, 1, 1, '#e8d8c0'); } F(45, 11, 84, 1, '#ffffff');
      heads.forEach((h, i) => { const n = heads.length, x = Math.round(85 + (i - (n - 1) / 2) * 41), hop = mv && now - big < 1.6 ? Math.round(Math.abs(Math.sin((now - big) * 6 + i)) * 7) : mv && Math.sin(now * .9 + i * 2) > .93 ? 1 : 0; head(F, x, 153 - hop, h, hop > 3); });
    }
    // the back of a head, darker than by day because the light comes from the TV
    function head(F, x, y, k, up2) {
      const ink = '#1c0e24', shade = (col, q = .38) => mix(col, '#1a0c30', q), top = shade(k.shawl || k.vest || k.top), sk = shade(k.skin), hr = k.grey ? '#8f8894' : '#1f1218', hl = k.grey ? '#aaa3ae' : '#38242e';
      const blob = (w, h, j, col, r = 3) => { for (let i = 0; i < h; i++) { const q = i < r ? r - i : i >= h - r ? i - (h - r) + 1 : 0, cut = q > 2 ? 4 : q > 1 ? 2 : q; F(x - w / 2 + cut, y - j + i, w - cut * 2, 1, col); } };
      F(x - 17, y - 9, 34, 14, ink); F(x - 14, y - 11, 28, 3, ink); F(x - 16, y - 8, 32, 13, top); F(x - 13, y - 10, 26, 3, top); F(x - 16, y - 8, 4, 13, mix(top, '#000000', .25)); F(x - 13, y - 10, 26, 1, mix(top, '#ffffff', .2));
      if (up2) for (const d of [-1, 1]) { const q = x + d * 18; F(q - 4, y - 40, 8, 38, ink); F(q - 3, y - 39, 6, 8, sk); F(q - 3, y - 31, 6, 29, top); }
      if (k.f) { const u = shade(k.dup, .3); blob(28, 34, 36, ink, 4); blob(26, 32, 35, u, 4); F(x - 13, y - 14, 26, 11, u); F(x - 13, y - 14, 5, 11, mix(u, '#1a0c30', .3)); F(x - 1, y - 32, 1, 28, mix(u, '#1a0c30', .25)); F(x + 6, y - 28, 1, 22, mix(u, '#ffffff', .2)); F(x - 13, y - 5, 26, 1, shade(C.gold, .2)); return; }
      F(x - 5, y - 13, 10, 6, ink); F(x - 4, y - 13, 8, 5, sk); F(x - 4, y - 10, 8, 1, mix(sk, '#1a0c30', .3)); F(x - 14, y - 25, 28, 6, ink); F(x - 13, y - 24, 26, 4, sk); blob(24, 25, 36, ink, 4); blob(22, 23, 35, hr, 4); F(x - 6, y - 32, 9, 1, hl); F(x - 8, y - 30, 4, 1, hl); F(x - 7, y - 13, 14, 1, sk);
      if (k.hat === 2) { const u = shade(k.dup, .28), d = mix(u, '#1a0c30', .4); blob(30, 17, 41, ink, 4); blob(28, 15, 40, u, 4); for (let i = 0; i < 5; i++) F(x - 13 + i * 5, y - 37 + (i % 2 ? 6 : 2), 6, 1, d); F(x - 12, y - 32, 24, 1, d); F(x + 5, y - 26, 6, 17, ink); F(x + 6, y - 26, 4, 16, u); }
      else if (k.hat === 3) { blob(24, 13, 38, ink, 4); blob(22, 11, 37, shade('#fffaf0', .22), 4); for (let i = 0; i < 6; i++) F(x - 8 + i * 3, y - 33 + i % 2 * 2, 1, 1, '#8a8094'); F(x - 11, y - 27, 22, 1, '#8a8094'); }
      else if (k.hat === 1) { blob(28, 13, 38, ink, 4); blob(26, 11, 37, shade('#c9a26b', .25), 4); F(x - 13, y - 30, 26, 4, shade('#a8814e', .3)); }
    }
    return { screen, set, W, H };
  }
  return { CHAN, show, live, match, score, news, words, all, title, painter, result, SPAN, W, H, EPS, FILMS };
})();

// who sits in front of it: you, and whoever you have hired
export const CREW = { me: { skin: C.skin[0], top: '#fff3df', apron: C.red, hat: 0, mush: true }, bashir: { skin: C.skin[1], top: '#8fb0d4', apron: C.dgreen, grey: true, beard: true, hat: 3 }, nasreen: { skin: C.skin[2], top: '#2d8f8b', f: true, dup: C.pink, apron: C.gold }, guddu: { skin: C.skin[0], top: '#f08a24', shal: '#fff3df', vest: '#6b2a4a', hat: 2, dup: C.red, mush: true } };

export const tele = Tele.painter({ R, mix, oval, mini, text, textWidth, bust, person, C });
