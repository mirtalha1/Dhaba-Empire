// Chai Dhaba: the year in Lalamusa. What each season looks like and what it does, in words. The numbers are in sim.js (YEAR).
const Season = (() => {
  // grass: base, light and dark. trees: the line behind the roofs. dots: what grows on the near side of the road, and how thick (1 in n). sky: a wash over the blue. mud: the ground of the yard, dark and light, and how much of it.
  const LOOK = {
    khizan: { grass: ['#8a8440', '#b8a550', '#6d672e'], trees: ['#a0803a', '#d0a24c'], dots: ['#c97b2c', '#e0a93c', '#a8522c'], n: 7, sky: ['#f5cf96', .22], leaves: ['#d98a2c', '#c4602c', '#e0b03c'] },
    sardi: { grass: ['#5f8a4a', '#8bb068', '#47703a'], trees: ['#5a7a5c', '#86a27a'], dots: ['#e6efe6', '#cfe0d4'], n: 12, sky: ['#d5dde2', .5], mud: ['#a98a68', '#cbb094', .5], fire: 1 },
    basant: { grass: ['#5f9030', '#86b83c', '#48742a'], trees: ['#6f9a3c', '#d8c83c'], dots: ['#ffd21a', '#ffe45c', '#f5bd10'], n: 1.4, sky: ['#bfe4ff', .12], kites: 1 },
    bahar: { grass: ['#c49a38', '#ecc75c', '#9a7628'], trees: ['#4f9a48', '#8ccf62'], dots: ['#f7dc84', '#f7dc84', '#e8453c', '#f7dc84'], n: 2.6, sky: ['#c4ecff', .1], wheat: 1 },
    garmi: { grass: ['#a5954a', '#c8b565', '#80733a'], trees: ['#6f8a48', '#93a65a'], dots: ['#d8c680', '#8a7a40'], n: 9, sky: ['#f8dc98', .42], mud: ['#dba868', '#f4d49a', .55] },
    barsaat: { grass: ['#3a8a3c', '#64bb4c', '#296a32'], trees: ['#2f8a48', '#58bd5c'], dots: ['#ffffff', '#ff9ac0', '#bdf08a'], n: 5, sky: ['#8fb4c8', .4], mud: ['#8a5836', '#a87448', .6], lotus: 1, jugnu: 1 },
  };
  const PLAIN = { grass: ['#4f8a35', '#77b045', '#3c7330'], trees: ['#3f8f4d', '#6db35c'], dots: ['#ffc21a', '#ff8fb4', '#fff8ec'], n: 0, sky: null }, look = id => LOOK[id] || PLAIN;

  // what comes with it. news: the card on its first day. does: a line in the jantri.
  const SAYS = {
    khizan: { news: 'The nights are cooler and the days cannot make up their minds. A bit of every weather comes in Khizan.', does: 'A bit of every weather.' },
    sardi: { news: 'Fog lies on the GT Road on almost every second morning, and people want their chai karak. No heat wave until spring. Milk, aloo and gur are cheaper now, eggs are dearer.', does: 'Fog on almost every second day, and no heat. Milk, gur and aloo are cheaper, eggs dearer.' },
    basant: { news: 'The sarson is in flower and there are kites over every roof. Mild days with some rain. Milk, aloo and gur stay cheap.', does: 'Mild days with some rain. Milk, gur and aloo are cheap.' },
    bahar: { news: 'The wheat along the road turns gold and the new atta is cheap. The fog is over, and the first hot and dusty days come.', does: 'No more fog, and the first hot and dusty days. New atta is cheap.' },
    garmi: { news: 'Every second day is a heat wave now, and dust comes with the wind. Cold drinks carry the dhaba, and it is mango season. The buffaloes give less, so milk costs more, and ice and nimbu do too.', does: 'Heat every second day, and dust. Mangoes are cheap. Milk, ice and nimbu are dearer.' },
    barsaat: { news: 'The first big drops, and everybody runs for a roof. Half of the days bring rain. Mangoes are still cheap, and milk is at its dearest.', does: 'Rain on half of the days, hot in between. Mangoes are cheap, milk is at its dearest.' },
  };
  const says = id => SAYS[id];

  // ---- what is in the air. T: tools and the moment, from art.js
  function air(id, { R, oval, g, W, H, G, now, moving, dark, weather }) {
    const L = look(id), m = moving ? now : 0;
    if (L.leaves && weather !== 'rain') for (let i = 0; i < 12; i++) { const y = (i * 53 + m * (9 + i % 4 * 2)) % (H - G.hz + 30) + G.hz - 30, x = (i * 71 + m * 6 + Math.sin(m * 1.3 + i) * 9 + W * 2) % W, f = Math.floor(m * 3 + i) % 2; R(g, x, y, f ? 3 : 2, f ? 1 : 2, L.leaves[i % 3]); }
    // fireflies over the wet grass
    if (L.jugnu && dark > .25 && weather !== 'rain') for (let i = 0; i < 16; i++) { const k = Math.sin(m * (1.1 + i % 5 * .23) + i * 2.4); if (k < .1) continue; const x = (i * 47 + Math.sin(m * .4 + i) * 12 + W) % W, y = i % 3 ? H - 6 - i * 13 % Math.max(8, H - G.road - 30) : G.yard + 4 + i * 5 % 16; g.fillStyle = `rgba(190,255,110,${k * .3})`; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); g.fillStyle = `rgba(235,255,170,${k})`; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
  }
  // a small fire at the edge of the yard on winter evenings and in the fog
  function fire(id, { R, oval, g, x, y, now, moving, dark, weather, lit }) {
    if (!look(id).fire || dark < .12 && weather !== 'fog' || weather === 'rain') return; const m = moving ? now : 0;
    if (!lit) { R(g, x - 6, y - 1, 13, 2, '#3a2a2a'); R(g, x - 5, y - 2, 11, 1, '#6b4630'); R(g, x - 4, y - 3, 4, 1, '#8a5a3a'); R(g, x + 1, y - 3, 4, 1, '#8a5a3a'); for (let i = -3; i <= 3; i++) { const h = 3 + Math.round((3 - Math.abs(i)) * 1.2 + Math.sin(m * 9 + i * 1.9) * 1.4); R(g, x + i, y - 2 - h, 1, h, i % 2 ? '#ff8a2a' : '#ffb52e'); if (h > 3) R(g, x + i, y - 1 - h + (h >> 1), 1, h >> 1, '#ffe9a0'); } for (let i = 0; i < 4; i++) { const q = (m * .7 + i * .27) % 1; R(g, x + Math.round(Math.sin(m * 3 + i * 2) * 3), y - 8 - q * 14, 1, 1, q < .5 ? '#ffc85a' : '#c86a3a'); } return; }
    for (let i = 5; i; i--) oval(g, x, y - 3, i * 7, Math.round(i * 3.4), `rgba(255,150,50,${dark * .11})`);
  }
  return { look, says, air, fire };
})();
if (typeof module !== 'undefined') module.exports = Season;
