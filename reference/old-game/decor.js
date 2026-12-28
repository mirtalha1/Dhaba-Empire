// Chai Dhaba: decorations, and the close-up of the dhaba they are arranged in. The list, prices and rules are in sim.js (KINDS and DECOR).
// Each thing has a near drawing for the close-up, which is also its icon, and a far one for the street view. Drawing tools come from art.js.
const Decor = ({ R, mix, oval, sheet, sprite, text, mini, band, flower, C }) => {
  const at = (c, x, y) => (i, j, w, h, col) => R(c, x + i, y + j, w, h, col);
  const PETAL = (F, x, y, a, b) => { F(x + 1, y, 2, 4, a); F(x, y + 1, 4, 2, a); F(x + 1, y + 1, 2, 2, b); };

  // ---- walls: fill a box with a pattern
  const plaster = (c, x, y, w, h, a, dado, ink) => { R(c, x, y, w, h, a); for (let i = 0; i < w * h / 90; i++) R(c, x + (i * 37 + i * i) % (w - 3), y + (i * 23) % h, 3, 1, mix(a, i % 2 ? '#ffffff' : '#5a2040', .1)); const d = Math.round(h * .56); R(c, x, y + d, w, h - d, dado); R(c, x, y + d, w, 1, mix(dado, '#ffffff', .35)); for (let i = 3; i < w - 5; i += 10) { flower(c, x + i, y + d - 5, ink, '#fff8ec'); R(c, x + i + 5, y + d - 4, 2, 1, ink); } };
  const WALL = {
    // bare mud bricks, the wall of a stall that has only just been put up
    kacha(c, x, y, w, h) { R(c, x, y, w, h, '#ad7b4c'); for (let j = 0; j * 9 < h; j++) for (let i = -(j % 2) * 9; i < w; i += 18) { const X = Math.max(0, i), q = Math.min(17, i + 17 - X, w - X), k = (i * 5 + j * 11 + 99) % 7; if (q > 0) { R(c, x + X, y + j * 9, q, Math.min(8, h - j * 9), k < 2 ? '#c69763' : k < 4 ? '#a9774a' : '#ba8857'); R(c, x + X, y + j * 9, q, 1, '#d2a674'); } } for (let i = 0; i < w * h / 90; i++) R(c, x + (i * 37 + i * i) % (w - 2), y + (i * 23) % h, 2, 1, i % 2 ? '#8e5f38' : '#d8b080'); },
    feroza(c, x, y, w, h) { R(c, x, y, w, h, '#146a70'); for (let j = 0; j * 8 < h; j++) for (let i = -(j % 2) * 8; i < w; i += 16) { const X = Math.max(0, i), q = Math.min(15, i + 15 - X, w - X), z = Math.min(7, h - j * 8), k = (i * 7 + j * 5 + 40) % 11 < 2 ? '#2fa8aa' : (i + j * 3 + 21) % 7 < 2 ? '#1a8388' : '#1f8f94'; if (q > 0) { R(c, x + X, y + j * 8, q, z, k); R(c, x + X, y + j * 8, q, 1, '#3dbab8'); R(c, x + X, y + j * 8 + z - 1, q, 1, mix(k, '#0f4a50', .3)); } } },
    gulabi: (c, x, y, w, h) => plaster(c, x, y, w, h, '#f08cb0', '#b8386c', '#c4142d'),
    basanti: (c, x, y, w, h) => plaster(c, x, y, w, h, '#f6c64a', '#d2702a', '#c4142d'),
    multani(c, x, y, w, h) { R(c, x, y, w, h, '#b9c9dc'); for (let j = 0; j * 16 < h; j++) for (let i = 0; i * 16 < w; i++) { const X = x + i * 16, Y = y + j * 16, F = (a, b, m, n, k) => { const e = Math.min(m, w - i * 16 - a), f = Math.min(n, h - j * 16 - b); if (e > 0 && f > 0) R(c, X + a, Y + b, e, f, k); }; F(0, 0, 15, 15, '#f4f8fc'); F(6, 2, 3, 11, '#1f57b8'); F(2, 6, 11, 3, '#1f57b8'); F(4, 4, 7, 7, '#1f57b8'); F(5, 5, 5, 5, '#2fb3bd'); F(6, 6, 3, 3, '#f4f8fc'); for (const [a, b] of [[0, 0], [13, 0], [0, 13], [13, 13]]) F(a, b, 2, 2, '#2fb3bd'); } },
    sheesh(c, x, y, w, h) { R(c, x, y, w, h, '#7a1836'); for (let j = 0; j * 10 < h; j++) for (let i = 0; i * 10 < w; i++) { const X = x + i * 10 + 5, Y = y + j * 10 + 5, k = (i * 3 + j * 5) % 4; for (let q = -4; q <= 4; q++) { const m = 4 - Math.abs(q), l = Math.max(x, X - m), r = Math.min(x + w, X + m + 1); if (Y + q < y + h && r > l) R(c, l, Y + q, r - l, 1, q < 0 ? ['#e9f7fb', '#bfe0ea', '#d6eef5', '#a9cfdd'][k] : ['#a9cfdd', '#8fb8ca', '#bfe0ea', '#d6eef5'][k]); } if (X + 5 < x + w && Y + 5 < y + h) R(c, X + 4, Y + 4, 2, 2, C.gold); } for (const q of [0, h - 3]) { R(c, x, y + q, w, 3, C.dgold); R(c, x, y + q, w, 1, C.gold); } },
  };
  // ---- the front of the counter, w by h
  const FRONT = {
    patti(c, x, y, w, h) { R(c, x, y, w, h, C.dred); for (const q of [0, h - 5]) band(c, x, y + q, w, C.gold, C.white, C.pink); const n = Math.max(3, Math.round(w / 34)), s = w / n; for (let i = 0; i < n; i++) { const X = Math.round(x + i * s) + 2, q = Math.round(s) - 4, F = at(c, X, y + 6); F(0, 0, q, h - 12, [C.teal, '#f8f0dc', C.pink][i % 3]); F(0, 0, q, 1, C.gold); F(0, h - 13, q, 1, C.gold); const m = (q >> 1) - 2, v = (h - 12 >> 1) - 2; PETAL(F, m, v, i % 3 === 1 ? C.red : C.white, C.gold); flower(c, X + 4, y + 6 + v, i % 3 === 1 ? C.teal : C.gold, C.red); flower(c, X + q - 7, y + 6 + v, i % 3 === 1 ? C.teal : C.gold, C.red); } },
    ajrak(c, x, y, w, h) { R(c, x, y, w, h, '#8c1f2b'); for (let j = 0; j * 13 < h; j++) for (let i = 0; i * 13 < w; i++) { const F = (a, b, m, n, k) => { const e = Math.min(m, w - i * 13 - a), f = Math.min(n, h - j * 13 - b); if (e > 0 && f > 0) R(c, x + i * 13 + a, y + j * 13 + b, e, f, k); }; if ((i + j) % 2) { F(1, 1, 11, 11, '#1d2c5e'); F(5, 1, 3, 11, '#f3ead6'); F(1, 5, 11, 3, '#f3ead6'); F(4, 4, 5, 5, '#8c1f2b'); F(6, 6, 1, 1, '#f3ead6'); } else { F(3, 3, 7, 7, '#1d2c5e'); F(5, 5, 3, 3, '#f3ead6'); for (const [a, b] of [[1, 1], [11, 1], [1, 11], [11, 11], [6, 0], [0, 6]]) F(a, b, 1, 1, '#f3ead6'); } } for (const q of [0, h - 3]) { R(c, x, y + q, w, 3, '#12183a'); for (let i = 1; i < w; i += 3) R(c, x + i, y + q + 1, 1, 1, '#f3ead6'); } },
    phulkari(c, x, y, w, h) { R(c, x, y, w, h, '#9a1f4a'); const P = ['#ffb52e', '#ff6fa0', '#ffe06b', '#ff8a2a']; for (let j = 0; j * 9 < h - 4; j++) for (let i = 0; i * 9 < w; i++) for (let q = 0; q < 8; q++) { const m = q < 4 ? q : 7 - q, X = i * 9 + 4 - m, l = Math.max(0, X), r = Math.min(w, X + m * 2 + 1); if (r > l && j * 9 + q + 2 < h) { R(c, x + l, y + 2 + j * 9 + q, r - l, 1, P[(i + j) % 4]); if (m > 1) R(c, x + Math.min(w - 1, i * 9 + 4), y + 2 + j * 9 + q, 1, 1, '#9a1f4a'); } } R(c, x, y, w, 2, C.gold); for (let i = 0; i < w; i += 2) R(c, x + i, y + h - 2, 1, 2, i % 4 ? C.gold : '#ff6fa0'); },
    chamak(c, x, y, w, h) { R(c, x, y, w, h, C.red); for (const q of [0, h - 4]) { R(c, x, y + q, w, 4, C.steel); for (let i = 0; i < w; i += 8) { R(c, x + i, y + q + 1, 4, 2, C.red); R(c, x + i + 4, y + q + 1, Math.min(3, w - i - 4), 2, C.gold); } } const n = Math.max(3, Math.round(w / 44)), s = w / n; for (let i = 0; i < n; i++) { const X = Math.round(x + i * s) + 2, q = Math.round(s) - 4, F = at(c, X, y + 5), hh = h - 10; F(0, 0, q, hh, C.gold); F(1, 1, q - 2, hh - 2, i % 2 ? '#0f6e6b' : '#2b1a52'); const m = q >> 1;
      // a peacock: tail, body, neck
      for (let a = 0; a < 5; a++) { const tx = m - 13 + a * 3, ty = 2 + Math.abs(a - 2); F(tx, ty, 3, hh - 5 - ty, a % 2 ? C.green : '#39b58a'); F(tx + 1, ty + 1, 1, 2, C.gold); } F(m + 1, hh - 9, 7, 6, '#2f6fd8'); F(m + 6, 3, 3, hh - 10, '#2f6fd8'); F(m + 6, 2, 4, 3, '#4f8ff0'); F(m + 10, 3, 2, 1, C.gold); F(m + 8, 3, 1, 1, C.ink); F(m + 7, 0, 1, 2, C.gold); F(m + 3, hh - 3, 1, 2, C.gold); F(m + 6, hh - 3, 1, 2, C.gold); flower(c, X + 2, y + 7, C.pink, C.white); flower(c, X + q - 6, y + 5 + hh - 6, C.pink, C.white); } },
  };
  // ---- a charpai seen from close by. Cloths: a paint function over the woven top, w by 11
  const SEAT = {
    sada(F, w) { F(0, 0, w, 11, '#f3e6cc'); for (let i = 0; i < w; i += 2) for (let j = 0; j < 11; j += 2) F(i + j / 2 % 2, j, 1, 1, [C.pink, C.teal, C.gold, '#e8d4a8'][(i / 14 | 0) % 4]); },
    khes(F, w) { F(0, 0, w, 12, '#2456a8'); for (let i = 0; i < w; i += 6) F(i, 0, 2, 12, '#eef4ff'); for (const j of [2, 7]) F(0, j, w, 1, '#9cc0f0'); F(0, 11, w, 1, '#17407f'); for (let i = 1; i < w; i += 3) F(i, 12, 1, 2, '#eef4ff'); },
    ralli(F, w) { const P = [C.red, C.gold, '#1f7a4a', '#2456c7', '#ff7a2a', '#f8f0dc', C.pink]; for (let i = 0; i * 7 < w; i++) for (let j = 0; j < 2; j++) { const q = Math.min(7, w - i * 7); F(i * 7, j * 6, q, 6, P[(i * 3 + j * 2) % 7]); if (q > 5) { F(i * 7 + 2, j * 6 + 1, 3, 4, P[(i * 3 + j * 2 + 3) % 7]); F(i * 7 + 3, j * 6 + 2, 1, 2, '#fff8ec'); } } F(0, 12, w, 1, '#2a1430'); },
    takiya(F, w) { F(0, 0, w, 12, '#a01234'); for (let i = 3; i < w - 3; i += 8) { F(i + 1, 3, 1, 3, C.gold); F(i, 4, 3, 1, C.gold); } F(0, 10, w, 2, C.gold); for (const x of [3, w - 23]) { F(x, -7, 20, 9, '#1f7a5a'); F(x, -7, 20, 2, '#4fb58a'); for (const q of [x, x + 17]) F(q, -7, 3, 9, C.gold); F(x + 9, -5, 2, 5, C.gold); } },
  };

  // ---- things that go in a spot. w and h are the near size; far is a tiny one hanging from, or standing on, its spot
  const THING = {
    ghari: { w: 20, h: 22, near(F) { F(4, 0, 12, 22, '#7a4a28'); F(1, 3, 18, 12, '#7a4a28'); F(2, 4, 16, 10, '#a8703c'); F(5, 2, 10, 12, '#fff8ec'); F(4, 4, 12, 8, '#fff8ec'); for (const [x, y] of [[9, 2], [9, 12], [4, 7], [14, 7]]) F(x, y, 2, 1, C.ink); F(9, 4, 1, 4, C.ink); F(9, 7, 4, 1, C.red); F(7, 15, 6, 6, '#2a1430'); F(9, 15, 1, 4, C.gold); F(8, 18, 3, 2, C.gold); }, far: ['#7a4a28', '#fff8ec', C.ink] },
    pahar: { w: 24, h: 21, near(F, c, x, y) { F(0, 0, 24, 21, '#fff8ec'); F(1, 1, 22, 13, '#6fb6e8'); for (const [q, t, h] of [[7, 3, 10], [16, 5, 8]]) for (let j = 0; j < h; j++) { const m = Math.min(q - 1, 22 - q, Math.round(j * .8)); F(q - m, t + j, m * 2 + 1, 1, j < 3 ? '#ffffff' : j < 5 ? '#dfe6f5' : '#7f8fc0'); } F(1, 11, 22, 3, '#3fa35a'); F(4, 10, 3, 2, '#2f7f3f'); F(18, 10, 3, 2, '#2f7f3f'); mini(c, 'HUNZA', x + 2, y + 15, C.red); }, far: ['#fff8ec', '#6fb6e8', '#dfe6f5'] },
    sheesha: { w: 18, h: 23, near(F) { F(3, 0, 12, 23, C.dgold); F(0, 4, 18, 15, C.dgold); F(4, 1, 10, 21, C.gold); F(1, 5, 16, 13, C.gold); F(4, 3, 10, 17, '#bfe3ee'); F(3, 6, 12, 11, '#bfe3ee'); for (let i = 0; i < 6; i++) F(5 + i, 13 - i, 2, 1, '#ffffff'); F(8, 14, 5, 1, '#ffffff'); F(8, 0, 2, 2, C.red); F(0, 11, 1, 2, C.red); F(17, 11, 1, 2, C.red); F(8, 21, 2, 2, C.red); }, far: [C.gold, '#bfe3ee', '#ffffff'] },
    tasveer: { w: 26, h: 20, near(F) { F(0, 0, 26, 20, '#5d3318'); F(1, 1, 24, 18, C.gold); F(2, 2, 22, 16, '#f6b25a'); F(2, 12, 22, 6, '#5b8a3a'); F(2, 14, 22, 2, '#4b4858'); F(4, 6, 12, 8, C.red); F(4, 6, 12, 1, C.gold); F(5, 8, 4, 4, C.teal); F(10, 8, 4, 4, C.pink); F(15, 4, 6, 4, C.pink); F(15, 4, 6, 1, C.gold); F(16, 8, 5, 6, C.red); F(17, 9, 3, 2, '#7fc3d8'); F(6, 13, 3, 3, C.ink); F(16, 13, 3, 3, C.ink); }, far: ['#5d3318', '#f6b25a', C.red] },
    note: { w: 25, h: 16, near(F, c, x, y) { F(0, 0, 25, 16, C.gold); F(1, 1, 23, 14, '#fff8ec'); F(3, 3, 19, 10, '#c43a4a'); F(4, 4, 17, 8, '#e88a90'); F(5, 5, 4, 6, '#fbe3cf'); F(6, 6, 2, 3, '#8a3a40'); mini(c, '100', x + 10, y + 5, '#7a1424'); }, far: [C.gold, '#e88a90', '#7a1424'] },
    photo: { w: 24, h: 20, near(F) { F(0, 0, 24, 20, '#2f8f80'); F(1, 1, 22, 18, '#fff8ec'); F(3, 3, 18, 13, '#8fc6d6'); F(3, 12, 18, 4, '#7ab05a'); for (const [x, y, t, h, s] of [[4, 5, '#5d8a62', '#2a1a22', 1], [9, 6, '#ff6f9c', '#ff6f9c', 1], [14, 9, '#ffc21a', '#2a1a22', 0], [18, 10, '#8e5bd0', '#2a1a22', 0]]) { const q = s ? 4 : 3; F(x, y, q, 4 - !s, '#c98a5b'); F(x, y, q, 1, h); F(x - (s ? 0 : 0), y + 4 - !s, q, 16 - y - 4 + !s, t); } F(9, 6, 1, 6, '#ff6f9c'); }, far: ['#2f8f80', '#fff8ec', C.pink] },
    chabi: { w: 13, h: 26, near(F) { F(6, 0, 1, 4, '#2a1430'); F(4, 4, 5, 1, C.gold); F(3, 5, 7, 6, C.gold); F(4, 11, 5, 1, C.gold); F(5, 6, 3, 4, '#2a1430'); F(3, 5, 1, 6, '#fff0a8'); F(5, 12, 3, 11, C.gold); F(5, 12, 1, 11, '#fff0a8'); F(8, 17, 3, 2, C.dgold); F(8, 20, 4, 3, C.dgold); F(0, 8, 3, 1, C.red); F(0, 9, 3, 9, C.red); F(0, 9, 1, 9, '#ef5468'); F(1, 12, 1, 3, '#fff8ec'); }, far(F) { F(2, 0, 1, 2, '#2a1430'); F(1, 2, 3, 3, C.gold); F(2, 3, 1, 1, '#2a1430'); F(2, 5, 1, 5, C.gold); F(3, 7, 1, 1, C.dgold); F(3, 9, 1, 1, C.dgold); } },
    parandi: { w: 11, h: 26, near(F) { F(5, 0, 1, 3, '#2a1430'); for (let i = 0; i < 9; i++) { F(4 - i % 2, 2 + i, 4, 1, i % 2 ? C.gold : C.pink); } F(2, 11, 7, 2, C.gold); F(1, 13, 9, 1, C.teal); for (let i = 0; i < 5; i++) F(1 + i * 2, 14, 1, 9 + i % 2 * 2, [C.pink, C.red, C.gold, C.red, C.pink][i]); for (let i = 0; i < 4; i++) F(2 + i * 2, 14, 1, 8, C.pink); }, far(F) { F(2, 0, 1, 4, C.gold); F(1, 4, 3, 1, C.teal); F(1, 5, 1, 4, C.pink); F(2, 5, 1, 5, C.red); F(3, 5, 1, 4, C.pink); } },
    ghungru: { w: 13, h: 25, near(F) { F(6, 0, 1, 22, C.red); F(5, 0, 1, 20, '#7d0c1f'); for (const [x, y] of [[2, 4], [7, 6], [1, 11], [7, 13], [4, 18]]) { F(x, y, 5, 5, C.dgold); F(x + 1, y - 1, 3, 1, C.gold); F(x, y, 4, 3, C.gold); F(x + 1, y + 1, 1, 1, '#fff3b0'); F(x + 1, y + 4, 3, 1, '#7a4a10'); } }, far(F) { F(2, 0, 1, 9, C.red); F(0, 2, 2, 2, C.gold); F(3, 4, 2, 2, C.gold); F(1, 7, 3, 2, C.gold); } },
    tota: { w: 17, h: 27, near(F) { F(8, 0, 1, 4, C.dgold); F(6, 3, 5, 1, C.gold); F(3, 5, 11, 1, C.gold); F(1, 24, 15, 3, C.dgold); F(1, 24, 15, 1, C.gold); F(2, 7, 13, 17, '#2a1430aa'); F(4, 17, 9, 1, '#a8703c'); F(6, 9, 5, 8, '#3fbf5a'); F(5, 11, 5, 6, '#2f9e44'); F(6, 8, 4, 3, '#5fd06e'); F(10, 9, 2, 2, C.red); F(9, 9, 1, 1, C.ink); F(6, 12, 4, 1, C.pink); F(5, 17, 2, 5, '#2f9e44'); for (let i = 0; i < 7; i++) F(1 + i * 2 + (i > 3 ? 1 : 0), 6 + (i === 0 || i === 6 ? 2 : 0), 1, 18, i === 3 ? '#ffc21a44' : C.gold); }, far(F) { F(2, 0, 1, 2, C.gold); F(0, 2, 6, 8, C.dgold); F(1, 3, 4, 6, '#3a2430'); F(2, 4, 2, 4, '#3fbf5a'); F(4, 4, 1, 1, C.red); } },
    genda: { w: 24, h: 27, near(F) { F(5, 15, 14, 3, '#d97b48'); F(6, 18, 12, 9, '#c5673a'); F(6, 18, 3, 9, '#a9522c'); F(7, 21, 10, 1, '#f0a070'); for (const [x, y] of [[3, 9], [8, 11], [15, 10], [19, 12], [11, 8]]) F(x, y, 3, 6, '#2f7f3f'); for (const [x, y, k] of [[0, 5, 0], [6, 1, 1], [13, 0, 0], [18, 5, 1], [9, 6, 0], [3, 10, 1], [15, 9, 0]]) { const a = k ? '#ffc21a' : '#ff8a1c', b = k ? '#ffe58a' : '#ffb45a'; F(x + 1, y, 4, 6, a); F(x, y + 1, 6, 4, a); F(x + 1, y + 1, 3, 2, b); F(x + 2, y + 3, 2, 1, mix(a, '#a83a08', .4)); } }, far(F) { F(2, 6, 6, 5, '#c5673a'); F(1, 5, 8, 1, '#d97b48'); F(1, 1, 8, 4, '#2f7f3f'); for (const [x, y] of [[0, 1], [3, 0], [6, 1], [2, 3], [6, 3]]) F(x, y, 2, 2, (x + y) % 2 ? '#ffc21a' : '#ff8a1c'); } },
    money: { w: 24, h: 29, near(F) { F(5, 14, 14, 3, '#f3ead6'); F(6, 17, 12, 12, '#2f8fb0'); F(6, 17, 3, 12, '#216c88'); F(6, 21, 12, 2, '#f3ead6'); F(9, 21, 2, 2, C.red); F(14, 21, 2, 2, C.red); F(11, 0, 1, 14, '#7a4c2c'); for (const [x, y, k] of [[6, 1, 0], [12, 0, 1], [3, 5, 1], [14, 4, 0], [8, 6, 0], [17, 8, 1], [1, 10, 0], [11, 9, 1], [19, 13, 0], [1, 16, 1], [20, 18, 1]]) { const a = k ? '#3fa35a' : '#2f8048'; F(x, y, 4, 3, a); F(x + 1, y + 3, 2, 1, a); F(x + 1, y, 1, 2, '#a9dc7a'); } }, far(F) { F(2, 6, 6, 5, '#2f8fb0'); F(2, 7, 6, 1, '#f3ead6'); F(1, 1, 8, 5, '#2f8048'); F(3, 0, 3, 2, '#5fc06e'); F(0, 4, 2, 4, '#3fa35a'); F(8, 3, 2, 5, '#3fa35a'); } },
    gulab: { w: 24, h: 29, near(F) { F(5, 16, 14, 3, '#fff8ec'); F(6, 19, 12, 10, '#d8e2ea'); F(6, 19, 3, 10, '#b4c4d0'); for (let i = 0; i < 3; i++) flower({ set fillStyle(k) { this.k = k; }, fillRect(x, y, w, h) { F(x, y, w, h, this.k); } }, 7 + i * 4, 22, '#2456c7', C.gold); for (const [x, h] of [[5, 8], [11, 12], [17, 9]]) { F(x, 17 - h, 1, h, '#2f7f3f'); F(x + 1, 13, 3, 2, '#3fa35a'); F(x - 3, 11, 3, 2, '#3fa35a'); } for (const [x, y] of [[2, 4], [8, 0], [15, 3], [5, 9], [13, 8]]) { F(x + 1, y, 5, 6, C.red); F(x, y + 1, 7, 4, C.red); F(x + 2, y + 1, 3, 1, '#ff6f7f'); F(x + 2, y + 3, 3, 1, '#7d0c1f'); F(x + 4, y + 2, 1, 1, '#7d0c1f'); } }, far(F) { F(2, 6, 6, 5, '#d8e2ea'); F(1, 2, 8, 4, '#2f7f3f'); for (const [x, y] of [[0, 1], [3, 0], [7, 1], [4, 3]]) F(x, y, 3, 2, C.red); } },
    matka: { w: 26, h: 29, near(F) { for (const [x, y, s] of [[2, 13, 0], [5, 0, 1]]) { const w = s ? 16 : 22; F(x + 5, y, w - 10, 2, C.gold); F(x + 6, y + 2, w - 12, 2, '#8a3018'); F(x + 2, y + 4, w - 4, 2, s ? '#1f6fb0' : '#c4142d'); F(x, y + 6, w, s ? 5 : 7, s ? '#2f8fd0' : '#e0402d'); F(x + 2, y + (s ? 11 : 13), w - 4, 2, s ? '#1f6fb0' : '#a01228'); F(x + 1, y + 6, 2, 3, s ? '#8fd0f5' : '#ff8a70'); for (let i = 0; i < (s ? 3 : 4); i++) { F(x + 3 + i * 4, y + 7, 2, 2, C.gold); F(x + 2 + i * 4 + 3, y + 9, 1, 1, '#fff8ec'); } F(x + 2, y + (s ? 10 : 11), w - 4, 1, '#fff8ec'); } }, far(F) { F(2, 0, 4, 1, C.gold); F(1, 1, 6, 4, '#2f8fd0'); F(0, 5, 9, 5, '#e0402d'); F(1, 7, 7, 1, C.gold); F(1, 10, 7, 1, '#a01228'); } },
    billi: { w: 22, h: 24, near(F) { F(3, 10, 12, 13, '#e08a3a'); F(1, 14, 3, 9, '#e08a3a'); F(9, 12, 6, 10, '#fff3df'); for (const y of [12, 15, 18]) F(2, y, 5, 1, '#b8621e'); F(7, 2, 13, 10, '#e08a3a'); F(7, 0, 4, 4, '#e08a3a'); F(16, 0, 4, 4, '#e08a3a'); F(8, 1, 2, 2, C.pink); F(17, 1, 2, 2, C.pink); F(11, 3, 1, 3, '#b8621e'); F(13, 3, 1, 3, '#b8621e'); F(15, 3, 1, 3, '#b8621e'); F(9, 6, 3, 2, '#3fbf5a'); F(15, 6, 3, 2, '#3fbf5a'); F(10, 6, 1, 2, C.ink); F(16, 6, 1, 2, C.ink); F(11, 8, 5, 3, '#fff3df'); F(13, 8, 2, 1, C.pink); F(8, 11, 11, 2, C.red); F(13, 12, 2, 2, C.gold); F(4, 22, 13, 2, '#fff3df'); F(15, 20, 6, 3, '#e08a3a'); F(20, 17, 2, 4, '#e08a3a'); F(20, 16, 2, 2, '#fff3df'); }, far(F) { F(1, 4, 6, 6, '#e08a3a'); F(4, 1, 6, 4, '#e08a3a'); F(4, 0, 1, 1, '#e08a3a'); F(9, 0, 1, 1, '#e08a3a'); F(6, 3, 1, 1, C.ink); F(9, 3, 1, 1, C.ink); F(4, 5, 4, 1, C.red); F(4, 6, 3, 4, '#fff3df'); F(0, 7, 1, 3, '#e08a3a'); } },
    patang: { w: 34, h: 24, near(F) { for (const [x, y, a, b] of [[2, 4, C.pink, C.gold], [18, 0, '#2456c7', '#fff8ec']]) { for (let j = 0; j < 14; j++) { const m = j < 7 ? j : 13 - j; F(x + 7 - m, y + j, m, 1, a); F(x + 7, y + j, m, 1, b); } F(x + 6, y + 14, 3, 2, a); F(x + 7, y + 16, 1, 4, '#5b4636'); F(x + 5, y + 5, 4, 3, C.red); } }, far(F) { for (const [x, y, a, b] of [[0, 3, C.pink, C.gold], [8, 0, '#2456c7', '#fff8ec']]) { for (let j = 0; j < 7; j++) { const m = j < 4 ? j : 6 - j; F(x + 3 - m, y + j, m + 1, 1, a); F(x + 4, y + j, m, 1, b); } F(x + 3, y + 7, 1, 3, '#5b4636'); } } },
    jhandi: { w: 40, h: 16, near(F) { for (let i = 0; i < 40; i++) F(i, 1 + Math.round(Math.sin(i / 39 * Math.PI) * 5), 1, 1, '#5b4636'); for (let i = 0; i < 6; i++) { const y = 2 + Math.round(Math.sin((i * 6.6 + 3) / 39 * Math.PI) * 5); for (let j = 0; j < 6; j++) F(1 + i * 6.6 + (j >> 1), y + j, 6 - (j >> 1) * 2, 1, [C.gold, C.pink, C.green, C.white, '#2456c7', C.red][i]); } }, span: 1 },
    kabootar: { w: 40, h: 20, near(F) { F(22, 6, 16, 14, '#8a5229'); F(20, 4, 20, 3, C.red); F(24, 9, 5, 6, '#2a1430'); F(31, 9, 5, 6, '#2a1430'); F(22, 16, 16, 1, '#b97a40'); for (const [x, y, k] of [[1, 9, '#c9d2dc'], [11, 11, '#fff8ec'], [24, 9, '#c9d2dc']]) { F(x + 1, y + 2, 7, 4, k); F(x, y + 4, 3, 2, mix(k, '#5a6070', .4)); F(x + 6, y, 3, 3, k); F(x + 9, y + 1, 1, 1, C.gold); F(x + 7, y + 1, 1, 1, C.red); F(x + 6, y + 3, 2, 1, '#3fa35a'); F(x + 4, y + 6, 1, 2, C.pink); F(x + 6, y + 6, 1, 2, C.pink); } }, far(F) { F(8, 3, 8, 8, '#8a5229'); F(7, 2, 10, 2, C.red); F(10, 5, 3, 4, '#2a1430'); F(1, 7, 4, 3, '#dfe6ee'); F(4, 6, 2, 2, '#dfe6ee'); F(6, 6, 1, 1, C.gold); F(2, 10, 1, 1, C.pink); } },
    taj: { w: 54, h: 18, near(F) { for (let i = 0; i < 9; i++) { const h = [7, 9, 11, 14, 17, 14, 11, 9, 7][i], k = i % 2 ? C.teal : C.pink; F(i * 6, 18 - h, 6, h, k); F(i * 6, 18 - h, 6, 1, C.gold); F(i * 6 + 1, 17 - h, 4, 1, C.gold); if (h > 8) { F(i * 6 + 2, 21 - h, 2, 4, C.white); F(i * 6 + 1, 22 - h, 4, 2, C.white); F(i * 6 + 2, 22 - h, 2, 2, C.red); } F(i * 6, 16, 6, 2, i % 2 ? C.gold : C.red); } }, span: 1 },
    sona: { w: 14, h: 17, near(F) { F(2, 13, 10, 4, '#5d3318'); F(2, 13, 10, 1, '#8a5229'); F(3, 3, 8, 9, C.gold); F(3, 3, 2, 9, '#fff3b0'); F(9, 3, 2, 9, C.dgold); F(4, 2, 6, 2, '#c8803c'); F(4, 12, 6, 1, C.dgold); F(6, 0, 1, 2, '#ffffff'); F(11, 5, 2, 4, C.dgold); } },
    gaind: { w: 13, h: 14, near(F) { F(3, 11, 7, 3, C.steel); F(4, 10, 5, 1, C.dtin); F(3, 1, 7, 9, C.red); F(2, 2, 9, 7, C.red); F(3, 2, 3, 2, '#ff6f7f'); F(6, 1, 1, 9, '#fff8ec'); F(7, 2, 1, 1, '#fff8ec'); F(7, 5, 1, 1, '#fff8ec'); F(7, 8, 1, 1, '#fff8ec'); } },
    chainak: { w: 18, h: 15, near(F) { F(3, 4, 11, 10, '#1f7f8f'); F(2, 6, 13, 6, '#1f7f8f'); F(3, 4, 2, 9, '#4fb6c4'); F(4, 2, 9, 2, C.gold); F(7, 0, 3, 2, C.red); F(15, 6, 2, 2, '#1f7f8f'); F(16, 3, 2, 4, '#1f7f8f'); F(17, 2, 1, 2, C.gold); F(0, 5, 2, 1, C.gold); F(0, 5, 1, 6, C.gold); F(0, 11, 3, 1, C.gold); F(6, 6, 5, 5, C.pink); F(7, 5, 3, 7, C.pink); F(8, 7, 1, 3, C.gold); F(4, 8, 2, 1, C.green); F(11, 8, 3, 1, C.green); F(3, 13, 11, 1, C.gold); } },
    khilona: { w: 22, h: 14, near(F) { F(0, 2, 13, 8, C.red); F(0, 2, 13, 1, C.gold); F(2, 4, 4, 4, C.teal); F(7, 4, 4, 4, C.pink); F(12, 0, 7, 3, C.pink); F(12, 0, 7, 1, C.gold); F(13, 3, 6, 7, C.red); F(14, 4, 4, 3, '#a9dcea'); F(19, 6, 3, 4, C.red); F(20, 7, 1, 1, C.gold); F(0, 10, 22, 1, C.ink); for (const x of [2, 7, 16]) { F(x, 10, 4, 4, C.ink); F(x + 1, 11, 2, 2, C.gold); } } },
    kitaab: { w: 16, h: 15, near(F) { F(0, 3, 16, 12, '#6b3218'); F(1, 2, 14, 11, '#1f7a5a'); F(1, 2, 2, 11, '#145a40'); F(4, 12, 11, 2, '#fff3df'); F(5, 4, 8, 7, C.gold); F(6, 5, 6, 5, '#1f7a5a'); F(8, 6, 2, 3, C.gold); F(11, 0, 2, 5, C.red); } },
    haar: { w: 17, h: 27, near: F => Bakra.near.haar(F), far(F) { F(1, 0, 1, 1, '#f0c93a'); F(3, 0, 1, 1, '#f0c93a'); F(0, 1, 1, 6, C.red); F(4, 1, 1, 6, C.red); F(0, 3, 1, 1, C.gold); F(4, 3, 1, 1, C.gold); F(1, 7, 3, 1, C.red); F(2, 8, 1, 2, C.gold); } }, sehra: { w: 15, h: 27, near: F => Shadi.near.sehra(F), far(F) { F(0, 0, 5, 1, C.red); F(0, 1, 5, 1, C.gold); for (const x of [0, 2, 4]) { F(x, 2, 1, 7, '#fffaf0'); F(x, 4, 1, 1, C.pink); F(x, 8, 1, 1, C.red); } } },
    billa: { w: 14, h: 18, near: F => Hazri.near.billa(F), far(F) { F(2, 0, 1, 2, '#2a1430'); F(1, 2, 3, 5, '#e0a92e'); F(0, 3, 5, 3, '#e0a92e'); F(2, 3, 1, 3, '#7a4a10'); } }, iqra: { w: 20, h: 23, near: F => Hazri.near.iqra(F), far: ['#ffc21a', '#bfe3ea', '#fffaf0'] }, topi: { w: 17, h: 14, near: F => Hazri.near.topi(F), far(F) { F(2, 0, 1, 1, '#2a1430'); F(1, 1, 3, 1, '#1f7a4c'); F(0, 2, 5, 2, '#1f7a4c'); F(2, 2, 1, 1, C.gold); F(0, 4, 6, 1, '#0f5a3a'); } }, bakra: { w: 28, h: 25, near: F => Bakra.near.bakra(F) },
    ketli: { w: 18, h: 15, near: F => Dada.kettle(F) },
    parcham: { w: 24, h: 24, near: (F, c, x, y) => Azadi.near.parcham(F, c, x, y) },
    loot: { w: 24, h: 24, near(F) { for (let j = 0; j < 19; j++) { const m = j < 10 ? j : 18 - j; F(11 - m, 1 + j, m + 1, 1, '#ff4f8b'); F(12, 1 + j, m, 1, '#ffd21a'); } F(11, 2, 1, 17, '#7a4a28'); F(4, 9, 16, 1, '#7a4a28'); F(9, 7, 6, 5, '#fff8ec'); F(10, 8, 4, 3, '#c4142d'); F(9, 20, 6, 2, '#ff4f8b'); F(10, 22, 1, 2, '#ffd21a'); F(13, 22, 1, 2, '#ffd21a'); F(15, 14, 4, 1, '#fff8ec'); F(16, 13, 1, 3, '#fff8ec'); }, far(F) { for (let j = 0; j < 9; j++) { const m = j < 5 ? j : 8 - j; F(5 - m, j, m + 1, 1, '#ff4f8b'); F(6, j, m, 1, '#ffd21a'); } F(4, 9, 3, 1, '#ff4f8b'); } },
    charkhi: { w: 20, h: 15, near(F) { F(0, 6, 20, 2, '#7a4a28'); F(0, 6, 20, 1, '#b97a40'); F(3, 1, 2, 12, '#c4142d'); F(15, 1, 2, 12, '#c4142d'); F(3, 1, 1, 12, '#ff6f7f'); F(5, 2, 10, 10, '#ffd21a'); for (let i = 0; i < 5; i++) F(5, 3 + i * 2, 10, 1, i % 2 ? '#ff8a1c' : '#fff3b0'); F(5, 11, 10, 1, '#d98a0b'); F(2, 13, 16, 2, '#5d3318'); } },
    thali: { w: 18, h: 17, near(F) { F(5, 15, 8, 2, '#5d3318'); F(4, 0, 10, 15, '#e8b93c'); F(2, 1, 14, 13, '#e8b93c'); F(1, 3, 16, 9, '#e8b93c'); F(4, 0, 9, 1, '#fff3b0'); F(1, 3, 1, 7, '#fff3b0'); F(4, 2, 10, 11, '#1f7a5a'); F(3, 4, 12, 7, '#1f7a5a'); for (const [x, y, k] of [[4, 3, '#c05a72'], [8, 2, '#f0601f'], [12, 4, '#5a9a38'], [12, 8, '#e8304a'], [8, 10, '#8a2f66'], [4, 8, '#ffd24a']]) { F(x, y, 3, 3, '#fff8ec'); F(x, y + 1, 3, 1, k); F(x + 1, y, 1, 3, k); } F(8, 6, 3, 3, C.gold); } },
    trophy: { w: 16, h: 20, near(F) { F(4, 16, 8, 4, '#5d3318'); F(4, 16, 8, 1, '#8a5229'); F(7, 11, 2, 5, C.dgold); F(4, 0, 8, 9, C.gold); F(5, 9, 6, 2, C.gold); F(4, 0, 2, 9, '#fff3b0'); F(10, 0, 2, 9, C.dgold); F(1, 1, 3, 1, C.dgold); F(1, 1, 1, 5, C.dgold); F(1, 5, 3, 1, C.dgold); F(12, 1, 3, 1, C.dgold); F(14, 1, 1, 5, C.dgold); F(12, 5, 3, 1, C.dgold); F(7, 3, 2, 3, C.red); F(6, 4, 4, 1, C.red); } },
  };
  // a framed picture seen from the street: frame, inside, a mark in the middle
  const smallPic = (F, [a, b, k]) => { F(0, 0, 14, 12, a); F(1, 1, 12, 10, b); F(4, 4, 6, 4, k); F(5, 3, 4, 6, k); };
  const farThing = (c, id, x, y) => { const d = THING[id]; if (Array.isArray(d.far)) smallPic(at(c, x, y), d.far); else if (d.far) d.far(at(c, x, y)); };
  const nearThing = (c, id, x, y, edge) => { const d = THING[id]; c.drawImage(sprite('d' + id + (id === 'bakra' ? Bakra.who() : ''), d.w + 2, d.h + 2, q => d.near(at(q, 1, 1), q, 1, 1), edge), x - 1, y - 1); };

  // what the street view needs to know about walls and counters: main colour, lighter, darker, beam; and the band on the counter
  const FAR = {
    wall: { kacha: ['#c08f5e', '#d0a070', '#b07d4f', '#c99a6a', '#6e472a'], feroza: ['#1f8f94', '#2fa8aa', '#1a8388', '#35b0b0', '#0f585e'], gulabi: ['#f08cb0', '#f7a3c1', '#e67ea4', '#f08cb0', '#a83262'], basanti: ['#f6c64a', '#fbd76e', '#ecb838', '#f6c64a', '#b8621e'], multani: ['#eef4fa', '#1f57b8', '#dbe6f2', '#ffffff', '#1f57b8'], sheesh: ['#a9cfdd', '#ffffff', '#7a1836', '#e9f7fb', '#7a1836'] },
    front: { patti: [C.gold, C.white, C.pink, '#e8d9bd'], ajrak: ['#f3ead6', '#1d2c5e', '#f3ead6', '#8c1f2b'], phulkari: ['#ffb52e', '#ff6fa0', '#ffe06b', '#9a1f4a'], chamak: ['#2fa6a4', C.gold, C.steel, C.red] },
    seat: { sada: null, khes: ['#2456a8', '#eef4ff', '#2456a8'], ralli: [C.red, C.gold, '#1f7a4a'], takiya: ['#a01234', '#a01234', C.gold] },
  };

  // ---- people from close by, waist up, looking a little to the right. x is the middle, y the lower edge.
  let nid = 0; const idOf = k => k.nid || (k.nid = ++nid);
  function bust(c, x, y, k, o = {}) {
    const sp = sprite(['b', idOf(k), o.hold || '', +!!o.up, +!!o.shut, o.sit | 0, +!!o.talk, o.stand ?? ''].join(), 44, o.sit || o.stand != null ? 92 : 60, q => { const F = at(q, 21, 58); if (o.sit) paintLap(F, k, o.sit); else if (o.stand != null) paintStand(F, k, o.stand); paintBust(F, k, o); }); x = Math.round(x); y = Math.round(y);
    if (o.dir < 0) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(sp, -21, y - 58); c.restore(); } else c.drawImage(sp, x - 21, y - 58);
  }
  // the rest of somebody who sits on the charpai. sit 1: feet on the ground, sit 2: cross-legged, with the chappals left below. 0 is where the bust ends.
  function paintLap(F, k, sit) {
    const top = k.top, dk = mix(top, '#2a1450', .3), sh = mix(k.shal || top, '#fff6dc', .22), sd = mix(sh, '#2a1450', .28), sl = mix(sh, '#ffffff', .35), sk = k.skin, skd = mix(sk, '#5a1f30', .28), shoe = k.f ? '#a83262' : '#6e3a22', sole = '#3a1c14', hem = k.f ? k.dup : dk;
    if (sit === 2) {
      F(-16, -3, 33, 2, sh); F(-18, -1, 37, 3, sh); F(-19, 2, 39, 4, sh); F(-17, 6, 35, 1, sd); F(-19, 2, 4, 3, sd); F(-15, -2, 9, 1, sl); F(8, -2, 8, 1, sl);
      for (let i = 0; i < 11; i++) { F(-13 + i, 1 + (i >> 2), 1, 1, sd); F(13 - i, 1 + (i >> 2), 1, 1, sd); } F(-9, 4, 7, 3, sk); F(-9, 6, 7, 1, skd); F(3, 4, 7, 3, sk); F(3, 6, 7, 1, skd);
      F(-9, -4, 19, 6, top); F(-9, -4, 4, 6, dk); F(-8, 2, 17, 1, hem); if (k.f) F(-15, -4, 6, 7, k.dup);
      for (const x of [-10, 2]) { F(x, 21, 8, 2, sole); F(x, 20, 8, 2, shoe); F(x + 3, 19, 4, 1, shoe); F(x + 1, 20, 2, 1, mix(shoe, '#ffffff', .3)); } return;
    }
    for (const [x, s] of [[-14, 0], [3, 1]]) {
      F(x, -2, 12, 9, sh); F(x + 1, -2, 9, 1, sl); F(x + (s ? 1 : 0), 7, 11, 7, sh); F(x + 1, 14, 9, 3, sh); F(x, -1, 3, 8, sd); F(x + (s ? 1 : 0), 7, 3, 7, sd); F(x + 6, 9, 1, 5, sd); F(x + 9, 6, 1, 5, sl); F(x + 1, 16, 9, 1, sd);
      F(x + 3, 17, 5, 2, sk); F(x + 3, 17, 2, 2, skd); F(x + 1, 22, 11, 1, sole); F(x + 2, 19, 9, 3, sk); F(x + 2, 20, 9, 2, shoe); F(x + 9, 19, 2, 1, sk); F(x + 3, 20, 4, 1, mix(shoe, '#ffffff', .3));
    }
    F(-7, -3, 14, 11, top); F(-7, -3, 3, 11, dk); F(-14, -3, 7, 4, top); F(-14, -3, 5, 4, dk); F(7, -3, 8, 4, top); F(-7, 8, 14, 1, hem); F(-14, 1, 7, 1, hem); F(7, 1, 8, 1, hem); if (k.f) { F(-14, -3, 7, 13, k.dup); F(-14, -3, 2, 13, mix(k.dup, '#2a1450', .3)); F(-14, 10, 7, 1, C.gold); }
  }
  // the rest of somebody on their feet. step 0 and 2: feet together, 1 and 3: one forward and lifted
  function paintStand(F, k, step) {
    const top = k.top, sh = mix(k.shal || top, '#fff6dc', .22), sd = mix(sh, '#2a1450', .28), sl = mix(sh, '#ffffff', .35), sk = k.skin, shoe = k.f ? '#a83262' : '#6e3a22', sole = '#3a1c14';
    for (const [x, up, out] of [[-10, step === 1 ? 3 : 0, step === 1 ? -3 : step === 3 ? 1 : 0], [1, step === 3 ? 3 : 0, step === 3 ? 3 : step === 1 ? -1 : 0]]) {
      F(x, -2, 10, 12, sh); F(x, -2, 3, 12, sd); F(x + 6, 0, 1, 10, sl);
      F(x + out, 10, 9, 18 - up, sh); F(x + out, 10, 3, 18 - up, sd); F(x + out + 5, 12, 1, 13 - up, sl);
      F(x + out + 2, 28 - up, 6, 2, sk); F(x + out + 1, 29 - up, 9, 2, shoe); F(x + out + 1, 31 - up, 10, 1, sole);
    }
    F(-7, -3, 15, 6, top); F(-14, -3, 7, 5, top); F(7, -3, 8, 5, top); if (k.f) { F(-14, -3, 7, 16, k.dup); F(-14, 13, 7, 1, C.gold); } F(-10, 3, 21, 1, k.f ? k.dup : mix(top, '#2a1450', .3));
  }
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

  // ---- snack packets, as they hang at any khokha: nimko, paapar and biscuits. The names are made up.
  const SNACKS = [['KARARA', 'NIMKO', '#c4142d', '#ffc61a'], ['MASTI', 'PAPAR', '#2f9e44', '#fff3df'], ['DOST', 'BISCUIT', '#2f66d8', '#ffb52e']];
  const shares = n => [0, 1, 2].map(i => Math.max(0, Math.min(12, Math.floor((n + 2 - i) / 3)))); // what is on each of the three strips
  // what shows through the window of a packet: nimko, rounds of paapar, two biscuits
  const inside3 = [F => { for (const [i, j, k] of [[3, 4, '#e8a020'], [4, 5, '#8a4a1c'], [5, 4, '#77b045'], [6, 5, '#e8a020'], [7, 4, '#c4142d'], [3, 6, '#77b045'], [5, 6, '#8a4a1c'], [7, 6, '#e8a020']]) F(i, j, 1, 1, k); }, F => { for (const i of [2, 6]) { F(i, 4, 3, 2, '#f0c860'); F(i + 1, 3, 1, 4, '#f0c860'); F(i + 1, 4, 1, 1, '#c89030'); } }, F => { for (const i of [3, 6]) { F(i, 4, 2, 3, '#b9742f'); F(i, 4, 2, 1, '#e0a458'); } }];
  function packet(c, x, y, k) { // 11 by 9, with crimped ends
    const F = at(c, x, y), [, , bag, trim] = SNACKS[k]; F(0, 1, 11, 7, '#2a1430'); F(1, 1, 9, 7, bag); for (let i = 1; i < 10; i += 2) { F(i, 0, 1, 1, bag); F(i, 8, 1, 1, bag); } F(2, 2, 7, 1, trim); F(2, 3, 7, 4, '#fff8ec'); inside3[k](F); F(1, 1, 1, 7, 'rgba(255,255,255,.35)');
  }
  // three strips tied to a rod: 37 wide, and shorter as the packets go
  function strips(c, x, y, n) { const F = at(c, x, y); F(-1, 0, 39, 2, '#4a2712'); F(-1, 0, 39, 1, '#c99a52'); shares(n).forEach((q, k) => { F(k * 13 + 5, 2, 1, 2, '#2a1430'); for (let i = 0; i < Math.ceil(q / 4); i++) packet(c, x + k * 13, y + 3 + i * 9, k); }); }
  // the same, near enough to read the names
  function snackCard(c, n) {
    const F = at(c, 0, 0); F(0, 0, 128, 96, '#5d3318'); for (let y = 0; y < 96; y += 12) { F(0, y, 128, 11, '#7a4622'); F(0, y, 128, 1, '#8a5229'); } F(0, 3, 128, 4, '#4a2712'); F(0, 3, 128, 1, '#c99a52');
    shares(n).forEach((q, k) => { const x = 4 + k * 42, [brand, what, bag, trim] = SNACKS[k]; F(x + 17, 7, 2, 4, '#2a1430'); for (let i = 0; i < Math.ceil(q / 3); i++) { const y = 10 + i * 21; F(x, y + 1, 36, 19, '#2a1430'); F(x + 1, y + 1, 34, 19, bag); for (let j = 1; j < 35; j += 2) { F(x + j, y, 1, 1, bag); F(x + j, y + 20, 1, 1, bag); } F(x + 1, y + 1, 2, 19, 'rgba(255,255,255,.3)'); mini(c, brand, x + 18 - (mini.width(brand) >> 1), y + 4, '#ffffff'); mini(c, what, x + 18 - (mini.width(what) >> 1), y + 12, trim); } });
  }

  // ---- a clay matka of cold water on its stand, a wet red cloth round it and a steel glass on the lid. x, y: left of its feet.
  function matka(c, x, y, k = 1) {
    const F = (i, j, w, h, col) => R(c, x + Math.round(i * k), y + Math.round((j - 17) * k), Math.round((i + w) * k) - Math.round(i * k), Math.round((j + h - 17) * k) - Math.round((j - 17) * k), col), K = '#2a1430', clay = '#c0643a';
    F(2, 13, 2, 4, '#4a2712'); F(10, 13, 2, 4, '#4a2712'); F(1, 14, 12, 2, '#8a5a30');
    F(3, 4, 8, 1, K); F(2, 5, 10, 1, K); F(1, 6, 12, 6, K); F(2, 12, 10, 1, K); F(4, 13, 6, 1, K); F(2, 6, 10, 6, clay); F(3, 5, 8, 1, clay); F(4, 12, 6, 1, '#8e4426'); F(3, 6, 2, 3, '#de8a55'); F(11, 7, 1, 4, '#8e4426');
    F(1, 8, 12, 3, '#c4142d'); F(1, 8, 12, 1, '#e8394f'); for (const i of [3, 7, 11]) F(i, 9, 1, 1, '#ffc61a');
    F(4, 2, 6, 3, K); F(5, 3, 4, 2, clay); F(3, 1, 8, 2, K); F(4, 1, 6, 1, '#b9c6cd'); F(5, -3, 4, 4, K); F(6, -2, 2, 3, '#cfe9f5'); F(6, -2, 1, 3, '#ffffff');
  }

  // ---- the close-up itself
  let L = null; // layout: where everything is, kept for taps
  function layout(W, H, S) {
    const cx = W >> 1, up = Math.min(28, Math.max(0, (H - 164) * .5 | 0)), sy = 5 + up, l = Math.max(2, cx - 120), r = Math.min(W - 2, cx + 120), wy = sy + 38, cy = wy + 59, b = cy + 30;
    const sw = Math.min(160, r - l - 28), P = S.up.fridge, tv = S.up.tv; L = { W, H, cx, l, r, sy, wy, cy, b, sw };
    L.spot = {
      sign: [cx - (sw >> 1), sy, sw, 27], wall: [l + 8, wy, r - l - 16, 59], front: [l + 3, cy + 5, r - l - 6, 24], lights: [l, wy - 1, r - l, 7],
      picL: [l + 13, wy + 7, 26, 23], picR: tv ? [cx + 6, wy + 5, 26, 23] : [r - 39, wy + (P ? 5 : 7), 26, 23], hangL: [cx - (tv ? 33 : 27), wy + 1, 18, 27], hangR: [tv ? r - 17 : cx + 17, wy + 1, 18, 27],
      potL: [l + 4, b - 18, 26, 29], potR: [r - 30, b - 18, 26, 29], roof: [cx + (sw >> 1) + 1, sy + 2, Math.max(20, r - cx - (sw >> 1) - 2), 20], keepL: [cx - 26, cy - 19, 18, 20], keepR: [r - 34, cy - 19, 20, 20],
      seat: [cx - 56, H - 36, 112, 20],
    };
    // in the rain with no tarp it is stood on end against the counter
    const chalked = (S.slate || []).length, desk = S.up.slate === 1 && chalked, big = S.up.slate >= 2 && chalked;
    L.slate = desk ? [r - 40, cy - 23, 24, 21] : big ? [r - 33, b - 27, 30, 38] : null; L.big = !!big;
    if (desk) L.spot.keepR = [r - 66, cy - 19, 20, 20]; if (big) L.spot.potR = [r - 62, b - 18, 26, 29];
    if (S.up.churn) L.spot.potL = [l + 22, b - 18, 26, 29];
    // as many seats as stand outside, left to right
    const n = Math.min(3, 1 + (S.up.charpai | 0)), from = S.matka ? 26 : 6, step = Math.floor((r - l + 2 - from) / 3), qw = Math.min(70, step - 8);
    L.stood = S.weather === 'rain' && !S.up.tarp; L.step = step; L.mid = l + from + (qw >> 1);
    L.cots = Array.from({ length: n }, (_, i) => L.stood ? [r - 66 - (desk ? 24 : 0) - i * 9, b - 48 - i % 2, 30, 52] : [l + from + i * step, H - 36, qw, 20]);
    const left = L.cots[L.stood ? n - 1 : 0][0], last = L.cots[L.stood ? 0 : n - 1];
    L.spot.seat = [left, L.cots[0][1], last[0] + last[2] - left, L.cots[0][3]];
    L.radio = [l - 1, wy + 34, 16, 13]; L.pot = [l + (S.up.samovar ? 58 : 36), cy - 14, 12, 13]; L.tv = tv ? [r - 49, wy + 5, 40, 27] : null; if (up > 12) L.spot.roof = [cx - 20, sy - Math.min(24, up + 4), 40, Math.min(24, up + 4)];
    return L;
  }
  const put = (c, id, [x, y, w, h], foot) => { const d = THING[id]; nearThing(c, id, Math.round(x + (w - d.w) / 2), Math.round(foot ? y + h - d.h : y + (h - d.h) / 2)); };
  // everything behind the people
  function back(c, S, sky) {
    const { W, H, cx, l, r, sy, wy, cy, b, sw } = L, A = S.deco, F = at(c, 0, 0);
    c.clearRect(0, 0, W, H); for (let j = 0; j < b - 4; j++) R(c, 0, j, W, 1, mix(sky[0], sky[1], Math.min(1, j / wy)));
    // the street on either side: trees while the stall stands alone, then low houses, then the town
    const lv = S.lv ?? 6, unpainted = !S.up.paint;
    if (lv < 3) for (const [x, d] of [[9, 0], [W - 9, 8]]) { R(c, x - 3, b - 62 + d, 6, 58 - d, S.tone('#7a4c2c')); R(c, x - 3, b - 62 + d, 2, 58 - d, S.tone('#94623a')); for (const [i, j, r] of [[0, -74, 16], [-11, -64, 11], [11, -63, 11], [-3, -86, 11]]) { oval(c, x + i, b + j + d + 2, r + 1, Math.round(r * .8) + 1, S.tone('#1d5433')); oval(c, x + i, b + j + d, r, Math.round(r * .8), S.tone('#2f7f3f')); oval(c, x + i - 3, b + j + d - 3, r >> 1, r >> 2, S.tone('#4f9c48')); } }
    for (const [x, w, h, k] of lv < 3 ? [] : [[-4, 30, lv < 5 ? 14 : 62, '#d9b48c'], [W - 24, 30, lv < 5 ? 8 : 54, '#c98f74']]) { R(c, x, b - h - 34, w, h + 34, S.tone(k)); R(c, x, b - h - 36, w, 2, S.tone('#f0dcb8')); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) R(c, x + 5 + i * 12, b - h - 26 + j * 18, 6, 9, S.tone('#4a5a6a')); }
    R(c, 0, b - 4, W, H, S.tone('#cf9355'));
    // roof, wall, beam
    WALL[A.wall || (unpainted ? 'kacha' : 'feroza')](c, l + 8, wy, r - l - 16, cy - wy + 4); R(c, l + 8, wy, r - l - 16, 6, 'rgba(20,10,40,.45)'); R(c, l + 8, wy + 6, r - l - 16, 3, 'rgba(20,10,40,.22)');
    // shelf with jars, and what hangs beside it
    const tv = S.up.tv, sx = cx - 34, se = tv ? 38 : 62; F(sx, wy + 24, se, 3, C.lwood); F(sx, wy + 24, se, 1, '#e0a868'); F(sx, wy + 27, se, 1, 'rgba(20,10,40,.4)');
    const jar = (x, k, h = 12) => { F(x, wy + 24 - h, 8, h, k); F(x, wy + 24 - h, 2, h, mix(k, '#ffffff', .5)); F(x + 7, wy + 24 - h, 1, h, mix(k, '#2a1430', .25)); F(x, wy + 22 - h, 8, 2, C.red); }; ['#f1d08c', '#6b3a1c', '#ffffff', '#c46a3b', '#f1d08c', '#7fae4a'].slice(0, tv ? 4 : lv < 1 ? 3 : 6).forEach((k, i) => jar(sx + 2 + i * 9.6 | 0, k, 11 + i % 2 * 2));
    // the TV stands on the fridge, or on a bracket. What is on it is painted in paint()
    if (tv) { const [x, y] = L.tv; F(x, y, 40, 25, '#7a4622'); F(x, y, 40, 1, '#b97a40'); F(x, y + 24, 40, 1, '#4a2712'); F(x + 2, y + 1, 32, 22, '#1c1218'); F(x + 35, y + 3, 4, 4, '#e8c078'); F(x + 36, y + 4, 2, 2, '#5d3318'); F(x + 35, y + 9, 4, 1, '#3a1f10'); F(x + 35, y + 11, 4, 1, '#3a1f10'); F(x + 35, y + 13, 4, 1, '#3a1f10'); F(x + 36, y + 20, 2, 1, S.event !== 'bijli' && S.rest !== 'tv' ? '#ff3a3a' : '#5a3a3a'); for (const q of [4, 32]) F(x + q, y + 25, 4, 2, '#4a2712'); for (let i = 0; i < 6; i++) { F(x + 8 + i * 4, y - 1, 4, 2, '#fff8ec'); F(x + 9 + i * 4, y + 1, 2, 1, '#fff8ec'); } if (!S.up.fridge) { F(x + 1, y + 27, 38, 2, C.lwood); F(x + 1, y + 27, 38, 1, '#e0a868'); for (const q of [8, 30]) F(x + q, y + 29, 2, 5, C.dwood); } }
    if (S.up.fridge > 1) { const x = r - 40, y = cy - (tv ? 27 : 38); F(x, y, 29, 40, '#e4ecef'); F(x, y, 4, 40, '#b9c8cf'); F(x, y, 29, 1, '#ffffff'); F(x + 15, y, 1, 40, '#8d9da7'); F(x + 12, y + 14, 1, 12, C.dtin); F(x + 18, y + 14, 1, 12, C.dtin); F(x + 6, y + 4, 7, 3, C.blue); F(x + 18, y + 24, 9, 13, C.pink); F(x + 20, y + 26, 5, 7, '#fff1cc'); F(x + 20, y + 26, 1, 7, '#ffffff'); F(x + 22, y + 28, 1, 1, '#77b045'); F(x + 23, y + 30, 1, 1, '#77b045'); F(x + 22, y + 33, 1, 3, C.lwood); }
    else if (S.up.fridge) { const x = r - 38, y = cy - (tv ? 27 : 32); F(x, y, 24, 34, C.steel); F(x, y, 4, 34, '#aebbc3'); F(x, y, 24, 1, '#ffffff'); F(x, y + 11, 24, 1, C.dtin); F(x + 20, y + 4, 1, 5, C.dtin); F(x + 20, y + 14, 1, 7, C.dtin); F(x + 7, y + 15, 11, 10, C.red); F(x + 9, y + 18, 7, 3, C.white); }
    for (const k of ['picL', 'picR']) if (A[k]) put(c, A[k], L.spot[k]); else { const [x, y, w] = L.spot[k]; F(x + (w >> 1), y + 1, 1, 2, '#2a1430'); }
    // pillars
    for (const X of [l, r - 8]) { if (unpainted) { F(X + 1, wy, 6, b - wy, C.dwood); F(X + 1, wy, 2, b - wy, C.wood); for (let y = wy + 10; y < b - 8; y += 22) F(X + 1, y, 6, 1, '#4a2712'); continue; } F(X, wy, 8, b - wy, C.red); F(X, wy, 1, b - wy, '#ef5468'); F(X + 7, wy, 1, b - wy, C.dred); for (let y = wy + 2; y < b - 8; y += 12) { F(X, y, 8, 2, C.gold); flower(c, X + 2, y + 5, C.white, C.pink); } }
  }
  // everything in front of the people
  function front(c, S) {
    const { W, H, cx, l, r, sy, wy, cy, b, sw } = L, A = S.deco, F = at(c, 0, 0), T = S.tone; c.clearRect(0, 0, W, H);
    // the family hall upstairs: its wall and posts go up behind the sign
    if (S.up.hall) {
      const [wall, hi, lo, edge] = FAR.wall[A.wall || 'feroza'].map(k => T(mix(k, '#1c1226', .14))), x1 = l + 1, x2 = r - 1; F(x1, 0, x2 - x1, wy - 9, wall); for (let j = 0; j * 8 < wy - 9; j++) for (let x = x1 - j % 2 * 9; x < x2; x += 18) { const X = Math.max(x, x1), Q = Math.min(17, x + 17 - X, x2 - X), y = wy - 17 - j * 8; if (Q > 0) { F(X, y, Q, 7, (x * 5 + j * 7) % 11 < 2 ? hi : (x + j * 3) % 7 < 2 ? lo : wall); F(X, y, Q, 1, edge); } }
      for (const x of [x1, x2 - 7]) { F(x, 0, 7, wy - 9, T(C.red)); F(x, 0, 1, wy - 9, T(C.dred)); for (let y = wy - 14; y > -6; y -= 11) { F(x, y, 7, 3, T(C.gold)); F(x + 3, y - 5, 2, 2, T(C.white)); } }
    }
    // the roof and the signboard: dry grass on bamboo at first, a tin sheet later
    const thatched = !S.up.roof;
    if (thatched && !S.up.hall) { for (let i = l - 3; i < r + 3; i++) { const t = ((i * 7 + i * i) % 5 + 5) % 5, Y = wy - 11 - (i % 3 ? 0 : 1); F(i, Y, 1, 12 + t % 3, T(['#d8ad4e', '#c2913a', '#e6c069', '#a87a2c', '#cfa146'][t])); F(i, Y, 1, 1, T('#f3da98')); } F(l - 3, wy - 5, r - l + 6, 2, T('#7a5426')); for (let i = l + 6; i < r; i += 22) F(i, wy - 9, 2, 8, T('#6b4a24')); }
    else for (let i = l - 2; i < r + 2; i++) { const rust = (i * 13 % 41) < 3; F(i, wy - 9, 1, 9, T(i % 5 < 2 ? rust ? '#b98a6a' : '#b4c4cc' : rust ? '#8a5a40' : '#8496a2')); } if (!thatched || S.up.hall) { F(l - 2, wy - 9, r - l + 4, 1, T('#e6eef2')); F(l - 2, wy - 1, r - l + 4, 1, T('#46545e')); }
    const lv = S.up.sign | 0, X = cx - (sw >> 1), nm = S.name || 'CHAI DHABA', ink = lv ? C.gold : C.white; F(X - 2, sy - 2, sw + 4, 31, C.dwood); if (A.lights === 'neon') { F(X - 4, sy - 4, sw + 8, 1, '#ff5fc0'); F(X - 4, sy + 30, sw + 8, 1, '#5ff0ff'); F(X - 4, sy - 4, 1, 35, '#ff5fc0'); F(X + sw + 3, sy - 4, 1, 35, '#5ff0ff'); }
    if (!lv) { F(X, sy, sw, 27, '#b97a40'); for (const q of [9, 18]) F(X, sy + q, sw, 1, '#9a6230'); F(X, sy, sw, 1, '#d99a5a'); for (const q of [X + 2, X + sw - 4]) for (const v of [3, 13, 22]) F(q, sy + v, 2, 2, '#6b4020'); } else { F(X, sy, sw, 27, C.red); band(c, X, sy, sw, C.gold, C.white, C.teal); if (lv > 1) band(c, X, sy + 22, sw, C.gold, C.pink, C.teal); else F(X, sy + 26, sw, 1, C.gold); if (lv > 2) for (const q of [X + 1, X + sw - 8]) { F(q, sy + 8, 7, 11, C.teal); F(q, sy + 8, 7, 1, C.gold); F(q, sy + 18, 7, 1, C.gold); flower(c, q + 2, sy + 12, C.white, C.pink); } }
    const wide = nameWidth(nm), z = wide * 2 <= sw - (lv > 2 ? 20 : 8) ? 2 : 1, nx = cx - (wide * z >> 1), ny = sy + (z > 1 ? 7 : 10); if (lv) name(c, nm, nx + z, ny + z, C.dred, z); name(c, nm, nx, ny, ink, z);
    // the tarp over the charpai is tied to the edge of the tin, on a bamboo at either end
    if (S.up.tarp) { const lip = x => wy - 1 + Math.round(Math.sin((x - l + 2) / (r - l + 4) * 3 % 1 * Math.PI) * 1.4); for (let x = l - 2; x < r + 2; x++) { const i = x - l + 2, y = lip(x), col = Math.floor(i / 9) % 2 ? '#fff3df' : '#2f66d8', q = i % 9; F(x, wy - 7, 1, y - wy + 7, T(col)); F(x, wy - 7, 1, 1, T(mix(col, '#ffffff', .5))); F(x, y - 1, 1, 1, T(mix(col, '#ffffff', .35))); F(x, y, 1, 1, T(mix(col, '#2a1450', .3))); if (q && q < 8) F(x, y + 1, 1, q > 1 && q < 7 ? 3 : 2, T(mix(col, '#2a1450', .14))); }
      for (const x of [l - 2, r - 1]) { F(x, wy, 3, b + 22 - wy, T('#c99a52')); F(x + 2, wy, 1, b + 22 - wy, T('#9a6a34')); for (let y = wy + 12; y < b + 20; y += 16) F(x, y, 3, 1, T('#7d5228')); } }
    if (S.up.hall) { const t = 'FAMILY HALL', w = mini.width(t) + 15, x = cx - (w >> 1); F(x - 1, wy - 11, w + 2, 11, C.dwood); F(x, wy - 10, w, 9, '#0c6f6c'); F(x, wy - 10, w, 1, C.gold); mini(c, t, x + 3, wy - 8, C.white); const q = x + w - 9; F(q + 3, wy - 8, 1, 6, C.gold); F(q + 2, wy - 7, 3, 1, C.gold); F(q + 1, wy - 6, 5, 1, C.gold); }
    // what is on the roof
    if (A.roof) { const d = THING[A.roof]; if (A.roof === 'jhandi') for (let i = 0; i * 40 < r - l - 8; i++) nearThing(c, 'jhandi', l + 2 + i * 40, sy - 9); else if (A.roof === 'taj') { nearThing(c, 'taj', cx - 27, sy - 19); } else { const [x, y, w, h] = L.spot.roof; put(c, A.roof, [Math.min(x, W - 1 - (w + d.w >> 1)), y, w, h], 1); } }
    // lights along the edge
    const kind = A.lights; if (kind === 'laltain') for (const q of [l + 12, l + 38, r - 39, r - 13]) { F(q, wy, 1, 3, C.ink); F(q - 2, wy + 3, 5, 1, C.dgold); F(q - 3, wy + 4, 7, 7, '#ffb84a'); F(q - 2, wy + 5, 3, 4, '#fff3b0'); F(q - 3, wy + 4, 1, 7, C.dgold); F(q + 3, wy + 4, 1, 7, C.dgold); F(q - 3, wy + 11, 7, 2, C.dgold); }
    // counter
    F(l + 1, cy, r - l - 2, 32, '#c9b490'); F(l - 1, cy - 2, r - l + 2, 5, C.lwood); F(l - 1, cy - 2, r - l + 2, 1, '#f0bc7c'); F(l - 1, cy + 2, r - l + 2, 1, C.dwood); if (A.front || S.up.paint) FRONT[A.front || 'patti'](c, l + 3, cy + 4, r - l - 6, 24); else { F(l + 3, cy + 4, r - l - 6, 24, '#9a6230'); for (let x = l + 16; x < r - 6; x += 15) { F(x, cy + 4, 1, 24, '#6e4420'); F(x + 1, cy + 4, 1, 24, '#b97a40'); } for (const y of [cy + 8, cy + 23]) F(l + 3, y, r - l - 6, 1, '#6e4420'); } F(l + 1, cy + 28, r - l - 2, 3, C.dwood);
    // stove and kettle, samovar, tawa
    F(l + 10, cy - 6, 26, 5, '#3a3038'); F(l + 10, cy - 6, 26, 1, '#5a4e5a'); F(l + 13, cy - 23, 19, 15, '#b9c6cd'); F(l + 13, cy - 23, 5, 15, '#8b9ba4'); F(l + 27, cy - 21, 2, 11, '#dfe8ec'); F(l + 15, cy - 26, 15, 3, '#b9c6cd'); F(l + 21, cy - 28, 4, 2, C.ink); F(l + 32, cy - 20, 5, 3, '#b9c6cd'); F(l + 35, cy - 23, 3, 3, '#b9c6cd'); F(l + 14, cy - 8, 17, 1, '#8b9ba4');
    if (S.up.samovar) { const x = l + 42; F(x + 3, cy - 21, 7, 3, C.dgold); F(x, cy - 18, 13, 13, C.gold); F(x, cy - 18, 3, 13, C.dgold); F(x + 9, cy - 17, 1, 10, '#fff3b0'); F(x + 3, cy - 5, 7, 3, C.dgold); F(x + 13, cy - 10, 3, 2, C.dgold); F(x + 5, cy - 23, 3, 2, C.gold); }
    const FOOD = { rusk: ['#c98a45', '#f0c890'], pakora: ['#d9861c', '#ffc860'], samosa: ['#d09a48', '#f8dc98'], kabab: ['#6b3420', '#b06a42'], iftari: ['#f0a02c', '#77b045'], sewaiyan: ['#fff3d8', '#77b045'], paratha: ['#c98232', '#f1c67a'], naan: ['#dba14e', '#fbe3a8'], kandi: ['#a8405c', '#ff9a2e'], halwa: ['#e04a18', '#ff8a48'], saag: ['#3f7a2c', '#fff8e0'], tarbooz: ['#e8304a', '#eafae0'], bhutta: ['#e8a81c', '#ffe07a'] }, all = (S.menu || []).filter(k => FOOD[k]).sort((a, b) => (b === S.dish) - (a === S.dish)), m = S.up.tandoor ? [all.includes('naan') ? 'naan' : all[0]].filter(Boolean) : all.slice(0, 2), x0 = cx + (S.up.tandoor ? 7 : 14);
    m.forEach((k, i) => { const x = x0 + i * 19, [a, e] = FOOD[k]; F(x, cy - 4, 17, 2, '#fff8ec'); F(x + 3, cy - 2, 11, 1, '#c9d5dc'); if (k === 'samosa') for (const q of [1, 6, 11]) { F(x + q, cy - 6, 5, 2, a); F(x + q + 1, cy - 8, 3, 2, e); F(x + q + 2, cy - 9, 1, 1, e); } else if (k === 'pakora') for (const [q, y] of [[1, 7], [6, 7], [11, 7], [4, 10], [9, 10]]) { F(x + q, cy - y, 4, 3, a); F(x + q + 1, cy - y, 2, 1, e); } else if (k === 'naan') for (let j = 0; j < 4; j++) { F(x + 1 + j % 2, cy - 6 - j * 2, 14, 2, a); F(x + 1 + j % 2, cy - 6 - j * 2, 14, 1, e); F(x + 4 + j * 3 % 7, cy - 6 - j * 2, 1, 1, '#fffaf0'); } else for (let j = 0; j < 3; j++) { F(x + 2, cy - 6 - j * 2, 13, 2, a); F(x + 2, cy - 6 - j * 2, 13, 1, e); } });
    // the tandoor is built into the counter where Nasreen stands
    if (S.up.tandoor) { const x = cx + 24, w = 24; F(x, cy - 2, w, 33, '#c98a5c'); F(x, cy - 2, 3, 33, '#e3ad80'); F(x + w - 3, cy - 2, 3, 33, '#a5673d'); F(x, cy + 29, w, 2, '#8a5230'); for (const [a, d, n] of [[5, 3, 4], [15, 2, 3], [4, 13, 2], [18, 11, 3], [19, 22, 2], [4, 24, 3]]) F(x + a, cy + d, n, 1, '#b57648'); F(x, cy + 6, w, 2, '#fff3df'); for (let i = 0; i < 6; i++) F(x + 1 + i * 4, cy + 5 + i % 2 * 3, 2, 1, C.red);
      F(x + 1, cy - 7, w - 2, 5, '#dca074'); F(x + 1, cy - 7, w - 2, 1, '#f2c79e'); F(x + 1, cy - 3, w - 2, 1, '#a5673d'); F(x + 4, cy - 6, w - 8, 2, S.oven ? '#ff9a3a' : '#5a3424'); if (S.oven) F(x + 7, cy - 5, w - 14, 1, '#ffd98a'); F(x + 6, cy + 14, 12, 13, '#3a1c18'); F(x + 8, cy + 12, 8, 2, '#3a1c18'); if (!S.oven) { F(x + 7, cy + 24, 10, 3, '#6a4a3a'); F(x + 8, cy + 23, 4, 1, '#8a6a52'); } }
    const g0 = cx - (S.up.tandoor ? 8 : 4); for (let i = 0; i < 2; i++) { F(g0 + i * 8, cy - 11, 6, 9, '#e8f3f2'); F(g0 + i * 8, cy - 8, 6, 5, C.tea); F(g0 + i * 8, cy - 8, 1, 5, '#dba06a'); F(g0 + i * 8, cy - 9, 6, 1, '#e0b080'); }
    for (const k of ['keepL', 'keepR']) if (A[k]) put(c, A[k], [L.spot[k][0], L.spot[k][1], L.spot[k][2], 18], 1);
    for (const k of ['hangL', 'hangR']) if (A[k]) { const [x, y, w] = L.spot[k], d = THING[A[k]]; nearThing(c, A[k], x + (w - d.w >> 1), y); }
    if (S.pot != null) Pot.near(c, L.pot[0], L.pot[1], S.pot);
    if (L.slate) { const [x, y, w, h] = L.slate, [first, ...more] = S.slate, ink = first[2] ? '#7a7f86' : '#f4f2ea', p = String(first[1]), wide = s => nameWidth(s) - 1;
      if (L.big) { F(x - 1, y + h + 4, w + 2, 3, 'rgba(42,20,48,.3)'); for (const i of [2, w - 5]) F(x + i, y + h, 3, 6, C.dwood); }
      F(x, y, w, h, C.lwood); F(x, y, w, 1, '#f0bc7c'); F(x, y + h - 1, w, 1, C.dwood); F(x + 2, y + 2, w - 4, h - 4, '#141519'); F(x + 3, y + h, 3, 2, C.dwood); F(x + w - 6, y + h, 3, 2, C.dwood);
      name(c, 'CHAI', x + (w - wide('CHAI') >> 1), y + 3, ink, 1); name(c, p, x + (w - wide(p) >> 1), y + 10, first[2] ? '#7a7f86' : C.gold, 1);
      more.slice(0, L.big ? 4 : 2).forEach(([, , out], i) => F(x + (L.big ? 6 : 4 + i * 10), L.big ? y + 21 + i * 4 : y + h - 4, L.big ? w - 12 - i % 2 * 5 : 6, 1, out ? '#55595f' : '#b9bcc2')); }
    // the electricity meter on the far pillar, with its wire going up to the roof
    if (S.up.lights) { const x = r - 13, y = wy + 24, on = S.event !== 'bijli'; F(x + 6, wy, 2, 25, '#2a2030'); F(x, y, 14, 18, '#2a3540'); F(x + 1, y + 1, 12, 16, '#b7c3ca'); F(x + 1, y + 1, 12, 1, '#e6eef2'); F(x + 3, y + 3, 8, 7, '#f7fbff'); F(x + 4, y + 4, 6, 2, '#2a2030'); F(x + 5, y + 7, 4, 1, C.red); F(x + 3, y + 12, 2, 2, on ? '#4be07a' : '#7a3a3a'); F(x + 7, y + 12, 4, 1, '#5a6a78'); F(x + 7, y + 14, 4, 1, '#5a6a78'); }
    // and before there is one: the wire from the shop next door comes in under the roof to a switch on a bit of board
    else if ((S.lv ?? 6) >= 3) { const x = r - 12, y = wy + 26, on = S.event !== 'bijli'; for (let i = 0; i <= W - x - 6; i++) F(x + 6 + i, wy - 1 - Math.round(i * .35) + Math.round(Math.sin(i / Math.max(1, W - x - 6) * Math.PI) * 5), 1, 2, '#2a2030'); F(x + 6, wy - 1, 2, 27, '#2a2030'); F(x + 4, wy + 9, 6, 5, C.red); F(x + 4, wy + 9, 6, 1, '#ef5468'); F(x + 4, wy + 11, 6, 1, C.dred); F(x, y, 13, 15, C.lwood); F(x, y, 13, 1, '#f0bc7c'); F(x, y + 14, 13, 1, C.dwood); F(x + 3, y + 3, 7, 7, '#20202a'); F(x + 4, y + 2, 5, 9, '#20202a'); F(x + 5, y + (on ? 3 : 6), 3, 4, '#f7fbff'); F(x + 1, y + 12, 1, 1, '#5a6a78'); F(x + 11, y + 12, 1, 1, '#5a6a78'); }
    // the khata hangs by its string from a nail in the far pillar
    if (L.book) { const [x, y] = L.book; F(x + 5, y - 2, 2, 2, C.steel); F(x + 4, y, 1, 2, '#fff8ec'); F(x + 7, y, 1, 2, '#fff8ec'); F(x, y + 1, 12, 13, C.dred); F(x + 1, y + 2, 11, 11, C.red); F(x + 1, y + 2, 11, 1, '#ef5468'); F(x + 1, y + 2, 2, 11, C.dred); F(x + 11, y + 3, 1, 10, '#fff3df'); F(x + 5, y + 5, 5, 4, C.gold); F(x + 6, y + 6, 3, 1, C.dred); F(x + 7, y + 13, 1, 3, '#fff8ec'); }
    // the jantri hangs on the near pillar, with the number of the day. Juma is printed in red.
    if (L.cal) { const [x, y] = L.cal, [n, red] = S.date || [1, 0], t = String(n); F(x + 6, y - 1, 1, 2, C.steel); F(x, y + 1, 13, 17, '#c9b894'); F(x, y + 1, 12, 16, '#fffaf0'); F(x, y + 1, 12, 5, '#0f7a48'); F(x, y + 1, 12, 1, '#3fa872'); F(x + 8, y + 2, 2, 2, '#fffaf0'); F(x + 9, y + 2, 1, 1, '#0f7a48'); mini(c, t, x + 6 - (mini.width(t) >> 1), y + 8, red ? C.red : '#2a1430'); for (let i = 0; i < 4; i++) F(x + 2 + i * 2 + (i > 1), y + 15, 1, 1, '#b7a383'); }
    // opening day: marigolds along the roof and down the pillars, and the mithai on its table
    if (S.fest) { const K = ['#ff9a1f', '#ffc93a', '#ff7a1c'], bud = (x, y, i) => { F(x, y, 5, 5, K[i % 3]); F(x + 1, y + 1, 1, 1, '#ffe9a0'); F(x + 3, y + 3, 1, 1, '#b8480c'); }; for (let i = 0; i * 4 < r - l - 6; i++) bud(l + 1 + i * 4, wy + 3 + Math.round(Math.sin((i * 4 % 40) / 40 * Math.PI) * 11), i); for (const X of [l + 1, r - 7]) for (let j = 0; j < 14; j++) bud(X + j % 2, wy + 8 + j * 4, j); }
    // Dada's copy hangs at the foot of the same pillar, under the radio
    if (L.copy) { const [x, y] = L.copy; Dada.hang((a, b, w, h, k) => F(x + a, y + b, w, h, k)); }
    // the radio hangs by its strap from a nail in the pillar, where everyone can reach it
    if (S.up.radio) { const [x, y] = L.radio; F(x + 7, y - 8, 2, 2, C.steel); for (let i = 0; i < 6; i++) { F(x + 7 - i, y - 6 + i, 1, 1, '#5d3318'); F(x + 8 + i, y - 6 + i, 1, 1, '#5d3318'); } F(x, y, 16, 13, '#3a1420'); F(x + 1, y + 1, 14, 11, C.red); F(x + 1, y + 1, 14, 1, '#ef5468'); F(x + 1, y + 11, 14, 1, C.dred); F(x + 2, y + 3, 7, 7, C.gold); F(x + 3, y + 4, 5, 5, C.dgold); F(x + 4, y + 5, 3, 3, C.gold); F(x + 10, y + 3, 4, 3, '#fff3df'); F(x + 11, y + 3, 1, 3, C.red); F(x + 10, y + 8, 2, 2, C.gold); F(x + 13, y + 8, 1, 2, C.gold); }
    // ground
    const Y0 = S.weather === 'rain' ? '#9a6840' : '#cf9355', Y1 = S.weather === 'rain' ? '#b07b4e' : '#e6b476'; for (let y = b + 1; y < H; y++) F(0, y, W, 1, T(mix(Y0, Y1, Math.min(1, (y - b) / 46)))); F(l, b + 1, r - l, 3, 'rgba(42,20,48,.35)'); for (let i = 0; i < 60; i++) F((i * 61 + i * i) % W, b + 5 + (i * 37) % Math.max(4, H - b - 6), 2 + i % 3, 1, T(i % 2 ? mix(Y0, '#6b4020', .3) : mix(Y1, '#fff2d0', .4)));
    if (S.up.churn) { const x = l + 1, y = b + 7; F(x - 1, y - 1, 20, 3, 'rgba(42,20,48,.3)'); F(x + 2, y - 18, 14, 18, '#c5673a'); F(x, y - 14, 18, 11, '#d97b48'); F(x, y - 14, 4, 11, '#a9522c'); F(x + 3, y - 21, 12, 3, '#a9522c'); F(x + 4, y - 21, 10, 1, '#ffffff'); F(x + 8, y - 34, 2, 14, C.lwood); F(x + 3, y - 9, 12, 1, '#fff3df'); }
    for (const k of ['potL', 'potR']) if (A[k]) { const [x, y, w, h] = L.spot[k]; F(x + 2, y + h - 1, w - 4, 3, 'rgba(42,20,48,.3)'); put(c, A[k], L.spot[k], 1); }
    // charpai, or the plain bench it starts with
    for (let i = L.cots.length - 1; i >= 0; i--) {
    const [qx, qy, qw, qh] = L.cots[i]; F(qx - 2, qy + (L.stood ? qh - 1 : 25), qw + 4, 3, 'rgba(42,20,48,.3)');
    if (L.stood && S.up.charpai) {
      const K = FAR.seat[A.seat || 'sada']; F(qx + 2, qy + 3, qw - 4, qh - 5, '#fff3df'); for (let j = 0; j < qh - 11; j++) for (let i = 0; i < qw - 10; i++) if ((i + j) % 5 === 0 || (i - j + 100) % 10 === 0) F(qx + 5 + i, qy + 6 + j, 1, 1, [C.pink, C.teal, C.gold][(j / 9 | 0) % 3]);
      if (K) for (let j = 0; j < qh - 14; j += 9) F(qx + 5, qy + 8 + j, qw - 10, 3, K[(j / 9 | 0) % 3]);
      for (const x of [qx + 2, qx + qw - 5]) { F(x, qy + 3, 3, qh - 5, C.lwood); F(x, qy + 3, 1, qh - 5, '#e0a868'); } F(qx + 5, qy + 3, qw - 10, 3, C.dwood); F(qx + 5, qy + qh - 8, qw - 10, 3, C.dwood);
      for (const [a, d] of [[0, 0], [qw - 7, 0], [0, qh - 9], [qw - 7, qh - 9]]) { F(qx + a, qy + d, 7, 9, C.red); F(qx + a, qy + d, 2, 9, '#ef5468'); F(qx + a, qy + d + 3, 7, 2, C.gold); }
    }
    else if (L.stood) { const x = qx + 3, O = '#2a1430'; F(x - 2, qy + 2, 14, qh - 2, O); for (const d of [8, qh - 18]) { F(x + 11, qy + d - 2, 17, 11, O); F(x + 11, qy + d, 15, 7, C.lwood); F(x + 11, qy + d, 15, 2, '#f0c080'); } F(x, qy + 4, 10, qh - 5, '#d99a54'); F(x, qy + 4, 3, qh - 5, '#f0c080'); F(x + 8, qy + 4, 2, qh - 5, C.dwood); }
    else if (S.up.charpai) { for (const x of [qx - 3, qx + qw - 4]) { F(x, qy - 4, 7, 32, C.red); F(x, qy - 4, 2, 32, '#ef5468'); F(x + 6, qy - 4, 1, 32, C.dred); for (const y of [0, 8, 20]) F(x, qy + y, 7, 2, C.gold); F(x + 1, qy - 6, 5, 2, C.gold); } F(qx + 4, qy + 11, qw - 8, 5, C.lwood); F(qx + 4, qy + 15, qw - 8, 1, C.dwood); SEAT[A.seat || 'sada'](at(c, qx + 4, qy), qw - 8); }
    else { F(qx + 3, qy + 6, qw - 6, 4, C.lwood); F(qx + 3, qy + 6, qw - 6, 1, '#e0a868'); F(qx + 3, qy + 10, qw - 6, 2, C.dwood); for (const x of [qx + 8, qx + qw - 13]) F(x, qy + 12, 5, 14, C.dwood); }
    }
    // a thali of laddoos in the middle of the charpai, for whoever sits down
    if (S.fest === 'mithai') { const [qx, qy, qw] = L.cots[0], x = L.stood ? cx - 12 : qx + (qw >> 1) - 12, y = L.stood ? cy - 2 : qy + 9; F(x, y, 24, 2, C.steel); F(x + 1, y, 22, 1, '#ffffff'); F(x + 3, y + 2, 18, 1, C.dtin); for (const [n, d] of [[5, 0], [4, 1], [3, 2], [2, 3]]) for (let i = 0; i < n; i++) { const X = x + 2 + d * 2 + i * 4, Y = y - 4 - d * 3; F(X, Y, 4, 4, i % 2 ? '#ffb52e' : '#f79a1c'); F(X + 1, Y, 1, 1, '#ffe9a0'); F(X, Y + 3, 4, 1, '#d9780c'); } }
  }
  // the name on the board, in letters twice the size of the street view's when there is room
  let glyphs = null; const nameWidth = s => [...s].reduce((a, ch) => a + (glyphs(ch) ? glyphs(ch)[0].length + 1 : 4), -1);
  function name(c, s, x, y, col, z) { for (const ch of s) { const f = glyphs(ch); if (f) f.forEach((r, j) => [...r].forEach((b, i) => b === '1' && R(c, x + i * z, y + j * z, z, z, col))); x += (f ? f[0].length + 1 : 4) * z; } }

  // what the season hangs along the tin roof: paper flags for Azadi, Eid and Basant, moons and stars for Ramzan
  const HANG = { azadi: ['#1f8a4c', '#fffaf0'], eid: ['#ff4f8b', '#ffd21a', '#2fa39a', '#fffaf0', '#8e5bd0'], basant: ['#ffd21a', '#fff3a8', '#ff9a2a'] };
  const hangs = S => S.azadi ? 'azadi' : S.holy && ['chand', 'eid'].includes(S.holy.id) || S.azha ? 'eid' : S.holy ? 'moon' : S.tyohar ? 'basant' : '';
  function strings(g, S) {
    const k = hangs(S); if (!k) return; const { cx, l, r, wy } = L, y0 = wy - 10, gap = S.up.hall ? 36 : 0, wet = S.weather === 'rain', col = HANG[k];
    for (const [a, z] of gap ? [[l - 1, cx - gap], [cx + gap, r + 1]] : [[l - 1, cx], [cx, r + 1]]) {
      const n = Math.max(3, Math.round((z - a) / (k === 'moon' ? 13 : 8))), at = f => y0 + Math.round(Math.sin(f * Math.PI) * 3); for (let x = a; x < z; x++) R(g, x, at((x - a) / (z - a)), 1, 1, '#4a3a44');
      for (let i = 0; i < n; i++) {
        const f = (i + .5) / n, x = Math.round(a + (z - a) * f), y = at(f) + 1, d = S.moving && !wet ? Math.round(Math.sin(S.now * 3 + i * 1.3) * .7) : 0;
        if (k === 'moon') { if (i % 2) { R(g, x, y, 1, 5, C.gold); R(g, x - 2, y + 2, 5, 1, C.gold); R(g, x - 1, y + 1, 3, 3, '#ffe89a'); } else { R(g, x - 2, y + 1, 2, 5, C.gold); R(g, x - 1, y, 3, 2, C.gold); R(g, x - 1, y + 5, 3, 2, C.gold); R(g, x + 2, y + 1, 1, 1, C.gold); R(g, x + 2, y + 5, 1, 1, C.gold); } continue; }
        const c = col[i % col.length]; R(g, x - 3, y, 6, 2, c); R(g, x - 3, y, 6, 1, mix(c, '#2a1430', .15)); R(g, x - 2 + d, y + 2, 4, 2, c); R(g, x - 1 + d, y + 4, 2, 2, c);
      }
    }
  }

  // Everyone the street has here, where they are close up: on the charpai they sit on outside, or on their feet on the way to it,
  // at the counter or going. The charpais stand 37 apart in the street, so a step out there is a longer one here.
  function crowd(S) {
    const G = S.street, out = [], across = x => L.mid + (x - G.x0 - 9.5) * L.step / 37, end = s => L.cots[s.i][0] + (s.k ? L.cots[s.i][2] - 11 : 11);
    for (const a of S.people || []) {
      const seat = a.seat && !L.stood && a.seat.i < L.cots.length ? a.seat : null;
      if (seat && a.sit) { a.off = end(seat) - across(seat.x); out.push({ a, seat, x: end(seat), feet: L.H - 8 }); continue; }
      // near: how far they have come forward from where people walk to where the charpais are
      const near = Math.max(0, Math.min(1, (a.y - G.line - 1) / (G.front - G.line - 2))), x = across(a.x) + (seat ? (end(seat) - across(seat.x)) * near : a.off || 0);
      if (x > -20 && x < L.W + 20) out.push({ a, x, feet: L.H - 40 + Math.round(32 * near) });
    }
    return out.sort((p, q) => p.feet - q.feet);
  }

  // two notes drifting up from the radio while it plays
  function notes(g, x, y, now, moving) {
    for (const i of [0, 1]) { const k = moving ? (now * .22 + i * .5) % 1 : i ? .55 : 2; if (k > 1) continue; const X = Math.round(x + i * 4 + Math.sin(k * 6 + i * 2) * 3), Y = Math.round(y - k * 20); g.globalAlpha = Math.min(1, (1 - k) * 2, k * 8 + (moving ? 0 : 1)); for (const [q, w, col] of [[1, 0, '#2a1430'], [0, 0, i ? C.gold : '#ffffff']]) { R(g, X + 2 + q, Y - 4 + q, 1, 5, col); R(g, X + 3 + q, Y - 4 + q, 2, 1, col); R(g, X + q, Y + q, 3, 2, col); } g.globalAlpha = 1; }
  }
  const TWINKLE = [C.gold, C.pink, '#8ff0c8', '#ffe89a', '#8fd0ff'];
  let bk, fr, keyB = '', shutT = 0;
  function paint(g, S) {
    const { W, H, now, dark, moving } = S; const plan = [W, H, !!S.up.fridge, !!S.up.tandoor, !!S.up.tv, S.up.charpai | 0, S.up.slate | 0, !!(S.slate || []).length, !!S.up.samovar, S.weather === 'rain' && !S.up.tarp, !!S.matka].join();
    if (!L || L.plan !== plan) { layout(W, H, S); L.plan = plan; } L.book = S.khata ? [L.r - 13, L.wy + 45, 12, 14] : null; L.cal = (S.lv ?? 6) >= 2 ? [L.l, L.wy + 9, 13, 18] : null; L.copy = S.dada ? [L.l, L.wy + 47, 11, 11] : null; L.wire = S.up.lights || (S.lv ?? 6) < 3 ? null : [L.r - 12, L.wy + 26, 13, 15]; L.on = !!S.up.radio; L.has = S.pot != null; L.snacks = S.snack != null ? [L.l + 32, L.cy + 1, 37, 31] : null;
    const { cx, l, r, sy, wy, cy, b, sw } = L, A = S.deco, key = JSON.stringify([W, H, A, S.name, S.up, S.menu, S.weather, S.sky, S.event === 'cricket', Math.round(dark * 20), S.pot, S.fest, S.event === 'bijli', S.rest, S.oven, S.khata, S.date, S.dada, S.lv]);
    if (key !== keyB) { keyB = key; bk = bk || sheet(1, 1); fr = fr || sheet(1, 1); for (const c of [bk, fr]) { c.width = W; c.height = H; } back(bk.getContext('2d'), S, S.sky); front(fr.getContext('2d'), S); }
    g.drawImage(bk, 0, 0); if (L.tv && S.tube) S.tube(g, L.tv[0] + 3, L.tv[1] + 2, 30, 20); if (A.wall === 'sheesh' && moving) for (let i = 0; i < 6; i++) { const k = Math.floor(now * 2 + i * 1.7), x = l + 13 + (k * 37 + i * 50) % (r - l - 26), y = wy + 9 + (k * 23 + i * 31) % 48; R(g, x - 1, y, 3, 1, '#ffffff'); R(g, x, y - 1, 1, 3, '#ffffff'); }
    // the people who work here
    const day = S.phase === 'day', bob = (q, on) => moving && day && on && Math.sin(now * q) > .3 ? 1 : 0, shut = q => moving && (now + q) % 4.3 < .14; L.crew = []; let tale = null;
    const crew = [['me', cx + (L.tv ? -4 : 4), { hold: day && S.cooking.chai ? 'chai' : 'ladle' }, 2], ...(S.staff.bashir ? [['bashir', cx - (L.tv ? 44 : 40), { hold: 'ladle', dir: -1 }, 2.6]] : []), ...(S.staff.nasreen ? [['nasreen', cx + (L.tv ? 42 : 46), {}, 3.1]] : [])];
    for (const [k, x, o, q] of crew) { const y = cy + bob(q, S.cooking[k === 'nasreen' ? 'food' : 'chai']); bust(g, x, y, S.CREW[k], { ...o, shut: shut(q) }); L.crew.push([k, x - 14, y - 52, 28, 50]); if (S.tale === k) tale = [x, y - 66 - (moving && Math.sin(now * 3) > .4 ? 1 : 0)]; }
    g.drawImage(fr, 0, 0); strings(g, S); if (L.snacks) strips(g, L.snacks[0], L.snacks[1], S.snack); if (S.matka) { const x = L.l, y = L.H - 10; R(g, x + 1, y - 1, 23, 3, 'rgba(42,20,48,.3)'); matka(g, x, y, 1.6); if (moving) R(g, x + 3, y - 12 + ((now * 14) % 11 | 0), 1, 2, '#bfe8ff'); } if (tale) S.note(g, ...tale);
    // bulbs, flame, steam
    const kind = A.lights || ((S.lv ?? 6) >= 3 ? 'bulbs' : ''), n = moving ? Math.floor(now * 2) : 0, glow = [], power = S.event !== 'bijli' && S.rest !== 'lights';
    if (kind === 'bulbs') for (let i = 0; i * 14 < r - l - 6; i++) { const x = l + 5 + i * 14, y = wy + 2 + i % 2; R(g, x, wy, 2, y - wy, C.ink); R(g, x - 1, y, 4, 4, power ? S.azadi ? HANG.azadi[(i + n) % 2] : TWINKLE[(i + n) % 4] : '#8a8478'); R(g, x, y, 1, 2, power ? '#ffffff' : '#b8b2a6'); if (power) glow.push([x + 1, y + 2, 6]); }
    if (kind === 'jhalar') for (let i = 0; i * 7 < r - l - 14; i++) { const x = l + 9 + i * 7, m = [9, 14, 6, 11][i % 4]; R(g, x, wy, 1, m, 'rgba(255,240,190,.35)'); for (let j = 2; j < m; j += 4) R(g, x, wy + j, 1, 2, !power ? '#a89c88' : (i + j + n) % 3 ? '#fff0b0' : C.gold); if (power) glow.push([x, wy + m - 2, 3]); }
    if (kind === 'laltain') for (const q of [l + 12, l + 38, r - 39, r - 13]) glow.push([q, wy + 7, 15]);
    if (kind === 'neon' && sy > 22) { const on = power && (!moving || now % 7 > .25), x = cx + (sw >> 1) - 24, y = sy - 21; for (const [a, d, m, e, k] of [[0, 4, 1, 12, 1], [12, 4, 1, 12, 1], [1, 16, 11, 1, 1], [0, 4, 13, 1, 1], [13, 7, 3, 1, 1], [15, 8, 1, 4, 1], [13, 12, 3, 1, 1], [3, 0, 1, 3, 0], [6, -1, 1, 3, 0], [9, 0, 1, 3, 0]]) R(g, x + a, y + d, m, e, on ? k ? '#5ff0ff' : '#ff5fc0' : '#5a5a7a'); if (on) glow.push([x + 7, y + 9, 12]); }
    const fl = moving && Math.sin(now * 13) > 0 ? 1 : 0; for (const x of [l + 16, l + 21, l + 26]) { R(g, x, cy - 8 - fl, 3, 2 + fl, '#ff8a1c'); R(g, x + 1, cy - 8, 1, 2, '#fff3b0'); }
    // the fire in the tandoor
    if (S.up.tandoor && S.oven) { const x = cx + 31; glow.push([x + 5, cy + 20, 14], [x + 5, cy - 6, 9]); R(g, x, cy + 22, 10, 5, '#ff7a1c'); for (const [a, q] of [[0, 9], [3, 12], [7, 10]]) { const h = 3 + (moving ? Math.round(Math.abs(Math.sin(now * q + a)) * 5) : 3); R(g, x + a, cy + 22 - h, 3, h, '#ff9a2a'); R(g, x + a + 1, cy + 24 - (h >> 1), 1, h >> 1, '#ffd75a'); } R(g, x + 2, cy + 24, 6, 3, '#fff0a8');
      if (moving) for (let i = 0; i < 3; i++) { const k = (now * .3 + i / 3) % 1; g.globalAlpha = (1 - k) * .3; R(g, x + 3 + Math.sin(k * 6 + i * 2) * 4, cy - 10 - k * 34, 3 + k * 4, 3, '#fff3e0'); g.globalAlpha = 1; } }
    if (moving) for (let i = 0; i < 6; i++) { const k = (now * .35 + i / 6) % 1; g.globalAlpha = (1 - k) * .5; R(g, l + 22 + Math.sin(k * 7 + i) * 4, cy - 30 - k * 30, 3 + k * 4, 3, '#ffffff'); g.globalAlpha = 1; }
    if (S.up.radio && S.tuned) notes(g, L.radio[0] + 9, L.radio[1] - 9, now, moving);
    // customers, walking or sitting
    L.seated = []; if (!['front', 'seat'].includes(S.spot)) crowd(S).forEach(({ a, seat, x, feet }, i) => {
      const wet = S.weather === 'rain' && !a.look.small, note = y => { if (a.news) S.note(g, x, y - 66 - (moving && Math.sin(now * 3) > .4 ? 1 : 0)); };
      x = Math.round(x);
      if (seat) {
        const y = L.cots[seat.i][1] + 5, sit = S.up.charpai ? 2 : 1; R(g, x - 15, y + 21, 31, 3, 'rgba(42,20,48,.28)'); R(g, x - 17, y + 5, 35, 3, 'rgba(42,20,48,.25)'); bust(g, x, y, a.look, { sit, hold: a.hold || '', up: a.raise, dir: seat.k ? -1 : 1, shut: shut(i + 1) }); L.seated.push([a, x - 14, y - 52, 28, 52]); if (wet) S.brolly(g, x + (seat.k ? 16 : -16), y + 28, a, seat.k ? 5 : -5); note(y); return;
      }
      const step = a.walk && moving ? Math.floor(a.walk * 7) % 4 : 0, y = feet - 32 - step % 2, small = a.look.small ? .74 : 1; R(g, x - 12, feet - 1, 25, 3, 'rgba(42,20,48,.28)');
      g.save(); g.translate(x, feet); g.scale(small, small); bust(g, 0, y - feet, a.look, { stand: step, hold: a.hold || '', dir: a.dir < 0 ? -1 : 1, shut: shut(i + 1) }); g.restore();
      L.seated.push([a, x - 14, y - 52, 28, 84]); if (wet && !S.up.tarp) S.brolly(g, x, feet - 34, a, 0, true); note(y);
    });
    // Guddu walks in with a tray or a cloth, in front of everything
    if (S.guddu && !['front', 'seat'].includes(S.spot)) {
      const o = S.guddu, x = Math.round(l - 22 + (cx + (o.to ? 62 : 0) - l + 22) * o.k), y = H - 20 - (o.walk && Math.sin(o.walk * 11) > 0 ? 1 : 0), k = S.CREW.guddu, step = o.walk ? Math.round(Math.sin(o.walk * 11) * 3) : 0, wipe = o.hold === 'cloth' && o.st === 'stop' ? Math.round(Math.sin(now * 7) * 2) : 0;
      R(g, x - 9 + step, y + 6, 8, H - y, k.shal); R(g, x + 1 - step, y + 6, 8, H - y, k.shal); R(g, x - 13, y, 26, 9, k.top); R(g, x - 13, y, 5, 9, mix(k.top, '#2a1450', .3)); R(g, x - 13, y + 8, 26, 1, mix(k.top, '#2a1450', .3));
      bust(g, x + wipe, y, k, { hold: o.hold, dir: o.st === 'off' ? -1 : 1, shut: shut(1.7) }); L.crew.push(['guddu', x - 14, y - 52, 28, 60]);
    }
    // evening
    if (dark > .02) { g.fillStyle = `rgba(15,16,62,${dark * .75})`; g.fillRect(0, 0, W, sy - 2); g.fillRect(0, b + 2, W, H - b); if (l > 6) { g.fillRect(0, sy - 2, l - 2, b + 4 - sy); g.fillRect(r + 2, sy - 2, W - r - 2, b + 4 - sy); } g.fillStyle = `rgba(20,12,50,${dark * .3})`; g.fillRect(l > 6 ? l - 2 : 0, sy - 2, l > 6 ? r - l + 4 : W, b + 4 - sy); if (l > 26 && dark > .4 && S.event !== 'bijli') for (const [x, h, q] of [[-4, 62, 5], [W - 24, 54, 2]]) for (const i of [q, q - 2, 7 - q]) R(g, x + 5 + i % 2 * 12, b - h - 26 + (i >> 1) * 18, 6, 9, '#ffd98a'); g.globalCompositeOperation = 'lighter'; for (const [x, y, q] of glow) for (let i = 3; i; i--) oval(g, x, y, Math.round(q * i / 2), Math.round(q * i / 2), `rgba(255,170,70,${dark * .1})`); for (let i = 5; i; i--) oval(g, cx, cy + 22, 22 * i, 9 * i, `rgba(255,150,50,${dark * .05})`); if (S.up.lights && S.event !== 'bijli') for (let i = 10; i; i--) oval(g, cx, H - 8, 16 * i, 5 * i, `rgba(255,190,90,${dark * .035})`); g.globalCompositeOperation = 'source-over'; }
    // rain: none inside the dhaba, and with a tarp none under that either. Beside the stall it falls all the way down
    if (S.weather === 'rain') { const { drops, splashes, runoff, hash } = S.rainfall, m = moving ? now : 0, b = cy + 30,
        dry = S.up.tarp ? (x, y) => x > l - 3 && x < r + 2 && y > wy : (x, y) => x > l && x < r - 1 && y > wy + 2 && y < b + 2;
      drops(g, W, H, m, dry, 1);
      if (m) { splashes(g, Math.round(W * (H - b) / 500), m, (p, q) => [p * W, b + 5 + q * (H - b - 6)], dry); if (!S.up.hall) splashes(g, 8, m + 7.3, p => { const x = l - 3 + p * (r - l + 6); return [x, Math.abs(x - cx) < sw / 2 ? sy - 1 : wy - 12]; }, () => false); }
      if (!S.up.tarp) runoff(g, m, [l - 3, r + 2], wy + 3, b + 3);
      else if (m) for (let x = l + 2, i = 0; x < r; x += 18, i++) { const k = (now * (.8 + hash(i, 11) * .3) + hash(i, 12)) % 1; R(g, x, wy + 4 + k * k * (H - wy - 4), 1, 3, '#cfe8f6aa'); } }
    // where things can go. An empty place shows a plus, and the chosen one gets corners
    if (S.spots) for (const k of S.spots) { const [x, y, w, h] = L.spot[k], on = k === S.spot, e = Math.round(moving ? Math.sin(now * 4) : 0); if (!A[k] && S.empty.includes(k)) { const X = x + (w >> 1) - 4, Y = k.startsWith('hang') ? y + 1 : y + (h >> 1) - 4; R(g, X, Y, 9, 9, '#2a1430'); R(g, X + 1, Y + 1, 7, 7, on ? C.white : C.gold); R(g, X + 2, Y + 4, 5, 1, '#2a1430'); R(g, X + 4, Y + 2, 1, 5, '#2a1430'); }
      if (on) for (const [a, d] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const X = a ? x + w + e : x - 1 - e, Y = d ? y + h + e : y - 1 - e; R(g, a ? X - 5 : X, Y, 6, 1, '#ffffff'); R(g, X, d ? Y - 5 : Y, 1, 6, '#ffffff'); R(g, a ? X - 5 : X, d ? Y + 1 : Y - 1, 6, 1, '#2a1430'); } }
  }
  // which place is under a tap, small things first. Also people: crew by name, customers as themselves
  function find(x, y, spots) {
    if (!L) return null; const inside = ([a, b, w, h], m = 0) => x >= a - m && x < a + w + m && y >= b - m && y < b + h + m;
    for (const [k, ...q] of L.crew || []) if (k === 'guddu' && inside(q)) return { crew: k, x: q[0] + 14, y: q[1] };
    if (L.copy && inside(L.copy, 3)) return { copy: true }; if (L.cal && inside(L.cal, 3)) return { jantri: true }; if (L.book && inside(L.book, 3)) return { book: true }; if (L.wire && inside(L.wire, 3)) return { wire: true };
    if (L.snacks && inside(L.snacks, 2)) return { snacks: true };
    if (L.slate && inside(L.slate, 3)) return { slate: true }; if (L.on && inside(L.radio, 5)) return { radio: true }; if (L.tv && x < L.tv[0] + 32 && inside(L.tv, 1)) return { tv: true }; if (L.has && inside(L.pot, 4)) return { pot: true };
    for (const k of ['keepL', 'keepR', 'hangL', 'hangR', 'potL', 'potR', 'picL', 'picR', 'roof', 'lights', 'sign']) if (spots.includes(k) && inside(L.spot[k], k.startsWith('keep') ? 0 : 2)) return { spot: k };
    for (const [a, ...q] of L.seated || []) if (inside(q)) return { who: a, x: q[0] + 14, y: q[1] };
    for (const [k, ...q] of L.crew || []) if (inside(q) && y < L.cy) return { crew: k, x: q[0] + 14, y: q[1] };
    for (const k of ['seat', 'front', 'wall']) if (spots.includes(k) && inside(L.spot[k], 3)) return { spot: k }; return null;
  }
  // ---- pictures for the shop
  function icons(icon) {
    const I = {}, swatch = (f, w = 40, h = 24) => icon(w, h, c => { f(c, 0, 0, w, h); }); for (const k in WALL) I['d-' + k] = swatch(WALL[k], 40, 32); for (const k in FRONT) I['d-' + k] = swatch(FRONT[k], 48, 24);
    for (const k in SEAT) I['d-' + k] = icon(48, 22, c => { const F = at(c, 0, 0); for (const x of [0, 43]) { F(x, 4, 5, 18, C.red); F(x, 4, 5, 2, C.gold); F(x, 15, 5, 1, C.gold); } F(4, 17, 40, 3, C.lwood); SEAT[k](at(c, 4, 7), 40); });
    for (const k in THING) I['d-' + k] = icon(THING[k].w + 2, THING[k].h + 2, c => nearThing(c, k, 1, 1));
    I['d-bulbs'] = icon(40, 14, c => { R(c, 0, 1, 40, 1, C.ink); for (let i = 0; i < 6; i++) { R(c, 2 + i * 7, 2, 1, 2, C.ink); R(c, 1 + i * 7, 4 + i % 2, 4, 5, TWINKLE[i % 5]); R(c, 2 + i * 7, 4 + i % 2, 1, 2, '#ffffff'); } });
    I['d-laltain'] = icon(16, 24, c => { const F = at(c, 0, 0); F(5, 0, 6, 1, C.dgold); F(4, 1, 1, 4, C.dgold); F(11, 1, 1, 4, C.dgold); F(4, 4, 8, 3, C.red); F(3, 7, 10, 11, '#ffb84a'); F(5, 9, 4, 7, '#fff3b0'); F(2, 7, 1, 11, C.dgold); F(13, 7, 1, 11, C.dgold); F(3, 18, 10, 4, C.red); F(2, 22, 12, 2, C.dred); });
    I['d-jhalar'] = icon(40, 20, c => { R(c, 0, 0, 40, 20, '#1c2350'); for (let i = 0; i < 8; i++) { const m = [13, 18, 9, 15][i % 4]; R(c, 2 + i * 5, 0, 1, m, '#8a7a60'); for (let j = 2; j < m; j += 4) R(c, 1 + i * 5, j, 3, 2, (i + j) % 3 ? '#fff0b0' : C.gold); } });
    I['d-neon'] = icon(26, 24, c => { const F = at(c, 0, 0); F(0, 0, 26, 24, '#1c1236'); F(5, 9, 1, 11, '#5ff0ff'); F(17, 9, 1, 11, '#5ff0ff'); F(5, 9, 13, 1, '#5ff0ff'); F(6, 20, 11, 1, '#5ff0ff'); F(18, 12, 3, 1, '#5ff0ff'); F(21, 12, 1, 5, '#5ff0ff'); F(18, 17, 3, 1, '#5ff0ff'); for (const x of [8, 11, 14]) F(x, 3, 1, 4, '#ff5fc0'); });
    return I;
  }
  return { matka, SNACKS, shares, strips, snackCard, paint, find, name, nameWidth, icons, notes, farThing, FAR, WALL, bust, use: f => { glyphs = f; }, spotBox: k => L.spot[k], radioAt: () => L.radio, tvAt: () => L.tv, potAt: () => L.pot, slateAt: () => L.slate };
};
