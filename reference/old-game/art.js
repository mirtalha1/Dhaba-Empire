// Chai Dhaba: the pixel scene, its people and the small icons. Everything is drawn from rectangles on a low-resolution canvas.
const Art = (() => {
  const C = { red: '#c4142d', dred: '#8c0f26', gold: '#ffc21a', dgold: '#d98a0b', teal: '#0aa3a0', dteal: '#04686c', pink: '#ff4f8b', green: '#2f9e44', dgreen: '#1f6b35', blue: '#2456c7', white: '#fff8ec', ink: '#1c1226', wood: '#8a5229', dwood: '#5d3318', lwood: '#b97a40', tin: '#9fb0b8', dtin: '#6d7f8a', steel: '#d5dee3', skin: ['#c98a5b', '#a96c42', '#dda873', '#8d5633'], tea: '#b8713a' };
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let cv, g, W = 195, H = 150, px = 2, bg, land, bgKey = '', now = 0, lastT = 0;
  let S = { phase: 'plan', ch: 1, deco: {}, name: 'CHAI DHABA', near: false, t: 0, weather: 'clear', event: null, up: {}, staff: {} };
  const actors = [], floats = [], trucks = [], traffic = [];
  let mask, glow, maskKey = '';
  let G = {}; // layout, set by fit()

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
  const flower = (c, x, y, a, b) => { R(c, x + 1, y, 1, 3, a); R(c, x, y + 1, 3, 1, a); R(c, x + 1, y + 1, 1, 1, b); };
  // the repeating truck art band: diamonds between two lines
  function band(c, x, y, w, a = C.gold, b = C.pink, d = C.teal) { R(c, x, y, w, 5, C.dred); for (let i = 0; i < w; i++) { const k = i % 6, h = k < 3 ? k : 5 - k; R(c, x + i, y + 2 - h, 1, 1 + h * 2, (i / 6 | 0) % 2 ? a : b); if (k === 0 || k === 5) R(c, x + i, y + 2, 1, 1, d); } }

  // A sprite is drawn once, given a dark outline so it stands out from what is behind it, and kept.
  const OUT = '#2a1430', kept = new Map(), sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function sprite(key, w, h, paint, edge = OUT) {
    let c = kept.get(key); if (c) return c; if (kept.size > 700) kept.clear();
    const a = sheet(w, h); paint(a.getContext('2d')); c = sheet(w, h); const x = c.getContext('2d');
    for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) x.drawImage(a, i, j); x.globalCompositeOperation = 'source-in'; x.fillStyle = edge; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over'; x.drawImage(a, 0, 0); kept.set(key, c); return c;
  }
  const oval = (c, x, y, rx, ry, col) => { c.fillStyle = col; for (let j = -ry; j <= ry; j++) { const q = Math.round(rx * Math.sqrt(1 - (j / (ry + .5)) ** 2)); c.fillRect(Math.round(x - q), Math.round(y + j), q * 2, 1); } };

  let kamPic = null, bookPic = null; const copy = Dada.painter(R), works = Neki.painter({ R, mini }), town = Town({ R, mix, oval, mini, C }), decor = Decor({ R, mix, oval, sheet, sprite, text, mini, band, flower, C }); decor.use(ch => FONT[ch]); const lahore = Lahore({ R, mix, oval, mini, band, flower, C, name: decor.name, nameWidth: decor.nameWidth }), page = Khata.painter({ R, mix, oval, mini, flower, C, bust: decor.bust }), street2 = Bazaar.painter({ R, mix, oval, mini, C, bust: decor.bust, guddu: () => worker('guddu') }), register = Hazri.painter({ R, mix, oval, mini, flower, C, bust: decor.bust, crew: (id, off, k) => off ? Hazri.WHO[id].by.look : k.beat > 3 && k.kind && Hazri.WHO[id].later || CREW[id] }), faces = new Map(); let place = null, P = null; // the inside of the market or the pantry, and the size of its picture

  // ---- sky and land, repainted only when the light or the weather changes
  const SKY = [[0, '#6f8fd0', '#ffc9a0'], [.07, '#5aa9e6', '#ffe3b8'], [.16, '#3f9fe0', '#c8ecf5'], [.52, '#3a97da', '#cdeef2'], [.64, '#5b7fd0', '#ffc36b'], [.73, '#c04f7d', '#ff9a4d'], [.8, '#52306f', '#e8685c'], [.88, '#161c50', '#4b3a86'], [1, '#0d1236', '#2a2c6b']];
  const sky = t => { let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] < t) i++; const a = SKY[i], b = SKY[i + 1], k = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); return [mix(a[1], b[1], k), mix(a[2], b[2], k)]; };
  const night = t => t < .7 ? 0 : Math.min(.5, (t - .7) / .17 * .5);
  let tone = c => c, skyLow = '#ffffff';
  // the moon is new again every seven days, so Ramzan begins with a thin one and Chand raat has the thinnest. How far the shadow is moved to the side. Bari Eid is on the tenth of its month, so from the mandi on the moon is past half and grows.
  const MOONS = [-4, -8, -12, 0, 12, 8, -2, -10, -10, -11, -12, -12, -13];
  // how far the place has grown (Sim.arrived). A new dhaba is a bare one by a quiet road.
  const lv = () => S.lv ?? 6, thatched = () => !S.up.roof, unpainted = () => !S.up.paint;
  function paintBg() {
    const t = S.t, w = S.weather, key = [W, H, Math.round(t * 60), w, +!!S.up.store, +!!S.up.parking, +!!S.up.hall, S.ch, lv(), shutters(), S.season, S.moon, +!!(S.town && S.town.pul)].join(); if (key === bgKey) return; bgKey = key; const Q = Season.look(S.season);
    let c = bg.getContext('2d'); let [a, b] = sky(t); const dark = night(t);
    const wash = { rain: ['#5d7590', .68], fog: ['#ccd5da', .74], dust: ['#d39a55', .7], heat: ['#ffb040', .3] }[w];
    if (wash) { const dim = mix(wash[0], '#10122e', dark * 1.5); a = mix(a, dim, wash[1]); b = mix(b, dim, wash[1] * .8); }
    if (Q.sky && w !== 'rain' && w !== 'fog' && w !== 'dust') { a = mix(a, mix(Q.sky[0], '#10122e', dark), Q.sky[1]); b = mix(b, mix(Q.sky[0], '#10122e', dark), Q.sky[1]); }
    skyLow = b; const hz = G.hz, bands = 14, bh = hz / bands;
    // bands of colour, each one dithered into the next
    for (let i = 0; i < bands; i++) { const y = Math.round(i * bh), col = mix(a, b, (i / (bands - 1)) ** 1.15), n = Math.round((i + 1) * bh) - y; R(c, 0, y, W, n + 1, col); if (i) for (let j = 1; j < 4; j++) for (let x = (j * 2 + i) % (j + 1); x < W; x += j + 1) R(c, x, y - j, 1, 1, col); }
    if (dark > .2 && w !== 'fog' && w !== 'rain' && w !== 'dust') for (let i = 0; i < 46; i++) { const x = (i * 73 + i * i * 7) % W, y = (i * 41 + i * i * 3) % (hz * .75); R(c, x, y, 1, 1, ['#fff', '#aeb8f2', '#ffe9b8'][i % 3]); if (i % 11 === 0) { R(c, x - 1, y, 3, 1, '#7f88c9'); R(c, x, y - 1, 1, 3, '#7f88c9'); R(c, x, y, 1, 1, '#fff'); } }
    if (w !== 'rain' && w !== 'fog') {
      const moon = dark > .25, sx = moon ? W * .2 : W * (.1 + t * .3), sy = moon ? hz * .3 : hz * (.82 - Math.sin(Math.min(1, t / .76) * Math.PI) * .55), rr = w === 'heat' ? 11 : 8;
      if (moon) { oval(c, sx, sy, 11, 11, mix(a, '#ffffff', .07)); oval(c, sx, sy, 7, 7, '#f7f0d2'); const off = MOONS[S.moon | 0]; if (off) { const q = sheet(30, 30), z = q.getContext('2d'); oval(z, 15, 15, 7, 7, '#000'); z.globalCompositeOperation = 'source-in'; z.fillStyle = mix(a, '#ffffff', .07); const e = sheet(30, 30); oval(e.getContext('2d'), 15 + off, 14, 7, 7, z.fillStyle); z.drawImage(e, 0, 0); c.drawImage(q, Math.round(sx) - 15, Math.round(sy) - 15); } }
      else { oval(c, sx, sy, rr + 7, rr + 7, mix(b, '#fff2b0', .22)); oval(c, sx, sy, rr + 3, rr + 3, mix(b, '#fff2b0', .5)); oval(c, sx, sy, rr, rr, w === 'heat' ? '#fff4b8' : '#ffe680'); oval(c, sx - 1, sy - 1, rr - 3, rr - 3, '#fffbe0'); }
    }
    // the land sits on its own layer, so clouds and birds can pass behind it
    c = land.getContext('2d'); c.clearRect(0, 0, W, H);
    const L = tone = (col, k = 0) => { let o = mix(col, b, k); if (w === 'rain') o = mix(o, '#4d5f78', .18); return dark ? mix(o, '#141a4a', dark * .55) : t > .6 && t < .8 ? mix(o, '#ff8a4a', .12) : o; };
    for (let x = 0; x < W; x++) { const h = 13 + Math.sin(x * .031 + 1) * 6 + Math.sin(x * .09) * 2.5; R(c, x, hz - h, 1, h, L('#7f8fc0', .68)); if (h > 17) R(c, x, hz - h, 1, h - 16, L('#dfe6f5', .5)); }
    for (let x = 0; x < W; x++) { const h = 7 + Math.sin(x * .055 + 2) * 3 + Math.sin(x * .17) * 1.4; R(c, x, hz - h, 1, h, L('#6b86a8', .5)); }
    for (let x = 0; x < W; x++) { const h = 9 + Math.abs(Math.sin(x * .21) * 3) + (x * 7 % 3); R(c, x, hz - h + 1, 1, h + 14, L(Q.trees[0], .34)); R(c, x, hz - h + 1, 1, 1, L(Q.trees[1], .34)); }
    // the town, with its mosque where the dhaba does not hide it
    const wide = W > 230, tight = !wide && G.x0 < 30; const at = wide ? Math.max(3, G.x0 - 102) : Math.min(W - 47, G.x0 + G.hw + G.ax + 1); G.mosque = lv() < 5 ? undefined : at; town.paint(c, { W, hz, yard: G.yard, ch: S.ch, lv: lv(), shut: shutters(), mosque: at, tower: wide ? G.x0 + G.hw + G.ax + 58 : 14, signs: [wide ? [G.x0 + G.hw + G.ax + 56, G.yard - 3] : [tight ? -2 : Math.max(0, Math.min(3, G.x0 - 35)), tight ? G.base - 54 : G.yard - (S.ch > 2 ? 2 : 5), 1, S.up.parking, tight ? G.yard + 4 : 0, S.up.hall]] }, L);
    // the yard
    const yh = G.road - G.yard, wet = w === 'rain', mud = (a, k) => Q.mud ? mix(a, Q.mud[k], Q.mud[2]) : a, Y0 = wet ? '#9a6840' : mud('#cf9355', 0), Y1 = wet ? '#b07b4e' : mud('#e6b476', 1); for (let y = 0; y < yh; y++) R(c, 0, G.yard + y, W, 1, L(mix(Y0, Y1, Math.floor(y / 5) * 5 / yh))); 
    for (let i = 0; i < 150; i++) { const x = (i * 61 + i * i) % W, y = G.yard + 2 + (i * 37) % (yh - 3); R(c, x, y, 1 + i % 3, 1, L(i % 2 ? mix(Y0, '#6b4020', .3) : mix(Y1, '#fff2d0', .35))); } for (let i = 0; i < 9; i++) { const x = (i * 97 + 20) % W, y = G.yard + 5 + (i * 23) % (yh - 7); R(c, x, y, 3, 2, L('#a48a78')); R(c, x, y, 2, 1, L('#d2bda8')); R(c, x, y + 2, 3, 1, L('#8a5f38')); }
    for (let x = 0; x < W; x += 3) { R(c, x, G.road - 5, 2, 1, L(mix(Y0, '#6b4020', .22))); R(c, x + 1, G.road - 8, 2, 1, L(mix(Y0, '#6b4020', .14))); }
    if (wet) for (let i = 0; i < 6; i++) { const x = (i * 57 + 12) % W, y = G.road - 5 - i * 5 % 24; oval(c, x + 7, y, 8, 1, L('#6f8aa0')); R(c, x + 3, y - 1, 7, 1, L('#b9d0de')); }
    if (Q.leaves) for (let i = 0; i < 26; i++) { const x = (i * 71 + i * i * 3) % W, y = G.yard + 3 + (i * 29) % (yh - 5); R(c, x, y, 2, 1, L(Q.leaves[i % 3])); if (i % 3 === 0) R(c, x + 1, y - 1, 1, 1, L(Q.leaves[(i + 1) % 3])); }
    // the road
    R(c, 0, G.road, W, H - G.road, L('#4b4858')); for (let i = 0; i < 80; i++) R(c, (i * 47 + i * i) % W, G.road + 3 + (i * 7) % (H - G.road), 1 + i % 2, 1, L(i % 2 ? '#565366' : '#403d4c')); R(c, 0, G.road - 1, W, 1, L('#8d6a48')); R(c, 0, G.road, W, 2, L('#f3e7cc')); for (let x = 0; x < W; x += 9) R(c, x + 6, G.road, 2, 2, L('#c9b896')); R(c, 0, G.road + 2, W, 1, L('#34313f')); for (let x = 4; x < W; x += 24) R(c, x, G.road + 11, 13, 1, L('#f7d774'));
    if (wet) for (let i = 0; i < 14; i++) R(c, (i * 41) % W, G.road + 5 + (i * 5) % 14, 12, 1, L('#6e7b94'));
    // the near side of the road: a kerb, then grass, wildflowers and a water channel
    const ny = G.road + 25; if (H > ny + 3) {
      const nh = H - ny; for (let y = 0; y < nh; y++) R(c, 0, ny + y, W, 1, L(mix(Y0, '#8a5a30', Math.min(1, Math.floor(y / 4) * 4 / 40)))); R(c, 0, ny - 1, W, 1, L('#34313f')); R(c, 0, ny, W, 2, L('#f3e7cc')); for (let x = 3; x < W; x += 9) R(c, x, ny, 2, 2, L('#c9b896')); R(c, 0, ny + 2, W, 1, L('#7a5a34'));
      for (let i = 0; i < W * nh / 60; i++) R(c, (i * 61 + i * i) % W, ny + 4 + (i * 37) % nh, 1 + i % 3, 1, L(i % 2 ? '#a8703c' : '#dca468'));
      const gy = ny + 9; for (let x = 0; x < W; x++) { const e = Math.round(Math.sin(x * .07) * 2 + Math.sin(x * .23)); R(c, x, gy + e, 1, H - gy, L(Q.grass[0])); R(c, x, gy + e - 1 - x * 7 % 3, 1, 3, L(x % 3 ? Q.grass[1] : mix(Q.grass[0], Q.grass[1], .4))); }
      if (H > gy + 26) { const cy = gy + 15; R(c, 0, cy - 2, W, 2, L('#7a5a34')); R(c, 0, cy, W, 8, L('#3f8fae')); R(c, 0, cy, W, 1, L('#2b6a86')); for (let i = 0; i < W / 9; i++) R(c, (i * 31) % W, cy + 2 + i * 5 % 5, 5 + i % 4, 1, L('#8fd0e0')); R(c, 0, cy + 8, W, 2, L('#a8703c')); }
      if (line()) { const y = rails(); R(c, 0, y - 2, W, 6, L('#8d8078')); for (let i = 0; i < W; i += 3) R(c, i, y - 2 + i * 7 % 5, 2, 1, L(i % 2 ? '#a89a90' : '#6f635c')); for (let x = 2; x < W; x += 7) R(c, x, y - 1, 4, 5, L('#5b3a26')); for (const j of [0, 3]) { R(c, 0, y + j, W, 1, L('#d5dee3')); R(c, 0, y + j + 1, W, 1, L('#5a5460')); } }
      for (let i = 0; i < W * (H - gy) / 34; i++) { const x = (i * 53 + i * i * 3) % W, y = gy + 4 + (i * 29) % Math.max(1, H - gy - 4); if (H > gy + 26 && y > gy + 11 && y < gy + 27 || line() && y > rails() - 5 && y < rails() + 5) continue; if (i % 6 || Q.n) { R(c, x, y, 1, 2, L(i % 2 ? Q.grass[1] : Q.grass[2])); } else { R(c, x, y, 2, 2, L(Q.dots[i / 6 % 3 | 0])); R(c, x, y + 2, 1, 2, L(Q.grass[2])); } }
      // what the season grows here: mustard, wheat, or water lilies in the channel
      if (Q.n) { const off = y => H > gy + 26 && y > gy + 10 && y < gy + 26 || line() && y > rails() - 6 && y < rails() + 5; for (let i = 0; i < W * (H - gy) / (8 * Q.n); i++) { const x = (i * 37 + i * i * 5) % W, y = gy + 2 + (i * 23 + (i >> 3)) % Math.max(1, H - gy - 2), k = Q.dots[i * 7 % Q.dots.length]; if (off(y) || off(y + 2)) continue; if (Q.wheat && k === Q.dots[0]) { R(c, x, y, 1, 3, L(k)); R(c, x, y + 3, 1, 2, L(Q.grass[2])); } else { R(c, x, y, 2, 1, L(k)); R(c, x, y + 1, 1, 2, L(Q.grass[2])); } } }
      if (Q.lotus && H > gy + 26) for (let i = 0; i < W / 22; i++) { const x = (i * 43 + 9) % W, y = gy + 17 + i * 3 % 5; R(c, x - 3, y + 1, 7, 1, L('#2f7a3c')); R(c, x - 1, y - 1, 3, 2, L('#ff9ac0')); R(c, x, y - 2, 1, 1, L('#fff0f6')); }
    }
    if (S.town && S.town.pul && H > G.road + 60) Neki.bridge(R, c, BRIDGE, G.road + 25, G.road + 49, line() ? rails() - 3 : H, L);
    if (wide) tree(c, W - 8, G.yard + 3, L, 1); if (wide && G.x0 > 130) tree(c, 14, G.yard + 1, L, 0);
    // before there is a town behind it, a big tree or two keep the little stall company
    if (lv() < 3 && !wide) { tree(c, 9, G.yard + 2, L, 0); if (lv() < 2) tree(c, W - 14, G.yard + 3, L, 1); }
    if (lv() >= 3) { pole(c, wide ? G.x0 - 62 : -1, G.yard, L); if (W > 230) props(c, G.x0 + G.hw + G.ax + 54, G.base + 1, L); }
    // milestone
    const mx = W > 230 ? G.x0 + G.hw + G.ax + 26 : W - 13, my = G.road - 1; R(c, mx, my - 10, 9, 10, L('#fbf4e4')); R(c, mx + 1, my - 12, 7, 2, L('#ffc21a')); R(c, mx, my - 10, 9, 2, L('#ffc21a')); R(c, mx, my - 10, 1, 10, L('#cfc4ae')); R(c, mx + 2, my - 6, 5, 1, L('#2a1430')); R(c, mx + 3, my - 4, 3, 1, L('#2a1430')); R(c, mx - 1, my, 12, 1, L('#8a5f38'));
  }
  // what the town built with your money stands on the near side of the road: trees, lamps and the cooler. On a short screen their feet are below the edge.
  const BRIDGE = 104, nearFoot = () => H >= G.road + 30 ? Math.min(G.road + 31, H - 3) : G.road + 29, every = (from, step) => Array.from({ length: Math.max(0, Math.ceil((W - from) / step)) }, (_, i) => from + i * step), HEAP = { nal: 74, shajar: 48, batti: 48, pul: 96, van: 48, gaari: 48 };
  function nearSide() {
    const T = S.town, y = nearFoot(), F = (a, b, w, h, k) => R(g, a, b, w, h, k); if (T.shajar !== undefined) every(8, 47).forEach((x, i) => Neki.tree(F, x, y, Math.max(.04, T.shajar - i % 3 * .05), i));
    if (T.batti) for (const x of every(33, 94)) Neki.lamp(F, x, y, lampsOut()); if (T.nal) Neki.cooler(F, 78, y + 1, still.matches ? 3 : now); if (T.ready) Neki.ribbon(F, HEAP[T.ready], y + 1); else if (T.on && T.on !== 'van' && T.on !== 'gaari') Neki.heap(F, HEAP[T.on], y + 1);
  }
  // where they stand, for a tap
  function nearThings() { const T = S.town, l = []; if (T.shajar !== undefined) for (const x of every(8, 47)) l.push([x - 3, x + 4]); if (T.batti) for (const x of every(33, 94)) l.push([x - 3, x + 2]); if (T.nal) l.push([78, 90]); if (T.pul && H > G.road + 60) l.push([BRIDGE, BRIDGE + 18]); if (T.ready || T.on && T.on !== 'van' && T.on !== 'gaari') l.push([HEAP[T.ready || T.on], HEAP[T.ready || T.on] + 27]); return l; }
  const lampsOut = () => night(S.t) > .1;
  function tree(c, x, y, L, seed) {
    oval(c, x + 2, y, 15, 2, L('#a8703c')); R(c, x - 3, y - 34, 6, 34, L('#7a4c2c')); R(c, x - 3, y - 34, 2, 34, L('#94623a')); R(c, x + 2, y - 34, 1, 34, L('#4f2f1c')); R(c, x - 5, y - 2, 10, 2, L('#7a4c2c')); R(c, x + 2, y - 30, 7, 2, L('#7a4c2c'));
    const P = [[0, -46, 15], [-12, -37, 10], [11, -36, 10], [-4, -54, 10], [7, -51, 8]]; for (const [a, b, r] of P) oval(c, x + a, y + b + 2, r + 1, Math.round(r * .85) + 1, L('#1d5433')); for (const [a, b, r] of P) oval(c, x + a, y + b, r, Math.round(r * .8), L('#2f7f3f')); for (const [a, b, r] of P) oval(c, x + a - 2, y + b - 2, r - 3, Math.round(r * .55), L('#459a48'));
    for (let i = 0; i < 70; i++) { const p = P[i % 5], an = i * 2.4 + seed, q = ((i * 37) % 100) / 100 * p[2], X = x + p[0] + Math.cos(an) * q, Y = y + p[1] + Math.sin(an) * q * .8, up = Math.sin(an) < .2; R(c, X, Y, 2, 1, L(up ? '#7cc45a' : '#1f6338')); }
  }
  function pole(c, x, y, L) { R(c, x, y - 58, 3, 58, L('#6b5040')); R(c, x, y - 58, 1, 58, L('#8f6e58')); R(c, x - 7, y - 55, 17, 2, L('#6b5040')); for (const i of [-6, 0, 7]) R(c, x + i + 1, y - 58, 2, 3, L('#dfe8ea')); for (let k = 0; k < 2; k++) for (let i = 0; i < W - x; i++) R(c, x + i + k * 7, y - 57 + Math.round(Math.sin(Math.min(1, i / 90) * Math.PI) * (7 + k * 4)), 1, 1, L('#463648', .15)); for (let i = 0; i <= x; i++) R(c, x - i, y - 57 + Math.round(Math.sin(Math.min(1, i / 60) * 1.4) * 5), 1, 1, L('#463648', .15)); }
  // clay water pots on a stand, and crates of cold drinks
  function props(c, x, y, L) {
    oval(c, x + 16, y, 20, 2, L('#a8703c')); R(c, x, y - 9, 20, 2, L('#b97a40')); R(c, x + 1, y - 7, 2, 7, L('#7d4b27')); R(c, x + 17, y - 7, 2, 7, L('#7d4b27'));
    for (const i of [5, 15]) { oval(c, x + i, y - 14, 5, 4, L('#8f3f22')); oval(c, x + i - 1, y - 14, 4, 4, L('#cf6b3c')); oval(c, x + i - 2, y - 16, 2, 1, L('#eea070')); R(c, x + i - 2, y - 20, 5, 2, L('#a84f2c')); } R(c, x + 13, y - 21, 5, 1, L('#d5dee3'));
    for (let j = 0; j < 2; j++) { const X = x + 23 + j, Y = y - j * 8; R(c, X, Y - 7, 15, 7, L(j ? '#c4142d' : '#1f8a4c')); R(c, X, Y - 7, 15, 1, L(j ? '#ef5468' : '#55b978')); R(c, X, Y - 1, 15, 1, L('#2a1430')); R(c, X + 4, Y - 5, 7, 2, L('#fff8ec')); for (let i = 0; i < 5; i++) { R(c, X + 1 + i * 3, Y - 9, 2, 2, L(j ? '#5a2a1c' : '#ff9a2e')); R(c, X + 1 + i * 3, Y - 10, 1, 1, L('#dfe8ea')); } }
  }

  // ---- people
  const KURTA = ['#e9e2cf', '#7fa6c9', '#5d8a62', '#b9a5d6', '#c98f4e', '#6d7886', '#d5c7a1', '#3f6d8c', '#d9738d', '#e2a23b'];
  const look = (seed, trucker) => { const r = Sim.rng(seed), f = !trucker && r() < .4; return { skin: C.skin[r() * 4 | 0], top: trucker ? ['#6d7886', '#7d5a3a', '#3f6d8c', '#5d8a62'][r() * 4 | 0] : KURTA[r() * KURTA.length | 0], f, dup: [C.pink, C.gold, C.teal, C.red, '#8e5bd0'][r() * 5 | 0], hat: f ? 0 : trucker ? 1 + (r() * 2 | 0) : r() < .45 ? 1 + (r() * 3 | 0) : 0, beard: !f && r() < .5, grey: r() < .2, shawl: !f && (trucker || r() < .25) && [C.dred, '#54607a', '#4b6b44'][r() * 3 | 0], mush: r() < .6, vest: !f && !trucker && r() < .35 && ['#4a3550', '#5a3a24', '#26485a', '#6b2a3a'][r() * 4 | 0], shal: r() < .5 ? '#f3ead6' : undefined }; };
  // One figure facing right, feet at 0,0. Poses: walking (step 0 to 3), sitting, holding something, drinking.
  const SW = 36, SH = 38, FX = 15, FY = 35; let ids = 0; const idOf = k => k.id || (k.id = ++ids);
  function figure(c, k, step, sit, hold, raise) {
    const F = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(FX + x, FY + y, w, h); }, ink = '#1c1226', dk = mix(k.top, '#2a1450', .32), lt = mix(k.top, '#fff6dc', .3), sh = mix(k.shal || k.top, '#fff6dc', .22), shd = mix(sh, '#2a1450', .25), sk = k.skin, skd = mix(sk, '#5a1f30', .32), skl = mix(sk, '#ffe2b8', .3), hair = k.grey ? '#dcd6d2' : '#2a1a22', hl = k.grey ? '#ffffff' : '#57404a';
    const bob = step % 2 ? -1 : 0, d = sit ? 2 : bob;
    if (!sit) { const [a, b, ua, ub] = [[0, 0, 0, 0], [-2, 2, 0, 1], [0, 0, 0, 0], [1, -1, 1, 0]][step]; F(-4 + a, -6, 4, 5 - ua, shd); F(1 + b, -6, 4, 5 - ub, sh); F(-4 + a, -1 - ua, 5, 1, '#5a2d1c'); F(1 + b, -1 - ub, 5, 1, '#6e3a22'); }
    const n = sit ? 7 : k.f ? 11 : 10;
    F(-4, -16 + d, 8, 1, k.top); F(-5, -15 + d, 10, n, k.top); F(-5, -15 + d, 2, n, dk); F(3, -15 + d, 1, n - 2, lt); F(-5, -16 + d + n, 10, 1, k.f ? k.dup : dk); if (!k.f && !k.apron) { F(0, -15 + d, 1, 5, dk); F(-1, -16 + d, 3, 1, lt); }
    if (k.f) for (let i = 0; i < 4; i++) F(-3 + i * 2, -9 + d + i % 2 * 2, 1, 1, k.dup);
    if (k.vest) { F(-5, -15 + d, 4, n - 2, k.vest); F(2, -15 + d, 3, n - 2, mix(k.vest, '#ffffff', .14)); F(-5, -15 + d, 1, n - 2, mix(k.vest, ink, .4)); }
    if (k.apron) { F(-3, -12 + d, 7, n - 4, k.apron); F(-3, -12 + d, 7, 1, C.white); F(-2, -15 + d, 1, 3, k.apron); F(2, -15 + d, 1, 3, k.apron); F(-1, -9 + d, 3, 2, mix(k.apron, ink, .22)); }
    if (sit) { F(-4, -9, 9, 3, sh); F(-4, -7, 9, 1, shd); F(2, -7, 3, 6, sh); F(5, -8, 2, 7, shd); F(2, -1, 4, 1, '#6e3a22'); F(6, -1, 3, 1, '#5a2d1c'); }
    // head: three quarter view with both eyes
    F(-1, -17 + d, 4, 2, skd); F(-4, -25 + d, 8, 8, sk); F(-4, -25 + d, 2, 8, skd); F(2, -23 + d, 2, 2, skl); F(4, -21 + d, 1, 2, sk); F(-3, -21 + d, 1, 2, skd);
    F(0, -22 + d, 1, 2, ink); F(3, -22 + d, 1, 2, ink); F(0, -23 + d, 2, 1, hair); F(3, -23 + d, 1, 1, hair); F(1, -20 + d, 2, 1, skd);
    if (k.beard) { F(-3, -20 + d, 2, 3, hair); F(-2, -19 + d, 6, 3, hair); F(-1, -16 + d, 4, 1, hair); F(1, -18 + d, 2, 1, '#a34b40'); F(-2, -19 + d, 1, 2, hl); }
    else { F(1, -18 + d, 2, 1, k.f ? '#c23a50' : '#8e4034'); if (!k.f && k.mush) F(0, -19 + d, 4, 1, hair); if (k.f) { F(-1, -20 + d, 1, 1, '#e07a6a'); F(-3, -19 + d, 1, 2, C.gold); } }
    if (k.f) { F(-4, -26 + d, 8, 2, hair); F(-3, -25 + d, 3, 1, hl); const u = k.dup, ud = mix(u, '#2a1450', .3), ul = mix(u, '#ffffff', .35); F(-5, -28 + d, 8, 2, u); F(-6, -26 + d, 3, 9, u); F(-6, -26 + d, 1, 9, ud); F(-4, -28 + d, 5, 1, ul); F(-6, -17 + d, 10, 3, u); F(-6, -15 + d, 10, 1, ud); F(-6, -14 + d, 3, sit ? 6 : 9, u); F(-6, -14 + d, 1, sit ? 6 : 9, ud); F(-6, -6 + d + (sit ? -3 : 0), 3, 1, C.gold); }
    else if (k.hat === 1) { F(-4, -26 + d, 2, 5, hair); F(-5, -27 + d, 10, 3, '#a8814e'); F(-5, -25 + d, 10, 1, '#7a5a34'); F(-4, -29 + d, 8, 2, '#c9a26b'); F(-3, -29 + d, 5, 1, '#e2c391'); }
    else if (k.hat === 2) { const u = k.dup, ud = mix(u, '#2a1450', .35), ul = mix(u, '#ffffff', .35); F(-5, -29 + d, 10, 5, u); F(-4, -31 + d, 8, 2, u); F(-4, -31 + d, 5, 1, ul); for (let i = 0; i < 3; i++) F(-4 + i * 3, -28 + d + i % 2, 3, 1, ud); F(-5, -25 + d, 10, 1, ud); F(-7, -26 + d, 2, 8, u); F(-7, -26 + d, 1, 8, ud); }
    else if (k.hat === 3) { F(-4, -26 + d, 2, 5, hair); F(-4, -28 + d, 8, 3, '#fffaf0'); F(-4, -26 + d, 8, 1, '#cfc6d4'); for (let i = 0; i < 4; i++) F(-3 + i * 2, -27 + d, 1, 1, '#b9aec6'); }
    else { F(-4, -28 + d, 8, 3, hair); F(-5, -26 + d, 3, 5, hair); F(3, -27 + d, 2, 2, hair); F(-2, -28 + d, 4, 1, hl); }
    if (k.shawl) { const u = k.shawl, ud = mix(u, '#1c1226', .3); F(-6, -16 + d, 11, 3, u); F(-6, -13 + d, 4, sit ? 5 : 8, u); F(-6, -13 + d, 1, sit ? 5 : 8, ud); F(-6, -14 + d, 11, 1, mix(u, '#ffffff', .25)); for (let i = 0; i < 2; i++) F(-6 + i * 2, -5 + d - (sit ? 3 : 0), 1, 2, ud); }
    if (k.specs) { F(-1, -23 + d, 6, 1, '#3a3040'); F(-1, -22 + d, 1, 2, '#3a3040'); F(2, -22 + d, 1, 1, '#3a3040'); } if (k.spots) { F(-3, -13 + d, 1, 1, C.pink); F(0, -10 + d, 1, 1, C.gold); F(-2, -8 + d, 1, 1, '#ffffff'); } if (k.badge) { F(1, -13 + d, 2, 1, C.gold); }
    if (k.bag) { F(-3, -14 + d, 1, 2, '#1d4f7a'); F(-1, -12 + d, 1, 2, '#1d4f7a'); F(1, -10 + d, 1, 2, '#1d4f7a'); F(1, -8 + d, 5, 4, '#2456c7'); F(1, -8 + d, 5, 1, '#fffaf0'); F(3, -7 + d, 1, 2, '#ffffff'); }
    // arms
    const slv = k.shawl || k.top, sd = mix(slv, '#2a1450', .28); if (!k.f && !k.shawl) F(-6, -14 + d, 2, 6, dk);
    if (raise) { F(3, -14 + d, 4, 3, slv); F(3, -12 + d, 4, 1, sd); F(6, -17 + d, 2, 4, slv); F(5, -19 + d, 2, 2, sk); } else if (hold) { F(3, -14 + d, 3, 4, slv); F(4, -11 + d, 4, 2, slv); F(4, -10 + d, 4, 1, sd); F(8, -11 + d, 2, 2, sk); } else { F(4, -14 + d, 2, 6, slv); F(5, -14 + d, 1, 6, sd); F(4, -8 + d, 2, 2, sk); }
    const X = raise ? 5 : 8, Y = (raise ? -23 : -15) + d;
    if (hold === 'chai') { F(X, Y, 4, 5, '#eefaf8'); F(X, Y + 1, 4, 3, C.tea); F(X, Y + 1, 1, 3, '#dba06a'); } if (hold === 'pink') { F(X, Y, 4, 4, '#fffaf4'); F(X, Y, 4, 2, '#f59ab0'); F(X + 4, Y + 1, 1, 2, '#fffaf4'); } if (hold === 'qehwa') { F(X, Y + 1, 4, 4, '#eefaf8'); F(X, Y + 2, 4, 2, '#b7c94a'); } if (hold === 'nimbu') { F(X, Y - 1, 4, 6, '#e4f6f2'); F(X, Y, 4, 4, '#f4e36a'); F(X + 1, Y + 1, 1, 1, '#fff'); F(X + 3, Y - 3, 1, 3, C.green); } if (hold === 'lassi') { F(X, Y - 2, 4, 7, C.steel); F(X, Y - 3, 4, 2, '#fff'); F(X, Y, 1, 5, '#aebbc3'); }
    if (hold === 'falsa') { F(X, Y - 1, 4, 6, '#eefaf8'); F(X, Y, 4, 5, '#c22a66'); F(X, Y, 1, 5, '#ff7aa8'); } if (hold === 'iftari' || hold === 'sharbat') { F(X, Y - 1, 4, 6, '#eefaf8'); F(X, Y, 4, 5, '#e0264e'); F(X, Y, 1, 5, '#ff8fa8'); } if (hold === 'bag') { F(X - 1, Y + 5, 1, 2, '#ffffff'); F(X + 2, Y + 5, 1, 2, '#ffffff'); F(X - 2, Y + 7, 6, 7, '#e8f2f6'); F(X - 2, Y + 7, 6, 1, '#ffffff'); F(X - 1, Y + 10, 4, 3, '#f0a02c'); F(X + 3, Y + 8, 1, 6, '#b9cfd8'); }
    if (hold && hold.startsWith('tray')) { F(5, -12 + d, 13, 1, C.steel); F(5, -11 + d, 13, 1, C.dtin); [...hold.slice(4)].forEach((k, i) => { const X = 6 + i * 4; if (k === 'l') { F(X, -17 + d, 3, 5, C.steel); F(X, -18 + d, 3, 1, '#ffffff'); return; } F(X, -16 + d, 3, 4, '#eefaf8'); if (k === 'e') F(X, -13 + d, 3, 1, '#d9b48c'); else F(X, -15 + d, 3, 2, { c: C.tea, p: '#f59ab0', q: '#b7c94a', n: '#f4e36a', s: '#e0264e', f: '#c22a66' }[k]); }); }
    if (hold && hold.startsWith('wire')) { F(9, -9 + d, 1, 2, C.steel); F(6, -7 + d, 8, 1, C.steel); for (let i = 0; i < 3; i++) { F(6 + i * 3, -6 + d, 2, 4, '#eefaf8'); if (hold === 'wire') F(6 + i * 3, -5 + d, 2, 3, C.tea); } F(6, -2 + d, 8, 1, C.dtin); }
    if (hold && hold.startsWith('cloth')) { const X = 7 + 3 * hold[5]; F(X, -9 + d, 5, 2, C.pink); F(X, -7 + d, 4, 1, '#b8467a'); }
  }
  // Figures are drawn large, then a few plain rows and columns are taken out. That makes people smaller and keeps every remaining pixel sharp.
  function slim(c, k, step, sit, hold, raise) {
    const a = sheet(SW, SH); figure(a.getContext('2d'), k, step, sit, hold, raise);
    const d = sit ? 2 : step % 2 ? -1 : 0, rows = [-24 + d, -20 + d, -13 + d, -8 + d, sit ? -5 : -4].map(y => FY + y), cols = [FX - 2, FX + 1];
    let to = SH - 1; for (let y = SH - 1; y >= 0; y--) { if (rows.includes(y)) continue; let x0 = 0; for (const [end, shift] of [[cols[0], 1], [cols[1], 0], [SW, -1]]) { if (end > x0) c.drawImage(a, x0, y, end - x0, 1, x0 + shift, to, end - x0, 1); x0 = end + 1; } to--; }
  }
  // x,y is the middle of the feet. o: walk phase, dir, sit, hold, raise
  function person(c, x, y, k, o = {}) {
    const step = o.walk ? Math.floor(o.walk * 7) % 4 : 0, sp = sprite(['p', idOf(k), step, +!!o.sit, o.hold || '', +!!o.raise, +!!o.big].join(), SW, SH, q => (o.big ? figure : slim)(q, k, step, o.sit, o.hold, o.raise));
    x = Math.round(x); y = Math.round(y); if (!o.sit && !o.flat) { c.fillStyle = 'rgba(42,20,48,.28)'; c.fillRect(x - 5, y - 1, 11, 2); c.fillRect(x - 3, y + 1, 7, 1); }
    if (o.dir < 0) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(sp, -FX, y - FY); c.restore(); } else c.drawImage(sp, x - FX, y - FY);
  }
  const cup = (c, x, y) => { R(c, x, y, 3, 4, '#e8f3f2'); R(c, x, y + 1, 3, 2, C.tea); R(c, x, y + 1, 1, 2, '#dba06a'); };
  const KEEPER = { skin: C.skin[3], top: '#e9e2cf', vest: '#3d4a6b', beard: true, grey: true, hat: 3 };
  // whoever is really there: a relative on a day off, and Bashir Chacha in white since he came home
  const worker = k => S.off && S.off[k] ? Hazri.WHO[k].by.look : S.haji && Hazri.WHO[k].later || CREW[k];
  const CREW = { me: { skin: C.skin[0], top: '#fff3df', apron: C.red, hat: 0, mush: true }, bashir: { skin: C.skin[1], top: '#8fb0d4', apron: C.dgreen, grey: true, beard: true, hat: 3 }, nasreen: { skin: C.skin[2], top: '#2d8f8b', f: true, dup: C.pink, apron: C.gold }, guddu: { skin: C.skin[0], top: '#f08a24', shal: '#fff3df', vest: '#6b2a4a', hat: 2, dup: C.red, mush: true } };

  // Whoever is asking for you today: they walk up, wait at the end of the counter, and leave when they have an answer or have waited long enough.
  const GUESTS = {
    toli: [{ skin: C.skin[1], top: '#1f8a4c', mush: true, bring: 'moto' }, { skin: C.skin[0], top: '#ffffff', dup: '#0d6a34' }, { skin: C.skin[2], top: '#0d6a34', shal: '#ffffff' }],
    salis: [{ skin: C.skin[0], top: '#7fa6c9', mush: true, hat: 0 }, { skin: C.skin[3], top: '#e9e2cf', hat: 2, dup: '#ff8a1c', mush: true, beard: true }], gosht: [{ skin: C.skin[1], top: '#2fa39a', f: true, dup: '#fff3df', bring: 'gosht' }],
    dor: [{ skin: C.skin[3], top: '#3a3f4a', vest: '#22242c', hat: 0, mush: true, beard: true, bring: 'carton' }], inspector: [{ skin: C.skin[0], top: '#cfd8e6', vest: '#3d4a6b', mush: true }], milkman: [{ skin: C.skin[2], top: '#e9e2cf', hat: 2, dup: '#fff3df', mush: true, bring: 'cans' }],
    udhaar: [{ skin: C.skin[1], top: '#7d5a3a', hat: 1, beard: true, shawl: C.dred }], family: [{ skin: C.skin[0], top: '#7fa6c9', mush: true }, { skin: C.skin[2], top: '#5d8a62', f: true, dup: C.gold }, { skin: C.skin[1], top: C.pink, small: true }],
    vlogger: [{ skin: C.skin[2], top: '#8e5bd0', bring: 'phone' }, { skin: C.skin[0], top: '#e2a23b', f: true, dup: C.teal }], bus: [{ skin: C.skin[1], top: '#5d8a62', hat: 3, mush: true, bring: 'bag' }],
    wallet: [{ skin: C.skin[3], top: '#c98f4e', hat: 1, beard: true, bring: 'wallet' }], qawwal: [{ skin: C.skin[1], top: '#fffaf0', vest: '#8e2a3a', hat: 3, beard: true, bring: 'baja' }, { skin: C.skin[0], top: '#fffaf0', vest: '#8e2a3a', hat: 3, mush: true }, { skin: C.skin[3], top: '#fffaf0', vest: '#8e2a3a', hat: 3, beard: true, grey: true }],
  };
  let guests = [], asking = null;
  function stepGuests(dt) {
    const id = S.guest && GUESTS[S.guest] ? S.guest : null;
    if (id !== asking) { const here = asking === null && !guests.length && S.guestIn; for (const a of guests) a.out = true; if (id) GUESTS[id].forEach((look, i) => { const tx = G.x0 + G.hw - 21 - i * 11; guests.push({ look, lead: !i, id, x: here ? tx : W + 8 + (2 - i) * 11, y: G.line + 1 + i % 2 * 2, tx, dir: -1, walk: 0 }); }); asking = id; }
    for (const a of guests) { if (go(a, a.out ? W + 14 : a.tx, a.y, dt)) { a.dir = -1; a.gone = a.out; a.here = !a.out; } else a.here = false; } guests = guests.filter(a => !a.gone);
  }
  function guest(c, a) {
    const x = Math.round(a.x), y = a.y, d = a.dir, wet = wetOut() && !under(a.x) && a.look.bring !== 'moto' && !a.look.small ? cover(a.look, { reg: 1 }) : '', o = { dir: d, walk: a.walk, hold: wet && !a.look.bring ? 'stick' : '' }, B = (X, w) => d < 0 ? x - X - w + 1 : x + X; if (a.look.bring === 'moto') { const X = x + 7, Y = y + 1; g.save(); g.translate(X + 30, Y - 34); g.scale(-1, 1); road.moto(g, (i, j, w, h, k) => R(g, i, 34 + j, w, h, k), 34, '#1f8a4c'); g.restore(); Azadi.ride(TT(), X + 24, Y - 13, 2); }
    if (a.look.small) { c.save(); c.translate(x, y); c.scale(.72, .72); person(c, 0, 0, a.look, o); c.restore(); } else person(c, x, y, a.look, o);
    const b = a.look.bring; if (b === 'gosht') for (const X of a.here ? [x + 6, x + 13] : [B(-9, 6)]) { const Y = a.here ? y : y - 4; R(c, X + 1, Y - 9, 1, 2, '#dff0f6'); R(c, X + 4, Y - 9, 1, 2, '#dff0f6'); R(c, X, Y - 7, 6, 7, '#eef6fa'); R(c, X + 1, Y - 5, 4, 4, '#e8a0a8'); R(c, X + 5, Y - 6, 1, 6, '#b9cfd8'); } else if (b === 'carton') { const X = a.here ? x + 6 : B(-10, 9), Y = a.here ? y : y - 9; R(c, X, Y - 9, 11, 9, '#a8743c'); R(c, X, Y - 9, 11, 2, '#c99554'); R(c, X + 5, Y - 9, 1, 9, '#e0c08a'); R(c, X, Y - 9, 1, 9, '#8a5c2c'); for (const i of [2, 7]) { R(c, X + i, Y - 11, 3, 2, '#5ff0c0'); } } else if (b === 'cans') for (const X of a.here ? [x + 6, x + 12] : [B(-9, 6)]) { const Y = a.here ? y : y - 5; R(c, X, Y - 8, 6, 8, C.steel); R(c, X, Y - 8, 1, 8, '#aebbc3'); R(c, X + 1, Y - 10, 4, 2, C.dtin); R(c, X, Y - 5, 6, 1, C.dtin); }
    if (b === 'phone') { R(c, B(5, 3), y - 17, 3, 5, '#1c1226'); R(c, B(6, 1), y - 16, 1, 3, '#7fd0e8'); } if (b === 'bag') { R(c, B(-5, 4), y - 9, 4, 5, '#5a2d1c'); R(c, B(-5, 4), y - 9, 4, 1, '#8a5232'); } if (b === 'wallet') { R(c, B(5, 5), y - 10, 5, 3, '#5a2d1c'); R(c, B(6, 3), y - 11, 3, 1, '#77b045'); }
    if (b === 'baja') { const X = B(3, 9); R(c, X, y - 10, 9, 5, '#8a4a2c'); R(c, X, y - 10, 9, 1, '#fffaf0'); for (let i = 0; i < 4; i++) R(c, X + 1 + i * 2, y - 10, 1, 1, '#1c1226'); R(c, X, y - 7, 9, 1, C.gold); }
    if (wet) rainOver(c, x, y, d, wet, !a.look.bring); else if (wetOut() && under(a.x) && a.look.bring !== 'moto' && !a.look.small) { const what = cover(a.look, { reg: 1 }); (what === 'shopper' ? foldedBag : shutOne)(c, x - 10 * (d < 0 ? -1 : 1), y, what); } if (a.lead && a.here) { const Y = y - (wet ? 47 : 39) + (still.matches ? 0 : Math.floor(now * 2.5) % 2); R(c, x - 4, Y, 9, 9, '#1c1226'); R(c, x - 3, Y + 1, 7, 7, C.gold); R(c, x - 1, Y + 9, 3, 2, '#1c1226'); R(c, x, Y + 9, 1, 1, C.gold); R(c, x, Y + 2, 1, 3, '#1c1226'); R(c, x, Y + 6, 1, 1, '#1c1226'); }
  }

  // ---- the truck, facing right, x is its left side and y its wheels' ground line
  const PAINT = [[C.red, C.gold, C.teal, C.pink], ['#1f7f4a', C.gold, C.pink, C.red], ['#2456c7', C.gold, C.red, C.pink], ['#e0681a', '#ffe06b', C.dteal, C.red]];
  function truck(c, x, y, p, roll = 0) {
    x = Math.round(x); y = Math.round(y); c.fillStyle = 'rgba(28,18,38,.35)'; c.fillRect(x - 2, y - 1, 84, 3); const f = Math.floor(roll * 8) % 4;
    c.drawImage(sprite(['t', p % 4, f].join(), 90, 70, q => paintTruck(q, 4, 65, p, f / 8)), x - 4, y - 65);
    if (!still.matches) { const k = Math.floor(now * 3) % 9; if (k < 5) { const X = x + [9, 25, 41, 52, 66][k], Y = y - [30, 30, 30, 48, 49][k]; R(c, X - 1, Y, 3, 1, '#fff'); R(c, X, Y - 1, 1, 3, '#fff'); } }
  }
  function paintTruck(c, x, y, p, roll) {
    x = Math.round(x); y = Math.round(y); const [a, b, d, e] = PAINT[p % 4], da = mix(a, '#1c1226', .3), F = (i, j, w, h, k) => R(c, x + i, y + j, w, h, k);
    F(0, -42, 50, 32, a); F(0, -42, 50, 2, b); F(0, -12, 50, 2, b); F(0, -10, 78, 4, '#2c2733'); for (let i = 0; i < 8; i++) { F(1 + i * 6, -45, 4, 3, i % 2 ? d : e); F(2 + i * 6, -46, 2, 1, b); F(2 + i * 6, -44, 2, 1, C.white); } F(0, -40, 1, 28, da); F(48, -40, 2, 28, da);
    for (let i = 0; i < 3; i++) { const X = 2 + i * 16, col = [d, '#f8f0dc', e][i]; F(X, -38, 14, 17, b); F(X + 1, -37, 12, 15, col); if (i === 1) { F(X + 4, -33, 3, 7, C.blue); F(X + 6, -35, 2, 3, C.blue); F(X + 8, -34, 1, 1, b); F(X + 2, -28, 4, 4, C.green); F(X + 1, -26, 3, 3, C.teal); F(X + 2, -25, 1, 1, C.gold); F(X + 9, -26, 1, 3, C.green); flower(c, x + X + 8, y - 29, C.red, b); } else { flower(c, x + X + 2, y - 35, C.white, C.red); flower(c, x + X + 8, y - 35, b, C.red); F(X + 5, -32, 4, 4, C.white); F(X + 6, -31, 2, 2, C.red); flower(c, x + X + 2, y - 27, b, C.red); flower(c, x + X + 8, y - 27, C.white, C.red); } }
    band(c, x, y - 19, 50, b, C.white, d);
    // the taj, the crown over the cab
    F(46, -52, 27, 12, da); F(47, -51, 25, 8, d); F(46, -53, 27, 1, b); for (let i = 0; i < 5; i++) { F(48 + i * 5, -50, 3, 5, i % 2 ? b : C.pink); F(49 + i * 5, -49, 1, 3, C.white); F(47 + i * 5, -55, 3, 2, i % 2 ? C.pink : b); F(48 + i * 5, -56, 1, 1, C.white); } F(46, -43, 27, 2, b);
    F(50, -41, 20, 31, a); F(53, -38, 14, 11, '#233246'); F(54, -37, 12, 5, '#7fc3d8'); F(60, -38, 1, 11, da); F(56, -34, 6, 7, C.skin[1]); F(56, -34, 2, 7, '#8a5232'); F(55, -36, 7, 3, C.gold); F(55, -34, 7, 1, C.dgold); F(60, -31, 1, 2, C.ink); F(58, -29, 4, 1, '#20161c'); F(55, -28, 8, 1, C.white); F(54, -38, 12, 1, e); for (let i = 0; i < 5; i++) F(54 + i * 3, -37, 1, 2, i % 2 ? b : C.white);
    F(51, -25, 18, 2, b); F(52, -21, 16, 9, da); flower(c, x + 55, y - 18, b, C.white); flower(c, x + 61, y - 18, C.pink, b);
    F(70, -25, 9, 15, a); F(70, -25, 9, 2, b); F(77, -21, 2, 9, C.steel); F(75, -20, 2, 3, C.gold); F(70, -10, 11, 3, C.steel);
    for (let i = 0; i < 25; i++) F(2 + i * 3, -7 + (i % 2), 1, 3 + (i + Math.floor(roll * 6)) % 2, C.steel);
    for (const wx of [12, 28, 66]) { for (let j = -6; j <= 6; j++) { const q = Math.round(Math.sqrt(40 - j * j)); F(wx - q, -6 + j, q * 2, 1, '#1b1820'); } F(wx - 3, -9, 6, 6, b); F(wx - 2, -8, 4, 4, e); const m = Math.floor(roll * 8) % 2; F(wx - 1, m ? -9 : -7, 2, m ? 6 : 2, C.white); }
  }

  // ---- other traffic, going left on the far lane. The rest of what comes down this road is in rides.js.
  const road = Rides({ R, mix, oval, band, flower, C }), TRAIN = road.TRAIN, RIDES = {
    ...road.RIDES,
    rickshaw: { w: 40, h: 34, v: 34, paint(c) { const F = (x, y, w, h, k) => R(c, 3 + x, 34 + y, w, h, k); F(2, -24, 24, 4, '#2a2030'); F(4, -26, 19, 2, '#443650'); F(2, -20, 20, 14, '#0f8a5f'); F(2, -12, 32, 6, '#0f8a5f'); F(5, -19, 12, 8, '#241a2c'); F(8, -18, 5, 6, C.skin[0]); F(7, -20, 7, 3, C.pink); F(22, -21, 2, 10, '#e8c04a'); F(24, -20, 6, 8, '#a9dcea'); F(25, -19, 2, 4, '#fff'); F(30, -16, 4, 6, '#0f8a5f'); F(33, -12, 2, 3, '#fff3b0'); band(c, 5, 25, 20, C.gold, C.white, C.red); F(3, -5, 30, 2, C.gold); for (const X of [8, 29]) { oval(c, 3 + X, 30, 4, 4, '#1b1820'); oval(c, 3 + X, 30, 1, 1, C.steel); } } },
    bike: { w: 36, h: 34, v: 46, paint(c) { const F = (x, y, w, h, k) => R(c, 3 + x, 34 + y, w, h, k); for (const X of [5, 24]) { oval(c, 3 + X, 29, 5, 5, '#1b1820'); oval(c, 3 + X, 29, 3, 3, '#8a8494'); oval(c, 3 + X, 29, 1, 1, '#1b1820'); } F(6, -10, 16, 3, '#443650'); F(12, -13, 9, 4, C.red); F(13, -13, 6, 1, C.pink); F(2, -13, 11, 2, '#2a2030'); F(22, -17, 2, 10, C.steel); F(20, -18, 4, 1, '#2a2030'); F(25, -14, 2, 3, '#fff3b0'); F(12, -23, 7, 10, '#f3ead6'); F(12, -23, 2, 10, '#c9b99a'); F(17, -20, 5, 2, '#f3ead6'); F(15, -11, 3, 8, '#f3ead6'); F(13, -31, 7, 7, '#d8322e'); F(17, -29, 3, 3, C.skin[1]); F(4, -21, 7, 8, '#8e5bd0'); F(5, -29, 6, 7, C.skin[2]); F(3, -30, 6, 9, C.pink); F(0, -25, 4, 3, C.pink); F(9, -27, 1, 1, C.ink); F(6, -12, 5, 5, '#8e5bd0'); } },
    coaster: { w: 66, h: 40, v: 40, paint(c) { const F = (x, y, w, h, k) => R(c, 3 + x, 40 + y, w, h, k); F(0, -31, 58, 25, '#f6efe0'); F(0, -31, 58, 3, C.dteal); F(2, -34, 40, 3, C.lwood); for (const [X, k] of [[4, C.red], [13, C.blue], [22, C.gold], [31, C.green]]) F(X, -38, 8, 5, k); for (let i = 0; i < 5; i++) { F(3 + i * 9, -26, 7, 7, '#2d4456'); F(3 + i * 9, -26, 7, 2, '#86c6d8'); if (i % 2 === 0) F(5 + i * 9, -23, 4, 4, C.skin[i % 4]); } F(48, -27, 9, 10, '#86c6d8'); F(49, -26, 2, 6, '#fff'); band(c, 3, 23, 58, C.gold, C.pink, C.teal); F(0, -12, 58, 3, C.dteal); F(56, -11, 4, 3, '#fff3b0'); F(55, -7, 6, 2, C.steel); for (const X of [11, 47]) { oval(c, 3 + X, 35, 5, 5, '#1b1820'); oval(c, 3 + X, 35, 2, 2, C.steel); } } },
  };
  // ---- the town's day. S.hour counts from opening: 0 opening, about 4 noon, 7 to 8 sunset, 12 closing with lamps. S.dow is 0 for Peer.
  const praying = () => S.dow === 4 && S.hour > 3.95 && S.hour < 5, holy = id => !!S.holy && S.holy.id === id, shutters = () => S.hour === undefined ? 0 : holy('eid') || S.azha ? 1 : praying() ? 2 : S.dow === 6 || S.hour < 1 || S.hour > 9.6 ? 1 : 0;
  // Lalamusa is a railway junction. Four trains a day come past on the near side, where the picture is tall enough to show the line. Everybody hears them.
  const TRAINS = [1, 4.2, 7.05, 10.4], rails = () => G.road + 62, line = () => H >= G.road + 65; let train = null, trainKey = '';
  function stepTrain(dt) {
    if (S.phase === 'day' && !train) { const i = TRAINS.findIndex(t => S.hour >= t && S.hour < t + .3), k = S.dayKey + i; if (i >= 0 && k !== trainKey) { trainKey = k; train = { x: -90, n: 4 + i % 2, i }; if (S.horn) S.horn(); } }
    if (!train) return; train.x += 66 * dt; if (still.matches || !line()) { if (train.x - train.n * 79 > W + 90) train = null; return; }
    const y = rails() + 2, bob = i => Math.sin(now * 9 + i * 2) > .85 ? 1 : 0; for (let i = train.n; i > 0; i--) { const X = Math.round(train.x - i * 78), k = (i + train.i) % 6; if (X > -84 && X < W) g.drawImage(sprite('coach' + k, 80, 32, c => TRAIN.coach.paint(c, k)), X, y - 32 - bob(i)); }
    g.drawImage(sprite('engine', 82, 34, TRAIN.engine.paint), Math.round(train.x), y - 34 - bob(0)); if (train.x - train.n * 78 > W + 8) train = null;
  }
  // on the footpath across the road: children in uniform when school opens and closes, men in caps on their way to prayers
  const PUPILS = [0, 1, 2, 3, 1, 0].map((n, i) => ({ skin: C.skin[n], top: i % 2 ? '#7fa6c9' : '#fffaf0', shal: i % 2 ? '#fffaf0' : '#6d7886', f: i % 3 === 1, dup: '#fffaf0', hat: 0 })), PIOUS = [0, 1, 2, 3, 2, 1].map((n, i) => ({ skin: C.skin[n], top: ['#fffaf0', '#cfd8e6', '#e9e2cf', '#a9c4b4', '#fffaf0', '#c9b79a'][i], hat: 3, beard: i % 2 === 0, grey: i % 4 === 0, mush: i === 1 }));
  let path = [], nextPath = 1, drummed = '';
  function stepPath(dt) {
    if ((nextPath -= dt) < 0) {
      const h = S.phase === 'day' ? S.hour : -1, day = S.dow != null && S.dow < 5 && !S.holy && !S.azha && !S.azadi, home = S.dow === 4 ? 3.4 : 5, there = day && h >= 0 && h < .9, back = day && h > home - .1 && h < home + .8, to = S.azan || S.dow === 4 && h > 3.4 && h < 4.2, from = S.dow === 4 && h > 5 && h < 5.5; nextPath = 2 + Math.random() * 3;
      const n = lv() < 5 ? 0 : there || back ? 2 + (Math.random() * 3 | 0) : (to || from) && !praying() ? 1 + (Math.random() * 2 | 0) : 0, kid = there || back, d = there || !kid && to ? 1 : -1, v = kid ? 13 + Math.random() * 4 : 11 + Math.random() * 3, s = Math.random() * 6 | 0;
      if (S.phase === 'day' && holy('ramzan') && S.rh > 9.6 && S.rh < 11 && drummed !== S.dayKey) { drummed = S.dayKey; path.push({ drum: 1, x: -10, y: Math.min(G.road + 37, H - 5), d: 1, v: 13, w: 0 }); if (S.drum) S.drum(); }
      if (n && path.length < 9) for (let i = 0; i < n; i++) path.push({ k: (kid ? PUPILS : PIOUS)[(s + i) % 6], kid, bag: [C.pink, C.gold, C.teal, '#8e5bd0'][(s + i * 3) % 4], u: GAY[(s + i) % 6], x: (d > 0 ? -8 : W + 8) - d * i * 12, y: Math.min(G.road + 37, H - 5) + i % 2, d, v, w: i * .2 });
    }
    for (const a of path) { a.x += a.d * a.v * dt; a.w += dt; const wet = wetOut() && (a.kid ? a.u : cover(a.k, { reg: 1 })), o = { dir: a.d, walk: still.matches ? 0 : a.w, hold: wet ? 'stick' : '' }; if (a.drum) { dholi(g, Math.round(a.x), a.y); continue; } if (!a.kid) { person(g, a.x, a.y, a.k, o); if (wet) rainOver(g, a.x, a.y, a.d, wet, true); continue; } g.save(); g.translate(Math.round(a.x), a.y); g.scale(.75, .75); person(g, 0, 0, a.k, o); if (wet) rainOver(g, 0, 0, a.d, wet, true); g.restore(); const X = Math.round(a.x) - (a.d > 0 ? 6 : -3); R(g, X, a.y - 12, 4, 6, '#2a1a22'); R(g, X, a.y - 12, 4, 5, a.bag); R(g, X, a.y - 9, 4, 1, 'rgba(42,20,48,.35)'); }
    path = path.filter(a => a.x > -60 && a.x < W + 60);
  }
  // ---- Ramzan and Eid. The free table is laid across the road on a phone, beside the dhaba where the picture is wide, and in the yard where the picture is low.
  const TT = () => ({ R, oval, mix, g, now, moving: !still.matches, person, sprite, C }), tableAt = () => W > 230 ? [Math.max(4, G.x0 - 118), G.yard + 15, 100] : H >= G.road + 44 ? [6, G.road + 35, W - 12] : (x => [x, G.road - 9, (S.dish || S.baba ? thelaX() : W) - 4 - x, 1])(Math.round(G.x0 - 3 + 37 * (1 + Math.min(1, S.up.charpai | 0))));
  let sat = 0, tableDay = '';
  function dastarkhwan(p, dt) {
    const r = S.rh; if (r < 1.2 || r > 4) return; if (tableDay !== S.dayKey) { tableDay = S.dayKey; sat = r > 1.6 ? S.table : 0; }
    sat = r > 3.2 ? Math.max(0, sat - dt * 2) : r > 1.35 ? Math.min(S.table, r > 1.98 ? S.table : sat + dt * 1.2) : 0; Chand.table(TT(), p[0], p[1], S.table, Math.floor(sat), r < 2 ? 0 : Math.min(1, Math.max(.01, (r - 2) / .9)), p[2], p[3]);
  }
  function feastDay(dt) {
    if (S.wed || wedX !== null) stepWed(dt);
    if (S.phase === 'day' && S.tyohar && H >= G.road + 30) Basant.loot(TT(), W, Math.min(G.road + 38, H - 4));
    yard(); if (S.azha && S.phase === 'day' && S.hour > 3) plates();
    if (S.phase !== 'day' || !S.holy) return; const r = S.rh;
    if (S.table) { const p = tableAt(); if (p && p[1] > G.road) dastarkhwan(p, dt); }
    if (holy('chand') && r > 2.7 && r < 8) [.18, .47, .83].forEach((f, i) => { const x = Math.round(W * f), y = Math.min(G.road + 38, H - 4) - i % 2 * 2, k = PUPILS[i * 2], d = i % 2 ? -1 : 1; g.save(); g.translate(x, y); g.scale(.75, .75); person(g, 0, 0, KIDS[i], { dir: d, hold: 'sharbat0', raise: Math.sin(now * 2 + i * 2) > 0 }); g.restore(); });
    if (holy('eid')) { const q = now * 5 % 400, x = q < 200 ? q : 400 - q; Chand.balloons(TT(), Math.round(W / 2 - 60 + x * .6), Math.min(G.road + 37, H - 4), q < 200 ? 1 : -1, still.matches ? 0 : now); }
  }
  // ---- the mandi across the road, your own bakra on his peg, and on Bari Eid the plates that go from house to house. On a low picture the animals stand in the yard.
  let hopAt = -9; const verge = () => H >= G.road + 30, vergeY = () => Math.min(G.road + 37, H - 4), herdAt = () => { const l = [], y = verge() ? vergeY() : G.road - 3, x = verge() ? 10 : W > 230 ? Math.max(6, G.x0 - 74) : 5; for (const [k, id, haar] of [['pet', S.pet, 0], ['goat', S.goat, 1]]) if (id) l.push({ k, id, haar, x: x + l.length * 36, y }); return l; };
  const penAt = () => { const n = herdAt().length; return S.mandi && verge() ? { x0: 16 + n * 36, x1: W - 62, y: vergeY(), W } : null; };
  function yard() { const p = penAt(), T = TT(); if (p && S.mandi.here.length && p.x1 - p.x0 > 20) Bakra.mandi(T, { ...p, here: S.mandi.here, dark: night(S.t) }); if (verge()) for (const a of herdAt()) Bakra.mine(T, a.id, a.x, a.y, { haar: a.haar, hop: Math.max(0, Math.min(1, now - hopAt < .6 ? (now - hopAt) / .6 : 0)) }); }
  const mastAt = () => [G.x0 + G.hw + 5, G.base + 4, G.base - (S.up.hall ? 112 : 88)], stallAt = () => verge() ? [W - Azadi.SW - 8, vergeY()] : [W > 230 ? Math.max(4, G.x0 - 118) : 4, G.road - 3];
  function plates() { if (!verge() || still.matches) return; const span = W + 220; for (let i = 0; i < 2; i++) { const d = i ? -1 : 1, q = (now * (10 + i * 2) + i * 130) % span, X = Math.round(d > 0 ? q - 60 : W + 60 - q), y = vergeY() + i, k = i ? KIDS[0] : { skin: C.skin[1], top: '#fffaf0', shal: '#fffaf0', f: true, dup: '#2fa39a', hat: 0 }; g.save(); g.translate(X, y); if (i) g.scale(.8, .8); person(g, 0, 0, k, { dir: d, walk: now }); g.restore(); const x = X + (d > 0 ? 3 : -11), Y = y - (i ? 10 : 12); R(g, x - 1, Y - 1, 10, 4, '#2a1430'); R(g, x, Y, 8, 2, '#d5dee3'); R(g, x + 1, Y - 3, 6, 3, i ? '#ff8fb4' : '#ffd21a'); R(g, x + 1, Y - 3, 6, 1, '#fffaf0'); } }
  // ---- a wedding next door: the deg on its own fire in the yard, who carries it over, the girls with the mehndi, and the barat that dances in front of the dhaba
  let wedX = null, wedGone = '', wedWait = 0, wedStay = 0, ladX = null, ladDay = ''; const degAt = () => [G.x0 + G.hw - 5, G.front + 5], wedWide = () => S.wed && S.wed.n === 1 ? W > 170 ? 72 : 58 : W > 210 ? 178 : W > 150 ? 148 : 116, wedY = () => verge() ? vergeY() : Math.min(H - 3, G.road + 15);
  function stepWed(dt) {
    const w = S.phase === 'day' ? S.wed : null, n = w ? w.n : 0, h = w ? w.p : 0, wide = wedWide(), at = Math.max(16, Math.round((W - wide) / 2) + 8), on = n === 2 ? h >= .74 && h < .93 && wedGone !== S.dayKey : n === 1 && h >= .85 && h < .98 && (wedWait -= dt) <= 0;
    if (w && w.out && ladDay !== S.dayKey) { ladDay = S.dayKey; ladX = degAt()[0]; } if (ladX !== null) { ladX -= 21 * dt; if (still.matches || ladX < -40 || !w) ladX = null; else Shadi.lads(TT(), Math.round(ladX), G.front + 9); }
    if (!w) { wedX = null; return; } if (wedX === null) { if (!on) return; wedX = still.matches ? at : W + 14; } const T = TT(), y = wedY();
    if (n === 1) { if (!still.matches) wedX -= 15 * dt; Shadi.mehndi(T, Math.round(wedX), y, { walk: !still.matches, wide }); if (wedX < -wide - 20 || still.matches && !on) { wedX = null; wedWait = 22; } return; }
    // across the road there is room for them until night. Where there is none they dance in front of the dhaba for a little while, and go on.
    const was = wedX, stay = on && (verge() || wedStay < 24); if (was <= at) wedStay += dt; else wedStay = 0; if (!still.matches) wedX = stay && was > at ? Math.max(at, was - 17 * dt) : stay ? was : was - 17 * dt; else if (!on) { wedX = null; wedGone = S.dayKey; return; }
    if (was > at && wedX <= at && S.drum) S.drum(); Shadi.barat(T, Math.round(wedX), y, { walk: wedX !== was, wide }); if (wedX < -wide - 60) { wedX = null; wedGone = S.dayKey; }
  }
  function wedLights(dark) {
    if (S.wed.deg) { const [x, y] = degAt(); halo(x + 12, y - 4, 24, dark * .8); } if (wedX === null) return; const y = wedY(), X = Math.round(wedX);
    if (S.wed.n === 1) { for (let i = 0; i < 4; i++) halo(X + i * 15 - 6, y - 17, 11, dark * .45); return; } for (const q of Shadi.lamps(X, wedWide())) { halo(q, y - 40, 24, dark * .7); halo(q, y - 18, 46, dark * .34); R(g, q - 1, y - 43, 3, 4, '#fff6c8'); }
  }
  const hideAt = (x, y) => x > G.x0 - 12 && x < G.x0 + G.hw + 12 && y > G.base - (S.up.hall ? 112 : 78), azadi = late => { const T = TT(), wet = S.weather === 'rain', dark = night(S.t); Azadi.town(T, town.roofs(G.mosque), { dark, late, rain: wet, hide: hideAt }); if (late && dark > .4 && !wet) Azadi.sky(T, W, G.hz, hideAt); }, buntings = () => { const y = G.base - (S.up.hall ? 50 : 47), x1 = G.x0 + G.hw + 3; Azadi.jhandiyan(g, -4, y - 14, G.x0 - 2, y, 9, still.matches ? 1 : now); Azadi.jhandiyan(g, x1, y, W + 4, y - 12, 12, still.matches ? 1 : now, 1); if (night(S.t) > .3 && power()) for (let i = 0; i < 28; i++) { const x = G.x0 - 1 + i * 4, on = still.matches || Math.sin(now * 2.2 + (i % 2) * 3.1) > -.5; R(g, x, G.base - 46, 2, 1, on ? i % 2 ? '#7dffae' : '#ffffff' : '#4a5a6a'); if (on) { g.fillStyle = i % 2 ? 'rgba(80,255,150,.22)' : 'rgba(255,255,255,.16)'; g.fillRect(x - 1, G.base - 47, 4, 3); } } };
  const kites = late => Basant.town({ ...TT(), mini }, town.roofs(G.mosque), { W, hz: G.hz, dark: night(S.t), late, hide: (x, y) => x > G.x0 - 12 && x < G.x0 + G.hw + 12 && y > G.base - (S.up.hall ? 112 : 78) });
  const thelaMan = Thela.LOOK(C);
  const KIDS = [['#d0264e', 1], ['#fffaf0', 0], ['#8e5bd0', 1]].map(([top, f], i) => ({ skin: C.skin[i], top, f: !!f, dup: C.gold, hat: 0, shal: '#fffaf0' }));
  const halo = (x, y, r, k) => { const l = g.createRadialGradient(x, y, 1, x, y, r); l.addColorStop(0, `rgba(255,220,130,${k})`); l.addColorStop(1, 'rgba(255,220,130,0)'); g.fillStyle = l; g.fillRect(x - r, y - r, r * 2, r * 2); };
  function feastLights(dark) { const dr = path.find(a => a.drum); if (dr) { const x = Math.round(dr.x) + 9, y = dr.y - 9; halo(x, y, 20, .5); R(g, x - 1, y - 3, 3, 5, C.gold); R(g, x, y - 2, 1, 3, '#fffaf0'); R(g, x, y - 5, 1, 2, '#2a1430'); } if (S.phase === 'day' && holy('chand') && S.rh > 2.7 && S.rh < 8) [.18, .47, .83].forEach((f, i) => { const x = Math.round(W * f) + (i % 2 ? -7 : 7), y = Math.min(G.road + 38, H - 4) - i % 2 * 2 - (Math.sin(now * 2 + i * 2) > 0 ? 18 : 9); halo(x, y, 16, .55); Chand.sparks(TT(), x, y, i * 3); });
    if (G.mosque !== undefined) Chand.mosque(TT(), G.mosque, G.yard, dark); const y = G.base - 66; if (G.x0 > 14) Chand.wire(TT(), 0, y, G.x0 + 2, y + 6, dark); Chand.wire(TT(), G.x0 + G.hw + 2, y + 2, W, y - 6, dark); }
  let nextRide = 4;
  function stepTraffic(dt) {
    if ((nextRide -= dt) < 0 && !still.matches) { nextRide = (3 + Math.random() * 8) * (lv() < 2 ? 2.5 : lv() < 4 ? 1.6 : lv() < 6 ? 1.25 : 1) * (S.event === 'petrol' ? 3 : 1) * (praying() ? 4 : 1) * (S.hour > 9.5 ? 2 : 1); const k = road.pick({ lv: lv(), hour: S.hour || 0, dow: S.azadi ? 6 : S.dow ?? null, event: S.event, weather: S.weather, wed: S.wed ? S.wed.n : 0, town: S.town }); if (!traffic.length && !(S.guest === 'bus' && RIDES[k].v < 30)) traffic.push({ k, x: W + 4 }); }
    // the bus pulls up across the road for as long as its conductor is here
    if (S.guest === 'bus' && !traffic.some(v => v.stop) && traffic.every(v => v.x < (RIDES[v.k].v < 30 ? -20 : W - 80))) traffic.push({ k: 'coaster', x: S.guestIn && !traffic.length ? G.x0 + 20 : W + 4, stop: true });
    for (const v of traffic) { const d = RIDES[v.k], h = d.h + 2, y = G.road + 9 - h + 2, legs = d.legs ? Math.floor(v.x / 5) & 1 : 0, halt = v.stop && S.guest === 'bus' && v.x <= G.x0 + 20; if (!halt) v.x -= d.v * dt; g.save(); g.translate(Math.round(v.x) + d.w, 0); g.scale(-1, 1); g.fillStyle = 'rgba(28,18,38,.35)'; g.fillRect(3, G.road + 7, d.w - 6, 2); g.drawImage(sprite('v' + v.k + legs, d.w, h, c => d.paint(c, legs)), 0, y + (halt ? 0 : Math.floor(now * (d.legs ? 4 : 8)) % 2)); g.restore(); if (S.azadi) Azadi.ride(TT(), Math.round(v.x) + Math.round(d.w * (d.w > 44 ? .3 : .55)), y + (d.w > 44 ? 5 : 9), 3); } if (traffic[0] && traffic[0].x < -RIDES[traffic[0].k].w - 4) traffic.shift();
  }
  const cloudAt = [[.05, .16, 0, 1.6], [.42, .06, 1, 1.1], [.72, .24, 2, 2], [.95, .1, 0, 1.3]];
  function clouds() {
    if (S.weather === 'fog' || S.weather === 'dust') return; const wet = S.weather === 'rain', d = night(S.t), hi = wet ? mix('#93a5b8', '#1a2048', d * 1.5) : mix(mix('#ffffff', skyLow, .25), '#2b3070', d * 1.5), lo = wet ? mix('#6c8096', '#141a40', d * 1.5) : mix(hi, skyLow, .5), key = 'c' + hi + lo;
    const list = wet ? [...cloudAt, [.2, 0, 1, 1.5], [.55, .02, 2, 1.2], [.83, 0, 1, 1.7]] : S.weather === 'heat' ? cloudAt.slice(0, 1) : cloudAt;
    for (const [fx, fy, k, v] of list) { const c = kept.get(key + k) || (() => { const q = sheet(56, 22), x = q.getContext('2d'), B = [[[14, 13, 9, 6], [27, 10, 12, 8], [41, 14, 10, 5]], [[12, 14, 8, 4], [24, 11, 10, 6], [35, 14, 9, 4]], [[16, 14, 11, 5], [30, 12, 13, 7], [44, 15, 8, 4]]][k]; for (const [a, b, m, n] of B) oval(x, a, b + 1, m, n, lo); for (const [a, b, m, n] of B) oval(x, a, b - 1, m - 1, n - 1, hi); x.clearRect(0, 18, 56, 6); kept.set(key + k, q); return q; })(); g.drawImage(c, Math.round((fx * (W + 60) + now * v) % (W + 60)) - 58, Math.round(fy * G.hz)); }
    if (!wet && d < .2) for (let i = 0; i < 4; i++) { const x = (now * 9 + i * 9 + (i % 2) * 4) % (W + 160) - 30, y = G.hz * .34 + Math.abs(i - 1.5) * 4 + Math.sin(now + i) * 2, u = Math.floor(now * 4 + i) % 2; R(g, x - 2, y - u, 2, 1, '#4a4560'); R(g, x, y, 1, 1, '#4a4560'); R(g, x + 1, y - u, 2, 1, '#4a4560'); }
    // kites over the roofs on a dry day, each on a string from someone's house. On Basant they have a sky of their own.
    if (!wet && d < .3 && !S.tyohar && lv() >= 5) for (const [f, y0, a, b, q] of [[.6, .2, C.pink, C.gold, 0], [.3, .1, '#2f6fc4', '#fff8ec', 2], ...(Season.look(S.season).kites ? [[.12, .3, C.gold, C.red, 4], [.78, .06, C.green, C.gold, 1], [.46, .28, C.red, '#fff8ec', 5], [.9, .34, '#8e5bd0', C.pink, 3], [.2, .02, C.gold, C.green, 6]] : [])]) { const x = Math.round(W * f + Math.sin(now * .5 + q) * 7), y = Math.round(G.hz * y0 + 4 + Math.sin(now * .8 + q) * 3); for (let j = 0; j < 26; j++) R(g, x + 3 + j * .7 + Math.sin(j * .12 + now) * 2, y + 6 + j * 1.6, 1, 1, mix(skyLow, '#4a4560', .4)); for (let j = 0; j < 7; j++) { const w = j < 4 ? j : 6 - j; R(g, x + 3 - w, y + j, w + 1, 1, a); R(g, x + 4, y + j, w, 1, b); } R(g, x + 2, y + 7, 3, 1, a); }
  }
  // townspeople on the street behind, small because they are far away. More of them as the town wakes up.
  const folk = []; let nextFolk = 0;
  function street(dt) {
    const busy = { rain: .5, dust: .3, fog: .7 }[S.weather] || 1; if ((nextFolk -= dt) < 0) { nextFolk = (4 + Math.random() * 6) / busy; const h = S.phase === 'day' ? S.hour : 0, pray = S.azan || S.dow === 4 && h > 3.4 && h < 4.2, after = S.dow === 4 && h > 5 && h < 5.5;
      if (praying()) nextFolk = 12;
      else if ((pray || after) && folk.length < 8 && G.mosque !== undefined) { nextFolk = 1 + Math.random() * 1.5; const m = G.mosque + 23, r = Math.random() < .5, k = { ...look(Math.random() * 1e6 | 0), f: false, hat: 3 }; folk.push(pray ? { x: r ? W + 6 : -6, v: r ? -10 : 10, to: m, k, id: ids++ } : { x: m, v: r ? -10 : 10, k, id: ids++ }); }
      else if (folk.length < (lv() < 2 ? 0 : lv() < 5 ? lv() - 1 : 1 + S.ch + (holy('chand') && S.rh > 2.6 || holy('eid') || S.tyohar || S.azadi || S.azha || S.mandi ? 4 : 0))) { const r = Math.random() < .5; folk.push({ x: r ? W + 6 : -6, v: (r ? -1 : 1) * (7 + Math.random() * 5), k: (q => S.azadi ? Azadi.wear(look(q), q) : look(q))(Math.random() * 1e6 | 0), kid: Math.random() < (S.azadi ? .4 : .25), id: ids++ }); } }
    for (const f of folk) {
      f.x += f.v * dt; const s = still.matches ? 0 : Math.floor(now * 5 + f.id) % 2, h = f.kid ? 3 : 0, k = f.k, sp = sprite(['f', f.id, s].join(), 11, 19, q => { const F = (a, b, m, n, z) => R(q, 5 + a, 17 + b, m, n, z), top = -14 + h; F(-1, top, 3, 3, k.skin); F(-1, top - 1, 3, 1, k.f ? k.dup : k.hat === 3 ? '#fffaf0' : k.hat ? k.dup : '#2a1a22'); if (k.f) F(-2, top, 1, 6, k.dup); F(1, top + 1, 1, 1, '#2a1a22'); F(-2, top + 3, 5, k.f ? 7 - h : 6 - h, k.top); F(-2, top + 3, 1, 5 - h, mix(k.top, '#2a1450', .3)); const y = top + (k.f ? 10 : 9) - h; F(-1 - s, y, 1, -y - 0, k.shal || '#cfc4b0'); F(1 + s, y, 1, -y - 0, k.shal || '#e2d8c4'); }, '#5a3c3c');
      g.save(); g.translate(Math.round(f.x), 0); if (f.v < 0) g.scale(-1, 1); g.drawImage(sp, -5, G.yard + 3 - 17); if (wetOut()) { const y = G.yard + 3, t = f.id % 5; if (t > 3) R(g, -2, y - 16 + h, 5, 2, '#dcecf4'); else { R(g, 3, y - 16 + h, 1, 9, '#4a3a44'); chhatri(g, 1, y - 21 + h, (k.f || f.kid ? GAY : CHHATRI)[f.id % 6], 1); } } g.restore();
    } for (let i = folk.length; i--;) { const f = folk[i]; if (f.x < -30 || f.x > W + 30 || f.to !== undefined && Math.abs(f.x - f.to) < 2) folk.splice(i, 1); }
  }
  // the azan: soft rings from the loudspeakers on both minarets, and the pigeons going up
  function azan() {
    if (G.mosque === undefined) return; const b = G.yard - 59; for (const i of [2, 42]) for (let j = 0; j < 2; j++) { const q = (now * .7 + j * .5) % 1, r = 4 + q * 9; g.fillStyle = `rgba(255,250,235,${.75 * (1 - q)})`; for (let a = -3; a <= 3; a++) for (const s of [-1, 1]) g.fillRect(Math.round(G.mosque + i + s * r * Math.cos(a * .22)), Math.round(b + r * Math.sin(a * .22)), 1, 1); }
    if (!still.matches) for (let i = 0; i < 7; i++) { const q = (now * .16 + i * .13) % 1, x = Math.round(G.mosque + 22 + Math.sin(i * 2.3 + q * 5) * (8 + q * 26)), y = Math.round(G.yard - 50 - q * 40 - i % 3 * 4), u = Math.floor(now * 8 + i) % 2; R(g, x - 1, y - u, 1, 1, '#f4efe6'); R(g, x, y, 1, 1, '#8d8796'); R(g, x + 1, y - u, 1, 1, '#f4efe6'); }
  }
  function dog(c, x, y) { const w = Math.floor(now * 5) % 2 && Math.floor(now / 3) % 2; c.fillStyle = 'rgba(42,20,48,.28)'; c.fillRect(x - 1, y - 1, 20, 2); c.drawImage(sprite('dog' + w, 26, 16, q => { const F = (a, b, m, n, k) => R(q, a, 14 + b, m, n, k); F(5, -7, 12, 6, '#c98a4c'); F(4, -5, 3, 4, '#c98a4c'); F(5, -2, 13, 2, '#e8c08c'); F(15, -9, 6, 6, '#d99a5a'); F(20, -7, 3, 3, '#e8c08c'); F(22, -7, 1, 1, C.ink); F(15, -10, 2, 4, '#8a5628'); F(18, -7, 2, 1, C.ink); F(17, -2, 5, 1, '#e8c08c'); if (w) F(2, -9, 2, 5, '#c98a4c'); else F(1, -4, 4, 2, '#c98a4c'); }), x - 2, y - 14); }
  function hen(c, x, y, k) { const p = Math.floor(now * 2 + k * 1.7) % 4 === 0; c.drawImage(sprite('hen' + k % 2 + p, 16, 14, q => { const F = (a, b, m, n, z) => R(q, a, 12 + b, m, n, z), col = k % 2 ? '#fff3df' : '#b4532a'; F(3, -7, 7, 4, col); F(2, -9, 2, 4, k % 2 ? '#d8c8b0' : '#2f4a3a'); F(4, -3, 4, 1, col); F(5, -2, 1, 2, C.gold); if (p) { F(9, -5, 3, 3, col); F(12, -3, 1, 1, C.gold); F(10, -6, 2, 1, C.red); } else { F(8, -10, 3, 4, col); F(11, -9, 2, 1, C.gold); F(8, -11, 3, 1, C.red); F(10, -9, 1, 1, C.ink); } }), Math.round(x) - 2, y - 12); }

  // ---- the dhaba itself
  // The bazaar shop next door, open from the first day. This is where everything is bought.
  const storeX = () => G.x0 + G.hw + G.ax + (W > 230 ? 5 : 4);
  function market(c) {
    const x = storeX(), b = G.base - 1;
    R(c, x + 1, b, 46, 3, 'rgba(42,20,48,.3)');
    c.drawImage(sprite('market', 50, 60, q => {
      const F = (a, y, w, h, col) => R(q, 2 + a, 58 + y, w, h, col);
      F(0, -38, 44, 38, '#b9583c'); for (let j = 0; j < 12; j++) for (let i = 0; i < 6; i++) { const X = i * 8 - j % 2 * 4, l = Math.max(0, X), r = Math.min(44, X + 7); if (r > l) F(l, -36 + j * 3, r - l, 2, (i * 5 + j * 3) % 7 < 2 ? '#d97b55' : '#c8674a'); }
      F(0, -3, 44, 3, '#7d3a28'); F(-2, -41, 48, 3, '#e8d9bd'); F(-2, -39, 48, 1, '#b7a383');
      F(30, -50, 11, 9, C.blue); F(30, -50, 3, 9, '#5b8cf0'); F(32, -52, 7, 2, '#2450ae'); F(30, -47, 11, 1, '#2450ae'); F(4, -44, 9, 3, '#d9c39a'); F(6, -46, 8, 2, '#c9ae80');
      F(2, -38, 40, 10, C.dgreen); F(2, -38, 40, 1, C.gold); F(2, -29, 40, 1, C.gold); const X = 2 + 22 - (textWidth('MARKET') >> 1); text(q, 'MARKET', X, 58 - 37, C.gold);
      // packets and tins on the wall behind the shopkeeper
      F(4, -28, 36, 28, '#3a2430'); F(5, -27, 34, 27, '#7a4f48'); F(5, -19, 34, 1, C.lwood); F(5, -18, 34, 1, '#4a2c34');
      [C.red, C.gold, '#8fb0d4', C.green, C.pink, '#fff3df', C.gold, C.blue, C.red].forEach((k, i) => { F(6 + i * 4 - (i > 7), -23 + i % 2, 3, 4 - i % 2, k); F(6 + i * 4 - (i > 7), -23 + i % 2, 1, 1, '#ffffff'); });
    }), x - 2, b - 58);
    c.save(); c.beginPath(); c.rect(x + 4, b - 24, 36, 16); c.clip(); person(c, x + 20, b + 1, KEEPER, { dir: -1 }); c.restore();
    c.drawImage(sprite('marketfront', 54, 40, q => {
      const F = (a, y, w, h, col) => R(q, 4 + a, 34 + y, w, h, col);
      for (let i = 0; i < 46; i++) { const k = Math.floor(i / 4) % 2, l = 5 + (i % 4 && i % 4 < 3 ? 1 : 0); F(i - 1, -28, 1, l, k ? '#fff3df' : '#1f9a4c'); F(i - 1, -28, 1, 1, k ? '#ffffff' : '#4cc074'); F(i - 1, -24, 1, 1, k ? '#dcc9ac' : '#157a3a'); }
      // the counter and its scales
      F(4, -10, 36, 10, '#9a6230'); F(4, -11, 36, 2, C.lwood); F(4, -11, 36, 1, '#e0a868'); for (let i = 0; i < 4; i++) F(12 + i * 8, -8, 1, 8, '#6e4420');
      F(32, -16, 1, 5, C.dtin); F(28, -16, 9, 1, C.steel); F(27, -14, 4, 1, C.gold); F(34, -13, 4, 1, C.gold); F(31, -11, 3, 1, C.dtin);
      // sacks with the top rolled back, milk cans and a crate of nimbu, out in front where people can see them
      [['#d9c39a', '#f7e9c6', 10], ['#e6ecef', '#ffffff', 18], ['#cfa650', '#f8d878', 26]].forEach(([a, h, X]) => { F(X, -6, 8, 8, a); F(X, -6, 1, 8, mix(a, '#ffffff', .4)); F(X + 7, -6, 1, 8, mix(a, '#2a1430', .3)); F(X - 0, -7, 8, 1, mix(a, '#2a1430', .22)); F(X + 1, -8, 6, 1, h); F(X + 2, -9, 4, 1, h); F(X + 2, -2, 4, 2, mix(a, '#2a1430', .25)); });
      for (const X of [0, 5]) { F(X, -6, 4, 8, C.steel); F(X, -6, 1, 8, '#ffffff'); F(X + 1, -8, 2, 2, '#aebbc3'); F(X, -3, 4, 1, '#8d9da7'); }
      F(35, -4, 10, 6, C.lwood); F(35, -4, 10, 1, '#e0a868'); F(35, -1, 10, 1, C.dwood); F(36, -6, 8, 2, '#f4d13a'); F(37, -7, 5, 1, '#f4d13a'); F(37, -6, 1, 1, '#fff6a8'); F(41, -7, 1, 1, '#fff6a8'); F(40, -5, 1, 1, '#d9b01e');
    }), x - 4, b - 34);
  }
  // The pantry leans on the side of the dhaba and is painted like it. What stands on its shelves follows the real stock,
  // so an empty shelf here is an empty shelf in the kitchen. Milk and the like stand here only when the fridge has no space.
  function pantry(c) {
    const x = G.x0 + G.hw - 4, b = G.base, n = S.shelf || {}, [wall, hi, lo] = decor.FAR.wall[S.deco.wall || 'feroza'], jars = (S.spice || []).slice(0, 6), key = ['pantry', S.deco.wall, ...['milk', 'gur', 'dahi', 'patti', 'sugar', 'atta', 'besan', 'rusk', 'nimbu', 'qeema'].map(g => n[g] | 0), ...jars].join();
    R(c, x + 2, b, 24, 3, 'rgba(42,20,48,.3)');
    c.drawImage(sprite(key, 30, 56, q => {
      const F = (a, y, w, h, col) => R(q, 2 + a, 53 + y, w, h, col), dim = k => mix(k, '#2a1430', .5);
      F(0, -43, 22, 43, dim(wall)); for (let j = 0; j < 10; j++) for (let i = 0; i < 4; i++) { const X = i * 7 - j % 2 * 3, l = Math.max(0, X), r = Math.min(19, X + 6); if (r > l) F(l, -42 + j * 4, r - l, 3, dim((i * 7 + j * 5) % 9 < 2 ? hi : (i + j * 3) % 7 < 2 ? lo : wall)); }
      for (const y of [-29, -16]) { F(0, y, 19, 2, C.lwood); F(0, y, 19, 1, '#e0a868'); F(0, y + 2, 19, 1, 'rgba(20,10,40,.45)'); } F(0, -2, 19, 2, C.dwood);
      const pile = (g, X, y, w, h, col, tag) => { for (let i = 0; i < (n[g] | 0); i++) { const Y = y - (i + 1) * h; F(X, Y, w, h, col); F(X, Y, w, 1, mix(col, '#ffffff', .45)); F(X, Y + h - 1, w, 1, mix(col, '#2a1430', .3)); if (tag) F(X + (w >> 1) - 1, Y + 1, 2, Math.max(1, h - 2), tag); } };
      pile('patti', 1, -29, 5, 3, '#3f8a4c', C.gold); pile('rusk', 7, -29, 5, 3, '#e8b878', C.red); pile('gur', 13, -29, 5, 2, '#c47a2c');
      const cold = ['milk', 'dahi', 'nimbu', 'qeema'].some(g => n[g]);
      if (cold) { for (let i = 0; i < Math.min(2, n.milk | 0); i++) { F(1 + i * 4, -24, 3, 8, C.steel); F(1 + i * 4, -24, 1, 8, '#ffffff'); F(1 + i * 4, -25, 3, 1, '#7d8d97'); } if (n.milk > 2) { F(3, -27, 3, 3, C.steel); F(3, -27, 1, 3, '#ffffff'); } for (let i = 0; i < (n.dahi | 0); i++) { F(9, -19 - i * 3, 4, 3, '#cf6b3c'); F(9, -19 - i * 3, 4, 1, '#ffffff'); } if (n.nimbu) { F(14, -17 - n.nimbu, 4, 1 + n.nimbu, '#f4d13a'); F(14, -17 - n.nimbu, 1, 1, '#fff6a8'); } if (n.qeema) { F(14, -23, 4, 2, '#b8433c'); F(14, -23, 1, 2, '#ffb0a0'); } }
      else if (jars.length) jars.forEach((k, i) => { F(1 + i * 3, -21, 2, 5, JAR[k] || C.gold); F(1 + i * 3, -22, 2, 1, C.steel); }); else { F(2, -18, 7, 2, C.steel); F(3, -20, 5, 2, C.steel); F(3, -20, 5, 1, '#ffffff'); F(12, -20, 5, 4, C.steel); F(12, -20, 1, 4, '#ffffff'); }
      pile('sugar', 1, -2, 6, 4, '#e6ecef', C.blue); pile('atta', 7, -2, 6, 4, '#e6d2a4', C.red); pile('besan', 13, -2, 5, 4, '#e0b040', C.green);
      // the outer post, painted like the ones on the dhaba, and a tin roof that slopes away from it
      F(19, -43, 3, 43, C.red); for (let y = 0; y < 42; y += 6) { F(19, -43 + y, 3, 2, C.gold); F(20, -40 + y, 1, 1, C.white); }
      for (let i = 0; i < 25; i++) { const y = -48 + Math.round(i * .2), r = i * 13 % 37 < 4; F(i, y, 1, 6, i % 4 < 2 ? r ? '#b98a6a' : '#b4c4cc' : r ? '#8a5a40' : '#74879a'); F(i, y, 1, 1, '#e6eef2'); F(i, y + 5, 1, 1, '#5a6a78'); }
    }), x - 2, b - 53);
  }
  // The price slate, black with chalk on it: what a cup costs today, and a chalk line for every other dish. A dish that has run out is rubbed off.
  // At first it is a small one on the counter. The big one, bought later, stands out by the road.
  const big = () => S.up.slate >= 2, slateX = () => storeX() - 13, slateY = () => G.base + 12, deskX = () => G.x0 + G.hw - 20, deskY = () => G.base - 13;
  function deskSlate(c) {
    const x = deskX(), y = deskY(), list = S.slate || []; if (!list.length) return;
    c.drawImage(sprite('desk' + JSON.stringify(list), 17, 14, q => {
      const F = (a, d, w, h, col) => R(q, a, d, w, h, col), [first, ...more] = list, p = String(first[1]), ink = first[2] ? '#7a7f86' : '#f4f2ea';
      F(0, 0, 17, 13, C.lwood); F(0, 0, 17, 1, '#e0a868'); F(0, 12, 17, 1, C.dwood); F(1, 1, 15, 11, '#141519'); F(3, 13, 2, 1, C.dwood); F(12, 13, 2, 1, C.dwood);
      F(3, 2, 2, 1, ink); F(6, 2, 3, 1, ink); F(10, 2, 1, 1, ink); F(12, 2, 2, 1, ink); mini(q, p, 8 - (mini.width(p) >> 1), 4, ink);
      more.slice(0, 2).forEach(([, , out], i) => { F(3 + i * 7, 10, 4, 1, out ? '#55595f' : '#b9bcc2'); });
    }), x, y - 13);
  }
  function slate(c) {
    const x = slateX(), y = slateY(), list = S.slate || []; if (!list.length) return;
    R(c, x + 1, y - 1, 21, 3, 'rgba(42,20,48,.3)');
    c.drawImage(sprite('slate' + JSON.stringify(list), 26, 32, q => {
      const F = (a, d, w, h, col) => R(q, 2 + a, 30 + d, w, h, col), [first, ...more] = list, p = String(first[1]);
      for (const a of [2, 18]) { F(a, -5, 2, 5, C.dwood); F(a, -5, 1, 5, C.wood); } F(0, -28, 22, 24, C.lwood); F(0, -28, 22, 1, '#e0a868'); F(0, -5, 22, 1, C.dwood); F(2, -26, 18, 20, '#141519'); F(2, -26, 18, 1, '#0a0b0e'); F(4, -9, 6, 1, '#33363c');
      const cx = 11 - (mini.width('CHAI') >> 1), px = 11 - (mini.width(p) >> 1); mini(q, 'CHAI', 2 + cx, 30 - 25, first[2] ? '#7a7f86' : '#f4f2ea'); mini(q, p, 2 + px, 30 - 18, first[2] ? '#7a7f86' : C.gold);
      more.slice(0, 4).forEach(([k, , out], i) => { const a = 3 + i % 2 * 9, d = -11 + (i >> 1) * 2; F(a, d, 6 - i % 2, 1, out ? '#55595f' : ['#ffd6a8', '#f4f2ea', '#bfe3df', '#ffc7d8'][i]); if (!out) F(a + 7 - i % 2, d, 1, 1, C.gold); });
    }), x - 2, y - 30);
  }
  const JAR = { elaichi: '#7fae4a', adrak: '#d9b27a', pudina: '#2f9a55', dalcheeni: '#a0522d', malai: '#fff3df', zafran: '#e8601c' };
  // Who is in a family: both parents, then the children, and a grandparent when there are five or more. The same family always looks the same.
  const kin = new Map(); function family(id, n) {
    const key = id + '.' + n; if (kin.has(key)) return kin.get(key); if (kin.size > 60) kin.clear(); const q = Sim.rng(id * 7919 + 13), of = l => l[q() * l.length | 0];
    const list = [{ skin: of(C.skin), top: of(KURTA), mush: q() < .7, beard: q() < .3, vest: q() < .4 && of(['#4a3550', '#5a3a24', '#26485a']) }, { skin: of(C.skin), top: of(['#5d8a62', '#8e5bd0', '#2d8f8b', '#b8486a']), f: true, dup: of([C.pink, C.gold, C.teal, '#fff3df']) }];
    for (let i = 2; i < n; i++) list.push(i === 4 ? { skin: of(C.skin), top: '#e9e2cf', f: true, dup: '#fff8ec', grey: true } : { skin: of(C.skin), top: of([C.pink, C.gold, '#7fd0e8', C.red, '#77b045']), small: true, ...(q() < .4 && { f: true, dup: of([C.gold, C.teal]) }) });
    kin.set(key, list); return list;
  }
  // The family hall: a floor on top of the dhaba with four windows, a table in each. Families go up by the stairs on the left, which are covered at the top.
  function stairs(c) {
    const X = G.x0 - 13, b = G.base; R(c, X - 1, b, 14, 3, 'rgba(42,20,48,.3)'); for (let j = 0; j < 11; j++) { const y = b - 4 - j * 4; R(c, X, y, 11, 4, j % 2 ? '#7d5a40' : '#8a6448'); R(c, X, y, 11, 1, '#d9b98c'); R(c, X, y + 3, 11, 1, '#4a2f28'); }
    for (const q of [X - 1, X + 11]) { R(c, q, b - 46, 1, 47, C.red); for (let y = 0; y < 44; y += 6) R(c, q, b - 44 + y, 1, 2, C.gold); }
    for (const a of actors) if (a.st === 'climb' || a.st === 'down') { c.save(); c.beginPath(); c.rect(0, b - 47, W, H); c.clip(); soul(c, a); c.restore(); }
  }
  const climbs = a => a.st === 'climb' || a.st === 'down', shares = a => !!a.fam && a.fam.indexOf(a) % 2 === 1 && !a.look.small;
  const soul = (c, a, y = a.y, o = { dir: a.dir, walk: a.walk, sit: a.sit, hold: a.hold, raise: a.raise }) => {
    const what = wetOut() && !climbs(a) && !shares(a) ? cover(a.look, { trucker: a.v && a.v.trucker, reg: a.reg }) : '', up = what && !under(a.x), free = !a.hold; if (up && free && what !== 'shopper') o.hold = 'stick'; body(c, a, y, o); if (!what) return;
    const s = a.look.small ? .72 : 1; c.save(); c.translate(Math.round(a.x), Math.round(y)); c.scale(s, s); const d = a.dir < 0 ? -1 : 1; if (up) rainOver(c, 0, 0, a.dir, what, free); else (what === 'shopper' ? foldedBag : shutOne)(c, a.sit ? -11 : -10 * d, a.sit ? 1 : 0, what, a.sit ? 3 : 0); c.restore();
  };
  const body = (c, a, y, o) => { if (!a.look.small) { person(c, a.x, y, a.look, o); if (a.v && a.v.flag && a.st === 'out' && S.azadi) Azadi.hand(TT(), Math.round(a.x), Math.round(y), a.dir); return; } c.save(); c.translate(Math.round(a.x), Math.round(y)); c.scale(.72, .72); person(c, 0, 0, a.look, o); c.restore(); };
  function storey(c, ry) {
    const { x0, hw: w } = G, [wall, hi, lo, edge] = decor.FAR.wall[S.deco.wall || 'feroza'], lit = lamps(), dark = night(S.t) > .25, y = ry - 38; if (!S.up.tarp) for (let i = 0; i < 13; i++) { R(c, x0 - 15 + i, ry + 1, 1, 6, i % 4 < 2 ? '#b4c4cc' : '#74879a'); R(c, x0 - 15 + i, ry + 1, 1, 1, '#e6eef2'); }
    R(c, x0 + 2, y, w - 4, 37, wall); for (let j = 0; j < 9; j++) for (let x = x0 + 6 - j % 2 * 5; x < x0 + w - 6; x += 10) { const X = Math.max(x, x0 + 6), Q = Math.min(9, x + 9 - X, x0 + w - 6 - X); if (Q > 0) { R(c, X, y + 1 + j * 4, Q, 3, (x * 5 + j * 7) % 11 < 2 ? hi : (x + j * 3) % 7 < 2 ? lo : wall); R(c, X, y + 1 + j * 4, Q, 1, edge); } }
    for (const X of [x0 + 2, x0 + w - 6]) { R(c, X, y, 4, 37, C.red); for (let j = 0; j < 36; j += 6) { R(c, X, y + j, 4, 2, C.gold); R(c, X + 1, y + 3 + j, 2, 1, C.white); } }
    for (let i = 0; i < 4; i++) {
      const X = x0 + 10 + i * 22, Y = y + 5, fam = (S.hall || [])[i], col = [C.pink, C.gold, '#77b045', C.pink][i]; R(c, X - 1, Y + 1, 20, 17, C.dwood); R(c, X, Y, 18, 17, C.dwood);
      const back = !dark ? '#6d5148' : lit ? '#e8a850' : '#5a3a34'; R(c, X + 1, Y + 2, 16, 14, back); R(c, X + 2, Y + 1, 14, 1, back); R(c, X + 1, Y + 2, 16, 3, mix(back, '#fff0c0', dark && lit ? .5 : .12));
      if (fam) { const who = family(fam.id, fam.n).slice(0, 4), at = [3, 10, 7, 13]; [0, 1, 3, 2].forEach(k => { const p = who[k]; if (!p) return; const bob = still.matches ? 0 : Math.sin(now * (.9 + k * .23) + fam.id + k * 2) > .75 ? 1 : 0, small = p.small ? 3 : 0, hx = X + at[k], hy = Y + 5 + small - bob; R(c, hx - 1, hy + 4, 6, 9 - small + bob, p.top); R(c, hx, hy, 4, 4, p.skin); if (p.f) { R(c, hx - 1, hy - 1, 6, 2, p.dup); R(c, hx - 1, hy, 1, 6, p.dup); R(c, hx + 4, hy, 1, 6, p.dup); } else R(c, hx, hy - 1, 4, 2, '#2a1a22'); R(c, hx + (k % 2 ? 0 : 2), hy + 2, 1, 1, C.ink); }); }
      R(c, X + 1, Y + 14, 16, 2, C.lwood); R(c, X + 1, Y + 14, 16, 1, '#e0a868'); if (fam) { R(c, X + 4, Y + 13, 4, 1, '#fff8ec'); R(c, X + 5, Y + 12, 2, 1, '#e0a650'); R(c, X + 9, Y + 12, 1, 2, C.tea); R(c, X + 12, Y + 12, 1, 2, C.tea); }
      for (const [q, k] of [[X + 1, 0], [X + 15, 1]]) { R(c, q, Y + 2, 2, 9, col); R(c, q + (k ? 1 : 0), Y + 2, 1, 11, mix(col, '#2a1450', .25)); } for (let j = 0; j < 16; j += 2) R(c, X + 1 + j, Y + 1 + (j % 4 ? 0 : 1), 2, 2, j % 4 ? col : mix(col, '#ffffff', .35));
      R(c, X - 1, Y + 16, 20, 2, C.gold); R(c, X - 1, Y + 17, 20, 1, C.dgold);
    }
    // the chimney of the stove upstairs
    R(c, x0 + 4, y - 13, 5, 9, '#9a5a3c'); R(c, x0 + 4, y - 13, 1, 9, '#c07a52'); R(c, x0 + 3, y - 14, 7, 2, '#6b3c2a'); if (S.phase === 'day' && !still.matches) for (let i = 0; i < 3; i++) { const k = (now * .22 + i / 3) % 1; c.globalAlpha = (1 - k) * .4; R(c, x0 + 5 + Math.sin(k * 5 + i) * 2 - k * 4, y - 17 - k * 16, 2 + k * 3, 2, '#fff3e0'); c.globalAlpha = 1; }
    // the roof slab with its painted edge
    R(c, x0 - 1, y - 5, w + 2, 6, '#c9b79a'); R(c, x0 - 1, y - 5, w + 2, 1, '#f3e6c8'); R(c, x0 - 1, y, w + 2, 1, '#7a6858'); for (let i = 0; i < w; i += 5) { R(c, x0 + i, y - 3, 3, 2, [C.red, C.teal, C.pink, C.dgold][i / 5 % 4]); R(c, x0 + i + 1, y - 3, 1, 1, C.white); }
  }
  // The tarp: tied to the tin roof, held up by two bamboos at the edge of the road, as long as the row of charpais under it
  const OPEN = { rain: 1, heat: 1, dust: 1 }, shelter = () => !!S.up.tarp && !!OPEN[S.weather], shade = () => S.up.tarp ? [G.x0 - 12, G.x0 - 8 + 37 * Math.min(3, 1 + (S.up.charpai | 0))] : null, under = (x, m = 0) => { const q = shade(); return !!q && x >= q[0] + m && x < q[1] - m; };
  const lip = x => { const [a, z] = shade(), bays = Math.max(1, Math.round((z - a) / 38)); return G.base - 42 + Math.round(Math.sin((x - a) / (z - a) * bays % 1 * Math.PI) * 1.4); };
  function tarp(c) {
    const [a, z] = shade(), top = G.base - 49; for (let x = a; x < z; x++) {
      const i = x - a, y = lip(x), col = Math.floor(i / 6) % 2 ? '#fff3df' : '#2f66d8', q = i % 6; R(c, x, top, 1, y - top, col); R(c, x, top, 1, 1, mix(col, '#ffffff', .5)); R(c, x, top + 1, 1, 1, mix(col, '#2a1450', .12)); R(c, x, y - 1, 1, 1, mix(col, '#ffffff', .35)); R(c, x, y, 1, 1, mix(col, '#2a1450', .3)); if (q > 0 && q < 5) R(c, x, y + 1, 1, q > 1 && q < 4 ? 3 : 2, mix(col, '#2a1450', .14));
    }
  }
  const bamboo = (c, x) => { const y = lip(x), z = G.front + 2; R(c, x - 2, z - 1, 6, 2, 'rgba(42,20,48,.3)'); R(c, x, y, 2, z - y, '#c99a52'); R(c, x + 1, y, 1, z - y, '#9a6a34'); for (let j = y + 7; j < z; j += 9) R(c, x, j, 2, 1, '#7d5228'); R(c, x - 1, y, 4, 2, '#fff3df'); };
  // in the sun a patch of shade, in the rain a patch of ground that stays dry
  const patch = c => { const [a, z] = shade(), y = G.base + 4, h = G.front - y + 1, wet = S.weather === 'rain'; if (night(S.t) > .3 && !wet) return; for (let j = 0; j < h; j++) { const e = (j * 5) % 3; R(c, a + e, y + j, z - a - e * 2, 1, wet ? '#a06a42' : S.weather === 'fog' ? 'rgba(42,20,48,.08)' : 'rgba(42,20,48,.2)'); } if (wet) for (let i = 0; i < 26; i++) R(c, a + 4 + (i * 37) % (z - a - 9), y + 1 + (i * 11) % (h - 2), 2 + i % 3, 1, i % 2 ? '#8a5836' : '#b27a4e'); };

  // Umbrellas for the rain. Most people carry one, two in a family share, and some men make do with a shopping bag over the head.
  const CHHATRI = ['#2f2b3a', '#2b4a8a', '#2f2b3a', '#8e1f35', '#1f6b4c', '#2f2b3a'], GAY = ['#c9436f', '#2fa39a', '#d9a520', '#8e5bd0', '#c4142d', '#2b4a8a'], wetOut = () => S.weather === 'rain', cover = (k, o = {}) => o.trucker || !k.f && !k.small && !o.reg && idOf(k) % 4 === 3 ? 'shopper' : (k.f || k.small ? GAY : CHHATRI)[idOf(k) % 6];
  function chhatri(c, x, y, col, small) {
    const w = small ? 15 : 23, h = small ? 8 : 11, m = w >> 1; c.drawImage(sprite(['u', col, small ? 1 : 0].join(), w + 2, h + 2, q => {
      const F = (a, b, n, e, k) => R(q, 1 + a, 1 + b, n, e, k), lt = mix(col, '#ffffff', .28), dk = mix(col, '#1c1226', .35), rows = small ? [1, 3, 5, 6, 7] : [2, 5, 7, 9, 10, 11, 11]; F(m, 0, 1, 1, '#d8cfc0'); rows.forEach((r, j) => { F(m - r, 1 + j, r * 2 + 1, 1, col); F(m - r, 1 + j, Math.max(1, r >> 1), 1, lt); F(m + r - (r >> 2), 1 + j, (r >> 2) + 1, 1, dk); if (j) for (const e of [-.36, .36]) F(m + Math.round(r * e), 1 + j, 1, 1, dk); });
      const b = 1 + rows.length, r = rows[rows.length - 1]; for (const e of [-1, -.36, .36, 1]) F(m + Math.round(r * e) - (Math.abs(e) < 1 ? 1 : e > 0 ? 1 : 0), b, Math.abs(e) < 1 ? 3 : 2, 1, dk);
    }), Math.round(x) - m - 1, Math.round(y) - 1);
  }
  // over somebody's head. x, y are their feet; free says that the hand in front holds the stick, and not a cup or a bag
  function rainOver(c, x, y, dir, what, free) {
    x = Math.round(x); y = Math.round(y); const d = dir < 0 ? -1 : 1; if (what === 'shopper') { R(c, x - 5, y - 26, 10, 1, '#2a1430'); R(c, x - 5, y - 25, 10, 3, '#dcecf4'); R(c, x - 5, y - 25, 10, 1, '#ffffff'); R(c, x - 6, y - 22, 2, 5, '#c3d8e4'); R(c, x + 4, y - 22, 2, 5, '#c3d8e4'); R(c, x - 1, y - 24, 4, 1, C.green); return; }
    const s = free ? x + 6 * d : x - 6 * d; R(c, s, y - 26, 1, 17, '#4a3a44'); R(c, s, y - 10, 1, 2, C.lwood); chhatri(c, x + (free ? 2 : -2) * d, y - 35, what);
  }
  // shut and stood on its point, or leaning on the charpai: x, y is the point on the ground, lean tips the handle away
  const shutOne = (c, x, y, col, lean = 0) => {
    x = Math.round(x); y = Math.round(y); const F = (a, b, w, h, k) => R(c, x + a - Math.round(lean * -b / 17), y + b, w, h, k), lt = mix(col, '#ffffff', .35);
    F(0, -2, 1, 2, '#d8cfc0'); F(-1, -4, 3, 2, '#1c1226'); F(0, -4, 1, 2, col); for (let b = -12; b < -4; b++) { F(-2, b, 5, 1, '#1c1226'); F(-1, b, 3, 1, col); F(-1, b, 1, 1, lt); } F(-1, -13, 3, 1, '#1c1226'); F(-2, -8, 5, 1, C.gold);
    F(0, -17, 1, 4, C.lwood); F(1, -18, 2, 1, C.lwood); F(3, -17, 1, 2, C.lwood);
  };
  const foldedBag = (c, x, y) => { x = Math.round(x); y = Math.round(y); R(c, x - 3, y - 4, 7, 4, '#2a1430'); R(c, x - 2, y - 3, 5, 3, '#dcecf4'); R(c, x - 2, y - 3, 5, 1, '#ffffff'); R(c, x - 3, y - 6, 2, 2, '#c3d8e4'); R(c, x + 2, y - 5, 2, 1, '#c3d8e4'); };
  // a charpai stood on its end, its woven face to the road: x, y is its left foot
  function stood(c, x, y) {
    const K = decor.FAR.seat[S.deco.seat || 'sada']; x = Math.round(x); y = Math.round(y); R(c, x - 1, y - 1, 19, 3, 'rgba(42,20,48,.3)');
    R(c, x + 1, y - 30, 15, 29, '#fff3df'); for (let j = 0; j < 27; j++) for (let i = 0; i < 11; i++) if ((i + j) % 4 === 0 || (i - j + 40) % 8 === 0) R(c, x + 3 + i, y - 29 + j, 1, 1, [C.pink, C.teal, C.gold][(j / 6 | 0) % 3]);
    if (K) for (let j = 0; j < 27; j += 6) R(c, x + 3, y - 28 + j, 11, 2, K[(j / 6 | 0) % 3]);
    for (const a of [1, 14]) { R(c, x + a, y - 30, 2, 29, C.lwood); R(c, x + a, y - 30, 1, 29, '#e0a868'); } R(c, x + 3, y - 30, 11, 2, C.dwood); R(c, x + 3, y - 4, 11, 2, C.dwood);
    for (const [a, b] of [[0, -32], [13, -32], [0, -5], [13, -5]]) { R(c, x + a, y + b, 4, 5, C.red); R(c, x + a, y + b, 1, 5, '#ef5468'); R(c, x + a + 1, y + b + 2, 2, 1, C.gold); }
  }
  // the bench the same way
  const benchUp = (c, x, y) => { x = Math.round(x); y = Math.round(y); R(c, x - 2, y - 1, 16, 3, 'rgba(42,20,48,.3)'); const O = '#2a1430'; R(c, x - 1, y - 27, 7, 28, O); for (const b of [-23, -8]) { R(c, x + 5, y + b - 1, 9, 6, O); R(c, x + 5, y + b, 8, 4, C.lwood); R(c, x + 5, y + b, 8, 1, '#f0c080'); } R(c, x, y - 26, 5, 26, '#d99a54'); R(c, x, y - 26, 2, 26, '#f0c080'); R(c, x + 4, y - 26, 1, 26, C.dwood); };
  // the TV: painted once at 140 by 92, about seven times a second, and shown small on the wall, smaller still from the street, and big when it is tapped
  let tele = null, tubeC = null, tubeAt = -9, tubeK = ''; const telly = () => tele || (tele = Tele.painter({ R, mix, oval, mini, text, textWidth, person, C, bust: decor.bust }));
  function tube(c, x, y, w, h) {
    if (!S.tv) return; const v = S.tv, k = [v.show, v.day, v.phase, still.matches ? Math.floor(v.p * 300) : 0].join(); tubeC = tubeC || sheet(Tele.W, Tele.H); if (k !== tubeK || !still.matches && (now - tubeAt > .14 || now < tubeAt)) { tubeK = k; tubeAt = now; telly().screen(tubeC.getContext('2d'), v.show, v, now, !still.matches); }
    c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(tubeC, x, y, w, h); c.restore();
  }
  // who is watching: the people who have their cup, or you alone when the dhaba is shut
  const watchers = () => S.phase !== 'day' ? [CREW.me] : actors.filter(a => !a.gone && !a.look.small && a.hold && (a.st === 'drink' || a.sit)).slice(0, 4).map(a => a.look);
  function hut(c) {
    const { x0, base: b } = G, up = S.up, w = G.hw, A = S.deco, [wall, hi, lo, edge, beam] = decor.FAR.wall[A.wall || (unpainted() ? 'kacha' : 'feroza')];
    if (up.tarp) patch(c); R(c, x0 + 2, b, w + 4, 3, 'rgba(42,20,48,.3)'); R(c, x0 + 8, b + 3, w - 4, 2, 'rgba(42,20,48,.16)');
    R(c, x0 + 4, b - 46, w - 8, 46, wall); for (let j = 0; j < 12; j++) for (let x = x0 + 8 - (j % 2) * 5; x < x0 + w - 8; x += 10) { const X = Math.max(x, x0 + 8), Q = Math.min(9, x + 9 - X, x0 + w - 8 - X); if (Q > 0) { R(c, X, b - 46 + j * 4, Q, 3, (x * 7 + j * 5) % 11 < 2 ? hi : (x + j * 3) % 7 < 2 ? lo : wall); R(c, X, b - 46 + j * 4, Q, 1, edge); } }
    for (const X of [x0 + 4, x0 + w - 8]) { if (unpainted()) { R(c, X, b - 46, 4, 46, C.dwood); R(c, X, b - 46, 1, 46, C.wood); continue; } R(c, X, b - 46, 4, 46, C.red); for (let y = 0; y < 46; y += 6) { R(c, X, b - 46 + y, 4, 2, C.gold); R(c, X + 1, b - 43 + y, 2, 1, C.white); } }
    const beam2 = mix(beam, '#ffffff', .1); R(c, x0 + 8, b - 46, w - 16, 5, beam); R(c, x0 + 8, b - 41, w - 16, 1, beam2); for (let x = x0 + 8; x < x0 + w - 8; x += 2) R(c, x, b - 40, 1, 1, beam2);
    // shelf with jars, mirror picture and lamp
    R(c, x0 + 14, b - 33, 40, 2, C.lwood); R(c, x0 + 14, b - 31, 40, 1, beam); for (let i = S.pot == null ? 0 : 1; i < (lv() < 1 ? 3 : 5); i++) { R(c, x0 + 16 + i * 8, b - 40, 5, 7, ['#f1d08c', '#e9a24b', '#fff', '#c46a3b', '#f1d08c'][i]); R(c, x0 + 16 + i * 8, b - 41, 5, 1, C.red); R(c, x0 + 16 + i * 8, b - 40, 1, 6, 'rgba(255,255,255,.45)'); }
    if (up.tv) { R(c, x0 + 60, b - 42, 20, 14, '#20202a'); R(c, x0 + 61, b - 41, 18, 12, '#14141c'); tube(c, x0 + 61, b - 41, 18, 12); R(c, x0 + 68, b - 28, 4, 2, '#20202a'); }
    if (A.picL) decor.farThing(c, A.picL, x0 + 22, b - 30); if (A.picR) decor.farThing(c, A.picR, up.tv ? x0 + 48 : x0 + 62, up.tv ? b - 30 : b - 42);
    if (up.fridge > 1) { const X = x0 + w - 26; R(c, X, b - 37, 17, 37, '#e4ecef'); R(c, X, b - 37, 3, 37, '#b9c8cf'); R(c, X, b - 37, 17, 1, '#ffffff'); R(c, X + 9, b - 37, 1, 37, '#8d9da7'); R(c, X + 7, b - 27, 1, 9, C.dtin); R(c, X + 11, b - 27, 1, 9, C.dtin); R(c, X + 3, b - 35, 5, 2, C.blue); R(c, X + 11, b - 15, 5, 9, C.pink); R(c, X + 12, b - 14, 3, 5, '#fff1cc'); R(c, X + 13, b - 12, 1, 1, '#77b045'); R(c, X + 13, b - 9, 1, 2, C.lwood); }
    else if (up.fridge) { R(c, x0 + w - 24, b - 32, 14, 32, C.steel); R(c, x0 + w - 24, b - 32, 3, 32, '#aebbc3'); R(c, x0 + w - 24, b - 21, 14, 1, C.dtin); R(c, x0 + w - 13, b - 28, 1, 5, C.dtin); R(c, x0 + w - 20, b - 18, 7, 8, C.red); R(c, x0 + w - 19, b - 15, 5, 2, C.white); }
    if (lv() >= 2) { R(c, x0 + 3, b - 45, 10, 13, '#fff8ec'); R(c, x0 + 3, b - 45, 10, 4, C.green); R(c, x0 + 7, b - 44, 3, 2, C.white); R(c, x0 + 7, b - 46, 1, 1, C.ink); for (let i = 0; i < 9; i++) R(c, x0 + 5 + i % 3 * 3, b - 39 + (i / 3 | 0) * 2, 1, 1, i === 4 ? C.red : '#9a8a90'); } // a calendar
    // strips of snack packets hanging from the beam
    if (S.matka) { R(c, x0 - 13, b + 1, 14, 2, 'rgba(42,20,48,.3)'); decor.matka(c, x0 - 14, b + 2); if (!still.matches) R(c, x0 - 12, b - 6 + ((now * 9) % 7 | 0), 1, 2, '#bfe8ff'); }
        // crew behind the counter
    const busy = S.phase === 'day', q = (f, until) => busy && now < until && Math.sin(now * f) > .2;
    person(c, x0 + (S.staff.bashir ? 53 : up.samovar ? 41 : 32), b - 5, CREW.me, { dir: -1, raise: q(3, stove.chai) });
    if (S.staff.bashir) person(c, x0 + 38, b - 5, worker('bashir'), { dir: -1, raise: q(2.3, stove.chai) });
    if (S.staff.nasreen) person(c, x0 + 72, b - 5, worker('nasreen'), { dir: -1, raise: q(2.7, stove.food) });
    // roof, sign and bulbs
    // the roof: dry grass tied down on bamboo at first, a tin sheet later
    const ry = b - 52; if (thatched() && !up.hall) { for (let i = 0; i < w + 8; i++) { const t = (i * 7 + i * i) % 5, X = x0 - 4 + i, Y = ry - 2 - (i % 3 ? 0 : 1); R(c, X, Y, 1, 9 + t % 3, ['#d8ad4e', '#c2913a', '#e6c069', '#a87a2c', '#cfa146'][t]); R(c, X, Y, 1, 1, '#f3da98'); } R(c, x0 - 4, ry + 2, w + 8, 1, '#7a5426'); for (let i = 3; i < w + 6; i += 14) R(c, x0 - 4 + i, ry, 1, 5, '#6b4a24'); }
    else { for (let i = 0; i < w + 6; i++) { const rust = (i * 13 % 37) < 4 || (i > 70 && i < 78); R(c, x0 - 3 + i, ry - 1, 1, 7, i % 4 < 2 ? rust ? '#b98a6a' : '#b4c4cc' : rust ? '#8a5a40' : '#74879a'); } R(c, x0 - 3, ry + 6, w + 6, 1, '#46545e'); R(c, x0 - 3, ry - 1, w + 6, 1, '#e6eef2'); R(c, x0 - 3, ry + 5, w + 6, 1, '#5a6a78'); }
    const l = up.sign | 0, sx = x0 + 12, sw = 74, sy = ry - (up.hall ? 11 : 17), top = up.hall ? ry - 42 : ry, crown = up.hall ? ry - 36 : sy; if (up.hall) storey(c, ry);
    const wide = textWidth(S.name), label = (ink, under) => { const f = wide <= 60 ? text : mini, X = sx + (sw - (wide <= 60 ? wide : mini.width(S.name)) >> 1), Y = sy + (wide <= 60 ? 5 : 6); if (under) f(c, S.name, X + 1, Y + 1, under); f(c, S.name, X, Y, ink); };
    if (A.roof === 'taj') for (let i = 0; i < 9; i++) { const h = [3, 4, 5, 7, 9, 7, 5, 4, 3][i], X = x0 + 88 + i * 2; R(c, X, top - 1 - h, 2, h, i % 2 ? C.teal : C.pink); R(c, X, top - 2 - h, 2, 1, C.gold); } else if (A.roof === 'jhandi') for (let i = 0; i < 11; i++) R(c, x0 - 2 + i * 10, ry - 3 + i % 2, 1, 1, C.ink); else if (A.roof) decor.farThing(c, A.roof, x0 + 88, top - 12);
    R(c, sx - 1, sy - 1, sw + 2, 19, C.dwood); if (A.lights === 'neon') { const [p, q] = lamps() ? ['#ff5fc0', '#5ff0ff'] : ['#8a6a80', '#6a8088']; R(c, sx - 2, sy - 2, sw + 4, 1, p); R(c, sx - 2, sy + 18, sw + 4, 1, q); R(c, sx - 2, sy - 2, 1, 21, p); R(c, sx + sw + 1, sy - 2, 1, 21, q); }
    if (!l) { R(c, sx, sy, sw, 17, '#b97a40'); R(c, sx, sy + 8, sw, 1, '#9a6230'); label(C.white); }
    else {
      R(c, sx, sy, sw, 17, C.red); R(c, sx, sy, sw, 1, C.gold); R(c, sx, sy + 16, sw, 1, C.gold); label(C.gold, C.dred);
      flower(c, sx + 2, sy + 3, C.white, C.pink); flower(c, sx + sw - 5, sy + 3, C.white, C.pink); flower(c, sx + 3, sy + 10, C.pink, C.gold); flower(c, sx + sw - 6, sy + 10, C.pink, C.gold);
      if (l > 1) { band(c, sx, sy - 6, sw, C.gold, C.white, C.teal); R(c, sx - 1, sy - 7, sw + 2, 1, C.gold); }
      if (l > 2) { for (let i = 0; i < 9; i++) { const h = [3, 4, 6, 8, 10, 8, 6, 4, 3][i]; R(c, sx + 1 + i * 8, crown - 7 - h, 8, h, i % 2 ? C.teal : C.pink); R(c, sx + 1 + i * 8, crown - 8 - h, 8, 1, C.gold); if (h > 4) flower(c, sx + 3 + i * 8, crown - 4 - h, C.white, C.red); } }
    }
    if (up.tarp) tarp(c); const drop = x => under(x) ? 5 : 0; // what hangs from the roof hangs from the tarp where there is one
    if (A.roof === 'jhandi') for (let i = 0; i < 18; i++) { const X = x0 - 3 + i * 6, Y = ry + 6 + (i % 3 === 1 ? 1 : 0) + drop(X); R(c, X, Y, 5, 1, [C.gold, C.pink, C.green, C.white, C.blue][i % 5]); R(c, X + 1, Y + 1, 3, 1, [C.gold, C.pink, C.green, C.white, C.blue][i % 5]); R(c, X + 2, Y + 2, 1, 1, [C.gold, C.pink, C.green, C.white, C.blue][i % 5]); }
    if (A.lights === 'laltain') for (const X of [x0 + 14, x0 + 52, x0 + 90]) { const q = ry + drop(X); R(c, X + 1, q + 7, 1, 2, C.ink); R(c, X, q + 9, 4, 5, C.dgold); R(c, X + 1, q + 10, 2, 3, '#fff3b0'); } else if (A.lights === 'jhalar') for (let i = 0; i < 25; i++) for (let j = 0; j < [3, 5, 2, 4][i % 4]; j += 2) R(c, x0 + 3 + i * 4, ry + 7 + drop(x0 + 3 + i * 4) + j, 1, 1, !lamps() ? '#a89c88' : (i + j + (busy ? now * 2 | 0 : 0)) % 3 ? '#fff0b0' : C.gold); else if (A.lights !== 'neon' && (A.lights || lv() >= 3)) for (let i = 0; i < 12; i++) { const X = x0 + i * (w / 11), Y = ry + 8 + (i % 2) + drop(X); R(c, X, Y - 1, 1, 1, C.ink); R(c, X, Y, 2, 2, !lamps() ? '#8a8478' : [C.gold, C.pink, '#8ff0c8', '#ffe89a'][(i + (busy ? now * 2 | 0 : 0)) % 4]); }
    // counter with chulha, kettle, pateela
    const cy = b - 11, cw = w - (up.fridge ? 26 : 10), bare = unpainted() && !A.front, Q = decor.FAR.front[A.front || 'patti']; R(c, x0 + 4, cy, cw, 14, bare ? '#9a6230' : Q[3]); R(c, x0 + 2, cy - 2, cw + 4, 3, C.lwood); R(c, x0 + 2, cy - 2, cw + 4, 1, '#e0a868'); R(c, x0 + 4, cy + 1, cw, 1, '#8a6a4a'); if (bare) for (let i = 9; i < cw; i += 11) R(c, x0 + 4 + i, cy + 2, 1, 10, '#6e4420'); else band(c, x0 + 4, cy + 4, cw, Q[0], Q[1], Q[2]); R(c, x0 + 4, cy + 12, cw, 2, C.dwood);
    if (S.snack != null) { R(c, x0 + 17, cy, 15, 1, '#4a2712'); decor.shares(S.snack).forEach((q, k) => { const X = x0 + 18 + k * 5; for (let i = 0; i < Math.ceil(q / 3); i++) { R(c, X, cy + 1 + i * 3, 3, 3, decor.SNACKS[k][2]); R(c, X, cy + 1 + i * 3, 3, 1, '#fff'); R(c, X + 1, cy + 2 + i * 3, 1, 1, decor.SNACKS[k][3]); } }); }
    const fl = Math.sin(now * 13) > 0 ? 1 : 0;
    R(c, x0 + 8, cy - 4, 13, 3, '#3a3038'); R(c, x0 + 10, cy - 4 - fl, 9, 1 + fl, '#ff8a1c'); R(c, x0 + 9, cy - 11, 11, 7, '#b9c6cd'); R(c, x0 + 9, cy - 11, 3, 7, '#8b9ba4'); R(c, x0 + 11, cy - 13, 7, 2, '#b9c6cd'); R(c, x0 + 14, cy - 14, 2, 1, C.ink); R(c, x0 + 20, cy - 10, 3, 2, '#b9c6cd'); R(c, x0 + 22, cy - 11, 1, 1, '#b9c6cd');
    // plates of whatever is being served, then the cups. Kept low so nobody behind the counter is hidden.
    const FOOD = { ...(up.tandoor && { naan: ['#dba14e', '#fbe3a8'], paratha: ['#c98232', '#f1c67a'] }), rusk: ['#c98a45', '#f0c890'], pakora: ['#d9861c', '#ffc860'], samosa: ['#d09a48', '#f8dc98'], kabab: ['#6b3420', '#b06a42'], iftari: ['#f0a02c', '#77b045'], sewaiyan: ['#fff3d8', '#77b045'], tikka: ['#8a3a1c', '#d9773a'] }, m = (S.menu || []).filter(k => FOOD[k]).slice(0, 3);
    m.forEach((k, i) => { const X = x0 + 33 + i * 6; R(c, X, cy - 3, 5, 1, '#fff8ec'); R(c, X, cy - 5, 5, 2, FOOD[k][0]); R(c, X + 1, cy - 6, 3, 1, FOOD[k][0]); R(c, X + 1, cy - 6, 1, 1, FOOD[k][1]); R(c, X + 3, cy - 5, 1, 1, FOOD[k][1]); });
    for (let i = m.length > 2 ? 2 : m.length > 1 ? 1 : 0; i < 4; i++) cup(c, x0 + 43 + i * 4, cy - 5); if ((S.menu || []).includes('nimbu')) { const X = x0 + (up.tandoor ? 78 : 76); R(c, X, cy - 5, 4, 3, '#f4d13a'); R(c, X, cy - 5, 1, 1, '#fff6a8'); R(c, X + 2, cy - 7, 3, 2, '#f4d13a'); R(c, X + 4, cy - 5, 2, 3, '#d9b01e'); }
    if (up.samovar) { R(c, x0 + 25, cy - 9, 7, 7, C.gold); R(c, x0 + 25, cy - 9, 2, 7, C.dgold); R(c, x0 + 27, cy - 11, 3, 2, C.dgold); R(c, x0 + 26, cy - 2, 5, 1, C.dgold); }
    if (up.tandoor) {
      const X = x0 + 62, hot = S.oven, f = still.matches ? 0 : now * 9 | 0; R(c, X, cy - 2, 15, 16, '#c98a5c'); R(c, X, cy - 2, 2, 16, '#e3ad80'); R(c, X + 13, cy - 2, 2, 16, '#a5673d'); R(c, X, cy + 13, 15, 1, '#8a5230'); for (const [a, d] of [[3, 2], [9, 1], [11, 6], [2, 9]]) R(c, X + a, cy + d, 2, 1, '#b57648');
      R(c, X + 1, cy - 5, 13, 3, '#dca074'); R(c, X + 1, cy - 5, 13, 1, '#f2c79e'); R(c, X + 3, cy - 4, 9, 1, hot ? '#ff9a3a' : '#5a3424'); R(c, X + 4, cy + 5, 7, 7, '#3a1c18'); R(c, X + 5, cy + 4, 5, 1, '#3a1c18');
      if (hot) { R(c, X + 5, cy + 9, 5, 3, '#ff7a1c'); R(c, X + 5 + f % 3, cy + 7, 2, 3, '#ffb03a'); R(c, X + 7, cy + 10, 2, 2, '#fff0a8'); } else R(c, X + 5, cy + 10, 5, 2, '#6a4a3a');
      if (hot && !still.matches) for (let i = 0; i < 3; i++) { const k = (now * .3 + i / 3) % 1; c.globalAlpha = (1 - k) * .4; R(c, X + 6 + Math.sin(k * 6 + i * 2) * 2, cy - 8 - k * 22, 2 + k * 3, 2, '#fff3e0'); c.globalAlpha = 1; }
    } else if (S.staff.nasreen) { R(c, x0 + 60, cy - 3, 14, 2, '#2b2530'); R(c, x0 + 62, cy - 4, 10, 1, '#e0a650'); R(c, x0 + 64, cy - 5, 4, 1, '#f1c67a'); }
    if (S.pot != null) Pot.small(c, x0 + 16, b - 39, S.pot);
    if (up.radio) { R(c, x0 + 3, b - 30, 10, 7, C.dred); R(c, x0 + 3, b - 30, 10, 1, C.pink); R(c, x0 + 4, b - 28, 4, 4, C.gold); R(c, x0 + 9, b - 28, 3, 1, C.white); R(c, x0 + 3, b - 33, 1, 3, C.steel); }
    if (!still.matches) for (let i = 0; i < 4; i++) { const k = (now * .45 + i / 4) % 1; c.globalAlpha = (1 - k) * .6; R(c, x0 + 15 + Math.sin(k * 7 + i) * 2, cy - 15 - k * 18, 2 + k * 2, 2, '#fff'); c.globalAlpha = 1; }
    if (A.hangL) decor.farThing(c, A.hangL, x0 + 25, ry + 7 + drop(x0 + 25)); if (A.hangR) decor.farThing(c, A.hangR, x0 + 81, ry + 7 + drop(x0 + 81)); if (A.potL) decor.farThing(c, A.potL, x0 + (up.churn ? 8 : 0), b - 7); if (A.potR) decor.farThing(c, A.potR, x0 + w - 12, b - 7);
    if (up.churn) { const X = x0 - 3, Y = b + 1; R(c, X + 1, Y - 10, 9, 10, '#c5673a'); R(c, X, Y - 8, 11, 6, '#d97b48'); R(c, X, Y - 8, 3, 6, '#a9522c'); R(c, X + 2, Y - 12, 7, 2, '#a9522c'); R(c, X + 5, Y - 19, 1, 8, C.lwood); R(c, X + 3, Y - 12, 5, 1, '#fff'); }
  }
  function charpai(c, x, y) {
    const seat = S.deco.seat || 'sada', K = decor.FAR.seat[seat]; R(c, x, y - 1, 32, 3, 'rgba(42,20,48,.28)'); c.drawImage(sprite('charpai' + seat, 36, 16, q => { const F = (a, b, m, n, k) => R(q, 2 + a, 14 + b, m, n, k); for (const l of [0, 27]) { F(l, -10, 4, 10, C.red); F(l, -10, 1, 10, '#ef5468'); F(l, -8, 4, 1, C.gold); F(l, -4, 4, 1, C.gold); F(l + 1, -11, 2, 1, C.gold); } F(3, -9, 25, 3, '#fff3df'); for (let i = 0; i < 25; i++) { F(3 + i, -9 + i % 3, 1, 1, [C.pink, C.teal, C.gold][(i / 5 | 0) % 3]); if (K) { F(3 + i, -9, 1, 4, K[(i / 3 | 0) % 3]); } } if (seat === 'takiya') { F(4, -12, 6, 3, '#1f7a5a'); F(21, -12, 6, 3, '#1f7a5a'); F(4, -12, 1, 3, C.gold); F(26, -12, 1, 3, C.gold); } F(3, -6, 25, 2, C.lwood); F(3, -5, 25, 1, C.dwood); }), x - 2, y - 14);
  }
  // The lamps of the first big purchase: two posts at the edge of the yard, each leaning in over the charpais
  // Baba Karam Din's thela stands at the edge of the yard, between the slate and the end of the picture
  const thelaX = () => Math.min(storeX() + 13, W - 37), thelaY = () => G.road - 2;
  const posts = () => [[G.x0 - 9, 1], [G.x0 + G.hw - 1, -1]], power = () => S.event !== 'bijli', lamps = () => power() && S.rest !== 'lights';
  function lampPost(c, x, dir) {
    const y = G.front - 3, on = lamps() && night(S.t) > .02; R(c, x - 2, y - 1, 7, 2, 'rgba(42,20,48,.3)'); c.save(); c.translate(x, y); c.scale(dir, 1); const F = (a, b, w, h, k) => R(c, a, b, w, h, k);
    F(-1, -3, 4, 3, '#2a3540'); F(0, -46, 2, 44, '#4a5a68'); F(0, -46, 1, 44, '#7d909e'); F(0, -22, 2, 2, C.gold); F(1, -48, 3, 2, '#4a5a68'); F(3, -49, 7, 2, '#4a5a68'); F(3, -49, 7, 1, '#7d909e'); F(8, -47, 7, 2, '#2a3540'); F(9, -48, 5, 1, C.red); F(9, -45, 5, 2, on ? '#fff6cf' : '#cfd6da'); if (on) F(10, -43, 3, 1, '#ffe9a0'); c.restore();
  }
  // Before the dhaba has its own meter, its power comes on a wire from the shop next door: over the gap, along the roof, and joined with a bit of red tape.
  function borrowed(c) {
    const a = G.x0 + G.hw - 3, b = G.base - 53, d = storeX() + 4, e = G.base - 42, n = d - a; for (let i = 0; i <= n; i++) { const k = i / n; R(c, a + i, Math.round(b + (e - b) * k + Math.sin(k * Math.PI) * (S.up.store ? -1 : 6)), 1, S.up.store ? 1 : 2, '#2a2030'); }
    R(c, a - 1, b - 1, 4, 3, C.red); R(c, a - 1, b - 1, 4, 1, '#ef5468'); const x = G.x0 + G.hw - 8; R(c, x + 2, G.base - 46, 1, 12, '#2a2030'); R(c, x, G.base - 34, 5, 6, C.lwood); R(c, x, G.base - 34, 5, 1, '#e0a868'); R(c, x + 1, G.base - 32, 3, 3, '#20202a'); R(c, x + 2, G.base - (power() ? 32 : 30), 1, 1, '#f7fbff');
  }
  // the meter on the pillar, and the wire that brings the power in from the street
  function meter(c) {
    const x = G.x0 + G.hw - 9, y = G.base - 33; for (let i = 0; i <= 30; i++) { const k = i / 30, X = Math.round(G.x0 - 3 - (G.x0 + 10) * k); R(c, X, Math.round(G.base - 53 - 24 * k + Math.sin(k * Math.PI) * 7), Math.ceil((G.x0 + 10) / 30) + 1, 1, '#2a2030'); }
    R(c, x, y, 7, 10, '#2a3540'); R(c, x + 1, y + 1, 5, 8, '#b7c3ca'); R(c, x + 2, y + 2, 3, 3, '#f7fbff'); R(c, x + 3, y + 3, 1, 1, C.red); R(c, x + 2, y + 7, 1, 1, power() ? '#4be07a' : '#7a3a3a'); R(c, x + 3, y - 12, 1, 12, '#2a2030');
  }
  // Opening day: marigold garlands along the roof, balloons on the pillars, and a dhol wala or a table of mithai if that is how it opens
  const HAAR = ['#ff9a1f', '#ffc93a', '#ff7a1c'], BALL = [C.pink, C.gold, '#3fb8c8', '#f7f1e4', C.red];
  function garlands(c) {
    const { x0, hw: w, base: b } = G, y = b - 45; for (let i = 0; i <= w - 2; i += 2) { const k = (i % 17) / 17, d = Math.round(Math.sin(k * Math.PI) * 6); R(c, x0 + i, y + d, 3, 3, HAAR[(i >> 1) % 3]); R(c, x0 + i, y + d, 1, 1, '#ffe9a0'); }
    for (const X of [x0 + 3, x0 + w - 5]) { for (let j = 0; j < 9; j++) R(c, X + j % 2, y + 4 + j * 3, 3, 3, HAAR[j % 3]); for (const [q, r, i] of [[-6, -8, 0], [1, -12, 1], [7, -7, 2]]) { const s = still.matches ? 0 : Math.sin(now * 1.3 + i + X) * 1.2, A = Math.round(X + q + s), B = Math.round(y + r - 4); R(c, A + 2, B + 6, 1, 7, '#8a7a90'); R(c, A + 1, B, 4, 7, BALL[(i + X) % 5]); R(c, A, B + 1, 6, 5, BALL[(i + X) % 5]); R(c, A + 1, B + 1, 1, 2, '#ffffff'); } }
  }
  // What is going on nearby: the shaadi next door has its tent and lights up, and on match day green and white flags hang over the yard
  function nearby(c) {
    const { x0, base: b, yard } = G, sag = (x1, y1, x2, y2, d, f) => { const n = Math.ceil((x2 - x1) / 2); for (let i = 0; i <= n; i++) f(Math.round(x1 + (x2 - x1) * i / n), Math.round(y1 + (y2 - y1) * i / n + Math.sin(i / n * Math.PI) * d), i); };
    if (S.event === 'cricket') for (const [x1, y1, x2, y2] of [[-4, b - 76, x0 + 8, b - 60], [x0 + G.hw - 8, b - 62, W + 4, b - 80]]) sag(x1, y1, x2, y2, 6, (x, y, i) => { R(c, x, y, 2, 1, '#3a2a30'); if (i % 4 === 1) { const k = i % 8 < 4 ? '#1f8a4c' : '#fffaf0'; R(c, x, y + 1, 5, 2, k); R(c, x + 1, y + 3, 3, 1, k); R(c, x + 2, y + 4, 1, 1, k); } });
    if (S.event !== 'shaadi' && !S.wed) return; const w = W > 230 ? 46 : Math.max(24, x0 - 2), x = (W > 230 ? x0 - 8 - w : x0 - 4 - w) - (S.up.hall ? 11 : 0), y = b - 47;
    R(c, x + 2, y + 8, w - 4, 39, '#8e1a3c'); for (let i = 2; i < w - 2; i += 6) R(c, x + i, y + 8, 3, 39, '#c4263f'); R(c, x + (w >> 1) - 6, y + 18, 12, 29, '#3a1426'); R(c, x + (w >> 1) - 7, y + 16, 14, 2, C.gold); for (const X of [x + (w >> 1) - 7, x + (w >> 1) + 5]) for (let j = 0; j < 14; j++) R(c, X + j % 2, y + 17 + j * 2, 2, 2, HAAR[j % 3]);
    for (let j = 0; j < 8; j++) { const q = Math.round((8 - j) * w / 22); R(c, x + q, y + j, w - q * 2, 1, j % 3 ? '#e23a56' : C.gold); } for (let i = 0; i < w; i += 4) { R(c, x + i, y + 8, 4, 3, i / 4 % 2 ? C.gold : '#fffaf0'); R(c, x + i + 1, y + 11, 2, 1, i / 4 % 2 ? C.gold : '#fffaf0'); } R(c, x + (w >> 1), y - 5, 1, 5, '#3a2a30'); R(c, x + (w >> 1) + 1, y - 5, 4, 3, C.gold);
    sag(x + (w >> 1), y - 4, x0 + 10, b - 52, 5, (X, Y, i) => { R(c, X, Y, 2, 1, '#3a2a30'); if (i % 2) R(c, X, Y + 1, 2, 2, ['#ffd84a', '#ff8fb4', '#7fe0d0', '#fff3b0'][(i + (still.matches ? 0 : Math.floor(now * 2))) % 4]); });
  }
  const DHOLI = { skin: C.skin[2], top: '#fff3df', vest: C.red, beard: false, mush: true, hat: 2, dup: C.gold };
  function dholi(c, x, y) {
    const k = still.matches ? 0 : Math.floor(now * 6) % 4, up = k === 0 || k === 2 ? 1 : 0; person(c, x, y - up, DHOLI, { dir: 1 }); const F = (a, b, w, h, q) => R(c, x + a, y - up + b, w, h, q);
    F(-6, -11, 13, 7, '#9a4a24'); F(-6, -11, 13, 1, '#d98a4a'); F(-7, -12, 2, 9, '#fff3df'); F(6, -12, 2, 9, '#fff3df'); for (let i = 0; i < 5; i++) F(-4 + i * 2, -10 + i % 2 * 3, 2, 1, C.gold); F(-3, -16, 1, 5, C.red); F(3, -16, 1, 5, C.red);
    F(k < 2 ? 8 : 9, k < 2 ? -13 : -10, 4, 1, C.lwood); F(k < 2 ? -11 : -10, k < 2 ? -8 : -13, 4, 1, C.lwood);
  }
  function mithai(c, x, y) {
    R(c, x - 1, y - 1, 21, 2, 'rgba(42,20,48,.3)'); R(c, x + 1, y - 8, 2, 8, C.dwood); R(c, x + 15, y - 8, 2, 8, C.dwood); R(c, x, y - 10, 18, 2, C.lwood); R(c, x, y - 10, 18, 4, '#d0264e'); for (let i = 0; i < 6; i++) R(c, x + i * 3, y - 6, 2, 1, C.gold); R(c, x + 1, y - 11, 16, 1, C.steel);
    for (const [n, d] of [[5, 0], [4, 1], [3, 2], [2, 3]]) for (let i = 0; i < n; i++) { const X = x + 2 + d * 1.5 + i * 3 | 0; R(c, X, y - 14 - d * 3 + 0, 3, 3, i % 2 ? '#ffb52e' : '#f79a1c'); R(c, X, y - 14 - d * 3, 1, 1, '#ffe9a0'); }
  }
  function bench(c, x, y) { R(c, x + 4, y - 6, 22, 2, C.lwood); R(c, x + 6, y - 4, 2, 4, C.dwood); R(c, x + 22, y - 4, 2, 4, C.dwood); }

  // ---- customers walking about
  // Nobody sits on a wet charpai: in the rain the places outside are only used under the tarp
  const seats = [], room = () => S.weather === 'rain' && !S.up.tarp ? [] : seats.filter(s => !s.who && s.i < 1 + (S.up.charpai | 0));
  // Guddu: takes what was ordered to whoever ordered it, brings back empty cups, and rests or wipes a charpai when it is quiet
  const guddu = { x: 0, y: 0, dir: 1, walk: 0, st: 'rest', wait: 0, tray: [], cups: 0, idle: 0, did: '', due: false }, CUP = { chai: 'c', pink: 'p', qehwa: 'q', nimbu: 'n', lassi: 'l', iftari: 's', falsa: 'f' }, stove = { chai: 0, food: 0 };
  const restart = () => { Object.assign(guddu, { x: G.x0 + 30, y: G.front - 9, dir: 1, walk: 0, st: 'rest', wait: 0, tray: [], cups: 0, idle: 0, seat: null, did: '', due: false }); stove.chai = stove.food = 0; for (const s of seats) s.who = s.cup = null; };
  let fitted = '';
  function fit() {
    const was = G.line, from = G.x0, r = cv.getBoundingClientRect(), dpr = Math.min(3, devicePixelRatio || 1); if (!r.width || !r.height) return;
    // inside a shop the street keeps its size, so that everyone is still where they were when you come back out
    if (S.place) { const k = Math.max(1, Math.min(Math.floor(r.width * dpr / 190), Math.floor(r.height * dpr / 165))); P = { W: Math.ceil(r.width * dpr / k), H: Math.ceil(r.height * dpr / k) }; cv.width = P.W; cv.height = P.H; return; } P = null;
    px = Math.max(1, Math.min(Math.floor(r.width * dpr / 186), Math.floor(r.height * dpr / 134))); W = Math.ceil(r.width * dpr / px); H = Math.ceil(r.height * dpr / px);
    if (S.near) { px = Math.max(1, Math.min(Math.floor(r.width * dpr / 190), Math.floor(r.height * dpr / 165))); W = Math.ceil(r.width * dpr / px); H = Math.ceil(r.height * dpr / px); }
    cv.width = W; cv.height = H; for (const l of [bg, land, mask, glow]) { l.width = W; l.height = H; } bgKey = maskKey = '';
    // a tall view shows more of the near roadside, not just more sky
    const road = H - 19 - Math.max(0, Math.min(90, (H - 140) * (W > 230 ? .42 : .56) | 0)), hw = 104, ax = S.up.store ? 20 : 0, x0 = Math.round(W > 230 ? Math.min(W / 2 - 42 - ax / 2, W - hw - ax - 54) : W - hw - ax - 51);
    G = { road, yard: road - 34, hz: road - 48, x0, hw, ax, base: road - 24, line: road - 17, front: road - 5, truckY: Math.min(H - 5, road + 17), truckX: W > 230 ? x0 - 92 : Math.max(-62, x0 - 84) };
    // only the height changed: everyone stays, a little higher or lower
    // a card lying over the street, on a computer: the stall keeps to the left of it
    const over = document.querySelector('#app.open #panel'), q = over && over.getBoundingClientRect(), covered = q && q.top < r.bottom && q.left > r.left && q.left < r.right ? Math.ceil((r.right - q.left) * dpr / px) : 0;
    if (covered) { G.x0 = Math.max(4, Math.min(G.x0, W - covered - hw - ax - 2)); G.truckX = W > 230 ? G.x0 - 92 : Math.max(-62, G.x0 - 84); }
    const key = [px, W, !!S.near, !!S.up.store, G.x0].join(); if (key === fitted) { const dy = G.line - was; for (const a of actors) a.y += dy; for (const f of floats) f.y += dy; for (const a of guests) a.y += dy; guddu.y += dy; return; } const first = !fitted; fitted = key; traffic.length = 0;
    // stepping close, or a window resized: the stall moves on the canvas and everyone moves with it, seats and cups too
    if (!first) {
      const dx = G.x0 - from, dy = G.line - was; floats.length = 0; for (const s of seats) s.x += dx; guddu.x += dx; guddu.y += dy; for (const a of guests) { a.x += dx; a.y += dy; a.tx += dx; }
      for (const a of actors) { a.x += dx; a.y += dy; if (a.tx != null) a.tx += dx; if (a.line != null) a.line += dy; if (a.side != null) a.side = a.side < 0 ? -8 : W + 8; }
      return;
    }
    seats.length = 0; for (let i = 0; i < 3; i++) for (const s of [9, 22]) seats.push({ x: G.x0 - 6 + i * 37 + s, i, k: +(s > 15), who: null });
    for (const a of actors) a.seat = null, a.gone = true; actors.length = 0; guests = []; asking = null; restart();
  }
  // on a match day some wear green, and wedding guests come dressed for it
  const warm = (l, seed) => S.season === 'sardi' && !l.f && !l.shawl && seed % 2 ? { ...l, shawl: [C.dred, '#54607a', '#4b6b44', '#7d5a3a'][seed % 4], hat: l.hat || 1 + seed % 3 } : l.shawl && (S.season === 'garmi' || S.season === 'barsaat' || S.weather === 'heat') ? { ...l, shawl: 0 } : l;
  const HENNA = [['#ffd21a', '#4f8a34'], ['#ffc93a', '#ff4f8b'], ['#8fc84a', '#ffd21a']];
  const dressed = (k, seed, l = warm(k, seed | 0)) => S.wed && S.wed.n === 1 && seed % 3 === 1 ? l.f ? { ...l, top: HENNA[seed % 7 % 3][0], dup: HENNA[seed % 7 % 3][1], shawl: 0 } : { ...l, top: '#fffaf0', shawl: 0, hat: 2, dup: '#ffd21a' } : S.event === 'cricket' && seed % 3 === 0 ? { ...l, top: '#1f8a4c' } : (S.event === 'shaadi' || S.wed && S.wed.n === 3) && seed % 2 ? l.f ? { ...l, top: ['#c4142d', '#d9a020', '#8e2a8a'][seed % 3], dup: C.gold, shawl: 0 } : { ...l, top: '#fffaf0', vest: ['#8e2a3a', '#2a3a6b', '#6b5a2a'][seed % 3], hat: seed % 5 < 2 ? 2 : l.hat, dup: C.gold, shawl: 0 } : l;
  // new clothes for Eid
  const NEW = ['#fffaf0', '#2fa39a', '#d0264e', '#ffb52e', '#8e5bd0', '#3fae5c', '#7fd4ff', '#ff8fb4', '#fffaf0', '#1f6bb8'], festive = (k, seed) => holy('eid') || S.azha ? { ...k, top: NEW[Math.abs(seed | 0) % 10], shal: k.f ? NEW[Math.abs(seed | 0) % 7 + 1] : '#fffaf0', shawl: false, id: 0, ...(!k.f && !k.hat && { hat: Math.abs(seed | 0) % 3 ? 0 : 3 }) } : S.tyohar ? basanti(k, Math.abs(seed | 0)) : S.azadi ? Azadi.wear(k, Math.abs(seed | 0)) : k;
  const basanti = (k, n) => n % 5 > 3 ? k : k.f ? { ...k, dup: ['#ffd21a', '#ffe06b', '#ff9a2e'][n % 3], ...(n % 2 && { top: ['#f2b51a', '#8fc84a', '#ff8fb4'][n % 3] }), shawl: 0, id: 0 } : { ...k, top: ['#ffd21a', '#fffaf0', '#f2b51a', '#ffe06b'][n % 4], ...(n % 4 === 1 && { vest: '#d99a10' }), shawl: 0, id: 0 };
  function spawn(v, seed, lines) {
    if (actors.length > 11) return; const right = Math.random() < .35, a = { x: right ? W + 8 : -8, y: G.line + (Math.random() * 3 | 0), dir: right ? -1 : 1, look: festive(dressed(look(seed, v.trucker), v.trucker ? 0.5 : seed), seed), v, lines, st: 'in', walk: 0, wait: 0, tx: G.x0 + 20 + Math.random() * 52, side: Math.random() < .5 ? -8 : W + 8 }; actors.push(a); return a;
  }
  let say = () => { };
  // in the rain everybody walks a little faster, and those without an umbrella run
  const pace = a => !wetOut() ? 30 : cover(a.look, { trucker: a.v.trucker, reg: a.reg }) === 'shopper' ? 46 : 36;
  // somebody who is already sitting under the tarp when you look in
  function seat(v, seed) { const free = room(); if (!shelter() || !G.x0 || free.length < 2) return; const s = free[Math.random() * free.length | 0], a = { x: s.x, y: G.front - 2, dir: 1, look: festive(dressed(look(seed, v.trucker), v.trucker ? .5 : seed), seed), v, lines: true, told: true, hold: v.got, st: 'drink', sit: true, seat: s, walk: 0, wait: 8 + Math.random() * 24, tx: s.x, side: Math.random() < .5 ? -8 : W + 8 }; s.who = a; s.cup = null; actors.push(a); }
  // walk towards a spot, and say so on arrival
  const go = (a, x, y, dt, v = 30) => { const dx = x - a.x, dy = y - a.y, sp = v * dt; if (Math.abs(dx) > .5) a.dir = dx < 0 ? -1 : 1; a.walk += dt; if (Math.abs(dx) <= sp && Math.abs(dy) <= sp) { a.x = x; a.y = y; a.walk = 0; return true; } a.x += Math.sign(dx) * Math.min(Math.abs(dx), sp); a.y += Math.sign(dy) * Math.min(Math.abs(dy), sp * .5); return false; };
  function together(vs, id, lines, leaving) {
    if (actors.length + vs.length > 15 || !S.up.hall) return; const right = Math.random() < .35, looks = family(id, vs.length), side = right ? W + 8 : -8, fam = [];
    vs.forEach((v, i) => { const line = G.line + i % 3, a = { look: looks[i], v, fam, lines: !i && lines, dir: right ? -1 : 1, walk: 0, side, wait: 1.1, st: 'in', x: side + (right ? 1 : -1) * i * 9, y: line, line, tx: G.x0 + 22 + i * 10 }; if (leaving) Object.assign(a, { st: 'down', x: G.x0 - 7, y: G.base - 40, wait: i * 1.1 }); fam.push(a); actors.push(a); });
  }
  function stepActor(a, dt) {
    if (a.st === 'climb') { a.y -= dt * 13; a.walk += dt; if (a.y < G.base - 40) a.gone = true; }
    else if (a.st === 'down') { a.y += dt * 13; a.walk += dt; if ((a.wait -= dt) > 0) a.y = G.base - 40; else if (a.y >= G.base) { a.y = G.base; a.st = 'off'; } }
    else if (a.st === 'off') { if (go(a, G.x0 - 7, a.line, dt)) a.st = 'out'; }
    else if (a.st === 'up') { if ((a.wait -= dt) <= 0 && go(a, G.x0 - 7, G.base + 1, dt)) a.st = 'climb'; }
    else if (a.st === 'ask' && a.fam) {
      // a family waits until everyone is there. The first one speaks, then all of them go up, or all of them leave.
      if (a.fam[0] !== a || a.fam.some(m => m.st !== 'ask') || (a.wait -= dt) > 0) return; const got = a.fam.filter(m => m.v.got);
      if (a.v.got) { floats.push({ x: a.x, y: G.base - 18, t: 0, s: '+' + got.reduce((n, m) => n + m.v.pay, 0) }); say('coin'); stove.chai = now + 6; if (got.some(m => m.v.food && Sim.isCooked(m.v.food))) stove.food = now + 8; if (a.lines) say('line', a); a.fam.forEach((m, i) => { m.st = S.up.hall && !m.v.home ? 'up' : 'out'; if (m.v.home && !i) m.hold = 'bag'; m.wait = i * .7; }); }
      else { if (a.lines) say('line', a); for (const m of a.fam) { m.st = 'out'; m.sad = true; } }
    }
    else if (a.st === 'in') { if (go(a, a.tx, a.y, dt, pace(a))) { a.st = 'ask'; a.wait = 1.1; if (a.v.got && !a.v.home && !a.fam && shelter() && !room().length) { const o = actors.filter(b => b.sit && b.st === 'drink' && !stays(b)).sort((p, q) => p.wait - q.wait)[0]; if (o) o.wait = 0; } } } // whoever has sat longest makes room
    else if (a.st === 'ask') {
      if ((a.wait -= dt) <= 0) {
        if (a.v.got) {
          floats.push({ x: a.x, y: G.base - 18, t: 0, s: '+' + a.v.pay }); say('coin'); stove.chai = now + 4; if (a.v.food && Sim.isCooked(a.v.food)) stove.food = now + 6;
          if (a.v.home) { a.hold = 'bag'; if (a.lines && Math.random() < .6) say('line', a); a.st = 'out'; return; } // iftari to take home
          const free = room(); a.seat = free[Math.random() * free.length | 0] || null; if (a.seat) a.seat.who = a;
          // with a waiter, people sit down and wait for their cup. Without one, or without a seat, they take it from the counter.
          a.order = !!(a.seat && S.staff.guddu); if (!a.order) a.hold = a.v.got; a.st = a.seat ? 'toseat' : 'drink'; a.wait = a.seat && shelter() ? 26 + Math.random() * 20 : 5 + Math.random() * 3; // under the tarp they wait for the rain or the sun to pass
        }
        else { if (a.lines) say('line', a); a.st = 'out'; a.sad = true; }
      }
    }
    else if (a.st === 'toseat') { if (go(a, a.seat.x, G.front - 1, dt)) { a.st = a.order ? 'await' : 'drink'; a.sit = true; a.y = G.front - 2; a.dir = 1; } }
    else if (a.st === 'await') { if (!S.staff.guddu) serve(a); }
    else if (a.st === 'drink') {
      const was = a.wait; a.wait = stays(a) ? Math.max(a.wait - dt, 1) : a.wait - dt; a.raise = Math.sin((a.reg ? now * .8 + a.tx : a.wait) * 2.2) > (a.reg ? .75 : .5); if (a.lines && !a.told && was - a.wait > 0 && (a.sip = (a.sip || 0) + dt) > 1) { a.told = true; if (a.reg || Math.random() < .5) say('line', a); }
      if (a.wait <= 0) { if (a.seat) { a.seat.who = null; if (S.staff.guddu) a.seat.cup = a.v.got; } a.seat = null; a.sit = false; a.raise = false; a.hold = null; a.st = 'out'; }
    }
    else if (go(a, a.side, a.y, dt, pace(a))) a.gone = true;
  }
  // The people from the khata who are here now (S.regs, from the game). They walk in when they have only just come, and are found sitting down otherwise.
  let came = '';
  function regulars() {
    const list = S.regs || []; if (!G.x0) return; if (S.dayKey !== came) { came = S.dayKey; gone.clear(); }
    for (const r of list) {
      const a = actors.find(a => a.reg === r.id && a.st !== 'out'); if (a) { a.v = r.v; a.look = r.look; a.news = r.news; continue; } if (gone.has(r.id)) continue; if (!r.v.got) gone.add(r.id); if (!r.v.got && !r.fresh) continue;
      const right = Math.random() < .35, b = { reg: r.id, news: r.news, x: right ? W + 8 : -8, y: G.line + 1, dir: right ? -1 : 1, look: r.look, v: r.v, lines: true, st: 'in', walk: 0, wait: 0, tx: G.x0 + 24 + Math.random() * 44, side: Math.random() < .5 ? -8 : W + 8 };
      if (!r.fresh) { const free = room(), s = free[free.length > 1 ? 1 : 0]; Object.assign(b, { st: 'drink', wait: 2, hold: r.v.got, told: true, x: b.tx, dir: 1 }); if (s) { s.who = b; s.cup = null; Object.assign(b, { seat: s, sit: true, x: s.x, y: G.front - 2 }); } }
      actors.push(b);
    }
  }
  const gone = new Set(), stays = a => !!a.reg && (S.regs || []).some(r => r.id === a.reg);
  const serve = a => { a.order = false; a.hold = a.v.got; a.st = 'drink'; };
  function stepGuddu(dt) {
    const o = guddu, v = 24 + 5 * S.staff.guddu, home = G.x0 + 30, y = G.front - 9, near = (list, at) => list.reduce((b, x) => !b || Math.abs(at(x) - o.x) < Math.abs(at(b) - o.x) ? x : b, null);
    const waiting = actors.filter(a => a.order && a.seat && !o.tray.includes(a)), cups = seats.filter(s => s.cup); o.tray = o.tray.filter(a => a.order && !a.gone);
    // a tray for the bazaar: he packs the wire carrier, walks off to the left, and comes back with empty glasses
    if (S.errand && S.errand !== o.did) { o.did = S.errand; o.due = true; }
    if (o.st === 'rest') {
      o.idle += dt; if (o.due) { o.due = false; o.st = 'pack'; o.wait = 1.2; } else if (waiting.length) { o.st = 'fill'; o.wait = .9; } else if (cups.length) o.st = 'clear';
      else if (o.idle > 7 && S.phase === 'day') { const free = room(); o.idle = 0; if (free.length) { o.seat = free[Math.random() * free.length | 0]; o.st = 'wipe'; o.wait = 3; } }
    }
    else if (o.st === 'pack') { stove.chai = now + .3; if ((o.wait -= dt) <= 0) o.st = 'leave'; }
    else if (o.st === 'leave') { if (go(o, -18, y, dt, v)) o.st = 'gone'; }
    else if (o.st === 'gone') { o.walk = 0; if (!S.errand) o.st = 'back'; }
    else if (o.st === 'back') { if (go(o, home, y, dt, v)) { o.dir = 1; o.idle = 0; o.st = 'rest'; } }
    else if (o.st === 'fill') { if ((o.wait -= dt) <= 0) { o.tray = waiting.slice(0, 3); o.st = 'serve'; } }
    else if (o.st === 'serve') { const a = near(o.tray, a => a.seat.x); if (!a) o.st = 'clear'; else if (go(o, a.seat.x - 5, y, dt, v)) { o.dir = 1; if (a.st === 'await') { serve(a); o.tray = o.tray.filter(b => b !== a); } } }
    else if (o.st === 'clear') { const s = o.cups < 3 && !(waiting.length && o.cups) && near(cups, s => s.x); if (!s) o.st = 'home'; else if (go(o, s.x - 5, y, dt, v)) { o.dir = 1; s.cup = null; o.cups++; } }
    else if (o.st === 'wipe') { if (waiting.length || o.seat.who) o.st = 'home'; else if (go(o, o.seat.x - 5, y, dt, v)) { o.dir = 1; if ((o.wait -= dt) <= 0) o.st = 'home'; } }
    else if (go(o, home, y, dt, v)) { o.dir = 1; o.cups = 0; o.idle = 0; o.st = 'rest'; }
  }
  const inHand = () => guddu.st === 'pack' || guddu.st === 'leave' ? 'wire' : guddu.st === 'back' ? 'wireout' : guddu.tray.length ? 'tray' + guddu.tray.map(a => CUP[a.v.got] || 'c').join('') : guddu.cups ? 'tray' + 'e'.repeat(guddu.cups) : guddu.st === 'fill' ? 'tray' : guddu.st === 'wipe' && !guddu.walk ? 'cloth' + (Math.floor(now * 4) % 2) : '';
  // Trucks drive by like everything else on this road. Now and then one pulls in for a quick chai while the dhaba is open, and none stays after closing. With truck parking they stop oftener and longer.
  function stepTruck(dt) {
    const day = S.phase === 'day', lot = !!S.up.parking;
    if (!trucks.length) trucks.push({ p: 0, x: -200, st: 'away', w: 4 }); const t = trucks[0];
    if (still.matches) { t.st = day && lot ? 'park' : 'away'; t.x = t.st === 'park' ? G.truckX : -200; return; }
    if (t.st === 'park') { t.x = G.truckX; if (!day || (t.w -= dt) <= 0) t.st = 'go'; }
    else if (t.st === 'away') { t.x = -200; if ((t.w -= dt) <= 0) { Object.assign(t, { st: 'come', p: t.p + 1, x: -92, halt: Math.random() < (lot ? .75 : S.event === 'convoy' ? .6 : .3) }); } }
    else { t.x += dt * 46; t.roll = (t.roll || 0) + dt; if (t.st === 'come' && t.halt && day && t.x >= G.truckX) { t.st = 'park'; t.w = lot ? 25 + Math.random() * 20 : 6 + Math.random() * 5; } else if (t.x > W + 10) { t.st = 'away'; t.w = S.event === 'convoy' ? 1 + Math.random() * 3 : (lv() < 2 ? 25 : 12) + Math.random() * 20; } }
  }

  // Guddu in the close-up: he comes in with whatever the street has him doing, stops at the charpai and goes off again
  const round = { k: 0, st: 'out', wait: 0, idle: 0, to: 0, hold: '', walk: 0 };
  function stepRound(dt) {
    const o = round, busy = guddu.tray.length || guddu.st === 'fill' ? 'tray' : guddu.cups || guddu.st === 'clear' ? 'cups' : guddu.st === 'wipe' || o.idle > 8 ? 'cloth' : '';
    if (still.matches) return Object.assign(o, { k: 1, to: 0, hold: 'cloth', walk: 0 });
    if (o.st === 'out') { o.idle += dt; if (busy) Object.assign(o, { st: 'in', k: 0, idle: 0, hold: busy === 'cups' ? 'plate' : busy, to: busy === 'cloth' ? 0 : Math.random() < .5 ? 0 : 1 }); }
    else if (o.st === 'in') { o.walk += dt; if ((o.k += dt / (1.9 + o.to * .7)) >= 1) { o.k = 1; o.st = 'stop'; o.walk = 0; o.wait = o.hold === 'cloth' ? 3 : 1.6; } }
    else if (o.st === 'stop') { if ((o.wait -= dt) <= 0) { o.st = 'off'; if (o.hold !== 'cloth') o.hold = o.hold === 'plate' ? 'cups' : 'plate'; } }
    else { o.walk += dt; if ((o.k -= dt / (1.9 + o.to * .7)) <= 0) Object.assign(o, { k: 0, st: 'out', idle: 0, walk: 0 }); }
  }
  // Step up to the counter. People outside go on walking about, and whoever has a cup is shown on the charpai.
  function drawNear(dt) {
    stepAll(dt); if (S.staff.guddu) stepRound(dt);
    const d = night(S.t), [a, b] = sky(S.t), wash = { rain: ['#5d7590', .68], fog: ['#ccd5da', .74], dust: ['#d39a55', .7], heat: ['#ffb040', .3] }[S.weather], dim = wash && mix(wash[0], '#10122e', d * 1.5), top = wash ? mix(a, dim, wash[1]) : a, low = wash ? mix(b, dim, wash[1] * .8) : b;
    skyLow = low; const T = col => { const o = S.weather === 'rain' ? mix(col, '#4d5f78', .18) : S.weather === 'fog' ? mix(col, low, .3) : col; return S.t > .6 && S.t < .8 ? mix(o, '#ff8a4a', .12) : o; };
    decor.paint(g, { ...S, rainfall: { drops, splashes, runoff, hash }, brolly: (c, x, y, a, lean, open) => { const what = cover(a.look, { trucker: a.v && a.v.trucker, reg: a.reg }); if (open) { c.save(); c.translate(x, y); c.scale(2, 2); rainOver(c, 0, 0, a.dir, what, !a.hold); return c.restore(); } if (what === 'shopper') return foldedBag(c, x, y); c.save(); c.translate(x, y); c.scale(2, 2); shutOne(c, 0, 0, what, lean); c.restore(); }, W, H, now, dark: d, sky: [top, low], tone: T, moving: !still.matches, CREW: { me: CREW.me, bashir: worker('bashir'), nasreen: worker('nasreen'), guddu: worker('guddu') }, cooking: { chai: now < stove.chai, food: now < stove.food }, people: actors.filter(a => a.st !== 'climb' && a.st !== 'down'), street: G, note, tube, guddu: S.staff.guddu && round.k ? round : null });
  }
  function stepAll(dt) { regulars(); for (const a of actors) stepActor(a, dt); for (let i = actors.length; i--;) if (actors[i].gone) actors.splice(i, 1); if (S.staff.guddu) stepGuddu(dt); stepGuests(dt); floats.length = 0; }
  function draw(ms) {
    const dt = Math.max(0, Math.min(.1, (ms - lastT) / 1000 || 0)); lastT = ms; if (!still.matches) now += dt; if (S.place && P) { if (G.x0) stepAll(dt); place = place || Place({ R, mix, oval, sheet, mini, text, textWidth, flower, band, C, decor, KEEPER }); return place.paint(g, { ...S, ...P, now, dark: night(S.t), moving: !still.matches }); } if (S.near) return drawNear(dt);
    paintBg(); g.drawImage(bg, 0, 0); clouds(); g.drawImage(land, 0, 0); if (S.tyohar && S.weather !== 'rain') kites(false); if (S.azadi) azadi(false); street(dt);
    if (W > 230 && lv() >= 3) { hen(g, 34 + Math.sin(now * .2) * 6, G.yard + 9, 0); hen(g, 47 + Math.sin(now * .17 + 2) * 5, G.yard + 13, 1); }
    regulars(); if (S.phase === 'day' || actors.length) { for (const a of actors) stepActor(a, dt); for (let i = actors.length; i--;) if (actors[i].gone) actors.splice(i, 1); }
    if (S.staff.guddu) stepGuddu(dt); stepTruck(dt);
    if (S.event === 'shaadi' || S.wed) nearby(g); if (lv() >= 2) market(g); if (S.up.store) pantry(g); if (S.up.hall) stairs(g); if (S.roof && S.phase === 'day' && S.t < .97) Basant.mine(TT(), S.roof, G.x0 + 6, G.hw - 12, G.base - (S.up.hall ? 94 : 62), Math.max(4, G.base - (S.up.hall ? 150 : 118))); hut(g); if (S.event === 'cricket') nearby(g); S.up.lights ? meter(g) : lv() >= 3 && borrowed(g); if (S.fest) garlands(g); if (W > 230 && lv() >= 4) dog(g, G.x0 + G.hw + G.ax + (S.dish ? -24 : 18), G.road - 9); const n = 1 + (S.up.charpai | 0), list = [];
    // on a phone there is no space for a sign of its own, so the town board carries the P
    // the stop for the buses from Lahore, by the milestone
    if (S.bus) { const X = W > 230 ? G.x0 + G.hw + G.ax + 42 : W - 31, Y = G.road - (S.dish || S.baba ? 14 : 2); list.push([Y - 1, () => { R(g, X + 6, Y - 17, 2, 18, C.dtin); R(g, X + 6, Y - 17, 1, 18, C.steel); R(g, X - 1, Y - 27, 16, 11, '#2a1430'); R(g, X, Y - 26, 14, 9, '#2456a8'); R(g, X, Y - 26, 14, 1, '#6aa3ea'); mini(g, 'BUS', X + 2, Y - 24, '#ffffff'); R(g, X, Y - 18, 14, 1, C.gold); }]); }
    if (S.up.parking && W > 230) { const X = G.truckX + 82 > G.x0 ? 2 : G.x0 - 34, Y = G.line - 34; list.push([G.line - 6, () => { R(g, X + 4, Y + 8, 2, 20, C.dwood); town.park(g, X, Y); }]); }
    // in the rain with no tarp over them they are stood on end against the counter, out of the wet
    if (wetOut() && !S.up.tarp) list.push([G.base + 4, () => { const aside = S.up.slate === 1 ? 20 : 0; if (!S.up.charpai) return benchUp(g, G.x0 + G.hw - 20 - aside, G.base + 4); for (let i = Math.min(3, n) - 1; i >= 0; i--) stood(g, G.x0 + G.hw - 22 - aside - i * 8, G.base + 4 - (i % 2)); }]);
    else for (let i = 0; i < Math.min(3, n); i++) list.push([G.front - 3, () => (S.up.charpai ? charpai : bench)(g, G.x0 - 6 + i * 37, G.front)]);
    for (const a of actors) if (a.st !== 'climb' && a.st !== 'down') list.push([a.sit ? G.front - 2 : a.y, () => { soul(g, a, a.sit ? G.front - 1 : a.y); if (a.sit && a.hold && a.v.food === 'kulfi') { const X = Math.round(a.x) + 7, Y = G.front - 15; R(g, X, Y, 3, 5, '#f3deb0'); R(g, X, Y, 1, 5, '#fffaf0'); R(g, X + 1, Y + 2, 1, 1, '#77b045'); R(g, X + 1, Y + 5, 1, 3, C.lwood); } else if (a.sit && a.hold && (a.v.food || a.v.got === 'iftari')) { const X = Math.round(a.x) + 5, Y = G.front - 12, col = { paratha: '#e0a650', rusk: '#d9a05a', pakora: '#f0a02c', samosa: '#e0b060', kabab: '#8a4a2c', naan: '#e8b765', sewaiyan: '#fff3d8', tikka: '#a8441c', kandi: '#c05a72', halwa: '#f0601f', saag: '#4f8a34', tarbooz: '#e8304a', bhutta: '#ffd24a' }[a.v.food] || '#f0a02c'; R(g, X, Y + 2, 7, 1, '#fff8ec'); R(g, X + 1, Y, 5, 2, col); R(g, X + 1, Y, 3, 1, mix(col, '#ffffff', .35)); } }]);
    stepGuests(dt); for (const a of guests) list.push([a.y, () => guest(g, a)]);
    for (const a of actors) if (a.news && a.st === 'drink') list.push([G.front + 9, () => note(g, Math.round(a.x) + 1, Math.round(a.y) - (a.sit ? 34 : 38) - (Math.sin(now * 3) > .4 ? 1 : 0))]);
    for (const s of seats) if (s.cup) list.push([G.front - 2, () => { const X = Math.round(s.x) + 5, Y = G.front - 13; R(g, X, Y, 3, 4, '#eefaf8'); R(g, X, Y + 3, 3, 1, '#d9b48c'); }]);
    if (S.staff.guddu) list.push([G.front - 8, () => { const cart = guddu.did.endsWith('shadi') && ['leave', 'back'].includes(guddu.st); if (cart) Shadi.cart(TT(), Math.round(guddu.x) + (guddu.st === 'leave' ? -16 : -20), guddu.y, guddu.st === 'leave'); person(g, guddu.x, guddu.y, worker('guddu'), { dir: guddu.dir, walk: guddu.walk, hold: cart ? '' : inHand() }); if (wetOut() && !under(guddu.x) && ['leave', 'back'].includes(guddu.st)) rainOver(g, guddu.x, guddu.y, guddu.dir, 'shopper'); }]);
    if (S.up.tarp) for (const x of [shade()[0] + 1, shade()[1] - 3]) list.push([G.front + 1, () => bamboo(g, x)]);
    if (S.up.lights) for (const [x, d] of posts()) list.push([G.front - 4, () => lampPost(g, x, d)]);
    if (S.fest === 'dhol') list.push([G.front + 4, () => dholi(g, G.x0 + 12, G.front + 5)]); if (S.fest === 'mithai') list.push([G.front + 3, () => mithai(g, G.x0 + 4, G.front + 4)]);
    if (S.up.radio && S.tuned) decor.notes(g, G.x0 + 6, G.base - 31, now, !still.matches);
    if (S.table && S.phase === 'day') { const p = tableAt(); if (p && p[1] < G.road) list.push([p[1] + 7, () => dastarkhwan(p, dt)]); }
    const cart = S.dish || S.baba; if (cart) { const x = thelaX(), y = thelaY(), T = TT(); list.push([y - 8, () => { Thela.man(T, x, y, thelaMan, cart); if (wetOut()) { R(g, x + 31, y - 40, 1, 26, '#4a3a44'); chhatri(g, x + 26, y - 47, '#c4142d'); } }]); list.push([y, () => Thela.paint(T, cart, x, y, !S.dish || S.rh !== undefined && S.holy && S.holy.id !== 'eid' && (S.phase !== 'day' || S.rh < 1.9))]); }
    if (!verge()) for (const a of herdAt()) list.push([a.y, () => Bakra.mine(TT(), a.id, a.x, a.y, { haar: a.haar, hop: now - hopAt < .6 ? (now - hopAt) / .6 : 0 })]);
    if (S.grill && S.phase === 'day') { const x = W > 230 ? G.x0 - 32 : G.x0 + G.hw + 1, y = W > 230 ? G.front + 6 : G.yard + 12; list.push([y - 1, () => Bakra.grill(TT(), x, y)]); }
    if (S.azadi && S.mast) { const [x, y, top] = mastAt(); list.push([y - 1, () => { R(g, x - 3, y - 2, 7, 3, '#d8cfc0'); Azadi.pole((a, b, w, h, k) => R(g, a, b, w, h, k), x, top, y - 1); const u = S.flagUp || 0; if (u) Azadi.flag(g, x + 1, Math.round(top + (1 - u) * (y - top - 22)), 24, 16, now, S.weather === 'rain' ? .45 : 1); }]); }
    if (S.stall) { const [x, y] = stallAt(); list.push([y, () => Azadi.stall(TT(), x, y, { ...S.stall, rain: S.weather === 'rain' })]); }
    if (S.wed && S.wed.deg) { const [x, y] = degAt(); list.push([y - 1, () => Shadi.deg(TT(), x, y)]); }
    if (big()) list.push([slateY(), () => slate(g)]); else if (S.up.slate) list.push([G.base + 1, () => deskSlate(g)]); list.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
    hearth(night(S.t)); stepTraffic(dt);
    const t = trucks[0]; if (t.x > -90 && t.x < W + 8) truck(g, t.x, G.truckY + (t.st === 'park' ? 0 : Math.floor(now * 9) % 2), t.p, t.st === 'park' ? 0 : t.roll);
    if (S.town) nearSide(); feastDay(dt); stepPath(dt); stepTrain(dt); weather(); const dark = night(S.t); if (dark > .02) lights(dark); if (S.tyohar && dark > .3 && S.weather !== 'rain') kites(true); if (S.stall && dark > .1) { const [x, y] = stallAt(); halo(x + 44, y - 16, 26, dark); R(g, x + 43, y - 17, 3, 5, C.gold); R(g, x + 44, y - 16, 1, 3, '#fffaf0'); R(g, x + 44, y - 19, 1, 2, '#2a1430'); } if (S.azadi) { if (dark > .3) azadi(true); buntings(); } hearth(dark, true); if (S.dish && dark > .1) { const T = TT(), [x, y] = Thela.lamp(T, thelaX(), thelaY()); halo(x, y, 22, dark * .9); } if (S.holy) feastLights(dark); if (S.wed && dark > .1) wedLights(dark); if (S.azan) azan();
    for (const f of floats) { f.t += dt; } while (floats[0] && floats[0].t > 1.2) floats.shift();
    for (const f of floats) { const y = f.y - f.t * 14; R(g, f.x - 3, y, 6, 6, C.dgold); R(g, f.x - 2, y - 1, 4, 8, C.dgold); R(g, f.x - 2, y, 4, 6, C.gold); R(g, f.x - 1, y + 1, 1, 4, '#fff3b0'); }
    if (S.party) for (let i = 0; i < 70; i++) R(g, (i * 53 + Math.sin(now * 2 + i) * 6) % W, (i * 31 + now * (22 + i % 5 * 7)) % H, 2, 2, [C.gold, C.pink, C.teal, C.white][i % 4]);
  }
  // somebody has something to tell
  function note(c, x, y) { R(c, x - 5, y, 11, 8, '#2a1430'); R(c, x - 6, y + 1, 13, 6, '#2a1430'); R(c, x - 5, y + 1, 11, 6, '#fff8ec'); R(c, x - 1, y + 7, 3, 2, '#fff8ec'); R(c, x, y + 9, 1, 1, '#2a1430'); for (const q of [-3, 0, 3]) R(c, x + q, y + 3, 1, 2, C.red); }
  // After dark the yard falls into blue shadow, and lamps cut warm pools out of it. The pools are painted once.
  function lights(d) {
    const key = [W, H, Math.round(d * 40), +!!S.up.tarp, +!!S.up.store, +!!(S.up.lights && lamps()), +lamps(), +!!S.up.hall, +!!S.dish, +!!(S.town && S.town.batti), lv()].join(), lx = G.x0 + 52, ly = G.base - 20;
    if (key !== maskKey) {
      maskKey = key; const m = mask.getContext('2d'), w = glow.getContext('2d'), N = 14; m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, W, H); for (let y = 0; y < H; y++) { m.fillStyle = `rgba(15,16,62,${d * (.35 + .95 * Math.max(0, Math.min(1, (y - G.hz + 50) / 46)))})`; m.fillRect(0, y, W, 1); } m.globalCompositeOperation = 'destination-out'; w.clearRect(0, 0, W, H);
      const pool = (x, y, rx, ry, k) => { for (let i = N; i; i--) { const u = 1 - (i - 1) / N; oval(m, x, y, rx * i / N, Math.round(ry * i / N), `rgba(0,0,0,${k * (.04 + u * .32)})`); oval(w, x, y, rx * i / N, Math.round(ry * i / N), `rgba(255,150,50,${k * d * (.012 + u * .05)})`); } };
      const own = lamps() || S.deco.lights === 'laltain'; pool(lx, ly, own ? 118 : 72, own ? 62 : 44, own ? 1 : .8); pool(G.x0 + 14, G.base - 14, 20, 18, .4); pool(lx, G.base - 60, 62, 26, .45); if (S.up.hall && lamps()) pool(lx, G.base - 78, 66, 24, .9); if (lv() >= 2) pool(storeX() + 22, G.base - 13, 30, 24, .7); if (S.up.store) pool(G.x0 + G.hw + 6, G.base - 18, 18, 24, .5); if (S.dish) pool(thelaX() + 20, thelaY() - 14, 34, 25, .9); if (S.up.tarp) pool(G.x0 - 14, G.base - 10, 34, 24, .5);
      if (S.town && S.town.batti) for (const x of every(33, 94)) { pool(x - 8, nearFoot() - 3, 40, 13, .75); pool(x - 6, nearFoot() - 28, 12, 9, .6); }
      if (S.up.lights && lamps()) for (const [x, k] of posts()) { pool(x + k * 14, G.front + 1, 44, 17, .8); pool(x + k * 11, G.front - 46, 16, 12, .6); }
    }
    g.drawImage(mask, 0, 0); g.globalCompositeOperation = 'lighter'; g.drawImage(glow, 0, 0);
    // windows and shop fronts in the town, except the ones behind the dhaba
    let nth = 0; const hid = [[G.x0 - (S.up.tarp ? 13 : 4), G.x0 + G.hw + 4 + G.ax], [G.x0 + 10, G.x0 + 88], [storeX() - 2, storeX() + 48]]; for (const [x, y, w, h] of town.lamps()) { if (!power() && nth++ % 6 || hid.some(([a, b], i) => x + w > a && x < b && y > G.base - [54, 88, 54][i])) continue; g.fillStyle = `rgba(255,196,92,${d * 1.5})`; g.fillRect(x, y, w, h); g.fillStyle = `rgba(255,150,50,${d * .22})`; g.fillRect(x - 2, y - 2, w + 4, h + 4); }
    // the light falling from each lamp, with a few moths in it
    if (S.up.lights && lamps()) for (const [x, k] of posts()) { const X = x + k * 11, Y = G.front - 47; for (let j = 0; j < 44; j += 2) { const w = 3 + j * .42; g.fillStyle = `rgba(255,222,140,${d * .26 * (1 - j / 52)})`; g.fillRect(Math.round(X - w), Y + j, Math.round(w * 2), 2); } oval(g, X, Y, 5, 4, `rgba(255,226,150,${d * .6})`); if (!still.matches) for (let i = 0; i < 3; i++) R(g, X + Math.sin(now * (2.3 + i * .7) + i * 2) * (5 + i * 2), Y + 3 + Math.cos(now * (3.1 + i * .5) + i) * 4, 1, 1, '#fff6cf'); }
    if (S.town && S.town.batti) for (const x of every(33, 94)) { const X = x - 5, Y = nearFoot() - 27; for (let j = 0; j < 26; j += 2) { const w = 2 + j * .5; g.fillStyle = `rgba(240,240,200,${d * .24 * (1 - j / 32)})`; g.fillRect(Math.round(X - w), Y + j, Math.round(w * 2), 2); } oval(g, X, Y, 4, 3, `rgba(255,246,200,${d * .7})`); }
    const lamp = S.deco.lights; for (let i = 0; i < 12; i++) { if (lamp === 'neon' || lamp === 'laltain' && i % 4 !== 1 || lamp !== 'laltain' && !lamps() || !lamp && lv() < 3) continue; const x = G.x0 + i * 9.45, y = G.base - 44; oval(g, x + 1, y + 1, 3, 3, `rgba(255,190,90,${d * .5})`); }
    if (train && line()) { for (let i = train.n; i > 0; i--) { const X = Math.round(train.x - i * 78); if (X < -84 || X > W || (i + train.i) % 3 === 2) continue; for (let j = 0; j < 8; j++) { g.fillStyle = `rgba(255,214,130,${d * .55})`; g.fillRect(X + 11 + j * 7, rails() - 19, 5, 6); } } for (let i = 0; i < 30; i += 2) { g.fillStyle = `rgba(255,236,170,${d * .5 * (1 - i / 32)})`; g.fillRect(Math.round(train.x + 77 + i), Math.round(rails() - 18 - i * .1), 2, Math.round(3 + i * .4)); } }
    const t = trucks[0]; for (let i = 0; i < 26; i += 2) { g.fillStyle = `rgba(255,220,140,${d * .5 * (1 - i / 28)})`; g.fillRect(Math.round(t.x + 80 + i), Math.round(G.truckY - 19 + i * .22), 2, Math.round(3 + i * .55)); }
    for (const v of traffic) if (!RIDES[v.k].legs) for (let i = 0; i < 22; i += 2) { g.fillStyle = `rgba(255,220,140,${d * .45 * (1 - i / 24)})`; g.fillRect(Math.round(v.x - i), Math.round(G.road - 4 + i * .2), 2, Math.round(3 + i * .4)); }
    g.globalCompositeOperation = 'source-over'; if (!still.matches && S.weather === 'clear') for (let i = 0; i < 9; i++) if (Math.sin(now * 2 + i * 2.1) > .1) R(g, (i * 43 + Math.sin(now * .5 + i) * 9 + W) % W, G.hz + 6 + (i * 17) % 22 + Math.sin(now * .8 + i * 3) * 4, 1, 1, '#e8ff8a');
  }
  const hearth = (dark, lit) => Season.fire(S.season, { R, oval, g, x: G.x0 + 82, y: G.road - 5, now, moving: !still.matches, dark, weather: S.weather, lit });
  // Rain in three depths: far drops short, faint and slow, near ones long, bright and quick. All fall on one slant,
  // each drawn along the way it travels and starting from a new place every time round, so that no pattern shows
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  const DEPTH = [[3, 140, 'rgba(188,210,232,.38)'], [4, 180, 'rgba(204,224,242,.52)'], [6, 230, 'rgba(226,240,252,.72)']], SLANT = .25;
  function drops(c, W, H, m, dry, big = 0) {
    const n = Math.max(80, Math.min(320, Math.round(W * H / 250))), span = W + H * SLANT;
    for (let i = 0; i < n; i++) {
      const [len0, v, col] = DEPTH[i % 20 < 9 ? 0 : i % 20 < 16 ? 1 : 2], len = len0 + big, round = H + len, at = m * v * (.9 + hash(i, 1) * .2) + hash(i, 2) * round, turn = Math.floor(at / round), y = at - turn * round - len,
        x = ((i * .618034 + hash(i, 3 + turn % 101) * .3) % 1) * span - y * SLANT;
      c.fillStyle = col;
      for (let j = 0; j < len; j += 2) { const X = Math.round(x - j * SLANT), Y = Math.round(y + j), h = Math.min(2, len - j); if (X >= 0 && X < W && !dry(X, Y) && !dry(X, Y + h - 1)) c.fillRect(X, Y, 1, h); }
    }
  }
  // where drops land: a fleck, then two thrown out to either side. at(a, b) turns two chances into a place
  function splashes(c, n, m, at, dry) {
    for (let i = 0; i < n; i++) {
      const t = m * (1.7 + hash(i, 4) * .7) + hash(i, 5), turn = Math.floor(t), k = t - turn; if (k > .36) continue;
      const [x, y] = at(hash(i, 6 + turn % 89), hash(i, 7 + turn % 83)).map(Math.round); if (dry(x, y)) continue;
      c.fillStyle = `rgba(220,238,250,${.8 - k})`;
      if (k < .1) c.fillRect(x, y - 2, 1, 3);
      else { const d = k < .22 ? 2 : 3, up = k < .22 ? 1 : 0; c.fillRect(x - d, y - up, 1, 1); c.fillRect(x + d, y - up, 1, 1); if (up) c.fillRect(x - 1, y, 3, 1); }
    }
  }
  // water running off the two ends of the roof
  function runoff(c, m, xs, from, to) { if (!m) return; c.fillStyle = 'rgba(214,234,248,.8)'; xs.forEach((x, i) => { for (let j = 0; j < 2; j++) { const k = (m * 1.15 + i * .43 + j * .5) % 1; c.fillRect(x, Math.round(from + k * k * (to - from)), 1, 2); if (k < .1) c.fillRect(x - 1, to + 1, 3, 1); } }); }
  // no drops inside the dhaba or under the tarp
  const dry = (x, y) => under(x) && y > lip(x) && y < G.front + 2 || x > G.x0 + 3 && x < G.x0 + G.hw - 3 && y > G.base - 45 && y < G.base + 1;
  function weather() {
    Season.air(S.season, { R, oval, g, W, H, G, now, moving: !still.matches, dark: night(S.t), weather: S.weather });
    const w = S.weather, m = still.matches ? 0 : now;
    if (w === 'rain') { drops(g, W, H, m, dry);
      if (m) { splashes(g, Math.round(W * (H - G.yard) / 650), m, (a, b) => [a * W, G.yard + 4 + b * (H - G.yard - 5)], dry);
        // on the roof, and on the board above it
        if (!S.up.hall) splashes(g, 7, m + 7.3, a => { const x = G.x0 - 3 + a * (G.hw + 6); return [x, x > G.x0 + 12 && x < G.x0 + 86 ? G.base - 70 : G.base - 55]; }, () => false); }
      if (!S.up.tarp) runoff(g, m, [G.x0 - 3, G.x0 + G.hw + 2], G.base - 43, G.base + 2);
      if (S.up.tarp && m) { const [a, z] = shade(); g.fillStyle = 'rgba(214,234,246,.75)'; for (let i = 0; a + 3 + i * 12 < z; i++) { const x = a + 3 + i * 12, y0 = lip(x) + 4, k = (m * (1.1 + hash(i, 9) * .4) + hash(i, 10)) % 1, y = Math.round(y0 + k * k * (G.front + 2 - y0)); g.fillRect(x, y, 1, 2); if (k < .12) g.fillRect(x - 1, G.front + 3, 3, 1); } } }
    if (w === 'fog') { for (let y = -30; y < H - G.hz; y += 2) { const k = .2 + .13 * Math.sin(y * .13 + m * .35) + .07 * Math.sin(y * .31 - m * .5); g.fillStyle = `rgba(228,234,238,${Math.max(0, k * (y < 0 ? 1 + y / 34 : 1 - y / (H - G.hz) * .55))})`; g.fillRect(0, G.hz + y, W, 2); } }
    if (w === 'dust') { g.fillStyle = 'rgba(205,140,70,.26)'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,220,160,.6)'; for (let i = 0; i < 60; i++) g.fillRect(Math.round((i * 67 + m * (90 + i % 7 * 14)) % W), Math.round((i * 29) % H + Math.sin(m * 3 + i) * 3), 3 + i % 4, 1); }
    if (w === 'heat') { g.fillStyle = 'rgba(255,190,60,.1)'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,245,210,.35)'; for (let i = 0; i < 10; i++) g.fillRect(Math.round((i * 43 + Math.sin(m * 2 + i) * 4) % W), G.road + 1 + (i * 5) % 12, 14, 1); }
  }

  // ---- icons for the page, drawn once and handed over as pictures
  const icon = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c.toDataURL(); };
  const disc = (c, x, y, r, col) => { for (let j = -r; j < r; j++) { const q = Math.round(Math.sqrt(r * r - (j + .5) ** 2)); R(c, x - q, y + j, q * 2, 1, col); } };
  const cloud = (c, y, a, b) => { disc(c, 6, y + 4, 4, a); disc(c, 11, y + 2, 5, a); disc(c, 15, y + 5, 3, a); R(c, 3, y + 5, 14, 3, b); };
  function icons() {
    const I = {}; I.chhikka = icon(20, 20, c => Bazaar.carrier((x, y, w, h, k) => R(c, x, y, w, h, k), 2, 2));
    // a small picture of each season: its sky, its field and what is in the air
    Thela.icons(I, { icon, R, C, disc, oval });
    Chand.icons(I, { icon, R, C, disc, oval }); Basant.icons(I, { icon, R }); Azadi.icons(I, { icon, R }); Bakra.icons(I, { icon }); Shadi.icons(I, { icon }); Dada.icons(I, { icon, R }); Neki.icons(I, { icon, R }); Kameti.icons(I, { icon, R }); Object.assign(I, Roznamcha.icons(icon, { R }));
    for (const id of ['khizan', 'sardi', 'basant', 'bahar', 'garmi', 'barsaat']) I['m-' + id] = icon(24, 24, c => { const q = Season.look(id), sky = { khizan: '#f3c98a', sardi: '#cfdbe2', basant: '#8fd0f5', bahar: '#a9defa', garmi: '#ffd98a', barsaat: '#7f9fb5' }[id]; R(c, 0, 0, 24, 24, '#1c1226'); R(c, 1, 1, 22, 22, sky); R(c, 1, 14, 22, 9, q.grass[0]); R(c, 1, 14, 22, 1, q.grass[1]); for (let i = 0; i < 26 / Math.max(1, q.n / 3); i++) R(c, 2 + i * 7 % 20, 15 + i * 5 % 7, 1, 1, q.dots[i % q.dots.length]);
      if (id === 'khizan') { R(c, 11, 8, 2, 9, '#6b4630'); disc(c, 12, 7, 5, '#d98a2c'); disc(c, 10, 5, 3, '#e8b03c'); for (const [x, y] of [[4, 11], [18, 9], [6, 17], [17, 16]]) R(c, x, y, 2, 1, '#c4602c'); }
      if (id === 'sardi') { for (const [x, y, w] of [[2, 5, 14], [6, 8, 15], [2, 11, 12]]) R(c, x, y, w, 1, '#ffffff'); R(c, 9, 19, 7, 2, '#5a3a2a'); R(c, 10, 14, 5, 5, '#ff8a2a'); R(c, 11, 12, 3, 5, '#ffb52e'); R(c, 12, 14, 1, 4, '#fff0b0'); }
      if (id === 'basant') { for (let j = 0; j < 9; j++) { const w = j < 5 ? j : 8 - j; R(c, 14 - w, 2 + j, w + 1, 1, '#ff4f9a'); R(c, 15, 2 + j, w, 1, '#ffd21a'); } for (let j = 0; j < 8; j++) R(c, 13 - j, 11 + (j >> 1), 1, 1, '#fffaf0'); }
      if (id === 'bahar') for (let i = 0; i < 7; i++) { R(c, 3 + i * 3, 9 + i % 2, 1, 10, '#a07a28'); R(c, 2 + i * 3, 6 + i % 2, 3, 5, '#ffd968'); R(c, 3 + i * 3, 5 + i % 2, 1, 5, '#fff0b0'); }
      if (id === 'garmi') { disc(c, 12, 8, 5, '#fff4b8'); disc(c, 12, 8, 3, '#ffc21a'); disc(c, 17, 18, 3, '#ff9a2e'); R(c, 16, 14, 1, 2, '#3c7330'); R(c, 17, 14, 3, 1, '#4f9a48'); }
      if (id === 'barsaat') { disc(c, 8, 6, 4, '#e6eef4'); disc(c, 14, 5, 4, '#f4f8fb'); R(c, 5, 6, 14, 4, '#d5e0e8'); for (const [x, y] of [[6, 12], [11, 11], [16, 12], [8, 16], [14, 16], [19, 15]]) R(c, x, y, 1, 3, '#e4f4ff'); } });
    I.jantri = icon(20, 20, c => { R(c, 9, 0, 2, 2, C.steel); R(c, 3, 2, 15, 18, '#c9b894'); R(c, 2, 1, 15, 18, '#fffaf0'); R(c, 2, 1, 15, 6, '#0f7a48'); R(c, 2, 1, 15, 1, '#3fa872'); R(c, 11, 3, 3, 3, '#fffaf0'); R(c, 12, 3, 2, 2, '#0f7a48'); R(c, 5, 3, 1, 2, '#fffaf0'); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) R(c, 4 + i * 3, 9 + j * 3, 2, 2, i === 3 ? C.red : j === 1 && i === 1 ? '#0f7a48' : '#8a7a68'); });
    I.moon = icon(20, 20, c => { for (let j = 0; j < 14; j++) for (let i = 0; i < 14; i++) if (Math.hypot(i - 6.5, j - 6.5) < 7 && Math.hypot(i - 10, j - 5) > 6) R(c, i + 2, j + 3, 1, 1, '#fff3c4'); for (const [x, y] of [[15, 13], [17, 5], [14, 4]]) R(c, x, y, 1, 1, '#ffffff'); });
    I.clear = icon(20, 20, c => { for (const [x, y] of [[9, 0], [9, 17], [0, 9], [17, 9], [3, 3], [15, 3], [3, 15], [15, 15]]) R(c, x, y, 2, 2, C.gold); disc(c, 10, 10, 6, C.gold); disc(c, 9, 9, 4, '#ffe58a'); });
    I.rain = icon(20, 20, c => { cloud(c, 2, '#dfe9ef', '#a9bccb'); for (const [x, y] of [[4, 12], [9, 14], [14, 12], [6, 16], [12, 17]]) R(c, x, y, 1, 3, '#7fd4ff'); });
    I.fog = icon(20, 20, c => { for (let i = 0; i < 5; i++) R(c, [3, 1, 5, 2, 6][i], 3 + i * 3, [12, 17, 13, 15, 10][i], 2, i % 2 ? '#b9c6cd' : '#eef3f5'); });
    I.heat = icon(20, 20, c => { disc(c, 10, 8, 7, '#ff8a1c'); disc(c, 10, 8, 5, C.gold); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R(c, 3 + i * 5 + j % 2, 15 + j, 2, 1, '#ff8a1c'); });
    I.dust = icon(20, 20, c => { for (let i = 0; i < 8; i++) R(c, 10 - (8 - i) + Math.round(Math.sin(i) * 2), 2 + i * 2, (8 - i) * 2, 1, i % 2 ? '#e8b36c' : '#f5d6a0'); });
    I.cricket = icon(20, 20, c => { for (let i = 0; i < 9; i++) R(c, 3 + i, 14 - i, 4, 3, '#f0cf94'); for (let i = 0; i < 4; i++) R(c, 12 + i, 5 - i, 2, 2, C.dwood); disc(c, 15, 14, 3, C.red); R(c, 14, 12, 1, 4, C.white); });
    I.convoy = icon(84, 60, c => truck(c, 0, 57, 0)); I.parking = icon(84, 60, c => truck(c, 0, 57, 1));
    I.shaadi = icon(20, 20, c => { for (let i = 0; i < 4; i++) { R(c, 1 + i * 5, 3, 1, 8 + i % 2 * 4, C.gold); flower(c, i * 5, 11 + i % 2 * 4, i % 2 ? C.pink : '#ff8a1c', C.white); } R(c, 0, 1, 20, 2, C.pink); });
    I.bijli = icon(20, 20, c => { disc(c, 10, 8, 6, '#6f7a92'); R(c, 7, 14, 6, 3, C.steel); R(c, 9, 6, 2, 6, '#4a5268'); for (let i = 0; i < 18; i++) R(c, 1 + i, 1 + i, 2, 2, '#ff5a5a'); });
    I.petrol = icon(20, 20, c => { R(c, 3, 2, 9, 16, C.red); R(c, 5, 4, 5, 5, C.white); R(c, 2, 17, 11, 2, C.dred); R(c, 13, 6, 2, 9, C.gold); R(c, 12, 5, 2, 2, C.gold); R(c, 15, 12, 2, 3, C.gold); });
    I.chai = icon(20, 20, c => { R(c, 5, 5, 9, 13, '#dff1ef'); R(c, 6, 8, 7, 9, C.tea); R(c, 6, 7, 7, 1, '#e0ae78'); R(c, 5, 5, 1, 13, '#fff'); R(c, 7, 1, 1, 3, '#fff'); R(c, 10, 0, 1, 3, '#fff'); });
    I.paratha = icon(20, 20, c => { disc(c, 10, 11, 9, C.steel); disc(c, 10, 10, 7, '#c98232'); disc(c, 9, 9, 6, '#eab25c'); for (const [x, y] of [[6, 7], [11, 9], [8, 12], [12, 5]]) R(c, x, y, 2, 1, '#9c5a1d'); });
    const plate = c => { R(c, 1, 15, 18, 2, '#fff8ec'); R(c, 4, 17, 12, 1, '#c9d5dc'); };
    I.packet = icon(20, 20, c => { R(c, 4, 3, 12, 14, C.ink); R(c, 5, 3, 10, 14, '#c4142d'); for (let i = 5; i < 15; i += 2) { R(c, i, 2, 1, 1, '#c4142d'); R(c, i, 17, 1, 1, '#c4142d'); } R(c, 6, 5, 8, 2, '#ffc61a'); R(c, 6, 8, 8, 7, '#fff8ec'); for (const [x, y, k] of [[7, 9, '#e8a020'], [9, 11, '#8a4a1c'], [11, 9, '#77b045'], [12, 12, '#e8a020'], [8, 13, '#c4142d'], [11, 13, '#8a4a1c']]) R(c, x, y, 2, 1, k); });
    I.matka = icon(20, 22, c => decor.matka(c, 3, 21));
    I.rusk = icon(20, 20, c => { plate(c); for (const [x, y] of [[2, 11], [10, 11], [6, 7]]) { R(c, x, y, 8, 4, '#b9742f'); R(c, x, y, 8, 3, '#e0a458'); R(c, x + 1, y, 6, 1, '#f6cf90'); for (let i = 0; i < 3; i++) R(c, x + 1 + i * 2, y + 1 + i % 2, 1, 1, '#c98a45'); } });
    I.nimbu = icon(20, 20, c => { R(c, 5, 4, 10, 15, '#dff4f0'); R(c, 6, 7, 8, 11, '#f4e36a'); R(c, 6, 7, 2, 11, '#fbf3a8'); R(c, 9, 9, 3, 3, '#fffbe0'); R(c, 11, 13, 2, 2, '#fffbe0'); disc(c, 15, 5, 4, '#e8c81e'); disc(c, 15, 5, 3, '#fff6a8'); R(c, 15, 2, 1, 6, '#e8c81e'); R(c, 12, 5, 6, 1, '#e8c81e'); R(c, 7, 0, 1, 8, C.pink); R(c, 5, 3, 3, 2, C.green); });
    I.ice = icon(12, 12, c => { for (const [x, y] of [[0, 5], [6, 6], [3, 0]]) { R(c, x, y, 6, 6, '#8fd3ea'); R(c, x, y, 5, 5, '#c8f0fb'); R(c, x + 1, y + 1, 2, 1, '#fff'); } });
    I.salt = icon(12, 12, c => { R(c, 3, 0, 6, 3, C.steel); R(c, 4, 1, 1, 1, '#14141c'); R(c, 7, 1, 1, 1, '#14141c'); R(c, 2, 3, 8, 9, '#dff1ef'); R(c, 3, 6, 6, 5, '#b9a7b8'); R(c, 3, 6, 6, 1, '#d8c9d8'); });
    I.nuts = icon(12, 12, c => { for (const [x, y, a, b] of [[0, 1, '#a8622a', '#d9965a'], [6, 0, '#7fae4a', '#c4e38f'], [3, 6, '#a8622a', '#d9965a'], [8, 6, '#7fae4a', '#c4e38f']]) { R(c, x, y + 1, 4, 4, a); R(c, x + 1, y, 2, 6, a); R(c, x + 1, y + 1, 1, 3, b); } });
    I.ghee = icon(12, 12, c => { R(c, 2, 1, 8, 2, C.red); R(c, 1, 3, 10, 9, '#f4c542'); R(c, 1, 3, 2, 9, '#ffe58a'); R(c, 4, 6, 5, 3, '#fff8ec'); });
    I.flame = icon(12, 12, c => { R(c, 3, 4, 6, 7, '#ff5a1c'); R(c, 2, 6, 8, 4, '#ff5a1c'); R(c, 5, 1, 2, 4, '#ff5a1c'); R(c, 4, 6, 4, 5, C.gold); R(c, 5, 8, 2, 3, '#fff3b0'); R(c, 3, 11, 6, 1, C.dwood); });
    I.mirch = icon(12, 12, c => { R(c, 8, 0, 2, 3, C.green); R(c, 6, 2, 4, 3, '#e0261c'); R(c, 4, 4, 5, 3, '#e0261c'); R(c, 2, 7, 5, 2, '#e0261c'); R(c, 0, 9, 4, 1, '#e0261c'); R(c, 7, 3, 1, 2, '#ff8f7a'); R(c, 5, 5, 1, 2, '#ff8f7a'); });
    I.chutney = icon(12, 12, c => { R(c, 1, 5, 10, 5, '#fff8ec'); R(c, 3, 10, 6, 1, '#c9d5dc'); R(c, 2, 4, 8, 3, C.green); R(c, 3, 4, 3, 1, '#8fe09a'); R(c, 7, 5, 1, 1, C.red); });
    I.aloo = icon(12, 12, c => { R(c, 2, 3, 8, 7, '#c99a56'); R(c, 1, 4, 10, 5, '#c99a56'); R(c, 3, 3, 4, 2, '#e6c083'); for (const [x, y] of [[4, 6], [8, 5], [6, 8]]) R(c, x, y, 1, 1, '#8a5f2a'); });
    I.anda = icon(12, 12, c => { disc(c, 6, 6, 5, '#e3ddd2'); disc(c, 6, 5, 5, '#fff8ec'); R(c, 0, 5, 2, 4, '#fff8ec'); disc(c, 6, 5, 2, '#f7a81c'); R(c, 5, 4, 2, 1, '#ffdc6a'); });
    I.aam = icon(12, 12, c => { disc(c, 5, 7, 4, '#f09a1c'); disc(c, 7, 6, 4, '#f7b52a'); disc(c, 7, 5, 2, '#ffd760'); R(c, 2, 9, 4, 1, '#d8571c'); R(c, 8, 0, 1, 2, C.dwood); R(c, 9, 0, 3, 2, C.green); });
    I.lemon = icon(12, 12, c => { disc(c, 4, 8, 3, '#e8c81e'); disc(c, 4, 7, 2, '#fff08a'); disc(c, 9, 5, 3, '#f4d13a'); R(c, 8, 3, 2, 1, '#fff6a8'); R(c, 9, 0, 3, 2, C.green); });
    I.qehwa = icon(20, 20, c => { R(c, 3, 8, 12, 8, '#f4fbf8'); R(c, 5, 16, 8, 2, '#c9dcd4'); R(c, 15, 10, 3, 4, '#f4fbf8'); R(c, 4, 8, 10, 3, '#b7c94a'); R(c, 6, 8, 2, 1, '#e4ee92'); R(c, 4, 13, 10, 1, C.green); R(c, 7, 3, 1, 3, '#fff'); R(c, 10, 2, 1, 3, '#fff'); R(c, 1, 18, 16, 1, '#dfe9ef'); });
    I.pakora = icon(20, 20, c => { plate(c); for (const [x, y, r] of [[5, 12, 3], [10, 12, 3], [15, 12, 3], [8, 8, 3], [13, 8, 3]]) { disc(c, x, y, r, '#b8651a'); disc(c, x, y - .5 | 0, r - 1, '#f0a02c'); R(c, x - 1, y - 2, 1, 1, '#ffdc8a'); R(c, x + 1, y, 1, 1, C.green); } });
    I.samosa = icon(20, 20, c => { plate(c); for (const [x, y] of [[5, 5], [13, 5], [9, 2]]) for (let j = 0; j < 10; j++) { const q = Math.round(j * .5); R(c, x - q, y + j, q * 2 + 1, 1, j > 8 ? '#b8782a' : '#e6b25a'); R(c, x - q, y + j, 1, 1, '#f8dc98'); R(c, x + q, y + j, 1, 1, '#b8782a'); } });
    I.kabab = icon(20, 20, c => { plate(c); oval(c, 10, 11, 8, 4, '#5a2a18'); oval(c, 10, 10, 7, 3, '#8f4a2a'); for (const [x, y] of [[6, 9], [10, 11], [13, 9], [9, 8]]) R(c, x, y, 2, 1, '#c47a4a'); R(c, 7, 11, 2, 1, C.green); R(c, 12, 10, 2, 2, C.red); R(c, 15, 6, 4, 3, '#f4d13a'); R(c, 1, 12, 3, 3, C.green); });
    I.besan = icon(12, 12, c => { R(c, 1, 2, 10, 10, '#e0b040'); R(c, 1, 2, 10, 1, '#f8d878'); R(c, 2, 0, 8, 2, '#c4942c'); R(c, 3, 5, 6, 4, C.green); R(c, 5, 6, 2, 2, C.gold); });
    I.qeema = icon(12, 12, c => { R(c, 0, 9, 12, 2, '#fff8ec'); R(c, 1, 5, 10, 4, '#b8433c'); R(c, 3, 3, 6, 2, '#b8433c'); for (const [x, y] of [[2, 6], [5, 4], [7, 7], [9, 5], [4, 8]]) R(c, x, y, 1, 1, '#ffb0a0'); });
    I.lassi = icon(20, 20, c => { R(c, 5, 3, 10, 15, C.steel); R(c, 6, 4, 8, 13, '#fffaf0'); R(c, 5, 1, 10, 3, '#fff'); R(c, 7, 0, 3, 2, C.green); R(c, 6, 14, 8, 1, C.pink); });
    I.pink = icon(20, 20, c => { R(c, 4, 7, 12, 9, '#fdf3f0'); R(c, 5, 16, 10, 2, '#e6cfc9'); R(c, 16, 9, 3, 5, '#fdf3f0'); R(c, 16, 10, 2, 3, C.dteal); R(c, 5, 7, 10, 3, '#f59ab0'); R(c, 8, 7, 1, 1, C.green); R(c, 11, 8, 2, 1, C.green); flower(c, 8, 11, C.red, C.gold); R(c, 8, 2, 1, 3, '#fff'); R(c, 11, 1, 1, 3, '#fff'); });
    I.elaichi = icon(16, 16, c => { for (const [x, y] of [[1, 6], [7, 2], [8, 9]]) { R(c, x + 1, y, 5, 4, '#8fc25a'); R(c, x, y + 1, 7, 2, '#8fc25a'); R(c, x + 1, y + 1, 5, 1, '#c4e38f'); } });
    I.adrak = icon(16, 16, c => { R(c, 2, 6, 12, 5, '#d9b071'); R(c, 4, 2, 4, 5, '#d9b071'); R(c, 9, 10, 4, 4, '#c0925a'); R(c, 2, 9, 12, 2, '#c0925a'); R(c, 5, 6, 1, 4, '#a87a44'); R(c, 10, 6, 1, 4, '#a87a44'); });
    I.pudina = icon(16, 16, c => { R(c, 7, 6, 1, 9, C.dgreen); for (const [x, y] of [[1, 6], [8, 4], [4, 1], [9, 9]]) { R(c, x, y + 1, 6, 3, C.green); R(c, x + 1, y, 4, 5, C.green); R(c, x + 1, y + 2, 4, 1, '#8fe09a'); } });
    I.gur = icon(16, 16, c => { R(c, 2, 6, 12, 8, '#a8622a'); R(c, 4, 4, 9, 3, '#c8803c'); R(c, 2, 6, 3, 8, '#8a4c1e'); R(c, 9, 9, 3, 2, '#c8803c'); });
    I.dalcheeni = icon(16, 16, c => { for (let i = 0; i < 3; i++) { R(c, 1, 3 + i * 4, 13, 3, '#a0522d'); R(c, 1, 3 + i * 4, 13, 1, '#c97b4a'); R(c, 13, 3 + i * 4, 2, 3, '#6b3218'); } });
    I.malai = icon(16, 16, c => { R(c, 2, 7, 12, 6, C.steel); R(c, 3, 13, 10, 1, C.dtin); R(c, 3, 4, 10, 4, '#fffaf0'); R(c, 5, 2, 5, 3, '#fffaf0'); R(c, 6, 5, 5, 1, '#efe2c6'); });
    I.zafran = icon(16, 16, c => { for (const [x, y, h] of [[3, 3, 9], [7, 1, 12], [11, 4, 8], [5, 7, 7], [9, 6, 8]]) { R(c, x, y, 1, h, '#e8480f'); R(c, x, y, 2, 2, C.gold); } });
    I.atta = icon(16, 16, c => { R(c, 2, 4, 12, 11, '#efe0c0'); R(c, 4, 1, 8, 3, '#d9c49a'); R(c, 2, 4, 2, 11, '#d9c49a'); R(c, 5, 7, 6, 5, C.red); R(c, 7, 8, 2, 3, C.gold); });
    I.dahi = icon(16, 16, c => { R(c, 2, 6, 12, 6, '#c5673a'); R(c, 4, 12, 8, 2, '#a9522c'); R(c, 2, 4, 12, 3, '#fffaf0'); R(c, 1, 5, 14, 1, '#d97b48'); });
    I.samovar = icon(20, 22, c => { disc(c, 10, 10, 6, C.gold); R(c, 5, 6, 10, 8, C.gold); R(c, 5, 6, 2, 8, C.dgold); R(c, 7, 2, 6, 3, C.dgold); R(c, 9, 0, 2, 2, C.gold); R(c, 7, 16, 6, 2, C.dgold); R(c, 5, 18, 10, 3, C.gold); R(c, 16, 11, 3, 2, C.dgold); R(c, 18, 13, 1, 2, '#f59ab0'); R(c, 8, 9, 1, 4, '#fff3b0'); });
    I.store = icon(20, 20, c => { R(c, 1, 2, 18, 2, C.lwood); R(c, 1, 10, 18, 2, C.lwood); R(c, 1, 18, 18, 2, C.lwood); R(c, 1, 2, 1, 18, C.dwood); R(c, 18, 2, 1, 18, C.dwood); R(c, 3, 5, 5, 5, '#efe0c0'); R(c, 10, 6, 3, 4, C.red); R(c, 14, 5, 3, 5, C.steel); R(c, 3, 13, 3, 5, C.gold); R(c, 8, 13, 8, 5, '#efe0c0'); });
    I.vlogger = icon(28, 28, c => { R(c, 0, 0, 28, 28, C.pink); c.save(); c.imageSmoothingEnabled = false; c.scale(2, 2); c.translate(7, 30); person(c, 0, 0, look(11), { flat: true, big: true }); c.restore(); });
    I.coin = icon(12, 12, c => { disc(c, 6, 6, 6, C.dgold); disc(c, 6, 6, 5, C.gold); R(c, 4, 3, 1, 6, '#fff3b0'); });
    const big = (f) => icon(28, 28, f);
    for (const k in CREW) I[k] = big(c => { R(c, 0, 0, 28, 28, C.dteal); c.save(); c.imageSmoothingEnabled = false; c.scale(2, 2); c.translate(7, 30); person(c, 0, 0, CREW[k], { flat: true, big: true }); c.restore(); });
    I.sign = icon(40, 20, c => { R(c, 0, 1, 40, 18, C.gold); R(c, 1, 2, 38, 16, C.red); text(c, 'CHAI', 9, 7, C.gold); flower(c, 3, 4, C.white, C.pink); flower(c, 34, 4, C.white, C.pink); flower(c, 3, 12, C.pink, C.gold); flower(c, 34, 12, C.pink, C.gold); });
    I.charpai = icon(30, 12, c => charpai(c, 0, 11));
    I.radio = icon(20, 20, c => { R(c, 1, 6, 18, 12, C.dred); R(c, 1, 6, 18, 1, C.pink); disc(c, 7, 12, 4, C.gold); disc(c, 7, 12, 2, C.dgold); R(c, 13, 9, 4, 2, C.white); R(c, 13, 13, 4, 1, C.gold); R(c, 16, 0, 1, 6, C.steel); });
    I.tarp = icon(22, 20, c => { for (let i = 0; i < 22; i++) R(c, i, 3 + Math.abs(i - 11) * .5, 1, 5, i % 6 < 3 ? C.blue : '#fff'); R(c, 1, 11, 2, 9, C.lwood); R(c, 19, 11, 2, 9, C.lwood); });
    I.roof = icon(20, 20, c => { for (let x = 0; x < 20; x++) { R(c, x, 4, 1, 10, x % 4 < 2 ? '#b4c4cc' : '#8496a2'); } R(c, 0, 4, 20, 1, '#e6eef2'); R(c, 0, 13, 20, 1, '#46545e'); R(c, 6, 7, 2, 3, '#b98a6a'); for (const x of [2, 16]) R(c, x, 14, 2, 6, C.dwood); });
    I.paint = icon(20, 20, c => { R(c, 3, 8, 12, 11, C.dtin); R(c, 3, 8, 12, 1, '#e6eef2'); R(c, 3, 10, 12, 7, '#17a299'); R(c, 4, 6, 10, 2, '#17a299'); R(c, 6, 17, 2, 2, '#17a299'); R(c, 12, 1, 3, 7, C.lwood); R(c, 11, 7, 5, 3, C.gold); R(c, 11, 10, 5, 2, C.red); });
    I.slate = icon(20, 20, c => { for (const x of [4, 14]) R(c, x, 15, 2, 5, C.dwood); R(c, 1, 1, 18, 15, C.lwood); R(c, 1, 1, 18, 1, '#e0a868'); R(c, 1, 15, 18, 1, C.dwood); R(c, 3, 3, 14, 11, '#141519'); R(c, 5, 5, 8, 1, '#fff3df'); R(c, 5, 8, 6, 1, '#bfe3df'); R(c, 12, 8, 3, 1, C.gold); R(c, 5, 11, 5, 1, '#ffd6a8'); R(c, 12, 11, 3, 1, C.gold); });
    I.churn = icon(20, 20, c => { disc(c, 10, 13, 7, '#d97b48'); R(c, 6, 5, 8, 3, '#a9522c'); R(c, 9, 0, 2, 6, C.lwood); R(c, 7, 5, 6, 1, '#fff'); R(c, 4, 12, 12, 1, C.white); });
    I.kulfi = icon(20, 20, c => { for (let j = 0; j < 13; j++) { const w = [4, 6, 6, 6, 8, 8, 8, 8, 8, 10, 10, 10, 10][j], X = 10 - w / 2; R(c, X, 1 + j, w, 1, '#f0dcae'); R(c, X, 1 + j, 2, 1, '#fff8e6'); R(c, X + w - 1, 1 + j, 1, 1, '#d2b67c'); } for (const [x, y] of [[9, 4], [11, 7], [8, 9], [12, 11], [10, 12]]) R(c, x, y, 1, 1, '#6da63f'); for (const [x, y] of [[11, 3], [9, 7], [10, 9]]) R(c, x, y, 1, 1, '#c98a45'); R(c, 9, 14, 2, 6, C.lwood); R(c, 9, 14, 1, 6, '#e0a868'); });
    I.naan = icon(20, 20, c => { plate(c); for (let j = 0; j < 13; j++) { const w = [3, 5, 6, 7, 7, 8, 8, 8, 7, 7, 6, 5, 3][j]; R(c, 10 - w, 3 + j, w * 2, 1, j > 10 ? '#b87430' : '#dba14e'); if (w > 4) R(c, 11 - w, 3 + j, w * 2 - 3, 1, '#f3cd86'); } for (const [x, y] of [[6, 6], [10, 5], [13, 8], [7, 10], [11, 11], [9, 8], [5, 9]]) R(c, x, y, 1, 1, '#fffaf0'); for (const [x, y] of [[8, 7], [12, 6], [9, 12], [5, 11]]) R(c, x, y, 2, 1, '#b87430'); });
    I.til = icon(12, 12, c => { for (const [x, y] of [[4, 2], [6, 1], [2, 4], [5, 4], [8, 3], [7, 5], [3, 5], [9, 5]]) { R(c, x, y, 2, 1, '#fff3d0'); R(c, x, y + 1, 1, 1, '#d9b878'); } R(c, 0, 6, 12, 2, '#e58a5c'); R(c, 1, 8, 10, 2, '#cf6b3c'); R(c, 3, 10, 6, 2, '#a84f2c'); });
    I.hall = icon(34, 36, c => { R(c, 0, 0, 34, 36, '#8fd0ea'); R(c, 0, 30, 34, 6, '#c98f58'); R(c, 3, 5, 28, 26, '#17a299'); for (let y = 6; y < 30; y += 4) for (let x = 3 + y % 8 / 2; x < 30; x += 7) R(c, x, y, 1, 3, '#0f8f88'); R(c, 1, 2, 32, 4, '#f3e6c8'); for (let i = 0; i < 8; i++) R(c, 2 + i * 4, 3, 2, 2, [C.red, C.teal, C.pink, C.dgold][i % 4]); for (const [X, k] of [[6, C.pink], [19, C.gold]]) { R(c, X - 1, 8, 11, 11, C.dwood); R(c, X, 9, 9, 9, '#ffd98a'); R(c, X, 9, 2, 7, k); R(c, X + 7, 9, 2, 7, k); R(c, X, 9, 9, 1, k); R(c, X + 3, 12, 3, 3, C.skin[X % 3]); R(c, X + 3, 11, 3, 1, X > 9 ? C.pink : '#2a1a22'); R(c, X + 2, 15, 5, 2, X > 9 ? '#8e5bd0' : '#fff3df'); R(c, X, 17, 9, 1, C.lwood); } R(c, 3, 20, 28, 2, '#b4c4cc'); R(c, 3, 22, 28, 1, '#74879a'); R(c, 6, 24, 22, 7, C.red); R(c, 6, 24, 22, 1, C.gold); R(c, 6, 30, 22, 1, C.gold); for (let i = 0; i < 4; i++) R(c, 9 + i * 5, 26, 3, 3, C.gold); });
    I.tandoor = icon(34, 36, c => { R(c, 0, 0, 34, 36, '#0f8f88'); for (let y = 0; y < 28; y += 6) for (let x = -(y / 6 % 2) * 6; x < 34; x += 12) R(c, x, y, 11, 5, '#17a299'); R(c, 0, 31, 34, 5, '#8a5a3a'); R(c, 4, 12, 26, 20, '#c98a5c'); R(c, 4, 12, 3, 20, '#e3ad80'); R(c, 27, 12, 3, 20, '#a5673d'); R(c, 6, 8, 22, 4, '#dca074'); R(c, 6, 8, 22, 1, '#f2c79e'); R(c, 9, 9, 16, 2, '#ff9a3a'); R(c, 11, 10, 12, 1, '#ffd070'); R(c, 11, 19, 12, 11, '#3a1c18'); R(c, 13, 17, 8, 2, '#3a1c18'); R(c, 12, 26, 10, 4, '#ff7a1c'); R(c, 14, 23, 3, 4, '#ffb03a'); R(c, 18, 21, 2, 6, '#ff9a2a'); R(c, 15, 27, 4, 3, '#fff0a8'); for (const [x, y] of [[8, 15], [24, 15], [8, 24], [25, 21]]) R(c, x, y, 2, 1, '#b57648'); for (const [x, y] of [[13, 1], [19, 0]]) { R(c, x, y, 5, 7, '#dba14e'); R(c, x + 1, y, 3, 6, '#f3cd86'); R(c, x + 2, y + 2, 1, 1, '#fffaf0'); } R(c, 4, 13, 26, 1, '#fff3df'); });
    I.lights = icon(34, 36, c => { R(c, 0, 0, 34, 36, '#1c2350'); for (const [x, y] of [[3, 4], [9, 9], [29, 5], [24, 13]]) R(c, x, y, 1, 1, '#ffffff'); for (let j = 0; j < 22; j++) { c.fillStyle = `rgba(255,214,120,${.5 - j * .016})`; c.fillRect(18 - 2 - (j * .45 | 0), 11 + j, 4 + 2 * (j * .45 | 0), 1); } R(c, 0, 32, 34, 4, '#8a5a3a'); R(c, 6, 32, 24, 1, '#e0b070'); R(c, 5, 6, 3, 27, '#4a5a68'); R(c, 5, 6, 1, 27, '#9ab0be'); R(c, 6, 4, 9, 2, '#4a5a68'); R(c, 13, 5, 10, 2, C.red); R(c, 13, 7, 10, 2, '#2a3540'); R(c, 15, 9, 6, 2, '#fff6cf'); R(c, 2, 16, 8, 11, '#2a3540'); R(c, 3, 17, 6, 9, '#c3ced4'); R(c, 4, 18, 4, 4, '#ffffff'); R(c, 6, 19, 1, 2, C.red); R(c, 4, 24, 2, 1, '#4be07a'); });
    I.dua = icon(20, 20, c => { for (const [x, m] of [[3, 1], [11, -1]]) { R(c, x, 6, 6, 10, C.skin[1]); R(c, x + (m > 0 ? 0 : 4), 3, 2, 5, C.skin[1]); R(c, x + 2, 2, 2, 5, C.skin[1]); R(c, x, 14, 6, 5, C.green); R(c, x, 14, 6, 1, C.gold); } }); I.mithai = icon(20, 20, c => mithai(c, 1, 19)); I.dhol = icon(24, 22, c => { for (let x = 0; x < 16; x++) { const h = 8 + Math.round(Math.sin((x + .5) / 16 * Math.PI) * 5); R(c, 4 + x, 13 - (h >> 1), 1, h, x % 4 < 2 ? '#a8502a' : '#8c3f1e'); R(c, 4 + x, 13 - (h >> 1), 1, 2, '#e09a5a'); R(c, 4 + x, 13 - (h >> 1) + 2 + (x % 8 < 4 ? x % 4 : 3 - x % 4) * (h - 4) / 3 | 0, 1, 1, C.gold); } R(c, 2, 8, 3, 10, '#fff3df'); R(c, 1, 9, 1, 8, '#d8c8b0'); R(c, 19, 8, 3, 10, '#fff3df'); R(c, 22, 9, 1, 8, '#d8c8b0'); for (let i = 0; i < 9; i++) { R(c, 9 - i, i * .9 | 0, 2, 1, C.lwood); R(c, 14 + i, i * .9 | 0, 2, 1, C.lwood); } });
    I.fridge = icon(20, 22, c => { R(c, 4, 0, 12, 21, C.steel); R(c, 4, 0, 2, 21, '#aebbc3'); R(c, 4, 7, 12, 1, C.dtin); R(c, 13, 3, 1, 3, C.dtin); R(c, 8, 10, 6, 7, C.red); });
    I.tv = icon(22, 20, c => { R(c, 1, 3, 20, 14, '#14141c'); R(c, 2, 4, 15, 12, '#3da84f'); R(c, 8, 4, 3, 12, '#d9c48a'); R(c, 5, 8, 2, 4, '#fff'); R(c, 18, 6, 2, 2, C.gold); R(c, 7, 17, 8, 2, C.dtin); });
    // the stars a dish can earn: an empty one, bronze, silver and gold
    [['#0a4a4d', '#1b7377'], ['#b06a3a', '#e0a070'], ['#a9b8c0', '#eef6fa'], ['#e09a10', '#ffd84a']].forEach(([a, b], i) => { I['star' + i] = icon(13, 13, c => { const S = ['......X......', '......X......', '.....XXX.....', '.....XXX.....', 'XXXXXXXXXXXXX', '.XXXXXXXXXXX.', '..XXXXXXXXX..', '...XXXXXXX...', '...XXXXXXX...', '..XXXXXXXXX..', '..XXXX.XXXX..', '.XXX.....XXX.', '.X.........X.']; S.forEach((r, y) => [...r].forEach((x, X) => x === 'X' && R(c, X, y, 1, 1, X > 6 ? a : b))); }); });
    I.band = icon(12, 5, c => band(c, 0, 0, 12));
    I.milk = icon(12, 12, c => { R(c, 2, 3, 8, 9, C.steel); R(c, 3, 0, 6, 3, '#fff'); R(c, 2, 6, 8, 1, C.dtin); }); I.leaf = icon(12, 12, c => { for (const [x, y] of [[1, 6], [5, 3], [6, 8], [2, 1], [9, 6]]) { R(c, x, y, 3, 2, '#5a2f16'); R(c, x + 1, y, 1, 1, '#a86a38'); } }); I.green = icon(12, 12, c => { for (const [x, y] of [[1, 6], [5, 3], [6, 8], [2, 1], [9, 6], [8, 1]]) { R(c, x, y, 3, 2, '#2f8048'); R(c, x + 1, y, 1, 1, '#8fd07a'); } }); I.sugar = icon(12, 12, c => { R(c, 1, 5, 6, 6, '#fff'); R(c, 1, 9, 6, 2, '#c9d5dc'); R(c, 6, 1, 5, 5, '#fff'); R(c, 6, 5, 5, 1, '#c9d5dc'); });
    return Object.assign(I, decor.icons(icon));
  }
  return {
    seat, // where a helper stands, for a speech bubble
    crew: k => k === 'guddu' ? guddu : { x: G.x0 + { bashir: 38, nasreen: 72 }[k], y: G.base - 5 },
    person, mini, icons, spawn, actors, guddu, seats, floats, look, night: () => night(S.t),
    init(canvas, onSay) { cv = canvas; g = cv.getContext('2d'); bg = sheet(1, 1); land = sheet(1, 1); mask = sheet(1, 1); glow = sheet(1, 1); say = onSay; fit(); const ro = new ResizeObserver(fit); ro.observe(cv); },
    together, set(o) { const had = !!S.up.store, was = S.near, in0 = S.place; Object.assign(S, o); if (cv && (had !== !!S.up.store || was !== S.near || in0 !== S.place)) fit(); }, clear() { actors.length = 0; guests = []; asking = null; gone.clear(); restart(); },
    // whoever is asking for you, if that is who was tapped
    guestAt(x, y) { const r = cv.getBoundingClientRect(), X = (x - r.left) / r.width * W, Y = (y - r.top) / r.height * H; return guests.find(a => a.here && Math.abs(X - a.x) < 9 && Y < a.y + 4 && Y > a.y - 42) || null; },
    // what is under a tap in the close-up
    tapNear(x, y) { const r = cv.getBoundingClientRect(); return decor.find((x - r.left) / r.width * W, (y - r.top) / r.height * H, S.spots || []); },
    // what is under a tap in the market or the pantry, and where a good stands, for a speech bubble
    tapPlace(x, y) { const r = cv.getBoundingClientRect(); return P && place ? place.find((x - r.left) / r.width * P.W, (y - r.top) / r.height * P.H, S.goods) : null; },
    placeAt(k) { const p = place && place.spot(k); return p ? { x: p[0], y: p[1] } : { x: P ? P.W / 2 : 0, y: 30 }; },
    spotAt(k) { const [x, y, w] = decor.spotBox(k); return [x + w / 2, y]; },
    onDhaba(x, y) { const r = cv.getBoundingClientRect(), X = (x - r.left) / r.width * W, Y = (y - r.top) / r.height * H; return X > G.x0 - 2 && X < G.x0 + G.hw + 2 && Y > G.base - 78 && Y < G.base + 4; },
    draw, still, at(a) { const r = cv.getBoundingClientRect(); if (P) return [a.x / P.W * r.width, a.y / P.H * r.height]; return [a.x / W * r.width, (a.y - (a.sit ? 24 : 27)) / H * r.height]; },
// where the slate is on the page, so that it can grow from there
    snackCard(el, n) { decor.snackCard(el.getContext('2d'), n); },
    slateBox() { const r = cv.getBoundingClientRect(), k = r.width / W, n = S.near && decor.slateAt(); if (n) return { x: r.left + (n[0] + n[2] / 2) * k, y: r.top + (n[1] + n[3] / 2) / H * r.height, w: n[2] * k }; return big() || !S.up.slate ? { x: r.left + (slateX() + 11) * k, y: r.top + (slateY() - 16) / H * r.height, w: 22 * k } : { x: r.left + (deskX() + 8) * k, y: r.top + (deskY() - 7) / H * r.height, w: 17 * k }; },
    // the place in Lahore, on a canvas of its own
    lahore: (cv, o) => lahore.paint(cv, o),
    // the picture at the top of somebody's page in the khata, and their face for a list
    copy: (cv, o) => copy.paint(cv.getContext('2d'), o), work: (cv, o) => works.paint(cv.getContext('2d'), o), baba: () => thelaMan, daybook: (cv, o) => (bookPic = bookPic || Roznamcha.painter({ R }))(cv, o), kameti: (cv, o) => (kamPic = kamPic || Kameti.painter({ R, mini, person, look: id => id === 'me' ? CREW.me : id === 'karam' ? thelaMan : id === 'darzi' || id === 'hajjam' ? Bazaar.WHO[id].look : Khata.WHO[id].look }))(cv, o), page: (cv, id, k, o) => page(cv, id, k, o), bazaar: (cv, book, o) => street2(cv, book, o), register: (cv, id, k, o) => register(cv, id, k, o), worker: (k, off, beat3) => off ? Hazri.WHO[k].by.look : beat3 && Hazri.WHO[k].later || CREW[k],
    face(look) { if (!faces.has(look)) { const c = sheet(28, 28), q = c.getContext('2d'); R(q, 0, 0, 28, 28, '#e9d3a0'); decor.bust(q, 14, 54, look, {}); faces.set(look, c.toDataURL()); } return faces.get(look); },
    // where the gullak is on the page
    potBox() { const r = cv.getBoundingClientRect(), k = r.width / W; if (S.near) { const [x, y, w, h] = decor.potAt(); return { x: r.left + (x + w / 2) * k, y: r.top + (y + h / 2) / H * r.height, w: w * k }; } return { x: r.left + (G.x0 + 19) * k, y: r.top + (G.base - 36) / H * r.height, w: 6 * k }; },
    // the radio up close: a red set with a gold speaker, and a needle that points at the song
    radio(cv, pos, on, t) {
      const c = cv.getContext('2d'), w = cv.width, h = cv.height, y = 9; c.clearRect(0, 0, w, h);
      R(c, 14, 2, w - 28, 2, C.dtin); R(c, 12, 2, 3, 8, C.dtin); R(c, w - 15, 2, 3, 8, C.dtin); R(c, 14, 2, w - 28, 1, C.steel);
      R(c, 1, y, w - 2, h - y, '#3a1420'); R(c, 0, y + 1, w, h - y - 2, '#3a1420'); R(c, 1, y + 1, w - 2, h - y - 2, C.red); R(c, 1, y + 1, w - 2, 2, '#ef5468'); R(c, 1, h - 3, w - 2, 2, C.dred); band(c, 4, h - 8, w - 8, C.gold, C.white, C.teal);
      const sx = 21, sy = y + 16, b = on && !still.matches ? Math.sin(t * 13) > .2 ? 1 : 0 : 0; disc(c, sx, sy, 13, '#3a1420'); disc(c, sx, sy, 12, C.dgold); disc(c, sx, sy, 10, C.gold); disc(c, sx, sy, 7 + b, C.dgold); disc(c, sx, sy, 4 + b, C.gold); R(c, sx - 1, sy - 1, 2, 2, '#fff3b0');
      const dx = 40, dw = w - 47; R(c, dx, y + 5, dw, 13, '#3a1420'); R(c, dx + 1, y + 6, dw - 2, 11, on ? '#ffe9ae' : '#8a7a68'); if (on) R(c, dx + 1, y + 6, dw - 2, 2, '#fff8dc');
      for (let i = 0; i <= 20; i++) R(c, dx + 4 + Math.round(i * (dw - 9) / 20), y + (i % 5 ? 13 : 10), 1, i % 5 ? 2 : 5, '#7a4a22'); R(c, dx + 4 + Math.round(pos * (dw - 9)), y + 5, 2, 13, on ? C.red : C.dred);
      for (const [x, k] of [[dx + 7, 0], [w - 14, 1]]) { disc(c, x, y + 25, 4, '#3a1420'); disc(c, x, y + 25, 3, C.gold); const a = (k ? pos : on ? .5 : 0) * 4.2 - 2.1; R(c, x + Math.round(Math.sin(a) * 2), y + 25 - Math.round(Math.cos(a) * 2), 1, 1, '#3a1420'); }
      for (let i = 0; i < 5; i++) R(c, dx + 18 + i * 5, y + 24, 3, 3, i < 2 ? C.white : C.dred);
    },
    // where the radio is on the page, so that it can grow from there
    tv(canvas) { if (S.tv) telly().set(canvas, S.tv.show, S.tv, now, !still.matches, watchers(), decor.FAR.wall[S.deco.wall || 'feroza']); }, tvNow: () => now,
    tvBox() { const r = cv.getBoundingClientRect(), k = r.width / W, b = S.near && decor.tvAt(); return b ? { x: r.left + (b[0] + 18) * k, y: r.top + (b[1] + 12) / H * r.height, w: 40 * k } : { x: r.left + (G.x0 + 70) * k, y: r.top + (G.base - 35) / H * r.height, w: 20 * k }; },
    radioBox() { const r = cv.getBoundingClientRect(), k = r.width / W; if (S.near) { const [x, y, w, h] = decor.radioAt(); return { x: r.left + (x + w / 2) * k, y: r.top + (y + h / 2) / H * r.height, w: w * k }; } return { x: r.left + (G.x0 + 51) * k, y: r.top + (G.base - 37) / H * r.height, w: 10 * k }; },
    // the slate, the radio, the market next door, or the pantry on the side of the dhaba
    onPlace(x, y) { const r = cv.getBoundingClientRect(), X = (x - r.left) / r.width * W, Y = G.base - (y - r.top) / r.height * H, m = X - storeX(), q = X - slateX(), t = X - thelaX(); if (S.tyohar && y - r.top < r.height && (y - r.top) / r.height * H < Math.min(G.hz * .8, G.base - (S.up.hall ? 100 : 72))) return 'kite'; { const px = X, py = (y - r.top) / r.height * H; for (const a of herdAt()) if (px > a.x - 6 && px < a.x + 29 && py > a.y - 26 && py < a.y + 4) return a.k; const p = penAt(); if (p && px > p.x0 - 6 && px < p.x1 + 6 && py > p.y - 40 && py < p.y + 6) return 'mandi'; if (S.town && py > G.road + 8 && nearThings().some(([a, b]) => px > a - 7 && px < b + 7)) return 'town'; } if ((S.dish || S.baba) && t > -3 && t < 38 && Y > G.base - G.road - 1 && Y < G.base - G.road + 32) return 'thela'; if (S.up.slate === 1 && X > deskX() - 4 && X < deskX() + 20 && Y > 9 && Y < 31) return 'slate'; if (big() && q > -3 && q < 25 && Y > G.base - slateY() - 3 && Y < G.base - slateY() + 31) return 'slate'; if (S.snack != null && X > G.x0 + 16 && X < G.x0 + 33 && Y > -4 && Y < 13) return 'snacks'; if (S.up.radio && X > G.x0 && X < G.x0 + 15 && Y > 20 && Y < 36) return 'radio'; if (S.up.tv && X > G.x0 + 60 && X < G.x0 + 84 && Y > 25 && Y < 46) return 'tv'; if (S.pot != null && Math.abs(X - G.x0 - 19) < 11 && Y > 26 && Y < 48) return 'pot'; return Y < -4 || Y > 52 ? null : m > -2 && m < 47 && lv() >= 2 ? 'market' : S.up.store && X > G.x0 + G.hw - 5 && m <= -2 ? 'pantry' : null; },
    hop() { hopAt = now; },
    hit(x, y) { const r = cv.getBoundingClientRect(), X = (x - r.left) / r.width * W, Y = (y - r.top) / r.height * H; let b = null, m = 15; for (const a of actors) { const d = Math.hypot(a.x - X, a.y - 11 - Y); if (d < m) { m = d; b = a; } } return b; },
  };
})();
