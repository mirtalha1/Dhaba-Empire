// Chai Dhaba: 14 August, in words and pictures. The flag that goes up in the morning, Bobby’s stall, and a town in green and white. The numbers are in sim.js (FEAST.azadi, STALL, PARCHAM).
// How the flag is shown: green with a white stripe at the pole a quarter wide, the crescent and star in the middle of the green, nothing written on it, never on the ground, and down before dark.
const Azadi = (() => {
  const GREEN = '#00401a', LIT = '#0d6a34', WHITE = '#ffffff';
  const name = () => ['14 August', 'Independence Day'];
  const plan = (m, c = {}) => 'A busy morning, a slow noon, and the fullest evening of the season, when everybody comes out to see the lights.' + (c.dry ? ' Dry goods are 12% cheaper.' : '');
  const card = () => ['Jashn-e-Azadi Mubarak!', 'There is a flag on every roof of Lalamusa. Families are out all day, and they sit down to eat. Nobody knows if the rain will hold.'];
  const eve = n => n === 1 ? 'Tomorrow is 14 August.' : `14 August is in ${n} days.`;
  const yearly = n => n === 0 ? '14 August is today' : n === 1 ? '14 August is tomorrow' : `14 August, in ${n} days`;

  // ---- the morning: Master Akram and class five
  const ASK = { say: 'Ustaad, is saal parcham kushai aap ke dhabay par ho jaye? Bachay tayyar hain.', yes: 'Raise it here', no: 'At the school' };
  const askTip = c => `Master Akram would like to bring class five to your dhaba before you open. Sharbat and laddu for everybody cost ${c.cost}. About ${c.rep.toFixed(2)} stars, and the families stay for the first two hours.`;
  const HOLD = 'Hold the rope and the flag goes up. Let go and it waits. Take your time.';
  const DONE = c => `The class sings the qaumi tarana, and for one minute the whole GT Road stands still. Then the laddu are gone in ten seconds.${c}`;
  const CHEER = 'Pakistan... Zindabad!';

  // ---- the stall
  const SIZES = ['None', 'A few', 'A tableful', 'A cartful'], stallTip = c => c.k ? `${c.see} Each one costs you Rs ${c.buy} and sells for Rs ${c.sell}. The year is printed on them, so what is left tonight is worth nothing.` : 'Bobby would sit at a table by the road with flags and badges, all day, for free chai.';
  const BAJA = c => c.on ? `Everybody under twelve wants one. Rs ${c.gives} for you from each, and about ${c.noise.toFixed(2)} stars less, because the whole road has to listen to it.` : 'A man offers plastic horns for the table as well. He takes back what does not sell.';

  // ---- what people say
  const SAY = {
    day: ['Azadi Mubarak, ustaad!', 'Jashn-e-Azadi Mubarak!', 'Chaudah August ki chai, wah!', 'Poora sheher hara aur safaid hai aaj.', 'Bachon ne subah paanch baje utha diya.'],
    old: ['Mere dada paidal aaye thay, san saintaalees mein.', 'Abba batate thay, is station pe raat ko train aayi thi.', 'Humare buzurgon ne bohat qurbani di hai.'],
    green: ['Hara jora aaj hi ke liye silwaya tha.', 'Bachon ne kaha, aaj hara pehno.'],
    flag: ['Jhandi mil gayi, ab chai.', 'Badge laga diya. Kaisa lag {raha|rahi} hoon?', 'Bobby se jhandi li hai. Wapas nahi karun {ga|gi}!'],
    baja: ['Yeh baja kis ne bechna shuru kiya?', 'Kaan ke parday phat gaye, ustaad.', 'Ek baja chup ho to doosra shuru.'],
    raised: ['Subah parcham kushai dekhi. Dil khush ho gaya.', 'Mera beta bhi class mein tha, dekha aap ne?', 'Aap ke dhabay ka jhanda sab se ooncha hai.'],
    night: ['Chiraghan dekhne nikle hain.', 'Station pe kitni battian lagi hain!', 'Aatishbazi ke baad ek cup aur.'],
    rain: ['Baarish mein bhi jhandi nahi utari.', 'Jhandiyan geeli, dil garam.'],
    food: ['Bachon ne kaha, aaj bahar khayein ge.'],
    keeper: ['Azadi Mubarak, ustaad! Aap ka jhanda lag gaya?', 'Sab jhandiyan le rahe hain, patti koi nahi.'],
  };
  // o: { night, rain, food, green, flag, baja, raised, old, t }
  const talk = (add, o) => { add('14 August', 2.2, SAY.day.slice(0, o.t < .45 ? 5 : 4)); if (o.old) add('1947', 1.4, SAY.old); if (o.green) add('green for the day', 1.2, SAY.green); if (o.flag) add('from Bobby’s stall', 2.2, SAY.flag); if (o.baja) add('the horns', 1.6, SAY.baja); if (o.raised) add('the flag this morning', 1.5, SAY.raised.slice(0, o.night ? 2 : 3)); if (o.night) add('the lights', o.rain ? .4 : 1.6, SAY.night); if (o.rain) add('rain on the flags', 1.4, SAY.rain); if (o.food) add('eating out', 1, SAY.food); };

  // ---- the flag. On the pole side is the white stripe, so it is drawn with the pole on the left.
  // is this spot white? u and v run from 0 to 1 over the whole flag, k is how wide it is next to its height
  const white = (u, v, k = 1.5) => {
    if (u < .25) return true; const x = (u - .625) * k, y = v - .5, a = Math.hypot(x, y), b = Math.hypot(x - .075, y + .075); if (a < .3 && b > .275) return true;
    const sx = x - .125, sy = y + .135, r = Math.hypot(sx, sy), t = Math.atan2(sy, sx) - .5, p = Math.PI * 2 / 5, q = Math.abs(((t % p) + p) % p - p / 2) / (p / 2); return r < .045 + .055 * q;
  };
  const kept = new Map(), cloth = (w, h) => { const id = w + 'x' + h; if (kept.has(id)) return kept.get(id); const q = document.createElement('canvas'); q.width = w; q.height = h; const c = q.getContext('2d'); for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { c.fillStyle = w < 14 ? i < Math.max(1, Math.round(w / 4)) ? WHITE : GREEN : white((i + .5) / w, (j + .5) / h, w / h) ? WHITE : GREEN; c.fillRect(i, j, 1, 1); } if (w < 14) { const m = Math.round(w * .62), n = h >> 1; c.fillStyle = WHITE; if (w > 7) { c.fillRect(m - 1, n - 1, 1, 3); c.fillRect(m, n + 1, 2, 1); c.fillRect(m + 1, n - 1, 1, 1); } else c.fillRect(m, n - 1, 1, 2); } kept.set(id, q); return q; };
  // x, y: where its top corner meets the pole. t: time. blow: 0 hangs down, 1 flies
  function flag(g, x, y, w, h, t, blow = 1, seed = 0) {
    const q = cloth(w, h), amp = Math.max(1, h * .11), n = Math.max(2, Math.round(w * (.35 + .65 * blow)));
    for (let i = 0; i < n; i++) { const f = i / w, s = Math.sin(f * 7 - t * 5 + seed), dy = Math.round(s * amp * f * 1.6 * blow + (1 - blow) * f * h * .9), sx = Math.min(w - 1, Math.floor(i * w / n)); g.drawImage(q, sx, 0, 1, h, x + i, y + dy, 1, h); if (h > 9 && Math.cos(f * 7 - t * 5 + seed) > .55 && f > .1) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + i, y + dy, 1, h); } else if (h > 9 && Math.cos(f * 7 - t * 5 + seed) < -.55 && f > .1) { g.fillStyle = 'rgba(0,16,24,.2)'; g.fillRect(x + i, y + dy, 1, h); } }
  }
  function pole(F, x, top, bottom, thin) { F(x - 1, top, 1, bottom - top, '#c8d2d8'); if (!thin) F(x, top, 1, bottom - top, '#7d8a94'); F(x - 1, top - 1, thin ? 1 : 2, 1, '#ffd21a'); }

  // strings of paper flags from one point to another
  function jhandiyan(g, x0, y0, x1, y1, sag, t, i0 = 0) {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 5)); for (let i = 0; i <= n * 3; i++) { const f = i / n / 3; g.fillStyle = '#6b5848'; g.fillRect(Math.round(x0 + (x1 - x0) * f), Math.round(y0 + (y1 - y0) * f + Math.sin(f * Math.PI) * sag), 1, 1); }
    for (let i = 0; i < n; i++) { const f = (i + .5) / n, x = Math.round(x0 + (x1 - x0) * f + Math.sin(t * 3 + i) * .6), y = Math.round(y0 + (y1 - y0) * f + Math.sin(f * Math.PI) * sag) + 1; g.fillStyle = (i + i0) % 2 ? WHITE : LIT; g.fillRect(x - 1, y, 3, 1); g.fillRect(x - 1, y + 1, 3, 1); g.fillRect(x, y + 2, 1, 2); }
  }
  // on the roofs of the town: a flag on each, and after dark a row of green and white lamps along the edge
  function town(T, roofs, { dark, late, hide, rain }) {
    const { R, g, now, moving } = T, F = (x, y, w, h, k) => R(g, x, y, w, h, k), t = moving ? now : 1;
    roofs.forEach(([x, y, w, far], i) => {
      if (w < 9) return; const X = x + (i % 2 ? w - 6 : 3), H = far ? 12 : 17; if (!late && !(hide && hide(X, y - H))) { pole(F, X, y - H, y + 1, true); flag(g, X, y - H, far ? 7 : 10, far ? 5 : 7, t, rain ? .35 : .9, i * 1.7); }
      if (late && dark > .3) for (let q = 1; q < w - 1; q += 3) { const on = !moving || Math.sin(now * 1.6 + i) > -.3 || (q / 3 | 0) % 2, k = (q / 3 | 0) % 2 ? '#7dffae' : '#ffffff'; if (hide && hide(x + q, y)) continue; F(x + q, y + 3, 1, 1, on ? k : '#4a5a6a'); if (on) { g.fillStyle = (q / 3 | 0) % 2 ? `rgba(80,255,150,${dark * .2})` : `rgba(255,255,255,${dark * .14})`; g.fillRect(x + q - 1, y + 2, 3, 3); } }
    });
  }
  // over the town once it is dark. Every few seconds a rocket goes up and opens
  function sky(T, W, hz, hide) {
    const { g, now, moving } = T; if (!moving) return; for (let k = 0; k < 3; k++) {
      const P = 5.2 + k * 1.7, a = now + k * 2.3, n = Math.floor(a / P), f = a / P - n, r = (n * 7919 + k * 104729) % 997 / 997, x = Math.round(W * (.1 + r * .8)), top = Math.round(hz * (.14 + (r * 7 % 1) * .3)); if (hide && hide(x, top + 14)) continue;
      const c = [['#7dffae', '#ffffff'], ['#ffffff', '#ffe89a'], ['#ffd21a', '#7dffae']][(n + k) % 3]; if (f < .18) { const u = f / .18; g.fillStyle = '#ffe89a'; g.fillRect(x, Math.round(hz + 6 - (hz + 6 - top) * u), 1, 3); continue; } if (f > .62) continue;
      const u = (f - .18) / .44, R0 = 18 * (1 - (1 - u) * (1 - u)); for (let i = 0; i < 28; i++) { const q = i * .2244 + r, m = i % 2 ? 1 : .6; g.globalAlpha = Math.max(0, 1 - u * 1.05); g.fillStyle = c[i % 2]; g.fillRect(Math.round(x + Math.cos(q) * R0 * m), Math.round(top + Math.sin(q) * R0 * m + u * u * 7), 1, 1); } g.globalAlpha = 1;
    }
  }
  const DUPS = ['#0d6a34', '#ffffff', '#1f8a4c'], TOPS = ['#ffffff', '#0d6a34', '#ffffff', '#1f8a4c'];
  // most people have something green or white on
  const wear = (k, n) => n % 6 > 3 ? k : k.f ? { ...k, top: n % 2 ? '#ffffff' : '#1f8a4c', dup: n % 2 ? DUPS[n % 4 ? 0 : 2] : '#ffffff', shawl: 0, id: 0 } : { ...k, top: TOPS[n % 4], ...(n % 4 === 0 && { vest: '#0d6a34' }), ...(n % 4 === 1 && { shal: '#ffffff' }), shawl: 0, id: 0 };
  // a paper flag in somebody's hand. d: which way they face
  const hand = (T, x, y, d) => { const F = (a, b, c, e, k) => T.R(T.g, a, b, c, e, k), X = x + d * 5, u = T.moving && Math.sin(T.now * 6 + x) > 0 ? 1 : 0; F(X, y - 22, 1, 10, '#8a5232'); F(d > 0 ? X + 1 : X - 6, y - 22 + u, 6, 4, GREEN); F(d > 0 ? X + 1 : X - 2, y - 22 + u, 2, 4, WHITE); F(d > 0 ? X + 4 : X - 5, y - 21 + u, 1, 1, WHITE); };
  // Bobby's table by the road. left: the part still unsold, 0 to 1. x: its left side, y: the ground
  const BOBBY = { skin: '#b87848', top: '#ffffff', hat: 0, dup: '#0d6a34', shal: '#fffaf0' }, SW = 46;
  function stall(T, x, y, { left, baja, rain }) {
    const { R, g, now, moving, person } = T, F = (a, b, w, h, k) => R(g, x + a, y + b, w, h, k), t = moving ? now : 1; g.save(); g.translate(x + 8, y - 2); g.scale(.86, .86); person(g, 0, 0, BOBBY, { dir: moving && Math.sin(now * .4) < 0 ? -1 : 1, raise: moving && Math.sin(now * 1.7) > .55 }); g.restore();
    F(1, 0, 42, 1, 'rgba(28,18,38,.35)'); F(13, -11, 31, 3, '#a8703c'); F(13, -11, 31, 1, '#d09a5c'); F(13, -8, 31, 5, GREEN); for (let i = 0; i < 10; i++) F(14 + i * 3, -4, 2, 2, i % 2 ? WHITE : LIT); F(14, -3, 2, 3, '#6b4428'); F(41, -3, 2, 3, '#6b4428');
    const n = Math.ceil(left * 5); for (let i = 0; i < n; i++) { F(16 + i * 5, -21, 1, 10, '#8a5232'); flag(g, x + 17 + i * 5, y - 21, 7, 5, t, rain ? .4 : .9, i * 2); } for (let i = 0; i < Math.ceil(left * 9); i++) { F(15 + i * 3, -12, 2, 2, GREEN); F(15 + i * 3, -12, 1, 1, WHITE); } if (baja) for (let i = 0; i < 3; i++) { F(36 + i * 3, -16, 1, 4, ['#ff4f8b', '#ffd21a', '#2f6fc4'][i]); F(35 + i * 3, -13, 3, 2, ['#ff4f8b', '#ffd21a', '#2f6fc4'][i]); }
    if (rain) { F(28, -29, 1, 18, '#5a4e5a'); F(27, -29, 1, 18, '#8a7e8a'); for (const [a, b, w, k] of [[8, -28, 40, '#2456a8'], [9, -30, 38, '#2f6fc4'], [12, -32, 32, '#4a8ae0'], [18, -33, 20, '#6aa3ea']]) F(a, b, w, 2, k); for (let i = 0; i < 5; i++) F(9 + i * 9, -26, 3, 1, '#2456a8'); }
  }
  // on whatever comes down the road
  const ride = (T, x, y, seed) => { T.R(T.g, x, y - 9, 1, 10, '#8a5232'); flag(T.g, x + 1, y - 9, 9, 6, T.now * 1.6, 1, seed); };

  // ---- the picture of the morning. c: a 2d context of PW by PH, o: { up: 0 to 1, now, hold, done: seconds since it reached the top, mini, name, ch }
  const PW = 168, PH = 126;
  function paint(c, o) {
    const F = (x, y, w, h, k) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, n = o.now, SKY = ['#8fc6e6', '#aad6ee', '#c8e6f0', '#e8f0e0']; SKY.forEach((k, i) => F(0, i * 22, PW, 22, k));
    for (const [x, y, w] of [[(n * 2) % 220 - 40, 14, 34], [(n * 1.4 + 120) % 220 - 40, 30, 24], [(n * 1.7 + 60) % 220 - 40, 44, 28]]) { F(x, y, w, 5, '#ffffff'); F(x + 5, y - 3, w - 13, 3, '#ffffff'); F(x + 3, y + 5, w - 8, 1, '#d5e4ea'); }
    for (let i = 0; i < 11; i++) { const h = 12 + i * 7 % 10, x = 40 + i * 13; F(x, 86 - h, 12, h, i % 2 ? '#d9b48c' : '#c98f74'); F(x - 1, 85 - h, 14, 2, '#ecd9bc'); F(x + 3, 90 - h, 3, 4, '#7d5a4a'); if (i % 3 === 0) { F(x + 8, 72 - h, 1, 13, '#8a8494'); flag(c, x + 9, 72 - h, 10, 7, n, .9, i); } } for (let i = 0; i < 6; i++) { F(48 + i * 24, 74 + i % 2 * 3, 8, 8, '#4f8a3a'); F(46 + i * 24, 78 + i % 2 * 3, 12, 6, '#5f9a44'); }
    F(0, 86, PW, 40, '#c99a66'); F(0, 86, PW, 2, '#dcb482'); F(0, 116, PW, 10, '#6a6478'); F(0, 116, PW, 1, '#8c869a'); for (let i = 0; i < 24; i++) F(i * 29 % PW, 92 + i * 13 % 22, 2, 1, i % 2 ? '#b98a58' : '#dcb482'); for (const [x, y, w] of [[60, 108, 15], [120, 98, 20]]) { F(x, y, w, 2, '#a9c8d4'); F(x + 3, y - 1, w - 7, 1, '#cfe6ee'); }
    // your dhaba, still shut, with strings of paper flags
    F(0, 48, 44, 54, '#1f8f94'); for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) if ((i + j) % 2) F(i * 8 - 4, 54 + j * 8, 8, 8, '#2fa8aa'); F(4, 62, 34, 28, '#2a1430'); for (let i = 0; i < 7; i++) F(4, 62 + i * 4, 34, 2, i % 2 ? '#8e9aa3' : '#aeb9c0'); F(0, 90, 44, 12, '#c4142d'); for (let i = 0; i < 6; i++) F(i * 8, 93, 4, 5, i % 2 ? '#ffd21a' : '#fff8ec'); F(0, 41, 49, 7, '#74879a'); for (let i = 0; i < 25; i++) F(i * 2, 41, 1, 7, '#b4c4cc'); F(0, 29, 57, 12, '#5d3318'); F(0, 30, 56, 10, '#c4142d'); F(0, 30, 56, 1, '#ffd21a'); F(0, 39, 56, 1, '#ffd21a'); if (o.mini) { let l = String(o.name || 'CHAI').toUpperCase(); while (o.mini.width(l) > 53) l = l.includes(' ') ? l.slice(0, l.lastIndexOf(' ')) : l.slice(0, -1); o.mini(c, l, 28 - (o.mini.width(l) >> 1), 33, '#fff8ec'); }
    jhandiyan(c, 47, 44, 58, 60, 2, n); jhandiyan(c, 61, 50, PW + 4, 34, 12, n, 1);
    // the pole, the rope and the flag
    const X = 60, top = 8, base = 104, at = 57 - (57 - top - 1) * o.up; F(X - 6, base - 2, 14, 4, '#d8cfc0'); F(X - 4, base - 5, 10, 3, '#efe8da'); F(X, top - 2, 2, base - top, '#dfe6ea'); F(X + 1, top - 2, 1, base - top, '#8e9aa3'); F(X - 1, top - 4, 4, 2, '#ffd21a'); for (let y = top; y < 88; y++) if (y % 2) F(X - 2 - Math.round(Math.sin((y - top) / 80 * Math.PI) * 2), y, 1, 1, '#7a5a3a');
    const blow = Math.max(0, Math.min(1, (o.up - .1) * 1.4 + (o.done || 0))); flag(c, X + 2, Math.round(at), 45, 30, n, blow, 0);
    // you, at the rope
    const pull = o.hold ? Math.round(Math.sin(n * 7) * 2) : 0; F(49, 82, 8, 13, '#fff3df'); F(49, 82, 2, 13, '#d9c8a8'); F(50, 94, 3, 9, '#cfc4b0'); F(54, 94, 3, 9, '#e2d8c4'); F(50, 74, 7, 8, '#c98a5b'); F(49, 72, 8, 4, '#2a1a22'); F(55, 77, 1, 1, '#2a1a22'); F(55, 80, 2, 1, '#2a1a22'); F(56, 78 + pull, 3, 2, '#c98a5b'); F(54, 80 + pull, 3, 3, '#fff3df'); F(56, 86 - pull, 3, 2, '#c98a5b'); F(50, 88, 6, 6, '#c4142d');
    // Master Akram and class five, at attention, and saluting when the flag moves
    const salute = o.up > 0 && !o.done, cheer = o.done > .6; const M = 83; F(M, 80, 9, 15, '#efe9da'); F(M, 82, 9, 11, '#6b5a4a'); F(M + 4, 82, 1, 11, '#efe9da'); F(M + 1, 95, 3, 8, '#e2d8c4'); F(M + 5, 95, 3, 8, '#cfc4b0'); F(M + 1, 71, 7, 9, '#b87848'); F(M + 1, 69, 7, 3, '#d8d8dc'); F(M + 1, 77, 7, 3, '#d8d8dc'); F(M + 1, 74, 3, 2, '#2a1430'); F(M + 5, 74, 2, 2, '#2a1430'); F(salute ? M - 2 : M - 1, salute ? 74 : 83, 2, salute ? 9 : 10, '#6b5a4a');
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const girl = (i + r) % 2, x = 98 + i * 12 + r * 5, hop = cheer && o.hop !== 0 && Math.sin(n * 9 + i * 2 + r) > 0 ? 2 : 0, y = 92 + r * 12 - hop, s = ['#c98a5b', '#b87848', '#d9a070', '#a86c42'][(i * 3 + r) % 4]; F(x - 1, 102 + r * 12, 8, 1, '#a87c4c'); F(x, y - 1, 6, 7, girl ? '#7fa6c9' : '#fffaf0'); F(x, y + 6, 2, 5, girl ? '#fffaf0' : '#6d7880'); F(x + 4, y + 6, 2, 5, girl ? '#fffaf0' : '#5d6870'); F(x, y - 7, 6, 6, s); F(x, y - 8, 6, 2, '#2a1a22'); F(x + 1, y - 5, 1, 1, '#2a1a22'); if (girl) { F(x - 1, y - 7, 1, 5, '#2a1a22'); F(x + 6, y - 7, 1, 5, '#2a1a22'); F(x - 1, y - 2, 1, 1, WHITE); F(x + 6, y - 2, 1, 1, WHITE); F(x + 1, y - 1, 2, 5, WHITE); } if (salute) { F(x - 1, y - 6, 1, 2, s); F(x - 2, y - 5, 2, 5, girl ? '#7fa6c9' : '#fffaf0'); } if (cheer && (i + r) % 3 === 0) { F(x + 5, y - 14, 1, 11, '#8a5232'); F(x + 6, y - 14, 5, 4, GREEN); F(x + 6, y - 14, 1, 4, WHITE); } else if (cheer) F(x + (i % 2 ? 5 : -1), y - 10, 2, 6, s); }
    if (o.done) for (let i = 0; i < 46; i++) { const f = o.done * (16 + i % 5 * 5) - i % 7 * 3; if (f < 0) continue; F((X + 20 + (i * 47 % 120) - 50 + Math.sin(o.done * 2 + i) * 5), 6 + f % 122, 2, 1, ['#ff8fb4', '#ffffff', '#7dd89a', '#ffd21a'][i % 4]); }
  }

  // ---- for the close-up: a small flag on a wooden stand
  const near = { parcham: (F, c, x, y) => { F(3, 21, 10, 3, '#5d3318'); F(3, 21, 10, 1, '#8a5229'); F(7, 1, 1, 20, '#dfe6ea'); F(7, 0, 1, 1, '#ffd21a'); const q = cloth(15, 10); c.drawImage(q, x + 8, y + 1); F(11, 1, 1, 10, 'rgba(255,255,255,.0)'); } };
  function icons(I, { icon, R }) {
    I.azadi = icon(24, 24, c => { R(c, 0, 0, 24, 24, '#1c1226'); R(c, 1, 1, 22, 22, '#aad6ee'); R(c, 1, 19, 22, 4, '#c99a66'); R(c, 4, 3, 1, 19, '#8e9aa3'); R(c, 4, 2, 1, 1, '#ffd21a'); c.drawImage(cloth(17, 12), 5, 4); });
    I.stall = icon(24, 24, c => { R(c, 0, 0, 24, 24, '#1c1226'); R(c, 1, 1, 22, 22, '#e8dcc0'); for (let i = 0; i < 3; i++) { R(c, 4 + i * 6, 5, 1, 10, '#8a5232'); c.drawImage(cloth(7, 5), 5 + i * 6, 5); } R(c, 2, 15, 20, 2, '#a8703c'); R(c, 2, 17, 20, 4, GREEN); for (let i = 0; i < 5; i++) R(c, 3 + i * 4, 19, 2, 2, WHITE); });
  }
  return { name, plan, card, eve, yearly, ASK, askTip, HOLD, DONE, CHEER, SIZES, stallTip, BAJA, SAY, talk, flag, pole, jhandiyan, town, sky, wear, hand, stall, ride, paint, near, icons, PW, PH, SW, GREEN, WHITE };
})();
if (typeof module !== 'undefined') module.exports = Azadi;
