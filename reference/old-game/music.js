// Chai Dhaba: the music. Rubab, bansuri, santoor, shehnai, tabla, dhol and tanpura, all worked out from numbers, so there is nothing to download.
// Every tune has a lead instrument, a key, a speed and a beat of its own, so that each is known from its first second.
const Music = (() => {
  const SA = 293.66, NOTE = { S: 0, r: 1, R: 2, g: 3, G: 4, m: 5, M: 6, P: 7, d: 8, D: 9, n: 10, N: 11 }, STEPS = 16;
  // Sixteen steps a line, two rounds of the eight-beat keherwa. ' is the octave above and , the octave below; - holds the note and . rests.
  // key: how many semitones above or below SA the tune sits. form: who plays each line: r rubab, b bansuri, t santoor, s shehnai, . only the beat
  const TUNES = {
    // an easy hill tune for the road, on the rubab
    day: { bpm: 100, key: 0, beat: 'keherwa', drone: .08, form: 'rrrr.rrrrr.', lines: ["P - D S' D P G - G P G R S - - .", "S R G - P - G R S ,D S R S - - .", "G P D - D S' D P G R G P R - - .", "S' - S' R' S' D P - G P D P G R S -", ",D S R - G - R S R G P G R - S -"] },
    // for the evening, once the lamps are lit: a bansuri and hardly anything else
    night: { bpm: 58, key: -5, beat: 'hush', drone: .17, form: 'bb.bbb.', lines: ["N - D P M G M P G - R - S - - -", "G M D N S' - N D P - M G R - S -", "P - - M G - R - G M P - - - - -", "S - - ,N R - G - M G R - S - - -"] },
    // rain on a tin roof: a santoor in threes, with drops falling round it
    rain: { bpm: 96, key: 5, beat: 'dadra', steps: 12, drops: 1, drone: .06, form: 'tttt.ttttt.', lines: ["R m P N - S' n - P m - R", "S' - n P - m R - m P - -", "m P N S' - R' S' n P m R S", "R - m P - n m - R S - -", "P N S' R' - S' n P - m - R"] },
    // match nights, weddings and convoys: dhol and shehnai
    mela: { bpm: 126, key: -2, beat: 'dhol', swing: .16, drone: 0, form: 's.ss.sss.', lines: ["S' - S' R' G' R' S' - D D S' D P - P -", "G' G' R' S' R' - S' D S' - D P D - P -", "P P D S' R' - S' - G' R' S' D S' - S' -", "S' S' D P D S' D P G P D P S' - - -"] },
  };
  // what each hand plays on each beat, round and round: [sound, loudness]
  const BEATS = {
    keherwa: [[['ge', .9], ['na', .8]], [['ge', .35]], [['na', .7]], [['ti', .5]], [['na', .75]], [['ti', .45]], [['ge', .7], ['tin', .6]], [['na', .5]]],
    hush: [[['ge', .4]], [], [], [], [['tin', .22]], [], [], []],
    dadra: [[['ge', .75], ['tin', .5]], [], [['ti', .35]], [['tin', .5]], [], [['ti', .35]]],
    dhol: [[['boom', 1.25], ['tak', .8]], [['tak', .4]], [['tak', .95]], [['boom', .8]], [['tak', .9]], [['boom', 1.05], ['tak', .4]], [['tak', .95]], [['tak', .6]]],
  };

  const read = line => line.split(' ').map(x => x === '-' || x === '.' ? x : NOTE[x.replace(/[',]/g, '')] + (x.includes("'") ? 12 : x.includes(',') ? -12 : 0));
  const hz = n => SA * 2 ** (n / 12);

  // ---- instruments, each worked out once as a short recording
  let kit = null;
  function build(ctx) {
    const sr = ctx.sampleRate, buf = (len, f) => { const b = ctx.createBuffer(1, Math.round(len * sr), sr), d = b.getChannelData(0); f(d); return b; }, noise = () => Math.random() * 2 - 1;
    // a plucked string: a burst of noise going round a loop that wears it down
    const string = (len, freq, keep, bright) => { const N = Math.round(sr / freq - .5); return { base: sr / (N + .5), b: buf(len, d => {
      let lp = 0; const burst = Array.from({ length: N }, () => lp += (noise() - lp) * bright), pick = N * .18 | 0, mean = burst.reduce((a, b) => a + b) / N;
      for (let i = 0; i < d.length; i++) d[i] = i < N ? burst[i] - mean - .8 * (i >= pick ? burst[i - pick] - mean : 0) : keep * .5 * (d[i - N] + d[i - N - 1 < 0 ? 0 : i - N - 1]);
      let top = 0; for (const v of d) top = Math.max(top, Math.abs(v)); const end = sr * .08; for (let i = 0; i < d.length; i++) d[i] *= Math.min(1, (d.length - i) / end) / top; }) }; };
    const hit = (len, f) => buf(len, d => { let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] = f(t, w => ph += w / sr * 2 * Math.PI) * Math.min(1, (len - t) / .01); } });
    const tone = (t, f, k) => Math.sin(2 * Math.PI * f * t) * Math.exp(-k * t);
    return {
      rubab: string(1.5, SA, .994, .75), santoor: string(1.3, SA * 2, .9975, .98), santoor2: string(1.3, SA * 2, .9975, .98), drop: hit(.07, (t, go) => .5 * Math.sin(go(900 + 5200 * t)) * Math.exp(-55 * t)), tanpura: string(4, SA / 2, .9992, .3),
      na: hit(.3, t => .55 * tone(t, SA * 2, 16) + .35 * tone(t, SA * 3, 24) + .4 * noise() * Math.exp(-420 * t)),
      tin: hit(.5, t => .6 * tone(t, SA * 2, 9) + .15 * tone(t, SA * 3, 14) + .15 * noise() * Math.exp(-500 * t)),
      ti: hit(.09, t => .5 * noise() * Math.exp(-75 * t) + .2 * tone(t, 420, 60)),
      ge: hit(.55, (t, go) => .9 * Math.sin(go(78 + 34 * Math.min(1, t * 7))) * Math.exp(-7 * t) * Math.min(1, t * 300)),
      boom: hit(.5, (t, go) => Math.sin(go(62 + 60 * Math.exp(-30 * t))) * Math.exp(-8 * t) * Math.min(1, t * 400)),
      tak: hit(.12, t => .45 * noise() * Math.exp(-60 * t) + .4 * tone(t, 520, 40)),
    };
  }
  const shot = (ctx, out, b, t, vol, rate = 1) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(out); s.start(t); };
  // One bansuri for a whole line, so it can slide from note to note
  function flute(ctx, out, notes, at, end, up) {
    const first = notes.find(n => typeof n === 'number'), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain(), g = ctx.createGain(), v = ctx.createOscillator(), vg = ctx.createGain();
    o.type = 'sine'; o2.type = 'triangle'; g2.gain.value = .28; v.frequency.value = 5.2; vg.gain.value = 3.2; v.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency); g.gain.value = 0;
    o.connect(g); o2.connect(g2).connect(g); g.connect(out); for (const x of [o, o2]) x.frequency.setValueAtTime(hz(first) * up, at(0));
    notes.forEach((n, i) => { if (n === '-') return; const t = at(i); if (n === '.') { g.gain.setTargetAtTime(0, t, .06); return; } for (const x of [o, o2]) x.frequency.setTargetAtTime(hz(n) * up, t, .03); g.gain.setTargetAtTime(.05, t, .012); g.gain.setTargetAtTime(.115, t + .045, .05); g.gain.setTargetAtTime(.075, t + .3, .25); });
    g.gain.setTargetAtTime(0, end - .12, .05); for (const x of [o, o2, v]) { x.start(at(0)); x.stop(end + .3); }
  }
  // The shehnai is a reed: the same sliding line, bright and nasal, two pipes a hair apart
  function reed(ctx, out, notes, at, end, up) {
    const first = notes.find(n => typeof n === 'number'), g = ctx.createGain(), f = ctx.createBiquadFilter(), n2 = ctx.createBiquadFilter(), v = ctx.createOscillator(), vg = ctx.createGain(), os = [0, 7].map(c => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.detune.value = c; o.frequency.setValueAtTime(hz(first) * up, at(0)); o.connect(n2); vg.connect(o.frequency); return o; });
    n2.type = 'peaking'; n2.frequency.value = 1500; n2.Q.value = 1.1; n2.gain.value = 9; f.type = 'lowpass'; f.frequency.value = 3400; v.frequency.value = 6; vg.gain.value = 5; v.connect(vg); g.gain.value = 0; n2.connect(f).connect(g).connect(out);
    notes.forEach((n, i) => { if (n === '-') return; const t = at(i); if (n === '.') { g.gain.setTargetAtTime(0, t, .03); return; } for (const o of os) o.frequency.setTargetAtTime(hz(n) * up, t, .014); g.gain.setTargetAtTime(.018, t, .008); g.gain.setTargetAtTime(.055, t + .03, .02); g.gain.setTargetAtTime(.038, t + .18, .15); });
    g.gain.setTargetAtTime(0, end - .08, .03); for (const x of [...os, v]) { x.start(at(0)); x.stop(end + .2); }
  }
  let past = '';
  const choose = list => { let l; do l = list[Math.random() * list.length | 0]; while (l === past && list.length > 1); past = l; return l; };
  // Lay down one line of music from time t, and say when the next one starts
  function line(ctx, out, t, mood, k) {
    kit = kit || build(ctx); const T = TUNES[mood], N = T.steps || STEPS, B = BEATS[T.beat], up = 2 ** (T.key / 12), step = 60 / T.bpm / 2, at = i => t + (i + (i % 2 ? T.swing || 0 : 0)) * step, end = t + N * step, who = T.form[k % T.form.length], soft = () => (Math.random() - .5) * .012;
    if (T.drone) [-5, 0, 0, -12].forEach((n, i) => shot(ctx, out, kit.tanpura.b, at(i * N / 4), T.drone, up * hz(n - (n > -12 ? 12 : 0)) / kit.tanpura.base));
    for (let i = 0; i < N; i++) for (const [x, v] of B[i % B.length]) shot(ctx, out, kit[x], Math.max(t, at(i) + soft()), v * (.85 + Math.random() * .2) * .3, x === 'na' || x === 'tin' ? up : 1);
    if (T.drops) for (let i = 0; i < 22; i++) shot(ctx, out, kit.drop, t + Math.random() * (end - t), .03 + Math.random() * .1, .7 + Math.random() * 1.1);
    if (who === '.' && T.drone > .1) return end; if (who === '.') { [0, 1, 2, 3].forEach(i => shot(ctx, out, kit[T.beat === 'dhol' ? 'tak' : T.beat === 'dadra' ? 'ti' : 'na'], at(N - 4 + i) + step / 2, .16)); return end; }
    const notes = read(choose(T.lines)); if (who === 'b') flute(ctx, out, notes, at, end, up); if (who === 's') reed(ctx, out, notes, at, end, up);
    if (who === 'r') notes.forEach((n, i) => { if (typeof n !== 'number') return; const v = (i % 4 ? .24 : .3) * (.9 + Math.random() * .2), r = up * hz(n) / kit.rubab.base; if (i % 4 === 0 && Math.random() < .22) { shot(ctx, out, kit.rubab.b, at(i), v * .5, up * hz(n + 2) / kit.rubab.base); shot(ctx, out, kit.rubab.b, at(i) + .06, v, r); } else shot(ctx, out, kit.rubab.b, Math.max(t, at(i) + soft()), v, r); });
    // light hammers on pairs of strings: a held note is struck again and again, softer each time
    if (who === 't') notes.forEach((n, i) => { if (typeof n !== 'number') return; const r = up * hz(n) / kit.santoor.base; let m = 1; while (notes[i + m] === '-') m++; const hits = m > 1 ? m * 3 : 1; for (let h = 0; h < hits; h++) { const w = Math.max(t, at(i) + h * step / 3), v = .3 * (h ? .5 * (1 - h / hits) + .12 : 1); shot(ctx, out, kit.santoor.b, w, v, r); shot(ctx, out, kit.santoor2.b, w + .004, v * .8, r * 1.0035); } });
    return end;
  }

  // ---- playing along with the game
  let ac = null, out = null, timer = 0, next = 0, k = 0, mood = 'day';
  const more = () => { if (next < ac.currentTime) next = ac.currentTime + .08; while (next < ac.currentTime + .7) next = line(ac, out, next, mood, k++); };
  function start(rise) { out = ac.createGain(); out.gain.setValueAtTime(0, ac.currentTime); out.gain.linearRampToValueAtTime(.7, ac.currentTime + rise); out.connect(ac.destination); next = k = 0; more(); timer = setInterval(more, 200); }
  function stop(fall) { clearInterval(timer); timer = 0; const old = out; old.gain.cancelScheduledValues(ac.currentTime); old.gain.setTargetAtTime(0, ac.currentTime, fall); setTimeout(() => old.disconnect(), fall * 7000); }
  function play(ctx, on) { if (on === !!timer) return; if (on) { ac = ctx; start(1.2); } else stop(.12); }
  // Another tune starts at once. The line that was playing is cut off, quickly when somebody turned the dial and slowly when only the light has changed.
  function change(to, quick) { if (to === mood && !quick) return; mood = to; if (timer) { stop(quick ? .04 : .5); start(quick ? .15 : 1.5); } }
  // ---- the radio: tunes made for this game, and real songs played from their files. Every song shows the credit its licence asks for.
  const OWN = [['day', 'GT Road', 'Rubab and tabla, for a clear morning', 'rubab'], ['night', 'Laltain', 'A slow bansuri, for the evening', 'bansuri'], ['rain', 'Tin ki chhat', 'Santoor and raindrops', 'santoor'], ['mela', 'Mela', 'Dhol and shehnai, for weddings and matches', 'dhol']].map(([id, name, says, kind]) => ({ id, name, says, kind }));
  const SONGS = [];
  const find = id => OWN.find(x => x.id === id) || SONGS.find(x => x.id === id) || null;
  const LOUD = .6; let el = null, asked = null, lost = '', tell = () => { };
  function fade(a, to, done) { clearInterval(a.fader); a.fader = setInterval(() => { const d = to - a.volume; if (Math.abs(d) > .04) { a.volume = Math.max(0, Math.min(1, a.volume + Math.sign(d) * .04)); return; } a.volume = to; clearInterval(a.fader); if (done) done(); }, 40); }
  // Play this song from its file, or fade out and stop. It carries on from where it was when it comes back.
  function disc(src, on) {
    if (el && el.from !== src) { const old = el; el = null; fade(old, 0, () => { old.pause(); old.removeAttribute('src'); }); }
    if (!src || !on) { if (el && el.want) { const a = el; a.want = false; if (document.hidden) a.pause(); else fade(a, 0, () => a.want || a.pause()); } return; }
    if (!el) { const a = el = new Audio(src); a.from = src; a.loop = true; a.volume = 0; a.want = false; a.onplaying = a.onwaiting = () => a === el && tell(); a.onerror = () => { if (a !== el) return; lost = src; el = null; tell(true); }; }
    if (el.want) return; const a = el; a.want = true; a.play().then(() => a.want && fade(a, LOUD), () => { a.want = false; });
  }
  // what the radio plays: a song that was picked, or the tune that suits the scene
  function tuned(ctx, id, on, scene) {
    const x = find(id), src = x && x.src && x.src !== lost ? x.src : ''; disc(src || null, on); change(x && !x.src ? x.id : TUNES[scene] ? scene : mood, (id || null) !== asked); asked = id || null; if (ctx) play(ctx, on && !src);
  }
  return { tuned, OWN, SONGS, find, retry() { lost = ''; }, gone: id => !!lost && find(id)?.src === lost, on(f) { tell = f; }, get tuning() { return !!el && el.want && el.readyState < 3; }, get heard() { return !!timer || !!el && el.want; }, play, line, TUNES, read, set(m) { if (TUNES[m]) mood = m; }, get playing() { return !!timer; }, get mood() { return mood; } };
})();
if (typeof module !== 'undefined') module.exports = Music;
