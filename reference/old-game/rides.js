// Chai Dhaba: what comes down the road. Every ride faces right, stands on its bottom edge, and has two steps for legs that move.
// The hour, the day of the week and what is going on decide which of them are about (see pick).
const Rides = ({ R, mix, oval, band, flower, C }) => {
  const TYRE = '#1b1820', INK = C.ink, SK = C.skin;
  const at = (c, h) => (x, y, w, m, k) => R(c, 3 + x, h + y, w, m, k), wheel = (c, x, y, r, hub = C.steel, rim) => { oval(c, 3 + x, y, r, r, TYRE); if (rim) oval(c, 3 + x, y, r - 2, r - 2, rim); oval(c, 3 + x, y, 1, 1, hub); };
  // somebody seen from the side, sitting: x is the back, y the top of the head. hat: cap, pag, dup (a dupatta), helmet, or hair
  function rider(F, x, y, top, skin, hat, col = C.white) {
    const dk = mix(top, '#2a1450', .3); F(x, y + 7, 7, 10, top); F(x, y + 7, 2, 10, dk); F(x + 5, y + 10, 5, 2, top); F(x + 10, y + 10, 1, 2, skin); F(x + 1, y, 6, 7, skin); F(x + 1, y, 2, 7, mix(skin, '#5a1f30', .3)); F(x + 5, y + 3, 1, 1, INK);
    if (hat === 'cap') { F(x, y - 1, 7, 3, '#fffaf0'); F(x, y + 1, 7, 1, '#cfc6d4'); } else if (hat === 'pag') { F(x - 1, y - 3, 9, 4, col); F(x, y - 4, 6, 1, mix(col, '#ffffff', .4)); F(x - 2, y, 2, 6, mix(col, '#2a1450', .3)); F(x + 3, y + 5, 4, 2, '#dcd6d2'); }
    else if (hat === 'dup') { F(x - 1, y - 1, 6, 4, col); F(x - 1, y, 3, 10, col); F(x - 1, y, 1, 10, mix(col, '#2a1450', .3)); } else if (hat === 'helmet') { F(x, y - 2, 8, 6, col); F(x, y - 2, 6, 1, mix(col, '#ffffff', .4)); F(x + 5, y + 1, 3, 2, '#2d4456'); } else { F(x, y - 1, 7, 2, '#2a1a22'); F(x, y, 2, 4, '#2a1a22'); }
  }
  // a motorbike without anybody on it, 30 wide
  function moto(c, F, h, tank = C.red) { for (const X of [5, 24]) wheel(c, X, h - 5, 5, TYRE, '#8a8494'); F(6, -10, 16, 3, '#443650'); F(12, -13, 9, 4, tank); F(13, -13, 6, 1, mix(tank, '#ffffff', .4)); F(2, -13, 11, 2, '#2a2030'); F(22, -17, 2, 10, C.steel); F(20, -18, 4, 1, '#2a2030'); F(25, -14, 2, 3, '#fff3b0'); }
  // a horse or a donkey, walking. x is the tail, 30 wide
  function beast(F, x, k, step, small) {
    const dk = mix(k, '#2a1430', .35), lt = mix(k, '#ffffff', .25), u = small ? 3 : 0, a = step ? 1 : 0; for (const [X, on] of [[4, a], [8, 1 - a], [18, 1 - a], [21, a]]) { F(x + X + (on ? 1 : -1), -9, 2, 8 - on, X % 2 ? k : dk); F(x + X + (on ? 1 : -1), -1 - on, 3, 1, INK); }
    F(x + 2, -18 + u, 22, 10 - u, k); F(x + 2, -18 + u, 22, 1, lt); F(x + 4, -10, 18, 2, dk); F(x, -17 + u, 2, 9 - u, dk); F(x + 21, -24 + u, 5, 11 - u, k); F(x + 23, -28 + u, 5, 7, k); F(x + 26, -26 + u, 6, 4, k); F(x + 30, -25 + u, 2, 3, dk); F(x + 26, -26 + u, 1, 1, INK); F(x + 23, -31 + u - (small ? 2 : 0), 2, small ? 5 : 3, dk); F(x + 20, -26 + u, 2, 9 - u, dk); F(x + 25, -24 + u, 1, 5, C.red); F(x + 25, -28 + u, 1, 6, C.red);
  }

  const RIDES = {
    // milk cans down both sides, for the houses and the tea stalls
    doodh: { w: 42, h: 36, v: 40, paint(c) { const F = at(c, 36); moto(c, F, 36, '#2456c7'); rider(F, 13, -31, '#e9e2cf', SK[1], 'pag', '#ff8a1c'); F(15, -14, 5, 8, '#e9e2cf'); for (const [X, y] of [[-2, -17], [6, -17], [2, -25]]) { F(X, y, 8, 11, C.steel); F(X, y, 2, 11, '#ffffff'); F(X + 6, y, 2, 11, '#8d9da7'); F(X + 1, y - 2, 6, 2, '#aebbc3'); F(X + 2, y - 3, 4, 1, C.steel); F(X, y + 4, 8, 1, '#9fb0b8'); } } },
    // the chingchi that takes the children to school, bags hanging off the side
    school: { w: 66, h: 38, v: 32, paint(c) {
      const F = at(c, 38); moto(c, (x, y, w, h, k) => F(x + 28, y, w, h, k), 38); wheel(c, 33, 33, 5, TYRE, '#8a8494'); wheel(c, 52, 33, 5, TYRE, '#8a8494'); rider(F, 40, -32, '#5d8a62', SK[2], 'cap'); F(42, -15, 5, 8, '#5d8a62');
      wheel(c, 9, 33, 5, C.steel, '#5a4e5a'); F(0, -12, 30, 5, '#c4142d'); band(c, 3, 24, 30, C.gold, C.white, C.teal); F(0, -33, 33, 3, '#2456c7'); F(0, -33, 33, 1, '#6a94f0'); for (let i = 0; i < 11; i++) F(i * 3, -30, 2, 2, i % 2 ? C.gold : C.pink); for (const X of [1, 29]) F(X, -30, 1, 18, C.steel);
      [[3, SK[0]], [10, SK[2]], [17, SK[1]], [23, SK[0]]].forEach(([X, s], i) => { const g = i % 2; F(X, -18, 6, 6, i > 1 ? '#7fa6c9' : '#fffaf0'); F(X + 1, -24, 5, 6, s); F(X, -25, 6, 2, '#2a1a22'); F(X, -24, 1, 4, '#2a1a22'); if (g) { F(X - 1, -23, 1, 4, '#2a1a22'); F(X - 1, -23, 1, 1, C.red); F(X + 1, -18, 4, 1, C.red); } F(X + 4, -22, 1, 1, INK); });
      [[2, C.pink], [9, C.teal], [17, C.gold], [24, '#8e5bd0']].forEach(([X, k]) => { F(X, -11, 5, 6, k); F(X, -11, 5, 1, mix(k, '#ffffff', .45)); F(X + 1, -8, 3, 1, mix(k, '#2a1430', .35)); }); } },
    // a tonga from the station, with bedding rolls and a trunk
    tonga: { w: 78, h: 42, v: 26, legs: 1, paint(c, s) {
      const F = at(c, 42); beast(F, 38, '#8a5229', s); F(28, -16, 34, 1, C.lwood); F(28, -15, 34, 1, C.dwood); F(58, -34, 2, 3, C.pink); F(59, -36, 1, 2, C.gold); oval(c, 19, 34, 7, 7, TYRE); oval(c, 19, 34, 6, 6, C.gold); oval(c, 19, 34, 4, 4, '#3a2430'); for (const [a, b, w, h] of [[-5, 0, 11, 1], [0, -5, 1, 11]]) F(16 + a, -8 + b, w, h, C.red); oval(c, 19, 34, 1, 1, C.gold);
      F(2, -20, 28, 6, C.red); band(c, 5, 23, 28, C.gold, C.white, C.teal); F(0, -38, 30, 3, C.dteal); F(0, -38, 30, 1, '#4fc4c0'); for (let i = 0; i < 10; i++) F(i * 3, -35, 2, 2, i % 2 ? C.pink : C.gold); for (const X of [2, 27]) F(X, -35, 1, 16, C.lwood); rider(F, 21, -33, '#c98f4e', SK[3], 'pag', '#fffaf0'); rider(F, 11, -32, '#7fa6c9', SK[0], 'cap'); rider(F, 3, -31, '#d9738d', SK[2], 'dup', C.gold); F(0, -15, 8, 4, '#4b6b44'); F(1, -14, 1, 2, C.gold); F(28, -30, 1, 12, C.dwood); } },
    // vegetables for the bazaar on a donkey cart
    sabzi: { w: 64, h: 34, v: 22, legs: 1, paint(c, s) {
      const F = at(c, 34); beast(F, 28, '#9a8f8a', s, 1); F(20, -12, 30, 1, C.lwood); wheel(c, 12, 28, 5, C.gold, '#5a4e5a'); F(0, -13, 28, 3, C.lwood); F(0, -13, 28, 1, '#e0a868'); F(0, -10, 28, 1, C.dwood);
      for (const [X, a, b] of [[1, '#e0261c', '#ff7a5c'], [7, '#5d9a3c', '#9fd06a'], [13, '#6a3a7a', '#a86cc0']]) { oval(c, 3 + X + 3, 18, 3, 3, a); oval(c, 3 + X + 2, 17, 1, 1, b); oval(c, 3 + X + 5, 19, 2, 2, a); } for (let i = 0; i < 5; i++) { F(2 + i * 4, -21 - i % 2, 3, 3, i % 2 ? '#77b045' : '#ff8a1c'); F(3 + i * 4, -22 - i % 2, 1, 1, '#c4e38f'); } rider(F, 20, -30, '#6d7886', SK[3], 'pag', C.red); } },
    // sugar cane on its way to the mill
    ganna: { w: 100, h: 46, v: 24, paint(c) {
      const F = at(c, 46); F(0, -28, 56, 18, '#1f7f4a'); band(c, 3, 26, 56, C.gold, C.pink, C.white); F(0, -21, 56, 2, C.gold); for (let i = 0; i < 6; i++) { F(2 + i * 9, -18, 7, 6, i % 2 ? C.red : '#f8f0dc'); flower(c, 3 + 4 + i * 9, 29, i % 2 ? C.white : C.pink, C.gold); } F(0, -10, 58, 2, '#2c2733'); wheel(c, 14, 40, 5, C.gold); wheel(c, 27, 40, 5, C.gold);
      for (let i = 0; i < 26; i++) { const y = -29 - i * 5 % 13, x = -2 + i * 7 % 9; F(x, y, 50 + i * 3 % 10, 1, ['#8a9a3a', '#b8b04a', '#6f8a35', '#7a4a5a'][i % 4]); } for (let i = 0; i < 16; i++) { F(52 + i * 5 % 8, -42 + i * 4 % 13, 4, 1, i % 2 ? '#77b045' : '#4f8a35'); F(-3 + i % 3, -41 + i * 3 % 12, 2, 1, '#d8c878'); } for (const X of [12, 34]) F(X, -42, 1, 14, '#5b4636');
      F(56, -9, 8, 2, '#2c2733'); wheel(c, 70, 37, 8, C.gold, '#3a3440'); wheel(c, 89, 41, 4, C.gold); F(66, -20, 26, 8, C.red); F(66, -20, 26, 1, '#ef5468'); F(80, -23, 13, 11, C.red); F(80, -23, 13, 1, '#ef5468'); F(91, -21, 2, 8, C.steel); F(84, -32, 1, 9, '#3a3440'); F(83, -33, 3, 2, '#3a3440'); F(62, -20, 14, 4, C.dred); rider(F, 67, -39, '#d5c7a1', SK[1], 'pag', C.pink); F(76, -28, 2, 6, '#2c2733'); } },
    // everybody on one motorbike, for a day out
    family: { w: 38, h: 40, v: 36, paint(c) {
      const F = at(c, 40); moto(c, F, 40, '#0f8a5f'); rider(F, 11, -33, '#f3ead6', SK[1], 'hair'); F(13, -15, 5, 8, '#f3ead6'); F(18, -20, 5, 6, C.gold); F(19, -26, 5, 6, SK[0]); F(18, -27, 6, 2, '#2a1a22'); F(22, -24, 1, 1, INK); F(7, -24, 4, 9, '#7fa6c9'); F(7, -30, 5, 6, SK[2]); F(7, -31, 5, 2, '#2a1a22'); rider(F, 0, -33, '#8e5bd0', SK[2], 'dup', C.pink); F(1, -16, 7, 7, '#8e5bd0'); F(1, -9, 3, 2, C.gold); F(6, -23, 5, 4, '#fffaf0'); F(9, -24, 3, 3, SK[0]); } },
    // the groom's car, under so many flowers that hardly any car is left
    dulha: { w: 62, h: 32, v: 22, paint(c) {
      const F = at(c, 32); F(0, -17, 55, 11, '#fffaf0'); F(12, -26, 28, 10, '#fffaf0'); F(12, -26, 28, 1, '#ffffff'); F(14, -24, 11, 8, '#2d4456'); F(27, -24, 11, 8, '#2d4456'); F(14, -24, 11, 2, '#86c6d8'); F(27, -24, 11, 2, '#86c6d8'); F(29, -21, 6, 5, SK[0]); F(28, -24, 8, 3, C.gold); F(30, -25, 3, 1, C.red); F(17, -21, 5, 5, SK[2]); F(16, -23, 7, 3, C.red); F(0, -8, 55, 2, '#d8d0c4'); F(54, -14, 2, 4, '#fff3b0'); F(0, -14, 1, 4, C.red); wheel(c, 11, 27, 4); wheel(c, 44, 27, 4);
      for (let i = 0; i < 9; i++) { const X = 4 + i * 6; flower(c, X, 32 - 17 + (i % 2), i % 2 ? C.pink : '#ff8a1c', C.gold); } for (let i = 0; i < 6; i++) flower(c, 15 + i * 5, 4 - i % 2, i % 2 ? '#ff8a1c' : C.red, C.gold); for (let i = 0; i < 4; i++) { F(41 + i * 3, -18 + i, 2, 1, C.gold); F(42 + i * 3, -11 - i, 2, 1, C.pink); } } },
    // to the darbar, with green flags and a chadar
    darbar: { w: 62, h: 50, v: 30, paint(c) {
      const F = at(c, 50); F(0, -18, 56, 12, '#e8e2d2'); F(36, -30, 17, 13, '#e8e2d2'); F(40, -28, 11, 9, '#2d4456'); F(40, -28, 11, 2, '#86c6d8'); F(42, -25, 5, 6, SK[1]); F(54, -15, 2, 4, '#fff3b0'); band(c, 3, 34, 36, C.gold, C.white, '#1f9a4c'); F(0, -8, 56, 2, '#c9bda4'); wheel(c, 11, 45, 4); wheel(c, 45, 45, 4);
      [[2, '#e9e2cf', SK[0]], [11, '#1f7a3f', SK[3]], [20, '#7fa6c9', SK[1]], [28, '#fffaf0', SK[2]]].forEach(([X, k, s], i) => { F(X, -28, 7, 10, k); F(X, -28, 2, 10, mix(k, '#2a1450', .3)); F(X + 1, -35, 6, 7, s); F(X + 5, -32, 1, 1, INK); F(X, -36, 7, 3, i % 2 ? '#fffaf0' : '#1f9a4c'); });
      for (const X of [9, 27]) { F(X, -49, 1, 30, C.lwood); F(X - 9, -49, 9, 7, '#1f9a4c'); F(X - 9, -49, 9, 1, '#4cc074'); F(X - 7, -46, 5, 1, C.gold); } F(0, -20, 20, 3, C.red); for (let i = 0; i < 7; i++) F(i * 3, -17, 1, 2, C.gold); } },
    // off to watch the match
    jhanda: { w: 40, h: 46, v: 48, paint(c) { const F = at(c, 46); moto(c, F, 46); rider(F, 12, -31, '#1f7a3f', SK[2], 'hair'); F(14, -14, 5, 8, '#3f4a66'); rider(F, 4, -33, '#1f7a3f', SK[0], 'hair'); F(6, -15, 5, 6, '#3f4a66'); F(17, -45, 1, 24, C.lwood); F(13, -45, 4, 11, '#fffaf0'); F(-2, -45, 15, 11, '#0f6e3a'); for (const [x, y, w, h] of [[4, -43, 3, 1], [3, -42, 1, 5], [4, -37, 3, 1], [4, -42, 1, 1], [4, -38, 1, 1], [6, -41, 1, 1]]) F(x, y, w, h, '#fffaf0'); } },
    // the white van everybody owns one of
    daba: { w: 48, h: 34, v: 38, paint(c) { const F = at(c, 34); F(0, -28, 40, 22, '#f2eee4'); F(0, -28, 40, 1, '#ffffff'); F(2, -25, 9, 7, '#2d4456'); F(13, -25, 9, 7, '#2d4456'); F(24, -25, 13, 8, '#2d4456'); for (const X of [2, 13, 24]) F(X, -25, 9, 2, '#86c6d8'); F(27, -23, 5, 6, SK[1]); F(15, -22, 4, 4, SK[2]); F(39, -20, 3, 13, '#f2eee4'); F(41, -14, 1, 3, '#fff3b0'); F(0, -9, 42, 3, '#c9bda4'); F(0, -15, 41, 1, C.teal); F(23, -17, 1, 9, '#c9bda4'); F(4, -31, 22, 3, C.lwood); F(6, -33, 8, 2, C.red); wheel(c, 9, 29, 4); wheel(c, 32, 29, 4); } },
    // for the girls from across the canal, once the town has it: their heads at the windows, the small tiger at the back
    van: { w: 60, h: 34, v: 32, paint(c) { const F = at(c, 34); F(0, -28, 50, 22, '#fffaf0'); F(0, -28, 50, 1, '#ffffff'); F(50, -19, 5, 13, '#fffaf0'); F(46, -26, 6, 8, '#2d4456'); F(46, -26, 6, 2, '#86c6d8'); F(47, -23, 4, 5, SK[2]); F(46, -24, 5, 2, '#fffaf0'); F(0, -15, 55, 4, C.gold); for (let i = 0; i < 9; i++) F(1 + i * 6, -14, 3, 2, i % 2 ? C.red : C.teal); for (let i = 0; i < 4; i++) { F(2 + i * 11, -25, 9, 8, '#2d4456'); F(2 + i * 11, -25, 9, 1, '#86c6d8'); F(4 + i * 11, -23, 6, 6, '#fffaf0'); F(6 + i * 11, -22, 4, 4, SK[i % 3]); F(9 + i * 11, -21, 1, 1, INK); } F(0, -8, 55, 2, '#c9bda4'); F(54, -15, 1, 3, '#fff3b0'); F(2, -11, 4, 3, '#ff8a1c'); F(3, -11, 1, 3, INK); F(5, -11, 1, 3, INK); wheel(c, 11, 29, 4); wheel(c, 43, 29, 4); } },
    // the town's own ambulance
    gaari: { w: 62, h: 36, v: 52, paint(c) { const F = at(c, 36); F(0, -29, 42, 23, '#fffaf0'); F(0, -29, 42, 1, '#ffffff'); F(42, -19, 13, 13, '#fffaf0'); for (let i = 0; i < 7; i++) F(42 + i, -26 + i, 1, 8, '#2d4456'); F(43, -20, 4, 4, SK[1]); F(0, -17, 55, 3, C.red); F(0, -13, 55, 1, '#ff8a1c'); F(4, -26, 11, 7, '#86a8b8'); F(4, -26, 11, 1, '#c8e4ec'); F(24, -27, 3, 8, C.red); F(22, -25, 7, 3, C.red); F(34, -33, 6, 4, '#e0261c'); F(34, -33, 3, 4, '#5a8cf0'); F(34, -33, 6, 1, '#ffffff'); F(0, -8, 55, 2, '#c9bda4'); F(54, -15, 1, 3, '#fff3b0'); wheel(c, 11, 31, 4); wheel(c, 44, 31, 4); } },
  };

  // the train: a green engine and its coaches, facing right. n is the coach, so no two look the same
  const TRAIN = {
    engine: { w: 82, h: 32, paint(c) {
      const F = at(c, 32); F(0, -7, 76, 3, '#2c2733'); F(0, -24, 74, 17, '#0f6e3a'); F(0, -24, 74, 1, '#3fa872'); F(4, -28, 46, 4, '#0b5a30'); F(50, -30, 18, 7, '#0f6e3a'); F(50, -30, 18, 1, '#3fa872'); F(53, -28, 6, 5, '#2d4456'); F(61, -28, 6, 5, '#2d4456'); F(53, -28, 6, 1, '#86c6d8'); F(61, -28, 6, 1, '#86c6d8'); F(0, -15, 74, 3, C.gold); F(0, -15, 74, 1, '#ffe58a'); F(74, -20, 2, 12, '#0f6e3a'); F(75, -19, 1, 3, '#fff3b0'); F(75, -10, 3, 3, C.red);
      for (let i = 0; i < 5; i++) { F(5 + i * 8, -22, 6, 5, '#0b5a30'); for (let j = 0; j < 2; j++) F(6 + i * 8, -21 + j * 2, 4, 1, '#3fa872'); } F(47, -22, 1, 13, '#d5dee3'); F(70, -22, 1, 13, '#d5dee3'); for (const X of [12, 26, 40]) F(X, -30, 4, 2, '#2c2733'); F(44, -31, 3, 1, C.steel); F(62, -32, 5, 1, C.gold); F(55, -11, 9, 4, '#fffaf0'); F(56, -10, 1, 2, '#0f6e3a'); F(58, -10, 2, 2, '#0f6e3a'); F(61, -10, 1, 2, '#0f6e3a'); for (const X of [8, 17, 26, 50, 59, 68]) wheel(c, X, 28, 4, C.steel, '#5a4e5a'); } },
    coach: { w: 80, h: 30, paint(c, n) {
      const F = at(c, 30), sleeper = n % 3 === 2; F(0, -6, 74, 2, '#2c2733'); F(0, -26, 74, 20, '#0f6e3a'); F(0, -26, 74, 2, '#cfd6d2'); F(1, -27, 72, 1, '#aab4ae'); F(0, -21, 74, 8, '#f3ead0'); F(0, -12, 74, 1, C.gold); F(74, -9, 2, 2, '#2c2733');
      for (let i = 0; i < 8; i++) { const X = 10 + i * 7; F(X, -20, 5, 6, '#2d4456'); F(X, -20, 5, 1, '#86c6d8'); if (sleeper) F(X, -18, 5, 4, i % 2 ? '#a9c4b4' : '#c9d8cf'); else if ((i * 5 + n * 3) % 4) { F(X + 1, -18, 3, 3, SK[(i + n) % 4]); F(X + 1, -19, 3, 1, ['#2a1a22', '#fffaf0', C.pink, '#2a1a22'][(i * 3 + n) % 4]); F(X + 1, -15, 3, 1, ['#7fa6c9', '#e9e2cf', '#d9738d', '#5d8a62'][(i + n * 2) % 4]); } }
      for (const X of [2, 67]) { F(X, -21, 5, 15, '#0b5a30'); F(X + 1, -20, 3, 6, '#2d4456'); } if (!sleeper && n % 2) { F(68, -19, 4, 11, '#e9e2cf'); F(69, -23, 4, 4, SK[1]); F(69, -24, 4, 1, '#fffaf0'); F(72, -17, 3, 1, SK[1]); } for (const X of [9, 18, 56, 65]) wheel(c, X, 27, 3, C.steel, '#5a4e5a'); } },
  };

  // Which ride comes next. hour counts from opening in steps of the town's day (0 opening, 4 noon, 9 sunset); dow is 0 for Peer, or null.
  function pick(o, r = Math.random) {
    const h = o.hour, school = o.dow !== null && o.dow < 5, home = o.dow === 4 ? 3.4 : 5, L = [['rickshaw', 2.4], ['bike', 2.6], ['coaster', 1.2], ['daba', 1.2]], add = (k, w, on) => on && (!(o.lv < 6) || ['doodh', 'tonga', 'dulha', 'van', 'gaari'].includes(k)) && L.push([k, w]);
    // the road by a new stall is a quiet one: cycles-and-tongas quiet, with more wheels as the town comes closer
    if (o.lv < 6) L.splice(0, L.length, ['bike', 2.6], ['tonga', 1.2], ...(o.lv < 2 ? [] : [['rickshaw', 1.6]]));
    add('doodh', 4, h < 1.6); add('doodh', 1.2, h > 7.5 && h < 9); add('school', 5, school && h < .9); add('school', 5, school && h > home - .1 && h < home + .8); if (o.town && o.town.van) add('van', 6, school && (h < .9 || h > home - .1 && h < home + .8)); if (o.town && o.town.gaari) add('gaari', .5, true); add('sabzi', 2.4, h > .8 && h < 4 && o.weather !== 'dust'); add('ganna', 1.2, h > 2 && h < 9 && o.weather !== 'rain');
    add('tonga', 5, [.9, 4.3, 7.1].some(t => h > t && h < t + .5)); add('tonga', .5, h < 9); add('family', 4, o.dow === 6 && h > 1.5 && h < 9 && o.weather !== 'rain'); add('family', 1.4, o.dow === 5 && h > 6); add('darbar', 4.5, o.dow === 3 && h > 7); add('dulha', 3, o.event === 'shaadi' || o.wed === 3); add('jhanda', 5, o.event === 'cricket' && h > 4 && h < 9.5);
    let x = r() * L.reduce((a, b) => a + b[1], 0); return L.find(b => (x -= b[1]) < 0)[0];
  }
  return { RIDES, TRAIN, pick, moto };
};
if (typeof module !== 'undefined') module.exports = Rides;
