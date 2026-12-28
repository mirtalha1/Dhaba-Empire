// Chai Dhaba: Basant, the kite weekend, in words and pictures, and the pecha: a kite fight with the rivals on the other roofs.
// The numbers of the two days are in sim.js (FEAST.raat, FEAST.basant). Everybody here flies with cotton string: the glass and metal kind has killed people on the road.
const Basant = (() => {
  const name = m => m.n === 1 ? ['Basant raat', 'kites by night'] : ['Basant', 'the day of kites'];
  // one line for the plan
  const plan = (m, c = {}) => (m.n === 1 ? 'A calm start, and a full yard after dark, when white kites go up from every roof.' : 'The busiest Itwaar of the season. Everybody is on a roof, and roofs make people hungry.') + (c.dry ? ' Dry goods are 12% cheaper.' : '');
  const card = m => m.n === 1 ? ['Basant raat', 'Tonight and tomorrow belong to the kites. Lalamusa is up on its roofs in yellow. More people come, they want food with their chai, and they tip a fifth more.'] : ['Basant!', 'Yellow dupattas, dhol, and more kites than birds. The yard is fullest in the afternoon, and goes home early.'];
  const eve = n => n === 1 ? 'Basant begins tomorrow.' : `Basant begins in ${n} days.`;
  const yearly = n => n === 0 ? 'Kites, today and tomorrow' : n === 1 ? 'Kites, from tomorrow' : `Kites, in ${n} days`;
  const ROOF = [['Nobody', 'free'], ['The children', 'free'], ['A Lahore party', 'pays']], ROOFSAY = c => ['It stays quiet up there, and nobody drops a kite into the pateela.', `The children of the mohalla fly from your roof all day. Their parents do not forget it: about ${c.kids.toFixed(2)} stars.`, `They pay when you open. Your crew is on the ladder all day, so you serve about ${c.less}% less.`];

  // w: how wide the good stretch is, v: how fast it moves, you and him: seconds each needs to cut the other's string
  const RIVALS = [
    { id: 'chhotu', name: 'Chhotu', job: 'sweeps up at the hajjam', kite: ['#ff4f8b', '#ffd21a'], w: .46, v: .5, you: 4, him: 9, start: 'Meri guddi ko hath to laga ke dikhao!', won: 'Bo kata! Aur chai bhi mujh se seekh lo.', lost: 'Meri dor geeli thi, warna dekhte!' },
    { id: 'saima', name: 'Saima', job: 'the darzi’s daughter', kite: ['#1f9a8c', '#fff8ec'], w: .41, v: .62, you: 4.5, him: 8.5, start: 'Yeh guddi maine khud banayi hai.', won: 'Bo kata! Abba, dekha aap ne?', lost: 'Acha, ab main bari wali laati hoon.' },
    { id: 'munna', name: 'Munna Bijli', job: 'from the bijli shop', kite: ['#2f6fc4', '#ffd21a'], w: .37, v: .75, you: 5, him: 8, start: 'Mera pecha current ki tarah lagta hai!', won: 'Bo kata! Fuse ur gaya, bhai?', lost: 'Load-shedding ho gayi, aur kya.' },
    { id: 'billu', name: 'Billu Qasai', job: 'the butcher', kite: ['#c4142d', '#fff8ec'], w: .33, v: .9, you: 5.5, him: 7.6, start: 'Meri dor chhuri se bhi tez hai.', won: 'Bo kata! Saaf kaam hai mera.', lost: 'Nagha kabhi mera bhi hota hai.' },
    { id: 'rubina', name: 'Miss Rubina', job: 'teaches class five', kite: ['#8e5bd0', '#ff8fb4'], w: .3, v: 1, you: 6, him: 7.2, start: 'Class shuru. Pehla sabaq: dheel do.', won: 'Bo kata! Sabaq yaad kar ke aana.', lost: 'Shabaash. Das mein se das.' },
    { id: 'khalifa', name: 'Khalifa Sadiq', job: 'an ustaad for forty years', kite: ['#1c1226', '#ffd21a'], w: .27, v: 1.12, you: 6.5, him: 7, start: 'Chalees saal se ura raha hoon, beta.', won: 'Bo kata. Jaldi kis baat ki thi?', lost: 'Aisa haath bohat arsay baad dekha.' },
  ];
  // The fight itself. Holding pulls the string in, letting go gives it line. While the string is in the good stretch it cuts, outside it is cut.
  // ease: how often this rival has won today. Each time the good stretch gets a little wider.
  function duel(k, ease = 0, seed = 0) {
    const r = RIVALS[k], w = Math.min(.62, r.w + ease * .05), d = { k, w, t: .4, v: 0, c: .5, mine: 0, his: 0, age: 0, over: 0, in: true };
    d.step = (dt, hold) => {
      if (d.over) return d; d.age += dt; const a = d.age * r.v; d.c = Math.max(w / 2, Math.min(1 - w / 2, .5 + .3 * Math.sin(a + seed) + .13 * Math.sin(a * 2.3 + seed * 2)));
      d.v = (d.v + (hold ? 1.6 : -1.6) * dt) * Math.exp(-1.7 * dt); d.t += d.v * dt; if (d.t < 0) { d.t = 0; d.v = 0; } if (d.t > 1) { d.t = 1; d.v = 0; }
      d.in = Math.abs(d.t - d.c) < w / 2; if (d.in) d.mine += dt / r.you; else d.his += dt / r.him; d.over = d.mine >= 1 ? 1 : d.his >= 1 ? -1 : 0; return d;
    };
    return d;
  }

  // ---- what people say
  const SAY = {
    raat: ['Aaj raat chhat pe hi guzregi.', 'Safaid guddi raat ko kya lagti hai!', 'Dor le aaya hoon, ab chai chahiye.', 'Kal ke liye pachas guddian bandh li hain.'],
    day: ['Bo kata!', 'Aaj to aasman mein jagah hi nahi.', 'Subah se chhat pe hoon, gardan akar gayi.', 'Haath pe tape lagi hai, cup sambhal ke dena.', 'Ek pecha aur, phir wapas chhat pe.', 'Hamari guddi kat gayi. Gham mein chai pi rahe hain.'],
    yellow: ['Peela jora aaj hi ke din ke liye tha.', 'Peela dupatta, sarson ke khet, aur chai.'],
    food: ['Chhat pe sab bhookay hain. Aur kuch bhi rakho saath.', 'Yeh chhat pe le jaun? Plate wapas aa jaye gi.'],
    kids: ['Aap ki chhat pe bachay hain? Allah khush rakhe.', 'Mera beta aap ki chhat pe hai. Shukriya, ustaad.'],
    party: ['Lahore walay aap ki chhat pe? Wah ustaad!', 'Chhat walon ki awaz station tak ja rahi hai.'],
    safe: ['Sooti dor lena, chemical wali nahi.', 'Motorcycle pe taar lagwa li hai, dor se bachne ke liye.'],
    keeper: ['Basant Mubarak, ustaad! Aap ki chhat pe kaun hai aaj?', 'Aaj dukan se nikal ke sab chhat pe hain.'],
  };
  const talk = (add, m, v, { food, roof, bike, yellow }) => { add('Basant', 2.4, m.n === 1 ? SAY.raat : SAY.day); if (yellow) add('yellow for Basant', 1.3, SAY.yellow); if (food) add('hungry on the roof', 1.5, SAY.food); if (roof === 1) add('children on your roof', 1.5, SAY.kids); if (roof === 2) add('the party on your roof', 1.5, SAY.party); add('safe string', .7, SAY.safe.slice(0, bike ? 2 : 1)); };

  // ---- pictures. T: { R, g, now, moving, mix, mini, person }
  const YELLOW = ['#ffd21a', '#f2b51a', '#ffe06b', '#ffd21a', '#fff3c0', '#ff9a2e', '#8fc84a', '#ff8fb4'];
  function kite(F, x, y, a, b, n = 7) { const h = n >> 1; for (let j = 0; j < n; j++) { const w = j <= h ? j : n - 1 - j; F(x - w, y + j, w + 1, 1, a); F(x + 1, y + j, w, 1, b); } F(x - 1, y + n, 3, 1, a); }
  const COLS = [['#ff4f8b', '#ffd21a'], ['#2f6fc4', '#fff8ec'], ['#c4142d', '#ffd21a'], ['#1f9a4c', '#ffd21a'], ['#8e5bd0', '#ff8fb4'], ['#ff8a1c', '#fff8ec'], ['#1f9a8c', '#ff4f8b'], ['#ffd21a', '#c4142d']];
  // The roofs of the town and the kites over them. roofs: [x, y, w, far] with y the edge that hides people's legs. late: the second pass, over the dark, for white kites and lamps
  function town(T, roofs, { W, hz, dark, late, hide }) {
    const { R, g, now, moving, mix, mini } = T, F = (x, y, w, h, k) => R(g, x, y, w, h, k), n = moving ? now : 3, night = dark > .3;
    roofs.forEach(([x, y, w, far], i) => {
      if (w < 9) return; const many = far ? 1 : w > 30 ? 3 : 2, X0 = x + 3 + i * 5 % 4;
      if (!late) for (let q = 0; q < many; q++) { const X = X0 + q * 8, up = Math.sin(n * (1.6 + q * .4) + i * 2 + q) > .1, k = YELLOW[(i * 3 + q * 5) % 8], h = far ? 4 : 6, b = far ? 2 : 3; if (X > x + w - 4) continue; F(X, y - h + 2, b, h - 2, far ? mix(k, '#b9a5b0', .3) : k); F(X, y - h, b, 2, '#8a5a3a'); F(X, y - h, b, 1, '#2a1a22'); if (up) F(X + b, y - h - 1, 1, 3, '#8a5a3a'); }
      if (late && night && !far) { for (let r = 9; r; r -= 3) { g.fillStyle = `rgba(255,232,160,${dark * .16})`; g.fillRect(X0 + 4 - r * 2, y - 2 - r, r * 4, r + 3); } F(x + w - 4, y - 8, 1, 8, '#4a4560'); F(x + w - 5, y - 9, 3, 2, '#fffbe0'); }
      if (night !== !!late) return;
      // its kite: up for a while, then somebody cuts it, and it sails off over the town
      const P = 24 + i * 7 % 13, q = ((n + i * 9.7) % P) / P, cut = q > .78, u = cut ? (q - .78) / .22 : 0, lift = Math.min(1, q / .12), size = far ? 5 : 7, sx = X0 + 2, top = hz * (.05 + (i * 37 % 50) / 100 * .9);
      const kx = Math.round(Math.max(6, Math.min(W - 6, sx + ((i * 53) % 60 - 30) * lift + Math.sin(n * .6 + i) * 7 * lift + u * 46)) + (cut ? Math.sin(n * 5) * 3 : 0)), ky = Math.round(y - 8 + (top - y + 8) * lift + Math.sin(n * .9 + i * 2) * 3 + u * u * 60), [a, b] = night ? [['#ffffff', '#ffe89a'], ['#fff3c0', '#ffffff']][i % 2] : COLS[i % 8];
      if (ky > y - 6 || hide && hide(kx, ky)) return; if (!cut) { const m = Math.max(6, Math.round((y - ky) / 2.4)), col = night ? 'rgba(255,255,255,.28)' : 'rgba(74,69,96,.42)'; g.fillStyle = col; for (let j = 0; j < m; j++) { const f = j / m; g.fillRect(Math.round(kx + (sx - kx) * f + Math.sin(f * 3.1) * 4), Math.round(ky + size + (y - 6 - ky - size) * f), 1, 1); } }
      if (night) { g.fillStyle = `rgba(255,244,200,${.09 * dark + .02})`; for (const q of [4, 6, 8]) for (let j = -q; j <= q; j++) { const m = Math.round(Math.sqrt(q * q - j * j)); g.fillRect(kx - m, ky + 3 + j, m * 2 + 1, 1); } } kite(F, kx, ky, a, b, size); if (cut && u < .34 && !far) { const wd = mini.width('BO KATA!'), tx = Math.max(2, Math.min(W - wd - 2, sx - 8)); if (!hide || !hide(tx + 14, y - 16)) { F(tx - 2, y - 19, wd + 3, 9, '#2a1430'); mini(g, 'BO KATA!', tx, y - 17, '#ffd21a'); } }
    });
  }
  // On your own roof. who: 1 the children, 2 the party from Lahore. x: left edge, w: how wide, y: where they stand
  const KIDS = [['#ffd21a', 0], ['#ff8fb4', 1], ['#fff8ec', 0], ['#8fc84a', 1]].map(([top, f], i) => ({ skin: ['#c98a5b', '#b87848', '#d9a070', '#a86c42'][i], top, f: !!f, dup: '#ffd21a', hat: 0, shal: '#fffaf0' }));
  const PARTY = [['#ffd21a', 0], ['#ff9a2e', 1], ['#fffaf0', 0], ['#ffe06b', 1]].map(([top, f], i) => ({ skin: ['#d9a070', '#c98a5b', '#b87848', '#d9a070'][i], top, f: !!f, dup: '#1f9a8c', vest: f ? 0 : ['#2a3a6b', '#6b2a4a'][i >> 1], hat: 0, mush: i === 2, shal: '#fffaf0' }));
  function mine(T, who, x, w, y, sky) {
    const { R, g, now, moving, person } = T, F = (a, b, c, d, k) => R(g, a, b, c, d, k), n = moving ? now : 1, L = who === 1 ? KIDS : PARTY, z = who === 1 ? .8 : 1;
    L.forEach((k, i) => { const X = Math.round(x + w * [.08, .32, .56, .78][i]), up = Math.sin(n * (1.3 + i * .3) + i * 2) > 0, Y = y + (who === 1 && moving && Math.sin(n * 5 + i * 2) > .8 ? -1 : 0); g.save(); g.translate(X, Y); g.scale(z, z); person(g, 0, 0, k, { dir: i % 2 ? -1 : 1, raise: up || !(i % 2), flat: 1 }); g.restore();
      if (i % 2) return; const kx = Math.round(X + (i ? 22 : -16) + Math.sin(n * .7 + i) * 6), ky = Math.round(sky + 4 + i * 6 + Math.sin(n + i * 2) * 3), hy = y - 20 * z; g.fillStyle = 'rgba(74,69,96,.45)'; for (let j = 0; j < 26; j++) g.fillRect(Math.round(kx + (X + 5 - kx) * j / 26 + Math.sin(j / 26 * 3.1) * 3), Math.round(ky + 8 + (hy - ky - 8) * j / 26), 1, 1); kite(F, kx, ky, ...COLS[who === 1 ? i : i + 4], 9); });
  }
  // the boys who run after a cut kite with a thorn branch, across the road
  function loot(T, W, y) {
    const { R, g, now, moving, person } = T; if (!moving) return; const L = W + 260, q = now * 30 % (L * 2), back = q > L, X = Math.round(back ? W + 130 - (q - L) : q - 130), d = back ? -1 : 1;
    [0, 1].forEach(i => { const x = X - d * i * 15; g.save(); g.translate(x, y + i); g.scale(.75, .75); person(g, 0, 0, KIDS[i * 2], { dir: d, walk: now * 1.4 + i * .3, raise: true }); g.restore(); if (!i) { for (let j = 0; j < 22; j++) R(g, x + d * (4 + (j >> 2)), y - 13 - j, 1, 1, '#6b4a2c'); for (const [a, b] of [[8, -32], [11, -34], [7, -36], [12, -30], [9, -38]]) R(g, x + d * a, y + b, 2, 1, '#4f6a2c'); } else if (back) kite((a, b, c, e, k) => R(g, a, b, c, e, k), x + d * 6, y - 24, ...COLS[Math.floor(now / 20) % 8], 7); });
  }

  // ---- the picture of the pecha. c: a 2d context of 168 by 126, d: the duel, o: { night, fall: 0 to 1 once it is over, hold }
  const PW = 168, PH = 126;
  function paint(c, d, o) {
    const F = (x, y, w, h, k) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, r = RIVALS[d.k], n = o.now, B = o.night ? ['#10143c', '#1b2358', '#2c3474', '#454a8c'] : ['#5fa8e0', '#7fbdea', '#a5d3f0', '#cfe8f0'];
    B.forEach((k, i) => F(0, i * 26, PW, i === 3 ? 60 : 26, k)); if (o.night) for (let i = 0; i < 30; i++) F(i * 61 % PW, i * 37 % 84, 1, 1, i % 3 ? '#aeb8f2' : '#ffffff'); else { for (const [x, y, w] of [[8 + n * 1.5 % 200 - 20, 20, 26], [96 - n % 160 + 60, 52, 20]]) { F(x, y, w, 4, '#ffffff'); F(x + 4, y - 3, w - 10, 3, '#ffffff'); } }
    // other kites far away, then the roofs
    for (let i = 0; i < 6; i++) kite(F, 14 + i * 25 + Math.sin(n * .5 + i) * 5, 14 + i * 29 % 46 + Math.sin(n * .8 + i * 2) * 3, ...(o.night ? ['#c9cfee', '#e8e4c8'] : COLS[(i + 3) % 8]), 5);
    const W1 = o.night ? '#2a2f62' : '#d9b48c', W2 = o.night ? '#23285a' : '#c98f74', W3 = o.night ? '#1d2150' : '#a8654c'; for (let i = 0; i < 11; i++) { const h = 14 + i * 7 % 11; F(i * 16 - 4, 108 - h, 15, h, i % 2 ? W1 : W2); F(i * 16 - 5, 107 - h, 17, 2, o.night ? '#3a4080' : '#ecd9bc'); if (o.night) F(i * 16 + 2, 113 - h, 3, 4, '#ffd98a'); }
    F(0, 108, PW, 18, W3); F(0, 106, 46, 20, o.night ? '#3a3f7a' : '#f0a6a0'); F(0, 105, 48, 2, o.night ? '#565ca0' : '#fbe3cf'); F(104, 106, 42, 20, o.night ? '#31407a' : '#7fc3c0'); F(102, 105, 44, 2, o.night ? '#565ca0' : '#d8f0ec');
    const guy = (x, top, up, flip) => { const s = flip ? -1 : 1; F(x - 3, 89, 7, 10, top); F(x - 3, 98, 3, 8, '#fffaf0'); F(x + 1, 98, 3, 8, '#e6dccb'); F(x - 2, 83, 5, 6, '#b87848'); F(x - 3, 81, 7, 3, '#2a1a22'); F(x + s * 4 - (flip ? 1 : 0), up ? 84 : 90, 2, up ? 7 : 5, '#b87848'); };
    guy(18, '#ffd21a', o.hold); guy(126, r.kite[0] === '#1c1226' ? '#fffaf0' : r.kite[0], Math.sin(n * 3) > 0, true); if (r.id === 'saima' || r.id === 'rubina') { F(122, 81, 8, 4, '#ffd21a'); F(129, 83, 2, 12, '#ffd21a'); }
    const fall = o.fall || 0, me = d.over < 0 ? fall : 0, he = d.over > 0 ? fall : 0, M = [96 + Math.sin(n * 1.1) * 5 + d.v * 10 + me * 50, 76 - d.t * 50 + me * me * 70], H = [48 + Math.sin(n * .9 + 2) * 7 - he * 44, 34 + Math.sin(n * 1.4) * 6 - (d.c - .5) * 22 + he * he * 80];
    const string = (a, b, k) => { const m = 60; c.fillStyle = k; for (let i = 0; i <= m; i++) { const f = i / m; c.fillRect(Math.round(a[0] + (b[0] - a[0]) * f), Math.round(a[1] + (b[1] - a[1]) * f + Math.sin(f * Math.PI) * 5), 1, 1); } }, A = [23, 86], Z = [121, 86], ink = o.night ? '#dfe4ff' : '#4a4560';
    if (!me) string(A, [M[0], M[1] + 15], ink); if (!he) string(Z, [H[0], H[1] + 15], o.night ? '#ffc6d8' : '#7d2a4a');
    if (!d.over) { let X = 72, Y = 60; for (let i = 0; i < 60; i++) { const f = i / 60, x = A[0] + (M[0] - A[0]) * f, y = A[1] + (M[1] + 15 - A[1]) * f, g = (x - Z[0]) / (H[0] - Z[0]), y2 = Z[1] + (H[1] + 15 - Z[1]) * g; if (y < y2) { X = x; Y = y + Math.sin(f * Math.PI) * 5; break; } } const hot = Math.floor(n * 14) % 3; for (let i = 0; i < 5; i++) { const a = i * 1.26 + hot, l = d.in ? 3 + (hot + i) % 3 : 1 + i % 2; F(X + Math.cos(a) * l, Y + Math.sin(a) * l, 1, 1, d.in ? i % 2 ? '#ffffff' : '#ffd21a' : '#ff4f6a'); } F(X - 1, Y - 1, 2, 2, d.in ? '#fff3b0' : '#ff4f6a'); }
    kite(F, M[0], M[1], '#ffd21a', '#ff8a1c', 15); F(M[0] - 1, M[1] + 5, 3, 3, '#c4142d'); kite(F, H[0], H[1], ...r.kite, 15); F(H[0] - 1, H[1] + 5, 3, 3, '#fff8ec');
    // the pull on your string: keep the gold mark inside the green
    F(150, 6, 14, 114, '#1c1226'); F(152, 8, 10, 110, '#4a3a58'); const y = v => 117 - v * 108; F(152, y(d.c + d.w / 2), 10, d.w * 108, d.in ? '#3fd06e' : '#2f9a50'); F(152, y(d.c + d.w / 2), 10, 1, '#c8ffd8'); F(152, y(d.c - d.w / 2), 10, 1, '#c8ffd8'); F(147, y(d.t) - 2, 20, 5, '#1c1226'); F(148, y(d.t) - 1, 18, 3, '#ffd21a'); F(148, y(d.t) - 1, 18, 1, '#fff3b0');
    // how far each string is cut
    F(6, 4, 64, 7, '#1c1226'); F(7, 5, 62, 5, '#4a3a58'); F(7, 5, 62 * Math.min(1, d.mine), 5, '#ffd21a'); F(76, 4, 64, 7, '#1c1226'); F(77, 5, 62, 5, '#4a3a58'); const q = 62 * Math.min(1, d.his); F(77 + 62 - q, 5, q, 5, r.kite[0] === '#1c1226' ? '#fff8ec' : r.kite[0]);
  }
  // a small picture of somebody's kite, for the row of rivals
  const badge = (c, k, faded) => { c.clearRect(0, 0, 17, 18); c.globalAlpha = faded ? .3 : 1; for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) kite((x, y, w, h) => { c.fillStyle = '#2a1430'; c.fillRect(x + i, y + j, w, h); }, 8, 1, 0, 0, 15); kite((x, y, w, h, q) => { c.fillStyle = q; c.fillRect(x, y, w, h); }, 8, 1, ...RIVALS[k].kite, 15); c.globalAlpha = 1; };

  function icons(I, { icon, R }) {
    I.basant = icon(24, 24, c => { const F = (x, y, w, h, k) => R(c, x, y, w, h, k); F(0, 0, 24, 24, '#1c1226'); F(1, 1, 22, 22, '#7fbdea'); F(1, 17, 22, 6, '#d9b01e'); for (let i = 0; i < 7; i++) F(2 + i * 3, 16 + i % 2, 2, 1, '#ffe06b'); kite(F, 9, 3, '#ff4f8b', '#ffd21a', 11); kite(F, 18, 2, '#1f9a4c', '#fff8ec', 5); for (let j = 0; j < 6; j++) F(9 + (j >> 1), 15 + j, 1, 1, '#4a4560'); });
  }
  return { name, plan, card, eve, yearly, ROOF, ROOFSAY, RIVALS, duel, SAY, talk, YELLOW, town, mine, loot, paint, badge, PW, PH, icons };
})();
if (typeof module !== 'undefined') module.exports = Basant;
