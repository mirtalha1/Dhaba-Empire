// Chai Dhaba: rules and economy. No drawing or page code here, so it also runs in node for balancing.
const Sim = (() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rng = seed => () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const MIN = 60e3, HOUR = 60 * MIN;

  // want = the [milk, patti, sugar] customers like best that day (each 1 to 5)
  const WEATHER = {
    clear: { name: 'Clear', foot: 1, chai: .85, pay: 1, food: .45, want: [3, 3, 3], w: 34, hint: 'An ordinary day. People like a balanced cup.' },
    rain: { name: 'Rain', foot: .78, chai: .98, pay: 1.18, food: .6, want: [4, 3, 4], w: 22, hint: 'Rain means chai. People want it milky and sweet, and pay a bit more.' },
    fog: { name: 'Fog', foot: .92, chai: .98, pay: 1.1, food: .6, want: [3, 5, 3], w: 20, hint: 'Cold hands on the highway. People want it karak, with plenty of patti.' },
    heat: { name: 'Heat wave', foot: .95, chai: .36, pay: .92, food: .25, want: [2, 2, 2], w: 16, hint: 'Few want hot chai, and those who do want it light. Lassi sells well.' },
    dust: { name: 'Dust storm', foot: .55, chai: .8, pay: 1, food: .4, want: [3, 4, 3], w: 8, hint: 'The road empties. Prepare less than usual.' },
  };
  const EVENT = {
    cricket: { name: 'Cricket night', foot: 1.3, pay: 1.05, shift: [0, 0, 1], hint: 'Pakistan is playing this evening. That is when it will be packed, and they like it sweeter.', late: 1 },
    convoy: { name: 'Truck convoy', foot: 1.3, pay: 1.05, shift: [0, 1, 1], hint: 'Truckers are coming through. They like it stronger and sweeter.' },
    shaadi: { name: 'Shaadi next door', foot: 1.2, pay: 1.3, shift: [1, 0, 0], hint: 'Wedding guests pay more and like extra milk.' },
    bijli: { name: 'Load-shedding', foot: 1.08, pay: 1, cap: .75, shift: [0, 0, 0], hint: 'No power for hours, so everything takes longer. You can serve about a quarter fewer people, while a few more stop by to get out of their dark houses.' },
    petrol: { name: 'Petrol price jump', foot: .78, pay: .92, shift: [0, 0, 0], hint: 'Less traffic, and everyone is counting rupees.' },
  };
  // The week in Lalamusa. h: how much busier or quieter than usual each hour is, from opening until late. food: how hungry people are. tips: how open their hand is.
  // nagha: by law no butcher opens, so there is no qeema to buy and a dish with meat is worth more (RARE). bazaar: dry goods are cheaper. fam: families, for each one on another day.
  const WEEK = [
    { id: 'peer', name: 'Peer', en: 'Monday', h: [1.3, 1.25, 1, 1, 1, 1, 1, .95, .95, .95, .95, .95] },
    { id: 'mangal', name: 'Mangal', en: 'Tuesday', h: Array(12).fill(1), nagha: 1, food: 1.12 },
    { id: 'budh', name: 'Budh', en: 'Wednesday', h: Array(12).fill(.93), nagha: 1, food: 1.12 },
    { id: 'jumerat', name: 'Jumerat', en: 'Thursday', h: [.95, .95, .95, .95, .95, .95, 1, 1.1, 1.2, 1.25, 1.25, 1.2], tips: 1.5 },
    { id: 'juma', name: 'Juma', en: 'Friday', h: [1, 1, 1, 1.05, .25, 1.7, 1.2, 1, 1, 1, 1, 1] },
    { id: 'hafta', name: 'Hafta', en: 'Saturday', h: [.95, .95, 1, 1, 1, 1, 1, 1.05, 1.1, 1.2, 1.3, 1.4] },
    { id: 'itwaar', name: 'Itwaar', en: 'Sunday', h: [.6, .75, 1.2, 1.3, 1.3, 1.25, 1.2, 1.05, 1, .95, .9, .85], fam: 1.5, bazaar: 1 },
  ], RARE = 1.12, BAZAAR = .88;
  // The year: six seasons of a week each, two months of the Punjabi calendar in every one, so a year takes 42 days.
  // w: how often each kind of weather comes. buy: what is dearer or cheaper in the market. A season is not better or worse than another for somebody who plans for it.
  const YEAR = [
    { id: 'khizan', name: 'Khizan', en: 'Autumn', months: ['Assu', 'Katak'], w: { clear: 44, rain: 14, fog: 12, heat: 20, dust: 10 }, buy: { aam: 1.3 } },
    { id: 'sardi', name: 'Sardi', en: 'Winter', months: ['Maghar', 'Poh'], w: { clear: 42, rain: 14, fog: 44, heat: 0, dust: 0 }, buy: { milk: .9, gur: .8, aloo: .85, anda: 1.2, barf: .7, aam: 1.4 } },
    { id: 'basant', name: 'Basant', en: 'Late winter', months: ['Maagh', 'Phagan'], w: { clear: 54, rain: 26, fog: 18, heat: 0, dust: 2 }, buy: { milk: .9, gur: .8, aloo: .8, aam: 1.4 } },
    { id: 'bahar', name: 'Bahar', en: 'Spring', months: ['Chet', 'Vaisakh'], w: { clear: 48, rain: 20, fog: 0, heat: 16, dust: 16 }, buy: { atta: .8, aam: 1.2 } },
    { id: 'garmi', name: 'Garmi', en: 'Summer', months: ['Jeth', 'Haar'], w: { clear: 20, rain: 8, fog: 0, heat: 52, dust: 20 }, buy: { milk: 1.1, aam: .7, nimbu: 1.2, barf: 1.5 } },
    { id: 'barsaat', name: 'Barsaat', en: 'The rains', months: ['Sawan', 'Bhadon'], w: { clear: 24, rain: 50, fog: 0, heat: 23, dust: 3 }, buy: { milk: 1.15, aam: .75 } },
  ], SPELL = 7, seasonAt = day => Math.floor((day - 1) / SPELL) % YEAR.length, seasonOf = s => s.plan && s.plan.even ? null : 'seed' in s ? YEAR[s.season] || null : s.run ? seasonOf(s.run.ctx) : YEAR[seasonAt(s.day)];
  // ---- food of the season: a dish for each part of the year, on the menu only while it lasts. The first one comes on day 5, when a new dhaba has found its feet.
  // The stars it earns stay, so people remember it when its season is back.
  const MAUSAM = { khizan: 'kandi', sardi: 'halwa', basant: 'saag', bahar: 'tarbooz', garmi: 'falsa', barsaat: 'bhutta' }, FIRSTDISH = 5, FRESH = { kandi: 'kandi', halwa: 'gajar', saag: 'sarson', tarbooz: 'tarbooz', falsa: 'falsay', bhutta: 'bhutta' };
  const dishAt = day => day < FIRSTDISH ? null : MAUSAM[YEAR[seasonAt(day)].id], dishOf = s => s.plan && s.plan.even ? null : 'seed' in s ? s.dish || null : s.run ? dishOf(s.run.ctx) : hired(s) ? dishAt(s.day) : null;
  // Baba Karam Din cooks it, once he has been welcomed. s.baba: 0 not met, 1 welcomed, 2 told not now, 3 was already cooking before he ever said who he was
  const hired = s => s.baba === 1 || s.baba === 3;
  const hearBaba = (s, yes) => { s.baba = yes ? 1 : 2; if (yes && !s.run) settle(s); };
  const dishDay = day => day < FIRSTDISH ? 0 : (day - 1) % SPELL + 1 - (day <= SPELL ? FIRSTDISH - 1 : 0); // 1 on the first day it is there
  // ---- Ramzan and Eid. The moon's year is shorter than the farmer's, so Ramzan is back every 35 days, a week earlier in the year each time. It takes a week, and its last night is Chand raat.
  // Nobody sells or eats food outside while people fast. So the dhaba opens in the late afternoon and closes when sehri is over. All tables below run by the hour: 0 is asr, 2 is iftar, 4 is tarawih, 10 and 11 are sehri.
  // h: how busy each hour is. iftari: how many of the people in that hour come for a plate of it. food: how hungry they are. able: plates laid out before the azan make iftar quicker. For Eid h is how much busier an ordinary hour is.
  const ROZA = 22, MOON = 35, FEAST = {
    ramzan: { h: [.35, .9, 2, 1.3, .45, 1.1, 1.2, .9, .5, .5, 1.4, 1.5], fasts: 1 },
    chand: { h: [.35, .9, 2, 1.45, 1.7, 1.9, 1.9, 1.6, 1.3, 1, .7, .4], fasts: 1, tips: 1.25, pay: 1.05 },
    eid: { h: [.35, .6, 1.1, 1.3, 1.4, 1.4, 1.35, 1.25, 1.2, 1.15, 1.1, 1.1], tips: 1.5, fam: 2, pay: 1.05 },
    raat: { h: [.8, .85, .9, .95, 1, 1.05, 1.15, 1.35, 1.6, 1.8, 2, 2.1], tips: 1.2, food: 1.15, fam: 1.3 },
    basant: { h: [1.05, 1.15, 1.3, 1.35, 1.4, 1.4, 1.45, 1.45, 1.3, 1.1, .8, .7], tips: 1.2, food: 1.25, fam: 1.5 },
    mandi: { h: [1.1, 1.05, 1, .95, .9, .95, 1, 1.1, 1.25, 1.35, 1.4, 1.4], food: 1.1, fam: 1.3, buy: { dahi: 1.15, nimbu: 1.2, adrak: 1.2 } },
    azadi: { h: [1.15, 1.1, 1, .95, .9, .95, 1.05, 1.2, 1.45, 1.6, 1.7, 1.7], tips: 1.1, food: 1.1, fam: 1.6 },
    azha1: { h: [.12, .15, .25, .45, .7, .9, 1.1, 1.25, 1.35, 1.35, 1.3, 1.2], tips: 1.25, food: .8, fam: 1.6, buy: { dahi: 1.3, nimbu: 1.3, masala: 1.2 } },
    azha: { h: [.4, .65, .95, 1.1, 1.25, 1.3, 1.35, 1.3, 1.25, 1.2, 1.15, 1.15], tips: 1.25, food: .85, fam: 1.8, buy: { dahi: 1.3, nimbu: 1.3, masala: 1.2 } },
  }, IFTARI = [1, 1, .75], LAID = [1, 1, 1.6, 1.1, 1, 1, 1, 1, 1, 1, 1.15, 1.2], FED = [1.2, 1.2, .4, .6, .8, 1, 1, 1, 1, 1.2, 2, 2], NIGHT = 12.1;
  const holyAt = day => { const x = day < ROZA ? 99 : (day - ROZA) % MOON; return x < 7 ? { id: x < 6 ? 'ramzan' : 'chand', n: x + 1 } : x < 10 ? { id: 'eid', n: x - 6 } : null; };
  const holyOf = s => s.plan && s.plan.even ? null : 'seed' in s ? s.holy || null : s.run ? holyOf(s.run.ctx) : holyAt(s.day), feast = s => { const m = holyOf(s) || tyoharOf(s); return m ? FEAST[m.id === 'azha' && m.n === 1 ? 'azha1' : m.id] : null; }, fasts = s => !!(feast(s) || {}).fasts;
  // ---- Basant, the kite weekend: Hafta night and Itwaar at the end of its season. When the moon's year puts a fast or an Eid there, it moves to the nearest weekend that is free.
  const TYEAR = 42, basantIn = y => { for (const q of [0, -7, 7, -14, 14]) { const d = TYEAR * y + 20 + q; if (!holyAt(d) && !holyAt(d + 1) && !bakraAt(d) && !bakraAt(d + 1)) return d; } return 0; };
  const kitesAt = day => { const d = basantIn(Math.floor((day - 1) / TYEAR)); return d && (day === d || day === d + 1) ? { id: day === d ? 'raat' : 'basant', n: day - d + 1 } : null; }, melaAt = day => kitesAt(day) || bakraAt(day);
  // ---- 14 August, in the middle of barsaat, where Sawan turns to Bhadon. In Ramzan and on both Eids the flags are up all the same, but the day belongs to the feast.
  const AUGUST = 39, flagsAt = day => (day - 1) % TYEAR === AUGUST - 1, toAzadi = day => (AUGUST - 1 - (day - 1) % TYEAR + TYEAR) % TYEAR, tyoharAt = day => melaAt(day) || (flagsAt(day) && !holyAt(day) ? { id: 'azadi', n: 1 } : null);
  const tyoharOf = s => s.plan && s.plan.even ? null : 'seed' in s ? s.tyohar || null : s.run ? tyoharOf(s.run.ctx) : tyoharAt(s.day);
  const kitesOf = s => { const m = tyoharOf(s); return m && (m.id === 'raat' || m.id === 'basant') ? m : null; }, mandiOf = s => { const m = tyoharOf(s); return m && m.id === 'mandi' ? m : null; }, azhaOf = s => { const m = tyoharOf(s); return m && m.id === 'azha' ? m : null; }, azadiOf = s => { const m = tyoharOf(s); return m && m.id === 'azadi' ? m : null; };
  const toBasant = day => { const y = Math.floor((day - 1) / TYEAR), d = basantIn(y); return (day <= d ? d : basantIn(y + 1)) - day; };
  // Who gets the roof on those two days: nobody, the children of the mohalla for nothing, or a party from Lahore that pays (RENT, by chapter) and keeps the crew on the ladder.
  const RENT = [0, 1200, 2500, 5000], KIDS = .03, LADDER = .92, roofOf = s => !kitesOf(s) ? 0 : 'seed' in s ? s.roof | 0 : s.plan.roof | 0, rent = s => roofOf(s) === 2 ? RENT[s.ch] || RENT[3] : 0;
  // A rival whose string you cut. PECHA is what it does for the name, the first time in each Basant. The first cut kite and the spool of the sixth are kept.
  const RIVALS = 6, PECHA = .01, GUDDI = 40, pechaNow = s => { const m = kitesOf(s), at = m ? s.day - m.n + 1 : 0; return s.pecha && s.pecha.at === at ? s.pecha : (s.pecha = { at, won: [] }); };
  function cutKite(s, id) { const p = pechaNow(s), got = []; if (p.won.includes(id)) return { rep: 0, got }; const was = s.rep; p.won.push(id); s.cuts[id] = 1; jot(s, 'kite.' + id); s.rep = clamp(s.rep + PECHA, .5, 5); if (!s.deco.own.loot) got.push([DECOR.loot.name, gift(s, 'loot')]); if (Object.keys(s.cuts).length >= RIVALS && !s.deco.own.charkhi) got.push([DECOR.charkhi.name, gift(s, 'charkhi')]); return { rep: s.rep - was, got }; }
  const newKite = s => s.cash >= GUDDI && !!(s.cash -= GUDDI, true);
  // ---- Bari Eid. The moon brings it a week after the first Eid. For three days before it, Juma to Itwaar, the bakra mandi stands on the open ground by the road, and then come its own three days.
  const bakraAt = day => { const x = day < ROZA ? 0 : (day - ROZA) % MOON; return x > 10 && x < 14 ? { id: 'mandi', n: x - 10 } : x > 13 && x < 17 ? { id: 'azha', n: x - 13 } : null; };
  const toBakra = day => { const at = ROZA + 14; return day < at ? at - day : (MOON - (day - at) % MOON) % MOON; }; // days until the first day of Bari Eid
  // Six animals are for sale and three have something wrong that the seller does not say: one too young, one with a thorn in the foot, one filled up with water for the scales. Looking tells.
  // worth: what a sound one goes for on the first day. FALLS: on the last night nobody wants to drive them home again, but the good ones have gone.
  const BAKRE = [{ id: 'teddy', worth: 6500 }, { id: 'beetal', worth: 10500 }, { id: 'kajli', worth: 11500 }, { id: 'nachi', worth: 12500 }, { id: 'makhi', worth: 14000 }, { id: 'panah', worth: 16500 }];
  const HISSA = 2500, FALLS = [1, .92, .78], FLAWS = { teeth: .7, walk: .8, weight: .85 }, LOOKS = ['teeth', 'walk', 'weight'], PATIENCE = 4, DRAWS = 1.05, to50 = x => Math.round(x / 50) * 50;
  const bakraNow = s => { const m = tyoharOf(s); if (!m || m.id !== 'mandi' && m.id !== 'azha') return null; const at = s.day - m.n + (m.id === 'mandi' ? 1 : -2); return s.bakra && s.bakra.at === at ? s.bakra : (s.bakra = { at, day: 0, m: {}, got: null, hissa: 0, owed: 0, cups: 0 }); };
  // who is there and what is wrong with whom, the same for the whole year
  const herd = at => { const R = rng(at * 7919 + 13), ids = BAKRE.map((_, i) => i), mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, o = mix(ids); return BAKRE.map((b, i) => { const p = o.indexOf(i); return { ...b, i, flaw: LOOKS[p] || null, till: p === 3 ? 1 : p === 4 ? 2 : p === 0 ? 2 : 3, ask: 1.45 + .25 * R(), soft: .97 + .06 * R() }; }); };
  // One seller today: what he asks, how much patience he has left, what you have looked at. Everybody starts again in the morning.
  function seller(s, i) { const b = bakraNow(s), m = mandiOf(s), h = herd(b.at)[i]; if (b.day !== s.day) { b.day = s.day; const saw = Object.fromEntries(Object.entries(b.m).map(([k, v]) => [k, v.saw])); b.m = {}; for (const k in saw) if (saw[k].length) b.m[k] = { saw: saw[k] }; }
    const v = b.m[i] = b.m[i] && b.m[i].left !== undefined ? b.m[i] : { saw: [], ask: 0, bid: 0, left: PATIENCE, back: 0, gone: 0, ...b.m[i] }, known = h.flaw && v.saw.includes(h.flaw), sound = h.worth * h.soft * FALLS[m.n - 1], floor = to50(sound * (known ? FLAWS[h.flaw] : 1)); if (!v.ask) v.ask = to50(sound * h.ask * (known ? .85 : 1)); return { v, h, m, floor, here: m.n <= h.till, known }; }
  function look(s, i, what) { const q = seller(s, i); if (!q.here || q.v.saw.includes(what)) return null; q.v.saw.push(what); const bad = q.h.flaw === what; if (bad) q.v.ask = Math.max(seller(s, i).floor, to50(q.v.ask * .85)); return { bad }; }
  // You name a sum. deal: he takes it. near: he comes down to meet you. low: he comes down a little. joke: he does not, and his patience goes twice as fast.
  function bid(s, i, sum) { const q = seller(s, i), { v, floor } = q; if (!q.here || v.gone || bakraNow(s).got || sum > s.cash || sum <= 0) return null; if (sum >= floor || sum >= v.ask) { buyBakra(s, i, sum); return { mood: 'deal' }; }
    const x = sum / floor, mood = x >= .88 ? 'near' : x >= .7 ? 'low' : 'joke'; v.bid = Math.max(v.bid, sum); v.left -= mood === 'joke' ? 2 : 1; if (mood === 'near') v.ask = Math.max(floor, to50((v.ask + sum) / 2)); if (mood === 'low') v.ask = Math.max(floor, to50(v.ask * .93)); if (v.left <= 0) { v.gone = 1; return { mood: 'done' }; } return { mood }; }
  // Walking away works once, and only if what you said was not far off
  function walkOff(s, i) { const { v, floor } = seller(s, i); if (v.gone) return false; if (!v.back && v.bid >= floor * .8) { v.back = 1; v.left = 1; v.ask = Math.max(floor, Math.min(v.ask, to50(Math.max(v.bid * 1.05, floor * 1.02)))); return true; } v.gone = 1; return false; }
  function buyBakra(s, i, sum) { const b = bakraNow(s), h = herd(b.at)[i]; s.cash -= sum; b.got = { k: i, paid: sum, day: s.day, flaw: h.flaw, knew: (b.m[i].saw || []).includes(h.flaw), at: jot(s, 'bakra') | 0, worth: to50(h.worth * FALLS[mandiOf(s).n - 1] * (h.flaw ? FLAWS[h.flaw] : 1)), name: '' }; if (s.run) joinNow(s); }
  // Seven homes, one cow
  function takeHissa(s) { const b = bakraNow(s); if (!b || b.hissa || b.got || s.cash < HISSA || azhaOf(s) && azhaOf(s).n > 1) return false; s.cash -= HISSA; b.hissa = 1; return true; }
  const tied = s => 'seed' in s ? s.goat | 0 : mandiOf(s) && bakraNow(s).got ? 1 : 0;
  // What becomes of him. 0: three equal parts, for the house, the neighbours and those who have none. 1: most of it for those who have none. 2: he stays, and you take a share in a cow in his place. One who is too young can only stay. There are three days for it, nobody decides without you, and when they are over he stays.
  const PARTS = [{ rep: .05, glad: 1 }, { rep: .09 }, { rep: .03 }], HISSAREP = .03, partOf = s => { const b = bakraNow(s); return !b || !b.got || b.got.done ? -1 : b.got.flaw === 'teeth' ? 2 : (s.plan.share | 0) - 1; }, GOSHT = 1.5;
  // The first day of Bari Eid, when it is over. Meat goes round the mohalla whoever you are, and what comes to you is made into qeema if you can keep it.
  function bookAzha(s, m) {
    if (!m || m.id !== 'azha') return null; const b = s.bakra && s.bakra.at === s.day - m.n - 2 ? s.bakra : null, g = b && b.got && !b.got.done ? b.got : null; if (m.n > 1 && !g) return null; const was = s.rep, out = { what: 'none', got: [] }; let up = 0;
    let k = g ? partOf(s) : -1; if (g) { out.name = g.name; out.k = g.k; if (k < 0 && m.n < 3) out.what = 'wait'; else if (k < 0) { k = 2; out.late = 1; } }
    if (g && k >= 0) { g.done = 1; out.what = ['thirds', 'poor', 'keep'][k]; jot(s, 'azha.' + out.what); up = PARTS[k].rep; if (k === 2) { if (g.cow !== undefined) out.cow = g.cow; if (!g.cow) up = 0; if (s.pet) out.far = 1; else s.pet = { k: g.k, name: g.name, day: s.day }; if (!s.deco.own.bakra) out.got.push([DECOR.bakra.name, gift(s, 'bakra')]); } else if (!s.deco.own.haar) out.got.push([DECOR.haar.name, gift(s, 'haar')]); if (PARTS[k].glad) { const n = Math.max(PARTS[k].glad, s.eidi && s.eidi.till > s.day ? s.eidi.n : 0); s.eidi = { n, till: s.day + 1 + GLADFOR, cost: 0 }; } }
    else if (!g && b && b.hissa) { out.what = 'hissa'; up = HISSAREP; }
    s.rep = clamp(s.rep + up, .5, 5); out.rep = s.rep - was; s.plan.share = 0; if (m.n === 1 && s.up.fridge && stocks(s, 'qeema')) { const q = Math.min(GOSHT, Math.max(0, space(s) - chill(s, s.pantry, Infinity).kg)); if (q >= .5) { s.pantry.qeema += q * GOODS.qeema.unit; out.gosht = q; } } return out;
  }
  // 14 August. Master Akram asks to raise the flag at your dhaba: sharbat and laddu for the class, and the families who come along stay for the first two hours.
  const LADDU = [0, 300, 600, 1500], PARCHAM = .04, SUBAH = 1.2, azadiNow = s => { const m = azadiOf(s); if (!m) return null; return s.azadi && s.azadi.at === s.day ? s.azadi : (s.azadi = { at: s.day, yes: 0, up: 0 }); };
  const flagOf = s => !azadiOf(s) ? 0 : 'seed' in s ? s.flag | 0 : s.run ? flagOf(s.run.ctx) : s.azadi && s.azadi.at === s.day && s.azadi.yes > 0 ? 1 : 0, laddu = s => LADDU[s.ch] || LADDU[3];
  function askSchool(s, yes) { const a = azadiNow(s); if (!a || s.run || a.yes) return false; if (yes && s.cash < laddu(s)) return false; if (yes) s.cash -= laddu(s); a.yes = yes ? 1 : -1; return true; }
  function raise(s, by = 'you') { const a = azadiNow(s); if (!a || a.yes < 1 || a.up) return null; a.up = 1; a.by = by; jot(s, 'flag.' + by); const was = s.rep; s.rep = clamp(s.rep + PARCHAM, .5, 5); a.rep = s.rep - was; a.gift = s.deco.own.parcham ? 0 : gift(s, 'parcham') ? 2 : 1; return a; }
  // Bobby's stall: flags and badges with the year on them. What is left at night is worth nothing, because nobody buys last year's badge. bajay are plastic horns, brought by a man who takes back what does not sell.
  // WISH: how many of the people who stop want one. In the rain they keep their hands in their pockets.
  const STALL = [0, [15, 30, 45], [20, 40, 60], [90, 170, 260]], JHANDI = { buy: 25, sell: 60 }, WISH = { clear: .3, heat: .27, fog: .24, dust: .16, rain: .09 }, BAJA = { gives: 40, clear: .18, heat: .16, fog: .14, dust: .1, rain: .07 }, NOISE = .06;
  const stallN = s => azadiOf(s) && !('seed' in s) && s.plan.stall ? (STALL[s.ch] || STALL[3])[s.plan.stall - 1] : 0, stallCost = s => stallN(s) * JHANDI.buy, flagWish = (s, w = s.next.weather, n = 0) => Math.round((n || foresee(s, { ...s.next, weather: w }).n) * WISH[w]);
  function stallDay(c, people) {
    const R = rng(c.seed ^ 1947), t = { n: c.stall.n, sold: 0, asked: 0, baja: 0 }; for (const v of people) { if (R() < WISH[c.sky]) { t.asked++; if (t.sold < t.n) { t.sold++; v.flag = 1; } } if (R() < (c.stall.baja ? BAJA[c.sky] : 0)) { t.baja++; v.baja = 1; } } return t;
  }
  function bookStall(s, res, c) { const t = res.stall; if (!t) return null; const got = t.sold * JHANDI.sell + t.baja * BAJA.gives, out = { ...t, got, cost: t.n * JHANDI.buy, paid: got - t.n * JHANDI.buy, noise: c.stall.baja ? NOISE : 0 }; s.cash += got; s.total += Math.max(0, out.paid); return out; }
  // Chai for the traders' camp: two kettles a day, one before you open and one after the last customer, so they take no place at the stove. 1: paid at once, for less. 2: in the khata until the last night, when most of them have sold.
  const CAMP = [0, 8, 14, 20], CAMPPAY = [0, .8, 1], campOf = s => mandiOf(s) && !('seed' in s) ? s.plan.camp | 0 : 0, PAIDUP = [1, 1, .85, .85, .7];
  const campTrays = (s, L) => { const n = CAMP[s.ch] || CAMP[3], k = campOf(s); return k && !s.plan.even ? [.001, .998].map(t => ({ id: 'camp', n, t, pay: CAMPPAY[k], now: k === 1 ? 1 : 0 })) : []; }, trayPay = r => r.pay || SHOPS[r.id].pay;
  function bookCamp(s, res, m, rate = 0) {
    if (!m || m.id !== 'mandi') return null; const T = (res.trays || []).filter(r => r.id === 'camp'), b = s.bakra && s.bakra.at === s.day - m.n + 1 ? s.bakra : null, out = { cups: 0, of: 0, paid: 0, owed: 0, lost: 0 }; if (!T.length && !(b && b.owed)) return null; const k = b || (s.bakra = { at: s.day - m.n + 1, day: 0, m: {}, got: null, hissa: 0, owed: 0, cups: 0 });
    for (const r of T) { const w = Math.round(r.worth * (rate || 1)); out.cups += r.n; out.of += r.of; k.cups += r.n; if (r.now) out.paid += w; else k.owed += w; }
    if (m.n === 3 && k.owed) { const f = PAIDUP[rng(k.at * 31 + 5)() * PAIDUP.length | 0], p = Math.round(k.owed * f); out.paid += p; out.lost = k.owed - p; out.settled = 1; k.owed = 0; } out.owed = k.owed; s.cash += out.paid; s.total += out.paid; return out;
  }
  // ---- Weddings. Every week or so a family on this road marries a child: mehndi on the first evening, the barat on the next, the walima at noon on the third. The barat is on a Hafta, or on a Budh when a feast is in the way. Nobody marries in the heat.
  // They ask for a deg of chai each day: DEG cups, by chapter. It boils on a wood fire of its own, so it takes no place at the stove, but somebody has to carry it over: Guddu, who is gone for two hours (GONE), or two boys for BOYS.
  // rep: what your price does for the name with this family (what it costs you, your own price, a wedding price). purse: what they can pay without a sigh, next to other people. tip: what they put on top for a good cup. size: how many guests.
  const FAMS = [{ id: 'fitter', purse: 1, rep: [.02, .01, -.02], tip: .1, size: 1 }, { id: 'silai', purse: .85, rep: [.05, .01, -.05], tip: 0, size: .85 }, { id: 'chawal', purse: 1.25, rep: [0, 0, 0], tip: .2, size: 1.3 }, { id: 'munshi', purse: .92, rep: [.01, 0, -.04], tip: .03, size: 1.1 }, { id: 'mistri', purse: .85, rep: [.05, .01, -.05], tip: 0, size: .85 }, { id: 'fauji', purse: 1.08, rep: [.01, .01, 0], tip: .15, size: 1 }];
  const DEG = [0, [10, 18, 14], [14, 26, 20], [36, 70, 50]], DEGT = [.8, .68, .36], ASKING = [.6, 1, 1.25], BOYS = [0, 150, 300, 700], GONE = .75, MORE = 1.25;
  const baratIn = w => { if (w < 1) return 0; for (const d of [7 * w + 6, 7 * w + 3]) if (YEAR[seasonAt(d)].id !== 'garmi' && [d - 1, d, d + 1].every(x => !holyAt(x) && !melaAt(x))) return d; return 0; };
  const shadiAt = day => { const w = Math.floor((day - 1) / 7), at = baratIn(w); if (!at || Math.abs(day - at) > 1) return null; let i = 0; for (let k = 1; k < w; k++) if (baratIn(k)) i++; return { n: day - at + 2, at, k: i % FAMS.length }; };
  const shadiOf = s => s.plan && s.plan.even ? null : 'seed' in s ? s.shadi || null : s.run ? shadiOf(s.run.ctx) : shadiAt(s.day);
  // This wedding so far. mood: how the last deg went down. 1 they want more, -1 they ask somebody else from now on. ok: how many went well enough.
  const shadiNow = s => { const m = shadiOf(s); if (!m) return null; return s.shadi && s.shadi.at === m.at ? s.shadi : (s.shadi = { at: m.at, mood: 0, ok: 0, seen: 0 }); };
  const asked = s => { const m = shadiOf(s), w = shadiNow(s); if (!m || w.mood < 0) return null; const f = FAMS[m.k]; return { ...m, f, cup: m.n === 3 && on('seed' in s ? s : s.run ? live(s) : s, 'pink') ? 'pink' : 'chai', cups: 2 * Math.round((DEG[s.ch] || DEG[3])[m.n - 1] * f.size * (w.mood > 0 ? MORE : 1) * (1 + .1 * Math.min(5, s.weds | 0)) / 2) }; };
  const degTray = (s, go, ask, L) => { const a = asked(s); return { id: 'shadi', n: a.cups, t: (Math.floor(DEGT[a.n - 1] * L) + .4) / L, pay: ASKING[ask], now: 1, fee: go === 2 ? BOYS[s.ch] || BOYS[3] : 0, k: a.cup, go, purse: a.f.purse }; };
  const degTrays = (s, L) => s.plan.deg && !s.plan.even && asked(s) ? [degTray(s, s.plan.deg, s.plan.dega ?? 1, L)] : [];
  const guddu = (s, h, L) => { const r = trays(s).find(r => r.id === 'shadi'); return r && r.go === 1 && (h === Math.floor(r.t * L) || h === Math.floor(r.t * L) + 1) ? GONE : 1; };
  // Yes or no to today's deg, for as long as it has not left. While open it counts from this moment.
  const degLeft = s => { const m = shadiOf(s); if (!m) return false; if (!s.run) return s.phase === 'plan'; const c = s.run.ctx, L = hoursOf(c, c.event).length; return c.r >= 18 && (s.run.p || 0) < Math.floor(DEGT[m.n - 1] * L) / L - .01; };
  function setDeg(s, go, ask) {
    if (!degLeft(s) || !asked(s) || go === 1 && !s.staff.guddu) return false; s.plan.deg = go; s.plan.dega = ask;
    if (s.run) { const c = s.run.ctx, L = hoursOf(c, c.event).length; c.trays = [...(c.trays || []).filter(r => r.id !== 'shadi'), ...(go ? [degTray(s, go, ask, L)] : [])].sort((a, b) => a.t - b.t); } return true;
  }
  function bookShadi(s, res, m) {
    s.plan.deg = 0; if (!m) return null; const w = shadiNow(s), r = (res.trays || []).find(r => r.id === 'shadi'), end = () => { if (m.n === 3 && w.ok === 3) { s.weds = (s.weds | 0) + 1; return s.deco.own.sehra ? [] : [[DECOR.sehra.name, gift(s, 'sehra')]]; } return []; }; if (!r) { w.mood = Math.min(0, w.mood); end(); return null; }
    const f = FAMS[m.k], ask = ASKING.indexOf(r.pay), good = r.n === r.of && r.mood >= PLEASED, bad = r.n < r.of * .6 || r.mood < CROSS, tip = good ? Math.round(r.worth * f.tip) : 0, was = s.rep; w.mood = good ? 1 : bad ? -1 : 0; if (!bad) w.ok++; jot(s, `deg.${m.k}.${m.n}.${w.mood}`);
    s.rep = clamp(s.rep + f.rep[ask] + (good ? .02 : bad ? -.04 : 0), .5, 5); s.cash += r.worth + tip - r.fee; s.total += r.worth + tip - r.fee; return { n: m.n, k: m.k, cups: r.n, of: r.of, cup: r.k, ask, go: r.go, worth: r.worth, tip, fee: r.fee, paid: r.worth + tip - r.fee, good, bad, short: r.n < r.of, rep: s.rep - was, got: end() };
  }
  const toRamzan = day => day < ROZA ? ROZA - day : (MOON - (day - ROZA) % MOON) % MOON; // days until the next one begins
  // A free table at iftar for whoever is on the road: so many plates. GAVE is what a day of it does for the name, and on Eid the people who sat there come back (BARKAT, at 20 plates every day).
  const GIVE = [0, 5, 10, 20], GAVE = n => .04 * Math.sqrt(n / 20), BARKAT = .3, barkat = s => BARKAT * Math.min(1, (s.gave | 0) / 140);
  // Eidi for the crew: a day's or two days' wages. They work with a light heart for the rest of the week.
  const EIDI = [0, 1, 2], GLAD = [1, 1.08, 1.15], GLADFOR = 7, glad = s => 'seed' in s ? GLAD[s.glad | 0] : GLAD[s.eidi && s.day < s.eidi.till ? s.eidi.n : 0];
  // the first half of the week is the first of its two months
  const monthAt = day => YEAR[seasonAt(day)].months[(day - 1) % SPELL < 4 ? 0 : 1];
  // null on a day that opened before there was a week, and where an ordinary day is asked for (plan.even)
  const dayOf = s => (s.day - 1) % 7, weekOf = s => s.plan && s.plan.even ? null : 'seed' in s ? twelve(s) && WEEK[s.dow] || null : s.run ? weekOf(s.run.ctx) : WEEK[dayOf(s)];
  const shut = (s, g) => g === 'qeema' && (!!(weekOf(s) || {}).nagha || !!azhaOf(s)), hungerAt = (s, h) => (azhaOf(s) ? 1 : (weekOf(s) || {}).food || 1) * (fasts(s) ? FED[h] : (feast(s) || {}).food || 1), hunger = s => { const H = fasts(s) && feast(s).h; return hungerAt(s, 5) * (H ? H.reduce((a, v, i) => a + v * FED[i], 0) / total(H) : 1); }, giving = s => ((weekOf(s) || {}).tips || 1) * ((feast(s) || {}).tips || 1) * (1 + (townOf(s) || NONE).tips) * (1 + (kamOf(s) || NONE).tips);
  // Everything a recipe is made of. unit is how many servings' worth one kilo or litre holds, so a recipe level of 3 uses 3 units of milk a cup.
  // sours: half of what is left spoils each night outside a fridge. melts: gone by morning. soft: when it runs out the dish is still served, only without it.
  const GOODS = {
    milk: { name: 'Milk', per: 'L', unit: 50, base: 200, pack: 2, cap: 12, sours: 1, kind: 'cold' },
    dahi: { name: 'Dahi', per: 'kg', unit: 5, base: 225, pack: 1, cap: 8, sours: 1, kind: 'cold' },
    malai: { name: 'Malai', per: 'kg', unit: 150, base: 900, pack: .5, cap: 4, sours: 1, soft: 1, kind: 'cold' },
    qeema: { name: 'Qeema', per: 'kg', unit: 8, base: 1300, pack: 1, cap: 6, sours: 1, kind: 'cold' },
    nimbu: { name: 'Nimbu', per: 'kg', unit: 15, base: 300, pack: 1, cap: 6, sours: 1, kind: 'cold' },
    aam: { name: 'Aam', per: 'kg', unit: 7, base: 240, pack: 2, cap: 12, sours: 1, kind: 'cold' },
    // what the season's dish is made of
    kandi: { name: 'Shakarkandi', per: 'kg', unit: 4, base: 120, pack: 2, cap: 12, sours: 1, kind: 'cold' },
    gajar: { name: 'Gajar', per: 'kg', unit: 6, base: 90, pack: 2, cap: 12, sours: 1, kind: 'cold' },
    sarson: { name: 'Sarson', per: 'kg', unit: 5, base: 110, pack: 2, cap: 8, sours: 1, kind: 'cold' },
    tarbooz: { name: 'Tarbooz', per: 'kg', unit: 2.5, base: 70, pack: 4, cap: 24, sours: 1, kind: 'cold' },
    falsay: { name: 'Falsay', per: 'kg', unit: 8, base: 400, pack: .5, cap: 6, sours: 1, kind: 'cold' },
    bhutta: { name: 'Bhutta', per: 'dozen', unit: 12, base: 420, pack: .5, cap: 5, sours: 1, kind: 'cold' },
    pudina: { name: 'Pudina', per: 'kg', unit: 200, base: 400, pack: .25, cap: 3, sours: 1, soft: 1, kind: 'cold' },
    barf: { name: 'Barf', per: 'kg', unit: 10, base: 20, pack: 5, cap: 40, melts: 1, soft: 1, kind: 'cold' },
    patti: { name: 'Patti', per: 'kg', unit: 1000, base: 2000, pack: .25, cap: 1, kind: 'dry' },
    sabz: { name: 'Sabz patti', per: 'kg', unit: 400, base: 2000, pack: .1, cap: 1, kind: 'dry' },
    sugar: { name: 'Sugar', per: 'kg', unit: 160, base: 160, pack: 1, cap: 6, kind: 'dry' },
    gur: { name: 'Gur', per: 'kg', unit: 160, base: 320, pack: 1, cap: 6, need: 'gur', kind: 'dry' },
    atta: { name: 'Atta', per: 'kg', unit: 10, base: 140, was: 380, pack: 1, cap: 8, kind: 'dry' },
    besan: { name: 'Besan', per: 'kg', unit: 12, base: 192, was: 330, pack: 1, cap: 8, kind: 'dry' },
    ghee: { name: 'Ghee', per: 'kg', unit: 25, base: 600, pack: 1, cap: 6, kind: 'dry' },
    aloo: { name: 'Aloo', per: 'kg', unit: 8, base: 120, pack: 2, cap: 15, kind: 'dry' },
    anda: { name: 'Anday', per: 'dozen', unit: 12, base: 312, pack: 1, cap: 8, kind: 'dry' },
    rusk: { name: 'Cake rusk', per: 'kg', unit: 25, base: 400, pack: .5, cap: 5, kind: 'dry' },
    packet: { name: 'Snack packets', per: 'packet', unit: 1, base: 18, pack: 12, cap: 120, kind: 'dry' },
    badam: { name: 'Badam pista', per: 'kg', unit: 250, base: 3000, pack: .1, cap: 2, soft: 1, kind: 'dry' },
    khajoor: { name: 'Khajoor', per: 'kg', unit: 90, base: 600, pack: .5, cap: 4, kind: 'dry' },
    sharbat: { name: 'Laal sharbat', per: 'bottle', unit: 18, base: 380, pack: 1, cap: 8, kind: 'dry' },
    phal: { name: 'Phal', per: 'kg', unit: 8, base: 180, pack: 1, cap: 8, sours: 1, kind: 'cold' },
    sewai: { name: 'Sewaiyan', per: 'kg', unit: 22, base: 320, pack: .5, cap: 5, kind: 'dry' },
    masala: { name: 'Mirch masala', per: 'kg', unit: 500, base: 900, pack: .25, cap: 2, soft: 1, kind: 'spice' },
    namak: { name: 'Namak', per: 'kg', unit: 300, base: 60, pack: 1, cap: 3, soft: 1, kind: 'spice' },
    til: { name: 'Til', per: 'kg', unit: 200, base: 800, pack: .25, cap: 2, soft: 1, kind: 'spice' },
    elaichi: { name: 'Elaichi', per: 'kg', unit: 4000, base: 8000, pack: .025, cap: .3, soft: 1, kind: 'spice' },
    adrak: { name: 'Adrak', per: 'kg', unit: 300, base: 600, pack: .5, cap: 4, soft: 1, kind: 'spice' },
    dalcheeni: { name: 'Dalcheeni', per: 'kg', unit: 1000, base: 3000, pack: .1, cap: 1, soft: 1, kind: 'spice' },
    zafran: { name: 'Zafran', per: 'g', unit: 50, base: 600, pack: 1, cap: 12, soft: 1, kind: 'spice' },
    // made here, not bought: frozen overnight from what is in the pantry. What is left over stays in the freezer. Its price in the market list is what the last ones cost to make.
    kulfi: { name: 'Kulfi', per: 'stick', unit: 1, base: 58, pack: 10, cap: 60, made: 1, kind: 'made' },
  };
  // gas = gas, cup, plate and salad, paid for each serving sold. needs = what goes in besides the parts of the recipe.
  // extra and uses are how days opened before every ingredient was stocked (plan.lg) paid for them.
  const ITEMS = {
    chai: { name: 'Doodh patti', unit: 'cups', gas: 5, fair: 60, extra: 5, min: 20, max: 250 },
    pink: { name: 'Kashmiri chai', unit: 'cups', gas: 7, needs: { sabz: 1.4 }, fair: 135, extra: 26, uses: { milk: 4, sugar: 2 }, min: 40, max: 400 },
    paratha: { name: 'Paratha', unit: 'plates', gas: 0, needs: { atta: 1 }, extra: 0, uses: { atta: 1 }, min: 30, max: 350 },
    lassi: { name: 'Lassi', unit: 'glasses', gas: 0, extra: 0, uses: { dahi: 1 }, min: 40, max: 400 },
    // Dishes to learn. A side goes with a drink: odds is how likely someone is to want it by weather, plus a bit more for some events.
    rusk: { name: 'Cake rusk', unit: 'plates', gas: 1, fair: 42, extra: 1, uses: { rusk: 1 }, min: 10, max: 150, learn: 700, side: 1, ready: 1, odds: { clear: .22, rain: .24, fog: .32, heat: .08, dust: .2 }, likes: ['fog', 'clear'], does: 'Sweet, crunchy and made for dipping in chai. No cook needed.' },
    nimbu: { name: 'Nimbu pani', unit: 'glasses', gas: 4, fair: 90, extra: 4, uses: { nimbu: 1, sugar: 2 }, min: 20, max: 250, learn: 1200, likes: ['heat', 'dust'], does: 'Cold lemonade for hot days, for people who do not want chai. Lemons go soft if they sit.' },
    qehwa: { name: 'Peshawari qehwa', unit: 'cups', gas: 4, fair: 82, extra: 15, uses: { sugar: 1 }, min: 20, max: 300, learn: 1800, likes: ['fog', 'shaadi'], does: 'Green tea with elaichi. Uses no milk, so it still sells when the milk is finished.' },
    pakora: { name: 'Pakoray', unit: 'plates', gas: 2, needs: { besan: 1, ghee: .48 }, fair: 92, extra: 8, uses: { besan: 1 }, min: 20, max: 300, learn: 2500, side: 1, cook: 1, odds: { clear: .2, rain: .5, fog: .34, heat: .07, dust: .2, cricket: .12 }, likes: ['rain', 'cricket'], does: 'Hot from the karahi. When it rains, everyone wants them.' },
    samosa: { name: 'Samosay', unit: 'plates', gas: 0, needs: { atta: 1, ghee: 1 }, fair: 98, extra: 12, uses: { atta: 1 }, min: 20, max: 300, learn: 4000, side: 1, cook: 1, odds: { clear: .28, rain: .3, fog: .26, heat: .14, dust: .22, cricket: .16, shaadi: .14 }, likes: ['cricket', 'shaadi', 'clear'], does: 'Potato samosay, a favourite at matches and weddings.' },
    kabab: { name: 'Chapli kabab', unit: 'plates', gas: 13, fair: 265, extra: 16, uses: { qeema: 1 }, min: 60, max: 700, learn: 9000, side: 1, cook: 2, odds: { clear: .16, rain: .18, fog: .22, heat: .1, dust: .18, convoy: .2, shaadi: .12 }, likes: ['convoy', 'fog', 'shaadi'], does: 'Peshawar style, big as a plate. The priciest thing on the road, and truckers love it.' },
    // own = baked in the tandoor, which has a fire of its own, so it takes no place on the menu
    naan: { name: 'Naan', unit: 'plates', gas: 4, needs: { atta: 1, milk: .4, ghee: .3 }, fair: 88, extra: 0, uses: { atta: 1 }, min: 20, max: 500, side: 1, cook: 1, own: 1, odds: { clear: .24, rain: .26, fog: .34, heat: .13, dust: .22, convoy: .16, shaadi: .14, cricket: .08 }, likes: ['fog', 'convoy'], does: 'Baked on the wall of the tandoor and brushed with ghee.' },
    // made = frozen the night before, up to FREEZER of them, so it takes no place on the menu and cannot be made while open
    kulfi: { name: 'Kulfi', unit: 'sticks', gas: 2, fair: 125, extra: 0, uses: {}, min: 30, max: 500, side: 1, made: 1, odds: { clear: .17, rain: .05, fog: .03, heat: .42, dust: .2, cricket: .1, shaadi: .14, convoy: .04 }, likes: ['heat', 'dust', 'shaadi'], does: 'Milk cooked down slowly, with pista, frozen on a stick.' },
    // feast = only on those days. Everybody makes it then, so it needs no cook, takes no place on the menu and earns no star.
    iftari: { name: 'Iftari', unit: 'plates', gas: 4, needs: { ghee: .3 }, fair: 150, extra: 0, uses: {}, min: 30, max: 600, feast: 'fasts', does: 'Khajoor, fruit chaat, pakoray and a glass of laal sharbat, to open the fast.' },
    sewaiyan: { name: 'Sewaiyan', unit: 'bowls', gas: 3, fair: 105, extra: 0, uses: {}, min: 20, max: 400, side: 1, feast: 'eid', odds: { clear: .34, rain: .34, fog: .36, heat: .26, dust: .3 }, does: 'Fine noodles cooked in milk and sugar. There is no Eid without them.' },
    tikka: { name: 'Tikka banwai', unit: 'plates', gas: 6, fair: 120, extra: 0, uses: {}, min: 30, max: 500, side: 1, feast: 'azha', odds: { clear: .36, rain: .3, fog: .36, heat: .3, dust: .26, cricket: .1 }, does: 'People bring their own meat from home. You give the dahi, the masala and the koila, and they pay for the work.' },
    // time = only in its season. Baba Karam Din makes it on his thela in your yard, from your goods and to your recipe, and keeps his share of every plate. So it needs no cook and takes no place on the menu. It earns stars like any other dish.
    kandi: { name: 'Shakarkandi', unit: 'plates', gas: 4, share: 30, fair: 95, extra: 0, uses: {}, min: 20, max: 400, side: 1, time: 'khizan', odds: { clear: .2, rain: .22, fog: .32, heat: .08, dust: .16, cricket: .06 }, likes: ['fog', 'rain'], does: 'Sweet potato roasted in hot sand, cut open and served with nimbu and masala.' },
    halwa: { name: 'Gajar ka halwa', unit: 'bowls', gas: 5, share: 50, needs: { gajar: 1, ghee: .4 }, fair: 130, extra: 0, uses: {}, min: 30, max: 600, side: 1, time: 'sardi', odds: { clear: .2, rain: .22, fog: .3, heat: .06, dust: .1, shaadi: .16 }, likes: ['fog', 'shaadi'], does: 'Red winter carrots cooked for hours in milk, sugar and ghee.' },
    saag: { name: 'Sarson ka saag', unit: 'plates', gas: 7, share: 45, needs: { sarson: 1, atta: 1 }, fair: 130, extra: 0, uses: {}, min: 30, max: 600, side: 1, time: 'basant', odds: { clear: .2, rain: .22, fog: .28, heat: .06, dust: .12, convoy: .14, shaadi: .06 }, likes: ['clear', 'fog', 'convoy'], does: 'Mustard greens from the fields next door, cooked slowly, with a hot roti and makhan on top.' },
    tarbooz: { name: 'Tarbooz', unit: 'plates', gas: 1, share: 15, fair: 75, extra: 0, uses: {}, min: 15, max: 300, side: 1, time: 'bahar', odds: { clear: .22, rain: .08, fog: .04, heat: .42, dust: .32, cricket: .08 }, likes: ['heat', 'dust'], does: 'The first watermelons of the year, cut to order and served on ice with kala namak.' },
    falsa: { name: 'Falsay ka sharbat', unit: 'glasses', gas: 4, share: 15, fair: 135, extra: 0, uses: {}, min: 30, max: 500, time: 'garmi', likes: ['heat', 'dust'], does: 'Small sour berries, pressed by hand into a dark pink drink. They are here for a few weeks only, and people who do not want chai ask for it.' },
    bhutta: { name: 'Bhutta', unit: 'bhuttay', gas: 4, share: 30, needs: { bhutta: 1 }, fair: 90, extra: 0, uses: {}, min: 20, max: 400, side: 1, time: 'barsaat', odds: { clear: .2, rain: .38, fog: .24, heat: .14, dust: .16, cricket: .1 }, likes: ['rain', 'cricket'], does: 'Corn on the cob, roasted over coals and rubbed with nimbu and masala. Rain makes everybody want one.' },
  };
  const apart = k => !!(ITEMS[k].ready || ITEMS[k].own || ITEMS[k].made || ITEMS[k].feast || ITEMS[k].time), FREEZER = 60;
  // ready = bought ready made and served with chai. It needs no cook, takes no place in the kitchen and earns no star.
  const MENU = 5, places = s => menu(s).filter(k => !apart(k)).length; // dishes the kitchen can serve in one day, chai included
  const DISHES = Object.keys(ITEMS).filter(k => ITEMS[k].learn), zero = o => Object.fromEntries(Object.keys(o).map(k => [k, 0]));
  // a style that suits the day is worth 12% more to people
  const STYLES = {
    paratha: { sada: { name: 'Sada', fair: 90, extra: 0, likes: ['dust', 'petrol'] }, aloo: { name: 'Aloo', fair: 122, extra: 15, likes: ['rain', 'fog'] }, anda: { name: 'Anda', fair: 138, extra: 26, likes: ['clear', 'convoy'], need: s => (s.staff.nasreen | 0) > 1, how: 'Train Nasreen Apa' } },
    naan: { roghni: { name: 'Roghni', fair: 88, extra: 0, likes: ['clear', 'fog', 'shaadi'] }, qeema: { name: 'Qeema', fair: 205, extra: 75, likes: ['rain', 'convoy', 'cricket'], need: s => (s.staff.nasreen | 0) > 1, how: 'Train Nasreen Apa' } },
    lassi: { meethi: { name: 'Meethi', fair: 110, extra: 0, likes: ['clear', 'cricket'] }, namkeen: { name: 'Namkeen', fair: 106, extra: 0, likes: ['heat', 'dust', 'convoy'] }, aam: { name: 'Aam', fair: 162, extra: 34, likes: ['heat', 'shaadi'], need: s => !!s.up.fridge, how: 'Needs a fridge' } },
  };
  // A recipe for everything besides doodh patti. Each part has five levels, and level 3 throughout is the plain version.
  // A part uses a pantry good (g, with q units at each level) or adds c rupees. want follows the weather, shift adds to it for some events.
  const SWEET = ['Pheeki', 'Little', 'Medium', 'Sweet', 'Very meethi'], HOT = ['Pheeka', 'Mild', 'Medium', 'Teekha', 'Very teekha'];
  const MIX = {
    pink: { tip: 'Cold weather calls for more milk and nuts. Wedding guests like it sweet, with plenty of pista.', want: { clear: [3, 2, 3], rain: [4, 3, 3], fog: [5, 3, 4], heat: [2, 2, 2], dust: [3, 3, 2] }, shift: { shaadi: [0, 1, 1], cricket: [0, 1, 0], convoy: [1, 1, 0] }, parts: [
      { name: 'Milk', icon: 'milk', words: ['Thin', 'Light', 'Medium', 'Rich', 'Creamy'], g: 'milk', q: [2, 3, 4, 5, 6], say: ['Doodh kam hai is mein.', 'Bohat garhi ho gayi!'] },
      { name: 'Sugar', icon: 'sugar', words: SWEET, g: 'sugar', q: [0, 1, 2, 3, 4], say: ['Gulabi hai, meethi nahi!', 'Itni meethi gulabi chai?'] },
      { name: 'Badam pista', icon: 'nuts', words: ['None', 'A pinch', 'Some', 'Plenty', 'Loaded'], c: [-12, -6, 0, 6, 12], b: 'badam', m: [0, .5, 1, 1.5, 2], say: ['Badam pista kahan hain?', 'Chai kam, badam zyada!'] }] },
    paratha: { tip: 'Cold and rain want it rich and crisp. In the heat people want it lighter. Truckers like extra ghee.', want: { clear: [3, 3], rain: [4, 5], fog: [5, 4], heat: [2, 3], dust: [3, 2] }, shift: { convoy: [1, 0], shaadi: [1, 1], cricket: [0, 1] }, parts: [
      { name: 'Ghee', icon: 'ghee', words: ['Dry', 'Light', 'Medium', 'Rich', 'Dripping'], g: 'atta', q: [.75, .875, 1, 1.125, 1.25], b: 'ghee', m: [.6, .8, 1, 1.2, 1.4], say: ['Sookha paratha hai!', 'Itna ghee? Tauba!'] },
      { name: 'Tawa time', icon: 'flame', words: ['Very soft', 'Soft', 'Medium', 'Crisp', 'Extra karara'], say: ['Thora aur seko!', 'Jala diya, ustaad!'] }],
      fill: {
        aloo: { name: 'Aloo filling', icon: 'aloo', words: ['Very little', 'Little', 'Medium', 'Full', 'Bursting'], c: [-6, -3, 0, 4, 8], b: 'aloo', m: [.6, .8, 1, 1.25, 1.5], tip: 'Rain and fog call for plenty of aloo.', want: { clear: 3, rain: 4, fog: 5, heat: 2, dust: 2 }, shift: { convoy: 1, shaadi: 1 }, say: ['Aloo kahan hai, ustaad?', 'Itna aloo? Paratha phat gaya!'] },
        anda: { name: 'Anda', icon: 'anda', words: ['Very little', 'Half an egg', 'One egg', 'One and a half', 'Two eggs'], c: [-14, -7, 0, 12, 24], b: 'anda', m: [.25, .5, 1, 1.5, 2], tip: 'Truckers and cold mornings want more egg.', want: { clear: 3, rain: 3, fog: 4, heat: 2, dust: 3 }, shift: { convoy: 1, cricket: 1 }, say: ['Anda nazar nahi aa raha!', 'Itne anday? Murgi bhi hairan hai!'] },
      } },
    lassi: { tip: 'Hot days call for thin lassi and lots of ice. When it is cold, make it thick and leave the ice out.', want: { clear: [3, 3, 3], rain: [4, 4, 2], fog: [5, 4, 1], heat: [2, 3, 5], dust: [2, 2, 4] }, shift: { cricket: [0, 1, 0], convoy: [1, 1, 0], shaadi: [1, 1, 0] }, parts: [
      { name: 'Dahi', icon: 'dahi', words: ['Very thin', 'Thin', 'Medium', 'Thick', 'Very thick'], g: 'dahi', q: [.5, .75, 1, 1.25, 1.5], say: ['Patli lassi hai!', 'Chamach se khaun kya?'] },
      { name: 'Sugar', icon: 'sugar', words: SWEET, g: 'sugar', q: [0, 1, 2, 3, 4], say: ['Lassi meethi karo thori!', 'Bohat meethi lassi hai!'], alt: { namkeen: { name: 'Namak', icon: 'salt', words: ['None', 'A pinch', 'Medium', 'Salty', 'Very salty'], b: 'namak', m: [0, .5, 1, 1.5, 2], say: ['Namak kam hai!', 'Namak zyada ho gaya!'] } } },
      { name: 'Ice', icon: 'ice', words: ['No ice', 'A little', 'Medium', 'Plenty', 'Ice cold'], c: [0, 1, 2, 3, 4], b: 'barf', m: [0, .5, 1, 1.5, 2], say: ['Barf aur dalo!', 'Itni barf? Daant jam gaye!'] }],
      fill: { aam: { name: 'Aam', icon: 'aam', words: ['A hint', 'A little', 'Medium', 'Plenty', 'Loaded'], c: [-16, -8, 0, 8, 16], b: 'aam', m: [.55, .75, 1, 1.25, 1.5], tip: 'Heat and weddings call for plenty of aam.', want: { clear: 3, rain: 2, fog: 2, heat: 4, dust: 3 }, shift: { shaadi: 1 }, say: ['Aam ka zaiqa kahan hai?', 'Yeh lassi hai ya aam ka ras?'] } } },
    rusk: { tip: 'Fog makes people hungry, so add pieces and toast them well. In the heat, keep it small.', want: { clear: [3, 3], rain: [3, 4], fog: [4, 5], heat: [2, 3], dust: [2, 4] }, shift: { cricket: [1, 0], convoy: [1, 0], shaadi: [0, 1] }, parts: [
      { name: 'Pieces', icon: 'rusk', words: ['Very few', 'Few', 'Medium', 'Many', 'Full plate'], g: 'rusk', q: [.5, .75, 1, 1.25, 1.5], say: ['Bas itne se rusk?', 'Itne rusk kaun khayega?'] },
      { name: 'Toasting', icon: 'flame', words: ['Very soft', 'Soft', 'Medium', 'Crunchy', 'Extra karara'], say: ['Rusk naram hai yaar.', 'Rusk hai ya pathar?'] }] },
    nimbu: { tip: 'Heat and dust call for more nimbu, kala namak and plenty of ice. In cool weather, make it mild and sweet with little ice.', want: { clear: [3, 3, 3, 3], rain: [2, 4, 2, 2], fog: [2, 4, 1, 1], heat: [4, 3, 5, 5], dust: [5, 2, 4, 4] }, shift: { cricket: [0, 1, 0, 0], convoy: [1, 0, 0, 0], shaadi: [0, 1, -1, 0] }, parts: [
      { name: 'Nimbu', icon: 'lemon', words: ['Very mild', 'Mild', 'Medium', 'Khatta', 'Very khatta'], g: 'nimbu', q: [.5, .75, 1, 1.25, 1.5], say: ['Nimbu to nichoro!', 'Uff, kitna khatta!'] },
      { name: 'Sugar', icon: 'sugar', words: SWEET, g: 'sugar', q: [0, 1, 2, 3, 4], say: ['Cheeni kam hai is mein.', 'Yeh sharbat hai kya?'] },
      { name: 'Kala namak', icon: 'salt', words: ['None', 'A pinch', 'Medium', 'Plenty', 'Extra'], b: 'namak', m: [0, .5, 1, 1.5, 2], say: ['Kala namak dalo!', 'Namak zyada hai, bhai!'] },
      { name: 'Ice', icon: 'ice', words: ['No ice', 'A little', 'Medium', 'Plenty', 'Ice cold'], c: [0, 1, 2, 3, 4], b: 'barf', m: [0, .5, 1, 1.5, 2], say: ['Barf daalo, garmi hai!', 'Barf hi barf hai is mein!'] }] },
    qehwa: { tip: 'Cold weather wants it strong with elaichi. In the heat, keep it light. Weddings like it sweeter.', want: { clear: [3, 3, 2], rain: [3, 4, 3], fog: [4, 5, 3], heat: [2, 2, 1], dust: [4, 3, 2] }, shift: { shaadi: [0, 1, 1], convoy: [1, 0, 1], cricket: [0, 0, 1] }, parts: [
      { name: 'Sabz patti', icon: 'green', words: ['Very light', 'Light', 'Medium', 'Strong', 'Very strong'], c: [-4, -2, 0, 2, 4], b: 'sabz', m: [.2, .6, 1, 1.4, 1.8], say: ['Qehwa halka hai.', 'Qehwa karva ho gaya!'] },
      { name: 'Elaichi', icon: 'elaichi', words: ['None', 'A pinch', 'Medium', 'Plenty', 'Extra'], c: [-6, -3, 0, 3, 6], b: 'elaichi', m: [0, 1.5, 3, 4.5, 6], say: ['Elaichi kahan hai?', 'Bas elaichi hi elaichi!'] },
      { name: 'Sugar', icon: 'sugar', words: SWEET, g: 'sugar', q: [0, .5, 1, 1.5, 2], say: ['Qehwa pheeka hai.', 'Qehwa itna meetha?'] }] },
    pakora: { tip: 'Rain wants them teekha. On hot days people go mild with plenty of cool chutney.', want: { clear: [3, 3], rain: [5, 4], fog: [4, 3], heat: [2, 5], dust: [3, 4] }, shift: { cricket: [1, 0], convoy: [1, 0], shaadi: [-1, 1] }, parts: [
      { name: 'Mirch', icon: 'mirch', words: HOT, b: 'masala', m: [0, .5, 1, 1.5, 2], say: ['Mirch kam hai!', 'Pani! Bohat mirch hai!'] },
      { name: 'Chutney', icon: 'chutney', words: ['None', 'A little', 'Medium', 'Plenty', 'Extra'], c: [-4, -2, 0, 3, 6], b: 'pudina', m: [0, 1, 2, 3.5, 5], say: ['Chutney aur do!', 'Pakoray chutney mein doob gaye!'] }] },
    samosa: { tip: 'Cold and rain want them full and teekha. Weddings like them full but mild.', want: { clear: [3, 3], rain: [4, 4], fog: [4, 5], heat: [2, 2], dust: [3, 2] }, shift: { cricket: [0, 1], convoy: [1, 0], shaadi: [1, -1] }, parts: [
      { name: 'Aloo filling', icon: 'aloo', words: ['Very little', 'Little', 'Medium', 'Full', 'Bursting'], c: [-6, -3, 0, 3, 6], b: 'aloo', m: [.3, .5, .7, .9, 1.1], say: ['Andar to khali hai!', 'Samosa phat gaya!'] },
      { name: 'Mirch', icon: 'mirch', words: HOT, b: 'masala', m: [0, .5, 1, 1.5, 2], say: ['Thori mirch dalo!', 'Uff, mirchi lag gayi!'] }] },
    kabab: { tip: 'Truckers want it big. Cold weather wants more masala, and weddings want it milder.', want: { clear: [3, 3], rain: [3, 4], fog: [4, 5], heat: [2, 3], dust: [2, 4] }, shift: { convoy: [1, 0], shaadi: [0, -1], cricket: [0, 1] }, parts: [
      { name: 'Size', icon: 'qeema', words: ['Very small', 'Small', 'Medium', 'Large', 'Big as a plate'], g: 'qeema', q: [.5, .75, 1, 1.25, 1.5], say: ['Itna chota kabab?', 'Yeh to poori plate hai!'] },
      { name: 'Masala', icon: 'mirch', words: HOT, b: 'masala', m: [0, .8, 1.6, 2.4, 3.2], say: ['Masala kam hai.', 'Masala tez hai, bhai!'] }] },
    naan: { tip: 'Fog and rain want it crisp, with more til. In the heat people want it soft and plain. Weddings like plenty of til.', want: { clear: [3, 3], rain: [3, 4], fog: [4, 5], heat: [2, 2], dust: [2, 4] }, shift: { convoy: [0, 1], shaadi: [1, 0], cricket: [0, 1] }, parts: [
      { name: 'Til', icon: 'til', words: ['None', 'A pinch', 'Medium', 'Plenty', 'Covered'], b: 'til', m: [0, .5, 1, 1.5, 2], say: ['Til kahan hain is pe?', 'Naan kam, til zyada!'] },
      { name: 'Tandoor time', icon: 'flame', words: ['Very soft', 'Soft', 'Medium', 'Crisp', 'Extra karara'], say: ['Naan kacha hai, thora aur lagao!', 'Naan jal gaya, ustaad!'] }],
      fill: { qeema: { name: 'Qeema filling', icon: 'qeema', words: ['Very little', 'Little', 'Medium', 'Full', 'Bursting'], b: 'qeema', m: [.3, .45, .6, .75, .9], tip: 'Truckers and rainy days call for plenty of qeema.', want: { clear: 3, rain: 4, fog: 4, heat: 2, dust: 3 }, shift: { convoy: 1, cricket: 1 }, say: ['Qeema dhoondna par raha hai!', 'Itna qeema? Naan phat gaya!'] } } },
    kulfi: { tip: 'Hot days want it light and not too sweet. Cold days and weddings want it rich, with plenty of pista.', want: { clear: [3, 3, 3], rain: [4, 4, 3], fog: [5, 4, 4], heat: [2, 2, 3], dust: [2, 3, 2] }, shift: { shaadi: [1, 0, 1], cricket: [0, 1, 0], convoy: [1, 1, 0] }, parts: [
      { name: 'Milk', icon: 'milk', words: ['Icy', 'Light', 'Medium', 'Rich', 'Like rabri'], b: 'milk', m: [6, 8, 10, 12, 14], say: ['Yeh to baraf hai, kulfi kahan hai?', 'Itni garhi? Chammach do!'] },
      { name: 'Sugar', icon: 'sugar', words: SWEET, b: 'sugar', m: [1, 2, 3, 4, 5], say: ['Kulfi pheeki hai, ustaad.', 'Itni meethi? Daant dukh gaye!'] },
      { name: 'Badam pista', icon: 'nuts', words: ['None', 'A pinch', 'Some', 'Plenty', 'Loaded'], b: 'badam', m: [0, .5, 1, 1.5, 2], say: ['Pista kahan hai is mein?', 'Kulfi kam, pista zyada!'] }] },
    iftari: { tip: 'After a hot day people want fruit and plenty of sharbat. Rain and cold call for more pakoray. Three dates is the custom.', want: { clear: [3, 3, 3, 3], rain: [3, 2, 5, 2], fog: [3, 2, 4, 2], heat: [3, 5, 2, 5], dust: [3, 3, 2, 5] }, shift: { convoy: [0, 0, 1, 0], cricket: [0, 0, 1, 0] }, parts: [
      { name: 'Khajoor', icon: 'khajoor', words: ['One', 'Two', 'Three', 'Five', 'Seven'], b: 'khajoor', m: [1, 2, 3, 5, 7], say: ['Bas ek khajoor?', 'Itni khajoorein kaun khayega?'] },
      { name: 'Fruit chaat', icon: 'phal', words: ['A spoon', 'A little', 'Medium', 'Plenty', 'A big bowl'], b: 'phal', m: [.4, .7, 1, 1.4, 1.8], say: ['Fruit chaat thori aur do!', 'Phal hi phal hain plate mein.'] },
      { name: 'Pakoray', icon: 'pakora', words: ['One', 'A few', 'Some', 'Plenty', 'Loaded'], b: 'besan', m: [.3, .5, .8, 1.1, 1.4], say: ['Pakoray kam hain, ustaad.', 'Itne pakoray? Tarawih kaise parhun ga?'] },
      { name: 'Laal sharbat', icon: 'sharbat', words: ['A sip', 'Half a glass', 'A glass', 'A big glass', 'Two glasses'], b: 'sharbat', m: [.3, .6, 1, 1.4, 2], say: ['Sharbat aur do, pyaas lagi hai!', 'Sharbat se hi pait bhar gaya!'] }] },
    sewaiyan: { tip: 'Eid is a sweet day. Cold weather wants them milky, and in the heat people take a lighter bowl.', want: { clear: [3, 4, 4], rain: [4, 4, 4], fog: [5, 4, 4], heat: [2, 3, 3], dust: [3, 3, 3] }, shift: { cricket: [0, 0, 0], shaadi: [0, 0, 1], convoy: [0, 0, 0] }, parts: [
      { name: 'Milk', icon: 'milk', words: ['Dry', 'Light', 'Medium', 'Milky', 'Like kheer'], b: 'milk', m: [2, 3, 4, 5, 6], say: ['Sookhi sewaiyan hain!', 'Yeh to doodh hai, sewaiyan kahan hain?'] },
      { name: 'Sugar', icon: 'sugar', words: SWEET, b: 'sugar', m: [1, 2, 3, 4, 5], say: ['Eid hai, meetha to dalo!', 'Bohat meethi sewaiyan!'] },
      { name: 'Badam pista', icon: 'nuts', words: ['None', 'A pinch', 'Some', 'Plenty', 'Loaded'], b: 'badam', m: [0, .5, 1, 1.5, 2], say: ['Badam pista kahan hai?', 'Sewaiyan kam, badam zyada!'] }] },
    tikka: { tip: 'Dahi keeps it soft and nimbu makes it bright. In the heat people want less masala. Cold and rain want it well done on the koila.', want: { clear: [3, 4, 3, 3], rain: [3, 4, 2, 4], fog: [4, 4, 2, 5], heat: [4, 2, 4, 2], dust: [4, 3, 4, 3] }, shift: { cricket: [0, 1, 0, 0], shaadi: [0, 0, 0, 0], convoy: [0, 0, 0, 0] }, parts: [
      { name: 'Dahi', icon: 'dahi', words: ['None', 'A spoon', 'Medium', 'Plenty', 'Soaked'], b: 'dahi', m: [0, .15, .3, .45, .6], say: ['Tikka sakht reh gaya, dahi lagana tha.', 'Yeh tikka hai ya raita?'] },
      { name: 'Masala', icon: 'mirch', words: HOT, b: 'masala', m: [0, .75, 1.5, 2.25, 3], say: ['Masala to lagao ustaad, Eid hai!', 'Zuban jal gayi, pani do!'] },
      { name: 'Nimbu', icon: 'lemon', words: ['None', 'A few drops', 'Medium', 'Plenty', 'Soaked'], b: 'nimbu', m: [0, .2, .4, .6, .8], say: ['Upar se nimbu to nichoro!', 'Itna nimbu? Gosht ka maza hi gaya.'] },
      { name: 'Koila', icon: 'flame', words: ['Barely', 'Light', 'Medium', 'Well done', 'Almost burnt'], c: [-4, -2, 0, 3, 6], say: ['Andar se kacha hai, wapas rakho.', 'Bilkul koila kar diya tikke ko!'] }] },
    kandi: { tip: 'Fog and cold want a big plate, hot with masala. On warm days people like it small, with more nimbu.', want: { clear: [3, 3, 3], rain: [3, 3, 4], fog: [5, 3, 4], heat: [2, 4, 2], dust: [3, 4, 3] }, shift: { convoy: [1, 0, 0], cricket: [0, 0, 1], shaadi: [0, 0, 0] }, parts: [
      { name: 'Shakarkandi', icon: 'kandi', words: ['Half a one', 'Small', 'Medium', 'Large', 'A heap'], b: 'kandi', m: [.5, .75, 1, 1.25, 1.5], say: ['Itni si shakarkandi?', 'Itni shakarkandi kaun khaye ga?'] },
      { name: 'Nimbu', icon: 'lemon', words: ['None', 'A few drops', 'Medium', 'Plenty', 'Soaked'], b: 'nimbu', m: [0, .15, .3, .45, .6], say: ['Nimbu to nichoro is pe!', 'Itna nimbu? Daant khattay ho gaye.'] },
      { name: 'Masala', icon: 'mirch', words: HOT, b: 'masala', m: [0, .5, 1, 1.5, 2], say: ['Masala kahan hai is pe?', 'Itni mirch? Shakarkandi to meethi hoti hai!'] }] },
    halwa: { tip: 'The colder it is, the more milk and badam people want. Weddings like it sweet and loaded.', want: { clear: [3, 3, 3], rain: [4, 3, 3], fog: [5, 3, 4], heat: [2, 2, 2], dust: [3, 3, 2] }, shift: { shaadi: [0, 1, 1], convoy: [0, 1, 0], cricket: [0, 0, 0] }, parts: [
      { name: 'Milk', icon: 'milk', words: ['Dry', 'Light', 'Medium', 'Rich', 'Like khoya'], b: 'milk', m: [2, 3, 4, 5, 6], say: ['Halwa sookha hai, ustaad.', 'Gajar kahan hai? Doodh hi doodh hai.'] },
      { name: 'Sugar', icon: 'sugar', words: SWEET, b: 'sugar', m: [1, 2, 3, 4, 5], say: ['Halwa pheeka hai yaar.', 'Bohat meetha halwa hai!'] },
      { name: 'Badam pista', icon: 'nuts', words: ['None', 'A pinch', 'Some', 'Plenty', 'Loaded'], b: 'badam', m: [0, .5, 1, 1.5, 2], say: ['Badam nazar nahi aa raha!', 'Halwa kam, badam zyada!'] }] },
    saag: { tip: 'Truckers and cold days call for plenty of makhan. When it is damp, people want it teekha and cooked for longer.', want: { clear: [3, 3, 3], rain: [3, 4, 4], fog: [5, 3, 4], heat: [2, 2, 3], dust: [2, 3, 3] }, shift: { convoy: [1, 1, 0], shaadi: [1, 0, 0], cricket: [0, 1, 0] }, parts: [
      { name: 'Makhan', icon: 'ghee', words: ['None', 'A little', 'A spoon', 'A big spoon', 'A whole pera'], b: 'ghee', m: [0, .25, .5, .8, 1.1], say: ['Makhan to rakho is pe!', 'Itna makhan? Doctor maare ga.'] },
      { name: 'Mirch', icon: 'mirch', words: HOT, b: 'masala', m: [0, .5, 1, 1.5, 2], say: ['Saag pheeka hai, hari mirch dalo.', 'Uff, saag mein itni mirch!'] },
      { name: 'Cooking', icon: 'flame', words: ['Quick', 'Short', 'Medium', 'Long', 'All night'], say: ['Saag kacha hai, aur pakao.', 'Saag bilkul ghul gaya, ustaad.'] }] },
    tarbooz: { tip: 'Heat and dust call for a big plate with plenty of ice. When it is cool, keep it small with no ice.', want: { clear: [3, 3, 3], rain: [2, 3, 1], fog: [2, 3, 1], heat: [5, 3, 5], dust: [4, 4, 4] }, shift: { cricket: [0, 1, 0], convoy: [1, 0, 0], shaadi: [0, 0, 0] }, parts: [
      { name: 'Slices', icon: 'tarbooz', words: ['One', 'Two', 'Three', 'Four', 'A full thaal'], b: 'tarbooz', m: [.5, .75, 1, 1.25, 1.5], say: ['Bas ek phaank?', 'Itna tarbooz? Pait mein jagah nahi.'] },
      { name: 'Kala namak', icon: 'salt', words: ['None', 'A pinch', 'Medium', 'Plenty', 'Extra'], b: 'namak', m: [0, .5, 1, 1.5, 2], say: ['Kala namak chhirko thora!', 'Tarbooz hai ya namak?'] },
      { name: 'Ice', icon: 'ice', words: ['No ice', 'A little', 'Medium', 'Plenty', 'Ice cold'], b: 'barf', m: [0, .5, 1, 1.5, 2], say: ['Tarbooz garam hai, barf pe rakho!', 'Barf hi barf hai, tarbooz kahan hai?'] }] },
    falsa: { tip: 'The hotter it gets, the more falsay and ice. In the dust people want it khatta, with less sugar.', want: { clear: [3, 3, 3, 3], rain: [3, 4, 2, 2], fog: [2, 4, 2, 1], heat: [4, 3, 3, 5], dust: [5, 2, 4, 4] }, shift: { cricket: [0, 1, 0, 0], shaadi: [0, 1, 0, 0], convoy: [1, 0, 0, 0] }, parts: [
      { name: 'Falsay', icon: 'falsay', words: ['A few', 'Light', 'Medium', 'Strong', 'Loaded'], b: 'falsay', m: [.5, .75, 1, 1.25, 1.5], say: ['Falsay kam hain, sirf rang hai.', 'Bohat khatta hai, aankhein band ho gayin!'] },
      { name: 'Sugar', icon: 'sugar', words: SWEET, b: 'sugar', m: [0, 1, 2, 3, 4], say: ['Cheeni kam hai is mein.', 'Falsay ka zaiqa cheeni mein doob gaya.'] },
      { name: 'Kala namak', icon: 'salt', words: ['None', 'A pinch', 'Medium', 'Plenty', 'Extra'], b: 'namak', m: [0, .5, 1, 1.5, 2], say: ['Kala namak dalo, phir dekho!', 'Namak zyada hai, bhai!'] },
      { name: 'Ice', icon: 'ice', words: ['No ice', 'A little', 'Medium', 'Plenty', 'Ice cold'], b: 'barf', m: [0, .5, 1, 1.5, 2], say: ['Barf daalo, garmi hai!', 'Barf hi barf hai is mein!'] }] },
    bhutta: { tip: 'Rain wants it well roasted, with plenty of masala. In the heat people like more nimbu and less fire.', want: { clear: [3, 3, 3], rain: [4, 3, 5], fog: [5, 3, 4], heat: [2, 5, 2], dust: [3, 4, 3] }, shift: { cricket: [0, 0, 1], convoy: [1, 0, 0], shaadi: [0, 0, -1] }, parts: [
      { name: 'Roasting', icon: 'flame', words: ['Pale', 'Light', 'Medium', 'Well done', 'Black spots'], say: ['Bhutta kacha hai, thora aur seko!', 'Koyla bana diya, ustaad!'] },
      { name: 'Nimbu', icon: 'lemon', words: ['None', 'A few drops', 'Medium', 'Plenty', 'Soaked'], b: 'nimbu', m: [0, .15, .3, .45, .6], say: ['Nimbu ragro is pe!', 'Itna khatta bhutta?'] },
      { name: 'Masala', icon: 'mirch', words: HOT, b: 'masala', m: [0, .5, 1, 1.5, 2], say: ['Masala to lagao!', 'Hont jal gaye, itna masala!'] }] },
  };
  // Some kinds have an ingredient of their own (fill), like the aloo in an aloo paratha. It is always the last level in the list.
  // A list from before a part existed is shorter, and that part then plays no role: a day keeps the recipe it was opened with.
  const plainMix = () => Object.fromEntries(Object.keys(MIX).map(k => [k, [...MIX[k].parts, ...(MIX[k].fill ? [0] : [])].map(() => 3)]));
  const parts = (k, plan) => { const f = MIX[k].fill && MIX[k].fill[plan.style[k]]; return [...MIX[k].parts.map(p => p.alt && p.alt[plan.style[k]] || p), ...(f ? [f] : [])].slice(0, plan.mix[k].length); };
  const mixWant = (k, w, e, plan) => { const f = MIX[k].fill && MIX[k].fill[plan.style[k]]; return [...MIX[k].want[w].map((v, i) => v + (e && MIX[k].shift[e] ? MIX[k].shift[e][i] : 0)), ...(f ? [f.want[w] + (e && f.shift[e] || 0)] : [])].slice(0, plan.mix[k].length).map(v => clamp(v, 1, 5)); };
  // the notebook keeps a page for each kind with an ingredient of its own
  const pageOf = (k, plan) => MIX[k].fill && MIX[k].fill[plan.style[k]] && plan.mix[k].length > MIX[k].parts.length ? k + ':' + plan.style[k] : k;
  const fullMix = (mix, key) => { const o = plainMix(), [w, e] = key ? key.split('+') : []; for (const k in o) if (mix && mix[k]) o[k] = o[k].map((v, i) => mix[k][i] ?? (w && i < MIX[k].parts.length ? clamp(MIX[k].want[w][i] + (e && MIX[k].shift[e] ? MIX[k].shift[e][i] : 0), 1, 5) : v)); return o; };
  // 1 is exactly what people want today
  const mixTaste = (k, plan, w, e) => { const want = mixWant(k, w, e, plan); return Math.exp(-want.reduce((a, v, i) => a + (plan.mix[k][i] - v) ** 2, 0) / (want.length * 2.7)); };
  // how much each spice lifts (or spoils) the cup, by weather and event
  const SPICE = {
    elaichi: { name: 'Elaichi', cost: 0, extra: 2, does: 'Cardamom. A little better on any day.', love: { clear: .06, rain: .05, fog: .04, heat: .05, dust: .05, shaadi: .04 } },
    adrak: { name: 'Adrak', cost: 350, extra: 2, does: 'Ginger. Warms people up in wet and cold weather.', love: { clear: .03, rain: .1, fog: .1, heat: -.1, dust: .06 } },
    pudina: { name: 'Pudina', cost: 500, extra: 2, does: 'Mint. Refreshing when it is hot.', love: { clear: .03, rain: -.05, fog: -.06, heat: .13, dust: .05 } },
    gur: { name: 'Gur', cost: 800, extra: 0, sweet: true, does: 'Jaggery, used in place of sugar. Truckers and cold mornings love it, but it costs twice as much.', love: { clear: .04, rain: .05, fog: .09, heat: -.04, dust: .04, convoy: .06 } },
    dalcheeni: { name: 'Dalcheeni', cost: 1200, extra: 3, does: 'Cinnamon. Best when there is a chill.', love: { clear: .05, rain: .07, fog: .09, heat: 0, dust: .05 } },
    malai: { name: 'Malai', cost: 1800, extra: 6, top: 1, does: 'A spoon of cream on top of the cup. Rich, but heavy in the heat.', love: { clear: .08, rain: .09, fog: .07, heat: -.08, dust: .04, convoy: .04, cricket: .03 } },
    zafran: { name: 'Zafran', cost: 5000, extra: 12, does: 'Saffron. Costly, and wedding guests adore it.', love: { clear: .1, rain: .1, fog: .1, heat: .05, dust: .06, shaadi: .12 } },
  };
  const COMBO = { 'adrak+elaichi': 'Masala chai', 'dalcheeni+gur': 'Gur wali chai', 'elaichi+malai': 'Malai special', 'malai+zafran': 'Shahi chai', 'elaichi+pudina': 'Thandi hawa chai', 'adrak+dalcheeni': 'Sardi ki chai' };
  // Gur replaces sugar, so it does not take up a spice slot. The pair of spices names the cup, or else gur with its partner.
  const flavours = plan => plan.sweet === 'gur' ? [...plan.masala, 'gur'] : plan.masala;
  // Malai goes on top, so it can join two spices. The two spices name the cup first, then malai with one of them.
  const comboOf = plan => { const two = plan.masala.filter(m => !SPICE[m].top), k = [plan.masala, two, ...two.map(m => [m, ...plan.masala.filter(x => SPICE[x].top)])].map(x => [...x].sort().join('+')).find(k => COMBO[k]); return k ? k : plan.sweet === 'gur' && plan.masala.includes('dalcheeni') ? 'dalcheeni+gur' : ''; };
  const BREW = [{ name: 'Quick', cap: 1.3, taste: -.08 }, { name: 'Normal', cap: 1, taste: 0 }, { name: 'Slow dum', cap: .7, taste: .09 }];
  const OLDBREW = [{ cap: 1.15, taste: -.07 }, { cap: 1, taste: 0 }, { cap: .85, taste: .12 }];
  // How to price the whole menu. m is times the fair price of the day.
  const ASK = { sasta: { name: 'Sasta', m: .9, does: 'More people buy, and your name grows' }, fair: { name: 'Fair', m: 1, does: 'What people expect to pay' }, mehnga: { name: 'Mehnga', m: 1.12, does: 'More from each cup, but your name slips' } };
  // A day keeps the rules it was opened with: ctx.r says which. The game itself, which has no seed, always goes by the newest.
  const RULES = 28, latest = c => !('seed' in c) || c.r >= 4, five = c => !('seed' in c) || c.r >= 5, six = c => !('seed' in c) || c.r >= 6, seven = c => !('seed' in c) || c.r >= 7, nine = c => !('seed' in c) || c.r >= 9, ten = c => !('seed' in c) || c.r >= 10, eleven = c => !('seed' in c) || c.r >= 11, twelve = c => !('seed' in c) || c.r >= 12;
  const STAFF = {
    bashir: { name: 'Bashir Chacha', job: 'Chai ustaad', does: ['Serves 45 more people a day', 'Serves 100 more people a day', 'Serves 170 more people a day'], cost: [1600, 5500, 14000], wage: [250, 600, 1200] },
    nasreen: { name: 'Nasreen Apa', job: 'Cook', does: ['Adds parathas. Cooks up to 40 plates a day', 'Cooks up to 90 plates a day', 'Cooks up to 160 plates a day'], cost: [3000, 7500, 15000], wage: [350, 750, 1400] },
    guddu: { name: 'Guddu', job: 'Waiter', does: ['Serves 20 more, customers wait happily, and he can carry chai to 2 shops of the bazaar', 'Serves 45 more, with better tips, and carries chai to 3 shops', 'Serves 80 more, with the best tips, and carries chai to 4 shops'], cost: [2000, 6000, 12000], wage: [200, 500, 1000] },
  };
  const UPGRADES = {
    // the big one of the first chapter (big): it changes how a day runs, and it gets an opening day
    lights: { name: 'Bijli ka meter', big: 1, does: ['Your own line instead of the wire from next door, with lamps over the yard'], adds: ['Everything runs at once, for Rs 20 a day each instead of Rs 50', 'Open two hours longer, after dark', 'More people come, and nobody has to hurry'], is: ['Your own line, with lamps over the yard. Everything runs at once, and you stay open two hours after dark. The bill is Rs 20 a day for each thing: lights, fridge and TV'], cost: [6000] },
    // the big one of the second chapter. Nasreen bakes in it.
    tandoor: { name: 'Clay tandoor', big: 1, cook: 1, does: ['A clay oven with a fire of its own, where Nasreen Apa bakes naan'], adds: ['Naan, which takes no place on your menu', 'A quarter more plates from the kitchen', 'The smell brings 10% more people, 20% in fog'], is: ['Bakes naan, which takes no place on your menu. A quarter more plates come out of the kitchen, and the smell brings 10% more people, 20% in fog'], cost: [12000] },
    // the big one of the third chapter: families come together, order for the whole table and leave together
    hall: { name: 'Family hall', big: 1, does: ['A floor on top of the dhaba with curtains and a view of the road, so families can sit together'], adds: ['Families of three to six, most of them in the evening', 'They order more food than anyone else', 'A second stove, so a quarter more cups', 'If the line is long, the whole family goes'], is: ['Families of three to six come and sit upstairs, most of them in the evening. They order more food, and a second stove makes a quarter more cups. If the line is long, the whole family goes'], cost: [20000] },
    slate: { name: 'Price slate', does: ['A small black slate on the counter with your prices chalked on it. People read them as they come up, and 5% more stop', 'A big slate stood out by the road, read from the buses and trucks. 7% more people stop'], cost: [400, 10000] },
    sign: { name: 'Truck art signboard', does: ['Brings 30% more people', 'Brings 60% more people', 'Brings 90% more people'], cost: [800, 4000, 12000] },
    charpai: { name: 'Charpais', does: ['Seats bring 25% more people', 'Seats bring 50% more people', 'Seats bring 75% more people'], cost: [1200, 4500, 11000] },
    roof: { name: 'Tin roof', does: ['Tin sheets in place of the thatch. Nothing drips in anyone’s cup, and 10% more people stop'], cost: [8000] },
    paint: { name: 'Paint', does: ['Feroza tiles on the wall, painted posts and a truck art counter. 5% more people stop'], cost: [5000] },
    samovar: { name: 'Samovar', does: ['Adds pink Kashmiri chai, a premium cup for cold and weddings'], cost: [5000] },
    store: { name: 'Pantry', does: ['A room on the side of the dhaba. Holds four times more, so you can buy wholesale and everything costs 15% less'], cost: [3500] },
    radio: { name: 'Radio', does: ['The forecast is always right, and you choose the music. Runs on cells, so load-shedding cannot stop it'], cost: [1500] },
    tarp: { name: 'Tarpaulin', does: ['Rain and dust keep fewer people away, its shade brings more in on hot days, and your charpais stay in use in the rain'], cost: [2200] },
    churn: { name: 'Lassi matka', does: ['Adds lassi, the heat wave favourite'], cost: [3000] },
    fridge: { name: 'Fridge', does: ['Keeps 10 kg of milk, dahi, qeema and other cold things fresh, starting tonight. Unlocks aam lassi', 'Keeps 30 kg. Its freezer makes up to 60 kulfi and 5 kg of free ice a night. What you do not use stays frozen'], is: ['Keeps 10 kg of cold things fresh. Aam lassi needs it', 'Keeps 30 kg fresh, and makes up to 60 kulfi and 5 kg of ice a night'], cost: [4500, 8000] },
    tv: { name: 'TV', does: ['Brings 10% more people while it is on, and far bigger crowds on cricket nights'], cost: [4500] },
    parking: { name: 'Truck parking', does: ['Brings 30% more people, and big convoys'], cost: [9000] },
  };
  const ROAD = [
    // the last chapter: a place in Lahore is taken in four parts, as shops really are, and every part asks for a better name. Each brings something home.
    // Five lakh in all, about a week of what a famous dhaba makes. was: the price for saves that had seen the old one.
    { id: 'bayana', name: 'Bayana', is: 'Token money', cost: 30000, was: 12000, rep: 4 },
    { id: 'pagri', name: 'Pagri', is: 'Key money', cost: 110000, was: 26000, rep: 4.1 },
    { id: 'saman', name: 'Saman', is: 'Stoves, charpais and a sign', cost: 160000, was: 30000, rep: 4.2 },
    { id: 'iftitah', name: 'Iftitah', is: 'Opening day', cost: 200000, was: 32000, rep: 4.3 },
  ], GOAL = { cost: ROAD.reduce((a, p) => a + p.cost, 0), rep: ROAD[ROAD.length - 1].rep }, BIG = Object.keys(UPGRADES).filter(k => UPGRADES[k].big);

  // ---- the road to Lahore, in three chapters. A chapter ends when its goals are met and the player says so.
  // goals: what has to be true to move on, as [what, how much, how much there is now]
  const CHAPTERS = [
    { name: 'Naya khokha', is: 'A new stall', text: 'One kettle and a bench by the GT Road, at the edge of a small town. Get people talking about your chai.', goals: [['People served', 250, s => s.served], ['Reputation', 3.2, s => s.rep], ['Raunaq', 3, s => raunaq(s)]] },
    { name: 'Pakka dhaba', is: 'A proper dhaba', text: 'The bazaar knows your name now. Train your people, fill the kitchen and find out which cups make you famous.', goals: [['People served', 1000, s => s.served], ['Reputation', 3.9, s => s.rep], ['Famous recipes', 2, s => Object.keys(s.combos).length], ['Raunaq', 10, s => raunaq(s)]], gift: 'note' },
    { name: 'Mashhoor dhaba', is: 'A famous dhaba', text: 'Drivers plan their stops around you. Now save up and carry the name to Lahore.', goals: [], gift: 'taj' },
  ];
  // Where in Lahore. Buses from there stop at the dhaba once the place is promised, and bring this many more people at their hours of the day.
  const SPOTS = {
    shahdara: { name: 'Shahdara', is: 'Where the GT Road enters Lahore, beside the old tomb with its four towers', when: 'in the morning', hours: [0, 1, 2], more: .25 },
    anarkali: { name: 'Anarkali', is: 'The old bazaar, full of shoppers and students', when: 'in the middle of the day', hours: [3, 4, 5, 6], more: .35 },
    lakshmi: { name: 'Lakshmi Chowk', is: 'Cinemas, karahi and lights until late', when: 'in the evening', hours: [7, 8, 9, 10, 11], more: .2 },
  };
  const KNOWN = .05, FORTWO = .95, PRIDE = .05; // the owner takes this much off the pagri for each star your chai has. Buying for two dhabas makes everything this much cheaper.
  // Lalamusa is proud of a dhaba that goes to Lahore: every part paid adds this many stars, for good
  // the part that comes next, or null
  const nextPart = s => s.ch === CHAPTERS.length && !s.won && ROAD[s.road.n] || null;
  const roadCost = s => { const p = nextPart(s); return p ? Math.round((s.road.old ? p.was : p.cost) * (p.id === 'pagri' ? 1 - KNOWN * stars(s, 'chai') : 1) / 100) * 100 : 0; };
  const roadMoney = s => s.cash + (s.pot && s.pot.kind === 'road' ? s.pot.in : 0), slept = s => !s.road.n || s.road.day < s.day; // papers take a night, so one part a day
  const canPay = s => !!nextPart(s) && !!s.road.at && slept(s) && s.rep >= nextPart(s).rep && roadMoney(s) >= roadCost(s);
  function payRoad(s) {
    if (!canPay(s)) return null; const p = nextPart(s), cost = roadCost(s); if (s.pot && s.pot.kind === 'road') { s.cash += s.pot.in; s.pot = null; } s.cash -= cost; s.road.n++; s.road.day = s.day; jot(s, 'road.' + p.id); s.rep = Math.min(5, s.rep + PRIDE);
    if (p.id === 'pagri') { gift(s, 'chabi'); } if (p.id === 'saman') s.market.bulk = bulkOf(s); if (p.id === 'iftitah') { s.won = s.day; if (s.pot) { potOut(s); s.pot = null; } }
    return { ...p, paid: cost };
  }
  // ---- the roznamcha (roznamcha.js holds the words): one page for each day, with what came in and what happened. jots: codes for what the player did, until the day closes.
  const KEPT = 63, jot = (s, code) => { const b = s.diary; if (b && b.jots.length < 12 && !b.jots.includes(code)) b.jots.push(code); }, weekNo = d => Math.floor((d - 1) / 7);
  function writeDay(s, e) { const b = s.diary; if (!b) return false; const top = !b.best || e.n > b.best.n; b.days.push({ ...e, j: b.jots }); b.jots = []; if (b.days.length > KEPT) b.days.shift(); if (top) b.best = { d: e.d, n: e.n }; return top && b.days.length > 3; }
  // the days of one week, and what they came to. w: how many weeks after the first
  const weekDays = (s, w) => s.diary.days.filter(e => weekNo(e.d) === w), weekSum = (s, w) => weekDays(s, w).reduce((a, e) => a + e.n, 0);
  // on the first morning of a new week, the one before is worth a look
  const lastWeek = s => { const w = weekNo(s.day) - 1; return s.diary && w >= 0 && (s.diary.seen | 0) <= w && weekDays(s, w).length > 1 ? w : -1; };

  // ---- the kameti (kameti.js holds the words and pictures). From the second chapter Rafiq Darzi keeps one for eight people. For eight evenings each puts in the same,
  // and each evening one of them takes it all home. Whose evening it is comes from a slip of paper. Nobody earns on it: an early turn is money sooner, a late one is money saved.
  // KIN: the other seven, and what comes of it at your dhaba when they have had their turn, for some days. foot: more people. milk: off milk and dahi. tips: more of them. rep: stars, once.
  const KAMETI = { n: 8, rest: 3, days: 4, part: [.05, .12, .25], kind: .05, late: .05, off: .08 };
  const KIN = { amma: { milk: KAMETI.off }, darzi: { tips: .06 }, hajjam: { foot: .03 }, painter: { foot: .03 }, master: { rep: .03 }, shabana: { rep: .03 }, karam: { foot: .03 } };
  const round = v => { const k = 10 ** Math.floor(Math.log10(Math.max(100, v))), m = v / k; return k * [1, 1.5, 2, 3, 5, 8, 10].reduce((a, x) => Math.abs(x - m) < Math.abs(a - m) ? x : a); };
  const mixed = (a, R = Math.random) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const kamOpen = s => s.ch > 1 && !!s.bazaar.darzi && !!s.bazaar.hajjam && (!s.kam || !s.kam.on && s.day >= s.kam.at);
  // what a place costs each evening, small, middle and large, going by what the dhaba earns now
  function askKameti(s) {
    if (!kamOpen(s)) return null; const k = s.kam = s.kam || { n: 0, at: 0, on: null, gifts: [] }; if (k.day === s.day) return k;
    const e = expect(s), base = clamp(s.last ? s.last.net : 0, e * .3, e * .8), z = KAMETI.part.map(v => round(base * v)); for (const i of [1, 2]) if (z[i] <= z[i - 1]) z[i] = z[i - 1] * 2;
    k.day = s.day; k.sizes = z; k.slips = mixed([1, 2, 3, 4, 5, 6, 7, 8]); return k;
  }
  function joinKameti(s, size, slip) {
    const k = s.kam; if (!k || k.on || !k.slips || !(k.sizes[size] > 0) || !(k.slips[slip] > 0)) return null; const mine = k.slips[slip] - 1, order = mixed(Object.keys(KIN)); order.splice(mine, 0, 'me');
    k.on = { size: k.sizes[size], slip, slips: k.slips, order, day: 0, in: 0, owe: 0, got: 0, ask: null }; k.slips = k.sizes = null; k.day = 0; jot(s, 'kam.join.' + (mine + 1)); return k.on;
  }
  const myTurn = s => s.kam && s.kam.on ? s.kam.on.order.indexOf('me') : -1;
  // Once in a round somebody with a real need would like an earlier turn than their own. Asked the day before yours, or on the day itself.
  function needy(s) {
    const o = s.kam && s.kam.on, m = myTurn(s); if (!o || o.ask || m < o.day || !o.day || m - o.day > 1 || m > 5) return o && o.ask && !o.ask.said ? o.ask : null;
    const who = o.order.slice(m + 2).sort((a, b) => (s.kam.n * 5 + a.length * 3 + a.charCodeAt(0)) % 7 - (s.kam.n * 5 + b.length * 3 + b.charCodeAt(0)) % 7)[0]; return o.ask = { who, said: 0 };
  }
  function swapTurn(s, yes) {
    const o = s.kam && s.kam.on, a = o && o.ask; if (!a || a.said) return false; a.said = yes ? 1 : -1; a.day = o.day; if (!yes) return true;
    const m = myTurn(s), t = o.order.indexOf(a.who); o.order[m] = a.who; o.order[t] = 'me'; s.rep = Math.min(5, s.rep + KAMETI.kind); jot(s, 'kam.swap.' + a.who); return true;
  }
  // one evening of it. Who is short puts in what there is, and the rest is held back from the money that comes.
  function kamDay(s, more = 0) {
    const k = s.kam, o = k && k.on; if (!o) return null; const have = Math.max(0, s.cash + more), due = o.size + o.owe, paid = Math.min(due, have); s.cash -= paid; o.in += paid; o.owe = due - paid;
    const who = o.order[o.day++], out = { who, paid, short: o.owe, size: o.size, n: o.day, use: k.n };
    if (who === 'me') { if (o.ask && !o.ask.said) o.ask.said = -1; out.got = o.got = o.size * KAMETI.n - o.owe; o.owe = 0; s.cash += o.got; jot(s, 'kam.me'); }
    else { const swapped = o.ask && o.ask.said > 0 && o.ask.who === who, { rep, ...gift } = KIN[who]; if (swapped) out.swapped = 1; if (rep) { s.rep = Math.min(5, s.rep + rep); out.rep = rep; } else k.gifts.push({ id: who, ...gift, till: s.day + KAMETI.days * (swapped ? 2 : 1) - 1, use: k.n, ...(swapped && { swapped: 1 }) }); }
    if (o.day >= KAMETI.n) { out.over = 1; if (o.owe) { s.rep = Math.max(.5, s.rep - KAMETI.late); out.owed = o.owe; } k.n++; k.on = null; k.at = s.day + KAMETI.rest; k.past = o; }
    k.gifts = k.gifts.filter(g => g.till >= s.day); return out;
  }
  // what the turns of the others bring today, as numbers. A running day carries what it opened with.
  function kamOf(s) {
    if ('seed' in s) return s.kam || null; const L = s.kam ? s.kam.gifts.filter(g => g.till >= s.day) : []; if (!L.length) return null; const o = { foot: 0, tips: 0, milk: 0 }; for (const g of L) for (const x in o) o[x] += g[x] || 0; return o;
  }

  // ---- works for the town (neki.js holds the words and pictures). In the last chapter the mohalla committee comes with a list. One work at a time, and each takes some days to build.
  // cost, days: what it takes. The rest is what it does for the dhaba. water: more people on hot days. shade: the same on hot and dusty days, once the trees have grown for so many days.
  // dusk: more people after dark. stars: for the name, for good. milk: off the price of milk and dahi. tips: on top of what people leave.
  const WORKS = {
    nal: { cost: 25000, days: 1, water: .12 },
    shajar: { cost: 40000, days: 1, shade: .12, grows: 14 },
    batti: { cost: 60000, days: 2, dusk: .1 },
    van: { cost: 120000, days: 2, stars: .1 },
    pul: { cost: 180000, days: 4, milk: .1, foot: .04 },
    gaari: { cost: 250000, days: 3, stars: .1, tips: .05 },
  };
  // whose name goes on the plaque, and what that brings each time: people, stars for good, or tips
  const PLATE = { dhaba: .01, dada: .02, none: .04 }, NONE = { foot: 0, water: 0, shade: 0, dusk: 0, stars: 0, tips: 0 };
  const stands = (s, id) => s.neki && s.neki.done[id] || null, grownUp = s => stands(s, 'shajar') ? clamp((s.day - s.neki.done.shajar.day) / WORKS.shajar.grows, 0, 1) : 0;
  // What the works bring, as numbers. A running day carries the ones it opened with.
  function townOf(s) {
    if ('seed' in s) return s.town || null; if (!s.neki || !Object.keys(s.neki.done).length) return null; const o = { ...NONE };
    for (const id in s.neki.done) { const w = WORKS[id], by = s.neki.done[id].by; for (const k of ['water', 'dusk', 'stars', 'tips', 'foot']) o[k] += w[k] || 0; if (id === 'shajar') o.shade = Math.round(w.shade * grownUp(s) * 1000) / 1000; o[{ dhaba: 'foot', dada: 'stars', none: 'tips' }[by]] += PLATE[by]; }
    return o;
  }
  // the committee comes once there is money for the first thing on its list
  const listNow = s => s.ch >= CHAPTERS.length && (s.neki || !!s.won || s.cash >= WORKS.nal.cost), meetTown = s => s.neki = s.neki || { since: s.day, on: null, left: 0, ready: null, done: {} };
  const canBuild = (s, id) => !!s.neki && !s.neki.on && !s.neki.ready && !stands(s, id) && s.cash >= WORKS[id].cost;
  function build(s, id) { if (!canBuild(s, id)) return false; s.cash -= WORKS[id].cost; s.neki.on = id; s.neki.left = WORKS[id].days; return true; }
  function workDay(s) { const k = s.neki; if (!k || !k.on) return null; const id = k.on; if (--k.left < 1) { k.ready = id; k.on = null; k.left = 0; } return { id, left: k.left }; }
  function unveil(s, by) {
    const k = s.neki, id = k && k.ready; if (!id || !(by in PLATE)) return null; k.ready = null; k.done[id] = { day: s.day, by }; jot(s, 'neki.' + id);
    s.rep = Math.min(5, s.rep + (WORKS[id].stars || 0) + (by === 'dada' ? PLATE.dada : 0)); if (id === 'pul') s.market.off = offs(s); return { id, by };
  }
  const busOf = s => 'seed' in s ? s.bus || null : s.road && s.road.n > 0 && s.road.at || null;
  // ---- Dada's copy: the notebook your grandfather left, with a page for each kind of weather. Words and pictures in dada.js.
  // Each page means a pair of flavours that has a name. A page comes loose on the first day of its own kind. Make the chai it means on such a day, make it well,
  // and the back of the page opens: a part of his letter, five in all. The third asks for something. After the last one the empty page at the end is yours.
  const PAGE = { rain: 'adrak+elaichi', fog: 'adrak+dalcheeni', heat: 'elaichi+pudina', dust: 'dalcheeni+gur', clear: 'elaichi+malai' }, PAGES = Object.keys(PAGE), PARCEL = 2, LIKED = .9, LIST = 2;
  // BACK: on days of a page you have answered, this many more people come and this many more cups get made. If the bazaar knows about the list: TELL more people and PROUD stars at once. If not: QUIET off everything in the market.
  const BACK = .03, TELL = .03, PROUD = .08, QUIET = .95, FAME = .08;
  const skyOf = s => 'seed' in s ? s.sky : s.run ? s.run.ctx.sky : s.next.weather, answered = s => s.dada ? PAGES.filter(w => s.dada.done[w]).length : 0, byHeart = (s, w = skyOf(s)) => !!(s.dada && s.dada.done && s.dada.done[w]);
  // the copy as it is today. It arrives on the second day, and the page for today's weather is loose from then on
  function dadaNow(s) {
    if (!s.dada) { if (s.day < PARCEL || arrived(s) < 3) return null; s.dada = { at: s.day, intro: 0, n: 0, kind: 0, open: {}, seen: {}, done: {}, near: {}, mine: null }; }
    const w = skyOf(s); if (s.phase !== 'result' && !s.dada.open[w]) s.dada.open[w] = s.day; return s.dada;
  }
  const dadaTells = s => { const d = dadaNow(s); return !!d && (!d.intro || d.n < answered(s)); };
  // the player has read what is there. yes: tell the bazaar whose names are on the list
  function hearDada(s, yes) {
    const d = dadaNow(s); if (!dadaTells(s)) return null; if (!d.intro) { d.intro = 1; jot(s, 'dada.parcel'); return { i: -1 }; } const i = d.n++, was = s.rep; let placed = 0;
    if (i === LIST) { d.kind = yes ? 1 : -1; if (yes) s.rep = clamp(s.rep + PROUD, .5, 5); else s.market.bulk = bulkOf(s); } if (i === PAGES.length - 1) placed = gift(s, 'ketli'); return { i, rep: s.rep - was, placed };
  }
  // after a day: did anybody drink the chai of the page? hit: how many of the two were in the cup, off: what was wrong with the rest of it
  function bookDada(s, c, menus, enough) {
    const d = s.dada, w = c.sky; if (!d) return null; let out = null;
    const own = menus.find(m => m.sold.chai && ownOf(m.plan) && enough(m, 'chai')); if (own && d.mine && !d.mine.day && m0(own.plan.own, d.mine)) { d.mine.day = s.day; s.rep = clamp(s.rep + FAME, .5, 5); out = { mine: d.mine.name }; }
    if (d.done[w]) return out; const two = PAGE[w].split('+'); let best = null;
    for (const m of menus) if (m.sold.chai && enough(m, 'chai')) { const f = flavours(m.plan), hit = two.filter(x => f.includes(x)).length, v = hit * 10 + m.taste; if (!best || v > best.v) best = { v, hit, t: m.taste, plan: m.plan }; }
    if (!best) return out; d.open[w] = d.open[w] || s.day; if (best.hit === 2 && best.t >= LIKED) { d.done[w] = s.day; delete d.near[w]; jot(s, 'dada.' + w); return { ...out, w, done: 1 }; }
    const by = wanted(w, c.event).map((v, i) => best.plan.recipe[i] - v), big = by.reduce((a, v, i) => Math.abs(v) > Math.abs(by[a]) ? i : a, 0); d.near[w] = { hit: best.hit, off: best.hit < 2 ? null : by[big] ? [big, by[big] > 0 ? 1 : -1] : ['brew', -1], day: s.day }; return { ...out, w, ...d.near[w] };
  }
  const m0 = (a, b) => a.k === b.k;
  // the last page: a pair nobody has named yet gets a name from the player, and tastes as good as the famous ones
  const pairKey = (a, b) => [a, b].sort().join('+'), ownOf = p => p.own && p.own.k.split('+').every(x => flavours(p).includes(x)) ? p.own.name : '';
  const writeable = s => !!s.dada && s.dada.n === PAGES.length;
  function writePage(s, a, b, name) {
    if (!writeable(s) || a === b || !SPICE[a] || !SPICE[b] || !s.spice[a] || !s.spice[b] || COMBO[pairKey(a, b)] || !(name = String(name || '').replace(/[<>]/g, '').trim().slice(0, 18))) return null;
    const d = s.dada, k = pairKey(a, b); d.mine = { k, name, day: d.mine ? d.mine.day : 0 }; s.plan.own = { k, name }; jot(s, 'dada.mine'); return d.mine;
  }
  // that pair, or the one of a page, into today's pot
  function pour(s, k) { const two = k.split('+'); if (!two.every(x => s.spice[x])) return false; s.plan.sweet = two.includes('gur') ? 'gur' : 'sugar'; s.plan.masala = two.filter(x => x !== 'gur'); return true; }
  // ---- the khata: people who come every day and have a name. Each likes one cup, their own, whatever the weather. The player works out which from what they say,
  // and after that they are handed it without asking. Good cups make friends, and friends tell their story in four parts (BEATS). The third asks for something.
  // Once a story has been heard to the end that person does something for the dhaba, in full or by half, depending on the answer they got.
  const REG = {
    master: { name: 'Master Akram', ch: 1, t: .07, want: [2, 4, 1], spice: [], dish: 'rusk', cost: 600 },
    amma: { name: 'Amma Sakina', ch: 1, t: .17, want: [5, 2, 3], spice: ['adrak'], dish: 'paratha', cost: 1200 },
    painter: { name: 'Ustaad Yaqub', ch: 2, t: .42, want: [4, 3, 3], spice: ['malai'], dish: 'samosa', cost: 2000 },
    shabana: { name: 'Baji Shabana', ch: 2, t: .56, want: [4, 2, 2], spice: ['elaichi'], dish: 'kulfi', cost: 800 },
    gul: { name: 'Gul Khan', ch: 3, t: .74, want: [2, 5, 3], sweet: 'gur', spice: ['dalcheeni'], dish: 'kabab', cost: 0 },
    bilal: { name: 'Bilal', ch: 3, t: .88, want: [3, 4, 5], spice: ['adrak', 'elaichi'], dish: 'pakora', cost: 1500 },
  };
  // when they come in Ramzan: after the fast is opened, and Gul Khan and Bilal for sehri
  const RAAT = { master: .44, amma: .28, painter: .55, shabana: .32, gul: .86, bilal: .92 };
  const BEATS = [0, 3, 7, 12], ASKS = 2, PERFECT = .97, AMANAT = 8000, TRAIN = .06, EVENING = [7, 8, 9, 10, 11];
  // how well a cup suits one of them, from 0 to 1, and what they would change about it first: [what, which, 1 for too much and -1 for too little]
  function fits(id, p) { const r = REG[id], miss = r.spice.filter(m => !p.masala.includes(m)).length, more = p.masala.filter(m => !r.spice.includes(m)).length; return Math.exp(-p.recipe.reduce((a, v, i) => a + (v - r.want[i]) ** 2, 0) / 5) * (miss ? miss < r.spice.length ? .93 : .86 : 1) * .94 ** more * (p.sweet === (r.sweet || 'sugar') ? 1 : .9); }
  function hint(id, p) {
    const r = REG[id], off = p.recipe.map((v, i) => v - r.want[i]); let j = 0; off.forEach((v, i) => { if (Math.abs(v) > Math.abs(off[j])) j = i; }); if (off[j]) return ['part', j, Math.sign(off[j])];
    if (p.sweet !== (r.sweet || 'sugar')) return ['sweet', r.sweet || 'sugar', -1]; const miss = r.spice.find(m => !p.masala.includes(m)), more = p.masala.find(m => !r.spice.includes(m)); return miss ? ['spice', miss, -1] : more ? ['spice', more, 1] : null;
  }
  // what they do for the dhaba: 0 nothing yet, .5 a little, 1 all they can. Gul Khan does nothing for somebody who borrowed from what he left for safe keeping.
  const perk = (s, id) => { const k = s.khata && s.khata[id]; return !k || k.beat < BEATS.length ? 0 : k.kind ? 1 : id === 'gul' ? 0 : .5; };
  const trainOf = s => 'seed' in s ? s.train || 0 : TRAIN * perk(s, 'bilal'), proud = s => ('seed' in s ? (s.road || 0) + (s.good || 0) : s.road.n + perk(s, 'shabana')) + (townOf(s) || NONE).stars / PRIDE, decoCost = (s, id) => Math.round((DECOR[id].cost || 0) * (1 - .2 * perk(s, 'painter')) / 10) * 10;
  // milk from Amma Sakina's buffaloes, and what Gul Khan brings from Peshawar
  const BRINGS = ['elaichi', 'dalcheeni', 'zafran', 'badam', 'masala'], offs = s => { const a = perk(s, 'amma'), g = perk(s, 'gul'), b = (weekOf(s) || {}).bazaar, q = (seasonOf(s) || {}).buy, d = (feast(s) || {}).buy, p = stands(s, 'pul'), m = (kamOf(s) || NONE).milk || 0; if (!a && !g && !b && !q && !d && !p && !m) return null; const o = { ...q }, by = (k, v) => o[k] = (o[k] || 1) * v; if (d) for (const k in d) by(k, d[k]); if (a) by('milk', 1 - .1 * a); if (p) for (const k of ['milk', 'dahi']) by(k, 1 - WORKS.pul.milk); if (m) for (const k of ['milk', 'dahi']) by(k, 1 - m); if (g) for (const k of BRINGS) by(k, .8); if (b) for (const k in GOODS) if (GOODS[k].kind === 'dry') by(k, BAZAAR); return o; };
  // the cups that are made on their own, for the shopping: those of today while open, otherwise of everybody who has one
  const ownCups = s => ('seed' in s ? s.regs || [] : Object.values(s.khata || {})).map(x => x.cup).filter(Boolean);
  // Who comes today, and when. They miss a day now and then. Somebody new turns up only when the last new face is no longer new.
  function callers(s, seed) {
    if (s.planned < 2) return []; const R = rng(seed ^ 0x3c6ef372), out = [], newest = Math.max(0, ...Object.values(s.khata).map(k => k.since)); let fresh = Object.values(s.khata).some(k => s.day < k.since + 2);
    for (const id in REG) { const k = s.khata[id], here = R() < .88, t = (fasts(s) ? RAAT : REG[id].t ? Object.fromEntries([[id, REG[id].t]]) : {})[id] + (R() - .5) * .05; if (k ? here || k.fresh : !fresh && REG[id].ch <= s.ch) { out.push({ id, t, cup: k && k.cup ? structuredClone(k.cup) : null }); if (!k) fresh = true; } }
    return out.sort((a, b) => a.t - b.t);
  }
  // Those who have come by now are written up in the khata, once a day
  const POINTS = m => m >= PERFECT ? 2 : m >= GOODCUP ? 1 : m >= .6 ? .5 : 0;
  function greet(s, res, p) {
    const met = s.run.met = s.run.met || {}, now = []; for (const v of res.people) { if (v.t > p) break; if (!v.reg || met[v.reg]) continue; met[v.reg] = 1; now.push(v.reg);
      const k = s.khata[v.reg] = s.khata[v.reg] || { n: 0, beat: 0, came: 0, since: s.day, cup: null, kind: 0 }; k.came++; k.day = s.day; if (v.got) { k.n += POINTS(v.fit); k.last = { fit: v.fit, off: v.off, none: v.none, own: !!(s.run.ctx.regs.find(r => r.id === v.reg) || {}).cup }; } else k.last = { out: 1 }; k.fresh = 1; } return now;
  }
  // somebody has a part of their story to tell. One part a visit, and it waits until it is heard.
  const telling = (s, id) => { const k = s.khata[id]; return !!k && !!k.fresh && k.beat < BEATS.length && k.n >= BEATS[k.beat]; }, asksFor = (s, id) => s.khata[id].beat === ASKS ? REG[id].cost : 0;
  // hears it. pick 0 is yes and 1 is no, for the part that asks. Returns the money that changed hands.
  function hear(s, id, pick = 0) {
    const k = s.khata[id]; if (!telling(s, id)) return null; let money = 0;
    if (k.beat === ASKS) { const cost = pick ? 0 : REG[id].cost; if (cost > s.cash) return null; money = id === 'gul' && pick ? AMANAT : -cost; k.kind = pick ? 0 : 1; }
    if (k.beat === BEATS.length - 1 && id === 'gul' && !k.kind) money = -Math.min(Math.max(0, s.cash), AMANAT);
    s.cash += money; if (k.beat !== 1) jot(s, `reg.${id}.${k.beat}.${k.kind | 0}`); k.beat++; k.fresh = 0; k.paid = money; if (k.beat < BEATS.length) return { money };
    s.market.off = offs(s); if (id === 'painter') gift(s, 'chainak'); if (id === 'shabana') s.rep = Math.min(5, s.rep + PRIDE * perk(s, id)); if (id === 'master' && !s.mandi) s.mandi = wander(s.market, Math.random); return { money };
  }
  // Sets their cup. Null is a cup from the pot, like everybody. If they have not been in yet today, they get it today.
  function setCup(s, id, cup) { s.khata[id].cup = cup; const r = s.run && (s.run.ctx.regs || []).find(r => r.id === id); if (!r || r.t <= (s.run.p || 0)) return false; r.cup = cup && structuredClone(cup); return true; }
  // ---- small lives of the crew (rules 19). Bashir Chacha, Nasreen Apa and Guddu each have a story in four parts, told after closing or before opening, one part a day for the whole crew.
  // The third part asks for something. n counts the days somebody has worked here. Whoever is away is stood in for by a relative, who does a part of the work, and the wage is paid all the same.
  // cost: what a yes costs today. back: over how many days a peshgi comes back out of the wage. days: how long they are gone after a yes. stand: the part of the work the stand-in does. gain: what the end of the story adds to their work, SOFT of it after a no.
  const LIFE = {
    bashir: { cost: 0, days: 7, stand: .75, gain: .15, gift: 'billa' },
    nasreen: { cost: 3000, back: 15, stand: .5, gain: .15, gift: 'iqra' },
    guddu: { cost: 1200, days: 1, stand: .5, gain: .15, gift: 'topi' },
  }, TOLD = [1, 4, 8, 12], APART = 3, SOFT = .5, HAJI = .08;
  // Now and then one of them asks for a day off within the next few days, and you pick which. A day given: they work better for a week. Never given: slower for three days.
  const LEAVE = { from: 6, every: 6, days: 4, glad: 7, happy: 1.1, sulk: 3, slow: .9, kinds: 4 };
  const NOBODY = { n: 0, beat: 0, at: -9, kind: 0, gone: 0, owes: 0, glad: 0, sulk: 0, log: '', had: [] }, lifeOf = (s, id) => s.hazri && s.hazri[id] || NOBODY, lifeIn = (s, id) => s.hazri[id] = s.hazri[id] || { ...NOBODY, had: [] };
  // not here today: on a longer leave, or given the day off
  const isOff = (s, id) => !!(s.staff[id] | 0) && ('seed' in s ? !!(s.leave && s.leave[id]) : !s.steady && (lifeOf(s, id).gone > 0 || !!(s.hazri && s.hazri.wish && s.hazri.wish.today && s.hazri.wish.id === id)));
  const lasting = k => k.beat < TOLD.length ? 0 : k.kind ? 1 : SOFT;
  // how much of their usual work gets done, 1 for all of it
  const effort = (s, id) => { if ('seed' in s) return s.crew ? s.crew[id] ?? 1 : 1; const k = lifeOf(s, id); return isOff(s, id) ? LIFE[id].stand : (1 + LIFE[id].gain * lasting(k)) * (s.steady ? 1 : k.glad ? LEAVE.happy : k.sulk ? LEAVE.slow : 1); };
  const hazriOf = s => ({ crew: Object.fromEntries(Object.keys(LIFE).map(id => [id, effort(s, id)])), leave: Object.fromEntries(Object.keys(LIFE).filter(id => isOff(s, id)).map(id => [id, 1])) });
  // who has a part of their story to tell tonight or this morning
  function tells(s) {
    if (s.run || !s.hazri || s.hazri.told === s.day) return [];
    return Object.keys(LIFE).filter(id => { const k = lifeOf(s, id); return s.staff[id] && !k.gone && k.beat < TOLD.length && (k.n >= TOLD[k.beat] || k.beat > ASKS && k.kind && LIFE[id].days) && k.n >= k.at + APART && !(k.beat === ASKS && s.hazri.wish && s.hazri.wish.today); }).sort((a, b) => lifeOf(s, a).beat - lifeOf(s, b).beat || lifeOf(s, a).at - lifeOf(s, b).at);
  }
  // hears it. pick 0 is yes and 1 is no, for the part that asks.
  function hearCrew(s, id, pick = 0) {
    if (!tells(s).includes(id)) return null; const k = lifeIn(s, id), d = LIFE[id]; let money = 0;
    if (k.beat === ASKS) { if (!pick && s.cash < d.cost) return null; k.kind = pick ? 0 : 1; if (!pick) { money = -d.cost; if (d.back) k.owes = d.cost; if (d.days) k.gone = d.days; if (s.hazri.wish && s.hazri.wish.id === id) s.hazri.wish = null; } }
    s.cash += money; if (k.beat > 1) jot(s, `crew.${id}.${k.beat}.${k.kind | 0}`); k.beat++; k.at = k.n; s.hazri.told = s.day; if (k.beat < TOLD.length) return { money };
    if (k.kind) { gift(s, d.gift); if (id === 'bashir') s.rep = Math.min(5, s.rep + HAJI); } return { money, end: 1 };
  }
  // today off, or not today after all. Only before opening.
  function giveLeave(s, on) { const w = s.hazri.wish; if (!w || s.run) return false; w.today = on ? 1 : 0; return true; }
  // The night after a day, played (c) or run by the crew alone: the register is written up, a peshgi comes back a little, and leaves run out.
  function bookCrew(s, c) {
    const out = {}, h = s.hazri, off = id => c ? !!(c.leave && c.leave[id]) : lifeOf(s, id).gone > 0; if (!h || c && c.r < 19) return null;
    for (const id in LIFE) {
      if (!s.staff[id]) continue; const k = lifeIn(s, id), was = off(id); k.log = (k.log + (was ? 'c' : 'p')).slice(-7); if (!was) k.n++; if (k.glad) k.glad--; if (k.sulk) k.sulk--;
      if (k.gone && --k.gone === 0) { out.home = [...(out.home || []), id]; k.at = k.n - APART + 1; }
      if (k.owes) { const pay = Math.min(k.owes, LIFE[id].cost / LIFE[id].back); k.owes -= pay; s.cash += pay; out.back = (out.back || 0) + pay; if (!k.owes) out.even = id; }
    }
    if (!c) return out; const w = h.wish;
    if (w) { const k = lifeIn(s, w.id); if (w.today) { h.wish = null; h.asked = s.planned; k.glad = LEAVE.glad; k.sulk = 0; out.did = [w.id, w.k]; } else if (--w.left <= 0) { h.wish = null; h.asked = s.planned; k.sulk = LEAVE.sulk; k.glad = 0; out.miss = [w.id, w.k]; } }
    else if (s.planned >= LEAVE.from && s.planned - (h.asked | 0) >= LEAVE.every) {
      const ids = Object.keys(LIFE).filter(id => { const k = lifeOf(s, id); return s.staff[id] && !k.gone && !k.sulk && k.n >= 3 && !(k.beat === ASKS && k.n >= TOLD[ASKS] - 1); }).sort((a, b) => lifeOf(s, a).had.length - lifeOf(s, b).had.length || lifeOf(s, b).n - lifeOf(s, a).n);
      if (ids[0]) { const k = lifeIn(s, ids[0]), at = [...Array(LEAVE.kinds).keys()].filter(i => !k.had.slice(-(LEAVE.kinds - 1)).includes(i)), i = at[Math.floor(rng(s.day * 7919 + k.n)() * at.length)]; k.had = [...k.had, i].slice(-8); h.wish = { id: ids[0], k: i, left: LEAVE.days, today: 0 }; }
    } return out;
  }
  // the chapter each purchase belongs to. For anything with levels, one number per level.
  // ---- chai for the bazaar. Shops send word once Guddu is there to carry it: some cups every working day, in the hour they like, written in the khata and paid for every Jumerat.
  // h: the hour it goes out (as in HOURS). A tray takes the stove away from the counter for those cups, which costs nothing in a quiet hour and a few customers in a full one.
  // pay: of the price on the slate. It is bought by the tray and on account, so the quiet ones pay a bit less.
  const SHOPS = {
    darzi: { name: 'Rafiq Darzi', h: 3, n: 6, pay: .9, days: 6, rep: 3.2 },
    hajjam: { name: 'Shabbir Hajjam', h: 5, n: 5, pay: .9, days: 6, rep: 3.4 },
    school: { name: 'School staff room', h: 2, n: 10, pay: .95, days: 5, rep: 3.6 },
    station: { name: 'Station master', h: 6, n: 8, pay: 1, days: 7, rep: 3.8 },
    adda: { name: 'Bus adda', h: 8, n: 14, pay: 1.1, days: 7, rep: 4 },
  };
  const TRAYS = [0, 2, 3, 4], PAYDAY = 3, PLEASED = .8, CROSS = .62, SULK = 4, STEADY = 3, HANGS = .05; // shops Guddu can look after at each level
  const inTray = (s, id) => SHOPS[id].n + (s.bazaar[id].more | 0), most = id => SHOPS[id].n, // an order grows in four steps to twice what it was
     served = s => Object.keys(SHOPS).filter(id => s.bazaar[id] && s.bazaar[id].on), traysFree = s => TRAYS[s.staff.guddu | 0] - served(s).length, onBook = s => Object.values(s.bazaar).reduce((a, k) => a + (k.owed || 0), 0);
  // In Ramzan the trays go out at night, and the school is closed by then. On Eid every shop is shut. On Chand raat they all work through.
  const LATER = { darzi: 6, hajjam: 5, station: 3, adda: 7 }, trayHour = (s, id) => fasts(s) ? LATER[id] : SHOPS[id].h, works = (s, id, dow = dayOf(s)) => { const m = holyOf(s); return azhaOf(s) ? false : !m ? dow < SHOPS[id].days : m.id !== 'eid' && id in LATER && (m.id === 'chand' || dow < SHOPS[id].days); };
  const trayFor = (s, id, L) => ({ id, n: inTray(s, id), t: (trayHour(s, id) + .3) / L });
  // the trays of one day: of the day that is running, or of the next one
  const trays = (s, e = s.next && s.next.event) => 'seed' in s ? s.trays || [] : s.plan.even || s.stay > 1 ? [] : s.stay ? degTrays(s, hoursOf(s, e).length) : [...(!s.bazaar || !s.staff.guddu ? [] : served(s).filter(id => works(s, id)).map(id => trayFor(s, id, hoursOf(s, e).length))), ...campTrays(s, hoursOf(s, e).length), ...degTrays(s, hoursOf(s, e).length)].sort((a, b) => a.t - b.t);
  // Say yes or no to a shop. While open, a tray that has not gone out yet is made ready or left out at once.
  function setTray(s, id, yes) {
    const k = s.bazaar[id]; if (!k || !!k.on === !!yes || yes && (k.back > s.day || traysFree(s) < 1)) return false; k.on = yes ? 1 : 0; k.fresh = 0; if (yes) k.bad = 0;
    if (s.run) { const c = s.run.ctx, p = s.run.p || 0, L = hoursOf(c, c.event).length, T = (c.trays || []).filter(r => r.id !== id || r.t <= p), r = trayFor(s, id, L); if (yes && r.t > p && works(c, id, c.dow) && !T.some(x => x.id === id)) T.push(r); c.trays = T.sort((a, b) => a.t - b.t); }
    return true;
  }
  // After a day: what each shop thought of it, what goes in the khata, and who else has heard. res.trays is what really went out.
  function bookTrays(s, res, dow, rate = 0) {
    const out = { cups: 0, worth: 0, more: [], full: [], left: [], asks: '', paid: 0 };
    for (const r of res.trays || []) {
      if (r.id === 'camp' || r.id === 'shadi') continue; const k = s.bazaar[r.id]; out.cups += r.n; const w = Math.round(r.worth * (rate || 1)); out.worth += w; k.owed = (k.owed || 0) + w; k.cups = (k.cups | 0) + r.n; if (rate) continue; // the crew alone keeps things as they are
      k.last = { day: s.day, n: r.n, of: r.of, mood: r.mood, cup: r.cup, price: r.price }; const good = r.n === r.of && r.mood >= PLEASED, bad = r.n < r.of / 2 || r.mood < CROSS;
      k.bad = bad ? (k.bad | 0) + 1 : 0; if (good) { k.good = (k.good | 0) + 1; if (k.good % STEADY === 0 && (k.more | 0) < most(r.id)) { k.more = Math.min(most(r.id), (k.more | 0) + Math.ceil(most(r.id) / 4)); out.more.push(r.id); if (k.more === most(r.id)) { s.rep = clamp(s.rep + HANGS, .5, 5); out.full.push(r.id); } } }
      if (k.bad > 1) { k.on = 0; k.bad = 0; k.back = s.day + 1 + SULK; out.left.push(r.id); }
    }
    if (dow === PAYDAY) { for (const id in s.bazaar) { out.paid += s.bazaar[id].owed || 0; s.bazaar[id].owed = 0; } s.cash += out.paid; s.total += out.paid; } return out;
  }
  // one new shop a day at most
  function newShop(s) {
    for (const k of Object.values(s.bazaar)) if (k.back && k.back <= s.day + 1) { k.back = 0; k.fresh = 1; } // they give you another try
    if (s.ch < 2 || !s.staff.guddu || s.asked === s.day) return ''; const id = Object.keys(SHOPS).find(id => !s.bazaar[id] && s.rep >= SHOPS[id].rep); if (!id) return '';
    s.bazaar[id] = { on: 0, fresh: 1, more: 0, good: 0, bad: 0, owed: 0, cups: 0 }; s.asked = s.day; return id;
  }

  const OPENS = {
    staff: { bashir: [1, 2, 3], nasreen: [1, 2, 3], guddu: [1, 2, 3] },
    up: { lights: [1], tandoor: [2], hall: [3], slate: [1, 2], roof: [1], paint: [1], sign: [1, 2, 3], charpai: [1, 2, 3], samovar: [2], store: [2], radio: [1], tarp: [1], churn: [1], fridge: [2, 3], tv: [2], parking: [3] },
    dish: { rusk: 1, nimbu: 1, qehwa: 2, pakora: 1, samosa: 2, kabab: 3 },
    spice: { elaichi: 1, adrak: 1, pudina: 1, gur: 1, dalcheeni: 2, malai: 2, zafran: 3 },
  };
  // ---- a new dhaba starts bare. The street, the close-up and some of what is for sale arrive as more people hear of it.
  // A step needs both: days you have opened and closed yourself (AFTER) and people served (ARRIVE). Both only grow, so nothing that has arrived goes away again.
  // floor: what an older save had reached already.
  const ARRIVE = [0, 60, 200, 350, 550, 800, 1100], AFTER = [0, 3, 6, 9, 12, 15, 18], WHOLE = ARRIVE.length - 1, daysDone = s => (s.planned | 0) - (s.skim | 0) - (s.phase === 'day' ? 1 : 0);
  const arrived = s => !s.bare ? WHOLE : Math.max(s.ch > 1 ? 4 : 0, s.floor | 0, ARRIVE.reduce((a, n, i) => s.served >= n && daysDone(s) >= AFTER[i] ? i : a, 0));
  // Anything not named here is for sale from the first day. Later chapters have their own list below.
  const COMES = { up: { radio: 1, lights: 3, tarp: 3, churn: 3, roof: 4, paint: 4 }, staff: { nasreen: 2, guddu: 2 }, dish: { rusk: 1, nimbu: 2, pakora: 2 }, spice: { adrak: 1, pudina: 3, gur: 3 }, deco: 3 };
  // 0 when it has arrived, is owned already or is being saved up for; otherwise the step it comes with
  const notYet = (s, kind, id) => { const n = kind === 'deco' ? COMES.deco : (COMES[kind] || {})[id] || 0; return n > arrived(s) && !(s[{ up: 'up', staff: 'staff', dish: 'know', spice: 'spice' }[kind]] || {})[id] && !(s.pot && s.pot.kind === kind && s.pot.id === id) && s.breaking !== kind + id ? n : 0; };
  const opens = (kind, id, level = 0) => kind === 'deco' ? DECOR[id].ch || 1 : kind === 'dish' || kind === 'spice' ? OPENS[kind][id] : OPENS[kind][id][Math.min(level, OPENS[kind][id].length - 1)];
  // 0 when it can be bought now, otherwise the chapter it waits for
  const waits = (s, kind, id) => { if (kind === 'road' || kind === 'neki') return 0; const c = opens(kind, id, kind === 'staff' ? s.staff[id] | 0 : kind === 'up' ? s.up[id] | 0 : 0); return c > s.ch ? c : 0; };
  const steps = s => s.ch < CHAPTERS.length ? CHAPTERS[s.ch - 1].goals.map(([name, need, have]) => ({ name, need, have: have(s), done: have(s) >= need - 1e-9 })) : (p => [{ name: 'Money', need: roadCost(s) || p.cost, have: roadMoney(s), done: roadMoney(s) >= (roadCost(s) || p.cost) }, { name: 'Reputation', need: p.rep, have: s.rep, done: s.rep >= p.rep }])(ROAD[Math.min(s.road.n, ROAD.length - 1)]);
  const ready = s => s.ch < CHAPTERS.length && steps(s).every(x => x.done);
  const canWin = s => canPay(s) && s.road.n === ROAD.length - 1;
  function advance(s) { if (!ready(s)) return false; s.ch++; jot(s, 'ch.' + s.ch); const g = CHAPTERS[s.ch - 1].gift; if (g) gift(s, g); return true; }
  // saves from before there were chapters start in the latest one they have bought anything from
  function reached(s) { let c = 1; for (const kind of ['staff', 'up']) for (const id in OPENS[kind]) for (let l = 0; l < (s[kind][id] | 0); l++) c = Math.max(c, opens(kind, id, l)); for (const id in OPENS.dish) if (s.know[id]) c = Math.max(c, OPENS.dish[id]); for (const id in OPENS.spice) if (s.spice[id]) c = Math.max(c, OPENS.spice[id]); return c; }

  // ---- decorations. A kind has one or two places it can go; base is what is there when nothing else is.
  const KINDS = {
    wall: { name: 'Walls', spots: ['wall'], base: 'feroza' }, front: { name: 'Counter', spots: ['front'], base: 'patti' }, lights: { name: 'Lights', spots: ['lights'], base: 'bulbs' },
    pic: { name: 'Pictures', spots: ['picL', 'picR'] }, hang: { name: 'Hanging', spots: ['hangL', 'hangR'] }, pot: { name: 'In front', spots: ['potL', 'potR'] },
    seat: { name: 'Charpai', spots: ['seat'], base: 'sada', need: s => !!s.up.charpai, how: 'Buy charpais first' }, roof: { name: 'Roof', spots: ['roof'] }, keep: { name: 'Keepsakes', spots: ['keepL', 'keepR'] },
  };
  // r is raunaq, the life it brings to the place. earn: given for something you did, never sold.
  const DECOR = {
    feroza: { kind: 'wall', name: 'Feroza tiles', r: 0 }, gulabi: { kind: 'wall', name: 'Gulabi paint', cost: 900, r: 1 }, basanti: { kind: 'wall', name: 'Basanti paint', cost: 900, r: 1 }, multani: { kind: 'wall', name: 'Multani tiles', cost: 4500, r: 3, ch: 2 }, sheesh: { kind: 'wall', name: 'Sheesh mahal', cost: 18000, r: 5, ch: 3 },
    patti: { kind: 'front', name: 'Phool patti', r: 0 }, ajrak: { kind: 'front', name: 'Ajrak', cost: 1200, r: 1 }, phulkari: { kind: 'front', name: 'Phulkari', cost: 2400, r: 2, ch: 2 }, chamak: { kind: 'front', name: 'Chamak patti', cost: 7500, r: 4, ch: 3 },
    bulbs: { kind: 'lights', name: 'Coloured bulbs', r: 0 }, laltain: { kind: 'lights', name: 'Laltain', cost: 1100, r: 1 }, jhalar: { kind: 'lights', name: 'Fairy lights', cost: 2800, r: 2, ch: 2 }, neon: { kind: 'lights', name: 'Neon chai', cost: 8000, r: 4, ch: 3 },
    ghari: { kind: 'pic', name: 'Purani ghari', cost: 400, r: 1 }, pahar: { kind: 'pic', name: 'Hunza poster', cost: 600, r: 1 }, sheesha: { kind: 'pic', name: 'Sheesha', cost: 1400, r: 2 }, tasveer: { kind: 'pic', name: 'Truck painting', cost: 3000, r: 3, ch: 2 },
    note: { kind: 'pic', name: 'Pehla note', r: 2, earn: 'Start chapter 2' }, photo: { kind: 'pic', name: 'Thank-you photo', r: 2, earn: 'Help a stranded family' },
    chabi: { kind: 'hang', name: 'Lahore ki chabi', r: 3, earn: 'Pay the pagri in Lahore' }, parandi: { kind: 'hang', name: 'Parandi', cost: 300, r: 1 }, ghungru: { kind: 'hang', name: 'Ghungru', cost: 700, r: 1 }, tota: { kind: 'hang', name: 'Mithu the parrot', cost: 3500, r: 3, ch: 2 },
    genda: { kind: 'pot', name: 'Genda', cost: 350, r: 1 }, money: { kind: 'pot', name: 'Money plant', cost: 550, r: 1 }, gulab: { kind: 'pot', name: 'Gulab', cost: 1500, r: 2, ch: 2 }, matka: { kind: 'pot', name: 'Painted matka', cost: 3200, r: 3, ch: 3 }, billi: { kind: 'pot', name: 'Rani the cat', r: 3, earn: 'Reach 3.5 stars', done: s => s.rep >= 3.5 },
    sada: { kind: 'seat', name: 'Sada', r: 0 }, khes: { kind: 'seat', name: 'Neela khes', cost: 700, r: 1 }, ralli: { kind: 'seat', name: 'Ralli quilt', cost: 2600, r: 2, ch: 2 }, takiya: { kind: 'seat', name: 'Gao takiya', cost: 6000, r: 3, ch: 3 },
    patang: { kind: 'roof', name: 'Patang', cost: 450, r: 1 }, jhandi: { kind: 'roof', name: 'Jhandiyan', cost: 900, r: 1 }, kabootar: { kind: 'roof', name: 'Kabootar', cost: 3800, r: 3, ch: 2 }, taj: { kind: 'roof', name: 'Truck ka taj', r: 4, earn: 'Start chapter 3' },
    sona: { kind: 'keep', name: 'Sone ka cup', r: 3, earn: 'Serve 1,000 people', done: s => s.served >= 1000 }, gaind: { kind: 'keep', name: 'Match ball', r: 2, earn: 'Serve 90 people on a cricket night', done: (s, c, n) => c && c.event === 'cricket' && n >= 90 }, khilona: { kind: 'keep', name: 'Toy truck', r: 2, earn: 'Serve 90 people from a truck convoy', done: (s, c, n) => c && c.event === 'convoy' && n >= 90 },
    chainak: { kind: 'keep', name: 'Painted chainak', r: 3, earn: 'Hear Ustaad Yaqub’s story to the end' },
    billa: { kind: 'hang', name: 'Railway ka billa', r: 2, earn: 'Hear Bashir Chacha’s story to the end' }, iqra: { kind: 'pic', name: 'Iqra in white', r: 2, earn: 'Hear Nasreen Apa’s story to the end' }, topi: { kind: 'hang', name: 'Barhween khilari ki topi', r: 2, earn: 'Hear Guddu’s story to the end' },
    ketli: { kind: 'keep', name: 'Dada ki ketli', r: 3, earn: 'Answer every page of Dada’s copy' },
    parcham: { kind: 'keep', name: 'Chhota parcham', r: 2, earn: 'Raise the flag at your dhaba on 14 August' }, loot: { kind: 'pic', name: 'Looti hui guddi', r: 2, earn: 'Cut a kite at Basant' }, charkhi: { kind: 'keep', name: 'Ustaad ki charkhi', r: 3, earn: 'Cut all six rivals at Basant' },
    haar: { kind: 'hang', name: 'Bakray ka haar', r: 2, earn: 'Share the meat of your own bakra at Bari Eid' }, sehra: { kind: 'hang', name: 'Dulhay ka sehra', r: 2, earn: 'Serve the chai at a wedding: mehndi, barat and walima' }, bakra: { kind: 'pot', name: 'Your own bakra', r: 3, earn: 'Keep the bakra you bought' },
    thali: { kind: 'keep', name: 'Bara Maah ki thali', r: 4, earn: 'Earn a star for the dish of every season', done: s => Object.values(MAUSAM).every(k => stars(s, k) > 0) },
    kitaab: { kind: 'keep', name: 'Recipe kitaab', r: 2, earn: 'Find 3 famous recipes', done: s => Object.keys(s.combos).length >= 3 }, trophy: { kind: 'keep', name: 'Best dhaba trophy', r: 5, earn: 'Reach 4.6 stars', done: s => s.rep >= 4.6 },
  };
  const FULL = 25, RAUNAQ = .1; // this much raunaq is as good as it gets, and brings this many more people
  const inSpot = (s, spot) => s.deco.at[spot] || Object.values(KINDS).find(k => k.spots.includes(spot)).base || null;
  const raunaq = s => Object.values(s.deco.at).reduce((a, id) => a + (id ? DECOR[id].r : 0), 0);
  const crowd = points => 1 + RAUNAQ * Math.min(1, points / FULL);
  // Put something in a spot, or take it away with null. One of each: moving it to the other side empties the first.
  function place(s, spot, id) { for (const k in s.deco.at) if (id && s.deco.at[k] === id) delete s.deco.at[k]; if (id && id !== KINDS[DECOR[id].kind].base) s.deco.at[spot] = id; else delete s.deco.at[spot]; }
  const ownsDeco = (s, id) => !!s.deco.own[id] || KINDS[DECOR[id].kind].base === id;
  function buyDeco(s, id, spot) { const d = DECOR[id], cost = decoCost(s, id); if (!d.cost || s.deco.own[id] || s.cash < cost || waits(s, 'deco', id) || notYet(s, 'deco', id)) return false; s.cash -= cost; s.deco.own[id] = 1; place(s, spot, id); jot(s, 'deco.' + id); return true; }
  // A present goes straight up where it can be seen, if one of its spots is free. True if it did.
  function gift(s, id) { s.deco.own[id] = 1; const at = KINDS[DECOR[id].kind].spots.find(k => !s.deco.at[k]); if (at && !Object.values(s.deco.at).includes(id)) place(s, at, id); return Object.values(s.deco.at).includes(id); }
  // Things given for what you have done. Returns anything new, and whether it is up already.
  function award(s, c, n) { const got = []; for (const id in DECOR) { const d = DECOR[id]; if (d.done && !s.deco.own[id] && d.done(s, c, n)) { got.push([d.name, gift(s, id)]); jot(s, 'gift.' + id); } } return got; }
  const DAYLEN = [5, 5, 5, 5, 5, 5, 6, 8, 12, 15, 20, 30, 45, 60, 90, 120, 150, 180, 210, 240];
  const dayLen = planned => DAYLEN[Math.min(planned, DAYLEN.length - 1)] * MIN;
  // a day that is already running, squeezed into a minute (for the practice dhaba)
  const hurry = (s, now) => { if (!s.run) return; const p = clamp((now - s.run.start) / (s.run.end - s.run.start), 0, 1); s.run.start = now - p * MIN; s.run.end = s.run.start + MIN; };
  const shiftLen = planned => Math.max(2 * HOUR, dayLen(planned));
  const AWAY = 8 * HOUR, maxShifts = planned => Math.max(1, Math.floor(AWAY / shiftLen(planned))); // after this everyone goes home to rest

  // A bare stall nobody knows starts with few stars, and its name travels slowly: until enough people have had your chai, one day can only add so much.
  // SWELL: [people served, the most one day adds until then]. Bad cups lose stars as fast as ever.
  const START = 1.5, SWELL = [[150, .1], [400, .15]], swell = s => 'seed' in s ? s.swell || .25 : (SWELL.find(x => (s.served || 0) < x[0]) || [0, .25])[1];
  const held = (s, d) => swell(s) < .25 ? Math.min(swell(s), d) : d;
  const fresh = () => ({
    v: 2, day: 1, planned: 0, cash: 1500, rep: START, floor: 0, built: 1, slated: 1, phase: 'plan', staff: {}, up: {}, book: {}, hands: {}, pot: null, baba: 0, ch: 1, bare: 1, told: 0, name: 'CHAI DHABA', deco: { own: {}, at: {} }, hung: 1, wire: 'lights', road: { n: 0, at: null, day: 0, lakh: 1 },
    plan: { ask: 'fair', auto: true, matka: 0, give: 0, roof: 0, camp: 0, share: 0, stall: 0, baja: 0, deg: 0, dega: 1, recipe: [3, 3, 2], brew: 1, masala: [], sweet: 'sugar', style: { paratha: 'sada', lassi: 'meethi', naan: 'roghni' }, mix: plainMix(), price: { chai: 50, pink: 130, paratha: 90, lassi: 110, rusk: 40, nimbu: 85, qehwa: 80, pakora: 90, samosa: 95, kabab: 260, naan: 90, iftari: 150, sewaiyan: 105, tikka: 120, kandi: 95, halwa: 130, saag: 130, tarbooz: 75, falsa: 135, bhutta: 90 }, qty: { chai: 35, pink: 10, paratha: 15, lassi: 15, rusk: 10, nimbu: 10, qehwa: 10, pakora: 10, samosa: 10, kabab: 10, naan: 10, iftari: 20, sewaiyan: 20, tikka: 20, kandi: 15, halwa: 15, saag: 15, tarbooz: 15, falsa: 15, bhutta: 15 }, off: {} },
    next: { weather: 'clear', sky: 'clear', event: null, odds: 100 }, know: {}, spare: 0, iced: 0, snacked: 0, thirst: null, pantry: { ...zero(GOODS), patti: 150, sugar: 160, elaichi: 100 }, market: Object.fromEntries(Object.keys(GOODS).map(g => [g, 1])), spice: { elaichi: 1 }, combos: {}, khata: {}, bazaar: {}, asked: 0, mandi: null, week: 1, year: 1, moon: 1, gave: 0, eidi: null, cuts: {}, pecha: null, bakra: null, pet: null, lent: 0, shadi: null, weds: 0, azadi: null, neki: null, kam: null, diary: { from: 1, days: [], best: null, jots: [], seen: 0 }, hazri: { told: 0, asked: 0, wish: null }, buff: null, owed: 0,
    run: null, last: null, away: null,
    seen: 0, savedAt: 0, won: 0, sound: true, music: true, chan: '', quick: false, warn: 15, total: 0, served: 0,
  });

  // forecast.weather is what the player sees, forecast.sky is what arrives
  const FIRST = [['clear', null], ['rain', null], ['clear', 'convoy'], ['fog', null], ['heat', null], ['clear', 'cricket']];
  // nobody gets married in Ramzan, and on Eid the truckers are at home
  const fits4 = (day, e) => { const m = day && holyAt(day); const t = day && tyoharAt(day), w = day && shadiAt(day); if (w && w.n === 2) return 'shaadi'; if (day && e === 'shaadi' && !(m && m.id === 'eid' && m.n > 1)) return null; if (t && (t.id === 'mandi' ? e === 'shaadi' : e !== 'bijli' && e !== 'cricket')) return null; return m && (e === 'shaadi' && (m.id !== 'eid' || m.n < 2) || m.id === 'eid' && (e === 'convoy' || e === 'petrol')) ? null : e; };
  function roll(planned, last, radio, R = Math.random, day = 0) {
    const odds = k => day ? YEAR[seasonAt(day)].w[k] : WEATHER[k].w, pick = no => {
      let ks = Object.keys(WEATHER).filter(k => k !== no), x = R() * ks.reduce((a, k) => a + odds(k), 0);
      for (const k of ks) if ((x -= odds(k)) < 0) return k;
      return 'clear';
    };
    if (planned < FIRST.length) return { weather: FIRST[planned][0], sky: FIRST[planned][0], event: FIRST[planned][1], odds: 100 };
    const weather = pick(R() < .6 ? last : null);
    const event = fits4(day, R() < .42 ? Object.keys(EVENT)[Math.floor(R() * 5)] : null);
    if (day && kitesAt(day)) return { weather: 'clear', sky: 'clear', event, odds: 100 }; // the whole town would hold up the sky if it had to
    return { weather, sky: radio || R() < .8 ? weather : pick(weather), event, odds: 80 };
  }

  // Old saves (v1) keep their money, name, staff and upgrades. A day that was running is handed back to be planned again.
  function upgrade(o) {
    const f = fresh(), n = { ...f, ...o, v: 2, plan: { ...f.plan, ...o.plan, price: { ...f.plan.price, ...o.plan.price }, qty: { ...f.plan.qty, ...o.plan.qty }, style: { ...f.plan.style, ...o.plan.style } } };
    if (o.v === 1) { if (n.run) { n.cash += Math.max(0, (n.run.ctx.cost | 0) - n.run.paid); n.planned--; n.run = null; } n.phase = 'plan'; n.last = null; n.away = null; n.news = true; }
    if (o.v === 2 && !('pot' in o) && o.planned > 2) n.news = 'pot';
    // he was in the yard of a dhaba this old before he ever introduced himself: he goes on cooking until there is an answer
    if (!('baba' in o)) n.baba = (o.day || 1) >= FIRSTDISH ? 3 : 0;
    // what had arrived by the old count of people served stays arrived. The slate used to stand out front without being bought: a dhaba past its first chapter keeps it
    if (!('floor' in o)) { n.floor = [0, 20, 90, 150, 240, 400, 650].reduce((a, t, i) => (o.served || 0) >= t ? i : a, 0); if ((o.ch || 1) > 1) n.up = { ...n.up, slate: 1 }; else if (o.planned && n.floor && !n.news) n.news = 'slate'; }
    // a dhaba still in its first chapter from before there was a bare start: the street fills up again as it goes, and nothing bought is lost
    if (!('bare' in o)) { n.bare = (o.ch || 1) > 1 ? 0 : 1; n.told = arrived(n); if (n.bare && o.planned && !n.news && n.told < WHOLE) n.news = 'bare'; }
    // a dhaba from before there were stars has had plenty of practice already: a careful guess from how many it has served
    if (!o.hands) { n.hands = {}; if (o.v === 2 && o.planned > 2) { for (const k in ITEMS) if (has(n, k)) n.hands[k] = Math.round((n.served | 0) * (k === 'chai' ? .4 : .07)); n.news = [n.news === 'pot' && 'pot', Object.keys(starList(n)).length && 'stars'].filter(Boolean).join('+') || n.news; } }
    if (n.pot && !potCost(n)) { n.cash += n.pot.in; n.pot = null; }
    if (o.v === 2 && !o.plan.mix && o.planned) n.news = 'mix'; n.plan.mix = fullMix(o.plan.mix);
    // plans from before the price board keep the prices and amounts the player had set
    if (!o.plan.ask) { n.plan.ask = 'own'; n.plan.auto = false; if (o.planned && o.v === 2) n.news = 'ask'; }
    // recipes noted down before a part existed get the level that suits that kind of day
    for (const key in n.book) { const d = n.book[key].dishes; for (const k in d) if (MIX[k] && d[k].mix.length < MIX[k].parts.length) d[k].mix = fullMix({ [k]: d[k].mix }, key)[k]; }
    // plans saved before the newer dishes existed
    const f0 = p => { if (p.qty) { p.qty = { ...zero(ITEMS), ...p.qty }; p.price = { ...f.plan.price, ...p.price }; p.off = p.off || {}; } if (p.mix) { p.style = { ...f.plan.style, ...p.style }; for (const k in MIX) p.mix[k] = p.mix[k] || plainMix()[k]; } };
    // early v2 saves held gur as a spice
    const fix = p => { f0(p); if (p.masala && !p.sweet) { p.sweet = p.masala.includes('gur') ? 'gur' : 'sugar'; p.masala = p.masala.filter(m => m !== 'gur'); } return p; };
    n.pantry = { ...f.pantry, ...n.pantry }; n.market = { ...f.market, ...n.market }; if (n.up.store) n.market.bulk = bulkOf(n); if (o.plan.masala && !o.plan.sweet) delete n.plan.sweet; fix(n.plan); Object.values(n.book).forEach(fix);
    if (n.last) { fix(n.last.plan); n.last.plan.mix = n.last.plan.mix || plainMix(); } if (n.run) { fix(n.run.ctx.plan); for (const x of n.run.ctx.turns || []) if (x.plan.mix) for (const k in MIX) { x.plan.mix[k] = x.plan.mix[k] || plainMix()[k]; x.plan.style = { ...f.plan.style, ...x.plan.style }; } if (n.run.ctx.market) n.run.ctx.market = { ...f.market, ...n.run.ctx.market };
      // a day opened before mid-day restocking existed: whatever was bought since then reaches the kitchen now
      if (!n.run.ctx.stock) { const c = n.run.ctx, now = clamp((Date.now() - n.run.start) / (n.run.end - n.run.start), 0, 1); c.stock = needs(c, c.plan); c.adds = Object.keys(GOODS).map(g => ({ t: now, g, q: n.pantry[g] - c.stock[g] })).filter(a => a.q > 0); } n.run.ctx.stock = { ...zero(GOODS), ...n.run.ctx.stock }; n.next = { ...n.next, weather: n.run.ctx.sky, sky: n.run.ctx.sky, event: n.run.ctx.event, odds: 100 }; }
    // Before every ingredient was real stock, atta held the ghee and besan the oil. A day that is open finishes that way (plan.lg), and close() splits the pantry.
    if (!o.pantry || o.pantry.ghee === undefined) { if (n.run) n.run.ctx.plan.lg = 1; else modern(n); if (o.v === 2 && o.planned > 1) n.news = [n.news, 'goods'].filter(x => typeof x === 'string' && x).join('+'); }
    if (!o.ch) { n.ch = reached(n); for (let i = 1; i < n.ch; i++) n.deco.own[CHAPTERS[i].gift] = 1; award(n); if (o.planned && o.v === 2 && n.news !== 'ask') n.news = 'town'; }
    // the fridge used to hold any amount
    if (o.spare === undefined) { n.spare = 0; if (n.up.fridge && o.planned) { if (!n.run) useSpare(n); n.news = n.news || 'cold'; } }
    // the big fridge used to make no ice. Whoever has one finds the tray full, or fills it tonight if the dhaba is open.
    if (o.iced === undefined) { n.iced = 0; if (!n.run) makeIce(n); }
    // Lahore used to be one big payment
    if (!o.road) { n.road = { n: o.won ? ROAD.length : 0, at: o.won ? 'shahdara' : null, day: 0 }; if (n.ch === CHAPTERS.length && !o.won && o.planned) n.news = n.news || 'road'; }
    // Lahore costs more than it used to. Whoever has seen the old price pays the old price.
    if (!o.road || !o.road.lakh) n.road = { ...n.road, lakh: 1, ...(n.ch === CHAPTERS.length && !o.won && { old: 1 }) };
    // the wire from next door used to be free, and ran everything
    if (!o.wire) { n.wire = 'lights'; if (o.planned && o.v === 2) n.news = n.news || 'wire'; }
    if (!o.khata) n.khata = {}; if (!o.bazaar) { n.bazaar = {}; n.asked = 0; }
    // the town used to have no week. What the bazaar takes off a Sunday comes with the next new prices.
    // it used to have no seasons either. A forecast that cannot come at this time of the year is changed.
    if (!o.year) { n.year = 1; if (!n.run) { n.market.off = offs(n); const w = YEAR[seasonAt(n.day)].w; if (n.next && n.planned > FIRST.length) for (const k of ['sky', 'weather']) if (!w[n.next[k]]) n.next[k] = 'clear'; } if (o.planned > 1 && o.v === 2) n.news = n.news || 'year'; }
    if (!o.moon) { n.moon = 1; n.gave = 0; n.eidi = null; if (!n.run && n.next) n.next.event = fits4(n.day, n.next.event); }
    if (!o.cuts) { n.cuts = {}; n.pecha = null; if (!n.run && n.next && kitesAt(n.day)) n.next = { ...n.next, weather: 'clear', sky: 'clear', event: fits4(n.day, n.next.event), odds: 100 }; }
    if (!('bakra' in o)) { n.bakra = n.pet = null; n.lent = 0; if (!n.run && n.next && bakraAt(n.day)) n.next = { ...n.next, event: fits4(n.day, n.next.event) }; }
    if (!('dada' in o)) n.dada = null; if (!('neki' in o)) n.neki = null;
    if (!('azadi' in o)) { n.azadi = null; if (!n.run && n.next && n.plan && azadiOf(n)) n.next = { ...n.next, event: fits4(n.day, n.next.event) }; }
    if (!('weds' in o)) { n.shadi = null; n.weds = 0; if (!n.run && n.next && n.planned > FIRST.length) n.next = { ...n.next, event: fits4(n.day, n.next.event) }; }
    // the crew used to have no register. Whoever is on the payroll has been here for some days already
    if (!o.hazri) { n.hazri = { told: 0, asked: Math.max(0, n.planned - 3), wish: null }; for (const id in LIFE) if (n.staff[id]) n.hazri[id] = { ...NOBODY, had: [], n: Math.min(TOLD[1], Math.max(1, n.planned - 1)) }; }
    // the roznamcha begins on the last day that can still be written down
    if (!o.diary) { const l = n.last && n.last.day === n.day - 1 && n.last.net !== undefined ? n.last : null; n.diary = { from: l ? l.day : n.day, days: [], best: null, jots: [], seen: weekNo(n.day) }; if (l) writeDay(n, pageOfDay(l)); }
    if (!o.week) { n.week = 1; if (!n.run) n.market.off = offs(n); if (o.planned > 1 && o.v === 2) n.news = n.news || 'week'; }
    // presents used to wait in a list until someone hung them up
    if (!o.hung) { for (const id of ['photo', ...Object.keys(DECOR)]) if (DECOR[id].earn && n.deco.own[id] && !Object.values(n.deco.at).includes(id)) gift(n, id); n.hung = 1; }
    // the tin roof and the paint used to arrive by themselves at the fourth step. A dhaba that had them keeps them
    if (!('built' in o) && arrived(n) >= 4) n.up = { ...n.up, roof: 1, paint: 1 };
    // the one slate used to stand out by the road. A dhaba past its first chapter keeps it there, as the big one; before that it is the small one on the counter
    if (!('slated' in o) && n.ch > 1 && n.up.slate) n.up = { ...n.up, slate: 2 };
    // the strips of packets were only a picture once. A dhaba that had them is told they are for sale now
    if (!('snacked' in o)) { n.snacked = 0; if (o.planned && !n.news && arrived(n) >= 1) n.news = 'snacks'; }
    if (n.mandi) n.mandi = { ...f.market, ...n.mandi };
    return n;
  }
  // What goes into one serving, as { good: units }, and what else it costs
  const used0 = (k, plan) => k === 'chai' ? { milk: plan.recipe[0], patti: plan.recipe[1], [plan.sweet]: plan.recipe[2] } : plan.mix ? parts(k, plan).reduce((o, p, i) => { if (p.g) o[p.g] = p.q[plan.mix[k][i] - 1]; return o; }, { ...ITEMS[k].uses }) : ITEMS[k].uses;
  function uses(k, plan) { return ITEMS[k].made ? { [k]: 1 } : recipeOf(k, plan); }
  // the same, except for what is made the night before: this is what goes into making one
  function recipeOf(k, plan) {
    if (plan.lg) return used0(k, plan); if (k === 'chai') { const o = used0(k, plan); for (const m of plan.masala) o[m] = 1; return o; }
    const o = { ...ITEMS[k].needs }; parts(k, plan).forEach((p, i) => { const g = p.b || p.g; if (g) o[g] = (o[g] || 0) + (p.m || p.q)[plan.mix[k][i] - 1]; }); return o;
  }
  const extra = (k, plan) => !plan.lg ? ITEMS[k].gas + (ITEMS[k].share || 0) : ITEMS[k].extra + (k === 'chai' ? plan.masala.reduce((a, m) => a + SPICE[m].extra, 0) : (STYLES[k] ? STYLES[k][plan.style[k]].extra : 0) + (plan.mix ? parts(k, plan).reduce((a, p, i) => a + (p.c ? p.c[plan.mix[k][i] - 1] : 0), 0) : 0));
  // every good a dish can ask for, in the kinds this dhaba can make
  const goodsOf = (s, k) => { if (k === 'chai') return ['milk', 'patti', 'sugar', ...Object.keys(SPICE).filter(m => s.spice[m])]; const o = new Set(Object.keys(ITEMS[k].needs || {})), f = MIX[k].fill || {}; for (const st of STYLES[k] ? Object.keys(STYLES[k]).filter(x => !STYLES[k][x].need || STYLES[k][x].need(s)) : ['']) for (const p of [...MIX[k].parts.map(p => p.alt && p.alt[st] || p), ...(f[st] ? [f[st]] : [])]) if (p.b || p.g) o.add(p.b || p.g); return [...o]; };
  // the same plan with some goods missing: no spice in the cup, no ice in the glass
  const strip = (plan, gone) => { const mix = {}; for (const k in plan.mix) mix[k] = ITEMS[k].made ? plan.mix[k] : plan.mix[k].map((v, i) => { const p = parts(k, plan)[i]; return p && gone.includes(p.b) ? 1 : v; }); return { ...plan, masala: plan.masala.filter(m => !gone.includes(m)), mix }; };
  const fairBase = (k, plan) => STYLES[k] ? STYLES[k][plan.style[k]].fair : ITEMS[k].fair;
  const BULK = .85, bulkOf = s => (s.up.store ? BULK : 1) * (s.road && s.road.n > 2 ? FORTWO : 1) * (s.dada && s.dada.kind < 0 ? QUIET : 1), wholesale = s => bulkOf(s) < 1 || offs(s) ? { bulk: bulkOf(s), ...(offs(s) && { off: offs(s) }) } : null; // a store room means buying wholesale
  const goodPrice = (g, market, lg) => (lg && GOODS[g].was || GOODS[g].base) / GOODS[g].unit * (market ? (market[g] || 1) * (market.bulk || 1) * (market.off && market.off[g] || 1) : 1); // for one unit
  const itemCost = (k, plan, market) => Object.entries(recipeOf(k, plan)).reduce((a, [g, n]) => a + n * goodPrice(g, market, plan.lg), extra(k, plan));
  // has: able to make it at all. on: able to, and it is on today's menu. s can be the whole game or one day's inputs.
  const has = (s, k) => k === 'chai' || (ITEMS[k].learn ? !!(s.know && s.know[k]) && (s.staff.nasreen | 0) >= (ITEMS[k].cook | 0) : k === 'paratha' ? !!s.staff.nasreen : k === 'pink' ? !!s.up.samovar : k === 'naan' ? !!s.up.tandoor && !!s.staff.nasreen : ITEMS[k].time ? dishOf(s) === k : ITEMS[k].feast ? ITEMS[k].feast === 'azha' ? !!azhaOf(s) : ITEMS[k].feast === 'eid' ? (holyOf(s) || {}).id === 'eid' : fasts(s) : k === 'kulfi' ? 'seed' in s ? !!s.frozen : (s.up.fridge | 0) > 1 : !!s.up.churn);
  const on = (s, k) => has(s, k) && (k === 'iftari' || !(s.plan.off && s.plan.off[k]));
  const menu = s => Object.keys(ITEMS).filter(k => on(s, k));
  // goods this dhaba has a use for. A dish that is learned brings its ingredients into the market and the pantry.
  // ---- snack packets: strips of nimko, paapar and biscuits hung up as at any khokha. The price is printed on the packet.
  // Some who are served put one in their pocket, whatever else they have, so it takes nothing from the other dishes.
  const SNACK = { price: 30, odds: { clear: .26, rain: .3, fog: .26, heat: .18, dust: .2 }, strips: 3 };
  const snacking = s => arrived(s) >= 1;
  // Whole strips to bring what hangs up to three, or more where they went fast last time, and only with money to spare
  function hangPlan(s, cash) {
    if (!snacking(s)) return { n: 0, cost: 0 }; const P = GOODS.packet.pack, want = Math.min(GOODS.packet.cap * (s.up.store ? 4 : 1), Math.max(SNACK.strips, Math.ceil((s.snacked | 0) * 1.3 / P)) * P), each = Math.ceil(P * goodPrice('packet', s.market));
    const n = Math.max(0, Math.min(Math.ceil((want - (s.pantry.packet || 0)) / P), Math.floor(cash / each))); return { n, cost: n * each };
  }
  // ---- thanda pani. On a hot day with nothing cold on the menu yet, ice keeps a matka of water cold for those who would have walked on.
  // How much to get is the player's bet: it melts by night whether anyone drank it or not, and more sent for at midday costs half as much again.
  const MATKA = { cups: 8, base: 160, noon: 1.5, max: 30 };
  const matkaDay = (s, sky) => sky === 'heat' && !on(s, 'lassi') && !on(s, 'nimbu');
  const blockPrice = (market, noon) => Math.round(MATKA.base * (market && market.barf || 1) * (noon ? MATKA.noon : 1) / 10) * 10;
  // the kitchen buys chai for those the ice should keep, so that they are not turned away for want of milk
  const forMatka = (s, n, plan = s.plan) => n && matkaDay(s, s.next.weather) ? { ...plan, qty: { ...plan.qty, chai: (plan.qty.chai | 0) + Math.min(n * MATKA.cups, Math.ceil((plan.qty.chai | 0) * .8)) } } : plan;
  function topUp(s) {
    if (!s.run || !matkaDay(s, s.run.ctx.sky)) return false; const cost = blockPrice(s.run.ctx.market, true); if (s.cash < cost) return false;
    s.cash -= cost; s.run.ice = (s.run.ice || 0) + cost; s.run.spent = (s.run.spent || 0) + cost; (s.run.ctx.matka = s.run.ctx.matka || []).push({ t: s.run.p || 0, n: MATKA.cups }); return true;
  }
  const OLD = ['milk', 'patti', 'sugar', 'gur', 'atta', 'dahi', 'besan', 'rusk', 'nimbu', 'qeema'], lgNow = s => !!(s.run && s.run.ctx.plan.lg), stocks = (s, g) => g === 'packet' ? snacking(s) : (!lgNow(s) || OLD.includes(g)) && Object.keys(ITEMS).some(k => has(s, k) && goodsOf(s, k).includes(g));
  const wanted = (w, e) => WEATHER[w].want.map((v, i) => clamp(v + (e ? EVENT[e].shift[i] : 0), 1, 5));
  const spiceLift = (plan, w, e) => flavours(plan).reduce((a, m) => a + SPICE[m].love[w] + (e && SPICE[m].love[e] || 0), comboOf(plan) || ownOf(plan) ? .04 : 0);
  // 1 is a very good cup. Spices and a slow brew can take it a little past that.
  const tasteOf = (plan, w, e, r = RULES) => { const want = wanted(w, e); return clamp(Math.exp(-plan.recipe.reduce((a, v, i) => a + (v - want[i]) ** 2, 0) / 8) * .9 + spiceLift(plan, w, e) + (r < 4 && plan.brew === 2 ? .07 : (r < 5 ? OLDBREW : BREW)[plan.brew].taste), 0, 1.15); };
  const wages = s => Object.entries(s.staff).reduce((a, [k, l]) => a + (l ? STAFF[k].wage[l - 1] : 0), 0);
  // Bus people take their chai as a parcel, so they come on top of what the dhaba can serve and nobody waits longer for them
  const parcels = (s, e) => busOf(s) || trainOf(s) ? total(hoursOf(s, e)) / total(hoursOf(s, e, false)) : 1, RAASTA = [2, 3, 10, 11], stopping = (s, h) => fasts(s) ? 1 + (RAASTA.includes(h) ? (busOf(s) ? SPOTS[busOf(s)].more : 0) + trainOf(s) : 0) : 1 + (busOf(s) && SPOTS[busOf(s)].hours.includes(h) ? SPOTS[busOf(s)].more : 0) + (EVENING.includes(h) ? trainOf(s) : 0); // in Ramzan buses stop for iftar and for sehri
  const able = (s, h) => fasts(s) ? stopping(s, h) * LAID[h] : stopping(s, h);
  const capacity = (s, e, brew = 1) => Math.round((five(s) ? BREW : OLDBREW)[brew].cap * (55 + [0, 45, 100, 170][s.staff.bashir | 0] * effort(s, 'bashir') + [0, 20, 45, 80][s.staff.guddu | 0] * effort(s, 'guddu')) * (s.up.hall ? 1.25 : 1) * (e && EVENT[e].cap || 1) * longer(s, e) * (s.fest ? HELP : 1) * glad(s) * parcels(s, e) * (roofOf(s) === 2 ? LADDER : 1) * (byHeart(s) ? 1 + BACK : 1));
  const foodCap = (s, e) => Math.round([0, 40, 90, 160][s.staff.nasreen | 0] * effort(s, 'nasreen') * (s.up.tandoor ? 1.25 : 1) * longer(s, e));
  // What part of its people each hour of the day brings. With lamps in the yard two more hours follow after dark, unless the power is out.
  const HOURS = [1.15, 1.35, 1, .75, .65, .75, .95, 1.15, 1.25, 1], LATE = [.6, .7, .7, .6, .6, .8, 1.2, 1.7, 1.8, 1.3], lit = (s, e) => !!s.up.lights && e !== 'bijli', total = H => H.reduce((a, b) => a + b);
  // ---- bijli. Until the dhaba has its own meter the shop next door lends a wire: so much a day for each thing on it, and only two at once.
  // The fridge always stays on, so with a TV as well the lights and the TV take turns (s.wire is the one that is on). Lanterns burn oil, and the radio runs on cells.
  const WIRE = { each: 50, holds: 2 }, BILL = 20, DUSK = .5, wired = s => !s.bare || arrived(s) >= 3, lamps = s => 'seed' in s ? !!s.lamp : !!s.up.lights || s.deco.at.lights !== 'laltain' && wired(s);
  const plugs = s => [...(lamps(s) ? ['lights'] : []), ...(s.up.fridge ? ['fridge'] : []), ...(s.up.tv ? ['tv'] : [])];
  const rests = s => eleven(s) && !s.up.lights && plugs(s).length > WIRE.holds ? s.wire === 'tv' ? 'lights' : 'tv' : '';
  const bijli = (s, e) => eleven(s) && e !== 'bijli' ? (plugs(s).length - (rests(s) ? 1 : 0)) * (s.up.lights ? BILL : WIRE.each) : 0;
  // Without lights half of the evening crowd drives on, except on a match night, when they come for the glow of the TV
  const dim = (s, e) => rests(s) === 'lights' && e !== 'bijli' && e !== 'cricket', dusk = (s, e, h) => dim(s, e) && h > 6 ? DUSK : 1;
  const plainHours = (s, e) => { const H = e && EVENT[e].late ? LATE : HOURS; return lit(s, e) ? [...H, 1.15, .95] : H.map((v, h) => v * dusk(s, e, h)); };
  // A match in Ramzan is played after tarawih. The night is as long as a day with lamps, for every dhaba.
  const nightHours = (s, e) => { const M = feast(s), k = total(plainHours(s, e)) / NIGHT; return M.h.map((v, h) => v * k * (e === 'cricket' && h > 4 && h < 9 ? 1.35 : 1)); };
  const hoursOf = (s, e, more = true) => { const D = weekOf(s), M = feast(s), H = plainHours(s, e), T = townOf(s), day = fasts(s) ? nightHours(s, e) : M ? H.map((v, h) => v * M.h[h] * (h < 2 && flagOf(s) ? SUBAH : 1)) : D ? H.map((v, h) => v * D.h[h]) : H, all = T && T.dusk ? day.map((v, h) => fasts(s) || h > 7 ? v * (1 + T.dusk) : v) : day; return more && (busOf(s) || trainOf(s)) ? all.map((v, h) => v * stopping(s, h)) : all; }, longer = (s, e) => lit(s, e) || fasts(s) ? 1.2 : 1;
  // The day after a big purchase is its opening day, and how it opens is up to the player. The money goes at once.
  const FEST = { dua: { name: 'Dua and chai', does: 'A short prayer, then open the doors', foot: 1.25, rep: .02, cost: 0 }, mithai: { name: 'Mithai for all', does: 'Every guest gets a sweet, and your name grows', foot: 1.35, rep: .1, cost: .08 }, dhol: { name: 'Dhol wala', does: 'He drums up the biggest crowd you have seen', foot: 1.75, rep: .02, cost: .1 } }, HELP = 1.3, SALAMI = .2; // that day cousins lend a hand, and people bring a little money in envelopes, which helps to pay for the stock
  const festCost = (s, how, id = s.fest.id) => Math.round(UPGRADES[id].cost[0] * FEST[how].cost / 50) * 50;
  function festPick(s, how) { if (!s.fest || !FEST[how]) return false; const d = festCost(s, how) - festCost(s, s.fest.how); if (d > s.cash) return false; s.cash -= d; s.fest.how = how; return true; }
  const SHADE = 1.12; // a cool place to sit in a heat wave
  // Families, for each person who comes alone. More of them in good weather and after a wedding, hardly any in a dust storm. HUNGRY: how much more often they want food.
  const families = (s, w, e) => s.up.hall ? ({ clear: .3, rain: .2, fog: .15, heat: .24, dust: .08 }[w] + (e === 'shaadi' ? .12 : 0)) * ((weekOf(s) || {}).fam || 1) * ((feast(s) || {}).fam || 1) : 0, HUNGRY = .6, table = (s, w, e) => { const f = families(s, w, e); return 1 + HUNGRY * f / (1 + f); };
  // In the rain with no tarp the charpais are stood up to keep them dry, and seat nobody. Days opened before rules 26 finish as they began.
  const upended = (s, w) => w === 'rain' && !!s.up.charpai && !s.up.tarp && (!('seed' in s) || s.r >= 26);
  function footfall(s, w, e) {
    let f = 56 * (1 + .3 * (s.up.sign | 0)) * (1 + .25 * (upended(s, w) ? 0 : s.up.charpai | 0)) * (s.up.parking ? 1.3 : 1) * ([1, 1.05, 1.12][s.up.slate | 0]) * (s.up.roof ? 1.1 : 1) * (s.up.paint ? 1.05 : 1) * (s.up.tandoor ? w === 'fog' ? 1.2 : 1.1 : 1) * (1 + families(s, w, e)) * (s.up.tv && rests(s) !== 'tv' && latest(s) && !(e === 'bijli' && nine(s)) ? 1.1 : 1) * crowd('seed' in s ? s.rq | 0 : raunaq(s)) * (.55 + s.rep * .15);
    let wf = WEATHER[w].foot; if (s.up.tarp && (w === 'rain' || w === 'dust')) wf += (1.02 - wf) * .75; if (s.up.tarp && w === 'heat' && six(s)) wf *= SHADE;
    f *= wf;
    if (s.buff) f *= s.buff.foot; if (s.fest) f *= FEST[s.fest.how].foot; if (lit(s, e)) f *= total(plainHours(s, e)) / 10; else if (dim(s, e)) f *= total(plainHours(s, e)) / total(plainHours({ ...s, wire: 'lights' }, e)); if (weekOf(s)) f *= total(hoursOf(s, e, null)) / total(plainHours(s, e)); if (busOf(s)) f *= total(hoursOf(s, e)) / total(hoursOf(s, e, null));
    if ((holyOf(s) || {}).id === 'eid') f *= 1 + ('seed' in s ? s.back || 0 : barkat(s));
    const K = kamOf(s); if (K) f *= 1 + K.foot; const T = townOf(s); if (T) f *= (1 + T.foot) * (w === 'heat' ? 1 + T.water : 1) * (w === 'heat' || w === 'dust' ? 1 + T.shade : 1);
    if (tied(s)) f *= DRAWS; if (byHeart(s, w)) f *= 1 + BACK; if (s.dada && s.dada.kind > 0) f *= 1 + TELL;
    if (e) f *= e === 'cricket' && s.up.tv && rests(s) !== 'tv' ? 1.75 : e === 'convoy' && s.up.parking ? 1.55 : EVENT[e].foot;
    return five(s) && !s.plan.even ? f * pull(s, w, e) : f;
  }
  // Word of a cheap board travels down the road, and so does word of a dear one. Chai counts for half.
  function pull(s, w, e) {
    const ks = menu(s).filter(k => k !== 'chai'), at = k => s.plan.price[k] / fairNow(s, k, s.plan, { weather: w, event: e }), side = ks.length ? ks.reduce((a, k) => a + at(k), 0) / ks.length : at('chai');
    return clamp(1 + PULL * (1 - (at('chai') + side) / 2), .75, 1.25);
  }
  const pinkShare = (w, e) => ({ clear: .12, rain: .2, fog: .28, heat: .03, dust: .1 })[w] + (e === 'shaadi' ? .2 : 0);
  const qehwaShare = (w, e) => ({ clear: .1, rain: .12, fog: .2, heat: .14, dust: .14 })[w] + (e === 'shaadi' ? .14 : 0);
  // chance that someone wants each side dish. A kabab goes better where there is naan to eat it with. Together they never pass 85 in 100, so dishes share the same appetites.
  function appetite(ks, w, e, more = 1) { const o = {}; let sum = 0; for (const k of ks) sum += o[k] = (k === 'paratha' ? WEATHER[w].food : (ITEMS[k].odds[w] + (e && ITEMS[k].odds[e] || 0)) * (k === 'kabab' && ks.includes('naan') ? 1.25 : 1)) * more; if (sum > .85) for (const k of ks) o[k] *= .85 / sum; return o; }
  const isSide = k => k === 'paratha' || !!ITEMS[k].side, isCooked = k => k === 'paratha' || !!ITEMS[k].cook, heads = d => Object.keys(d).reduce((a, k) => a + (isSide(k) ? 0 : d[k]), 0);
  // of the people who want something cold, how many ask for falsa when there is lassi or nimbu pani as well
  const FALSA = [.6, .4]; // alone, and next to those two
  // the part of a day's people who come for iftari
  const iftarShare = (s, e) => { if (!fasts(s)) return 0; const H = hoursOf(s, e); return IFTARI.reduce((a, v, h) => a + v * H[h], 0) / total(H); };
  // how many people are likely to want each thing, before price puts anyone off
  function demand(s, w, e) {
    const all0 = footfall(s, w, e), ift = all0 * iftarShare(s, e), n = all0 - ift, W = WEATHER[w], cold0 = n * (1 - W.chai), L = on(s, 'lassi'), N = on(s, 'nimbu'), falsa = on(s, 'falsa') ? cold0 * FALSA[L || N ? 1 : 0] : 0, cold = cold0 - falsa, hot = n * W.chai + (L || N ? 0 : cold * (on(s, 'kulfi') ? .75 : .3)), pink = on(s, 'pink') ? hot * pinkShare(w, e) : 0, qehwa = on(s, 'qehwa') ? (hot - pink) * qehwaShare(w, e) : 0;
    const out = { ...zero(ITEMS), iftari: ift, falsa, chai: hot - pink - qehwa, pink, qehwa, lassi: L ? cold * (N ? .65 : 1) : 0, nimbu: N ? cold * (L ? .42 : 1) : 0 }, all = heads(out), sides = menu(s).filter(isSide), want = appetite(sides, w, e, hunger(s));
    let cooked = 0; const more = table(s, w, e); for (const k of sides) { out[k] = all * want[k] * more; if (isCooked(k)) cooked += out[k]; } const fit = Math.min(1, foodCap(s, e) / Math.max(1, cooked)); for (const k of sides) if (isCooked(k)) out[k] *= fit; out.kulfi = Math.min(out.kulfi, FREEZER); return out;
  }
  // What a plan should bring: people, sales, money and what it does to the name. It counts on a well chosen recipe, so it never gives one away.
  function foresee(s, f = s.next, cup = .92, lift = 0, stock = null) {
    const { plan } = s, w = f.weather, e = f.event, d = demand(s, w, e), all = Math.max(1, heads(d)), n = footfall(s, w, e), H = hoursOf(s, e), sum = total(H), cap = capacity(s, e, plan.brew) / H.length * 1.18, calm = [0, .12, .18, .24][s.staff.guddu | 0] * effort(s, 'guddu');
    const good = clamp(cup + lift + BREW[plan.brew].taste, 0, 1.15), at = {}, buy = {}; for (const k in d) if (on(s, k)) { at[k] = plan.price[k] / fairNow(s, k, plan, f) / (k === 'chai' ? quality(k, good, .5 * lift) : quality(k, 0, 0, Math.min(1, cup))); buy[k] = willing(at[k]); }
    const T = trays(s, e), away = {}; for (const r of T) if (r.id !== 'camp' && r.id !== 'shadi') away[r.t * H.length | 0] = (away[r.t * H.length | 0] || 0) + r.n; let want = 0; for (const k in d) if (d[k] && !isSide(k)) want += d[k] * buy[k]; let got = 0; H.forEach((h, i) => got += Math.min(Math.max(0, cap * (fasts(s) ? LAID[i] : 1) * (T.length ? guddu(s, i, H.length) : 1) - (away[i] || 0)), want * h / sum));
    const out = zero(ITEMS); for (const k in d) if (d[k] && !isSide(k)) out[k] = got * d[k] * buy[k] / Math.max(1, want);
    const sides = menu(s).filter(isSide), ap = appetite(sides, w, e, hunger(s)); let cooked = 0; const more = table(s, w, e); for (const k of sides) { out[k] = got * ap[k] * more * buy[k]; if (isCooked(k)) cooked += out[k]; } const fit = Math.min(1, foodCap(s, e) / Math.max(1, cooked)); for (const k of sides) if (isCooked(k)) out[k] *= fit; out.kulfi = Math.min(out.kulfi, FREEZER);
    // with less in the kitchen than people want, some go home without
    let dry = 0; if (stock) { const use = zero(GOODS), left = {}; for (const r of T) for (const [g, q] of Object.entries(uses(r.k || 'chai', plan))) use[g] += q * r.n; for (const k in out) if (out[k]) for (const [g, q] of Object.entries(uses(k, plan))) use[g] += q * out[k]; if (giveOf(s, plan)) for (const [g, q] of Object.entries(uses('iftari', plan))) use[g] += q * giveOf(s, plan); for (const g in use) left[g] = !GOODS[g].soft && use[g] > stock[g] ? stock[g] / use[g] : 1; for (const k in out) if (out[k]) { const was = out[k]; out[k] *= Math.min(...Object.keys(uses(k, plan)).map(g => left[g]), plan.qty[k] > 0 ? 1 : 0); if (!isSide(k)) dry += was - out[k]; } }
    const tray = { cups: T.reduce((a, r) => a + (r.id === 'camp' || r.id === 'shadi' ? 0 : r.n), 0), camp: T.some(r => r.id === 'camp'), deg: T.some(r => r.id === 'shadi'), worth: T.reduce((a, r) => a + (r.id === 'camp' || r.id === 'shadi' ? 0 : r.n * Math.round(plan.price.chai * trayPay(r))), 0) }; let money = T.reduce((a, r) => a - r.n * itemCost(r.k || 'chai', plan, s.market) + (r.now ? r.n * Math.round(plan.price[r.k || 'chai'] * trayPay(r)) - (r.fee || 0) : 0), 0), rev = 0, mood = dry * .38; for (const k in out) if (out[k]) { rev += out[k] * plan.price[k]; money += out[k] * (plan.price[k] - itemCost(k, plan, s.market)); if (!isSide(k)) mood += out[k] * (.5 * Math.min(1, k === 'chai' ? good : cup) + .32 * value(at[k]) + .18 * (.6 + calm * 1.6)); }
    const free = giveOf(s, plan); if (free) money -= free * itemCost('iftari', plan, s.market);
    const line = want - got, score = (mood + line * (.42 + calm) + (all - want) * .35 + Math.max(0, n - all) * .5) / Math.max(n, all);
    return { n, sell: out, want, served: got, line, tray, money: money + rev * giving(s) * ([.02, .05, .08, .11][s.staff.guddu | 0] * effort(s, 'guddu') + .14 * clamp((Math.min(1, .8 * good + .2 * cup) - .75) / .25, 0, 1)) - wages(s) - bijli(s, f.event) + rent(s), dRep: held(s, clamp((clamp(score * 5.6 - .3 + PRIDE * proud(s), 0, 5) - s.rep) * .16, -.25, .25) + (s.fest ? FEST[s.fest.how].rep : 0) + GAVE(free) + (roofOf(s) === 1 ? KIDS : 0) - (stallN(s) && s.plan.baja ? NOISE : 0)) };
  }
  // How good the chai will be, when the notebook already has this very cup for a day like this. Otherwise null: that is for the player to find out.
  function knownCup(s, f = s.next) { const b = s.book[bookKey(f.weather, f.event)], p = s.plan; return b && b.masala && String(b.recipe) === String(p.recipe) && b.brew === p.brew && (b.sweet || 'sugar') === p.sweet && String([...b.masala].sort()) === String([...p.masala].sort()) ? b.taste : null; }
  function preview(s, f = s.next) { const need = shopping(s, s.plan).need, stock = Object.fromEntries(Object.keys(GOODS).map(g => [g, Math.max(s.pantry[g], need[g])])), t = knownCup(s, f), l = t === null ? 0 : spiceLift(s.plan, f.weather, f.event); return { ...(t === null ? foresee(s, f, .92, 0, stock) : foresee(s, f, t - l - BREW[s.plan.brew].taste, l, stock)), sure: t !== null }; }
  // likely sales at these prices, as [low, high], and one-tap amounts to match
  function likely(s, f) { const o = foresee(s, f).sell, out = {}; for (const k in o) out[k] = [Math.round(o[k] * .92), Math.round(o[k] * 1.08)]; return out; }
  // what is left of the qeema has to do, so there are only as many dishes with meat as it is enough for
  function meatFor(s, plan) { const ks = Object.keys(ITEMS).filter(k => plan.qty[k] > 0 && on({ ...s, plan }, k) && meat(k, plan)), want = ks.reduce((a, k) => a + uses(k, plan).qeema * plan.qty[k], 0), part = Math.min(1, s.pantry.qeema / Math.max(1e-9, want)); for (const k of ks) plan.qty[k] = Math.floor(plan.qty[k] * part + 1e-6); }
  function fill(s) { const l = likely(s, s.next); for (const k in l) if (on(s, k)) s.plan.qty[k] = Math.max(5, Math.ceil(l[k][1] / 5) * 5); if (shut(s, 'qeema')) meatFor(s, s.plan); s.plan.qty.kulfi = Math.min(FREEZER, s.plan.qty.kulfi | 0); }
  const giveOf = (s, plan = s.plan) => fasts(s) ? plan.give | 0 : 0;
  const toFreeze = (s, plan) => 'seed' in s || !on({ ...s, plan }, 'kulfi') ? 0 : Math.max(0, Math.min(FREEZER, plan.qty.kulfi | 0) - Math.floor(s.pantry.kulfi || 0));
  function needs(s, plan) { const need = zero(GOODS), more = toFreeze(s, plan); for (const k in ITEMS) if (on({ ...s, plan }, k)) for (const [g, n] of Object.entries(uses(k, plan))) need[g] += n * plan.qty[k]; if (plan.qty.chai > 0) for (const cup of ownCups(s)) for (const [g, n] of Object.entries(uses('chai', { ...plan, ...cup }))) need[g] += n; if (plan.qty.chai > 0) for (const r of trays(s)) for (const [g, n] of Object.entries(uses(r.k || 'chai', plan))) need[g] += n * r.n; if (more) for (const [g, n] of Object.entries(recipeOf('kulfi', plan))) need[g] += n * more; const free = giveOf(s, plan); if (free) for (const [g, n] of Object.entries(uses('iftari', plan))) need[g] += n * free; return need; }
  // The night before: what the plan asks for, less what is still in the freezer, for as far as the ingredients go
  function freeze(s, plan) {
    const left = Math.floor(s.pantry.kulfi || 0), R = Object.entries(recipeOf('kulfi', plan)), n = Math.min(toFreeze(s, plan), ...R.filter(([g, q]) => q && !GOODS[g].soft).map(([g, q]) => Math.floor(s.pantry[g] / q + 1e-6))); if (n <= 0) return 0; let cost = 0;
    for (const [g, q] of R) { const v = Math.min(s.pantry[g], q * n); s.pantry[g] -= v; cost += v * goodPrice(g, s.market); } const was = left * goodPrice('kulfi', s.market); s.market.kulfi = 1; s.market.kulfi = (was + cost) / (left + n) / goodPrice('kulfi', s.market); s.pantry.kulfi = left + n; return n;
  }
  // What has to be bought today on top of the pantry
  function shopping(s, plan) {
    const need = needs(s, plan), buy = {}; let cost = 0;
    for (const g in need) { buy[g] = GOODS[g].made || shut(s, g) ? 0 : Math.max(0, need[g] - s.pantry[g]); cost += buy[g] * goodPrice(g, s.market); }
    return { need, buy, cost: Math.ceil(cost) };
  }
  // The milkman always leaves enough for 15 cups, so an empty cashbox never ends the game.
  const FREE_CUPS = 15;
  function afford(s, plan) {
    const out = structuredClone(plan); if (shut(s, 'qeema')) meatFor(s, out); let sh = shopping(s, out);
    if (sh.cost <= s.cash) return { plan: out, ...sh, cut: false };
    if (giveOf(s, plan)) return { ...afford(s, { ...plan, give: 0 }), nofree: true }; // nobody gives away what they cannot pay for
    const T = trays(s); if (T.some(r => r.id !== 'shadi')) return { stay: 1, ...afford({ ...s, stay: 1 }, plan) }; // the counter comes first
    // a deg that was promised comes before the counter, unless there is not even the money for that
    if (T.length && shopping(s, { ...plan, qty: { ...zero(plan.qty), chai: FREE_CUPS } }).cost > s.cash) return { ...afford({ ...s, stay: 2 }, plan), stay: 2 };
    let lo = 0, hi = 1; for (let i = 0; i < 12; i++) { const f = (lo + hi) / 2; for (const k in out.qty) out.qty[k] = Math.floor(plan.qty[k] * f); if (shopping(s, out).cost <= s.cash) lo = f; else hi = f; }
    for (const k in out.qty) out.qty[k] = Math.floor(plan.qty[k] * lo); sh = shopping(s, out); const cost = sh.cost;
    if (out.qty.chai < FREE_CUPS) { out.qty.chai = Math.min(FREE_CUPS, Math.max(1, plan.qty.chai)); sh = shopping(s, out); }
    return { plan: out, ...sh, cost: Math.min(cost, Math.max(0, s.cash)), cut: true };
  }

  // the menu's three groups
  const GROUPS = { time: 'Food of the season', feast: 'For these days', drink: 'Drinks', food: 'From the kitchen', oven: 'From the tandoor', cold: 'From the freezer', with: 'Chai ke saath' }, groupOf = k => ITEMS[k].time ? 'time' : ITEMS[k].feast ? 'feast' : ITEMS[k].ready ? 'with' : ITEMS[k].made ? 'cold' : ITEMS[k].own ? 'oven' : k === 'paratha' || ITEMS[k].side ? 'food' : 'drink';
  // A dish that suits the day is worth more to people, and one with meat on a day when nobody else has any
  const meat = (k, plan) => !ITEMS[k].made && !!uses(k, plan).qeema, PLENTY = .8, rare = (s, k, plan) => azhaOf(s) ? meat(k, plan) ? PLENTY : 1 : (weekOf(s) || {}).nagha && meat(k, plan) ? RARE : 1; // on Bari Eid every home has meat of its own
  const suited = (k, plan, w, e) => { const l = STYLES[k] ? STYLES[k][plan.style[k]].likes : ITEMS[k].likes; return !l ? 1 : l.some(x => x === w || x === e) ? 1.12 : .98; };
  // Every dish served well made is counted (s.hands), and enough of them earn it a star. People pay a little more for a dish with a star.
  // A day keeps the stars it was opened with (ctx.stars), and days from before there were stars have none.
  const STARS = { chai: [150, 600, 2000], other: [40, 150, 500] }, LIFTS = [0, .02, .05, .08], GOODCUP = .8;
  const plainly = k => ITEMS[k].ready || ITEMS[k].feast; // these earn no stars
  const starNeeds = k => STARS[k === 'chai' ? k : 'other'], starsFor = (k, n) => starNeeds(k).filter(x => n >= x).length, stars = (c, k) => c.stars ? c.stars[k] | 0 : c.hands && !plainly(k) ? starsFor(k, c.hands[k] | 0) : 0;
  const starList = s => Object.fromEntries(Object.keys(ITEMS).map(k => [k, stars(s, k)]).filter(x => x[1]));
  function wellMade(res) { const n = {}; for (const v of res.people) { const m = res.menus[v.s]; for (const k of [v.got, v.food]) if (k && (k === 'chai' ? v.reg ? v.fit : m.taste : m.tastes[k]) >= GOODCUP) n[k] = (n[k] || 0) + 1; } return n; }
  // Adds to the count. Returns any star just earned, as [dish, level]
  function practise(s, n) { const got = []; for (const k in n) { if (plainly(k)) continue; const was = stars(s, k); s.hands[k] = (s.hands[k] | 0) + n[k]; for (let l = was + 1; l <= stars(s, k); l++) { got.push([k, l]); jot(s, `star.${k}.${l}`); s.rep = clamp(s.rep + .02 * l, .5, 5); } } return got; }
  // What people expect to pay today for a good one of each, and the whole menu priced to match
  const fairNow = (s, k, plan = s.plan, f = s.next) => fairBase(k, plan) * (1 + LIFTS[stars(s, k)]) * (.84 + s.rep * .06) * WEATHER[f.weather].pay * (f.event ? EVENT[f.event].pay : 1) * suited(k, plan, f.weather, f.event) * rare(s, k, plan) * ((feast(s) || {}).pay || 1);
  const boardPrice = (s, k, f = s.next) => clamp(Math.round(fairNow(s, k, s.plan, f) * (ASK[s.plan.ask] || ASK.fair).m / 5) * 5, ITEMS[k].min, ITEMS[k].max);
  function priceAll(s, f = s.next) { if (ASK[s.plan.ask]) for (const k in ITEMS) s.plan.price[k] = boardPrice(s, k, f); }
  // Before opening: prices follow the board, and amounts follow the crowd, unless the player has taken either over.
  function settle(s) { priceAll(s); if (s.plan.auto) return fill(s); const m = holyOf(s) || tyoharOf(s), t = dishOf(s); if (!m && !t) return; const l = likely(s, s.next); for (const k in ITEMS) if ((ITEMS[k].feast ? on(s, k) && m.n === 1 : k === t && dishDay(s.day) === 1) || (ITEMS[k].feast || k === t) && on(s, k) && !s.plan.qty[k]) s.plan.qty[k] = Math.max(5, Math.ceil(l[k][1] / 5) * 5); }
  // After a day of Ramzan or Eid: the plates given away are counted, and what is left of the season's goods does not wait a year for the next one. Returns the goods that went.
  function bookFeast(s, res, m) {
    if (!m) return []; if (m.id === 'ramzan' && m.n === 1) s.gave = 0; if (res.table) s.gave = (s.gave | 0) + res.table.n;
    const out = []; for (const g of m.id === 'chand' ? ['khajoor', 'sharbat'] : m.id === 'eid' && m.n === 3 ? ['sewai'] : []) if (s.pantry[g] > 0) { if (s.pantry[g] >= 3) out.push(g); s.pantry[g] = 0; } return out;
  }
  // The season's own goods go with its last day in the same way
  function bookDish(s, day) { const g = FRESH[dishAt(day)]; if (!g || day % SPELL || !(s.pantry[g] > 0)) return []; const q = s.pantry[g]; s.pantry[g] = 0; return q >= 2 ? [g] : []; }
  // Eidi is given once, on the days of Eid, for as long as the cashbox has it
  const eidiCost = (s, n) => Math.round(wages(s) * EIDI[n] / 10) * 10, eidiOpen = s => (holyOf(s) || {}).id === 'eid' && wages(s) > 0 && !(s.eidi && s.day < s.eidi.till);
  function giveEidi(s, n) { const c = eidiCost(s, n); if (!eidiOpen(s) || c > s.cash) return false; s.cash -= c; s.eidi = { n, till: s.day + GLADFOR, cost: c }; jot(s, 'eidi'); return true; }
  // How the recipe moves what people will pay, how many buy at a price (1 is what they expect), and how good a deal it feels
  // what a cup or plate is worth to them, next to a fair price. Below a decent cup (SOSO) it falls more slowly: some people drink a poor chai because it is hot and it is here. Days from before rules 22 did not have that (old).
  const SOSO = .7, quality = (k, taste, lift, mix, old) => k === 'chai' ? .22 + .8 * (old || taste > SOSO ? taste : SOSO - (SOSO - taste) * .36) + lift : .5 + .6 * mix;
  const PULL = .2;
  const willing = x => 1 / (1 + Math.exp((x - 1.27) * 7.5)), value = x => clamp(1.7 - .85 * x, 0, 1);


  // One whole day, worked out from its inputs. The same inputs always give the same day.
  // what a replayed day needs in the kitchen: enough for every recipe it went through
  const bring = c => (c.turns || []).reduce((o, x) => { const n = needs(c, { ...c.plan, ...x.plan }); for (const g in o) o[g] = Math.max(o[g], n[g]); return o; }, needs(c, c.plan));
  function simulate(c) {
    let R = rng(c.seed); const W = WEATHER[c.sky], E = c.event && EVENT[c.event], till = c.shut ?? 2; // shut: the part of the day after which the player closed up
    const want = wanted(c.sky, c.event), pay = W.pay * (E ? E.pay : 1) * ((feast(c) || {}).pay || 1), roza = fasts(c);
    const n = Math.max(6, Math.round(footfall(c, c.sky, c.event) * (.93 + R() * .14)));
    const hours = hoursOf(c, c.event), sum = total(hours), L = hours.length;
    // now is the dhaba as it stands: people hired during the day change it from that moment
    let now = c, hourCap, calm, plan, taste, lift, U, X, tastes, wants, sale; const joins = [...(c.joins || [])], turns = [...(c.turns || [])], menus = [], bare = {};
    let asked = null, soft = [], short = ''; const crew = () => { hourCap = capacity(now, c.event, plan.brew) / parcels(now, c.event) / L * 1.18; calm = [0, .12, .18, .24][now.staff.guddu | 0] * effort(now, 'guddu'); };
    // what is served from here on: the plan the day opened with, then every change made to it.
    // days opened before every dish had a recipe (no r) finish under the rules they started with
    // auto: not a change by the player. An ingredient the dish can do without has run out, or has come back.
    const serve = (p, t, auto) => {
      if (!auto) { asked = p; short = ''; const o = {}; if (!p.lg) for (const k in ITEMS) if (on({ ...now, plan: p }, k) && p.qty[k] > 0) for (const [g, q] of Object.entries(uses(k, p))) if (GOODS[g].soft && q) o[g] = Math.max(o[g] || 0, q); soft = Object.entries(o); }
      plan = p; taste = tasteOf(plan, c.sky, c.event, c.r | 0); lift = latest(c) ? .5 * spiceLift(plan, c.sky, c.event) : 0; U = {}; X = {}; tastes = {}; wants = {}; sale = zero(ITEMS);
      for (const k in ITEMS) { U[k] = Object.entries(uses(k, plan)); X[k] = extra(k, plan); if (c.r && MIX[k]) { tastes[k] = mixTaste(k, plan, c.sky, c.event); wants[k] = mixWant(k, c.sky, c.event, plan); } }
      menus.push({ t, ...(auto && { auto, gone: short ? short.split(',') : [] }), plan, ...(auto && { asked }), taste, tastes, wants, lift: spiceLift(plan, c.sky, c.event), sold: sale, U }); now = { ...now, plan }; crew();
    }; serve(c.plan, 0);
    const stock = { ...(c.stock || bring(c)) }, adds = [...(c.adds || [])], sold = zero(ITEMS), lost = { price: 0, out: 0, wait: 0, noLassi: 0 };
    const jugs = [...(c.matka || [])]; let water = 0, drank = 0;
    let packets = 0; const tempt = c.snack ? SNACK.odds[c.sky] : 0;
    let food = foodCap(c, c.event), rev = 0, sat = 0, tips = 0, extras = 0; const dent = { cup: 0, price: 0, slow: 0, line: 0, out: 0, cold: 0 }; const people = [];
    // anything on the menu sells for as long as the kitchen has the ingredients
    const can = k => plan.qty[k] > 0 && U[k].every(([g, q]) => stock[g] >= q);
    const suits = k => suited(k, plan, c.sky, c.event) * rare(c, k, plan);
    const V = five(c), fairOf = k => fairBase(k, plan) * (1 + LIFTS[stars(c, k)]) * (.84 + c.rep * .06) * pay * suits(k) * (V ? quality(k, taste, lift, tastes[k], c.r < 22) : !c.r ? k === 'chai' ? .7 + .36 * taste : 1 : k === 'chai' ? .55 + .47 * taste + lift : .62 + .5 * tastes[k]);
    const liked = k => k === 'chai' ? Math.min(1, taste) : c.r ? .2 + .8 * tastes[k] : .9;
    let roll = 0; const buys = k => (roll = R()) < (V ? willing(plan.price[k] / fairOf(k)) : 1 / (1 + Math.exp((plan.price[k] / fairOf(k) - 1.25) * 7)));
    const worth = k => V ? value(plan.price[k] / fairOf(k)) : clamp(1.55 - .6 * plan.price[k] / fairOf(k), 0, 1);
    // a price that would have been fine for a well made one is the recipe's fault, not the price's
    const atBest = k => plan.price[k] / fairOf(k) * Math.min(1, quality(k, taste, lift, tastes[k], c.r < 22) / quality(k, .92, 0, .92)), blame = k => { const x = willing(plan.price[k] / fairOf(k)); return (willing(atBest(k)) - x) / (1 - x); };
    // Why this person said no. With the same dice: would a good recipe at this price have done it? A good recipe at a fair price? If not, they were only looking.
    const gone = {}, over = { cup: 0, price: 0, purse: 0, by: {} }, reason = k => !V ? 'price' : roll < willing(atBest(k)) ? 'cup' : roll < willing(Math.min(atBest(k), 1 / quality(k, .92, 0, .92))) ? 'price' : 'purse';
    // the road hears about a new price within the hour, so the crowd changes with it from the next one
    const grown = (c.joins || []).filter(j => j.up), moved = !!c.turns || grown.length > 0, part = (x, h) => footfall(x, c.sky, c.event) * (eleven(c) ? hoursOf(x, c.event)[h] / total(hoursOf(x, c.event)) : 1);
    const heard = !five(c) || !turns.length && !grown.length ? () => 1 : h => { const x = (c.turns || []).filter(x => x.t <= h / L).pop(), j = grown.filter(j => j.t <= h / L).pop(); return (x ? pull({ ...c, plan: { ...c.plan, ...x.plan } }, c.sky, c.event) / pull(c, c.sky, c.event) : 1) * (j ? part({ ...c, up: j.up, rq: j.rq, ...('wire' in j && { wire: j.wire, lamp: j.lamp }), ...('goat' in j && { goat: j.goat }) }, h) / part(c, h) : 1); };
    // With a hall upstairs some of the people are families. The first of them speaks for all: they stay together, or go together (go).
    const fams = c.up.hall ? { came: 0, sat: 0 } : null, fshare = fams ? families(c, c.sky, c.event) / (1 + families(c, c.sky, c.event)) : 0; let fam = null;
    const joined = (v, h, t, i, to) => {
      if (fam && fam.left) { fam.left--; v.fam = fam.id; v.t = fam.t; return; } fam = null; const g = rng(c.seed ^ Math.imul(i + 1, 0x85ebca6b)), q = fshare * [.4, 1, 1.6][Math.min(2, h / L * 3 | 0)]; if (to - i < 3 || g() >= q / (4.5 - 3.5 * q)) return;
      const size = Math.min(to - i, 3 + (g() * 4 | 0)); fam = { id: i, t, left: size - 1, size, go: null }; v.fam = i; v.size = size; fams.came++;
    };
    // what has changed at the dhaba by this moment: goods brought in, people and things that joined, a new plan, a soft ingredient that ran out
    const upTo = t => {
      while (adds.length && adds[0].t < t) { const a = adds.shift(); stock[a.g] += a.q; } while (jugs.length && jugs[0].t < t) water += jugs.shift().n;
      while (joins.length && joins[0].t < t) { const was = foodCap(now, c.event); const j = joins.shift(); now = { ...now, staff: j.staff, know: j.know || now.know, ...(j.up && { up: j.up, rq: j.rq }), ...('wire' in j && { wire: j.wire, lamp: j.lamp }), ...('goat' in j && { goat: j.goat }) }; food += foodCap(now, c.event) - was; crew(); }
      while (turns.length && turns[0].t < t) { const x = turns.shift(); serve({ ...c.plan, ...x.plan }, x.t); }
      if (soft.length) { const m = soft.filter(([g, q]) => stock[g] < q).map(x => x[0]).join(); if (m !== short) { short = m; serve(m ? strip(asked, m.split(',')) : asked, t, true); } }
    };
    const sell = (v, x) => { for (const [g, q] of U[x]) stock[g] = plan.lg ? stock[g] - q : Math.max(0, stock[g] - q); if (short) for (const g of short.split(',')) if (uses(x, asked)[g]) bare[g] = (bare[g] || 0) + 1; sold[x]++; sale[x]++; const e = X[x]; extras += e; v.pay += plan.price[x]; v.net += plan.price[x] - e; };
    // Somebody from the khata. They are handed their own cup over the counter, so they never wait in the line, and it is their taste that counts, not the crowd's.
    const calls = (c.regs || []).filter(r => r.t <= till), own = {}, known = r => {
      const v = { t: r.t, reg: r.id, got: null, food: false, pay: 0, net: 0, why: '', trucker: r.id === 'gul', s: menus.length - 1 }; people.push(v); let cup = { ...plan, ...r.cup }, need = uses('chai', cup);
      const none = Object.keys(need).filter(g => GOODS[g].soft && stock[g] < need[g]); if (none.length) { cup = strip(cup, none); need = uses('chai', cup); } v.none = none.join();
      if (!(plan.qty.chai > 0) || Object.entries(need).some(([g, q]) => stock[g] < q)) { v.why = 'out'; v.of = 'chai'; gone.chai = (gone.chai || 0) + 1; lost.out++; sat += .38; dent.out += .62; return; }
      for (const g in need) { stock[g] -= need[g]; own[g] = (own[g] || 0) + need[g]; } v.got = 'chai'; v.use = need; v.fit = fits(r.id, cup); v.off = hint(r.id, cup); sold.chai++; extras += X.chai; v.pay = plan.price.chai; v.net = v.pay - X.chai;
      const d = REG[r.id].dish; if (on(now, d) && can(d) && (food > 0 || !isCooked(d))) { if (isCooked(d)) food--; v.food = d; sell(v, d); }
      const tip = Math.round(v.pay * (v.fit >= PERFECT ? .25 : v.fit >= GOODCUP ? .1 : 0)); v.net += tip; tips += tip; rev += v.pay; v.mood = .45 + .5 * v.fit; sat += v.mood; dent.cup += 1 - v.mood;
    };
    // a tray for one of the shops. It is made on the same stove, so in that hour there is less for the counter.
    const queue = (c.trays || []).filter(r => r.t <= till || r.id === 'camp'), sent = [], carry = r => {
      upTo(r.t); const D = r.k || 'chai', need = Object.entries(uses(D, plan)).filter(x => x[1]), k = plan.qty.chai > 0 ? Math.max(0, Math.min(r.n, ...need.map(([g, q]) => Math.floor(stock[g] / q + 1e-6)))) : 0, price = Math.round(plan.price[D] * trayPay(r));
      for (const [g, q] of need) { stock[g] -= q * k; own[g] = (own[g] || 0) + q * k; } extras += X[D] * k; const cup = liked(D); sent.push({ id: r.id, ...(r.now && { now: 1 }), ...(r.id === 'shadi' && { k: D, go: r.go, fee: r.fee, pay: r.pay }), t: r.t, n: k, of: r.n, price, worth: price * k, cup, mood: k ? .65 * cup + .35 * value(price / fairOf(D) / (r.purse || 1)) : 0, gas: X[D] * k, use: Object.fromEntries(need) }); return k;
    };
    // the free table: laid at iftar for as many as there is enough for
    let table = null; const lay = () => {
      const at = 2.02 / L, U = Object.entries(uses('iftari', plan)).filter(x => x[1]); upTo(at); const k = Math.max(0, Math.min(c.give, ...U.filter(([g]) => !GOODS[g].soft).map(([g, q]) => Math.floor(stock[g] / q + 1e-6))));
      for (const [g, q] of U) { stock[g] -= q * k; own[g] = (own[g] || 0) + q * k; } extras += X.iftari * k; table = { n: k, of: c.give, t: at, cup: liked('iftari'), gas: X.iftari * k };
    };
    let acc = 0, i = 0;
    for (let h = 0; h < L; h++) {
      acc += n * hours[h] / sum * heard(h); let busy = 0;
      const from = i, to = h === L - 1 && !moved ? n : Math.round(acc);
      for (; i < to; i++) {
        // every visitor has their own dice, so changing one thing about a day changes only the people it touches
        if (latest(c)) R = rng(c.seed ^ Math.imul(i + 1, 0x9e3779b1));
        const bus = stopping(c, h), t = (h + (i - from + .5) / (to - from)) / L, v = { t, got: null, food: false, pay: 0, net: 0, why: '', trucker: c.event === 'convoy' ? R() < .7 : R() < .3 };
        if (fams) { joined(v, h, t, i, to); if (fam) v.trucker = false; }
        if (v.t > till) continue;
        if (bus > 1 && !fam) { const x = rng(c.seed ^ Math.imul(i + 1, 0x5bd1e995))(), tr = EVENING.includes(h) ? trainOf(c) : 0; if (x < 1 - 1 / bus) { v[x * bus < tr ? 'train' : 'bus'] = 1; v.trucker = false; } }
        while (calls.length && calls[0].t <= t) { const r = calls.shift(); upTo(r.t); known(r); } if (c.give && !table && t > 2.02 / L && 2.02 / L <= till) lay(); while (queue.length && queue[0].t <= t) { const r = queue.shift(), k = carry(r); if (r.id !== 'camp' && r.id !== 'shadi') busy += k; } people.push(v); upTo(t); v.s = menus.length - 1;
        const head = !!fam && fam.id === i, along = !!fam && !head, off = go => { if (head) fam.go = go; go(v); }; if (along && fam.go) { fam.go(v); continue; }
        let k = R() < W.chai ? 'chai' : 'lassi'; if (roza && h < 3 && rng(c.seed ^ Math.imul(i + 1, 0x27d4eb2f))() < IFTARI[h]) { k = 'iftari'; if (h < 2) v.home = 1; else if (!can(k) && can('chai')) k = 'chai'; }
        if (k === 'lassi' && on(now, 'falsa')) { const o = on(now, 'lassi') && can('lassi') || on(now, 'nimbu') && can('nimbu'); if ((can('falsa') || !o) && rng(c.seed ^ Math.imul(i + 1, 0x165667b1))() < FALSA[o ? 1 : 0]) k = 'falsa'; }
        if (k === 'lassi' && on(now, 'nimbu')) { if (!on(now, 'lassi') || R() < .35) k = 'nimbu'; if (!can(k)) { const o = k === 'nimbu' ? 'lassi' : 'nimbu'; if (on(now, o) && can(o)) k = o; } }
        if (k === 'lassi' && !on(now, 'lassi')) { const ice = on(now, 'kulfi') && can('kulfi'); if (R() < (ice ? .75 : .3) || fam) { k = 'chai'; if (ice) v.ice = 1; else if (fam) v.dry = 1; } else if (water > 0) { water--; drank++; k = 'chai'; v.water = 1; } else { v.why = 'noLassi'; lost.noLassi++; sat += .5; dent.cold += .5; continue; } }
        if (k === 'chai' && on(now, 'pink') && R() < pinkShare(c.sky, c.event) && can('pink') && plan.price.pink < fairOf('pink') * 1.5) k = 'pink';
        if (k === 'chai' && on(now, 'qehwa') && R() < (can('chai') ? qehwaShare(c.sky, c.event) : .55) && can('qehwa')) k = 'qehwa';
        if (!along && busy + (head ? fam.size - 1 : 0) >= hourCap * able(c, h) * (c.shadi ? guddu(c, h, L) : 1)) { const x = calm; off(v => { v.why = 'wait'; lost.wait++; sat += .42 + x; dent.line += .58 - x; }); continue; }
        // a family does not go home over one thing: they have chai instead, a little less pleased
        if (head && k !== 'chai' && !can(k) && can('chai') && !v.home) { k = 'chai'; v.swap = 1; }
        if (!can(k)) { off(v => { v.why = 'out'; v.of = k; gone[k] = (gone[k] || 0) + 1; lost.out++; sat += .38; dent.out += .62; }); continue; }
        // too dear a lassi can still turn into a nimbu pani
        let ok = buys(k) || along; if (!ok && k === 'lassi' && on(now, 'nimbu') && can('nimbu')) { k = 'nimbu'; ok = buys(k); }
        if (!ok) { const no = reason(k), b = V ? blame(k) : 0; off(v => { v.why = 'price'; v.no = no; v.of = k; over[no]++; if (no === 'cup') over.by[k] = (over.by[k] || 0) + 1; lost.price++; sat += .35; if (V) { dent.cup += .65 * b; dent.price += .65 * (1 - b); } }); continue; }
        if (head) fams.sat++;
        busy++; v.got = k; sell(v, k);
        const sides = menu(now).filter(x => isSide(x) && can(x) && (food > 0 || !isCooked(x)));
        if (sides.length) { const want = appetite(sides, c.sky, c.event, hungerAt(c, h)); let u = R() / (fam ? 1 + HUNGRY : 1); const x = v.ice && sides.includes('kulfi') ? 'kulfi' : sides.find(x => (u -= want[x]) < 0); if (x && buys(x)) { if (isCooked(x)) food--; v.food = x; sell(v, x); } }
        const cup = c.r && v.food ? .7 * liked(k) + .3 * liked(v.food) : liked(k), mood = .5 * cup + .32 * worth(k) + .18 * (.6 + calm * 1.6) - (v.dry || v.swap ? .1 : 0); if (v.dry) dent.cold += .1; if (v.swap) dent.out += .1; dent.cup += .5 * (1 - cup); if (V) { const g = value(atBest(k)); dent.price += .32 * (1 - g); dent.cup += .32 * (g - worth(k)); } dent.slow += .18 * (.4 - calm * 1.6);
        v.mood = mood; sat += mood; rev += v.pay;
        // people who love what they got leave more, whatever it cost
        const love = !latest(c) ? 0 : .14 * clamp((cup - .75) / .25, 0, 1);
        const tip = mood > .75 ? Math.round(v.pay * giving(c) * ([.02, .05, .08, .11][now.staff.guddu | 0] * effort(now, 'guddu') + love)) : 0; v.net += tip; tips += tip;
        if (tempt && stock.packet >= 1 && rng(c.seed ^ Math.imul(i + 1, 0x2545f491))() < tempt) { stock.packet--; own.packet = (own.packet || 0) + 1; packets++; v.snack = 1; v.pay += SNACK.price; v.net += SNACK.price; rev += SNACK.price; }
      }
    }
    if (c.give && !table && 2.02 / L <= till) lay(); for (const r of calls.splice(0)) { upTo(r.t); known(r); } for (const r of queue.splice(0)) carry(r);
    const used = zero(GOODS); let goods = 0; for (const g in own) { used[g] += own[g]; goods += own[g] * goodPrice(g, c.market); }
    for (const m of menus) for (const k in sold) if (m.sold[k]) for (const [g, q] of m.U[k]) { used[g] += q * m.sold[k]; goods += q * m.sold[k] * goodPrice(g, c.market, m.plan.lg); }
    const wage = Math.min(wages(c), Math.max(0, rev + tips - extras)), power = Math.min(bijli({ ...now, up: { ...now.up, lights: c.up.lights } }, c.event), Math.max(0, rev + tips - extras - wage));
    const main = [...menus].reverse().find(m => !m.auto && heads(m.sold)) || menus.filter(m => m.auto).sort((a, b) => heads(b.sold) - heads(a.sold)).find(m => heads(m.sold)) || menus[0]; // the last thing people really had is what the day is judged by
    const score = sat / Math.max(1, people.length), target = clamp(score * 5.6 - .3 + PRIDE * proud(c), 0, 5), dRep = held(c, clamp((target - c.rep) * .16, -.25, .25) + (table ? GAVE(table.n) : 0) + (roofOf(c) === 1 ? KIDS : 0) - (c.stall && c.stall.baja ? NOISE : 0));
    goods -= Math.min(used.barf, c.iced || 0) * goodPrice('barf', c.market);
    return { n: people.length, sold, lost, over, gone, rev, tips, extras: Math.round(extras), used, goods: Math.round(goods), wage, power, taste: main.taste, want, tastes: main.tastes, wants: main.wants, lift: main.lift, menus, main, bare, score, dRep: c.shut == null ? dRep : people.length ? dRep * c.shut : 0, people, ...(c.trays && { trays: sent }), ...(table && { table }), ...(c.stall && { stall: stallDay(c, people) }), ...(fams && { fams }), served: heads(sold), ...(c.snack && { snacks: packets }), ...(c.matka && { water: drank }), ...(V && { target, dent: Object.fromEntries(Object.entries(dent).map(([k, v]) => [k, v / Math.max(1, people.length) * 5.6])) }) };
  }
  const ctx = (s, f, plan, seed, market) => ({ r: RULES, ...(snacking(s) && { snack: 1 }), stars: starList(s), rq: raunaq(s), plan, seed, market, sky: f.sky, weather: f.weather, event: f.event, rep: s.rep, ...(swell(s) < .25 && { swell: swell(s) }), buff: s.buff, staff: { ...s.staff }, up: { ...s.up }, know: { ...s.know }, ...(tray(s) && { iced: Math.min(s.iced || 0, s.pantry.barf) }), frozen: (s.up.fridge | 0) > 1 ? 1 : 0, wire: s.wire, lamp: lamps(s) ? 1 : 0, bus: busOf(s), road: s.road.n, good: perk(s, 'shabana'), ...(townOf(s) && { town: townOf(s) }), ...(kamOf(s) && { kam: kamOf(s) }), train: trainOf(s), dow: dayOf(s), season: seasonAt(s.day), dish: hired(s) ? dishAt(s.day) : null, holy: holyAt(s.day), tyohar: tyoharAt(s.day), shadi: shadiAt(s.day), roof: tyoharAt(s.day) ? plan.roof | 0 : 0, ...(azadiOf(s) && { flag: flagOf(s), ...(plan.stall && { stall: { n: stallN(s), baja: plan.baja | 0 } }) }), goat: tied(s), give: giveOf(s, plan), back: barkat(s), glad: s.eidi && s.day < s.eidi.till ? s.eidi.n : 0, ...hazriOf(s), ...(s.dada && { dada: { done: { ...s.dada.done }, kind: s.dada.kind } }), trays: trays(s, f.event) });

  // What today's recipes were worth: the same day several times over, with these recipes and with plain ones.
  const plain = plan => ({ ...plan, recipe: [3, 3, 3], brew: 1, masala: [], sweet: 'sugar', mix: plan.mix && Object.fromEntries(Object.keys(plan.mix).map(k => [k, plan.mix[k].map(() => 3)])) });
  function craft(c) {
    let d = 0; const N = 10; const flat = { plan: plain(c.plan), ...(c.turns && { turns: c.turns.map(x => ({ ...x, plan: plain(x.plan) })) }) };
    for (let i = 0; i < N; i++) for (const [other, m] of [[{}, 1], [flat, -1]]) { const x = simulate({ ...c, ...other, seed: c.seed + i * 7919, stock: null, adds: [] }); d += m * (x.rev + x.tips - x.extras - x.goods - x.wage - x.power); }
    return Math.round(d / N / 10) * 10;
  }
  // What one helper, upgrade or dish was worth on a day that has been played: the same day over and over, with it and without it.
  const REPLAYS = 16, profit = (c, sells) => { let d = 0; for (let i = 0; i < REPLAYS; i++) { const x = simulate({ ...c, seed: c.seed + i * 7919, stock: null, adds: [] }); if (sells) for (const k in x.sold) sells[k] = (sells[k] || 0) + x.sold[k] / REPLAYS; d += x.rev + x.tips - x.extras - x.goods - x.wage - x.power; } return d / REPLAYS; };
  function without(c, kind, id) { if (kind === 'town') return { ...c, town: null }; if (kind === 'deco') return { ...c, rq: 0, ...(c.joins && { joins: c.joins.map(j => ({ ...j, rq: 0 })) }) }; const f = kind === 'dish' ? 'know' : kind, cut = o => o && o[f] ? { ...o, [f]: { ...o[f], [id]: 0 } } : o; return { ...cut(c), ...(id === 'fridge' && { frozen: 0 }), joins: (c.joins || []).map(cut) }; }
  // everything on the payroll or on the shelf that a replay can take away
  const credits = c => [...Object.keys(c.staff).filter(k => c.staff[k]).map(k => ['staff', k]), ...['lights', 'tandoor', 'hall', 'sign', 'charpai', 'parking', 'tv', 'tarp', 'churn', 'samovar'].filter(k => c.up[k]).map(k => ['up', k]), ...(c.frozen ? [['up', 'fridge']] : []), ...DISHES.filter(k => on(c, k)).map(k => ['dish', k]), ...(c.rq ? [['deco', 'all']] : []), ...(c.town ? [['town', 'neki']] : [])];
  const bookKey = (sky, event) => sky + (event && EVENT[event].shift.some(Boolean) ? '+' + event : '');
  // Put the best recipes from the notebook for this kind of day into the plan
  function recall(s, key) {
    const b = s.book[key]; if (!b) return false; s.plan.recipe = [...b.recipe]; if (b.masala) { s.plan.brew = b.brew; s.plan.masala = [...b.masala]; s.plan.sweet = b.sweet || 'sugar'; }
    for (const k in MIX) for (const page of [k, pageOf(k, s.plan)]) if (b.dishes && b.dishes[page]) b.dishes[page].mix.forEach((v, i) => s.plan.mix[k][i] = v); return true;
  }

  function open(s, now, seed = (Math.random() * 2 ** 31) | 0) {
    s.told = arrived(s); // what has arrived was there to see on the morning it was opened
    // ice for the matka comes out of what the kitchen does not need
    const ice = matkaDay(s, s.next.weather) ? Math.max(0, Math.min(s.plan.matka | 0, MATKA.max, Math.floor((s.cash - afford(s, s.plan).cost) / blockPrice(s.market)))) : 0, iceCost = ice * blockPrice(s.market); s.cash -= iceCost; s.plan.matka = 0;
    const a = afford(s, forMatka(s, ice)), len = s.quick ? MIN : dayLen(s.planned), r = rng(seed ^ 77);
    const roof = rent(s), b = azhaOf(s) ? bakraNow(s) : null; s.cash += roof - a.cost; if (b && partOf(s) === 2) { b.got.cow = s.cash >= HISSA ? 1 : 0; s.cash -= HISSA * b.got.cow; } for (const g in a.buy) s.pantry[g] += a.buy[g]; freeze(s, a.plan);
    if (flagOf(s)) raise(s, 'school'); const st = s.plan.stall ? Math.max(0, Math.min(stallN(s), Math.floor(s.cash / JHANDI.buy))) : 0, short = st < stallN(s); s.cash -= st * JHANDI.buy;
    const hung = hangPlan(s, s.cash); s.cash -= hung.cost; s.pantry.packet += hung.n * GOODS.packet.pack; // after the kitchen is bought for
    s.run = { ctx: { ...ctx(a.stay ? { ...s, stay: a.stay } : s, s.next, a.plan, seed, { ...s.market }), stock: { ...s.pantry }, frozen: s.pantry.kulfi >= 1 ? 1 : 0, adds: [], regs: callers(s, seed), ...(ice && { matka: [{ t: 0, n: ice * MATKA.cups }] }), ...(s.fest && { fest: s.fest }) }, p: 0, rush: 0, ...(a.nofree && { nofree: 1 }), ...(a.stay > 1 && { nodeg: 1 }), start: now, end: now + len, paid: 0, tapped: 0, ...(roof && { roof }), ...(iceCost && { ice: iceCost }), spent: a.cost + hung.cost + iceCost, cut: a.cut, moments: [] };
    if (s.run.ctx.stall) { s.run.ctx.stall.n = st; if (short) s.run.fewer = st + 1; }
    { const ids = Object.keys(MOMENTS).filter(k => k !== s.lastMoment && (!MOMENTS[k].when || MOMENTS[k].when(s)) && !(fasts(s) && MOMENTS[k].day)); for (let i = 0; i < (len > 10 * MIN ? 2 : 1); i++) { const must = i ? -1 : ids.findIndex(k => MOMENTS[k].must), id = ids.splice(must < 0 ? r() * ids.length | 0 : must, 1)[0]; s.run.moments.push({ id, t: (fasts(s) ? .28 : .2) + i * .35 + r() * .2, done: null }); s.lastMoment = id; } }
    s.next = { ...s.next, weather: s.next.sky, odds: 100 }; // the day itself settles what the forecast guessed
    s.fest = null; s.buff = null; s.news = false; s.phase = 'day'; s.away = null; s.planned++;
    return s.run;
  }

  // What is being served right now, and changing it. Everyone who comes after a change gets the new recipe and price.
  const TURN = ['recipe', 'brew', 'masala', 'sweet', 'style', 'mix', 'price', 'ask'], turned = s => s.run.ctx.r >= 10 ? [...TURN, 'off'] : TURN;
  const serving = run => ({ ...run.ctx.plan, ...((run.ctx.turns || []).slice(-1)[0] || {}).plan });
  const same = (a, b) => { const n = Math.min(a.length, b.length); return String(a.slice(0, n)) === String(b.slice(0, n)); };
  // The dhaba as it stands while open. What was bought today is there from that moment, except the big ones, which wait for their opening day.
  const live = (s, plan = serving(s.run)) => ({ ...s.run.ctx, plan, staff: s.staff, know: s.know, ...(s.run.ctx.r >= 17 && { goat: mandiOf(s) && bakraNow(s).got ? 1 : 0 }), ...(s.run.ctx.r >= 10 && { up: { ...s.up, ...Object.fromEntries(BIG.map(k => [k, s.run.ctx.up[k]])) }, rq: raunaq(s) }), ...(s.run.ctx.r >= 11 && { wire: s.wire, lamp: s.run.ctx.up.lights || s.deco.at.lights !== 'laltain' && (s.run.ctx.r < 23 || wired(s)) ? 1 : 0 }) });
  const draft = s => ({ ...serving(s.run), ...Object.fromEntries(turned(s).map(k => [k, s.plan[k]])), qty: qtyNow(s) });
  // anything put on the menu during the day is made for as long as there are ingredients
  const qtyNow = s => { const q = { ...serving(s.run).qty }; for (const k in ITEMS) if (!(q[k] > 0) && on(live(s, s.plan), k)) q[k] = Math.max(5, s.plan.qty[k] | 0); return q; };
  // tells the running day that something about the dhaba itself has changed
  function joinNow(s) {
    const c = s.run.ctx, t = s.run.p || 0, all = c.joins = c.joins || [], j = { t, staff: { ...s.staff }, know: { ...s.know } }; if (c.r >= 10) { const x = live(s); j.up = { ...x.up }; j.rq = x.rq; if (c.r >= 11) { j.wire = x.wire; j.lamp = x.lamp; } if (c.r >= 17) j.goat = x.goat; }
    if (all.length && all[all.length - 1].t === t) all.pop(); all.push(j);
  }
  // decorations count as soon as they are up
  function noticed(s) { if (!s.run || !(s.run.ctx.r >= 10)) return false; const last = (s.run.ctx.joins || []).filter(j => j.up).pop() || s.run.ctx; if ((last.rq | 0) === raunaq(s) && !(s.run.ctx.r >= 11 && last.lamp !== live(s).lamp)) return false; joinNow(s); return true; }
  // what the wire runs beside the fridge: 'lights' or 'tv'
  function plugIn(s, id) { if (s.wire === id) return false; s.wire = id; if (s.run && s.run.ctx.r >= 11) joinNow(s); return true; }
  // which parts of the plan differ from what is being served: any of 'menu', 'recipe' and 'price'
  function changed(s) {
    const a = serving(s.run), b = s.plan, was = menu(live(s)), ks = s.run.ctx.r >= 10 ? menu(live(s, b)) : was, out = []; if (String(was) !== String(ks)) out.push('menu');
    if (!same(a.recipe, b.recipe) || a.brew !== b.brew || a.sweet !== b.sweet || String([...a.masala].sort()) !== String([...b.masala].sort()) || ks.some(k => STYLES[k] && a.style[k] !== b.style[k] || !ITEMS[k].made && MIX[k] && a.mix && !same(a.mix[k], b.mix[k]))) out.push('recipe');
    if (ks.some(k => a.price[k] !== b.price[k])) out.push('price'); return out;
  }
  function changeNow(s, res) {
    if (!s.run || !changed(s).length) return false; const c = s.run.ctx, t = s.run.p || 0, all = c.turns = c.turns || [], last = all[all.length - 1];
    if (last && !res.people.some(v => v.t > last.t && v.t <= t)) all.pop(); // nobody was served in between
    const qty = s.run.ctx.r >= 10 ? { qty: qtyNow(s) } : {}; const p = structuredClone({ ...Object.fromEntries(turned(s).map(k => [k, s.plan[k]])), ...qty }), was = serving(s.run).mix; if (p.mix && was && was.kulfi) p.mix.kulfi = [...was.kulfi]; all.push({ t, plan: p }); return true; // last night's kulfi stays as it is
  }
  function keepNow(s) { const p = structuredClone(serving(s.run)); for (const k of turned(s)) if (p[k] !== undefined) s.plan[k] = p[k]; s.plan.mix = fullMix(p.mix, bookKey(s.run.ctx.sky, s.run.ctx.event)); s.plan.ask = p.ask || 'own'; }
  // What new prices should do to the rest of the day, next to carrying on: money and stars
  function ahead(s) {
    const c = live(s), f = { weather: c.sky, event: c.event }, H = hoursOf(c, c.event), p = (s.run.p || 0) * H.length, left = H.reduce((a, h, i) => a + h * clamp(i + 1 - p, 0, 1), 0) / total(H);
    const now = foresee({ ...c, plan: serving(s.run) }, f), then = foresee({ ...c, plan: { ...serving(s.run), price: s.plan.price } }, f); return { left, people: now.n * left, money: (then.money - now.money) * left, stars: (then.dRep - now.dRep) * left };
  }
  // Small choices that turn up while the dhaba is open. Whoever it is waits a while and then leaves. Ignoring them costs nothing.
  // Each choice returns [money, reputation, what happened, what the goods that came in are worth]. z is a fair amount of money for
  // the dhaba today, n how many cups they ask for, and w hands out cups and plates from the kitchen, for as long as there is any.
  // Two men want you to settle a price. The right word is the one nearer to what such an animal goes for that day.
  const LENT = 4, salis = s => { const R = rng(s.day * 613 + 7), b = BAKRE[1 + R() * 5 | 0], w = b.worth * FALLS[1], right = R() < .5 ? 0 : 1; return { what: WHATS[b.id], ask: to50(w * (right ? 1.6 : 1.12)), bid: to50(w * (right ? .92 : .5)), right }; }, WHATS = { beetal: 'this Beetal', kajli: 'this Kajli chhatra', nachi: 'this Nachi', makhi: 'this Makhi Cheeni', panah: 'this Dera Din Panah' };
  const MOMENTS = {
    toli: { who: 'Boys on motorcycles', must: 1, ask: .06, min: 6, max: 16, when: s => !!azadiOf(s), text: (s, w) => `Azadi Mubarak, ustaad! ${w.n} of us, no silencers. Zara wheelie dikhayein?`, a: ['Bikes off, chai on the house', (s, w) => { const c = w.serve(w.n); return c.n ? [-c.gas, .07, 'They parked in a row and drank it like gentlemen. The street could hear itself again.'] : [0, .02, 'There was no chai left, but they pushed the bikes past the houses all the same.']; }], b: ['Let them ride', (s, w) => w.r < .5 ? [w.z * .2, -.01, 'A crowd came out to watch, and stayed for chai.'] : [-w.z * .15, -.1, 'One of them came down on the road. A few scratches, thank God, and a doctor’s bill you could not leave to him.']] },
    dor: { who: 'Man with a carton', must: 1, when: s => (kitesOf(s) || {}).n === 1, text: (s, w) => `Chemical dor, ustaad. Yeh carton shaam tak counter ke neeche rakh lo? Rs ${Math.round(w.price * 12 / 50) * 50} for you.`, a: ['Not under my roof', () => [0, .05, 'You sent him off. That string cuts throats on the road, and everybody heard you say so.']], b: ['Take the money', (s, w) => w.r < .45 ? [Math.round(w.price * 12 / 50) * 50, 0, 'He came back for it after dark. You did not sleep well.'] : [-w.price * 20, -.12, 'The police found it under your counter. You paid a fine, and the whole road knows.']] },
    salis: { who: 'Buyer and trader', must: 1, when: s => (mandiOf(s) || {}).n === 2, text: s => { const q = salis(s); return `Ustaad, faisla aap karein! He wants Rs ${q.ask.toLocaleString('en-US')} for ${q.what}, I say Rs ${q.bid.toLocaleString('en-US')}.`; }, a: ['The trader is nearer', s => salis(s).right === 0 ? [0, .06, 'You said a fair word. They shook hands on it, and both had chai.'] : [0, -.02, 'The buyer walked off. A man behind him said that was not worth half of it.']], b: ['The buyer is nearer', s => salis(s).right === 1 ? [0, .06, 'You said a fair word. They shook hands on it, and both had chai.'] : [0, -.02, 'The trader laughed and led the animal away. It was worth far more.']] },
    gosht: { who: 'Apa from next door', must: 1, when: s => (azhaOf(s) || {}).n === 2 && !!s.up.fridge, text: () => `Hamara fridge bhar gaya hai. Kal tak ${LENT} kilo gosht rakh lein?`, a: ['Make room for it', s => { s.lent = LENT; return [0, .06, `Your fridge holds ${LENT} kg less tonight. She has told the whole street how kind you are.`]; }], b: ['There is no room', () => [0, 0, 'She tried the bakery next. Everybody’s fridge is full today.']] },
    inspector: { who: 'Food inspector', text: () => 'Kitchen check! Or, you know... chai pani ka kuch?', a: ['Show the kitchen', (s, w) => w.r < .55 ? [0, .12, 'Spotless. He told everyone in town.'] : [-w.z * .6, 0, 'He found a dirty pateela and wrote a fine.']], b: ['Give him chai pani', (s, w) => [-w.z * .1, -.07, 'He left smiling. Your customers saw all of it.']] },
    milkman: { who: 'Milkman', day: 1, text: (s, w) => `5 L for Rs ${w.milk}, ustaad. Bilkul khaalis... almost.`, a: ['Buy the cheap milk', (s, w) => { if (s.cash < w.milk) return [0, 0, 'You did not have the money on you, so he rode on.']; const q = 5 * GOODS.milk.unit; addStock(s, 'milk', q); const v = q * goodPrice('milk', s.run.ctx.market); return w.r < .5 ? [-w.milk, 0, 'Not bad at all. 5 L of milk is in your kitchen.', v] : [-w.milk, -.1, 'It was half water, and people could tell. You still got 5 L.', v]; }], b: ['No thanks', () => [0, .03, 'Regulars like that you are picky.']] },
    udhaar: { who: 'Truck driver', ask: .12, max: 20, text: (s, w) => `Bhai, ${w.n} cup udhaar pe, sab truck walon ke liye? Pakka, kal double dunga.`, a: ['Give him credit', (s, w) => { const c = w.serve(w.n); if (!c.n) return NOCHAI; s.owed += Math.round(c.n * w.price * 2); return [-c.gas, .03, `He took ${c.n} ${cupsOf(c.n)} and drove off. We will see tomorrow.`]; }], b: ['Cash only', (s, w) => { const c = w.serve(1); return c.n ? [w.price - c.gas, 0, 'He shrugged and paid for one cup.'] : NOCHAI; }] },
    family: { who: 'Stranded family', text: () => 'Gaari kharab ho gayi. Can the children sit here a while?', a: ['Free chai for all of them', (s, w) => { const c = w.serve(5, 1); return c.n ? [-c.gas, .13, 'They told the whole road about you.', 0, 1] : [0, .04, 'There was no chai left, but they thanked you for the shade.']; }], b: ['They can sit', () => [0, .02, 'They rested and moved on.']] },
    vlogger: { who: 'Food vlogger', ask: .08, min: 4, max: 10, text: (s, w) => `Feed me and my crew of ${w.n} for a video? 200k followers, bhai!`, a: ['Feed them all', (s, w) => { const c = w.serve(w.n, 1); if (!c.n) return [0, 0, 'You had nothing left to put on camera.']; const hit = w.r < .65; if (hit) s.buff = { foot: 1.35, text: 'The video is going viral. Expect a much bigger crowd.' }; return [-c.gas, .02, hit ? 'The video is out! Tomorrow will be busy.' : 'They ate everything. The video never came out.']; }], b: ['Everyone pays', (s, w) => { const c = w.serve(1); return c.n ? [w.price - c.gas, 0, 'One of them paid for a cup, and took one photo.'] : [0, 0, 'They took one photo and left.']; }] },
    bus: { who: 'Bus conductor', ask: .3, min: 10, max: 50, text: (s, w) => `Chhota sa stop hai! ${w.n} chai, but give me a rate.`, a: [w => `Rs ${w.rate} a cup`, (s, w) => { const c = w.serve(w.n); return c.n ? [c.n * w.rate - c.gas, 0, c.n < w.n ? `You had enough left for ${c.n} ${cupsOf(c.n)}, and they took it all.` : `${c.n} cups in ten minutes. Shabaash!`, 0, 0, c.n] : NOCHAI; }], b: [w => `Full price, Rs ${w.price}`, (s, w) => { if (w.r > w.yes) return [0, -.03, 'Too much for him. The bus went to the next dhaba.']; const c = w.serve(w.n); return c.n ? [c.n * w.price - c.gas, 0, c.n < w.n ? `He grumbled, and paid in full for the ${c.n} ${cupsOf(c.n)} you had left.` : 'He grumbled, and paid in full.', 0, 0, c.n] : NOCHAI; }] },
    wallet: { who: 'Rickshaw driver', text: () => 'Ustaad, someone left a fat wallet on the charpai.', a: ['Find the owner', (s, w) => w.r < .3 ? [w.z * .2, .1, 'It took you an hour, and the owner gave you a reward.'] : [-w.z * .2, .1, 'You found the owner, who cried with relief. It cost you an hour of work.']], b: ['Keep it safe under the counter', () => [0, .03, 'The owner came back for it, very relieved.']] },
    rival: { who: 'The dhaba down the road', ask: .15, min: 5, max: 20, text: () => 'Their new board says: Chai half price today!', a: [w => `Send out ${w.n} free cups`, (s, w) => { const c = w.serve(w.n); return !c.n ? [0, 0, 'You had no chai left to send out.'] : w.r < .7 ? [-c.gas, .08, 'One sip and they came back to you.'] : [-c.gas, 0, 'They drank the free chai and left.']; }], b: ['Ignore them', (s, w) => w.r < .5 ? [0, 0, 'Their chai was half as good too.'] : [0, -.04, 'You lost a few regulars today.']] },
    qawwal: { who: 'Travelling qawwals', day: 1, text: () => 'Let us sing here a while, and share the tips?', a: ['Let them sing', (s, w) => w.r < .5 ? [w.z * .3, .06, 'The whole road stopped to listen.'] : [-w.z * .3, .03, 'They sang for an hour, and ate for two.']], b: ['Not today', () => [0, 0, 'They sang one line anyway.']] },
  };
  const cupsOf = n => n === 1 ? 'cup' : 'cups', NOCHAI = [0, 0, 'There was no chai left to give, so they drove on.'], STAY = 1 / 3; // the part of the day somebody waits for an answer
  // 0 not here yet, 1 waiting for an answer, 2 answered or gone
  const momentIs = (m, p) => m.done || p >= m.t + STAY ? 2 : p >= m.t ? 1 : 0, momentNow = (s, p) => s.run && s.run.moments.find(m => momentIs(m, p) === 1);
  // Cups from the kitchen for people who are not in the queue, with a plate each if there is food. What they use is gone from the pantry.
  function handOut(s, n, food) {
    const plan = serving(s.run), c = live(s), got = { n: 0, gas: 0 };
    for (const k of ['chai', ...(food ? menu(c).filter(isSide).slice(0, 1) : [])]) {
      const lv = levels(s, simulate(s.run.ctx)), U = Object.entries(uses(k, plan)).filter(x => x[1]), can = plan.qty[k] > 0 ? Math.max(0, Math.min(n, ...U.filter(([g]) => !GOODS[g].soft).map(([g, q]) => Math.floor(lv[g] / q)))) : 0; if (!can) { if (k === 'chai') break; continue; }
      for (const [g, q] of U) { const v = Math.min(lv[g], q * can); if (v > 0) { addStock(s, g, -v); s.run.rush = (s.run.rush || 0) + v * goodPrice(g, s.run.ctx.market, plan.lg); } } got.gas += extra(k, plan) * can; if (k === 'chai') got.n = can;
    } return got;
  }
  // everything a choice needs to know about the day it turns up in
  function moment(s, m) {
    const d = MOMENTS[m.id], c = live(s), f = { weather: c.sky, event: c.event }, price = c.plan.price.chai, w = { price, rate: Math.max(1, Math.round(price * .8)), milk: Math.round(5 * GOODS.milk.unit * goodPrice('milk', c.market) * .05) * 10 };
    if (d.ask) w.n = clamp(Math.round(foresee(c, f).n * d.ask / 5) * 5, d.min || 5, d.max); w.yes = clamp(1.05 * willing(price / fairNow(c, 'chai', c.plan, f)) - .3, .1, .75);
    const say = x => typeof x === 'function' ? x(w) : x; return { ...w, who: d.who, text: d.text(s, w), a: say(d.a[0]), b: say(d.b[0]) };
  }
  function decide(s, m, pick) {
    const res = simulate(s.run.ctx), w = { ...moment(s, m), z: Math.max(400, res.rev * .4), r: rng(s.run.ctx.seed + m.id.length * 31 + pick)(), serve: (n, food) => handOut(s, n, food) }, out = MOMENTS[m.id][pick ? 'b' : 'a'][1](s, w);
    const money = Math.max(-Math.max(0, s.cash), Math.round(out[0] / 10) * 10); s.cash += money; const was = s.rep; s.rep = clamp(s.rep + out[1], .5, 5);
    m.done = { money, rep: s.rep - was, text: out[2], worth: Math.round(out[3] || 0), cups: out[5] || 0 }; if (out[4] && !s.deco.own.photo) m.done.text += gift(s, 'photo') ? ' They sent a photo, and it is up on your wall. Step inside to see it.' : ' They sent a photo. Step inside and make room for it on the wall.'; return m.done;
  }

  // ---- the gullak: a clay pot to save in for one thing at a time. A share of each day's profit goes in at closing, but never the
  // money the next shopping needs, and customers who liked their cup drop in some change. Nothing in it is ever lost.
  const SHARES = [0, .25, .5, 1], potIn = s => s.pot ? s.pot.in : 0;
  const price = (s, kind, id) => (kind === 'staff' ? STAFF[id].cost[s.staff[id] | 0] : kind === 'up' ? UPGRADES[id].cost[s.up[id] | 0] : kind === 'dish' ? s.know[id] ? 0 : ITEMS[id].learn : kind === 'spice' ? s.spice[id] ? 0 : SPICE[id].cost : kind === 'road' ? roadCost(s) : kind === 'neki' ? !s.neki || s.neki.on === id || s.neki.ready === id || stands(s, id) ? 0 : WORKS[id].cost : s.deco.own[id] ? 0 : decoCost(s, id)) || 0;
  const potCost = s => s.pot ? price(s, s.pot.kind, s.pot.id) : 0, potLeft = s => Math.max(0, potCost(s) - potIn(s));
  function saveFor(s, kind, id) { if (!price(s, kind, id) || waits(s, kind, id) || notYet(s, kind, id) || kind === 'up' && UPGRADES[id].cook && !s.staff.nasreen) return false; const p = s.pot || { in: 0, part: .5 }; s.pot = { ...p, kind, id, from: s.day, gave: 0, who: 0 }; const over = s.pot.in - potCost(s); if (over > 0) { s.pot.in -= over; s.cash += over; } return true; }
  function potPut(s, v) { if (!s.pot) return 0; v = Math.round(clamp(v, 0, potLeft(s))); s.pot.in += v; return v; }
  function potAdd(s, v) { const q = potPut(s, Math.min(v, s.cash)); s.cash -= q; return q; }
  function potOut(s) { const v = potIn(s); if (s.pot) { s.cash += v; s.pot.in = 0; } return v; }
  // what a day's profit adds: the chosen share, as long as enough stays for the next shopping
  function potShare(s, profit) { return s.pot ? potAdd(s, Math.max(0, Math.min(profit * s.pot.part, s.cash - shopping(s, s.plan).cost * 1.1))) : 0; }
  const canBreak = s => !!s.pot && potCost(s) > 0 && potIn(s) + s.cash >= potCost(s) && (s.pot.kind !== 'road' || canPay(s)) && (s.pot.kind !== 'neki' || !s.neki.on && !s.neki.ready) && !(s.pot.kind === 'staff' && lifeOf(s, s.pot.id).gone);
  // Break it: everything inside comes out, the thing is bought, and whatever is over goes to the cashbox
  function potBreak(s) {
    if (!canBreak(s)) return null; if (s.pot.kind === 'road') { const p = s.pot; return payRoad(s) && { ...p, days: s.day - p.from }; } const p = s.pot, { kind, id } = p, was = s.cash; s.cash += p.in; s.pot = null; s.breaking = kind + id; // what was saved for is bought, arrived or not
    const ok = kind === 'staff' || kind === 'up' ? buy(s, kind, id) : kind === 'dish' ? learnDish(s, id) : kind === 'spice' ? learn(s, id) : kind === 'neki' ? build(s, id) : buyDeco(s, id, KINDS[DECOR[id].kind].spots.find(k => !s.deco.at[k]) || KINDS[DECOR[id].kind].spots[0]);
    delete s.breaking; if (!ok) { s.cash = was; s.pot = p; return null; } return { ...p, days: s.day - p.from };
  }
  // change from customers who liked what they had, up to this moment of the day
  function change(res, p) { let m = 0, n = 0; for (const v of res.people) if (v.t <= p && v.got && v.mood > .7) { m += Math.max(1, Math.round(v.pay * .05)); n++; } return [m, n]; }
  // Money reaches the cashbox as customers pay, so it can be spent before closing time.
  function takings(run, res, p) { let m = 0; for (const v of res.people) if (v.t <= p) m += v.net; for (const r of res.trays || []) if (r.t <= p) m -= r.gas; if (res.table && res.table.t <= p) m -= res.table.gas; return Math.max(0, m); }
  function collect(s, res, now) {
    const p = clamp((now - s.run.start) / (s.run.end - s.run.start), 0, 1), all = takings(s.run, res, 1);
    const due = Math.round(takings(s.run, res, p) * (1 - Math.min(1, (res.wage + res.power) / Math.max(1, all))));
    const was = s.run.change || change(res, s.run.p || 0), is = change(res, p); if (s.pot) { const q = potPut(s, is[0] - was[0]); s.pot.gave += q; if (q) s.pot.who += is[1] - was[1]; s.run.gave = (s.run.gave || 0) + q; } s.run.change = is; greet(s, res, p);
    s.cash += due - s.run.paid; s.run.paid = due; s.run.p = p; return p;
  }
  // Cold goods: what fits in the fridge overnight keeps, half of the rest goes sour, and ice melts. Ice gets the last free space.
  // The dearest goes in first. Whatever a player already had when the fridge got its limit stays safe until it is used (s.spare).
  const SOURS = .5, FRIDGE = [0, 10, 30], COLD = Object.keys(GOODS).filter(g => GOODS[g].kind === 'cold'), spoils = g => GOODS[g].melts ? 1 : SOURS, kilos = q => COLD.reduce((a, g) => a + (q[g] || 0) / GOODS[g].unit, 0), space = s => s.up.fridge ? FRIDGE[s.up.fridge] + (s.spare || 0) - (s.lent || 0) : 0;
  // The freezer of the big fridge fills its ice tray every night. The tray has a place of its own, so it takes nothing from the 30 kg.
  // s.iced: how much of the ice in the pantry is from the tray, as it was this morning. It costs nothing and is used before bought ice.
  const TRAY = 5 * GOODS.barf.unit, tray = s => (s.up.fridge | 0) > 1 ? TRAY : 0;
  function makeIce(s) { const n = Math.max(0, tray(s) - (s.iced || 0)); s.pantry.barf += n; s.iced = (s.iced || 0) + n; return n; }
  // what is in the tray at this moment
  function trayNow(s, lv) { if (!s.run) return Math.min(s.iced || 0, lv.barf); const c = s.run.ctx, had = c.stock.barf + (c.adds || []).reduce((a, x) => a + (x.g === 'barf' ? x.q : 0), 0); return Math.min(lv.barf, Math.max(0, (c.iced || 0) - (had - lv.barf))); }
  function chill(s, q, free = space(s), iced = s.iced || 0) {
    const inside = {}, out = {}, t = Math.min(iced, q.barf || 0); for (const g of [...COLD].sort((a, b) => GOODS[b].base - GOODS[a].base)) { const u = GOODS[g].unit, own = g === 'barf' ? t : 0, k = Math.min(free, ((q[g] || 0) - own) / u); inside[g] = k * u + own; out[g] = (q[g] || 0) - own - k * u; free -= k; }
    return { inside, out, tray: t / GOODS.barf.unit, kg: kilos(inside) - t / GOODS.barf.unit, over: kilos({ ...out, barf: 0 }), ice: out.barf / GOODS.barf.unit, space: space(s) };
  }
  // the most that is safe above the limit is what is still there from before it
  const useSpare = (s, most = Infinity) => { s.spare = s.up.fridge ? Math.min(most, Math.max(0, kilos(s.pantry) - Math.min(s.iced || 0, s.pantry.barf) / GOODS.barf.unit - FRIDGE[s.up.fridge])) : 0; };
  const PROOF = 8;
  // Atta used to include the ghee, and besan the oil. What is in the pantry is split the same way.
  function modern(s) { s.pantry.ghee = (s.pantry.ghee || 0) + s.pantry.atta + s.pantry.besan * .48; for (const m in SPICE) if (s.spice[m] && !SPICE[m].sweet) s.pantry[m] = Math.max(s.pantry[m] || 0, GOODS[m].pack * GOODS[m].unit); }
  // what a day leaves behind in the roznamcha. n: all the money of the day, c: people served, r: stars, o: how many found it sold out, k: the dish that brought in the most, g: who wanted something, and how that went
  function pageOfDay(l, g) {
    const n = l.net + (l.extra || 0) + (l.moments || 0) + ['bazaar', 'camp', 'shadi', 'stall'].reduce((a, k) => a + (l[k] ? l[k].paid || 0 : 0), 0), pr = l.plan && l.plan.price || {}, k = Object.keys(l.sold || {}).filter(x => l.sold[x]).sort((a, b) => l.sold[b] * (pr[b] || 0) - l.sold[a] * (pr[a] || 0))[0];
    return { d: l.day, n: Math.round(n), c: l.served, r: Math.round(l.rep * 100) / 100, w: l.sky, ...(l.event && { e: l.event }), t: Math.round((l.taste || 0) * 100), ...(k && { k, q: l.sold[k] }), ...(l.lost && l.lost.out > 5 && { o: l.lost.out }), ...(g && { g }) };
  }
  // Closing up for the day whenever the player likes. Those who have been are counted; the caller then closes the day as usual.
  const HALF = .5;
  function shutUp(s, now) {
    if (!s.run) return false; const p = clamp((now - s.run.start) / (s.run.end - s.run.start), 0, 1); if (p >= 1) return false;
    collect(s, simulate(s.run.ctx), now); s.run.ctx.shut = p; s.run.end = now; jot(s, 'shut'); return true;
  }
  function close(s, res) {
    const c = s.run.ctx; collect(s, res, s.run.end);
    // ice from the tray was never paid for, so what was used of it is money saved
    const ice = Math.min(res.used.barf || 0, c.iced || 0); let sour = 0, saved = ice * goodPrice('barf', c.market); const soured = {}; s.iced = Math.max(0, (c.iced || 0) - (res.used.barf || 0));
    for (const g in GOODS) s.pantry[g] = Math.max(0, s.pantry[g] - res.used[g]);
    const cold = chill(s, s.pantry, s.up.fridge && !seven(c) ? Infinity : undefined);
    for (const g of COLD) { saved += (cold.inside[g] - (g === 'barf' ? cold.tray * GOODS[g].unit : 0)) * spoils(g) * goodPrice(g, c.market); const q = cold.out[g] * spoils(g); if (q >= 1) { s.pantry[g] -= q; if (!GOODS[g].melts) soured[g] = q; sour += q * goodPrice(g, c.market); } }
    if (c.plan.lg) modern(s);
    if (c.snack) s.snacked = res.snacks | 0;
    useSpare(s, seven(c) ? s.spare : Infinity); makeIce(s);
    sour = Math.round(sour); const was = s.rep; s.rep = clamp(s.rep + res.dRep + (c.fest ? FEST[c.fest.how].rep * (c.shut ?? 1) : 0), .5, 5);
    if (c.shut != null) { s.cash = Math.max(0, s.cash); if (c.shut < HALF) s.skim = (s.skim | 0) + 1; } // open for under half a day: it brings nothing new nearer
    const key = bookKey(c.sky, c.event), old = s.book[key], dishes = { ...(old && old.dishes) };
    // the notebook wants proof: a recipe changed during the day counts once enough people have had it
    const mine = res.menus.filter(m => !m.auto), proven = (m, k) => res.menus.length === 1 || m.sold[k] >= PROOF, plan = res.main.asked || res.main.plan;
    for (const m of mine) {
      const q = m.plan, was = s.book[key]; if (!was || (proven(m, 'chai') && (m.taste > was.taste || !was.masala))) s.book[key] = { recipe: [...q.recipe], brew: q.brew, masala: [...q.masala], sweet: q.sweet, taste: m.taste };
      for (const k in m.tastes) { const page = pageOf(k, q); if (m.sold[k] && proven(m, k) && !(dishes[page] && dishes[page].taste >= m.tastes[k])) dishes[page] = { mix: fullMix(q.mix, key)[k].slice(0, page === k ? MIX[k].parts.length : undefined), taste: m.tastes[k] }; }
    } s.book[key].dishes = dishes;
    const hands = wellMade(res), earned = practise(s, hands);
    const notes = []; for (const m of mine) { const ck = comboOf(m.plan); if (!ck || s.combos[ck] || !m.sold.chai || !proven(m, 'chai')) continue; s.combos[ck] = s.day; jot(s, 'combo.' + ck); s.rep = clamp(s.rep + .08, .5, 5); notes.push(`New recipe found: ${COMBO[ck]}! People are talking about it.`); }
    const copy = bookDada(s, c, mine, proven); if (copy && copy.mine) notes.push(`${copy.mine} is out, from your own page. People are talking about it.`);
    const ends = s.served + res.served + s.run.moments.reduce((a, m) => a + (m.done && m.done.cups || 0), 0); for (const x of award({ ...s, served: ends }, c, res.served)) notes.push(x[1] ? `${x[0]} is yours, and already in its place. Step inside to see it.` : `${x[0]} is yours. Step inside and make room for it.`);
    let owed = 0; if (s.owed && s.owedDay !== s.day && s.owedDay) { if (rng(c.seed ^ 5)() < .55) { owed = s.owed; s.cash += owed; notes.push('The truck driver came back and paid double, as promised.'); } else notes.push('The truck driver never came back. Lesson learned.'); s.owed = 0; s.owedDay = 0; } else if (s.owed) s.owedDay = s.day;
    const said = s.run.moments.filter(m => m.done), moments = said.reduce((a, m) => a + m.done.money + (m.done.worth || 0), 0) + owed, group = said.reduce((a, m) => a + (m.done.cups || 0), 0);
    const goods = res.goods + Math.round(s.run.rush || 0), net = res.rev + res.tips - res.extras - res.wage - res.power - goods - sour - (s.run.ice || 0) + (s.run.roof || 0);
    const thirst = c.matka || c.sky === 'heat' && res.lost.noLassi ? { had: (c.matka || []).reduce((a, x) => a + x.n, 0), used: res.water | 0, lost: res.lost.noLassi, sky: c.sky } : null; if (thirst && c.sky === 'heat') s.thirst = thirst;
    s.total += Math.max(0, net); s.served += res.served + group;
    const spare = bookFeast(s, res, c.holy), over = c.dish ? bookDish(s, s.day) : [];
    if (c.tyohar && c.tyohar.n > 1) s.plan.roof = 0; const azha = bookAzha(s, c.tyohar), stall = bookStall(s, res, c), camp = bookCamp(s, res, c.tyohar); if (c.tyohar && c.tyohar.id === 'azadi') s.plan.stall = s.plan.baja = 0; const shadi = bookShadi(s, res, c.shadi); s.lent = 0; if (c.tyohar && c.tyohar.n > 2) s.plan.camp = 0; const crewed = bookCrew(s, c), built = workDay(s);
    // everything the day brought together, visitors and new recipes too
    if (c.swell) s.rep = Math.min(s.rep, Math.max(.5, c.rep + c.swell));
    const { people, menus, main, stall: flags, ...rest } = res;
    s.last = { ...(thirst && { thirst }), ...(s.run.ice && { ice: s.run.ice }), ...(c.shut != null && { shut: c.shut }), ...(built && { built }), ...(azha && { azha }), ...(copy && copy.w && { copy }), ...(stall && { stall }), ...(c.flag && { flag: { ...s.azadi } }), ...(camp && { camp }), ...(shadi && { shadi }), ...(crewed && { crewed }), ...(c.shadi && { wed: c.shadi }), ...(c.holy && { holy: c.holy }), ...(c.tyohar && { tyohar: c.tyohar, roof: c.roof, rent: s.run.roof || 0 }), ...(spare.length && { spare }), ...(over.length && { past: over }), ...(c.dish && on(c, c.dish) && { dish: c.dish }), ...(s.run.nofree && { nofree: 1 }), ...(s.run.fewer && { fewer: 1 }), ...(s.run.nodeg && !shadi && { nodeg: 1 }), ...rest, hands, stars: earned, metered: !!c.up.lights, fest: c.fest, goods, net, sour, soured, saved: Math.round(saved), moments, group, notes, kept: Math.floor(s.pantry.kulfi), extra: s.run.tapped, day: s.day, ...(weekOf(c) && { dow: c.dow }), season: c.season, weather: c.weather, sky: c.sky, event: c.event, plan, turned: mine.length - 1, craft: c.r ? craft(c) : 0, played: { ...c, plan: c.turns ? c.plan : null, stock: null, adds: [] }, was, rep: s.rep, cut: s.run.cut };
    if (res.trays) { const b = bookTrays(s, res, dayOf(s)); s.served += b.cups + (camp ? camp.cups : 0) + (shadi ? shadi.cups : 0); b.asks = newShop(s); if (b.cups || b.paid || b.asks || b.left.length) s.last.bazaar = b; } delete s.last.trays;
    const gave = s.run.gave || 0, tapped = s.run.tapped, guest = said.length ? [said[said.length - 1].id, said[said.length - 1].done.text] : null; s.seen = s.run.end; s.run = null; s.phase = 'result'; s.day++; const kameti = kamDay(s); if (kameti) s.last.kameti = kameti;
    s.next = roll(s.planned, c.sky, s.up.radio, Math.random, s.day); newMarket(s); settle(s);
    if (s.pot) { const put = potShare(s, Math.max(0, net + moments + tapped + (s.last.bazaar ? s.last.bazaar.paid : 0) + (camp ? camp.paid : 0) + (stall ? stall.paid : 0) + (shadi ? shadi.paid : 0))); s.last.pot = { put, gave }; }
    if (writeDay(s, pageOfDay(s.last, guest))) s.last.top = 1;
  }
  // Prices wander, and drift back towards normal
  const wander = (was, R) => { const o = {}; for (const g in GOODS) if (!GOODS[g].made) { const m = was[g]; o[g] = Math.round(clamp(m + (1 - m) * .45 + (R() - .5) * .62 + (R() < .1 ? .25 : 0), .65, 1.6) * 100) / 100; } return o; };
  function newMarket(s, R = Math.random) { Object.assign(s.market, s.mandi || wander(s.market, R)); s.market.off = offs(s); if (s.next.event === 'petrol') for (const g in GOODS) if (!GOODS[g].made) s.market[g] = Math.min(1.6, s.market[g] + .15); s.mandi = perk(s, 'master') ? wander(s.market, R) : null; }
  const room = (s, g) => GOODS[g].cap * (s.up.store ? 4 : 1) * GOODS[g].unit;
  // While open, new stock goes straight to the kitchen
  function addStock(s, g, q) { s.pantry[g] += q; if (s.run) s.run.ctx.adds.push({ t: s.run.p || 0, g, q }); }
  // What is on the shelf right now: the pantry less what customers have had so far
  function levels(s, res) {
    const out = { ...s.pantry }; if (!s.run) return out; const p = s.run.p || 0;
    for (const v of res.people) { if (v.t > p) break; if (v.snack) out.packet = Math.max(0, out.packet - 1); for (const k of [v.got, v.food]) if (k) for (const [g, q] of k === 'chai' && v.use ? Object.entries(v.use) : res.menus[v.s].U[k]) out[g] = Math.max(0, out[g] - q); } for (const r of res.trays || []) if (r.t <= p) for (const g in r.use) out[g] = Math.max(0, out[g] - r.use[g] * r.n); return out;
  }
  // dishes on the menu that the kitchen cannot make another of right now
  function soldOut(s, res) { if (!s.run) return []; const lv = levels(s, res), plan = serving(s.run); return menu(live(s)).filter(k => Object.entries(uses(k, plan)).some(([g, q]) => !GOODS[g].soft && lv[g] < q)); }
  // cups for the bazaar that have not gone out yet
  const toCarry = s => (s.run ? (s.run.ctx.trays || []).filter(r => r.t > (s.run.p || 0)) : trays(s)).reduce((a, r) => a + r.n, 0);
  // How many servings each good is still enough for, and whether that will last until closing
  // low means both: under the player's warning level (a share of everything brought in today), and not enough to reach closing
  function gauge(s, res, then) {
    const lv = levels(s, res), plan = s.run ? then || serving(s.run) : s.plan, had = g => (c.stock ? c.stock[g] : 0) + (c.adds || []).reduce((a, x) => a + (x.g === g ? x.q : 0), 0), c = s.run ? live(s, plan) : s, f = s.run ? { weather: c.sky, event: c.event } : s.next, rest = s.run ? 1 - (s.run.p || 0) : 1, d = foresee(c, f).sell, out = [], cups = toCarry(s), pot = cups ? uses('chai', plan) : {};
    for (const g in GOODS) {
      if (GOODS[g].made) continue; let per = 0, want = 0, first = ''; for (const k in ITEMS) if (on(c, k) && plan.qty[k] > 0) { const q = uses(k, plan)[g]; if (q) { per = per || q; first = first || k; want += q * d[k] * rest; } } if (!per) continue; want += (pot[g] || 0) * cups;
      out.push({ g, q: lv[g], want, serves: Math.floor(lv[g] / per), out: lv[g] < per, short: lv[g] < want * .85, low: s.run ? lv[g] < want * .85 && lv[g] <= had(g) * s.warn / 100 : false, unit: ITEMS[first].unit, side: isSide(first) });
    } return out;
  }
  // The store room's view of each good: what is there, what today should use, and what the night will take.
  // start counts what opening will buy, so before opening this describes the day as planned.
  function outlook(s, res) {
    const lv = levels(s, res), open = !!s.run, plan = open ? serving(s.run) : s.plan, c = open ? live(s, plan) : s, f = open ? { weather: c.sky, event: c.event } : s.next;
    const d = foresee(c, f).sell, rest = open ? 1 - (s.run.p || 0) : 1, bring = open ? {} : afford(s, plan).buy;
    const cups = toCarry(s), pot = cups ? uses('chai', plan) : {}, more = open ? 0 : toFreeze(s, plan), ice = more ? recipeOf('kulfi', plan) : {};
    if (!open) bring.packet = hangPlan(s, s.cash - afford(s, plan).cost).n * GOODS.packet.pack;
    const list = Object.keys(GOODS).filter(g => !GOODS[g].made && (lv[g] >= 1 || stocks(s, g))).map(g => {
      let day = (ice[g] || 0) * more; for (const k in ITEMS) if (on(c, k) && plan.qty[k] > 0) day += (uses(k, plan)[g] || 0) * d[k];
      if (g === 'packet') day = open && !s.run.ctx.snack ? 0 : s.snacked || 12;
      const buy = bring[g] || 0, start = lv[g] + buy, tray = (pot[g] || 0) * cups, use = Math.min(start, day * rest + tray), left = start - use; day += open ? 0 : tray;
      return { g, q: lv[g], buy, start, use, left, day, days: day ? start / day : 0, room: room(s, g), short: start < (day * rest + (open ? tray : 0)) * .85 };
    });
    const safe = s.up.fridge && open && !seven(s.run.ctx), now = trayNow(s, lv), barf = list.find(x => x.g === 'barf'), cold = chill(s, Object.fromEntries(list.map(x => [x.g, x.left])), safe ? Infinity : undefined, Math.max(0, now - (barf ? barf.use : 0)));
    for (const x of list) { x.sour = cold.out[x.g] ? cold.out[x.g] * spoils(x.g) : 0; x.worth = x.sour * goodPrice(x.g, s.market); x.tray = x.g === 'barf' ? cold.tray * GOODS.barf.unit : 0; }
    list.cold = { ...cold, now: now / GOODS.barf.unit, safe, kulfi: Math.floor(lv.kulfi || 0), more }; return list;
  }
  // 0 to 3 sacks, cans or pots of each good, for the picture
  const shelf = (s, res) => { const lv = levels(s, res), out = {}; if (s.up.fridge) Object.assign(lv, chill(s, lv, undefined, trayNow(s, lv)).out); for (const g in GOODS) { const k = lv[g] / GOODS[g].unit / GOODS[g].cap; out[g] = lv[g] < GOODS[g].unit * GOODS[g].pack / 4 ? 0 : k < .4 ? 1 : k < 1.2 ? 2 : 3; } return out; };
  const RUSH = 1.1; // bringing goods over while open costs a tenth more
  const packCost = (s, g) => Math.ceil(GOODS[g].pack * GOODS[g].unit * goodPrice(g, s.market, lgNow(s)) * (s.run ? RUSH : 1));
  function stockUp(s, g, res) {
    const q = GOODS[g].pack * GOODS[g].unit, cost = packCost(s, g); if (shut(s, g) || s.cash < cost || levels(s, res)[g] + q > room(s, g)) return false;
    s.cash -= cost; if (s.run) s.run.rush = (s.run.rush || 0) + cost - cost / RUSH; addStock(s, g, q); return true;
  }
  // While open: everything that will not last until closing, and the packs that would carry it there
  function lacking(s, res) {
    if (!s.run) return { list: [], cost: 0 }; const list = [];
    for (const x of gauge(s, res)) { if (!x.short || shut(s, x.g)) continue; const p = GOODS[x.g].pack * GOODS[x.g].unit, n = Math.min(Math.ceil((x.want - x.q) / p), Math.floor((room(s, x.g) - x.q) / p)); if (n > 0) list.push({ g: x.g, n, out: x.out, cost: n * packCost(s, x.g) }); }
    list.sort((a, b) => b.out - a.out || (GOODS[a.g].soft | 0) - (GOODS[b.g].soft | 0) || a.cost - b.cost); return { list, cost: list.reduce((a, x) => a + x.cost, 0) };
  }
  // buys them in turn, a pack at a time, for as long as there is money
  function restock(s, res) {
    const { list } = lacking(s, res), got = {}, was = s.cash; let on = true; while (on) { on = false; for (const x of list) if (x.n > 0 && stockUp(s, x.g, res)) { x.n--; got[x.g] = (got[x.g] || 0) + 1; on = true; } }
    return { got, cost: was - s.cash };
  }
  // A new spice comes with its first packet
  const jar = (s, m) => { if (!SPICE[m].sweet || !lgNow(s)) addStock(s, m, GOODS[m].pack * GOODS[m].unit); };
  function learn(s, m) { if (s.spice[m] || s.cash < SPICE[m].cost || waits(s, 'spice', m) || notYet(s, 'spice', m)) return false; s.cash -= SPICE[m].cost; s.spice[m] = 1; jar(s, m); jot(s, 'spice.' + m); return true; }
  // puts new dishes into the day that is running, unless the kitchen has no place left for them
  function onTheMenu(s, ks) {
    const c = s.run.ctx, plans = [c.plan, ...(c.turns || []).map(x => x.plan)];
    for (const k of ks) { const off = !apart(k) && places({ ...live(s), know: { ...s.know, [k]: 0 }, plan: { ...serving(s.run), off: { ...serving(s.run).off, [k]: 1 } } }) >= MENU ? 1 : 0; for (const p of plans) { p.price = { ...p.price, [k]: s.plan.price[k] }; if (p.off || p === c.plan) p.off = { ...p.off, [k]: off }; if (p.qty) p.qty = { ...p.qty, [k]: s.plan.qty[k] }; } s.plan.off[k] = off; }
  }
  // A new dish goes on the menu at once, even mid-day, if the kitchen has a free place for it.
  function learnDish(s, k) {
    const d = ITEMS[k]; if (!d.learn || s.know[k] || s.cash < d.learn || waits(s, 'dish', k) || notYet(s, 'dish', k) || (s.staff.nasreen | 0) < (d.cook | 0)) return false; s.cash -= d.learn; jot(s, 'dish.' + k); const full = !apart(k) && places(s) >= MENU; s.know[k] = 1;
    s.plan.price[k] = boardPrice(s, k, s.run ? s.run.ctx : s.next); s.plan.off[k] = full ? 1 : 0; s.plan.qty[k] = Math.max(5, Math.round(likely(s, s.next)[k][1] / 5) * 5);
    if (s.run) { onTheMenu(s, [k]); joinNow(s); }
    return true;
  }
  function toggle(s, k) { if (k === 'chai' || !has(s, k)) return false; if (on(s, k)) s.plan.off[k] = 1; else { if (!apart(k) && places(s) >= MENU) return false; s.plan.off[k] = 0; if (!s.plan.qty[k]) s.plan.qty[k] = Math.max(5, Math.round(likely(s, s.next)[k][1] / 5) * 5); } return true; }
  const awayRate = s => .5 + .1 * Object.values(s.staff).filter(Boolean).length;
  // Nobody planning: whoever is there repeats the last plan. It earns less, never loses money and never hurts reputation.
  // The crew runs your last plan. Where your notebook has a better chai for the weather they get, they make that one,
  // and prices and amounts follow the day unless you set them yourself.
  function shiftPlan(s, plan, f) {
    const t = { ...s, next: f, plan: JSON.parse(JSON.stringify(plan)) }, was = tasteOf(plan, f.weather, f.event); recall(t, bookKey(f.weather, f.event));
    if (tasteOf(t.plan, f.weather, f.event) < was) for (const k of ['recipe', 'brew', 'masala', 'sweet']) t.plan[k] = plan[k];
    settle(t); return t.plan;
  }
  function awayShifts(s, now) {
    if (!s.planned || s.phase === 'day' || !s.seen) return 0;
    const n = Math.min(maxShifts(s.planned), Math.floor((now - s.seen) / shiftLen(s.planned))); if (n <= 0) return 0;
    let sum = 0, best = null, bazaar = 0, azha = null, back = 0, kam = null; if (s.hazri && s.hazri.wish) s.hazri.wish.today = 0; const won = [], { lg, ...plan } = s.last ? s.last.plan : s.plan;
    for (let i = 0; i < n; i++) {
      const f = roll(99, null, true, Math.random, s.day), p = shiftPlan(s, plan, f), res = simulate(ctx({ ...s, wire: f.event === 'cricket' ? 'tv' : 'lights' }, f, p, (Math.random() * 2 ** 31) | 0, wholesale(s)));
      const got = Math.round(Math.max(res.rev * .1, res.rev + res.tips - res.extras - res.wage - res.power - res.goods) * awayRate(s)), b = bookTrays(s, res, dayOf(s), awayRate(s)); bookFeast(s, res, holyAt(s.day)); bookDish(s, s.day); const y = bakraAt(s.day); const eid = bookAzha(s, y), camp = bookCamp(s, res, y, awayRate(s)), cp = camp ? camp.paid : 0; if (eid && eid.what !== 'none') azha = eid; if (y && y.n > 2) s.plan.camp = 0; s.plan.deg = 0; const cw = bookCrew(s); if (cw && cw.back) { back += cw.back; } sum += got + b.paid + cp; workDay(s); s.cash -= b.paid + cp; s.total -= b.paid + cp; bazaar += b.paid; s.day++; const kd = kamDay(s, sum); if (kd) { kam = kam || { paid: 0, got: 0, days: 0 }; kam.paid += kd.paid; kam.got += kd.got || 0; kam.days++; } won.push(...practise(s, wellMade(res))); writeDay(s, { d: s.day - 1, n: got + b.paid + cp, a: 1, w: f.sky, ...(f.event && { e: f.event }) });
      if (!best || got > best.got) best = { got, sky: f.sky, event: f.event };
    }
    s.market.off = offs(s); s.cash += sum; s.total += sum; const put = potShare(s, sum); s.away = { put, bazaar, ...(kam && { kam }), ...(back && { back }), ...(azha && { azha }), stars: won, shifts: n, sum, best, rate: awayRate(s), full: n === maxShifts(s.planned) };
    s.seen = now; return n;
  }
  function buy(s, kind, id) {
    const def = (kind === 'staff' ? STAFF : UPGRADES)[id], own = s[kind === 'staff' ? 'staff' : 'up'], l = own[id] | 0;
    if (l >= def.cost.length || s.cash < def.cost[l] || waits(s, kind === 'staff' ? 'staff' : 'up', id) || notYet(s, kind === 'staff' ? 'staff' : 'up', id) || def.cook && !s.staff.nasreen || kind === 'staff' && s.hazri && lifeOf(s, id).gone) return false;
    const was = menu(s); s.cash -= def.cost[l]; own[id] = l + 1; if (kind === 'up' && id === 'hall') own.roof = 1; jot(s, `${kind}.${id}.${l + 1}`); const fresh = menu(s).filter(k => !was.includes(k)); for (const k of fresh) if (!apart(k) && places(s) > MENU) s.plan.off[k] = 1;
    if (s.run && (kind === 'staff' || s.run.ctx.r >= 10)) { for (const k of fresh) { s.plan.price[k] = boardPrice(s, k, s.run.ctx); s.plan.qty[k] = Math.max(5, Math.round(likely(s, s.next)[k][1] / 5) * 5); } if (s.run.ctx.r >= 10 && fresh.length) onTheMenu(s, fresh); joinNow(s); }
    if (id === 'fridge' && !s.run) makeIce(s); if (kind === 'up' && def.big) { const salami = Math.round(def.cost[l] * SALAMI / 50) * 50; s.fest = { id, how: 'dua', salami }; s.cash += salami; } if (id === 'store') s.market.bulk = bulkOf(s); if (id === 'radio') { s.next.weather = s.next.sky; s.next.odds = 100; }
    return true;
  }
  // An ordinary day's profit for a dhaba like this one, planned well: every kind of weather and event, weighted by how often it comes.
  // Worked out from averages rather than played, so it can be asked for every purchase at once.
  function expect(s) {
    const all = Object.keys(ITEMS).filter(k => has(s, k)), own = Object.keys(SPICE).filter(m => s.spice[m] && !SPICE[m].sweet && !SPICE[m].top), tops = [[], ...Object.keys(SPICE).filter(m => s.spice[m] && SPICE[m].top).map(m => [m])], market = wholesale({ ...s, plan: { ...s.plan, even: 1 } }), free = space({ up: s.up }); let sum = 0;
    for (const w in WEATHER) for (const e of [null, ...Object.keys(EVENT)]) {
      const f = { weather: w, event: e }, style = {}, plan = { ...s.plan, brew: 1, masala: [], sweet: 'sugar', mix: plainMix(), off: {}, style, qty: {}, price: {}, even: 1 }, c = { ...s, steady: 1, buff: null, fest: null, market, plan, wire: e === 'cricket' ? 'tv' : 'lights' };
      for (const k in STYLES) style[k] = Object.keys(STYLES[k]).filter(x => !STYLES[k][x].need || STYLES[k][x].need(s)).map(x => [x, STYLES[k][x].fair * (STYLES[k][x].likes.some(l => l === w || l === e) ? 1.12 : .98) - STYLES[k][x].extra]).sort((a, b) => b[1] - a[1])[0][0];
      let lift = 0, best = 0; for (const a of own) for (const b of own) for (const t of tops) { const masala = [...(a === b ? [a] : [a, b]), ...t], l = spiceLift({ masala, sweet: 'sugar' }, w, e), v = l * 70 - masala.reduce((x, m) => x + SPICE[m].extra, 0); if (v > best) { best = v; lift = l; plan.masala = masala; } }
      for (const k in ITEMS) plan.price[k] = fairNow(c, k, plan, f);
      const run = () => { const o = foresee(c, f, .96, lift), q = {}; let m = o.money; for (const k of all) for (const [g, n] of Object.entries(uses(k, plan))) if (COLD.includes(g)) q[g] = (q[g] || 0) + n * (o.sell[k] || 0);
        // some days nothing is left over, some days a lot is
        for (const x of [.04, .1, .16, .3]) { const cold = chill(s, Object.fromEntries(COLD.map(g => [g, (q[g] || 0) * x])), free, 0); for (const g of COLD) m -= cold.out[g] * spoils(g) / 4 * goodPrice(g, market); } return [m + Math.min(q.barf || 0, tray(s)) * goodPrice('barf', market), o]; };
      let [m, o] = run();
      if (all.filter(k => !apart(k)).length > MENU) { all.filter(k => k !== 'chai' && !apart(k)).sort((a, b) => o.sell[b] * (plan.price[b] - itemCost(b, plan, market)) - o.sell[a] * (plan.price[a] - itemCost(a, plan, market))).slice(MENU - 1).forEach(k => plan.off[k] = 1); m = run()[0]; }
      sum += WEATHER[w].w / 100 * (e ? .084 : .58) * m;
    }
    return sum * (s.up.radio ? .97 : .92);
  }
  // What one more purchase should add to an ordinary day
  function gain(s, kind, id, base = expect(s)) {
    if (kind === 'deco') { const n = { ...s, deco: { own: s.deco.own, at: { ...s.deco.at } } }, k = KINDS[DECOR[id].kind], free = k.spots.find(x => !n.deco.at[x]) || k.spots[0]; place(n, free, id); return Math.max(0, expect(n) - base); }
    const n = { ...s, staff: { ...s.staff }, up: { ...s.up }, know: { ...s.know }, spice: { ...s.spice } }, own = { staff: n.staff, up: n.up, dish: n.know, spice: n.spice }[kind]; own[id] = (own[id] | 0) + 1; const g = expect(n) - base; return kind === 'dish' || kind === 'spice' ? Math.max(0, g) : g;
  }
  return { hearBaba, FIRSTDISH, forMatka, MATKA, matkaDay, blockPrice, topUp, SNACK, snacking, hangPlan, HALF, shutUp, ARRIVE, AFTER, daysDone, swell, arrived, notYet, TRAY, tray, makeIce, weekNo, weekDays, weekSum, lastWeek, jot, KAMETI, KIN, kamOpen, askKameti, joinKameti, myTurn, needy, swapTurn, kamDay, kamOf, WORKS, PLATE, stands, grownUp, townOf, listNow, meetTown, canBuild, build, unveil, hurry, PAGE, PAGES, LIKED, skyOf, LIST, BACK, TELL, QUIET, answered, byHeart, dadaNow, dadaTells, hearDada, ownOf, pairKey, writeable, writePage, pour, LIFE, TOLD, LEAVE, lifeOf, isOff, effort, tells, hearCrew, giveLeave, bookCrew, FAMS, BOYS, ASKING, DEGT, shadiAt, shadiOf, shadiNow, asked, degLeft, setDeg, DRAWS, bakraAt, toBakra, kitesOf, mandiOf, azhaOf, azadiOf, flagsAt, toAzadi, azadiNow, flagOf, laddu, askSchool, raise, PARCHAM, STALL, JHANDI, BAJA, NOISE, stallN, stallCost, flagWish, bakraNow, BAKRE, HISSA, FALLS, FLAWS, LOOKS, PATIENCE, herd, seller, look, bid, walkOff, takeHissa, tied, PARTS, HISSAREP, partOf, CAMP, CAMPPAY, trayPay, LENT, tyoharAt, tyoharOf, toBasant, basantIn, RENT, KIDS, LADDER, roofOf, rent, RIVALS, PECHA, GUDDI, pechaNow, cutKite, newKite, MAUSAM, FRESH, dishAt, dishOf, dishDay, holyAt, holyOf, fasts, feast, toRamzan, GIVE, GAVE, barkat, BARKAT, giveOf, EIDI, GLAD, eidiCost, eidiOpen, giveEidi, works, trayHour, offs, YEAR, SPELL, seasonAt, seasonOf, monthAt, SHOPS, TRAYS, PAYDAY, PLEASED, CROSS, inTray, most, traysFree, onBook, trays, setTray, toCarry, WEEK, RARE, BAZAAR, dayOf, weekOf, shut, meat, plainHours, hoursOf, REG, BEATS, ASKS, PERFECT, AMANAT, fits, hint, perk, decoCost, telling, asksFor, hear, setCup, greet, callers, ROAD, SPOTS, KNOWN, PRIDE, nextPart, roadCost, roadMoney, slept, canPay, payRoad, busOf, WIRE, BILL, plugs, rests, bijli, plugIn, lacking, restock, spoils, GROUPS, groupOf, goodsOf, stocks, places, lgNow, opens, FEST, festCost, festPick, lit, STARS, LIFTS, GOODCUP, starNeeds, stars, starList, wellMade, SHARES, price, saveFor, potIn, potCost, potLeft, potAdd, potOut, potShare, potBreak, canBreak, serving, live, noticed, soldOut, draft, changed, changeNow, keepNow, ahead, PROOF, CHAPTERS, canWin, waits, steps, ready, advance, KINDS, DECOR, FULL, RAUNAQ, inSpot, raunaq, crowd, place, ownsDeco, buyDeco, award, expect, gain, credits, without, profit, REPLAYS, MIX, parts, mixWant, mixTaste, pageOf, ASK, fairNow, priceAll, settle, suited, willing, foresee, preview, bookKey, recall, craft, MENU, DISHES, BIG, families, apart, FREEZER, toFreeze, recipeOf, on, menu, stocks, isSide, isCooked, heads, learnDish, toggle, WEATHER, EVENT, ITEMS, STAFF, UPGRADES, GOAL, FREE_CUPS, GOODS, STYLES, SPICE, COMBO, BREW, MOMENTS, flavours, comboOf, upgrade, uses, extra, fairBase, goodPrice, demand, likely, fill, shopping, momentNow, momentIs, moment, STAY, decide, chill, kilos, FRIDGE, SOURS, room, stockUp, levels, gauge, outlook, shelf, packCost, learn, fresh, roll, itemCost, has, wanted, tasteOf, wages, capacity, foodCap, footfall, afford, simulate, open, collect, close, awayShifts, awayRate, buy, dayLen, shiftLen, clamp, rng, takings };
})();
if (typeof module !== 'undefined') module.exports = Sim;
