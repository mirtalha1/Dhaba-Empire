// Chai Dhaba: the small town behind the dhaba. Painted once per light and weather onto the land layer, so it costs nothing while playing.
// It is handed the drawing tools by art.js. Every building stands on the same street line and is drawn from its left foot.
const Town = ({ R, mix, oval, mini, C }) => {
  const NAME = 'LALAMUSA', KM = 140; // a real stop on the GT Road, and roughly how far it is from Lahore
  let roofs = []; // where people can stand, as [x, y, w, far]: y is the edge of the wall that hides their legs
  let lamps = []; // windows and shop fronts to light up after dark, as [x, y, w, h]

  // one building: F draws relative to its left foot, with the haze and light of the hour
  const tools = (c, L, x, b, shut) => {
    const F = (i, j, w, h, col, k = .05) => R(c, x + i, b + j, w, h, L(col, k)), lamp = (i, j, w, h) => lamps.push([x + i, b + j, w, h]);
    const window_ = (i, j, frame, pane = '#3b5566') => { F(i, j, 6, 9, frame); F(i + 1, j - 1, 4, 1, frame); F(i + 1, j + 1, 4, 7, pane); F(i + 1, j + 1, 4, 1, '#8fc6d6'); F(i + 1, j + 4, 4, 1, frame); lamp(i + 1, j + 1, 4, 7); };
    const board = (i, j, w, word, a, ink = '#fff8ec') => { F(i, j, w, 8, a); F(i, j, w, 1, mix(a, '#ffffff', .3)); F(i, j + 7, w, 1, mix(a, '#1c1226', .35)); mini(c, word, x + i + Math.round((w - mini.width(word)) / 2), b + j + 2, L(ink, .02)); };
    const awning = (i, j, w, a, d = '#fff3df') => { for (let q = 0; q < w; q++) { const col = (q >> 2) % 2 ? a : d; F(i + q, j, 1, 4, col); F(i + q, j + 4, 1, q % 4 === 1 || q % 4 === 2 ? 2 : 1, mix(col, '#2a1450', .18)); } };
    const shutter = (i, j, w, h, col = '#8796a0') => { F(i, j, w, h, col); for (let q = 1; q < h; q += 2) F(i, j + q, w, 1, mix(col, '#1c1226', .22)); };
    const shop = (i, j, w, h, goods) => { if (shut) return shutter(i, j, w, h); F(i, j, w, h, '#3a2733'); for (let r = 0; r * 4 + 4 <= h; r++) { F(i + 1, j + 3 + r * 4, w - 2, 1, '#9b6a3c'); for (let q = 0; q * 3 + 3 < w; q++) F(i + 1 + q * 3, j + 1 + r * 4, 2, 2, goods[(q * 5 + r * 3) % goods.length]); } lamp(i, j, w, h); };
    const tank = (i, j) => { F(i, j - 7, 8, 6, '#2f6fc4'); F(i, j - 7, 2, 6, '#6aa3ea'); F(i + 1, j - 8, 6, 1, '#2f6fc4'); F(i, j - 4, 8, 1, '#2358a0'); F(i + 1, j - 1, 1, 1, '#5b4636'); F(i + 6, j - 1, 1, 1, '#5b4636'); };
    const wall = (w, h, col) => { F(0, -h, w, h, col); F(0, -h, 1, h, mix(col, '#ffffff', .22)); F(w - 2, -h, 2, h, mix(col, '#2a1450', .2)); F(0, -2, w, 2, mix(col, '#4a2a1c', .4)); };
    const parapet = (w, h, col) => { roofs.push([x, b - h - 3, w, 0]); F(-1, -h - 3, w + 2, 3, col); F(-1, -h - 3, w + 2, 1, mix(col, '#ffffff', .4)); F(-1, -h, w + 2, 1, mix(col, '#2a1450', .3)); };
    return { F, lamp, window_, board, awning, shutter, shop, tank, wall, parapet };
  };
  const GOODS = ['#e8453c', '#ffc21a', '#3fa35a', '#ff8fb4', '#4f8fe0', '#fff3df'];
  const washing = (F, i, j, w) => { F(i, j - 7, 1, 7, '#6b5040'); F(i + w, j - 7, 1, 7, '#6b5040'); F(i, j - 7, w, 1, '#d8cdbb'); ['#ff6f9c', '#fff8ec', '#2fa6a4', '#ffc21a', '#fff8ec'].forEach((k, q) => { if (q * 4 + 5 < w) F(i + 2 + q * 4, j - 6, 3, 3 + q % 2, k); }); };

  // chapter: 1 sleepy, 2 a bazaar, 3 a town people drive to
  const BUILD = {
    haveli: { w: 38, paint(t, ch) { const { F } = t; t.wall(38, 42, '#b9593f'); for (let j = 0; j < 13; j++) for (let i = j % 2 * 3; i < 35; i += 7) F(i + 1, -41 + j * 3, 4, 1, '#cf7553'); t.parapet(38, 42, '#e2c79a'); for (let i = 0; i < 6; i++) F(i * 7, -48, 4, 3, '#e2c79a');
      F(11, -37, 16, 15, '#7a4a28'); F(12, -36, 14, 9, '#5b3318'); for (const i of [13, 18, 23]) { F(i, -35, 3, 8, '#e9b04a'); F(i, -35, 3, 2, ['#e8453c', '#3fa35a', '#4f8fe0'][(i - 13) / 5]); t.lamp(i, -35, 3, 8); } F(10, -27, 18, 1, '#e0a868'); for (let i = 0; i < 8; i++) F(11 + i * 2, -26, 1, 4, '#c98a4c'); F(10, -22, 18, 2, '#7a4a28'); t.window_(3, -35, '#e2c79a'); t.window_(29, -35, '#e2c79a');
      F(14, -17, 10, 17, '#e2c79a'); F(16, -15, 6, 15, '#2f7f78'); F(18, -15, 1, 15, '#1f5a56'); F(16, -18, 6, 1, '#e2c79a'); F(20, -8, 1, 1, C.gold); t.window_(4, -15, '#e2c79a'); t.window_(28, -15, '#e2c79a'); } },
    karyana: { w: 36, paint(t, ch) { const { F } = t; t.wall(36, 38, '#efd9a0'); t.parapet(36, 38, '#d9a860'); t.tank(24, -41); t.window_(5, -34, '#2f8f80'); t.window_(15, -34, '#2f8f80'); t.window_(25, -34, '#2f8f80'); t.shop(3, -14, 30, 14, GOODS); t.board(2, -23, 32, 'KARYANA', '#c4142d', '#ffe06b'); t.awning(1, -15, 34, '#c4142d'); F(4, -3, 5, 3, '#c98a4c'); F(11, -4, 5, 4, '#e8dcb8'); F(27, -4, 5, 4, '#cf8a3c'); F(28, -5, 3, 1, '#ff9a2e'); } },
    darzi: { w: 30, paint(t, ch) { const { F } = t; t.wall(30, 24, '#7fc3c0'); t.parapet(30, 24, '#4d9a98'); washing(F, 4, -27, 20); t.board(3, -22, 24, 'DARZI', '#3c2a6b', '#ffd9f0'); if (ch > 1) { t.shop(4, -13, 13, 13, ['#ff6f9c', '#8e5bd0', '#ffc21a']); F(20, -11, 6, 11, '#5b3318'); F(21, -10, 4, 4, '#e8453c'); F(22, -6, 2, 3, '#e8453c'); } else { t.shutter(4, -13, 13, 13); F(20, -13, 6, 13, '#8a4a2a'); F(21, -12, 4, 5, '#a8623a'); } } },
    ghar: { w: 28, paint(t, ch) { const { F } = t; t.wall(28, 32, '#f0a6a0'); t.parapet(28, 32, '#fbe3cf'); F(19, -45, 1, 10, '#5b4636'); F(16, -45, 7, 1, '#5b4636'); F(17, -43, 5, 1, '#5b4636'); t.window_(4, -28, '#fbe3cf'); t.window_(17, -28, '#fbe3cf'); F(2, -17, 24, 1, '#c97a74'); F(5, -14, 8, 14, '#fbe3cf'); F(6, -13, 6, 13, '#2456a8'); F(9, -13, 1, 13, '#17407f'); t.window_(17, -13, '#fbe3cf'); F(1, -4, 3, 4, '#b5603a'); F(0, -8, 5, 4, '#3f8f4d'); } },
    dawa: { w: 32, paint(t, ch) { const { F } = t; t.wall(32, 40, '#f3ede0'); t.parapet(32, 40, '#5aa36a'); t.window_(4, -36, '#5aa36a'); t.window_(13, -36, '#5aa36a'); t.window_(22, -36, '#5aa36a'); F(0, -25, 32, 1, '#c9bfa8'); t.board(2, -23, 28, 'DAWA', '#1f8a4c'); F(5, -21, 1, 3, '#fff'); F(4, -20, 3, 1, '#fff'); F(26, -21, 1, 3, '#fff'); F(25, -20, 3, 1, '#fff'); t.shop(4, -13, 24, 13, ['#fff', '#8fd3ea', '#ff8fb4', '#fff', '#bfe3a0']); F(4, -5, 24, 5, '#d8e6e2'); F(4, -5, 24, 1, '#fff'); } },
    hajjam: { w: 27, paint(t, ch) { const { F } = t; t.wall(27, 22, '#e6d27a'); t.parapet(27, 22, '#b98a3c'); t.board(1, -21, 25, 'HAJJAM', '#2456a8'); if (ch > 1) { F(4, -12, 12, 12, '#4a3a4a'); F(5, -11, 5, 6, '#a9dcea'); F(5, -11, 2, 2, '#fff'); F(11, -7, 4, 5, '#c4142d'); F(12, -10, 2, 3, '#c98a5b'); t.lamp(4, -12, 12, 12); } else t.shutter(4, -12, 12, 12, '#7d8a70'); for (let j = 0; j < 9; j++) F(20, -11 + j, 3, 1, ['#e8453c', '#fff', '#4f8fe0'][j % 3]); F(19, -12, 5, 1, '#8a8f98'); F(19, -2, 5, 2, '#8a8f98'); } },
    bakery: { w: 34, paint(t, ch) { const { F } = t; t.wall(34, 36, '#c9a2d8'); t.parapet(34, 36, '#fbe3cf'); t.window_(5, -32, '#fbe3cf'); t.window_(23, -32, '#fbe3cf'); F(13, -33, 8, 11, '#fbe3cf'); F(14, -32, 6, 10, '#6b3a7a'); F(12, -23, 10, 1, '#5b4636'); for (let i = 0; i < 5; i++) F(12 + i * 2, -26, 1, 3, '#5b4636'); t.board(3, -21, 28, 'BAKERY', '#e0681a', '#fff8ec'); if (ch > 1) { t.shop(4, -12, 26, 12, ['#f6cf90', '#e8a458', '#ff8fb4', '#fff3df', '#c97b3a']); t.awning(2, -13, 30, '#e0681a'); } else t.shutter(4, -12, 26, 12, '#a08a78'); } },
    school: { w: 34, paint(t, ch) { const { F } = t; F(4, -26, 26, 14, '#efe0b0'); F(3, -28, 28, 2, '#c4703c'); for (let i = 0; i < 4; i++) { F(7 + i * 6, -23, 3, 5, '#3b5566'); t.lamp(7 + i * 6, -23, 3, 5); } F(17, -42, 1, 14, '#d5dee3'); F(18, -42, 8, 5, '#1f7a3f'); F(18, -42, 2, 5, '#fff'); F(22, -40, 1, 1, '#fff'); F(0, -12, 34, 12, '#f4d98a'); F(0, -13, 34, 1, '#c4703c'); F(0, -2, 34, 2, '#a86a3c'); F(13, -12, 8, 12, '#2f7f78'); for (let i = 0; i < 4; i++) F(13 + i * 2, -12, 1, 12, '#1f5a56'); F(3, -9, 2, 2, '#e8453c'); F(7, -9, 2, 2, '#2456a8'); F(24, -9, 2, 2, '#3fa35a'); F(28, -9, 2, 2, '#e8453c'); } },
  };
  function masjid(c, L, x, b) {
    const t = tools(c, L, x, b), { F } = t, W1 = '#f8f0dc', W2 = '#e3d5b8', GR = '#1f9a78', ov = (i, j, rx, ry, col) => oval(c, x + i, b + j, rx, ry, L(col, .05));
    F(6, -30, 34, 30, W1); F(6, -30, 1, 30, '#ffffff'); F(37, -30, 3, 30, W2); F(5, -32, 36, 2, GR); for (let i = 0; i < 9; i++) F(6 + i * 4, -34, 2, 2, W1);
    F(15, -38, 16, 6, W2); F(14, -39, 18, 1, GR); ov(23, -46, 9, 7, GR); ov(21, -48, 5, 4, '#4fc4a0'); F(22, -57, 2, 4, C.gold); F(21, -58, 1, 2, C.gold); F(24, -58, 1, 2, C.gold);
    for (const i of [9, 19, 29]) { const big = i === 19; F(i, big ? -22 : -18, 8, big ? 22 : 18, W2); F(i + 1, big ? -20 : -16, 6, big ? 20 : 16, big ? '#0f6e58' : '#7f9c94'); F(i + 2, big ? -21 : -17, 4, 1, big ? '#0f6e58' : '#7f9c94'); t.lamp(i + 1, big ? -20 : -16, 6, big ? 20 : 16); } F(6, -26, 34, 1, GR);
    for (const i of [0, 40]) { F(i, -58, 5, 58, W1); F(i, -58, 1, 58, '#ffffff'); F(i + 4, -58, 1, 58, W2); for (const j of [-20, -40]) F(i - 1, j, 7, 2, GR); F(i - 1, -56, 7, 2, W2); F(i, -62, 5, 5, W2); F(i + 1, -61, 3, 4, '#3a5a54'); t.lamp(i + 1, -61, 3, 4); F(i - 1, -63, 7, 1, GR); F(i, -66, 5, 3, GR); F(i + 1, -68, 3, 2, GR); F(i + 2, -71, 1, 3, C.gold); }
    F(0, -2, 46, 2, W2);
  }
  // the town water tower, which every small town has
  function tower(c, L, x, b) { const F = (i, j, w, h, col) => R(c, x + i, b + j, w, h, L(col, .24)); for (const i of [1, 13]) F(i, -44, 2, 44, '#a9a39a'); for (let j = 0; j < 4; j++) F(1, -36 + j * 10, 14, 1, '#8f897f'); F(7, -44, 2, 44, '#bdb7ac'); F(-2, -56, 20, 12, '#d9cdb8'); F(-2, -56, 3, 12, '#f0e8d8'); F(15, -56, 3, 12, '#b0a48e'); F(-1, -58, 18, 2, '#c4703c'); F(3, -60, 10, 2, '#c4703c'); F(-2, -50, 20, 2, '#2f8fb0'); }

  const ROW = ['karyana', 'ghar', 'darzi', 'haveli', 'dawa', 'hajjam', 'school', 'bakery'];
  // these open early and stay open late. For Juma prayers only the chemist does not close.
  const LONG = ['karyana', 'bakery', 'dawa'];
  // fields up to a line of far trees, with a few mud houses among them
  function country(c, o, L) {
    const { W, yard: b } = o, top = b - 30; let y = top;
    for (const [col, h, far] of [['#a7b956', 4, .34], ['#d9bd55', 5, .26], ['#6d9c40', 5, .2], ['#c9a458', 7, .14], ['#86ab45', 9, .08]]) {
      R(c, 0, y, W, h, L(col, far)); R(c, 0, y, W, 1, L(mix(col, '#ffffff', .25), far));
      for (let x = (y * 7) % 9; x < W; x += 9) R(c, x, y + 2 + x % Math.max(1, h - 2), 3, 1, L(mix(col, '#4a3a1c', .28), far)); y += h;
    }
    for (let x = 3, i = 0; x < W; i++) {
      const r = 3 + (i * 5 + i * i) % 4; R(c, x - 1, top - 1, 2, 3, L('#5b4636', .4)); oval(c, x, top - r, r + 2, r, L('#4f7a3a', .42)); oval(c, x - 1, top - r - 1, r, r - 1, L('#6a9a4a', .42)); x += 9 + (i * 13) % 17;
      if (i % 4 === 2) { const w = 11 + i % 3 * 2; R(c, x - 4, top - 7, w, 8, L('#c99a6e', .34)); R(c, x - 5, top - 8, w + 2, 2, L('#e0c193', .34)); R(c, x - 1, top - 4, 3, 5, L('#6b4a36', .34)); x += w + 5; }
    }
  }

  // o: W, hz (horizon), yard (street line), mosque (its left foot), ch (chapter), lv (how far the town has grown), signs [[x, y, wide]]
  function paint(c, o, L) {
    const { W, hz, yard: b, ch, lv = 6 } = o; lamps = []; roofs = [];
    // a building in front hides the lit windows behind it
    const hide = (x, w, h) => { lamps = lamps.filter(([a, y, m]) => a + m <= x || a >= x + w || y < b - h); };
    const put = (x, i, few) => { const k = few ? few[i % few.length] : ROW[i % ROW.length], d = BUILD[k], shut = o.shut > 1 ? k !== 'dawa' : o.shut && !LONG.includes(k), t = tools(c, L, x, b, shut); hide(x, d.w, 44); d.paint(t, ch); if (shut && k === 'hajjam' && ch > 1) t.shutter(4, -12, 12, 12); return d.w; };
    // a new stall stands in open country. Neighbours build nearby as it gets known, and the town comes up to it later.
    if (lv < 5) { country(c, o, L); if (lv >= 3) { const few = lv > 3 ? ['ghar', 'karyana', 'darzi', 'hajjam'] : ['ghar', 'karyana']; for (let x = lv > 3 ? 1 : 3, i = 0; x < W; i++) x += put(x, i, few) + (lv > 3 ? 16 : 62); } }
    else {
      // the back streets, paler with distance. A tall view gets taller houses instead of more sky.
      const tall = Math.max(1.1, Math.min(1.75, hz / 60));
      for (const [far, k0] of [[.58, 1.22], [.38, 1]]) for (let x = -4 - k0 * 9, i = k0 > 1 ? 3 : 0; x < W; i++) {
        const w = 13 + i * 7 % 9, h = Math.round((24 + (i * 11 + i * i * 3) % 17) * tall * k0), k = ['#d9b48c', '#c98f74', '#e0cfa8', '#b9a5b0', '#cfa06a'][i % 5], F = (a, y, m, n, col) => R(c, x + a, b - h + y, m, n, L(col, far));
        if (k0 === 1) roofs.push([x, b - h - 1, w, 1]); F(0, 0, w, h, k); F(0, 0, 1, h, mix(k, '#ffffff', .25)); F(-1, -1, w + 2, 2, mix(k, '#ffffff', .4)); if (i % 3 === 0) { F(3, -7, 6, 5, '#3f74b8'); F(3, -7, 2, 5, '#7fb0e8'); } if (i % 4 === 1) { F(6, -10, 1, 9, '#6b5848'); F(4, -10, 5, 1, '#6b5848'); F(5, -8, 3, 1, '#6b5848'); } if (i % 5 === 2) for (let q = 0; q < 4; q++) F(2 + q * 3, -4, 2, 3, ['#ff6f9c', '#fff8ec', '#2fa6a4', '#ffc21a'][q]);
        for (let r = 5; r < h - 30; r += 9) for (let q = 2; q < w - 3; q += 5) { F(q, r, 3, 4, '#4f4f64'); F(q, r - 1, 3, 1, mix(k, '#ffffff', .35)); if ((q + i + r) % 3 === 0) lamps.push([x + q, b - h + r, 3, 4]); }
        x += w + 1 + i % 3;
      }
      tower(c, L, o.tower, b);
      R(c, 0, b - 6, W, 6, L('#b07b4e', .1));
      hide(o.mosque + 6, 34, 54); hide(o.mosque - 1, 7, 71); hide(o.mosque + 39, 7, 71); masjid(c, L, o.mosque, b);
      for (let x = o.mosque + 49, i = 0; x < W; i++) x += put(x, i) + 1 + i % 3;
      for (let x = o.mosque - 3, i = 3; x > 0; i++) { x -= BUILD[ROW[i % 8]].w; put(x, i); x -= 1 + i % 3; }
      // a bazaar puts up its jhandiyan
      if (ch > 1) for (let x = 0; x < W; x++) { const y = b - 27 + Math.round(Math.sin(x % 38 / 38 * Math.PI) * 5); R(c, x, y, 1, 1, L('#5b4636', .1)); if (x % 5 < 3) R(c, x, y + 1, 1, 3 - Math.abs(x % 5 - 1), L(['#ffc21a', '#ff4f8b', '#1f9a4c', '#fff8ec', '#2f6fc4'][(x / 5 | 0) % 5], .03)); }
    }
    // the kerb of the street, with a drain and a few weeds
    R(c, 0, b - 1, W, 2, L('#8f6a4c')); R(c, 0, b + 1, W, 1, L('#6f4c34')); for (let x = 3; x < W; x += 1 + x * 7 % 13) R(c, x, b - 1 - x % 2, 1, 2, L(x % 3 ? '#4f8a35' : '#77b045'));
    for (const [x, y, slim, p, foot, near] of o.signs) board(c, L, x, y, slim, p, ch, foot, near);
  }
  // the board every driver sees on the way in
  // slim: on a phone there is little space, so Lahore takes two rows and parking joins the board
  // near: with the family hall behind it only the left part shows, so the P moves there
  // foot: with the pantry built as well, it stands on tall poles and shows above the roof
  function board(c, L, x, y, slim, p, ch, foot, near) {
    const far = ch > 2, rows = !far ? [NAME] : slim ? [NAME, 'LAHORE', KM + (p ? '' : ' KM')] : [NAME, 'LAHORE ' + KM], own = slim && p && !far, n = rows.length + own, pad = slim ? 2 : 3, q = slim && far ? 6 : 7;
    const w = Math.max(...rows.map(r => mini.width(r))) + pad * 2, h = n * q + 4, top = y - 4 - h; lamps = lamps.filter(([a, t, m, n]) => a + m <= x || a >= x + w || t + n <= top || t >= y - 4); for (const i of [3, w - 5]) R(c, x + i, y - 4, 2, foot ? foot - y + 4 : 13, L('#8a929a'));
    R(c, x - 1, top - 1, w + 2, h + 2, L('#2a1430')); R(c, x, top, w, h, L('#f8f0dc')); R(c, x + 1, top + 1, w - 2, h - 2, L('#0f7a48')); rows.forEach((r, i) => mini(c, r, x + pad, top + 3 + i * q, L(i ? '#ffe06b' : '#ffffff')));
    if (own) { R(c, x + 1, top + 9, w - 2, 8, L('#2456a8')); mini(c, 'PARKING', x + Math.round((w - mini.width('PARKING')) / 2), top + 11, L('#ffffff')); }
    if (slim && p && far) { const X = near ? x + 13 : x + w - 14, W = near ? 9 : 11; R(c, X, top + 14, W, 7, L('#2456a8')); mini(c, 'P', X + (near ? 3 : 4), top + 15, L('#ffffff')); }
  }
  function park(c, x, y) { R(c, x, y, 11, 11, C.blue); R(c, x + 1, y + 1, 9, 9, C.white); R(c, x + 4, y + 2, 2, 7, C.blue); R(c, x + 6, y + 2, 2, 1, C.blue); R(c, x + 7, y + 3, 1, 2, C.blue); R(c, x + 6, y + 5, 2, 1, C.blue); }
  // a roof in the back street only counts where nothing in front of it is higher, and nobody climbs on the mosque
  const tops = m => { const front = roofs.filter(r => !r[3]); return roofs.filter(([x, y, w, far]) => !(m !== undefined && x + w > m - 2 && x < m + 48) && (!far || !front.some(([a, b, n]) => x + w > a && x < a + n && b < y + 1))); };
  return { paint, park, NAME, KM, lamps: () => lamps, roofs: tops };
};
