// Chai Dhaba: chai for the shops of the bazaar. Who orders, what they say about it, and the picture of Guddu on his round.
// The rules are in sim.js (SHOPS). Everybody here is invented. Every line is about what really went out on the tray.
const Bazaar = (() => {
  const WHO = {
    darzi: {
      job: 'Two sewing machines and a radio with one station', when: 'late in the morning', look: { skin: '#a96c42', top: '#c9b79a', vest: '#4a3550', mush: true, specs: 1 },
      ask: 'The boy who sews on the buttons brings a message. Could somebody bring chai to the shop every morning? Uncle will pay on Jumerat.',
      best: ['Aisi chai ho to sui khud chalti hai.', 'Is chai pe to sherwani muft si doon.'], good: ['Achi hai. Do kaaj ban gaye ek ghoont mein.', 'Theek hai, ustaad. Kal bhi bhejna.'], off: ['Chai ka naap theek nahi aaya aaj.', 'Yeh to udhar ke dobara seeni paregi.'], dear: ['Itne mein to main shalwar si deta hoon.'], few: ['Shagird muun dekhtay reh gaye. Cup kam thay.'], none: ['Aaj tray khali aayi, ustaad.'],
    },
    hajjam: {
      job: 'Two chairs, one mirror and all the news in town', when: 'after midday', look: { skin: '#c98a5b', top: '#7fc3c0', mush: true, hat: 0 },
      ask: 'Shabbir comes over himself, with foam on one hand. Men wait longer for a shave when there is chai, he says. He would take it every day but Itwaar.',
      best: ['Gahak shave ke baad bhi nahi uthtay!', 'Chai aisi ke ustra ruk gaya.'], good: ['Achi hai. Khabrein bhi garam, chai bhi.', 'Chalay gi, bhai. Bohat achi.'], off: ['Aaj chai ki cutting theek nahi hui.', 'Gahak ne poocha, yeh kya hai?'], dear: ['Bhai, itne mein to main do shave karta hoon.'], few: ['Do gahak ne aik cup baant ke piya.'], none: ['Gahak baithay rahe, chai nahi aayi.'],
    },
    school: {
      job: 'Miss Rubina, eight teachers, one table and a pile of homework', when: 'at the morning break, Peer to Juma', look: { skin: '#c98a5b', top: '#5d7fa8', dup: '#f3ead6', f: true, specs: 1 },
      ask: 'A girl with two plaits puts a folded note on your counter. The staff room would like chai at the break, from Peer to Juma. It is signed, and underlined twice.',
      best: ['Dus mein se dus. Aur main dus nahi deti.', 'Is chai ke baad to class eight bhi seedhi lagti hai.'], good: ['Achi koshish. Isi tarah mehnat karein.', 'Staff room khush hai, shukriya.'], off: ['Chai ko dobara karne ki zaroorat hai.', 'Aaj ki chai fail hai, maazrat.'], dear: ['Teacher ki tankhwah dekhi hai aap ne?'], few: ['Teen teachers bina chai ke class mein gaye.'], none: ['Break khatam ho gayi, chai nahi aayi.'],
    },
    station: {
      job: 'Latif Sahib, who knows when the train will really come', when: 'in the afternoon, before the evening train', look: { skin: '#a96c42', top: '#fffaf0', vest: '#22365a', hat: 3, grey: true, mush: true },
      ask: 'A porter in a red shirt comes in from the junction. The station master has a flask that leaks and a train that is late. Chai every day, he asks, before the evening train.',
      best: ['Aisi chai pe to train bhi ruk jaye.', 'Chai time pe, train late. Yeh Lalamusa hai.'], good: ['Achi hai. Hari jhandi.', 'Theek hai bhai, signal down.'], off: ['Aaj ki chai patri se utar gayi.', 'Laal jhandi, bhai. Laal jhandi.'], dear: ['Itne mein to Gujrat ka ticket aa jata hai.'], few: ['Kuli bechare reh gaye. Cup kam thay.'], none: ['Train aa gayi, chai nahi aayi. Kamaal hai.'],
    },
    adda: {
      job: 'Munshi Akbar, conductors, drivers, and one man shouting Lahore, Lahore, Lahore', when: 'in the evening', look: { skin: '#8d5633', top: '#5d8a62', hat: 1, beard: true, shawl: '#8c2f3a' },
      ask: 'Munshi Akbar runs the bus stand and does not say please. Chai for all his drivers, every evening, whether you are full or not. He pays more than your usual price.',
      best: ['Driver kehte hain, pehlay chai, phir Lahore!', 'Horn se tareef kar rahe hain, sun lo.'], good: ['Theek hai. Gaari time pe niklay gi.', 'Drivers khush. Main bhi.'], off: ['Aik driver ne chai tyre pe daal di.', 'Yeh pi ke to neend aa jaye gi.'], dear: ['Mehngi hai. Diesel hai ya chai?'], few: ['Aadhe drivers reh gaye, bhai!'], none: ['Paanch bussein khari hain. Chai kahan hai?'],
    },
  };
  // What a shop thinks of its last tray, and what was wrong with it if something was. The words come with [how it was, their line].
  const about = (id, k) => { const l = k.last; if (!l) return null; const w = WHO[id], pick = a => a[l.day % a.length]; return l.n === 0 ? ['none', 'No chai came', pick(w.none)] : l.n < l.of ? ['few', `Only ${l.n} of ${l.of} cups came`, pick(w.few)] : l.mood >= .92 ? ['best', 'They loved it', pick(w.best)] : l.mood >= Sim.PLEASED ? ['good', 'They were pleased', pick(w.good)] : l.cup < .8 ? ['off', l.mood < Sim.CROSS ? 'It was not good' : 'It could be better', pick(w.off)] : ['dear', 'Too dear for them', pick(w.dear)]; };

  // The street of the bazaar at the top of the page: shops you serve have their doors open and a glass on the counter, the ones that only asked are open without it.
  const W = 172, H = 74;
  // Guddu's wire carrier: a ring of glasses under a handle
  const carrier = (F, x, y, n = 6) => { F(x + 7, y, 2, 2, '#cfd8de'); F(x + 6, y + 1, 1, 5, '#8e9aa3'); F(x + 9, y + 1, 1, 5, '#cfd8de'); F(x + 4, y + 5, 2, 1, '#8e9aa3'); F(x + 10, y + 5, 2, 1, '#cfd8de'); F(x, y + 6, 16, 1, '#cfd8de'); for (const i of [0, 5, 10, 15]) F(x + i, y + 6, 1, 9, '#8e9aa3'); for (let i = 0; i < 3; i++) { const X = x + 1 + i * 5; F(X, y + 5, 4, 9, '#eefaf8'); if (i * 2 < n) { F(X, y + 7, 4, 7, '#b0693a'); F(X, y + 7, 1, 7, '#dba06a'); } } F(x, y + 14, 16, 1, '#cfd8de'); F(x, y + 15, 16, 1, '#6d7880'); };
  function painter({ R, mix, oval, mini, C, bust, guddu }) {
    const INK = '#2a1430', IDS = ['darzi', 'hajjam', 'school', 'station', 'adda'], SIGN = ['#3c2a6b', '#2456a8', '#2f7f78', '#1f6b45', '#c4142d'], WALL = ['#7fc3c0', '#e6d27a', '#efe0b0', '#d99a6a', '#e9d3c0'];
    return function paint(cv, book, o = {}) {
      if (cv.width !== W) { cv.width = W; cv.height = H; } const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const F = (x, y, w, h, c) => R(g, x, y, w, h, c);
      F(0, 0, W, 16, '#9fd3e6'); F(0, 10, W, 6, '#c9e6e4'); F(0, 60, W, 14, '#c99a66'); F(0, 60, W, 1, '#8a5f3c'); for (let i = 0; i < 30; i++) F(i * 53 % W, 62 + i * 7 % 11, 3, 1, i % 2 ? '#dcb27e' : '#b08350');
      IDS.forEach((id, i) => {
        const x = 60 + i * 23, k = book[id], up = 12 - i % 2 * 5; F(x, up, 22, 48 + 12 - up, WALL[i]); F(x, up, 22, 2, mix(WALL[i], '#ffffff', .45)); F(x + 21, up, 1, 60 - up, mix(WALL[i], '#2a1450', .3)); F(x, 20, 22, 11, SIGN[i]); F(x, 20, 22, 1, mix(SIGN[i], '#ffffff', .35)); F(x, 30, 22, 1, INK);
        // what each of them does, on the sign
        if (id === 'darzi') { F(x + 6, 26, 10, 2, '#ffd9f0'); F(x + 7, 23, 8, 1, '#ffd9f0'); F(x + 7, 23, 2, 4, '#ffd9f0'); F(x + 14, 22, 1, 5, '#ffc21a'); } else if (id === 'hajjam') for (let j = 0; j < 7; j++) F(x + 9, 22 + j, 4, 1, ['#e8453c', '#ffffff', '#8fc0ff'][j % 3]); else if (id === 'school') { F(x + 5, 23, 5, 6, '#fffaf0'); F(x + 11, 23, 5, 6, '#fffaf0'); F(x + 6, 25, 3, 1, '#8a8098'); F(x + 12, 25, 3, 1, '#8a8098'); F(x + 6, 27, 3, 1, '#8a8098'); F(x + 12, 27, 2, 1, '#8a8098'); } else if (id === 'station') { F(x + 6, 22, 10, 6, '#ffc21a'); F(x + 8, 23, 2, 2, '#22365a'); F(x + 12, 23, 2, 2, '#22365a'); F(x + 7, 28, 2, 1, '#fffaf0'); F(x + 13, 28, 2, 1, '#fffaf0'); } else { F(x + 3, 23, 15, 5, '#fffaf0'); for (let j = 0; j < 4; j++) F(x + 4 + j * 3, 24, 2, 2, '#2d4456'); F(x + 5, 28, 2, 1, INK); F(x + 14, 28, 2, 1, INK); }
        F(x + 2, 34, 18, 26, INK); if (!k) { for (let j = 0; j < 25; j += 2) { F(x + 3, 35 + j, 16, 1, '#9aa8b0'); F(x + 3, 36 + j, 16, 1, '#75838c'); } return; }
        F(x + 3, 35, 16, 25, mix(WALL[i], '#3a1c2c', .62)); const w = WHO[id].look; F(x + 7, 41, 7, 7, w.skin); F(x + 6, 39, 9, 3, w.f ? w.dup : w.hat ? w.hat === 3 ? '#fffaf0' : '#c9b79a' : w.grey ? '#dcd6d2' : '#2a1a22'); if (w.f) { F(x + 6, 41, 2, 9, w.dup); F(x + 13, 41, 2, 9, w.dup); } F(x + 9, 43, 1, 1, INK); F(x + 12, 43, 1, 1, INK); if (w.mush) F(x + 9, 46, 4, 1, w.grey ? '#dcd6d2' : '#2a1a22'); if (w.beard) F(x + 8, 46, 5, 3, '#3a2a30'); F(x + 5, 48, 11, 6, w.top); if (w.vest) { F(x + 5, 48, 3, 6, w.vest); F(x + 13, 48, 3, 6, w.vest); }
        F(x + 2, 53, 18, 7, '#9b6a3c'); F(x + 2, 53, 18, 1, '#d6a066'); if (k.on) { F(x + 14, 48, 4, 5, '#eefaf8'); F(x + 14, 49, 4, 3, C.tea); if (o.steam) F(x + 15, 45 + o.steam % 2, 1, 2, '#ffffff'); }
      });
      F(0, 0, 58, H, '#f3d9a8'); F(0, 0, 58, 6, C.red); for (let i = 0; i < 58; i += 6) F(i + 1, 1, 4, 3, i % 12 ? C.gold : C.pink); F(57, 0, 2, H, '#8a5232');
      F(8, H - 2, 43, 2, '#2a143055'); bust(g, 24, H + 1, guddu(), { shut: o.shut }); carrier(F, 41, 40, o.full === false ? 0 : 6);
    };
  }
  return { WHO, about, carrier, painter, W, H };
})();
if (typeof module !== 'undefined') { globalThis.Sim = globalThis.Sim || require('./sim.js'); module.exports = Bazaar; }
