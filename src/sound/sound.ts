// What is heard: the tune that suits the scene, and the small noises of the stall. Browsers allow no sound until the
// page has been touched, so nothing starts before the first tap.
import { line, type Mood } from './music.ts';
import type { Call } from '../views/daylight.ts';

export interface Wishes { music: boolean; effects: boolean; /** A tune picked on the radio; none follows the day. */ tune: Mood | null }
export type Noise = 'tap' | 'coin' | 'buy' | 'open' | 'close' | 'win' | 'dhol' | 'bleat' | 'salute' | 'call' | 'dial' | 'smash';

export const SOUND_KEY = 'chai-dhaba-2-sound';
export const TUNE_NAMES: readonly { id: Mood; name: string; says: string }[] = [
  { id: 'dawn', name: 'Subah', says: 'A bansuri, for first light' },
  { id: 'noon', name: 'Dopehar', says: 'A lazy rubab, for the heat of the day' },
  { id: 'day', name: 'GT Road', says: 'Rubab and tabla, for a clear morning' },
  { id: 'night', name: 'Laltain', says: 'A slow bansuri, for the evening' },
  { id: 'rain', name: 'Tin ki chhat', says: 'Santoor and raindrops' },
  { id: 'mela', name: 'Mela', says: 'Dhol and shehnai, for weddings and matches' },
];

export function readWishes(text: string | null): Wishes {
  const out: Wishes = { music: true, effects: true, tune: null };
  try {
    const saved = JSON.parse(text ?? '{}') as Partial<Wishes>;
    if (typeof saved.music === 'boolean') out.music = saved.music;
    if (typeof saved.effects === 'boolean') out.effects = saved.effects;
    if (TUNE_NAMES.some((t) => t.id === saved.tune)) out.tune = saved.tune!;
  } catch { /* what cannot be read is left at the usual */ }
  return out;
}

export class Sound {
  wishes: Wishes;
  private ac: AudioContext | null = null;
  private out: GainNode | null = null;
  private timer = 0;
  private next = 0;
  private k = 0;
  private mood: Mood = 'day';
  private scene: Mood = 'day';
  /** Music stops for each azan and comes back by itself. */
  private hushed = false;

  /** When each of the sounds from round about is next due, on the audio clock. */
  private due = new Map<Call, number>();
  private hiss: AudioBuffer | null = null;
  private keep: (text: string) => void;
  constructor(saved: string | null, keep: (text: string) => void) {
    this.wishes = readWishes(saved);
    this.keep = keep;
  }

  /** Called from a tap: the only time a browser will let sound begin. */
  wake(): void {
    try {
      this.ac ??= new AudioContext();
      if (this.ac.state !== 'running') void this.ac.resume().then(() => this.tend());
      else this.tend();
    } catch { /* a browser with no sound plays none */ }
  }

  set(change: Partial<Wishes>): void {
    Object.assign(this.wishes, change);
    this.keep(JSON.stringify(this.wishes));
    this.tend();
  }

  /** What is going on in the street, for the tune to suit it. */
  follow(scene: Mood): void {
    this.scene = scene;
    this.tend();
  }

  /** Keeps the music quiet during the azan. */
  quiet(on: boolean): void {
    if (on === this.hushed) return;
    this.hushed = on;
    this.tend();
  }

  /** Starts, stops or changes the tune as things now stand. */
  tend(): void {
    const ac = this.ac;
    if (!ac) return;
    const want = this.wishes.tune ?? this.scene, on = this.wishes.music && ac.state === 'running' && !document.hidden && !this.hushed;
    if (this.timer && (!on || want !== this.mood)) this.stop(on ? 0.5 : 0.12);
    this.mood = want;
    if (on && !this.timer) this.start(1.2);
  }

  private start(rise: number): void {
    const ac = this.ac!;
    this.out = ac.createGain();
    this.out.gain.setValueAtTime(0, ac.currentTime);
    this.out.gain.linearRampToValueAtTime(0.55, ac.currentTime + rise);
    this.out.connect(ac.destination);
    this.next = this.k = 0;
    const more = () => {
      if (this.next < ac.currentTime) this.next = ac.currentTime + 0.08;
      while (this.next < ac.currentTime + 0.7) this.next = line(ac, this.out!, this.next, this.mood, this.k++);
    };
    more();
    this.timer = window.setInterval(more, 200);
  }

  private stop(fall: number): void {
    clearInterval(this.timer);
    this.timer = 0;
    const old = this.out!;
    old.gain.cancelScheduledValues(this.ac!.currentTime);
    old.gain.setTargetAtTime(0, this.ac!.currentTime, fall);
    setTimeout(() => old.disconnect(), fall * 7000);
  }

