// What people say. Every line has a reason: something this person got, paid, saw or waited for.
// A reason that was just used, and a line heard lately, step aside so that the talk keeps changing.
// {m|f} picks the word for a man or a woman. {d} is the dish, {p} its price, {o} an older price, {c} a famous recipe.
const Talk = (() => {
  const NAME = { chai: 'chai', pink: 'Kashmiri chai', lassi: 'lassi', nimbu: 'nimbu pani', qehwa: 'qehwa', paratha: 'parathay', rusk: 'rusk', pakora: 'pakoray', samosa: 'samosay', kabab: 'kabab', naan: 'naan', kulfi: 'kulfi', iftari: 'iftari', sewaiyan: 'sewaiyan', kandi: 'shakarkandi', halwa: 'gajar ka halwa', saag: 'saag', tarbooz: 'tarbooz', falsa: 'falsay ka sharbat', bhutta: 'bhutta' };

  // ---- the chai itself
  const CHAI = {
    top: ['Yeh hui na chai!', 'Aisi chai ghar pe nahi milti!', 'Kya rang hai, kya khushbu!', 'Bas yehi chai chahiye thi.', 'Ek ghoont, aur thakan khatam!', 'Isi chai ke liye {ruka tha|ruki thi}.', 'Kya chai hai! Ek aur.', 'Is haath ko salaam, ustaad!', 'Karak bhi, meethi bhi. Perfect!', 'Bohat din baad achi chai mili.'],
    good: ['Wah, maza aa gaya!', 'Kya baat hai, ustaad!', 'Ek aur cup!', 'Achi hai, bhai.', 'Dil khush ho gaya.', 'Garam garam, wah!', 'Ab din theek jaye ga.'],
    fair: ['Chal jaye gi.', 'Theek hai, guzara hai.', 'Buri nahi hai.', 'Thori si kasar hai, ustaad.'],
    bad: ['Yeh chai hai?', 'Aaj haath kis ka tha?', 'Aadhi chhor {raha|rahi} hoon, ustaad.', 'Chai ke naam pe mazaq hai!', 'Yeh to thandi umeed nikli.'],
  };
  // too little, then too much, of milk, patti and sweetener
  const PART = [
    [['Doodh to daalo, ustaad!', 'Pani wali chai hai.', 'Doodh thora aur hota!', 'Itni kaali? Doodh kahan hai?'], ['Yeh chai hai ya doodh?', 'Doodh zyada ho gaya.', 'Bachon wali chai lagti hai.', 'Patti ka zaiqa doodh mein doob gaya.']],
    [['Patti zyada daalo!', 'Karak banao, ustaad!', 'Itni halki? Neend nahi khulegi.', 'Patti bacha rahe ho?'], ['Bohat karvi hai!', 'Patti kam karo, bhai.', 'Itni karak? Raat bhar neend nahi aaye gi.', 'Karvi hai, ustaad. Patti kam.']],
    [['Cheeni kam hai.', 'Thori meethi karo!', 'Pheeki hai yaar.', 'Cheeni mehngi ho gayi kya?'], ['Itni meethi? Tauba!', 'Cheeni kam, ustaad!', 'Chai hai ya sharbat?', 'Doctor ne itna meetha mana kiya hai.']],
  ];
  // the other dishes, when they are made just right
  const DISH = {
    pink: ['Gulabi chai! Kamaal!', 'Bilkul Kashmir jaisi!', 'Pista bhi dala hai, wah!', 'Rang dekho is ka!'], lassi: ['Thandi lassi! Wah!', 'Bari glass, ustaad!', 'Lassi pi ke neend aa rahi hai.', 'Itni jhaag! Yeh hui lassi.'],
    nimbu: ['Thanda nimbu pani, wah!', 'Garmi ka ilaaj!', 'Khatta meetha, bilkul theek!', 'Ek saans mein pi {gaya|gayi}!'], qehwa: ['Peshawar yaad aa gaya!', 'Elaichi wala qehwa, wah!', 'Khane ke baad qehwa. Bas.', 'Halka, khushbudar. Wah!'],
    paratha: ['Kya khasta paratha hai!', 'Paratha ho to aisa!', 'Ghar ka zaiqa hai is mein.', 'Ek paratha aur, garam!'], pakora: ['Garam pakoray! Wah!', 'Chutney bhi dena!', 'Ek plate khatam, ek aur!', 'Kurkuray hain, maza aa gaya.'],
    iftari: ['Khajoor, pakoray, chaat. Sab kuch hai!', 'Fruit chaat kya banayi hai, wah!', 'Sharbat thanda, pakoray garam. Shabaash!', 'Itni achi iftari ghar pe bhi nahi.'], sewaiyan: ['Sewaiyan! Ab lagti hai Eid.', 'Bilkul Ammi wali sewaiyan!', 'Sewaiyon mein badam bhi hai, wah!', 'Ek pyala aur, Eid hai!'],
    ...Thela.LINES,
    kulfi: ['Thandi thandi kulfi! Wah!', 'Pista wali kulfi, kya baat hai!', 'Bachpan ki kulfi yaad aa gayi.', 'Kulfi pighalne se pehle khatam!'],
    naan: ['Garam garam naan! Wah!', 'Chai aur naan, aur kya chahiye.', 'Seedha tandoor se aaya hai!', 'Ek naan aur lagao, ustaad!'],
    samosa: ['Do samosay aur!', 'Kya khasta samosa hai!', 'Andar tak garam hai!', 'Samosa aur chai, purani dosti.'], rusk: ['Chai mein dubo ke, wah!', 'Rusk chai mein gir gaya!', 'Bachpan yaad aa gaya.'], kabab: ['Asli Peshawari kabab!', 'Ek kabab aur, ustaad!', 'Khushbu ne rok liya mujhe.', 'Itna naram kabab! Wah.'],
  };
  const KIND = { roghni: ['Roghni naan! Til ki khushbu, wah.', 'Itna naram roghni naan!'], qeema: ['Qeema naan! Poora khana hai yeh.', 'Qeema naan aur chai. Safar aasan.'], aloo: ['Aloo paratha! Ammi yaad aa gayin.', 'Aloo se bhara hai, wah!'], anda: ['Anda paratha, nashta poora!', 'Anda paratha. Ab safar aasan.'], aam: ['Aam lassi, garmi ki jaan!', 'Asli aam hai is mein!'], namkeen: ['Namkeen lassi, garmi ka tor!'], meethi: ['Meethi lassi, wah!'] };
  const DISHBAD = ['Is mein woh baat nahi, ustaad.', 'Yeh khud chakha hai, ustaad?'];

  // ---- spices: loved in this weather, or not
  const SPICE = {
    elaichi: [['Elaichi ki khushbu aa rahi hai!', 'Elaichi wali? Wah!'], []], adrak: [['Adrak ne gala khol diya!', 'Adrak wali, is mausam mein? Wah!', 'Zukaam ka ilaaj hai yeh chai.'], ['Garmi mein adrak, ustaad?', 'Adrak se aur garmi lag gayi!']],
    pudina: [['Pudina! Thandak aa gayi.', 'Pudinay wali chai, kya khayal hai!'], ['Thand mein pudina kaun dalta hai?', 'Pudina garmi mein acha lagta hai.']], dalcheeni: [['Dalcheeni ka maza hi aur hai!', 'Dalcheeni ki khushbu, wah!'], ['Dalcheeni garmi mein nahi, bhai.']],
    malai: [['Malai wali! Wah ji wah!', 'Malai dekho! Chammach dena.'], ['Garmi mein itni malai?', 'Malai se pait bhar gaya.']], zafran: [['Zafran? Shahi chai hai yeh!', 'Zafran wali chai, meri aisi qismat!'], []], gur: [['Gur wali chai, gaon yaad aa gaya!', 'Gur ne kamaal kar diya.', 'Gur ki mithaas alag hoti hai.'], ['Garmi mein gur? Garam hota hai.']],
  };

  // ---- the day around them
  const SKY = {
    clear: ['Aaj mausam acha hai.', 'Dhoop mein chai, aur kya chahiye.', 'Aaj sarak pe bohat rush hai.'], rain: ['Baarish aur chai, wah!', 'Baarish ruke to niklun.', 'Kapray geelay, haath mein chai. Sukoon.'], fog: ['Haath jam gaye the!', 'Dhund mein garam chai!', 'Samne wala truck nazar nahi aata.', 'Cup se haath sek {raha|rahi} hoon.'],
    heat: ['Uff, kya garmi hai!', 'Sarak pe anda tal lo aaj!', 'Pankha laga do, ustaad.'], dust: ['Aankhon mein ret chali gayi!', 'Cup dhak ke do, ret ur rahi hai.', 'Aandhi ruke to jaun.'],
  };
  const TVSAY = { news: ['Awaz thori barhao, khabrain aa rahi hain.', 'Har roz wahi khabar. Bas mausam naya hota hai.'], drama: ['Chup! Drama chal raha hai.', 'Chabi Phupho ke paas hai, likh lo.', 'Ghar pe begum bhi yahi drama dekh rahi hogi.'], film: ['Is film ka har dialogue zabani yaad hai.', 'Oye, TV ke saamne se hato!', 'Aisi film ab kahan banti hai.'], final: ['1992! Woh din aaj bhi yaad hai.', 'Sab pata hai, phir bhi dil dhak dhak karta hai.'], iftar: ['TV pe dekho, kitne minute reh gaye?'] };
  const WORD = { clear: 'dhoop', rain: 'baarish', fog: 'dhund', heat: 'garmi', dust: 'aandhi' };
  const EVENT = {
    cricket: ['Shaam ko match hai, yahin baithen ge!', 'Aaj hum jeeten ge, likh lo.', 'Toss kaun jeete ga?', 'Jeet gaye to sab ki chai meri taraf se.'], convoy: ['Itne truck! Sarak band ho gayi.', 'Aaj to truckon ka mela hai.', 'Horn sun sun ke sar dard ho gaya.'], shaadi: ['Baraat late hai, chai do!', 'Dulha abhi tayyar ho raha hai.', 'Dhol suna? Hum udhar hi ja rahe hain.', 'Shaadi ka khana der se milay ga.'],
    bijli: ['Bijli phir gayi?', 'Ghar mein andhera, yahan raunaq.', 'UPS bhi jawab de gaya.'], petrol: ['Petrol phir mehnga!', 'Aaj paidal {aaya|aayi} hoon.', 'Petrol se sasti to chai hai.'],
  };
  const MATCH = ['Chakka! Chakka!', 'Out? Nahi yaar!', 'Aakhri over hai, chup karo sab!', 'Jeet gaye to sab ki chai meri taraf se.'];
  const TRUCKER = { convoy: ['Karachi jana hai, karak banana!', 'Truck dekha mera?', 'Peechay das truck aur hain.', 'Convoy nikalne se pehle ek cup.'], petrol: ['Petrol phir mehnga! Ab kiraya barhega.', 'Tanki bharun ya chai piyun?'] };
  const HOUR = [['Subah ki pehli chai!', 'Aankh ab khuli hai.', 'Kaam se pehle ek cup.', 'Subah subah garam chai, wah!'], ['Dopahar ki chai ke baghair guzara nahi.', 'Khane ke baad ek cup.', 'Kaam se thori chutti mili hai.'], ['Shaam ki chai, din ka behtareen hissa.', 'Shaam dhal rahi hai, chai garam hai.', 'Ghar jaane se pehle ek cup.'], ['Raat ki aakhri chai.', 'Itni raat ko bhi khula hai? Shabaash!', 'Raat, sarak aur chai.'], ['Din ki aakhri chai.', 'Andhera hone wala hai, jaldi se ek cup.', 'Band karne se pehle ek cup pila do.']];
  const ROAD = ['Peshawar se chala tha, ab ja ke ruka.', 'Karachi abhi bohat door hai.', 'Karak banana, raat bhar chalana hai.', 'Pindi se nikla, pehla stop yehi hai.', 'Tyre dekh lun, phir ek aur cup.', 'Do din se ghar nahi gaya, yaar.'];

  // ---- the place
  const DECO = {
    gulabi: ['Gulabi deewar! Kya rang hai.'], basanti: ['Basanti rang, dil khush.'], multani: ['Yeh Multani tiles hain na?'], sheesh: ['Sheesh mahal bana diya!', 'Sheeshon mein apna chehra dekh {raha|rahi} hoon.'], ajrak: ['Ajrak! Sindh yaad aa gaya.'], phulkari: ['Phulkari counter pe? Kamaal!'], chamak: ['Counter truck se zyada chamakta hai!'], laltain: ['Laltain dekh ke gaon yaad aa gaya.'], jhalar: ['Itni batiyan! Shaadi hai kya?'], neon: ['Neon mein cup! Lahore wali baat.'],
    ghari: ['Yeh ghari chalti bhi hai?'], pahar: ['Hunza ja chuke ho, ustaad?'], sheesha: ['Sheeshay mein baal theek kar lun.'], tasveer: ['Yeh truck kis ne paint kiya?'], note: ['Pehla note sambhal ke rakha hai? Wah.'], photo: ['Tasveer mein kaun log hain?'], parandi: ['Parandi! Behen ke liye bhi chahiye.'], ghungru: ['Hawa chale to ghungru bajte hain.'], tota: ['Tota mujhe ghoor raha hai!', 'Mithu ne mera order de diya!'], genda: ['Gende ke phool, wah.'], money: ['Money plant se paisa aata hai?'], gulab: ['Gulab ki khushbu, chai ki khushbu.'], matka: ['Matka kitna pyara paint hua hai!'], billi: ['Billi mera rusk dekh rahi hai.', 'Rani yahan ki malkin lagti hai.'],
    khes: ['Naya khes bichaya hai? Acha hai.'], ralli: ['Ralli pe baith ke chai. Wah.'], takiya: ['Gao takiya! Nawab lag {raha|rahi} hoon.'], patang: ['Patang chhat pe atki hai!'], jhandi: ['Jhandiyan lagi hain, mela hai kya?'], kabootar: ['Kabootar bhi yahin rehte hain?'], taj: ['Chhat pe truck ka taj! Kya shaan hai.'], sona: ['Sone ka cup? Asli hai?'], gaind: ['Yeh usi match ki ball hai?'], khilona: ['Chota truck! Bacha khush ho jaye ga.'], kitaab: ['Recipe kitaab mein kya likha hai?'], trophy: ['Trophy! Is dhabay ko milni hi thi.'],
  };

  // ---- people who left without buying
  const LEFT = {
    price: ['{p} rupay? Rehne do.', 'Is se sasta Kharian mein hai!', 'Itna mehnga? Na bhai.', 'Thora kam karo na, ustaad.', 'Slate pe {p} dekha, bhook mar gayi.', '{p}? Mujhe truck nahi khareedna.'],
    cup: ['Suna hai chai mein dam nahi.', 'Rang dekho chai ka. Na bhai.', 'Is se achi ghar pe bana lun.', 'Samne wale ka munh dekha? Na bhai.', 'Aaj khushbu hi nahi aa rahi.', 'Recipe theek karo, phir aate hain.'], dish: ['{d} dekh ke dil nahi kiya.', 'Aaj {d} ki shakal theek nahi.', 'Samne wale ne aadha chhor diya. Na bhai.', 'Recipe badlo, ustaad. Phir khayen ge.', 'Nahi yaar, aaj {d} nahi.'],
    purse: ['Bas dekh {raha tha|rahi thi}.', 'Jaib khali hai aaj.', 'Tankhwah aane do, phir!', 'Ghar se pi ke {aaya|aayi} hoon.', 'Dost ka intezar hai, phir aate hain.', 'Bas aane wali hai, phir kabhi.', 'Agli dafa pakka.'],
    out: ['{d} khatam? Yaar!', 'Kal zyada banana, ustaad.', 'Slate pe {d} likha tha, mila nahi!'], outChai: ['Chai khatam? Dhabay pe?', 'Subah se chai ka soch {raha tha|rahi thi}!', 'Chai ke baghair kaisa dhaba?'],
    wait: ['Bohat rush hai, chalo.', 'Kitni der lagay gi?', 'Phir kabhi, ustaad.', 'Bas nikal jaye gi, line lambi hai.', 'Itni line? Shaam ho jaye gi.', 'Khare khare thak {gaya|gayi} main.', 'Agla dhaba khali hoga.', 'Haath tez chalao, ustaad!'], cold: ['Lassi nahi hai?', 'Thanda kuch nahi rakhte?', 'Kuch thanda hota to {rukta|rukti}.'],
  };

  // ---- choosing
  let lately = [], reasons = [];
  const R = Math.random, pick = a => a[R() * a.length | 0];
  // weights say how much something is on a person's mind. A few of the same reason in a row would sound like a script.
  function choose(list) {
    const seen = list.filter(x => x && x[1] > 0 && x[2] && x[2].length).map(([why, w, lines]) => [why, w * (reasons.includes(why) ? .12 : 1), lines, lines.filter(l => !lately.includes(l))]).map(([why, w, all, left]) => [why, left.length ? w : w * .04, left.length ? left : all]);
    let x = R() * seen.reduce((a, b) => a + b[1], 0); const got = seen.find(b => (x -= b[1]) < 0) || seen[0], ago = l => (lately.indexOf(l) + 41) % 41, old = got[2].filter(l => !lately.includes(l)), text = old.length ? pick(old) : got[2].reduce((a, b) => ago(b) > ago(a) ? b : a), since = lately.indexOf(text);
    reasons = [got[0], ...reasons].slice(0, 5); lately = [text, ...lately.filter(l => l !== text)].slice(0, 40); return [text, got[0], since < 0 ? 99 : since];
  }
  const offBy = (mix, want) => { let j = 0; const off = want.map((v, i) => mix[i] - v); off.forEach((v, i) => { if (Math.abs(v) > Math.abs(off[j])) j = i; }); return off[j] ? [j, off[j]] : null; };

  // What someone who left says. Only what really sent them away.
  function leaving(v, s, m, old, res, fill, fit) {
    const k = v.of, P = m.plan, no = v.why === 'price' ? v.no || 'price' : v.why, list = [], add = (...x) => list.push(x);
    if (no === 'purse') { add('only looking', 1, LEFT.purse.filter(l => !v.trucker || !/Bas aane|Dost/.test(l))); if (v.trucker) add('only stopped for the truck', .6, ['Bas tyre dekhne ruka tha.', 'Pani dalna tha engine mein. Chai phir kabhi.']); const x = { rain: ['Baarish se bachne ruke the bas.', 'Baarish halki hui, ab nikalte hain.'], heat: ['Is garmi mein dil nahi karta.', 'Bas chhaon dhoond {raha tha|rahi thi}.'], fog: ['Raasta poochna tha bas.'], dust: ['Aandhi se bachne ruke the.'] }[s.run.ctx.sky]; if (x) add('only here for the weather', .6, x); }
    else if (no === 'price') { add('too dear', 1, LEFT.price.filter(l => s.up.slate || !/Slate/.test(l))); if (v.size) { fill.n = v.size; add('too dear for a family', 3, ['{n} logon ka itna? Rehne do.', 'Poori family ke liye mehnga hai.']); } if (old && P.price[k] > old.plan.price[k]) add('price went up', 3, ['Abhi {o} tha, ab {p}?', 'Subah to {o} tha!']); }
    else if (no === 'cup') { add('put off by the recipe', 1, k === 'chai' ? LEFT.cup : LEFT.dish); const off = wrong(k, P, m, res); if (off) add('recipe is off', 1.6, off); }
    else if (no === 'out') add('sold out', 1, [...LEFT.out.filter(l => s.up.slate || !/Slate/.test(l)), ...(k === 'chai' ? LEFT.outChai : []), ...(v.t < .6 ? ['Itni jaldi khatam?'] : ['Late ho {gaya|gayi} main.'])]);
    else if (no === 'wait') { add('line too long', 1, LEFT.wait); if (v.size) { fill.n = v.size; add('too long for the children', 3, ['Bachay thak gaye hain, chalo.', 'Hum {n} hain, itna intezar nahi hoga.']); } if (!s.staff.guddu) add('nobody to take orders', .5, ['Koi order lene wala bhi nahi?', 'Akele kitna karo ge, ustaad?']); if (P.brew === 2) add('slow dum', .7, ['Dum ka intezar kaun kare?', 'Dum wali chai, aur hum jaldi mein.']); }
    else { add('nothing cold', 1, [...(Sim.on({ ...s.run.ctx, plan: P }, 'falsa') ? ['Falsa nahi, lassi chahiye thi.', 'Lassi nahi hai? Falsa bohat khatta hota hai.'] : Sim.on({ ...s.run.ctx, plan: P }, 'kulfi') ? LEFT.cold.slice(0, 1) : LEFT.cold), ...(s.run.ctx.sky === 'heat' ? ['Garmi mein chai? Na bhai.'] : [])]); if (s.up.churn && P.off && P.off.lassi) add('lassi is off the menu', 2, ['Aaj lassi nahi bani?', 'Matka para hai, lassi kahan hai?']); }
    return [choose(fit(list)), fill];
  }
  // the lines for the part of a recipe that is furthest off, or nothing if it is just right
  function wrong(k, P, m, res) {
    const off = k === 'chai' ? offBy(P.recipe, res.want) : m.wants[k] && offBy(P.mix[k], m.wants[k]); if (!off) return null;
    const [j, by] = off, side = by < 0 ? 0 : 1; return k === 'chai' ? PART[j][side] : [Sim.parts(k, P)[j].say[side]];
  }

  // what the goods are called at the stall, and which of them are feminine
  const GOOD = { packet: 'packet', milk: 'doodh', patti: 'patti', sugar: 'cheeni', gur: 'gur', atta: 'atta', dahi: 'dahi', besan: 'besan', rusk: 'cake rusk', nimbu: 'nimbu', qeema: 'qeema', malai: 'malai', aam: 'aam', pudina: 'pudina', barf: 'barf', sabz: 'sabz patti', ghee: 'ghee', aloo: 'aloo', anda: 'anda', badam: 'badam', masala: 'mirch', namak: 'namak', til: 'til', elaichi: 'elaichi', adrak: 'adrak', dalcheeni: 'dalcheeni', zafran: 'zafran', khajoor: 'khajoor', sharbat: 'laal sharbat', phal: 'phal', sewai: 'sewaiyon ka packet', kandi: 'shakarkandi', gajar: 'gajar', sarson: 'sarson', tarbooz: 'tarbooz', falsay: 'falsa', bhutta: 'bhutta' }, SHE = ['kandi', 'gajar', 'sarson', 'khajoor', 'patti', 'sugar', 'malai', 'barf', 'sabz', 'masala', 'elaichi', 'dalcheeni'];

  // v: the visitor. s: the game. res: today as it plays out. o: { f: a woman, sit: has a seat, full: every seat is taken }
  function why(v, s, res, o) {
    if (v.reg) return [[Khata.line(v), 'khata', 99], {}]; const c = s.run.ctx, i = v.s | 0, m = res.menus[i] || res.main, old = i ? res.menus[i - 1] : null, P = m.plan, up = s.up, last = s.last, k = v.got || v.of, chai = v.got === 'chai';
    const holy = Sim.holyOf(c), party = Sim.kitesOf(c), bari = Sim.mandiOf(c) || Sim.azhaOf(c), fast = !!holy && holy.id !== 'eid', L = Sim.hoursOf(c, c.event).length, dark = fast ? v.t * L > 2.2 : v.t * (Sim.lit(c, c.event) ? 1.18 : 1) > .74, fit = l => l.map(x => [x[0], x[1], (x[2] || []).filter(t => !(fast && Chand.NOT.test(t)) && !(dark && Chand.DARK.test(t)) && !((holy || party || Sim.azadiOf(c) || bari && bari.id === 'azha') && /\bkaam (pe|se)\b/i.test(t)) && !(early && Chand.EARLY.test(t)))]), early = fast && v.t * L < 2;
    const fill = { d: NAME[k] || 'chai', p: k ? P.price[k] : 0, o: old && k ? old.plan.price[k] : 0 };
    if (v.why) return leaving(v, s, m, old, res, fill, fit); 
    const list = [], add = (...x) => list.push(x), had = [v.got, v.food].filter(Boolean), sky = c.sky, good = chai && m.taste >= .84, now = { ...c, staff: s.staff, know: s.know, plan: P };
    // What they were given. A cup that is off is on their mind more than anything else.
    for (const d of had) {
      const t = d === 'chai' ? m.taste : m.tastes[d] === undefined ? .9 : m.tastes[d], w = d === v.got ? 1 : .8, off = wrong(d, P, m, res);
      if (off) add(d + ' recipe is off', w * (t < .65 ? 4.5 : t < .85 ? 3 : 1), off);
      if (d === 'chai') add('chai', 2, t >= .96 ? CHAI.top : t >= .84 ? CHAI.good : t >= .65 ? CHAI.fair : CHAI.bad);
      else if (t >= .84) { add(d, w * 1.8, DISH[d]); const style = P.style[d]; if (KIND[style]) add(d + ' ' + style, w * 1.2, KIND[style]); }
      else if (t < .6) add(d + ' is poor', w * 1.5, ['paratha', 'pakora', 'samosa', 'kabab', 'naan'].includes(d) ? [NAME[d] + ' aaj theek nahi banay.', ...DISHBAD] : DISHBAD);
    }
    for (const g of m.gone || []) if (had.some(d => Sim.uses(d, m.asked)[g])) add('no ' + g, 3, ['Aaj {g} nahi hai?', '{g} khatam ho {gaya|gayi} kya?', '{g} ke baghair woh baat nahi.'].map(t => t.replace(/\{g\}/g, GOOD[g]).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, a, b) => SHE.includes(g) ? b : a)));
    if (chai) {
      for (const x of Sim.flavours(P)) { const love = Sim.SPICE[x].love[sky] || 0; add('spice ' + x, love >= .07 ? 1 : love > 0 ? .5 : love < 0 ? 1.4 : 0, SPICE[x][love < 0 ? 1 : 0]); }
      const pair = Sim.comboOf(P); if (pair && good) { fill.c = Sim.COMBO[pair]; add('famous recipe', 1.2, ['{c}! Wah!', '{c} ka charcha suna tha.', 'Aisi {c} sirf yahan milti hai.']); }
      if (pair !== undefined && !pair && good && Sim.ownOf(P)) { fill.c = Sim.ownOf(P); add('your own recipe', 1.6, ['{c}? Yeh kis ki tarkeeb hai?', '{c}! Aisi chai kahin nahi pi.', 'Aik aur {c}, ustaad!']); }
      if (good && Sim.PAGE[sky].split('+').every(x => Sim.flavours(P).includes(x)) && s.dada) c.dada && c.dada.done[sky] ? add('Dada’s chai', .9, Dada.SAY.his) : s.dada.done[sky] || add('Dada’s page', 1.6, Dada.SAY.first);
      if (P.brew === 2 && good) add('slow dum', .8, ['Dum pe pakki hai, pata chalta hai.', 'Intezar ka phal meetha hai.']);
      if (P.brew === 0) add('quick brew', .7, good ? ['Itni jaldi? Shabaash!', 'Bethay nahi, chai aa gayi!'] : ['Jaldi mein bani hai, lagta hai.', 'Do minute aur pakne dete.']);
      if (c.leave && c.leave.bashir) add('Bashir is away', 1, good ? ['Chacha nahi hain? Larka bhi theek banata hai.', 'Shabaash Shahid, Chacha khush honge.'] : ['Bashir Chacha kab wapas aayein ge?', 'Aaj Chacha nahi hain. Pata chal gaya.']); else if (s.staff.bashir && good) add('Bashir', .5, ['Bashir Chacha ke haath mein jaadu hai!', 'Chacha, chai aap hi banaya karo.']);
    }
    // what they paid, next to what is fair today and what it was before
    const price = P.price[v.got], fair = price / Sim.fairNow({ rep: c.rep }, v.got, P, { weather: sky, event: c.event });
    if (fair < .93) add('cheap', 1, ['Is daam mein? Do de do!', 'Itna sasta? Bachta kya hai, ustaad?', ...(good ? ['Sasta bhi, acha bhi!'] : [])]);
    if (fair > 1.09) add('dear', 1.1, ['Acha hai, par mehnga hai.', '{p} rupay? Chalo, kabhi kabhi.', 'Daam kam karo, roz {aaun ga|aaun gi}.'].slice(good || !chai ? 0 : 1));
    if (old) {
      if (price > fill.o) add('price went up', 2.4, ['Subah to {o} tha!', 'Abhi {o} tha, ab {p}?']); if (price < fill.o) add('price came down', 2.4, ['Daam kam kar diya? Shabaash!', 'Pehle {o} tha. Sahi waqt pe {aaya|aayi}!']);
      if (chai && m.taste - old.taste > .07) add('recipe got better', 2.4, ['Ab bani hai na chai!', 'Pehle se behtar hai.']); if (chai && old.taste - m.taste > .07) add('recipe got worse', 2.4, ['Pehle wali behtar thi.', 'Kya badal diya, ustaad?']);
    }
    if (last && last.gone && last.gone[v.got] > 3) add('was sold out yesterday', 1.8, ['Kal khatam tha, aaj mil gaya!', 'Aaj jaldi {aaya|aayi}, kal khatam ho gaya tha.'].slice(0, v.t < .5 ? 2 : 1));
    if (last && chai && last.plan && last.sold && last.sold.chai > 5) {
      if (m.taste - last.taste > .15) add('better than yesterday', 1.2, ['Kal se bohat behtar hai.', 'Aaj kuch naya kiya hai? Acha hai.']); if (last.taste - m.taste > .15) add('worse than yesterday', 1.4, ['Kal wali zyada achi thi.', 'Kal wali chai kahan gayi?']);
      fill.y = last.plan.price.chai; if (price - fill.y >= 10) add('dearer than yesterday', 1.2, ['Kal {y} ki thi!', 'Roz daam barhta hai kya?']);
    }
    // the weather and the hour
    add('weather', chai || ['heat', 'dust'].includes(sky) ? 1.1 : .5, SKY[sky].filter(l => chai || !/chai|cup/i.test(l)));
    if (sky !== c.weather) add('forecast was wrong', .9, [`TV pe to ${WORD[c.weather]} ka bola tha!`, `Kahan ${WORD[c.weather]}, kahan ${WORD[sky]}!`]);
    if (sky === 'heat') {
      if (chai) add('chai in the heat', .9, ['Garmi mein bhi chai. Aadat hai.', 'Loha lohay ko kaat-ta hai!']); if (['lassi', 'nimbu', 'falsa'].includes(v.got)) add('cold in the heat', 1.2, ['Shukar hai, thandak aa gayi!', 'Ek aur glass, seedha sar pe daalun?', 'Ab saans aayi hai.']);
      add('shade', .6, up.tarp ? ['Chhaon mil gayi, jaan mein jaan aayi.'] : ['Thori chhaon to karo, ustaad.', 'Tirpal laga lo, garmi mein sab rukenge.']);
    }
    if (sky === 'rain') {
      add('shelter', .7, up.tarp ? ['Shukar hai, tirpal laga hai.', 'Tirpal ke neeche baarish ka bhi maza hai.'] : ['Bheeg {gaya|gayi}! Upar kuch lagao.', 'Cup mein baarish gir rahi hai!']);
      if (v.food === 'pakora') add('pakoray in the rain', 1.6, ['Baarish mein pakoray. Bas, aur kya chahiye?', 'Isi ko kehte hain baarish!']); if (!Sim.on(now, 'pakora')) add('no pakoray in the rain', .6, ['Baarish hai, pakoray nahi banate?']);
    }
    if (sky === 'dust' && up.tarp) add('shelter', .7, ['Tirpal ne bacha liya aaj.']);
    const hour = v.t < .12 ? 0 : v.t > .38 && v.t < .55 ? 1 : v.t > .68 && v.t < .8 ? 2 : v.t > .86 ? Sim.lit(c, c.event) ? 3 : 4 : -1; if (hour >= 0 && chai && !fast) add('hour', 1, HOUR[hour]);
    // the day of the week
    const wk = (Sim.weekOf(c) || {}).id; if (!holy && !(bari && bari.id === 'azha') && wk === 'peer' && v.t < .3) add('Monday morning', 1.2, ['Peer hai, kaam pe jana hi parega.', 'Itwaar itni jaldi kyun guzar jata hai?', 'Hafta shuru, chai se shuru.'].slice(0, chai ? 3 : 2));
    if ((wk === 'mangal' || wk === 'budh') && !(bari && bari.id === 'azha')) { const dish = had.find(d => Sim.meat(d, P)); if (dish) { fill.g = Sim.ITEMS[dish].name; add('meat on a nagha', 2.4, ['Nagha ke din bhi {g}? Kamaal hai, ustaad!', 'Poore bazaar mein gosht nahi, aur yahan {g}!']); } else if (!holy) add('nagha', v.food ? 1.2 : .8, ['Aaj gosht ka nagha hai, ghar pe daal bani hai.', ...(v.food ? ['Nagha hai, isi liye bahar kha {raha|rahi} hoon.'] : []), ...(wk === 'budh' ? ['Budh ko bazaar thanda hi rehta hai.'] : [])]); }
    if (wk === 'jumerat' && v.t > .62) add('Thursday evening', 1.5, ['Darbar se aa {raha|rahi} hoon.', 'Jumerat hai, dua kar ke nikle hain.', ...(v.mood > .75 ? ['Jumerat hai, baqi paise rakh lo.'] : [])]);
    if (wk === 'juma' && fast) add('Juma in Ramzan', .6, ['Juma Mubarak, ustaad!']); else if (wk === 'juma') { if (v.t > 5 / L) add('after Juma prayers', v.t < 7 / L ? 2.4 : .8, ['Juma Mubarak, ustaad!', ...(v.t < 7 / L ? ['Namaz parh ke seedha yahan.', 'Poori masjid yahin aa gayi hai!'] : [])]); else if (v.t < 4 / L) add('before Juma prayers', .9, ['Juma Mubarak!', 'Juma ki namaz se pehle ek cup.'].slice(0, chai ? 2 : 1)); }
    { const h = fast ? Chand.clock(v.t * L) : v.t * L, home = wk === 'juma' ? 3.4 : 5; if (!holy && !Sim.azadiOf(c) && !(bari && bari.id === 'azha') && wk && wk !== 'hafta' && wk !== 'itwaar' && h > home && h < home + 1 && !v.trucker) add('school is out', 1.2, ['School ki chutti ho gayi. Bachon ko lene {aaya|aayi} hoon.', 'Bachay school se aa rahe hain, chai jaldi do.'].slice(0, chai ? 2 : 1)); if (wk && h < .9) add('the milkman', .5, ['Doodh wala abhi abhi guzra hai.']); if ([1, 4.2, 7.05, 10.4].some(t => h > t + .05 && h < t + .45)) add('the train', .7, ['Train guzar gayi? Ghari mila lun.', 'Gaari time pe aayi aaj. Kamaal!']); }
    if (bari || o.pet || o.goat) Bakra.talk(add, bari, v, { chai, food: !!v.food, night: dark, goat: o.goat, pet: o.pet, tikka: v.food === 'tikka' });
    if (c.shadi) { const deg = (res.trays || []).find(r => r.id === 'shadi'); Shadi.talk(add, c.shadi, v, { night: dark, chai, deg: !!deg && deg.n > 0 && deg.mood > .5 && v.t > deg.t + .08 }); }
    if (c.dada && c.dada.kind > 0) add('the list', .5, Dada.SAY.told);
    if (s.kam) Kameti.talk(add, s.kam, { night: dark, fast, day: s.day });
    if (s.neki) Neki.talk(add, s.neki, { night: dark, out: c.event === 'bijli', fast, sky, grown: Sim.grownUp(s), old: o.grey, school: !!wk && wk !== 'hafta' && wk !== 'itwaar' && !holy && !bari && !Sim.azadiOf(c), busy: ['nal', 'batti', 'pul'].includes(s.neki.on) });
    if (Sim.azadiOf(c)) Azadi.talk(add, { t: v.t, night: dark, rain: sky === 'rain', food: !!v.food && !!v.size, green: o.green, flag: v.flag, baja: c.stall && c.stall.baja, raised: c.flag, old: o.grey });
    if (party) Basant.talk(add, party, v, { food: !!v.food, roof: Sim.roofOf(c), bike: !o.f && !v.trucker, yellow: o.yellow });
    if (!holy && !party && wk === 'hafta' && v.t > .7) add('Saturday evening', 1.4, ['Kal chutti hai, ek cup aur!', 'Kal der se uthna hai, abhi baithte hain.', 'Hafte ki shaam, koi jaldi nahi.'].slice(chai ? 0 : 1));
    if (!holy && !party && wk === 'itwaar') add('Sunday', 1, ['Itwaar hai, koi jaldi nahi.', ...(v.t > .2 && v.t < .7 ? ['Itwaar bazaar se aa {raha|rahi} hoon.'] : []), ...(v.t < .2 ? ['Itwaar ko bhi itni subah? Shabaash.'] : []), ...(v.size ? ['Itwaar hai, bachon ko ghumane nikle hain.'] : [])]);
    // who they are, and what is going on
    if (c.event) add('event ' + c.event, 1.7, v.trucker && TRUCKER[c.event] || (c.event === 'cricket' && (fast ? v.t * L > 4 && v.t * L < 9 : v.t > .6) ? MATCH : EVENT[c.event]));
    if (c.fest) { add('opening day', 1.8, ['Mubarak ho, ustaad!', 'Allah barkat de!', 'Naya kaam mubarak ho!', 'Phoolon ki khushbu, wah!']); if (c.fest.how === 'mithai') add('mithai', 1.8, ['Muh meetha ho gaya, shukriya!', 'Ek laddoo aur mile ga?', 'Mithai bhi, chai bhi? Wah!']); if (c.fest.how === 'dhol') add('dhol', 1.8, ['Dhol sun ke {aaya|aayi} hoon!', 'Bhangra ho jaye!', 'Aaj to poora bazaar yahin hai!']); }
    if (!fast && Sim.lit(c, c.event) && v.t > 10 / 12) add('lamps', 1.6, ['Raat ko bhi khula hai? Zabardast.', 'Door se roshni dekhi, ruk {gaya|gayi}.', 'Ab andheray mein chai nahi dhoondni parti.', 'Raat ko bhi din jaisa lagta hai yahan.']);
    if (c.event === 'bijli' && up.radio && o.song) add('radio on cells', 1.2, ['Radio cell pe chal raha hai? Shukar hai.', 'Bijli nahi, par gaana chal raha hai!']); if (c.event === 'bijli' && s.deco && Object.values(s.deco.at).includes('laltain')) add('laltain lit', 1.2, ['Laltain ki roshni mein chai, wah.', 'Bijli jaye to jaye, laltain hai na.']); if (up.lights && c.event === 'bijli') add('lamps out', .9, ['Meter laga hai, bijli kahan hai?', 'Lamp bhi so gaye aaj.']);
    const rest = Sim.rests(Sim.live(s)); if (rest === 'lights' && v.t > .72 && c.event !== 'cricket' && c.event !== 'bijli') add('lights off the wire', 1.6, ['Andhera hai yaar, batti to jalao!', 'TV chal raha hai, batti band? Wah.', 'Cup nazar nahi aa raha, ustaad.']); if (c.event === 'cricket' && rest === 'tv') add('TV off on match day', 1.6, ['TV band? Match hai aaj!', 'TV chalao yaar, toss ho gaya!']); else if (c.event === 'cricket' && (v.t > .6 || !up.tv)) add(up.tv ? 'match on TV' : 'no TV for the match', .9, up.tv ? ['Awaz barhao, aakhri over hai!', 'Bari screen pe match, wah!'] : ['TV laga lo, sab yahin baithen ge.', ...(v.t > .6 ? ['Koi score to batao!'] : [])]);
    if (TVSAY[o.tv]) add('what is on TV', .5, TVSAY[o.tv]);
    const mausam = c.dish && had.includes(c.dish) ? c.dish : ''; if (mausam && Sim.dishDay(s.day) === 1) add('first of the season', 2.4, Thela.DISH[mausam].first); if (mausam && s.day % Sim.SPELL === 0) add('last of the season', 2.4, Thela.DISH[mausam].last);
    if (mausam === 'bhutta' && sky === 'rain') add('bhutta in the rain', 1.8, ['Baarish aur bhutta. Aur kya chahiye?', 'Baarish mein garam bhutta! Yeh hui na baat.']); if (mausam === 'tarbooz' && sky === 'heat') add('tarbooz in the heat', 1.6, ['Is garmi mein tarbooz! Dua lagay gi.']); if ((mausam === 'halwa' || mausam === 'kandi') && sky === 'fog') add('something hot in the fog', 1.6, ['Dhund mein kuch garam meetha. Kamaal!', 'Haath sek raha hoon plate se.'.replace('raha', '{raha|rahi}')]); if (mausam === 'saag' && c.season === 2) add('the yellow fields', 1.2, ['Yeh sarson saamne wale khet ki hai?', 'Khet peele, plate hari. Basant hai!']);
    if (v.water) add('a glass from the matka', 2.6, ['Matke ka thanda pani! Jeete raho.', 'Pani pi ke jaan aayi. Ab ek chai.', 'Allah bhala kare, thanda pani!', 'Matke ke pani ka apna hi maza.']);
    if (v.ice && v.food === 'kulfi') add('came for something cold', 2.4, ['Thanda chahiye tha, kulfi mil gayi!', 'Lassi nahi thi, kulfi ne bacha liya.']); else if (v.food === 'kulfi' && sky === 'heat') add('kulfi in the heat', 1.6, ['Is garmi mein kulfi! Dua lagay gi.', 'Ek kulfi se kya hota hai, do aur!']);
    if (v.size) { fill.n = v.size; add('a table upstairs', 2.6, ['Chalo bachon, upar chalo!', 'Upar baithte hain, hawa bhi hai.', 'Khirki wali jagah khali hai na?', 'Ab poori family ke saath aa sakte hain.']); if (v.size > 4) add('a big family', 2, ['Hum {n} log hain, jagah hai na?', '{n} log hain, ustaad. Bari mez dena!']); }
    if (c.up.hall && !v.size) add('the family hall', .5, ['Upar family hall? Agli dafa ghar walon ko {laun ga|laun gi}.', 'Upar se bachon ki awaazen aa rahi hain.'].slice(0, res.people.some(x => x.size && x.got && x.t < v.t && x.t > v.t - .12) ? 2 : 1));
    if (v.trucker) { add('on the road', 1.3, ROAD); if (s.ch > 2) add('parking', .7, up.parking ? ['Truck ki jagah bana di, shabaash!', 'Truck araam se khara hai, main bhi.'] : ['Truck sarak pe khara hai, jaldi karo!', 'Truck kahan lagaun, ustaad?']); }
    if (c.buff && c.buff.foot > 1) add('saw the video', 1.8, ['Video dekh ke {aaya|aayi} hoon!', 'Yehi hai woh vlogger wala dhaba?', 'Ek selfie, ustaad!']);
    if (c.leave && c.leave.nasreen) { if (had.some(Sim.isCooked)) add('Nasreen is away', 1, ['Aaj Apa nahi hain? Haath alag hai.', 'Shamim Baji ne banaya? Bura nahi.']); } else if (s.staff.nasreen && had.some(d => Sim.isCooked(d) && (m.tastes[d] ?? 1) >= .84)) add('Nasreen', .6, ['Nasreen Apa ka jawab nahi!', 'Apa, haath ka zaiqa hai aap ke.']);
    if (c.up.tandoor) { if (c.sky === 'fog') add('warm by the tandoor', 1.3, ['Tandoor ke paas khara hone do, thand hai!', 'Haath sek loon tandoor pe?', 'Yahan garmi hai. Yahin {baithta|baithti} hoon.']); else if (c.sky !== 'heat') add('the smell of naan', .6, ['Tandoor ki khushbu sarak tak aa rahi thi!', 'Khushbu ne gaari rok li.']); else add('the tandoor in the heat', .4, ['Is garmi mein tandoor? Himmat hai Apa ki.']); if (k === 'kabab' && P.off && !P.off.naan) add('kabab and naan', 1, ['Kabab ke saath garam naan! Bas ho gaya kaam.']); }
    if (c.leave && c.leave.guddu) add('Guddu is away', .8, ['Guddu kahan hai aaj?', 'Naya larka hai? Guddu to urta hai.']); else if (s.staff.guddu) add('Guddu', .5, ['Guddu, idhar bhi do cup!', 'Larka tez hai, order foran aaya.']); if (Object.keys(s.staff).some(x => s.staff[x] && !c.staff[x])) add('someone new', .8, ['Naye log rakhe hain? Acha hai.']);
    const near = res.people.filter(x => x.t <= v.t && x.t > v.t - .12); if (near.filter(x => x.why === 'wait').length > 2) add('packed', 1, ['Aaj to mela laga hai!', 'Itna rush? Yani chai achi hai.', 'Shukar hai, meri baari aa gayi.']); else if (near.length < 4 && v.t > .2 && v.t < .9) add('quiet', .5, ['Aaj sukoon hai yahan.', 'Aaj log kam hain, acha hai.']);
    // the place, and its name
    if (o.sit) add(up.charpai ? 'charpai' : 'bench', .7, up.charpai ? ['Charpai pe chai. Is se acha kya?', 'Yahin let jaun, ustaad?', 'Kamar ko araam mil gaya.'].slice(chai ? 0 : 1) : ['Bench sakht hai, charpai rakho.', 'Is bench pe kamar akar jati hai.']); if (o.full && !v.size && (up.charpai | 0) < 3) add('nowhere to sit', .9, ['Baithne ki jagah nahi mili.', 'Do charpaiyan aur aa jayen to maza ho.']);
    if (v.got && Sim.stars(c, v.got) > 1) add('starred', .8, ['{d} ka naam suna tha, aaj chakh liya.', 'Dost ne kaha tha, yahan {d} zaroor lena.', ...(Sim.stars(c, v.got) > 2 ? ['Poore zilay mein {d} ka yehi ek thikana hai.', '{d} ke liye doosre sheher se {aaya|aayi} hoon.'] : [])]);
    if (up.radio && o.song) add('radio', .4, ['Yeh gaana barhao, ustaad!', 'Radio ki awaaz zara barha do.', ...{ rubab: ['Rubab sun ke pahar yaad aa gaye.', 'Yeh dhun ghar pe bhi {sunta|sunti} hoon.'], bansuri: ['Bansuri aur chai, aur kya chahiye?', 'Kitni meethi bansuri hai.'], dhol: ['Is dhol pe to paon khud chalte hain!', 'Shaadi yaad aa gayi!'], santoor: ['Santoor jaise baarish ki boondein.', 'Kitni thandi dhun hai yeh.'], sitar: ['Sitar sun ke thakan utar gayi.', 'Yeh sitar kaun baja raha hai?'], sarod: ['Purane zamane ki dhun hai, wah.', 'Aisi dhun roz lagaya karo.'] }[o.song]]); if (up.sign > 2) add('sign', .4, ['Board door se chamakta hai!']); if (!up.sign) add('no sign', .4, ['Board chota hai, mushkil se mila.']);
    const deco = Object.values(s.deco.at).filter(id => DECO[id] && (o.sit || !['khes', 'ralli', 'takiya'].includes(id))); if (deco.length) add('decoration', 1, DECO[pick(deco)]);
    if (c.rep >= 4.3) add('famous', .8, ['Naam suna tha, aaj aa hi {gaya|gayi}.', 'Sab is dhabay ki baat karte hain.', 'Door se {aaya|aayi} hoon, sirf is ke liye.']); if (c.rep < 2.7) add('unknown', .8, ['Naya dhaba hai? Dekhte hain.', 'Pehli dafa ruk {raha|rahi} hoon yahan.']);
    if (s.ch > 2 && !s.won) { const n = s.road.n, at = n ? Sim.SPOTS[s.road.at].name : ''; add('Lahore', n ? .6 : .4, n > 2 ? [`${at} mein board lag gaya, dekha maine!`, 'Lahore ja rahe ho? Humein bhool na jana.'] : n > 1 ? ['Lahore ki chabi mil gayi? Mubarak ho!', `${at} mein safai ho rahi hai, suna hai.`] : n ? [`Suna hai ${at} mein jagah mil gayi!`, 'Lahore mein kab khol rahe ho?'] : ['Lahore mein kab khol rahe ho?', 'Lahore walon ko bhi pilao yeh.']); }
    if (v.train) add('off the train', 1.8, ['Bilal ne kaha tha, chai yahan pio.', 'Train se seedha yahan {aaya|aayi} hoon.', 'Shopper mein bandh do, tonga khara hai.', 'Station wali chai? Tauba. Yeh theek hai.']); if (v.bus && s.road.n) { const at = Sim.SPOTS[s.road.at].name; add('off the bus', 1.8, [`${at} ki bus paanch minute rukti hai, jaldi!`, 'Bus ka horn baj gaya, parcel kar do!', 'Shopper mein bandh do, bus chal paregi.', `${at} se aa {raha|rahi} hoon. Sab yahin rukte hain.`]); } if (v.mood > .85) add('happy', .5, ['Phir {aaun ga|aaun gi}, ustaad!', 'Paise pooray vasool!', 'Doston ko bhi {laun ga|laun gi}.']); if (v.home) return [choose(fit([['iftari to take home', 3, Chand.SAY.home], ...list.filter(x => Chand.CARRY.test(x[0]))])), fill]; if (holy) Chand.talk(add, holy, v, v.t * L, { chai, back: c.back > .05 && !v.reg });
    return [choose(fit(list)), fill];
  }
  // the shopkeeper: today's rates, what the dhaba is short of, and a word of advice when there is a reason for one
  // o: { good: the one that was tapped, bought: it was just paid for, out: goods that have run out, price: per kilo or litre }
  function keeper(s, goods, o = {}) {
    const list = [], add = (...x) => list.push(x), m = s.market, fill = {}, say = (g, t) => t.replace(/\{g\}/g, GOOD[g]).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, a, b) => SHE.includes(g) ? b : a), about = (g, w, name, lines) => add(name + g, w, lines.map(l => say(g, l)));
    const cheap = goods.filter(g => m[g] < .85).sort((a, b) => m[a] - m[b])[0], dear = goods.filter(g => m[g] > 1.18).sort((a, b) => m[b] - m[a])[0];
    if (o.bought) { add('thanks', 1, ['Shukriya, ustaad!', 'Tol ke diya hai, poora poora.', 'Aur kuch?', 'Theek hai, likh liya.', 'Barkat ho!']); if (m[o.good] < .85) about(o.good, 1.2, 'good buy ', ['Aaj {g} lena samajhdari hai.', 'Sahi din pe {g} {liya|li} hai!']); }
    else if (o.good && Sim.shut(s, o.good)) about(o.good, 1, 'nagha ', Sim.azhaOf(s) ? ['Eid hai, ustaad. Qasai sab gharon mein masroof hain.', 'Qasai ki dukaan Eid ke baad khulegi.'] : ['Aaj nagha hai, ustaad. {g} Jumerat ko milay ga.', 'Qasai ki dukaan band hai. Jumerat ko aana.']);
    else if (o.good) { fill.p = o.price; about(o.good, 1, 'rate ', m[o.good] < .85 ? ['{g} aaj {sasta|sasti}. Sirf {p}!', '{p} mein {g}. Kal yeh rate nahi milna!'] : m[o.good] > 1.18 ? ['{g} {mehnga|mehngi} hai. {p}, kya karun.', '{p}. Mandi se hi {mehnga aaya|mehngi aayi} hai.'] : ['{g}, {p}. Wohi purana rate.', o.good === 'barf' ? '{p}. {g} abhi aayi hai, jaldi le jao.' : Sim.GOODS[o.good].kind === 'cold' || ['adrak', 'aloo', 'anda'].includes(o.good) ? '{p}. {g} taaza hai, dekh lo.' : '{p}. {g} asli hai, dekh lo.']); }
    else {
      add('welcome', .6, ['Aao ji, kya tolun?', 'Salaam ustaad! Kya chahiye?', 'Aaj kya le jana hai?']); if (cheap) about(cheap, 1.5, 'cheap ', ['Aaj {g} {sasta|sasti} hai, bhar lo!', '{g} ka rate acha hai aaj.']); if (dear) about(dear, 1, 'dear ', ['{g} {mehnga|mehngi} hai aaj. Zaroorat jitni lo.', 'Mandi mein {g} kam hai aaj.']);
      const fst = Sim.fasts(s), eid = !fst && Sim.holyOf(s); if (fst) add('Ramzan', 2, goods.includes('khajoor') ? Chand.SAY.keeper : Chand.SAY.keeper.slice(0, 1).map(() => 'Ramzan Mubarak, ustaad! Kya tolun?')); if (eid) add('Eid', 2.5, goods.includes('sewai') ? Chand.SAY.keeperEid : Chand.SAY.keeperEid.slice(0, 1));
      if (s.dada && s.dada.intro) add('Dada', .4, Dada.SAY.keeper.slice(0, 1)); if (s.dada && s.dada.kind < 0) add('Dada’s secret', .9, Dada.SAY.keeper.slice(1));
      if (Sim.shadiOf(s)) add('the wedding', 2, Shadi.KEEPER.slice(0, s.plan.deg && goods.includes('milk') ? 2 : 1)); if (Sim.kitesOf(s)) add('Basant', 2.5, Basant.SAY.keeper); if (Sim.azadiOf(s)) add('14 August', 2.5, Azadi.SAY.keeper); if (Sim.mandiOf(s)) add('the mandi', 2.5, Bakra.SAY.keeperM); if (Sim.azhaOf(s)) add('Bari Eid', 3, Bakra.SAY.keeperE); const wk = (Sim.weekOf(s) || {}).id, meat = goods.includes('qeema'); if (wk === 'itwaar' && goods.includes('patti')) add('Sunday bazaar', 2.5, ['Itwaar bazaar hai! Patti, cheeni, atta, sab sasta.', 'Itwaar ko bhar lo, Peer ko rate wapas.']); if (meat && wk === 'peer') add('nagha tomorrow', 3, ['Kal se nagha hai. Qeema aaj hi le lo!', 'Mangal, Budh qasai band. Qeema aaj le lo, ustaad.']); if (meat && Sim.shut(s, 'qeema')) add('nagha', 2, ['Aaj gosht ka nagha hai, qeema nahi milay ga.']);
      if (o.out && o.out.some(g => !Sim.shut(s, g))) about(pick(o.out.filter(g => !Sim.shut(s, g))), 4, 'out ', ['{g} khatam ho {gaya|gayi}? Abhi tol deta hoon.', '{g} chahiye? Yeh lo, jaldi le jao.']);
      const sky = s.run ? s.run.ctx.sky : s.next.weather; if (sky === 'heat' && !s.up.fridge) add('no fridge in the heat', 1.6, ['Garmi hai. Doodh utna hi lo jitna lagay.', 'Fridge le lo, ustaad. Doodh bachega.']); if (sky === 'rain') add('rain', .6, ['Baarish mein bhi aa gaye? Kamaal!']); if (!s.up.lights && Sim.bijli(s, null)) { add('the borrowed wire', .5, ['Meri dukan ki taar hai, sambhal ke!', 'Taar ke pachaas rupay, roz ke. Dosti apni jagah!', 'Apna meter kab lagwa rahe ho?']); if (s.up.fridge) add('a fridge on the borrowed wire', .8, ['Fridge bhi meri taar pe? Is ke pachaas alag.', 'Mera bill dekha hai? Fridge ke paise yaad se dena.']); if (Sim.rests(s)) add('three things for one wire', 1, ['Teen cheezein ek taar pe? Jal jaye gi!', 'Batti ya TV, ek waqt mein ek. Taar purani hai.']); } if (s.up.store) add('big orders', .7, ['Bara order? Aap ke liye 15% kam.']); if (s.rep >= 4) add('famous', .7, ['Bazaar mein aap ki chai ki baat hoti hai.']);
      const e = s.run ? s.run.ctx.event : s.next.event; if (e === 'shaadi') add('shaadi', 1, ['Shaadi hai qareeb. Doodh zyada le jao.']); if (e === 'cricket') add('cricket', 1, ['Match hai shaam ko. Cheeni kam na par jaye!']);
    }
    return finish(choose(list)[0], fill);
  }
  const finish = (t, fill, f) => { const x = t.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, a, b) => f ? b : a).replace(/\{(\w)\}/g, (_, k) => fill[k] ?? ''); return x[0].toUpperCase() + x.slice(1).replace(/([.!?] )([a-z])/g, (_, a, b) => a + b.toUpperCase()); };
  // the line, the reason for it, and how many other lines were heard since it was last said
  function line(v, s, res, o = {}) { if (!s.run || !res) return ['Shukriya, ustaad!', 'closed', 99]; const [[t, reason, since], fill] = why(v, s, res, o); return [finish(t, fill, o.f), reason, since]; }
  return { line, keeper, NAME };
})();
if (typeof module !== 'undefined') { globalThis.Sim = globalThis.Sim || require('./sim.js'); globalThis.Khata = globalThis.Khata || require('./khata.js'); globalThis.Chand = globalThis.Chand || require('./chand.js'); globalThis.Dada = globalThis.Dada || require('./dada.js'); module.exports = Talk; }
