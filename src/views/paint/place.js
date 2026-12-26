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
  const block = (F, x, y, w, h, k) => { F(x, y, w, h, k); F(x, y, w, 1, mix(k, '#ffffff', .4)); F(x, y, 1, h, mix(k, '#ffffff', .25)); F(x + w - 1, y, 1, h, mix(k, INK, .3)); F(x, y + h - 1, w, 1, mix(k, INK, .3)); };
  // a sack is as tall as what is in it, with the empty part rolled down
  function sack(c, x, y, f, k, grain, name, ink) {
    const F = at(c, x, y), h = 9 + Math.round(f * 18), d = mix(k, INK, .22), l = mix(k, '#ffffff', .45); F(2, -h, 26, h, k); F(1, -h + 5, 28, h - 6, k); F(1, -h + 5, 2, h - 6, l); F(26, -h + 3, 2, h - 4, d); F(3, -1, 24, 1, d); for (const q of [7, 21]) F(q, -h + 4, 1, Math.max(0, h - 7), mix(k, INK, .1));
    F(1, -h - 2, 28, 4, l); F(1, -h + 1, 28, 1, d); F(4, -h - 3, 22, 2, grain); if (f > .15) F(7, -h - 5, 16, 2, grain); if (f > .5) F(10, -h - 6, 10, 1, mix(grain, '#ffffff', .4)); if (h > 14) mini(c, name, x + 15 - (mini.width(name) >> 1), y - Math.round(h / 2) - 1, ink);
  }
  const heap = (n, rows) => { const out = []; for (const [w, j] of rows.map((w, j) => [w, j])) for (let i = 0; i < w && out.length < n; i++) out.push([i + (rows[0] - w) / 2, j]); return out; };
  function glass(c, x, y, f, k, l) { const F = at(c, x, y), h = Math.round(f * 15); F(5, -20, 20, 20, '#cfe6ea'); for (let j = 0; j < h; j++) for (let i = 0; i < 6; i++) F(6 + i * 3 + j % 2, -2 - j, 2, 1, (i * 5 + j * 3) % 4 ? k : l); F(5, -20, 2, 20, '#ffffff'); F(23, -20, 2, 20, '#9cc4d6'); F(5, -10, 20, 6, '#fff8ec'); F(9, -8, 12, 1, INK); F(9, -6, 8, 1, INK); F(4, -24, 22, 4, C.steel); F(4, -24, 22, 1, '#ffffff'); F(4, -21, 22, 1, '#8d9da7'); }
  const GOOD = {
    ghee(c, x, y, f) { const F = at(c, x, y), n = Math.ceil(f * 2), tin = (a, b) => { F(a, b - 17, 14, 17, '#e8a817'); F(a, b - 17, 2, 17, '#ffd75a'); F(a + 12, b - 17, 2, 17, '#b87d10'); F(a, b - 18, 14, 2, '#f3ead6'); F(a + 1, b - 13, 12, 8, '#1f7a3f'); if (a === 8 || n < 2) mini(c, 'GHI', x + a + 7 - (mini.width('GHI') >> 1), y + b - 12, '#ffffff'); else { F(a + 5, b - 11, 4, 4, '#ffd75a'); F(a + 6, b - 12, 2, 6, '#ffd75a'); } F(a, b - 3, 14, 1, '#b87d10'); F(a + 4, b - 20, 6, 1, '#8d9da7'); F(a + 3, b - 19, 1, 2, '#8d9da7'); F(a + 10, b - 19, 1, 2, '#8d9da7'); }; if (n === 1) return tin(8, 0); if (n > 0) tin(0, 0); if (n > 1) tin(15, 0); if (n > 2) tin(8, -19); if (!n) F(4, -1, 20, 1, '#b87d10'); },
    lemon(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 14), [6, 5, 3]).forEach(([i, j]) => { const a = 2 + i * 4.4 | 0, b = -11 - j * 4; F(a, b, 5, 4, '#f4d13a'); F(a + 1, b - 1, 3, 1, '#f4d13a'); F(a + 1, b, 2, 1, '#fff6a8'); F(a + 1, b + 3, 3, 1, '#d9b01e'); }); F(0, -9, 29, 9, C.lwood); for (const j of [-9, -5]) { F(0, j, 29, 1, '#e0a868'); F(0, j + 3, 29, 1, C.dwood); } for (const i of [0, 13, 26]) F(i, -9, 3, 9, mix(C.lwood, INK, .15)); },
    sabz(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 6), [3, 3]).forEach(([i, j]) => { const a = i * 10, b = -11 * (j + 1); block(F, a, b, 9, 11, '#7fbf6a'); F(a + 1, b + 3, 7, 5, '#fff8ec'); F(a + 3, b + 4, 3, 2, '#2f8048'); F(a + 4, b + 6, 1, 1, '#2f8048'); F(a, b + 1, 9, 1, C.gold); }); },
    aloo(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 13), [6, 5, 3]).forEach(([i, j]) => { const a = 1 + i * 4.6 | 0, b = -13 - j * 4; F(a, b + 1, 6, 3, '#c99a5a'); F(a + 1, b, 4, 5, '#c99a5a'); F(a + 1, b + 1, 2, 1, '#ecc98c'); F(a + 3, b + 3, 1, 1, '#8f6538'); }); const k = '#b08850'; F(0, -11, 30, 11, k); F(-1, -12, 32, 3, mix(k, '#ffffff', .4)); for (let i = 0; i < 30; i += 3) for (let j = -8; j < 0; j += 2) F(i + j / 2 % 2, j, 1, 1, mix(k, INK, .25)); mini(c, 'ALOO', x + 15 - (mini.width('ALOO') >> 1), y - 7, '#fff3df'); },
    qeema(c, x, y, f) { const F = at(c, x, y); F(0, -3, 28, 3, C.steel); F(0, -3, 28, 1, '#ffffff'); F(2, 0, 24, 1, '#8d9da7'); const n = Math.ceil(f * 5); for (let j = 0; j < n; j++) { const w = 24 - j * 4, a = 2 + j * 2; F(a, -5 - j * 2, w, 2, j % 2 ? '#c9504a' : '#b8433c'); for (let i = j % 2; i < w - 1; i += 3) F(a + i, -5 - j * 2, 1, 1, '#ffb0a0'); } if (n) F(12, -7 - n * 2, 1, 3, '#3fa35a'); },
    kulfi(c, x, y, f) { const F = at(c, x, y), n = Math.ceil(f * 7); for (let i = 0; i < n; i++) { const a = 1 + i * 4, b = -24 - (i % 3) * 2; F(a + 1, b + 8, 1, 7, C.lwood); F(a, b, 3, 9, '#f0dcae'); F(a, b, 1, 8, '#fff8e6'); F(a + 1, b + 3, 1, 1, '#6da63f'); } F(2, -14, 26, 12, '#b5673c'); F(0, -11, 30, 7, '#b5673c'); F(4, -2, 22, 2, '#8f4424'); F(3, -13, 3, 8, '#dd8a5a'); F(1, -15, 28, 4, C.red); F(1, -15, 28, 1, '#f0566c'); for (let i = 3; i < 28; i += 5) F(i, -11, 2, 2, C.red); },
    milk(c, x, y, f) { const F = at(c, x, y), can = (a, b, h) => { F(a, b - h + 5, 13, h - 5, C.steel); F(a + 2, b - h + 5, 2, h - 6, '#ffffff'); F(a + 10, b - h + 5, 3, h - 5, '#aebbc3'); F(a, b - h + 9, 13, 1, '#8d9da7'); F(a, b - 4, 13, 1, '#8d9da7'); F(a, b - 1, 13, 1, '#6d7f8a'); F(a + 3, b - h + 2, 7, 3, C.steel); F(a + 8, b - h + 2, 2, 3, '#aebbc3'); F(a + 2, b - h, 9, 2, '#8d9da7'); F(a + 2, b - h, 9, 1, '#e8f0f3'); }; const n = Math.ceil(f * 4); if (n > 2) can(8, -2, 24); if (n > 0) can(1, 0, 20); if (n > 1) can(16, 0, 20); if (n > 3) F(12, -28, 5, 2, '#fffdf4'); },
    dahi(c, x, y, f) { const F = at(c, x, y), bowl = (a, b) => { F(a, b - 6, 14, 2, '#e58a5c'); F(a + 1, b - 4, 12, 2, '#cf6b3c'); F(a + 3, b - 2, 8, 2, '#a84f2c'); F(a + 1, b - 7, 12, 2, '#ffffff'); F(a + 3, b - 8, 6, 1, '#fffaf0'); F(a + 10, b - 4, 2, 2, '#a84f2c'); }; heap(Math.ceil(f * 5), [2, 2, 1]).forEach(([i, j]) => bowl(i * 15, -j * 7)); },
    pudina(c, x, y, f) { const F = at(c, x, y), n = Math.ceil(f * 5); for (let i = 0; i < n; i++) { const a = 2 + i * 5, h = 9 + (i * 7) % 4; for (let j = 0; j < 4; j++) { F(a - 1 + j % 2, -8 - h + j * 3, 7, 3, j % 2 ? '#2f8a48' : '#3fae5c'); F(a + 1, -8 - h + j * 3, 2, 1, '#9be8a8'); } } F(2, -9, 26, 7, '#7fa9c0'); F(1, -10, 28, 2, '#a9cfe2'); F(4, -2, 22, 2, '#5a86a0'); F(4, -8, 2, 5, '#d4ecf6'); },
    patti(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 8), [4, 4]).forEach(([i, j]) => { const a = i * 7.4 | 0, b = -11 * (j + 1); block(F, a, b, 7, 11, j ? '#c4142d' : '#2f8048'); F(a + 1, b + 3, 5, 4, C.gold); F(a + 3, b + 3, 1, 4, j ? '#8c0f26' : '#1f6b35'); }); },
    rusk(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 6), [3, 3]).forEach(([i, j]) => { const a = i * 10, b = -9 * (j + 1); block(F, a, b, 9, 9, '#f0c07a'); F(a, b + 2, 9, 2, C.red); F(a + 2, b + 5, 5, 3, '#b97a40'); F(a + 2, b + 5, 5, 1, '#fff3df'); }); },
    badam(c, x, y, f) { const F = at(c, x, y); for (const [a, k, l] of [[0, '#a8622a', '#d9965a'], [15, '#86a84a', '#c4e38f']]) { const h = Math.round(f * 13); F(a, -18, 14, 18, '#cfe6ea'); F(a, -18, 2, 18, '#ffffff'); for (let j = 0; j < h; j += 3) for (let i = 0; i < 4; i++) { F(a + 1 + i * 3 + j / 3 % 2, -3 - j, 2, 2, k); F(a + 1 + i * 3 + j / 3 % 2, -3 - j, 1, 1, l); } F(a - 1, -21, 16, 4, C.red); F(a - 1, -21, 16, 1, '#ef5468'); } },
    adrak(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 8), [4, 3, 1]).forEach(([i, j]) => { const a = 1 + i * 7, b = -13 - j * 4; F(a, b + 1, 8, 3, '#d9b27a'); F(a + 2, b - 1, 3, 6, '#d9b27a'); F(a + 6, b, 2, 2, '#d9b27a'); F(a + 1, b + 1, 3, 1, '#f3dcae'); F(a + 5, b + 3, 2, 1, '#a87c46'); }); F(0, -10, 30, 10, '#a8703a'); for (let i = 0; i < 30; i += 4) for (let j = 0; j < 3; j++) F(i + j % 2 * 2, -9 + j * 3, 2, 2, '#d9a466'); F(-1, -11, 32, 2, '#c98f52'); },
    // strips of packets hung from a rod, shorter as they go
    packet(c, x, y, f) { const F = at(c, x, y), n = Math.ceil(f * 12); F(-2, -31, 34, 2, '#4a2712'); F(-2, -31, 34, 1, '#c99a52'); for (let k = 0; k < 3; k++) for (let i = 0; i < Math.ceil((n - k) / 3); i++) { const a = k * 11, b = -28 + i * 7; F(a, b, 9, 6, ['#c4142d', '#2f7d4f', '#e8a020'][(k + i) % 3]); F(a, b, 9, 1, '#f1e9da'); F(a + 2, b + 2, 5, 2, '#ffc21a'); } },
    elaichi: (c, x, y, f) => glass(c, x, y, f, '#7fae4a', '#c4e38f'),
    malai(c, x, y, f) { const F = at(c, x, y), n = Math.ceil(f * 5); F(2, -9, 26, 7, '#cf6b3c'); F(1, -11, 28, 3, '#e58a5c'); F(5, -2, 20, 2, '#a84f2c'); F(3, -8, 2, 5, '#f0a47c'); F(23, -8, 3, 5, '#a84f2c'); if (n) { F(3, -12, 24, 2, '#fff8e6'); for (let i = 0; i < n; i++) F(5 + i * 4, -13 - i % 2, 5, 2, '#fffdf4'); F(17, -19, 2, 8, C.steel); F(15, -20, 5, 2, '#ffffff'); } },
    dalcheeni(c, x, y, f) { const F = at(c, x, y); F(5, -20, 20, 20, '#cfe6ea'); const n = Math.ceil(f * 7); for (let i = 0; i < n; i++) { const h = 17 + i % 3 * 3; F(6 + i * 2.6 | 0, -h, 2, h - 1, i % 2 ? '#a0522d' : '#7f3f1e'); F(6 + i * 2.6 | 0, -h, 1, 2, '#d08a58'); } F(5, -20, 2, 20, 'rgba(255,255,255,.75)'); F(5, -8, 20, 5, '#fff8ec'); F(9, -6, 12, 1, INK); F(4, -1, 22, 1, '#9cc4d6'); },
    zafran(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 6), [3, 2, 1]).forEach(([i, j]) => { const a = i * 10, b = -8 * (j + 1); block(F, a, b, 9, 8, '#c4142d'); F(a + 1, b + 2, 7, 4, C.gold); F(a + 3, b + 3, 3, 1, '#e8601c'); F(a + 4, b + 2, 1, 3, '#e8601c'); }); },
    gur(c, x, y, f) { const F = at(c, x, y); F(0, -2, 29, 2, C.lwood); F(0, -2, 29, 1, '#e0a868'); heap(Math.ceil(f * 9), [4, 3, 2]).forEach(([i, j]) => { const a = 1 + i * 7, b = -7 - j * 5; F(a, b, 6, 5, '#b8692a'); F(a + 1, b, 4, 1, '#e8a860'); F(a, b + 4, 6, 1, '#7a3f18'); F(a + 1, b + 2, 1, 1, '#d98a45'); }); },
    sugar: (c, x, y, f) => sack(c, x, y, f, '#dfe8ee', '#ffffff', 'CHEENI', '#2456c7'), atta: (c, x, y, f) => sack(c, x, y, f, '#dcc08a', '#fbf0d4', 'ATTA', '#b01a30'), besan: (c, x, y, f) => sack(c, x, y, f, '#c9942e', '#f8d878', 'BESAN', '#5d3318'),
  };
  const TAG = { ok: ['#fff8ec', INK], good: ['#2f9e44', '#ffffff'], bad: ['#c4142d', '#ffffff'], sour: [C.pink, INK], off: ['#8a7a70', '#e8dcc8'] };
  function tag(c, cx, y, t, kind) { const [a, b] = TAG[kind] || TAG.ok, w = mini.width(t) + 6, x = Math.round(cx - w / 2); R(c, x - 1, y - 1, w + 2, 11, INK); R(c, x, y, w, 9, a); R(c, x, y, w, 1, mix(a, '#ffffff', .4)); mini(c, t, x + 3, y + 2, b); }
  const plank = (c, x, y, w) => { R(c, x, y, w, 4, C.lwood); R(c, x, y, w, 1, '#e0a868'); R(c, x, y + 3, w, 1, C.dwood); R(c, x, y + 4, w, 2, 'rgba(20,10,40,.35)'); };
  const PACK = [C.red, C.gold, '#8fb0d4', C.green, C.pink, '#fff3df', '#8e5bd0', '#ff8a2a', C.teal];
  function packets(c, x, y, w, h, seed, skip) { // a full shelf of things the dhaba does not need
    for (let i = 0, X = x; X < x + w - 5; i++) { const r = (i * 37 + seed * 53 + i * i * 7) % 97, k = PACK[r % 9], q = 5 + r % 4, z = Math.min(h, 9 + r % 9); if (!skip || X + q < skip[0] || X > skip[1]) { const F = at(c, X, y); if (r % 5 === 0) { F(1, -z + 3, q - 2, z - 3, k); F(2, -z, q - 4, 3, C.white); F(1, -z + 6, q - 2, 3, '#fff8ec'); F(1, -z + 3, 1, z - 3, mix(k, '#ffffff', .4)); } else { block(F, 0, -z, q, z, k); F(1, -z + 3, q - 2, 3, r % 2 ? '#fff8ec' : C.gold); } } X += q + 1; }
  }

