// Chai Dhaba: the gullak, a clay money pot. It starts plain, and a little more of it gets painted as it fills.
const Pot = (() => {
  const CLAY = '#c9683c', LIGHT = '#e8976a', DARK = '#96452a', INK = '#3a1420', GOLD = '#ffc21a', DGOLD = '#d98a0b', RED = '#c4142d', PINK = '#ff5f9e', WHITE = '#fff3df', TEAL = '#0fa39a';
  const R = (c, x, y, w, h, k) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  // the outline of the pot, 40 by 40: how wide it is on each row
  const ROW = Array.from({ length: 40 }, (_, y) => y < 4 ? 3 + (y > 0) : y < 7 ? 5 + (y - 4) : y < 37 ? Math.round(20 * Math.sqrt(Math.max(0, 1 - ((y - 22) / 17.5) ** 2))) : 9);
  const flower = (c, x, y, a, b) => { R(c, x - 1, y - 2, 3, 5, a); R(c, x - 2, y - 1, 5, 3, a); R(c, x, y, 1, 1, b); };
  function painted(c) {
    for (let y = 9; y < 37; y++) { const w = ROW[y]; const k = y < 12 ? RED : y < 13 ? GOLD : y < 20 ? TEAL : y < 21 ? GOLD : y < 28 ? RED : y < 29 ? GOLD : y < 33 ? PINK : RED; R(c, 20 - w, y, w * 2, 1, k); }
    for (let i = -3; i <= 3; i++) flower(c, 20 + i * 6, 16, i % 2 ? WHITE : GOLD, i % 2 ? RED : PINK);
    for (let i = -3; i <= 3; i++) { const x = 20 + i * 6; R(c, x - 1, 22, 3, 5, GOLD); R(c, x - 2, 23, 5, 3, GOLD); R(c, x, 24, 1, 1, RED); } for (let i = -7; i <= 7; i++) R(c, 20 + i * 2.5, 30, 1, 2, i % 2 ? WHITE : GOLD);
    for (let i = -8; i <= 8; i++) R(c, 20 + i * 2, 10, 1, 1, WHITE);
  }
  const sheets = {};
  // the pot as a picture, painted from the bottom up to where the money reaches
  function sprite(fill) {
    const f = Math.round(Math.max(0, Math.min(1, fill)) * 28), key = f + (fill >= 1 ? 'f' : ''); if (sheets[key]) return sheets[key];
    const o = document.createElement('canvas'); o.width = 42; o.height = 42; const c = o.getContext('2d'); c.translate(1, 1);
    for (let y = 0; y < 39; y++) R(c, 19 - ROW[y], y, ROW[y] * 2 + 2, 1, INK); R(c, 20 - ROW[0], -1, ROW[0] * 2, 1, INK); R(c, 11, 39, 18, 1, INK);
    for (let y = 0; y < 38; y++) R(c, 20 - ROW[y], y, ROW[y] * 2, 1, CLAY);
    if (f) { const p = document.createElement('canvas'); p.width = p.height = 40; const q = p.getContext('2d'); painted(q); c.drawImage(p, 0, 37 - f, 40, f, 0, 37 - f, 40, f); for (let y = 9; y < 37; y++) { R(c, 19 - ROW[y], y, 1, 1, INK); R(c, 20 + ROW[y], y, 1, 1, INK); } }
    for (let y = 5; y < 37; y++) { const w = ROW[y]; c.globalAlpha = .28; R(c, 20 - w, y, Math.max(1, w * .22), 1, DARK); R(c, 20 + w * .55, y, w * .28, 1, '#ffffff'); c.globalAlpha = 1; }
    R(c, 14, 6, 12, 3, INK); if (fill >= 1) for (const x of [15, 19, 23]) { R(c, x, 4, 3, 4, DGOLD); R(c, x, 4, 2, 3, GOLD); }
    return sheets[key] = o;
  }
  // small ones for the street (6 by 7) and the close-up (12 by 13)
  function small(c, x, y, fill) { R(c, x + 2, y, 2, 1, DARK); R(c, x + 1, y + 1, 4, 1, CLAY); R(c, x, y + 2, 6, 3, CLAY); R(c, x + 1, y + 5, 4, 1, DARK); R(c, x + 4, y + 2, 1, 2, LIGHT); if (fill > .3) R(c, x + 1, y + 4, 4, 1, RED); if (fill > .65) R(c, x, y + 3, 6, 1, GOLD); if (fill >= 1) R(c, x + 2, y - 1, 2, 1, GOLD); }
  function near(c, x, y, fill) {
    const W = [2, 3, 4, 5, 6, 6, 6, 6, 6, 5, 4, 3]; W.forEach((w, j) => { R(c, x + 5 - w, y + j, w * 2 + 2, 1, INK); }); R(c, x + 3, y + 12, 6, 1, INK); W.forEach((w, j) => { R(c, x + 6 - w, y + j, w * 2, 1, j > 10 ? DARK : CLAY); }); R(c, x + 8, y + 4, 2, 3, LIGHT); R(c, x + 4, y + 2, 4, 1, INK);
    [[.15, 9, RED], [.35, 8, GOLD], [.55, 7, RED], [.7, 6, TEAL], [.85, 5, TEAL]].forEach(([f, j, k]) => { if (fill >= f) { const w = W[j]; R(c, x + 6 - w, y + j, w * 2, 1, k); if (k === TEAL) for (let i = 1; i < w * 2; i += 3) R(c, x + 6 - w + i, y + j, 1, 1, WHITE); } }); if (fill >= 1) { R(c, x + 4, y, 2, 2, GOLD); R(c, x + 7, y - 1, 2, 3, DGOLD); }
  }
  const coin = (c, x, y, a) => { const w = Math.max(1, Math.round(Math.abs(Math.cos(a)) * 3)); R(c, x - w, y - 3, w * 2, 6, DGOLD); R(c, x - w, y - 2, Math.max(1, w * 2 - 1), 4, GOLD); };
  // ---- the pot up close, 150 by 84. drop: seconds since coins were put in. burst: seconds since it was hit.
  const rnd = i => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
  function paint(cv, o) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height, t = o.burst ?? -1, floor = H - 12; c.clearRect(0, 0, W, H);
    for (let y = 0; y < floor; y += 9) for (let x = -(y / 9 % 2) * 9; x < W; x += 18) { R(c, x, y, 17, 8, '#0f8f88'); R(c, x, y, 17, 1, '#2aa9a0'); } for (let y = 8; y < floor; y += 9) R(c, 0, y, W, 1, '#0a6f6b');
    c.fillStyle = 'rgba(255,194,26,.10)'; c.fillRect(38, 0, 74, floor); R(c, 0, floor, W, 12, '#9a5a2c'); R(c, 0, floor, W, 2, '#e0a868'); R(c, 0, H - 2, W, 2, '#5d3318');
    const cx = W >> 1, full = o.fill >= 1, CRACK = .55;
    if (t < CRACK) {
      const d = o.drop ?? 9, hop = d > .34 && d < .6 ? Math.sin((d - .34) / .26 * Math.PI) * 2 : 0, shake = t >= 0 ? Math.round(Math.sin(t * 70) * 2) : full && o.moving && o.now % 2.4 < .3 ? Math.round(Math.sin(o.now * 50)) : 0;
      c.fillStyle = 'rgba(42,20,48,.35)'; c.fillRect(cx - 20, floor + 1, 40, 3); c.drawImage(sprite(o.fill), cx - 21 + shake, floor - 39 - hop);
      if (d < .4) for (let i = 0; i < 3; i++) { const k = Math.max(0, Math.min(1, (d - i * .06) / .3)); if (k > 0 && k < 1) coin(c, cx + (1 - k) * (i - 1) * 9, 4 + k * k * (floor - 38), o.now * 9 + i); }
      if (t > .12) { const n = Math.min(9, (t - .12) / .4 * 10 | 0); let x = cx + 2, y = floor - 30; for (let i = 0; i < n; i++) { R(c, x + shake, y, 2, 3, INK); x += rnd(i) > .45 ? 2 : -2; y += 3; } }
      return;
    }
    // shards and coins fly, and what it was all for rises out of them
    const u = t - CRACK, img = o.img; if (img && img.complete && img.width) { const s = Math.min(1, u * 3), z = 40 * (s < 1 ? s * (1.6 - .6 * s) : 1), w = z * Math.min(1, img.width / img.height), h = z * Math.min(1, img.height / img.width), y = floor - 26 - Math.min(1, u * 2) * 10; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + (o.moving ? o.now * .5 : 0); for (let r = 26; r < 40; r += 3) R(c, cx + Math.cos(a) * r, y + Math.sin(a) * r * .8, 2, 2, i % 2 ? GOLD : '#ffe89a'); } c.imageSmoothingEnabled = false; c.drawImage(img, Math.round(cx - w / 2), Math.round(y - h / 2), Math.round(w), Math.round(h)); }
    for (let i = 0; i < 16; i++) { const vx = (rnd(i) - .5) * 150, vy = -50 - rnd(i + 40) * 70, y0 = floor - 8 - rnd(i + 9) * 26, y = Math.min(floor + 4, y0 + vy * u + 190 * u * u), land = y >= floor + 3, x = cx + (rnd(i + 80) - .5) * 26 + vx * Math.min(u, .85), q = 3 + rnd(i + 20) * 4 | 0; R(c, x, y - 1, q + 1, land ? 3 : q, INK); R(c, x, y - 1, q, land ? 2 : q - 1, [CLAY, RED, TEAL, GOLD][i % 4]); }
    for (let i = 0; i < 34; i++) { const vx = (rnd(i + 200) - .5) * 130, vy = -60 - rnd(i + 140) * 80, y = floor - 14 + vy * u + 200 * u * u, x = cx + vx * u; if (y < floor + 5) coin(c, x, y, o.now * 8 + i); else coin(c, cx + vx * (.35 + rnd(i + 300) * .5), floor + 4 + i % 4, 1.2); }
  }
  return { sprite, small, near, paint, BURST: 1.7 };
})();
