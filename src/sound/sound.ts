// What is heard: the tune that suits the scene, and the small noises of the stall. Browsers allow no sound until the
// page has been touched, so nothing starts before the first tap.
import { line, type Mood } from './music.ts';

export interface Wishes { music: boolean; effects: boolean; /** A tune picked on the radio; none follows the day. */ tune: Mood | null }
export type Noise = 'tap' | 'coin' | 'buy' | 'open' | 'close' | 'win' | 'dhol' | 'bleat' | 'salute';

export const SOUND_KEY = 'chai-dhaba-2-sound';
export const TUNE_NAMES: readonly { id: Mood; name: string; says: string }[] = [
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

  /** Starts, stops or changes the tune as things now stand. */
  tend(): void {
    const ac = this.ac;
    if (!ac) return;
    const want = this.wishes.tune ?? this.scene, on = this.wishes.music && ac.state === 'running' && !document.hidden;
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

  play(noise: Noise): void {
    if (!this.ac || this.ac.state !== 'running' || !this.wishes.effects || document.hidden) return;
    if (noise === 'tap') this.beep(520, 0.04, 0, 'square', 0.02);
    else if (noise === 'coin') { this.beep(988, 0.05, 0, 'square', 0.014); this.beep(1319, 0.09, 0.05, 'square', 0.014); }
    else if (noise === 'buy') [523, 659, 784].forEach((f, i) => this.beep(f, 0.1, i * 0.07));
    else if (noise === 'open') [392, 523, 659, 784].forEach((f, i) => this.beep(f, 0.12, i * 0.09, 'triangle', 0.08));
    else if (noise === 'close') [784, 659, 523].forEach((f, i) => this.beep(f, 0.16, i * 0.12, 'triangle', 0.08));
    else if (noise === 'win') [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.beep(f, 0.2, i * 0.14));
    else if (noise === 'dhol') [0, 0.3, 0.45, 0.75, 1.2, 1.5, 1.65, 1.95].forEach((t, i) => { this.beep(i % 4 === 0 ? 82 : 128, 0.16, t, 'sine', 0.09); this.beep(i % 4 === 0 ? 300 : 620, 0.03, t, 'triangle', 0.02); });
    else if (noise === 'salute') for (const [f, t, long] of [[392, 0, 0.2], [392, 0.22, 0.1], [523, 0.34, 0.3], [659, 0.66, 0.3], [784, 0.98, 0.7]]) { this.beep(f, long, t, 'triangle', 0.07); this.beep(f * 1.5, long, t, 'sine', 0.025); }
    else this.bleat();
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
