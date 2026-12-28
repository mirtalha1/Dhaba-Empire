// Chai Dhaba: the place in Lahore, as it looks from across the road. It changes with every part that is paid (ROAD in sim.js).
// Drawn on a small canvas on the Goal tab. The drawing tools come from art.js.
const Lahore = ({ R, mix, oval, mini, band, flower, C, name, nameWidth }) => {
  const W = 172, H = 92, B = 78, X = 55, Q = 62; // the street line, and our shop: its left edge and width
  const GREY = '#8796a0', DARK = '#1c1226', EDGE = '#2a1430';
  const board = (F, x, y, w, word, a, ink = '#fff8ec') => { F(x, y, w, 9, a); F(x, y, w, 1, mix(a, '#ffffff', .3)); F(x, y + 8, w, 1, mix(a, DARK, .35)); mini(F.c, word, x + Math.round((w - mini.width(word)) / 2), y + 2, ink); };
  const awning = (F, x, y, w, a) => { for (let q = 0; q < w; q++) { const k = (q >> 2) % 2 ? a : '#fff3df'; F(x + q, y, 1, 4, k); F(x + q, y + 4, 1, q % 4 === 1 || q % 4 === 2 ? 2 : 1, mix(k, '#2a1450', .18)); } };
  const house = (F, x, w, h, k, trim) => { F(x, B - h, w, h, k); F(x, B - h, 1, h, mix(k, '#ffffff', .25)); F(x + w - 2, B - h, 2, h, mix(k, '#2a1450', .18)); F(x - 1, B - h - 3, w + 2, 3, trim); F(x - 1, B - h - 3, w + 2, 1, mix(trim, '#ffffff', .4)); };
  const pane = (F, x, y, frame, lit) => { F(x, y, 7, 11, frame); F(x + 1, y - 1, 5, 1, frame); F(x + 1, y + 1, 5, 9, lit ? '#ffdf8a' : '#3b5566'); if (!lit) F(x + 1, y + 1, 5, 2, '#8fc6d6'); F(x + 1, y + 5, 5, 1, frame); };
  // someone small, standing at x with their feet on y
  const man = (F, x, y, top, o = {}) => { const s = o.skin || '#b97a4c'; F(x + 1, y - 6, 2, 6, o.shal || '#efe6d4'); F(x + 4, y - 6, 2, 6, o.shal || '#efe6d4'); F(x, y - 13, 7, 8, top); F(x, y - 13, 2, 8, mix(top, '#2a1450', .2)); F(x + 1, y - 18, 5, 5, s); F(x + 1, y - 19, 5, 2, o.f ? top : o.cap ? '#f8f0dc' : '#2a1a18'); if (o.f) { F(x, y - 18, 1, 7, top); F(x + 6, y - 18, 1, 7, top); } if (o.cup) { F(x + 7, y - 11, 2, 3, '#f8f0dc'); F(x + 7, y - 11, 2, 1, '#a8623a'); } };

  // what stands behind and beside the shop in each part of the city
  const PLACE = {
    // the long red tomb with its four towers, and trucks on the way in
    shahdara(F, eve) {
      const red = eve ? '#7e4048' : '#c4694a', pale = eve ? '#c9b4b0' : '#fbf0da'; F(0, 45, W, 33, red); for (let i = 0; i < W; i += 13) { F(i + 2, 52, 9, 26, mix(red, '#ffffff', .18)); F(i + 4, 55, 5, 23, mix(red, DARK, .45)); F(i + 5, 54, 3, 1, mix(red, DARK, .45)); } F(0, 44, W, 2, pale); F(0, 49, W, 1, pale);
      for (const x of [6, 38, 124, 156]) { for (let j = 0; j < 5; j++) { F(x, 16 + j * 8, 8, 8, j % 2 ? red : mix(red, pale, .35)); F(x, 16 + j * 8, 8, 1, pale); } F(x, 16, 2, 34, mix(red, '#ffffff', .3)); F(x - 1, 14, 10, 2, pale); for (const q of [0, 3, 6]) F(x + q, 9, 1, 5, pale); F(x, 7, 8, 2, pale); F(x + 1, 5, 6, 2, pale); F(x + 3, 2, 2, 3, C.gold); }
      house(F, 8, 40, 26, eve ? '#6f7fa0' : '#8fb7d0', '#fbe3cf'); board(F, 11, B - 24, 34, 'TYRE SHOP', '#2456a8', '#ffe06b'); F(12, B - 13, 32, 13, '#33242f'); for (const [x, y] of [[13, 5], [21, 5], [17, 11], [30, 5], [37, 5]]) { oval(F.c, x + 3, B - y + 1, 4, 4, '#14101c'); oval(F.c, x + 3, B - y + 1, 1, 1, GREY); }
      // a painted truck waiting on the right
      F(124, B - 24, 30, 20, C.red); F(123, B - 27, 32, 4, C.gold); for (let i = 0; i < 5; i++) { F(125 + i * 6, B - 31, 4, 4, i % 2 ? C.teal : C.pink); F(126 + i * 6, B - 32, 2, 1, C.gold); } for (const [x, k] of [[126, C.teal], [135, '#f8f0dc'], [144, C.pink]]) { F(x, B - 20, 8, 11, k); F(x, B - 20, 8, 1, C.gold); flower(F.c, x + 3, B - 16, C.red, C.gold); } F(154, B - 19, 12, 15, C.teal); F(156, B - 17, 8, 6, '#8fd3ea'); F(154, B - 21, 13, 2, C.gold); F(164, B - 7, 3, 2, '#fff3b0'); F(124, B - 5, 43, 2, EDGE);
      for (const x of [131, 145, 160]) { oval(F.c, x, B - 2, 4, 4, '#14101c'); oval(F.c, x, B - 2, 1, 1, C.gold); }
    },
    // arches and balconies, bangles on one side and cloth on the other
    anarkali(F, eve) {
      const w = eve ? '#8a6a78' : '#ecc98a', t = eve ? '#c9a8a0' : '#fff1d0'; F(0, 14, W, 64, w); F(0, 12, W, 2, t); for (let i = 0; i < W; i += 4) F(i, 9, 2, 3, t); for (let i = 1; i < W; i += 19) { F(i, 18, 14, 21, t); F(i + 2, 22, 10, 17, eve && i % 3 ? '#ffdf8a' : '#5b4a5c'); F(i + 3, 20, 8, 2, eve && i % 3 ? '#ffdf8a' : '#5b4a5c'); F(i + 6, 20, 1, 19, t); F(i - 1, 39, 16, 2, mix(w, DARK, .3)); for (let q = 0; q < 8; q++) F(i + q * 2, 35, 1, 4, mix(w, DARK, .45)); } F(0, 43, W, 1, mix(w, DARK, .25));
      for (let x = 0; x < W; x++) { const y = 38 + Math.round(Math.sin(x % 43 / 43 * Math.PI) * 4); if (x < X - 2 || x > X + Q + 1) if (x % 6 < 4) F(x, y, 1, 4 - Math.abs(x % 6 - 1.5), ['#ffc21a', '#ff4f8b', '#1f9a4c', '#2f6fc4'][(x / 6 | 0) % 4]); }
      board(F, 2, 45, 47, 'CHOORIYAN', C.pink); F(4, 55, 44, 23, '#3a2030'); for (let j = 0; j < 3; j++) for (let i = 0; i < 10; i++) { const k = ['#ff4f8b', '#ffc21a', '#3fc0b0', '#9b6af0', '#ff8a2a'][(i * 3 + j * 2) % 5]; F(6 + i * 4, 57 + j * 7, 3, 5, k); F(7 + i * 4, 58 + j * 7, 1, 3, '#3a2030'); }
      board(F, 122, 45, 48, 'KAPRA', C.teal, '#ffe06b'); F(124, 55, 44, 23, '#3a2030'); for (let i = 0; i < 8; i++) { const k = ['#e8453c', '#2f6fc4', '#ffc21a', '#1f9a4c', '#ff6fa0', '#8e5bd0', '#f8f0dc', '#e2742a'][i]; F(126 + i * 5, 57, 4, 17, k); F(126 + i * 5, 57, 1, 17, mix(k, '#ffffff', .4)); F(126 + i * 5, 64, 4, 1, mix(k, DARK, .25)); }
      awning(F, 2, 53, 47, C.pink); awning(F, 122, 53, 48, C.teal);
    },
    // the picture house with its painted poster, and a karahi place that never closes
    lakshmi(F, eve) {
      house(F, 0, 50, 64, eve ? '#5a3f78' : '#b98ad0', '#ffd9a0'); F(3, 20, 44, 27, EDGE); F(4, 21, 42, 25, '#e2742a'); F(4, 21, 42, 9, '#ffb02e'); F(9, 27, 12, 14, '#c98a5b'); F(8, 24, 14, 5, '#2a1a18'); F(8, 27, 2, 8, '#2a1a18'); F(12, 32, 2, 1, DARK); F(17, 32, 2, 1, DARK); F(12, 37, 7, 2, '#2a1a18'); F(7, 41, 16, 5, '#2f6fc4'); F(28, 26, 12, 15, '#e8b48a'); F(26, 23, 16, 5, C.red); F(26, 26, 2, 18, C.red); F(40, 26, 2, 18, C.red); F(31, 32, 2, 1, DARK); F(36, 32, 2, 1, DARK); F(32, 37, 4, 1, C.red); F(28, 41, 12, 5, C.pink); F(4, 43, 42, 3, C.red);
      board(F, 3, 49, 44, 'CINEMA', eve ? '#ff5fc0' : C.dred, '#fff3b0'); for (let i = 0; i < 11; i++) { F(4 + i * 4, 47, 2, 2, eve ? '#fff3b0' : '#ffd75a'); F(4 + i * 4, 58, 2, 2, eve ? '#fff3b0' : '#ffd75a'); } F(8, 61, 34, 17, '#2a1a30'); for (const x of [10, 21, 32]) { F(x, 63, 8, 15, '#7a4a28'); F(x + 1, 64, 6, 6, '#ffdf8a'); }
      house(F, 122, 50, 50, eve ? '#7a4a4a' : '#f0a67a', '#fbe3cf'); for (const x of [128, 142, 156]) pane(F, x, 32, '#fbe3cf', eve && x !== 142); board(F, 124, 46, 46, 'KARAHI', '#c4142d', '#ffe06b'); F(126, 56, 42, 22, '#3a2030'); F(128, 68, 38, 10, '#b97a40'); F(128, 68, 38, 1, '#e0a868'); for (const x of [132, 144, 156]) { F(x, 64, 8, 3, '#20202a'); F(x - 1, 63, 10, 1, '#5a5a6a'); F(x + 1, 62, 6, 1, '#d2542a'); F(x + 2, 67, 4, 1, '#ff8a1c'); } F(134, 56, 1, 6, '#8a8f98'); for (const x of [131, 139, 151, 160]) F(x, 57, 3, 4, '#d98a72'); awning(F, 124, 54, 46, '#c4142d');
    },
  };
  // our own shop. n: how many parts are paid, 0 to 4
  function shop(F, n, o, eve) {
    house(F, X, Q, 58, eve ? '#c9a27c' : '#f1dca8', C.teal); for (const x of [X + 7, X + 28, X + 48]) pane(F, x, 25, '#2f8f80', eve); F(X, 38, Q, 1, mix('#f1dca8', DARK, .25));
    const y = 41, open = n > 2 ? 26 : n > 1 ? 15 : 0; F(X + 4, 52, Q - 8, 26, DARK);
    if (n > 2) { F(X + 5, 53, Q - 10, 25, '#1f8f94'); for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) F(X + 5 + i * 8 - j % 2 * 4 + (j % 2 ? 4 : 0), 53 + j * 5, 7, 1, '#3dbab8'); F(X + 32, 57, 20, 2, C.lwood); for (let i = 0; i < 4; i++) { F(X + 34 + i * 4, 53, 3, 4, ['#f1d08c', '#6b3a1c', '#ffffff', '#c46a3b'][i]); } }
    else if (n > 1) { F(X + 8, 72, 9, 6, '#5a4a52'); F(X + 9, 70, 6, 2, '#6b5a62'); F(X + 34, 58, 14, 1, '#4a3a4a'); for (const [i, j] of [[5, 63], [6, 64], [7, 65], [5, 66], [9, 63]]) F(X + i, j, 1, 1, '#a8a0a8'); }
    if (n < 3) { const h = 26 - open; F(X + 4, 52, Q - 8, h, GREY); for (let q = 1; q < h; q += 2) F(X + 4, 52 + q, Q - 8, 1, '#6c7a86'); F(X + 4, 52 + h - 2, Q - 8, 2, '#566270'); if (!open) { F(X + 28, 74, 6, 3, '#d9a520'); F(X + 30, 72, 2, 2, '#d9a520'); } }
    // the board: vacant, then a painted cloth, then the sign itself
    const nm = o.name;
    if (n > 2) { F(X - 1, y - 2, Q + 2, 14, C.dwood); F(X, y - 1, Q, 12, n > 3 ? C.red : '#d8c4a0'); if (n > 3) { F(X, y - 1, Q, 1, C.gold); F(X, y + 10, Q, 1, C.gold); } const w = nameWidth(nm); if (w <= Q - 4) name(F.c, nm, X + (Q - w >> 1), y + 2, n > 3 ? C.gold : '#b98a5a', 1); else mini(F.c, nm, X + (Q - mini.width(nm) >> 1), y + 3, n > 3 ? C.gold : '#b98a5a'); }
    else if (n) { F(X + 2, y - 1, Q - 4, 15, '#fff8ec'); F(X + 2, y - 1, Q - 4, 1, C.pink); F(X + 2, y + 13, Q - 4, 1, C.pink); for (const x of [X + 2, X + Q - 5]) F(x, y - 2, 3, 2, C.lwood); const w = mini.width(nm); mini(F.c, nm, X + (Q - w >> 1), y + 1, C.red); mini(F.c, 'AA RAHA HAI', X + (Q - mini.width('AA RAHA HAI') >> 1), y + 7, C.teal); }
    else { F(X + 12, 56, 38, 16, '#fff8ec'); F(X + 12, 56, 38, 1, '#d8cdb8'); mini(F.c, 'KHALI', X + 31 - (mini.width('KHALI') >> 1), 58, C.red); mini(F.c, 'HAI', X + 31 - (mini.width('HAI') >> 1), 65, C.red); }
    if (n === 2) { // sweeping out years of dust
      man(F, X + 25, 80, '#5d8a62', { cap: 1 }); F(X + 33, 68, 1, 10, C.lwood); F(X + 32, 77, 4, 3, '#d9b04a'); for (const [i, j] of [[38, 76], [41, 74], [43, 77], [40, 79]]) F(X + i, j, 1, 1, '#d9cdb8'); }
    if (n === 3) { // everything has come off the truck, and the painter is at work
      F(X + 7, 70, 24, 8, C.lwood); F(X + 7, 70, 24, 1, '#e0a868'); F(X + 9, 64, 9, 6, C.tin || '#aebbc3'); F(X + 11, 62, 4, 2, '#8d9da7'); for (const [x, q] of [[X + 36, 72], [X + 36, 66], [X + 44, 72]]) { F(x, q, 8, 6, '#c98a4c'); F(x, q, 8, 1, '#e8b070'); F(x + 3, q + 1, 2, 5, '#a86a34'); }
      for (let i = 0; i < 3; i++) { F(X - 1, 80 - i * 4, 22, 2, C.red); F(X + 1, 79 - i * 4, 18, 1, ['#f3e6cc', C.pink, C.teal][i]); } F(X + 51, 40, 1, 40, '#b97a40'); F(X + 58, 40, 1, 40, '#b97a40'); for (let j = 44; j < 80; j += 5) F(X + 51, j, 8, 1, '#e0a868'); man(F, X + 52, 62, C.pink, { cap: 1 }); F(X + 48, 48, 4, 1, '#b97a4c'); F(X + 46, 47, 2, 2, C.gold); }
    if (n > 3) { band(F.c, X + 4, 71, Q - 8, C.gold, C.white, C.pink); F(X + 4, 70, Q - 8, 1, '#e0a868'); F(X + 4, 76, Q - 8, 2, C.dred); F(X + 9, 63, 9, 7, '#aebbc3'); F(X + 11, 61, 4, 2, '#8d9da7'); F(X + 18, 64, 2, 1, '#aebbc3'); man(F, X + 24, 75, '#f8f0dc'); F(X + 4, 70, Q - 8, 1, '#e0a868'); band(F.c, X + 4, 71, Q - 8, C.gold, C.white, C.pink); F(X + 4, 76, Q - 8, 2, C.dred);
      for (let i = 0; i < 9; i++) { const x = X + 3 + i * 7; F(x, 53, 1, 1, EDGE); F(x - 1, 54, 2, 2, [C.gold, C.pink, '#8ff0c8', '#ffe89a'][i % 4]); } for (const x of [X - 6, X + 40]) { F(x, 83, 26, 2, C.red); F(x + 1, 82, 24, 1, '#f3e6cc'); F(x, 81, 2, 6, C.red); F(x + 24, 81, 2, 6, C.red); }
      man(F, X - 3, 84, '#2f6fc4', { cup: 1 }); man(F, X + 8, 84, C.pink, { f: 1, cup: 1 }); man(F, X + 46, 84, '#5d8a62', { cap: 1, cup: 1 }); }
  }
  function paint(cv, o) {
    const c = cv.getContext('2d'), F = (x, y, w, h, k) => R(c, x, y, w, h, k), n = o.n, eve = n > 3; F.c = c; if (cv.width !== W) { cv.width = W; cv.height = H; }
    const top = eve ? '#2a2464' : '#5fb0e6', low = eve ? '#e8685c' : '#d8f0f2'; for (let y = 0; y < B; y += 3) F(0, y, W, 3, mix(top, low, y / B)); if (!eve) { F(20, 8, 18, 3, '#ffffff'); F(24, 6, 9, 2, '#ffffff'); F(130, 14, 22, 3, '#f4fbff'); F(136, 12, 10, 2, '#f4fbff'); } else for (const [x, y] of [[12, 5], [60, 8], [98, 4], [142, 9], [118, 13]]) F(x, y, 1, 1, '#ffffff');
    PLACE[o.at](F, eve); shop(F, n, o, eve);
    F(0, B, W, 6, eve ? '#6d5560' : '#c9a27c'); F(0, B, W, 1, eve ? '#8a6a70' : '#e2c79a'); F(0, B + 6, W, 8, eve ? '#2f2a40' : '#4a4650'); for (let x = 4; x < W; x += 18) F(x, B + 10, 9, 1, eve ? '#c9a24a' : '#e6cf8a');
    if (n > 1) shop(F, n, o, eve); // people and benches stand on the pavement, in front of the street line
    if (eve) { c.globalCompositeOperation = 'lighter'; for (let i = 5; i; i--) oval(c, X + Q / 2, 66, 9 * i, 5 * i, 'rgba(255,170,70,.05)'); c.globalCompositeOperation = 'source-over'; }
  }
  return { paint, W, H };
};
