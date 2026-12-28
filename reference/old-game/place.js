// Chai Dhaba: the two places goods come from and go to, seen from close by. Inside the market, everything carries today's price.
// In the pantry, what stands on the shelves is what is really there. Drawing tools come from art.js.
const Place = ({ R, mix, oval, sheet, mini, text, textWidth, flower, band, C, decor, KEEPER }) => {
  const at = (c, x, y) => (i, j, w, h, col) => R(c, x + i, y + j, w, h, col), INK = '#2a1430';
  const block = (F, x, y, w, h, k) => { F(x, y, w, h, k); F(x, y, w, 1, mix(k, '#ffffff', .4)); F(x, y, 1, h, mix(k, '#ffffff', .25)); F(x + w - 1, y, 1, h, mix(k, INK, .3)); F(x, y + h - 1, w, 1, mix(k, INK, .3)); };
  // a sack is as tall as what is in it, with the empty part rolled down
  function sack(c, x, y, f, k, grain, name, ink) {
    const F = at(c, x, y), h = 9 + Math.round(f * 18), d = mix(k, INK, .22), l = mix(k, '#ffffff', .45); F(2, -h, 26, h, k); F(1, -h + 5, 28, h - 6, k); F(1, -h + 5, 2, h - 6, l); F(26, -h + 3, 2, h - 4, d); F(3, -1, 24, 1, d); for (const q of [7, 21]) F(q, -h + 4, 1, Math.max(0, h - 7), mix(k, INK, .1));
    F(1, -h - 2, 28, 4, l); F(1, -h + 1, 28, 1, d); F(4, -h - 3, 22, 2, grain); if (f > .15) F(7, -h - 5, 16, 2, grain); if (f > .5) F(10, -h - 6, 10, 1, mix(grain, '#ffffff', .4)); if (h > 14) mini(c, name, x + 15 - (mini.width(name) >> 1), y - Math.round(h / 2) - 1, ink);
  }
  const heap = (n, rows) => { const out = []; for (const [w, j] of rows.map((w, j) => [w, j])) for (let i = 0; i < w && out.length < n; i++) out.push([i + (rows[0] - w) / 2, j]); return out; };
  function glass(c, x, y, f, k, l) { const F = at(c, x, y), h = Math.round(f * 15); F(5, -20, 20, 20, '#cfe6ea'); for (let j = 0; j < h; j++) for (let i = 0; i < 6; i++) F(6 + i * 3 + j % 2, -2 - j, 2, 1, (i * 5 + j * 3) % 4 ? k : l); F(5, -20, 2, 20, '#ffffff'); F(23, -20, 2, 20, '#9cc4d6'); F(5, -10, 20, 6, '#fff8ec'); F(9, -8, 12, 1, INK); F(9, -6, 8, 1, INK); F(4, -24, 22, 4, C.steel); F(4, -24, 22, 1, '#ffffff'); F(4, -21, 22, 1, '#8d9da7'); }
  // each good, standing on x,y in a space 30 wide. f is how much there is, from 0 to 1.
  const GOOD = {
    milk(c, x, y, f) { const F = at(c, x, y), can = (a, b, h) => { F(a, b - h + 5, 13, h - 5, C.steel); F(a + 2, b - h + 5, 2, h - 6, '#ffffff'); F(a + 10, b - h + 5, 3, h - 5, '#aebbc3'); F(a, b - h + 9, 13, 1, '#8d9da7'); F(a, b - 4, 13, 1, '#8d9da7'); F(a, b - 1, 13, 1, '#6d7f8a'); F(a + 3, b - h + 2, 7, 3, C.steel); F(a + 8, b - h + 2, 2, 3, '#aebbc3'); F(a + 2, b - h, 9, 2, '#8d9da7'); F(a + 2, b - h, 9, 1, '#e8f0f3'); }; const n = Math.ceil(f * 4); if (n > 2) can(8, -2, 24); if (n > 0) can(1, 0, 20); if (n > 1) can(16, 0, 20); if (n > 3) F(12, -28, 5, 2, '#fffdf4'); },
    dahi(c, x, y, f) { const F = at(c, x, y), bowl = (a, b) => { F(a, b - 6, 14, 2, '#e58a5c'); F(a + 1, b - 4, 12, 2, '#cf6b3c'); F(a + 3, b - 2, 8, 2, '#a84f2c'); F(a + 1, b - 7, 12, 2, '#ffffff'); F(a + 3, b - 8, 6, 1, '#fffaf0'); F(a + 10, b - 4, 2, 2, '#a84f2c'); }; heap(Math.ceil(f * 5), [2, 2, 1]).forEach(([i, j]) => bowl(i * 15, -j * 7)); },
    nimbu(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 14), [6, 5, 3]).forEach(([i, j]) => { const a = 2 + i * 4.4 | 0, b = -11 - j * 4; F(a, b, 5, 4, '#f4d13a'); F(a + 1, b - 1, 3, 1, '#f4d13a'); F(a + 1, b, 2, 1, '#fff6a8'); F(a + 1, b + 3, 3, 1, '#d9b01e'); }); F(0, -9, 29, 9, C.lwood); for (const j of [-9, -5]) { F(0, j, 29, 1, '#e0a868'); F(0, j + 3, 29, 1, C.dwood); } for (const i of [0, 13, 26]) F(i, -9, 3, 9, mix(C.lwood, INK, .15)); },
    malai(c, x, y, f) { const F = at(c, x, y), n = Math.ceil(f * 5); F(2, -9, 26, 7, '#cf6b3c'); F(1, -11, 28, 3, '#e58a5c'); F(5, -2, 20, 2, '#a84f2c'); F(3, -8, 2, 5, '#f0a47c'); F(23, -8, 3, 5, '#a84f2c'); if (n) { F(3, -12, 24, 2, '#fff8e6'); for (let i = 0; i < n; i++) F(5 + i * 4, -13 - i % 2, 5, 2, '#fffdf4'); F(17, -19, 2, 8, C.steel); F(15, -20, 5, 2, '#ffffff'); } },
    aam(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 11), [5, 4, 2]).forEach(([i, j]) => { const a = 1 + i * 5.4 | 0, b = -12 - j * 5; F(a, b + 1, 6, 4, '#f7a823'); F(a + 1, b, 4, 6, '#f7a823'); F(a + 1, b + 1, 2, 2, '#ffe08a'); F(a + 4, b + 2, 2, 2, '#e86a3a'); F(a + 2, b - 1, 1, 1, '#4a7a2c'); }); F(0, -9, 29, 9, C.lwood); for (const j of [-9, -5]) { F(0, j, 29, 1, '#e0a868'); F(0, j + 3, 29, 1, C.dwood); } for (const i of [0, 13, 26]) F(i, -9, 3, 9, mix(C.lwood, INK, .15)); },
    pudina(c, x, y, f) { const F = at(c, x, y), n = Math.ceil(f * 5); for (let i = 0; i < n; i++) { const a = 2 + i * 5, h = 9 + (i * 7) % 4; for (let j = 0; j < 4; j++) { F(a - 1 + j % 2, -8 - h + j * 3, 7, 3, j % 2 ? '#2f8a48' : '#3fae5c'); F(a + 1, -8 - h + j * 3, 2, 1, '#9be8a8'); } } F(2, -9, 26, 7, '#7fa9c0'); F(1, -10, 28, 2, '#a9cfe2'); F(4, -2, 22, 2, '#5a86a0'); F(4, -8, 2, 5, '#d4ecf6'); },
    barf(c, x, y, f) { const F = at(c, x, y), n = Math.ceil(f * 3); F(0, -4, 30, 4, '#b98a55'); for (let i = 0; i < 10; i++) F(i * 3, -4 + i % 2 * 2, 2, 1, '#8f6538'); for (let i = 0; i < n; i++) { const a = [1, 15, 8][i], b = i > 1 ? -16 : -4, k = 13; F(a, b - 11, k, 11, '#a9dcf0'); F(a, b - 11, k, 2, '#f2fcff'); F(a, b - 11, 2, 11, '#dcf5fd'); F(a + 5, b - 7, 1, 5, '#dcf5fd'); F(a + 8, b - 5, 3, 1, '#f2fcff'); F(a + k - 1, b - 9, 1, 9, '#7cc0dc'); } if (n) { F(3, 0, 5, 1, '#c8f0fb'); F(19, 0, 7, 1, '#c8f0fb'); } },
    qeema(c, x, y, f) { const F = at(c, x, y); F(0, -3, 28, 3, C.steel); F(0, -3, 28, 1, '#ffffff'); F(2, 0, 24, 1, '#8d9da7'); const n = Math.ceil(f * 5); for (let j = 0; j < n; j++) { const w = 24 - j * 4, a = 2 + j * 2; F(a, -5 - j * 2, w, 2, j % 2 ? '#c9504a' : '#b8433c'); for (let i = j % 2; i < w - 1; i += 3) F(a + i, -5 - j * 2, 1, 1, '#ffb0a0'); } if (n) F(12, -7 - n * 2, 1, 3, '#3fa35a'); },
    patti(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 8), [4, 4]).forEach(([i, j]) => { const a = i * 7.4 | 0, b = -11 * (j + 1); block(F, a, b, 7, 11, j ? '#c4142d' : '#2f8048'); F(a + 1, b + 3, 5, 4, C.gold); F(a + 3, b + 3, 1, 4, j ? '#8c0f26' : '#1f6b35'); }); },
    packet(c, x, y, f) { if (f) decor.strips(c, x - 3, y - 30, Math.min(36, Math.round(12 + f * 80))); },
    rusk(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 6), [3, 3]).forEach(([i, j]) => { const a = i * 10, b = -9 * (j + 1); block(F, a, b, 9, 9, '#f0c07a'); F(a, b + 2, 9, 2, C.red); F(a + 2, b + 5, 5, 3, '#b97a40'); F(a + 2, b + 5, 5, 1, '#fff3df'); }); },
    sabz(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 6), [3, 3]).forEach(([i, j]) => { const a = i * 10, b = -11 * (j + 1); block(F, a, b, 9, 11, '#7fbf6a'); F(a + 1, b + 3, 7, 5, '#fff8ec'); F(a + 3, b + 4, 3, 2, '#2f8048'); F(a + 4, b + 6, 1, 1, '#2f8048'); F(a, b + 1, 9, 1, C.gold); }); },
    badam(c, x, y, f) { const F = at(c, x, y); for (const [a, k, l] of [[0, '#a8622a', '#d9965a'], [15, '#86a84a', '#c4e38f']]) { const h = Math.round(f * 13); F(a, -18, 14, 18, '#cfe6ea'); F(a, -18, 2, 18, '#ffffff'); for (let j = 0; j < h; j += 3) for (let i = 0; i < 4; i++) { F(a + 1 + i * 3 + j / 3 % 2, -3 - j, 2, 2, k); F(a + 1 + i * 3 + j / 3 % 2, -3 - j, 1, 1, l); } F(a - 1, -21, 16, 4, C.red); F(a - 1, -21, 16, 1, '#ef5468'); } },
    anda(c, x, y, f) { const F = at(c, x, y), n = Math.ceil(f * 3), tray = b => { for (let i = 0; i < 6; i++) { F(1 + i * 5, b - 5, 4, 4, '#fff3e2'); F(2 + i * 5, b - 6, 2, 1, '#fff3e2'); F(2 + i * 5, b - 5, 1, 1, '#ffffff'); F(1 + i * 5, b - 2, 4, 1, '#e6c9a8'); } F(0, b - 2, 30, 2, '#9a8f86'); F(0, b - 2, 30, 1, '#c4bab0'); }; if (!n) F(0, -2, 30, 2, '#9a8f86'); for (let j = 0; j < n; j++) tray(-j * 7); },
    ghee(c, x, y, f) { const F = at(c, x, y), n = Math.ceil(f * 3), tin = (a, b) => { F(a, b - 17, 14, 17, '#e8a817'); F(a, b - 17, 2, 17, '#ffd75a'); F(a + 12, b - 17, 2, 17, '#b87d10'); F(a, b - 18, 14, 2, '#f3ead6'); F(a + 1, b - 13, 12, 8, '#1f7a3f'); if (a === 8 || n < 2) mini(c, 'GHI', x + a + 7 - (mini.width('GHI') >> 1), y + b - 12, '#ffffff'); else { F(a + 5, b - 11, 4, 4, '#ffd75a'); F(a + 6, b - 12, 2, 6, '#ffd75a'); } F(a, b - 3, 14, 1, '#b87d10'); F(a + 4, b - 20, 6, 1, '#8d9da7'); F(a + 3, b - 19, 1, 2, '#8d9da7'); F(a + 10, b - 19, 1, 2, '#8d9da7'); }; if (n === 1) return tin(8, 0); if (n > 0) tin(0, 0); if (n > 1) tin(15, 0); if (n > 2) tin(8, -19); if (!n) F(4, -1, 20, 1, '#b87d10'); },
    aloo(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 13), [6, 5, 3]).forEach(([i, j]) => { const a = 1 + i * 4.6 | 0, b = -13 - j * 4; F(a, b + 1, 6, 3, '#c99a5a'); F(a + 1, b, 4, 5, '#c99a5a'); F(a + 1, b + 1, 2, 1, '#ecc98c'); F(a + 3, b + 3, 1, 1, '#8f6538'); }); const k = '#b08850'; F(0, -11, 30, 11, k); F(-1, -12, 32, 3, mix(k, '#ffffff', .4)); for (let i = 0; i < 30; i += 3) for (let j = -8; j < 0; j += 2) F(i + j / 2 % 2, j, 1, 1, mix(k, INK, .25)); mini(c, 'ALOO', x + 15 - (mini.width('ALOO') >> 1), y - 7, '#fff3df'); },
    // spices: loose ones in open sacks, small ones in glass jars, saffron in its little boxes
    masala: (c, x, y, f) => sack(c, x, y, f, '#d8b98a', '#c8281e', 'MIRCH', '#a01818'), namak: (c, x, y, f) => sack(c, x, y, f, '#e8d8dc', '#f6b8c0', 'NAMAK', '#8a4a62'),
    til: (c, x, y, f) => sack(c, x, y, f, '#cdb48a', '#fbf0cf', 'TIL', '#7a4a20'),
    adrak(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 8), [4, 3, 1]).forEach(([i, j]) => { const a = 1 + i * 7, b = -13 - j * 4; F(a, b + 1, 8, 3, '#d9b27a'); F(a + 2, b - 1, 3, 6, '#d9b27a'); F(a + 6, b, 2, 2, '#d9b27a'); F(a + 1, b + 1, 3, 1, '#f3dcae'); F(a + 5, b + 3, 2, 1, '#a87c46'); }); F(0, -10, 30, 10, '#a8703a'); for (let i = 0; i < 30; i += 4) for (let j = 0; j < 3; j++) F(i + j % 2 * 2, -9 + j * 3, 2, 2, '#d9a466'); F(-1, -11, 32, 2, '#c98f52'); },
    elaichi: (c, x, y, f) => glass(c, x, y, f, '#7fae4a', '#c4e38f'), dalcheeni(c, x, y, f) { const F = at(c, x, y); F(5, -20, 20, 20, '#cfe6ea'); const n = Math.ceil(f * 7); for (let i = 0; i < n; i++) { const h = 17 + i % 3 * 3; F(6 + i * 2.6 | 0, -h, 2, h - 1, i % 2 ? '#a0522d' : '#7f3f1e'); F(6 + i * 2.6 | 0, -h, 1, 2, '#d08a58'); } F(5, -20, 2, 20, 'rgba(255,255,255,.75)'); F(5, -8, 20, 5, '#fff8ec'); F(9, -6, 12, 1, INK); F(4, -1, 22, 1, '#9cc4d6'); },
    zafran(c, x, y, f) { const F = at(c, x, y); heap(Math.ceil(f * 6), [3, 2, 1]).forEach(([i, j]) => { const a = i * 10, b = -8 * (j + 1); block(F, a, b, 9, 8, '#c4142d'); F(a + 1, b + 2, 7, 4, C.gold); F(a + 3, b + 3, 3, 1, '#e8601c'); F(a + 4, b + 2, 1, 3, '#e8601c'); }); },
    gur(c, x, y, f) { const F = at(c, x, y); F(0, -2, 29, 2, C.lwood); F(0, -2, 29, 1, '#e0a868'); heap(Math.ceil(f * 9), [4, 3, 2]).forEach(([i, j]) => { const a = 1 + i * 7, b = -7 - j * 5; F(a, b, 6, 5, '#b8692a'); F(a + 1, b, 4, 1, '#e8a860'); F(a, b + 4, 6, 1, '#7a3f18'); F(a + 1, b + 2, 1, 1, '#d98a45'); }); },
    ...Thela.goods({ R, C, mix, heap, at, mini, INK }), ...Chand.goods({ R, C, mix, heap, block, at, mini, INK }),
    sugar: (c, x, y, f) => sack(c, x, y, f, '#dfe8ee', '#ffffff', 'CHEENI', '#2456c7'), atta: (c, x, y, f) => sack(c, x, y, f, '#dcc08a', '#fbf0d4', 'ATTA', '#b01a30'), besan: (c, x, y, f) => sack(c, x, y, f, '#c9942e', '#f8d878', 'BESAN', '#5d3318'),
  };
  // a paper tag hanging from the shelf under a good
  const TAG = { ok: ['#fff8ec', INK], good: ['#2f9e44', '#ffffff'], bad: ['#c4142d', '#ffffff'], sour: [C.pink, INK], off: ['#8a7a70', '#e8dcc8'] };
  function tag(c, cx, y, t, kind) { const [a, b] = TAG[kind] || TAG.ok, w = mini.width(t) + 6, x = Math.round(cx - w / 2); R(c, x - 1, y - 1, w + 2, 11, INK); R(c, x, y, w, 9, a); R(c, x, y, w, 1, mix(a, '#ffffff', .4)); mini(c, t, x + 3, y + 2, b); }
  const plank = (c, x, y, w) => { R(c, x, y, w, 4, C.lwood); R(c, x, y, w, 1, '#e0a868'); R(c, x, y + 3, w, 1, C.dwood); R(c, x, y + 4, w, 2, 'rgba(20,10,40,.35)'); };

  const FRESH = Object.values(Sim.FRESH), freshOf = goods => (goods.find(x => FRESH.includes(x.g)) || {}).g || ''; // what the season's dish is made of
  const FEAST = ['khajoor', 'sharbat', 'phal', 'sewai']; // only sold around Ramzan and Eid, beside the rest
  let L = null, keep = null, keyK = ''; const cell = (g, x, base, top = 30) => { L.at[g] = [x, base]; L.hit[g] = [x - 3, base - top, 36, top + 13]; };
  function layout(W, H, S) {
    const cx = W >> 1, up = Math.min(34, Math.max(0, (H - 165) * .5 | 0)), l = cx - 95, k = S.aisle || 'dry'; L = { W, H, cx, l, up, kind: S.place, aisle: k, at: {}, hit: {}, feast: FEAST.some(g => (S.goods || []).some(x => x.g === g)), fresh: freshOf(S.goods || []) };
    const line = (list, y, top, xs) => list.forEach((g, i) => cell(g, l + xs[i], y, top)), five = [5, 42, 79, 116, 153];
    if (S.place === 'market') {
      const s = L.shelf = up + 66, cy = L.cy = up + 98, fl = L.floor = Math.min(H - 19, cy + 53);
      // what is only sold around Ramzan and Eid stands beside the rest for those days
      const now = ['khajoor', 'sharbat', 'sewai'].filter(g => (S.goods || []).some(x => x.g === g)); if (k === 'dry') for (const g of now) cell(g, l + 122, g === 'sharbat' ? cy : s, 24); if (k === 'cold') line(['phal'], cy, 24, [120]);
      if (k === 'cold') { if (L.fresh) cell(L.fresh, l + 128, s, 24); line(['dahi', 'malai', 'qeema'], cy, 22, [4, 38, 156]); line(['milk', 'nimbu', 'aam', 'pudina', 'barf'], fl, 32, five); }
      else if (k === 'dry') { line(['patti', 'sabz', 'badam'], s, 24, [2, 36, 158]); line(['gur', 'anda', 'rusk'], cy, 24, [4, 38, 157]); if (!L.feast) cell('packet', l + 121, s - 8, 30); line(['sugar', 'atta', 'besan', 'aloo', 'ghee'], fl, 33, five); }
      else { line(['elaichi', 'dalcheeni'], cy, 26, [4, 38]); line(['zafran'], cy, 26, [156]); line(['namak', 'masala', 'til', 'adrak'], fl, 33, [8, 55, 102, 149]); }
    } else {
      const a = L.a = up + 50, b = L.b = up + 90, fl = L.floor = Math.min(H - 19, up + 146);
      if (k === 'dry') { line(['sharbat'], b, 24, [83]); for (const g of ['khajoor', 'sewai']) cell(g, l + 155, a, 24); }
      if (k === 'cold') { const q = [24, 60, 96, 132]; line(['milk', 'dahi', 'malai', 'nimbu', ...(L.fresh ? [L.fresh] : [])], up + 80, 32, L.fresh ? [18, 49, 80, 111, 142] : q); line(['qeema', 'aam', 'pudina', 'barf', ...(L.feast ? ['phal'] : [])], up + 128, 32, L.feast ? [18, 49, 80, 111, 142] : q); }
      else if (k === 'dry') { line(['patti', 'sabz', 'badam', 'rusk'], a, 24, [8, 45, 82, 119]); line(['gur', 'anda'], b, 24, [8, 45]); cell('packet', l + 118, b, 30); line(['sugar', 'atta', 'besan', 'aloo', 'ghee'], fl, 33, five); }
      else { line(['elaichi', 'dalcheeni', 'zafran'], a, 26, [20, 78, 136]); line(['namak', 'masala', 'til', 'adrak'], fl, 33, [8, 55, 102, 149]); }
    }
    return L;
  }

  // ---- inside the market
  const PACK = [C.red, C.gold, '#8fb0d4', C.green, C.pink, '#fff3df', '#8e5bd0', '#ff8a2a', C.teal];
  function packets(c, x, y, w, h, seed, skip) { // a full shelf of things the dhaba does not need
    for (let i = 0, X = x; X < x + w - 5; i++) { const r = (i * 37 + seed * 53 + i * i * 7) % 97, k = PACK[r % 9], q = 5 + r % 4, z = Math.min(h, 9 + r % 9); if (!skip || X + q < skip[0] || X > skip[1]) { const F = at(c, X, y); if (r % 5 === 0) { F(1, -z + 3, q - 2, z - 3, k); F(2, -z, q - 4, 3, C.white); F(1, -z + 6, q - 2, 3, '#fff8ec'); F(1, -z + 3, 1, z - 3, mix(k, '#ffffff', .4)); } else { block(F, 0, -z, q, z, k); F(1, -z + 3, q - 2, 3, r % 2 ? '#fff8ec' : C.gold); } } X += q + 1; }
  }
  function shop(c, S) {
    const { W, H, cx, l, up, shelf, cy, floor } = L, F = at(c, 0, 0);
    F(0, 0, W, cy, '#3a2430'); F(0, up + 26, W, cy - up - 26, '#6a4038'); for (let i = 0; i < W; i += 7) F(i, up + 26, 1, cy, '#5a3430');
    const mid = [cx - 25, cx + 25]; packets(c, 2, shelf - 22, W - 4, 13, 3, mid); packets(c, 2, shelf, W - 4, 18, 8, L.aisle === 'dry' ? [l, l + 190] : L.fresh ? [mid[0], l + 164] : mid); if (L.aisle === 'dry' && !L.feast && !S.goods.some(x => x.g === 'packet')) packets(c, l + 124, shelf, 31, 18, 5); // both shelves
    for (const y of [shelf - 22, shelf]) { plank(c, 0, y, mid[0] + 1); plank(c, mid[1], y, W); } for (const x of [mid[0] - 1, mid[1]]) { F(x, up + 26, 3, cy - up, C.dwood); F(x, up + 26, 1, cy - up, C.lwood); }
    // behind the shopkeeper: a calendar and strips of sachets
    F(mid[0] + 2, up + 26, 48, cy - up - 26, '#2f7f6b'); F(mid[0] + 2, up + 26, 48, 3, 'rgba(20,10,40,.35)'); F(cx + 7, up + 33, 13, 17, '#fff8ec'); F(cx + 7, up + 33, 13, 6, C.green); F(cx + 12, up + 35, 3, 3, '#ffffff'); for (let i = 0; i < 12; i++) F(cx + 9 + i % 4 * 3, up + 41 + (i / 4 | 0) * 3, 1, 1, i === 6 ? C.red : '#9a8a90');
    for (const x of [mid[0] + 4, mid[1] - 5]) for (let i = 0; i < 9; i++) { F(x, up + 27 + i * 5, 4, 4, PACK[(i * 2 + x) % 9]); F(x, up + 27 + i * 5, 4, 1, '#ffffff'); }
    // the roof board and awning. Each aisle of the market has its own colour and sign
    const roof = { cold: '#2a86b8', spice: '#d9531e' }[L.aisle] || '#1f9a4c', SIGN = { cold: 'DOODH SABZI', dry: 'KIRYANA', spice: 'MASALAY' }[L.aisle] || 'MARKET';
    F(0, 0, W, up + 4, mix('#d9b48c', INK, S.dark * .7)); for (let i = 0; i < W; i += 1) { const k = Math.floor((i + 600 - cx) / 9) % 2, e = [0, 1, 2, 2, 3, 2, 2, 1, 0][(i + 600 - cx) % 9]; F(i, up + 4, 1, 17 + e, k ? '#fff3df' : roof); F(i, up + 4, 1, 1, k ? '#ffffff' : mix(roof, '#ffffff', .3)); F(i, up + 20 + e, 1, 1, k ? '#cdbb9c' : mix(roof, INK, .3)); F(i, up + 21 + e, 1, 3, 'rgba(20,10,40,.4)'); }
    // on a phone the sign moves over, so that the button out does not cover it
    const w = textWidth(SIGN) + 18, sx = W < 230 ? 8 : cx - (w >> 1); block(F, sx, up + 1, w, 15, C.dgreen); F(sx, up + 1, w, 1, C.gold); F(sx, up + 15, w, 1, C.gold); text(c, SIGN, sx + 9, up + 5, C.gold); for (const x of [sx + 3, sx + w - 6]) flower(c, x, up + 7, C.white, C.pink);
    // floor
    for (let y = cy + 20; y < H; y++) F(0, y, W, 1, mix('#a8744a', '#c9935c', Math.min(1, (y - cy - 20) / 40))); for (let i = 0; i < 70; i++) F((i * 61 + i * i) % W, cy + 24 + (i * 37) % Math.max(4, H - cy - 24), 2 + i % 3, 1, i % 2 ? '#8f6038' : '#dcae78');
  }
  function counter(c) {
    const { W, H, cx, cy } = L, F = at(c, 0, 0); F(0, cy, W, 24, '#8a5229'); for (let i = -((600 - cx) % 22); i < W; i += 22) { F(i, cy + 6, 20, 15, '#9a6230'); F(i, cy + 6, 20, 1, '#b97a40'); F(i + 19, cy + 6, 1, 15, '#6e4420'); } F(0, cy + 23, W, 2, 'rgba(42,20,48,.5)'); F(0, cy, W, 4, C.lwood); F(0, cy, W, 1, '#e0a868'); F(0, cy + 4, W, 1, C.dwood);
    // qeema is kept under glass, on ice
    if (L.aisle === 'cold') { const x = L.l + 152, h = 27; F(x, cy - h, 38, h, 'rgba(200,236,248,.55)'); F(x, cy - h, 38, 2, C.steel); for (const i of [0, 36]) F(x + i, cy - h, 2, h, C.steel); for (let i = 0; i < 9; i++) { F(x + 2 + i * 4 - (i > 7 ? 2 : 0), cy - 5 + i % 2, 4, 5 - i % 2, '#f2fcff'); F(x + 3 + i * 4 - (i > 7 ? 2 : 0), cy - 2, 3, 1, '#8fd3ea'); } F(x + 6, cy - h + 4, 1, 14, '#ffffff'); F(x + 9, cy - h + 4, 1, 9, '#ffffff'); }
    // the tarazu, and a jar of sweets
    if (L.feast) return; const x = cx + 31, y = cy; F(x + 9, y - 25, 2, 23, C.dgold); F(x + 9, y - 25, 1, 23, C.gold); F(x + 5, y - 2, 10, 2, C.dgold); F(x - 1, y - 24, 22, 2, C.gold); F(x + 8, y - 27, 4, 2, C.gold); for (const [a, b] of [[-3, 11], [15, 9]]) { for (let j = 0; j < b - 2; j++) { F(x + a + 4 - Math.round(j * .45), y - 22 + j, 1, 1, '#e8dcc8'); F(x + a + 4 + Math.round(j * .45), y - 22 + j, 1, 1, '#e8dcc8'); } F(x + a, y - 24 + b, 9, 2, C.steel); F(x + a + 1, y - 22 + b, 7, 1, '#8d9da7'); } F(x - 1, y - 16, 5, 2, '#fbf0d4');
  }

  // ---- inside the pantry. Before it is built this is a corner of the kitchen, with rough boards and a mud wall.
  const SPICE = { elaichi: '#7fae4a', adrak: '#d9b27a', pudina: '#2f9a55', dalcheeni: '#a0522d', malai: '#fff3df', zafran: '#e8601c' };
  function store(c, S) {
    const { W, H, cx, l, up, a, b, floor, aisle } = L, F = at(c, 0, 0), own = S.up.store;
    if (own) { decor.WALL[S.deco.wall || 'feroza'](c, 0, 0, W, floor - 12); F(0, 0, W, floor - 12, 'rgba(24,12,44,.38)'); } else { F(0, 0, W, floor - 12, '#b98558'); for (let i = 0; i < W * 1.2; i++) F((i * 61 + i * i) % W, (i * 37 + i * i * 3) % (floor - 12), 2 + i % 4, 1, i % 2 ? '#a87446' : '#c9966a'); for (const [x, y] of [[l + 20, up + 28], [l + 104, up + 70]]) for (let i = 0; i < 12; i++) F(x + i + (i % 3), y + i * 1.6, 1, 2, '#8f6038'); }
    F(0, 0, W, up + 5, C.dwood); F(0, up + 4, W, 2, C.wood); F(0, up + 6, W, 5, 'rgba(20,10,40,.35)'); for (let i = (cx % 40) - 40; i < W; i += 40) { F(i, up, 7, 8, '#4a2814'); F(i, up, 2, 8, C.wood); }
    // garlic, chillies and onions hang from the beam
    for (const [x, k, h] of [[l + 8, '#c4142d', 14], [l + 64, '#f3ead6', 12], [l + 150, '#b0506a', 13]]) if (x > 3 && aisle !== 'cold') { F(x + 2, up + 6, 1, 5, '#5b4636'); for (let i = 0; i < h; i += 3) { F(x + (i / 3 % 2), up + 10 + i, 4, 3, k); F(x + (i / 3 % 2), up + 10 + i, 1, 1, mix(k, '#ffffff', .5)); } }
    // floor
    for (let y = floor - 12; y < H; y++) F(0, y, W, 1, mix('#8a5a38', '#b98352', Math.min(1, (y - floor + 12) / 34))); F(0, floor - 12, W, 2, 'rgba(20,10,40,.45)'); for (let i = 0; i < 50; i++) F((i * 61 + i * i) % W, floor - 8 + (i * 37) % Math.max(4, H - floor + 8), 2 + i % 3, 1, i % 2 ? '#7a4c2c' : '#cf9a68');
    if (aisle === 'cold') return S.up.fridge ? fridge(F, c, S) : table(F, c, S.goods.some(x => x.g === 'qeema'));
    // boards, with posts when it is a real pantry
    const x0 = own ? Math.max(0, l) : l + 2, w = l + 190 - x0 - (own ? 0 : 2), rows = aisle === 'spice' ? [a] : [a, b]; if (own) for (const x of [x0, l + 186]) { F(x, up + 22, 4, floor - up - 24, C.red); F(x, up + 22, 1, floor - up - 24, '#ef5468'); for (let y = up + 26; y < floor - 6; y += 9) { F(x, y, 4, 2, C.gold); F(x + 1, y + 4, 2, 1, C.white); } } else for (const y of rows) for (const x of [l + 12, l + 94, l + 176]) { F(x, y + 4, 2, 6, '#6e4420'); F(x + 1, y + 7, 4, 1, '#6e4420'); }
    for (const y of rows) { plank(c, x0, y, w); if (own) band(c, x0 + 4, y + 4, w - 8); }
    if (aisle === 'dry') { // the crockery stands beside the anday
      const kx = l + 150; F(kx, b - 13, 18, 12, C.steel); F(kx - 1, b - 9, 20, 7, C.steel); F(kx + 1, b - 12, 3, 9, '#ffffff'); F(kx + 14, b - 12, 4, 10, '#aebbc3'); F(kx + 5, b - 17, 8, 4, '#8d9da7'); F(kx + 8, b - 19, 2, 2, C.ink); F(kx + 19, b - 12, 3, 2, C.steel); F(kx + 21, b - 14, 2, 3, C.steel);
      for (let i = L.feast ? 3 : 0; i < 6; i++) { const x = l + 86 + i * 10; for (let j = 0; j < 3 - (i > 3); j++) { F(x, b - 5 - j * 4, 7, 4, '#eefaf8'); F(x, b - 2 - j * 4, 7, 1, '#b9cfd2'); } }
    } else { // okhli and masala dabba, on a low table along the wall
      const y = up + 92; plank(c, l + 40, y, 110); for (const x of [l + 44, l + 143]) { F(x, y + 4, 3, floor - y - 14, C.wood); F(x, y + 4, 1, floor - y - 14, C.lwood); }
      const mx = l + 54; F(mx, y - 10, 16, 10, '#8d8f96'); F(mx - 1, y - 11, 18, 3, '#b4b7bf'); F(mx + 3, y - 2, 10, 2, '#6d6f78'); F(mx + 9, y - 21, 3, 11, '#a8acb4'); F(mx + 8, y - 23, 5, 3, '#c8ccd4');
      const dx = l + 86, own2 = ['elaichi', 'dalcheeni', 'zafran'].filter(k => (S.spice || []).includes(k)); F(dx, y - 7, 52, 7, C.steel); F(dx, y - 7, 52, 1, '#ffffff'); F(dx, y - 2, 52, 2, '#8d9da7'); for (let i = 0; i < 5; i++) { const k = own2[i]; F(dx + 3 + i * 10, y - 10, 8, 4, '#aebbc3'); F(dx + 3 + i * 10, y - 10, 8, 1, '#ffffff'); if (k) F(dx + 4 + i * 10, y - 11, 6, 2, SPICE[k] || C.gold); }
    }
  }
  // the fridge standing open, with how full it is above the door
  function fridge(F, c, S) {
    const { l, up, floor } = L, big = S.up.fridge > 1, y = up + (big ? 12 : 18), h = floor - y, x = l + 14, w = 162; F(x - 1, floor - 1, w + 4, 3, 'rgba(20,10,40,.45)'); F(x, y, w, h, INK); F(x + 1, y + 1, w - 2, h - 2, big ? '#e4ecef' : C.steel); F(x + 1, y + 1, w - 2, 2, '#ffffff'); F(x + 1, y + 1, 2, h - 2, '#ffffff'); F(x + w - 4, y + 1, 3, h - 2, '#aebbc3');
    F(x + 4, up + 38, w - 8, 94, '#7fa9c0'); F(x + 5, up + 39, w - 10, 92, '#dff2fa'); F(x + 5, up + 39, w - 10, 3, '#ffffff'); for (let i = 0; i < 21; i++) F(x + 8 + i * 7, up + 44 + i % 3 * 3, 3, 1, '#ffffff'); F(x + 5, up + 84, w - 10, 1, '#b8d8e6'); for (const q of [up + 80, up + 128]) { F(x + 5, q, w - 10, 3, '#9cc4d6'); F(x + 5, q, w - 10, 1, '#ffffff'); }
    if (big) { F(x + 5, up + 14, w - 10, 8, '#9cc4d6'); F(x + 6, up + 15, w - 12, 6, '#eefaff'); for (let i = 0; i < Math.ceil((S.cold && S.cold.kulfi || 0) / 5); i++) { const X = x + 9 + i * 9; F(X, up + 15, 4, 4, '#f3deb0'); F(X, up + 15, 1, 4, '#fffaf0'); F(X + 2, up + 17, 1, 1, '#77b045'); F(X + 1, up + 19, 2, 2, '#b97a40'); }
      // the ice tray, a block for every kilo
      for (let i = 0; i < Math.ceil((S.cold && S.cold.ice || 0) - .05); i++) { const X = x + 121 + i * 7; F(X, up + 15, 6, 6, '#8fcbe6'); F(X, up + 15, 6, 2, '#ffffff'); F(X, up + 15, 2, 6, '#dcf5fd'); F(X + 3, up + 18, 2, 1, '#dcf5fd'); } }
    const k = S.cold || { kg: 0, space: 10 }, t = `TONIGHT ${Math.round(k.kg)} OF ${k.space} KG`, full = k.kg / k.space, X = x + (w >> 1) - 50; F(X + 1, up + 23, 98, 11, INK); F(X + 2, up + 24, 96, 9, '#16302a'); F(X + 2, up + 31, Math.min(96, Math.round(96 * full)), 2, k.over ? C.pink : full > .8 ? C.gold : '#5fd0c0'); mini(c, t, X + 50 - (mini.width(t) >> 1), up + 25, k.over ? '#ffb0c8' : '#bff0e4');
  }
  // with no fridge: a table for what can stand out, and under it a covered ice box, open for a look, where the qeema stays cold through the day
  function table(F, c, box) {
    const { l, up, floor } = L; plank(c, l + 14, up + 80, 162); for (const x of [l + 16, l + 170]) { F(x, up + 84, 3, floor - up - 86, C.wood); F(x, up + 84, 1, floor - up - 86, C.lwood); }
    plank(c, box ? l + 64 : l + 18, up + 128, box ? 110 : 154); if (!box) return;
    const x = l + 20, y = up + 100, w = 40; F(x, y, w, 36, INK); F(x + 1, y + 1, w - 2, 34, '#2f6fa0'); F(x + 1, y + 1, w - 2, 1, '#7fb8dc'); F(x + 3, y + 4, w - 6, 27, '#bfe6f4'); for (let i = 0; i < 9; i++) { F(x + 4 + i * 4 - (i > 7 ? 3 : 0), y + 24 + i % 2 * 2, 4, 4, '#f2fcff'); F(x + 5 + i * 4 - (i > 7 ? 3 : 0), y + 27, 3, 1, '#8fd3ea'); } F(x - 2, y - 5, w + 4, 6, INK); F(x - 1, y - 4, w + 2, 4, '#3f86ba'); F(x - 1, y - 4, w + 2, 1, '#a9d8f0'); F(x + 16, y - 6, 8, 2, C.steel);
  }

  // ---- both
  let blink = 0;
  // S.goods: { g, f: how much is there, tag, kind, sour }
  function paint(g, S) {
    const { W, H, now, dark, moving } = S; if (!L || L.W !== W || L.H !== H || L.kind !== S.place || L.aisle !== (S.aisle || 'dry') || L.feast !== FEAST.some(g => S.goods.some(x => x.g === g)) || L.fresh !== freshOf(S.goods)) { layout(W, H, S); keyK = ''; }
    const m = S.place === 'market', key = JSON.stringify([W, H, S.place, S.aisle, S.goods, S.deco.wall, S.up.store, S.up.fridge, S.spice, S.cold, m && Math.round(dark * 10)]);
    if (key !== keyK) {
      keyK = key; keep = keep || [sheet(1, 1), sheet(1, 1)]; for (const c of keep) { c.width = W; c.height = H; } const [a, b] = keep.map(c => c.getContext('2d')); if (m) { shop(a, S); counter(b); } else store(a, S);
      for (const x of S.goods) { const p = L.at[x.g]; if (!p) continue; const c = m && L.cy <= p[1] ? b : a, q = sheet(40, 46); GOOD[x.g](q.getContext('2d'), 4, 40, x.f); c.fillStyle = 'rgba(20,10,40,.4)'; c.fillRect(p[0] - 1, p[1] - 1, 32, 2); const o = sheet(40, 46), z = o.getContext('2d'); for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) z.drawImage(q, i, j); z.globalCompositeOperation = 'source-in'; z.fillStyle = INK; z.fillRect(0, 0, 40, 46); z.globalCompositeOperation = 'source-over'; z.drawImage(q, 0, 0); c.drawImage(o, p[0] - 4, p[1] - 40); tag(c, p[0] + 15, p[1] + 2, x.tag, x.kind); }
    }
    g.drawImage(keep[0], 0, 0);
    if (m) { const shut = moving && now % 4.7 < .14, nod = moving && S.talking && Math.sin(now * 9) > 0 ? 1 : 0; decor.bust(g, L.cx, L.cy + 1 + nod, KEEPER, { shut }); g.drawImage(keep[1], 0, 0); }
    // what will go sour tonight has flies on it
    else if (moving) for (const x of S.goods) if (x.sour) { const [X, Y] = L.at[x.g]; for (let i = 0; i < 3; i++) R(g, X + 14 + Math.cos(now * (2 + i) + i * 2) * 11, Y - 24 + Math.sin(now * (3 + i) + i) * 6, 2, 1, INK); }
    // a bulb on a wire, brighter in the evening
    const bx = m ? L.cx - 32 : L.l + (L.aisle === 'cold' ? 6 : 108), by = L.up + (m ? 30 : 16), sway = moving ? Math.round(Math.sin(now * .9)) : 0; R(g, bx + sway, L.up + (m ? 24 : 6), 1, by - L.up - (m ? 24 : 6), INK); R(g, bx - 1 + sway, by, 3, 2, C.dgold); oval(g, bx + sway, by + 4, 2, 2, S.event === 'bijli' || !m && S.rest === 'lights' ? '#9a927e' : dark > .02 ? '#fff3b0' : '#e8dcb8');
    if (dark > .02) { g.fillStyle = `rgba(15,12,50,${dark * .34})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; for (let i = 6; i; i--) oval(g, bx + sway, by + 6, 15 * i, 11 * i, `rgba(255,170,70,${dark * .075})`); g.globalCompositeOperation = 'source-over'; }
    const p = S.pick && S.goods.some(x => x.g === S.pick) && L.hit[S.pick]; if (p) { const [x, y, w, h] = p, e = Math.round(moving ? Math.sin(now * 4) : 0); for (const [a, d] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const X = a ? x + w + e : x - 1 - e, Y = d ? y + h + e : y - 1 - e; R(g, a ? X - 5 : X, Y, 6, 1, '#ffffff'); R(g, X, d ? Y - 5 : Y, 1, 6, '#ffffff'); R(g, a ? X - 5 : X, d ? Y + 1 : Y - 1, 6, 1, INK); } }
  }
  // the good under a tap, or the shopkeeper
  function find(x, y, goods) { if (!L) return null; for (const { g } of goods) { const q = L.hit[g]; if (q && x >= q[0] && x <= q[0] + q[2] && y >= q[1] && y <= q[1] + q[3]) return g; } return L.kind === 'market' && Math.abs(x - L.cx) < 20 && y < L.cy && y > L.cy - 60 ? 'keeper' : null; }
  return { paint, find, spot: g => { if (!L) return null; const q = L.hit[g]; return q ? [q[0] + 18, q[1]] : [L.cx, L.cy - 54]; } };
};