// The two places goods come from and go to, seen from close by, as the first game drew them: the grocer's shop,
// with today's price under each thing, and your own pantry, where what stands on the boards is what is really there.
// Drawn small (192 wide) on a canvas at twice the size, so the grocer can be as fine as the people on the street.

/** wares: { id, full (0 to 1), tag, low }. keeper: a fine picture of the grocer, 72 by 72, or null. */
export function paintPlace(el, { market, wares, keeper, built, cold }) {
  const W = 192, ROW = 46, rows = [];
  for (let i = 0; i < wares.length; i += 5) rows.push(wares.slice(i, i + 5));
  const top = market ? 72 : 26, H = top + rows.length * ROW + 8;
  el.width = W * 2; el.height = H * 2;
  const c = el.getContext('2d');
  c.scale(2, 2); c.imageSmoothingEnabled = false;
  const F = at(c, 0, 0);
  if (market) {
    // shelves of things a tea stall does not need, the grocer between them, his sign and awning
    F(0, 0, W, top, '#3a2430'); F(0, 24, W, top - 24, '#6a4038'); for (let i = 0; i < W; i += 7) F(i, 24, 1, top - 24, '#5a3430');
    for (const y of [44, 63]) { packets(c, 2, y, 66, 17, y); packets(c, 124, y, 66, 17, y + 5); plank(c, 0, y, 71); plank(c, 121, y, 71); }
    F(71, 24, 50, top - 24, '#2f7f6b'); F(71, 24, 50, 3, 'rgba(20,10,40,.35)');
    for (const x of [73, 115]) for (let i = 0; i < 8; i++) { F(x, 25 + i * 5, 4, 4, PACK[(i * 2 + x) % 9]); F(x, 25 + i * 5, 4, 1, '#ffffff'); }
    if (keeper) c.drawImage(keeper, 78, 33, 36, 36);
    F(0, top - 6, W, 4, C.lwood); F(0, top - 6, W, 1, '#e0a868'); F(0, top - 2, W, 2, C.dwood);
    for (let i = 0; i < W; i += 1) { const k = Math.floor(i / 9) % 2, e = [0, 1, 2, 2, 3, 2, 2, 1, 0][i % 9]; F(i, 0, 1, 17 + e, k ? '#fff3df' : '#1f9a4c'); F(i, 17 + e, 1, 1, k ? '#cdbb9c' : '#146b34'); F(i, 18 + e, 1, 3, 'rgba(20,10,40,.4)'); }
    const w = textWidth('KIRYANA') + 18, sx = 96 - (w >> 1); block(F, sx, 1, w, 15, C.dgreen); F(sx, 1, w, 1, C.gold); F(sx, 15, w, 1, C.gold); text(c, 'KIRYANA', sx + 9, 5, C.gold);
    F(0, top, W, H - top, '#8a5229'); for (let y = top; y < H; y += 2) F(0, y, W, 1, '#935a2e');
  } else {
    // a mud wall and rough boards until the pantry is built, painted after
    if (built) { F(0, 0, W, H, '#0c6f6c'); for (let y = 8; y < H; y += 14) for (let x = (y % 28) / 2; x < W; x += 16) { F(x, y, 3, 1, '#2b9c95'); F(x + 1, y - 1, 1, 3, '#2b9c95'); } F(0, 0, W, H, 'rgba(24,12,44,.25)'); }
    else { F(0, 0, W, H, '#b98558'); for (let i = 0; i < W * 1.4; i++) F((i * 61 + i * i) % W, (i * 37 + i * i * 3) % H, 2 + i % 4, 1, i % 2 ? '#a87446' : '#c9966a'); }
    F(0, 0, W, 6, C.dwood); F(0, 5, W, 2, C.wood); F(0, 7, W, 4, 'rgba(20,10,40,.3)'); for (let i = 16; i < W; i += 40) { F(i, 0, 7, 9, '#4a2814'); F(i, 0, 2, 9, C.wood); }
    for (const [x, k, h] of [[6, '#c4142d', 12], [96, '#f3ead6', 10], [178, '#b0506a', 11]]) { F(x + 2, 7, 1, 4, '#5b4636'); for (let i = 0; i < h; i += 3) { F(x + (i / 3 % 2), 11 + i, 4, 3, k); F(x + (i / 3 % 2), 11 + i, 1, 1, mix(k, '#ffffff', .5)); } }
  }
  rows.forEach((row, n) => {
    const base = top + n * ROW + 32;
    plank(c, 0, base, W);
    row.forEach((w, i) => {
      const x = 4 + i * 38 + (W - 4 - 5 * 38) / 2;
      // what would turn stands in the fridge, once there is one
      if (cold && !market && (w.id === 'milk' || w.id === 'dahi')) { F(x - 3, base - 37, 38, 39, '#2a1430'); F(x - 2, base - 36, 36, 37, '#dff2fa'); F(x - 2, base - 36, 36, 2, '#ffffff'); F(x + 31, base - 36, 3, 37, '#9cc4d6'); plank(c, x - 2, base, 36); }
      const q = sheet(40, 46), o = sheet(40, 46), z = o.getContext('2d');
      if (w.full > 0) GOOD[w.id === 'mewa' ? 'badam' : w.id](q.getContext('2d'), 4, 40, Math.min(1, w.full));
      for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) z.drawImage(q, a, b);
      z.globalCompositeOperation = 'source-in'; z.fillStyle = INK; z.fillRect(0, 0, 40, 46); z.globalCompositeOperation = 'source-over'; z.drawImage(q, 0, 0);
      F(x + 2, base - 1, 28, 2, 'rgba(20,10,40,.4)');
      c.drawImage(o, x - 3, base - 40);
      tag(c, x + 15, base + 3, w.tag, w.low ? 'bad' : 'ok');
    });
  });
}