  private beep(f: number, long: number, at = 0, type: OscillatorType = 'square', loud = 0.035): void {
    const ac = this.ac!, o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(loud, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + long);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + long);
  }

  /** What is heard from round about: each in its own time, so that no two mornings sound quite alike. */
  around(list: readonly (readonly [Call, number])[]): void {
    const ac = this.ac;
    if (!ac || ac.state !== 'running' || !this.wishes.effects || document.hidden) return;
    const now = ac.currentTime;
    for (const [call, every] of list) {
      const at = this.due.get(call);
      // the first of each comes soon after its hour begins
      if (at === undefined) { this.due.set(call, now + 0.3 + Math.random() * Math.min(3, every)); continue; }
      if (now < at) continue;
      this.due.set(call, now + every * (0.7 + Math.random() * 0.7));
      this.call(call, every);
    }
    for (const call of this.due.keys()) if (!list.some(([c]) => c === call)) this.due.delete(call);
  }

  /** A note that may slide, with a soft start. */
  private voice(from: number, to: number, long: number, at: number, loud: number, type: OscillatorType = 'sine', through?: number): void {
    const ac = this.ac!, o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + long);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(loud, t + Math.min(0.04, long / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + long);
    let end: AudioNode = o;
    if (through) {
      const f = ac.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = through;
      f.Q.value = 2;
      end = o.connect(f);
    }
    end.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + long + 0.02);
  }

  /** A breath of noise through a filter: rain on the road. */
  private wash(long: number, freq: number, loud: number): void {
    const ac = this.ac!;
    if (!this.hiss) {
      this.hiss = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = this.hiss.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
    s.buffer = this.hiss;
    s.loop = true;
    f.type = 'lowpass';
    f.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(loud, t + long * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + long * 1.6);
    s.connect(f).connect(g).connect(ac.destination);
    s.start(t);
    s.stop(t + long * 1.6);
  }

  private call(call: Call, every: number): void {
    const many = (n: number, f: (i: number) => void) => { for (let i = 0; i < n; i++) f(i); };
    if (call === 'rooster') {
      // kuk-ru-koo, and the last drawn out
      this.voice(520, 700, 0.14, 0, 0.09, 'sawtooth', 1300);
      this.voice(640, 820, 0.14, 0.2, 0.09, 'sawtooth', 1400);
      this.voice(900, 940, 0.3, 0.4, 0.12, 'sawtooth', 1500);
      this.voice(940, 520, 0.55, 0.7, 0.11, 'sawtooth', 1300);
    } else if (call === 'sparrows') many(3 + Math.floor(Math.random() * 4), (i) => this.voice(3200 + Math.random() * 1400, 2600 + Math.random() * 800, 0.06, i * 0.11 + Math.random() * 0.05, 0.022));
    else if (call === 'crow') many(2 + Math.floor(Math.random() * 2), (i) => this.voice(760, 560, 0.2, i * 0.34, 0.07, 'sawtooth', 1100));
    else if (call === 'bell') many(2, (i) => { this.voice(2350, 2340, 0.35, i * 0.16, 0.025); this.voice(3520, 3500, 0.25, i * 0.16, 0.012); });
    // the school gong: a length of rail, struck
    else if (call === 'school') many(3, (i) => { this.voice(880, 874, 0.8, i * 0.42, 0.05, 'triangle'); this.voice(2110, 2095, 0.4, i * 0.42, 0.015); });
    else if (call === 'horn') many(Math.random() < 0.5 ? 1 : 2, (i) => { this.voice(370, 368, 0.28, i * 0.36, 0.035, 'square', 700); this.voice(466, 462, 0.28, i * 0.36, 0.03, 'square', 900); });
    else if (call === 'putter') many(14, (i) => this.voice(85, 60, 0.07, i * 0.085, 0.09 * Math.sin((i + 1) / 15 * Math.PI), 'sawtooth', 220));
    else if (call === 'koel') many(3, (i) => { this.voice(900 + i * 110, 960 + i * 110, 0.14, i * 0.55, 0.045); this.voice(1180 + i * 150, 1500 + i * 150, 0.24, i * 0.55 + 0.17, 0.05); });
    else if (call === 'kite') { this.voice(2600, 1900, 0.5, 0, 0.03, 'triangle'); this.voice(2400, 1700, 0.7, 0.55, 0.022, 'triangle'); }
    else if (call === 'crickets') many(9, (i) => this.voice(4400, 4380, 0.03, i * 0.055, 0.016));
    else if (call === 'cicada') this.voice(5200, 5000, every * 1.2, 0, 0.008, 'sawtooth', 5200);
    else this.wash(every * 1.2, 2600, 0.05);
  }

  /** A train at the junction, heard across the fields. */
  whistle(): void {
    if (!this.ac || this.ac.state !== 'running' || !this.wishes.effects || document.hidden) return;
    for (const [f, t, long] of [[311, 0, 0.9], [370, 0, 0.9], [311, 1.1, 1.6], [370, 1.1, 1.6]]) this.voice(f, f * 0.985, long, t, 0.04, 'sawtooth', 900);
  }

  play(noise: Noise): void {
    if (!this.ac || this.ac.state !== 'running' || !this.wishes.effects || document.hidden) return;
    if (noise === 'tap') this.beep(520, 0.04, 0, 'square', 0.02);
    else if (noise === 'coin') { this.beep(988, 0.05, 0, 'square', 0.014); this.beep(1319, 0.09, 0.05, 'square', 0.014); }
    else if (noise === 'buy') [523, 659, 784].forEach((f, i) => this.beep(f, 0.1, i * 0.07));
    else if (noise === 'open') [392, 523, 659, 784].forEach((f, i) => this.beep(f, 0.12, i * 0.09, 'triangle', 0.08));
    else if (noise === 'close') [784, 659, 523].forEach((f, i) => this.beep(f, 0.16, i * 0.12, 'triangle', 0.08));
    else if (noise === 'win') [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.beep(f, 0.2, i * 0.14));
    else if (noise === 'call') { this.beep(784, 0.14, 0, 'triangle', 0.07); this.beep(1047, 0.22, 0.14, 'triangle', 0.07); }
    else if (noise === 'dhol') [0, 0.3, 0.45, 0.75, 1.2, 1.5, 1.65, 1.95].forEach((t, i) => { this.beep(i % 4 === 0 ? 82 : 128, 0.16, t, 'sine', 0.09); this.beep(i % 4 === 0 ? 300 : 620, 0.03, t, 'triangle', 0.02); });
    else if (noise === 'salute') for (const [f, t, long] of [[392, 0, 0.2], [392, 0.22, 0.1], [523, 0.34, 0.3], [659, 0.66, 0.3], [784, 0.98, 0.7]]) { this.beep(f, long, t, 'triangle', 0.07); this.beep(f * 1.5, long, t, 'sine', 0.025); }
    else if (noise === 'dial') this.dial();
    else if (noise === 'smash') this.smash();
    else this.bleat();
  }

  /** Turning the radio dial: a sweep of noise. */
  private dial(): void {
    const ac = this.ac!, n = Math.max(32, Math.floor(ac.sampleRate * 0.32)), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const q = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
    q.buffer = b;
    f.type = 'bandpass';
    f.Q.value = 3;
    f.frequency.setValueAtTime(700, t);
    f.frequency.exponentialRampToValueAtTime(3200, t + 0.3);
    g.gain.setValueAtTime(0.07, t);
    g.gain.linearRampToValueAtTime(0.0001, t + 0.32);
    q.connect(f).connect(g).connect(ac.destination);
    q.start(t);
  }

  /** The clay pot broken for what is inside it. */
  private smash(): void {
    const ac = this.ac!, n = Math.max(30, Math.floor(ac.sampleRate * 0.3)), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp((-i / n) * 9);
    const q = ac.createBufferSource(), g = ac.createGain();
    q.buffer = b;
    g.gain.value = 0.22;
    q.connect(g).connect(ac.destination);
    q.start();
    for (let i = 0; i < 9; i++) this.beep(1500 + Math.random() * 1700, 0.06, 0.05 + i * 0.045, 'square', 0.012);
  }

  /** The goat. */
  private bleat(): void {
    const ac = this.ac!;
    [0, 0.62].forEach((at, i) => {
      const o = ac.createOscillator(), w = ac.createOscillator(), d = ac.createGain(), g = ac.createGain(), f = ac.createBiquadFilter(), t = ac.currentTime + at, n = i ? 0.34 : 0.5;
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(430, t);
      o.frequency.linearRampToValueAtTime(350, t + n);
      w.frequency.value = 19;
      d.gain.value = 34;
      w.connect(d).connect(o.frequency);
      f.type = 'bandpass';
      f.frequency.value = 1150;
      f.Q.value = 1.4;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.07, t + 0.05);
      g.gain.setValueAtTime(0.07, t + n - 0.12);
      g.gain.exponentialRampToValueAtTime(0.0001, t + n);
      o.connect(f).connect(g).connect(ac.destination);
      o.start(t);
      w.start(t);
      o.stop(t + n);
      w.stop(t + n);
    });
  }
}
