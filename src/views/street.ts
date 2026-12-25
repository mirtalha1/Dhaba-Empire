// The street view. It draws what the rules say is happening and decides nothing about money.
import Phaser from 'phaser';
import { MORNING } from '../content/economy.ts';
import type { Customer, Morning } from '../rules/morning.ts';
import type { Weather } from '../rules/weather.ts';
import { layout, spotFor, type Layout, type Spot } from './layout.ts';
import { sheet } from './paint/draw.ts';
import { SUN, paintLand, paintSky, paintSun } from './paint/ground.ts';
import { KEEPER, SPRITE, lookFor, paintFlask, paintPerson, type Look, type Pose } from './paint/people.ts';
import { paintStall, paintUmbrella } from './paint/stall.ts';
import { paintFineLand, paintFineSky, paintFineSun } from './paint/fine/ground.ts';
import { paintFineFlask, paintFinePerson } from './paint/fine/people.ts';
import { paintFineStall, paintFineUmbrella } from './paint/fine/stall.ts';
import { RIDES, paintRide, type Ride } from './paint/vehicles.ts';

interface Actor {
  sprite: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Ellipse;
  look: Look;
  key: string;
  x: number;
  y: number;
  dir: 1 | -1;
  /** The chai a woman carries away. */
  flask?: Phaser.GameObjects.Image;
}

interface Vehicle { sprite: Phaser.GameObjects.Image; ride: Ride; x: number; dir: 1 | -1 }

const WALK_SPEED = 34;

export class Street extends Phaser.Scene {
  /** Filled in by the page: the morning being played, if one is open. */
  morning: Morning | null = null;
  place: Layout = layout(195, 180);
  private actors = new Map<number, Actor>();
  private keeper!: Actor;
  private vehicles: Vehicle[] = [];
  private fixed: Phaser.GameObjects.GameObject[] = [];
  private steam!: Phaser.GameObjects.Graphics;
  private nextRide = { far: 2, near: 5 };
  private weather: Weather = 'clear';
  private sun: Phaser.GameObjects.Image | null = null;
  private tint!: Phaser.GameObjects.Graphics;
  private closer = false;
  /** The top left of what is on screen, and how many screen pixels one unit of the street takes. */
  private view = { x: 0, y: 0, unit: 1 };
  private screen = { px: 1, dpr: 1 };
  /** How finely things are drawn: pixels of drawing to each unit of the street. 1 is the far-off art. */
  private fine = 1;
  private layers: string[] = [];
  private clock = 0;
  private ready = false;

  constructor() { super('street'); }

  create(): void {
    this.ready = true;
    this.rebuild();
  }

  /** The screen changed size: paint the fixed things again and move everyone to their new places. */
  fit(w: number, h: number, px: number, dpr: number): void {
    const next = layout(w, h), same = next.w === this.place.w && next.h === this.place.h;
    if (same && px === this.screen.px && dpr === this.screen.dpr) { if (this.ready) this.aim(); return; }
    this.place = next;
    this.screen = { px, dpr };
    if (this.ready) this.rebuild();
  }

  setWeather(weather: Weather): void {
    if (weather === this.weather) return;
    this.weather = weather;
    if (this.ready) this.rebuild();
  }

  /** The close view is this same street seen from nearer, so the two can never disagree. Nearer is drawn finer. */
  setCloser(closer: boolean): void {
    this.closer = closer;
    if (!this.ready) return;
    this.aim();
    this.paintScene();
  }

  /** Whether a tap, in screen pixels from the corner of the picture, landed on the stall or on those crowding it. */
  onStall(x: number, y: number): boolean {
    const { stall } = this.place, { view } = this;
    const at = { x: view.x + x / view.unit, y: view.y + y / view.unit };
    return at.x > stall.x - 20 && at.x < stall.x + stall.width + 20 && at.y > stall.base - 46 && at.y < stall.base + 26;
  }

  /** The middle of the table, in screen pixels from the corner of the picture. */
  get stallSpot(): Spot {
    const { stall } = this.place, { view } = this;
    return { x: (stall.x + stall.width / 2 - view.x) * view.unit, y: (stall.base - 10 - view.y) * view.unit };
  }

  /** Screen pixels in each unit of the street, as it is being looked at. */
  get unit(): number { return this.view.unit; }

  private aim(): void {
    const l = this.place, camera = this.cameras.main, { px, dpr } = this.screen, b = l.stall.base;
    const across = l.w * px, down = l.h * px;
    let unit = px;
    this.fine = 1;
    if (this.closer) {
      // at least twice as near, and nearer on a tall screen; always a whole number of screen pixels to each pixel drawn
      const each = dpr >= 3 ? 3 : 2;
      // on a low, wide screen not so near that feet fall off the bottom
      const want = Math.min(down / 70, Math.max(2 * px, Math.min(across / 78, down / 100)));
      this.fine = Math.max(1, Math.min(8, Math.floor(want / each + 0.25)));
      unit = this.fine * each;
    }
    const vw = across / unit, vh = down / unit;
    const within = (v: number, most: number) => Math.round(Math.min(most, Math.max(0, v)));
    // the table a little above the middle, without cutting off the maker's head
    const x = this.closer ? within(l.stall.x + 26 - vw / 2, l.w - vw) : 0;
    const y = this.closer ? within(Math.min(b + 34 - vh, b - 46), l.h - vh) : 0;
    this.view = { x, y, unit };
    // held by its top left corner, so that it lands on whole pixels whatever the size of the screen
    camera.setOrigin(0, 0).setZoom(unit).setScroll(x, y);
  }

  private texture(key: string, paint: () => HTMLCanvasElement): string {
    if (!this.textures.exists(key)) this.textures.addCanvas(key, paint());
    return key;
  }

  /** One fixed picture the size of the whole street, far-off or fine. */
  private layer(name: string, depth: number, paint: (c: CanvasRenderingContext2D) => void): void {
    const { w, h } = this.place, d = this.fine;
    const key = `${name}-${this.weather}-${w}x${h}-${d}`;
    this.texture(key, () => { const c = sheet(w * d, h * d); paint(c.getContext('2d')!); return c; });
    this.layers.push(key);
    this.fixed.push(this.add.image(0, 0, key).setOrigin(0).setScale(1 / d).setDepth(depth));
  }

  /** Everything that does not move. Painted again when the street changes size, weather or how near it is seen. */
  private paintScene(): void {
    const l = this.place, d = this.fine, w = this.weather, fine = d > 1;
    for (const o of this.fixed) o.destroy();
    this.fixed = [];
    const before = this.layers;
    this.layers = [];
    this.layer('sky', 0, (c) => (fine ? paintFineSky(c, l, w, d) : paintSky(c, l, w)));
    this.sun?.destroy();
    this.sun = null;
    if (w === 'clear') {
      const key = this.texture(`sun-${d}`, () => { const c = sheet(SUN * d, SUN * d), x = c.getContext('2d')!; if (fine) paintFineSun(x, SUN, d); else paintSun(x); return c; });
      this.sun = this.add.image(0, 0, key).setScale(1 / d).setDepth(1);
    }
    this.layer('land', 2, (c) => (fine ? paintFineLand(c, l, w, d) : paintLand(c, l, w)));
    // the stall sorts by the line it stands on, so people in front of it are drawn over it
    this.layer('stall', l.stall.base + 2, (c) => (fine ? paintFineStall(c, l, d) : paintStall(c, l)));
    if (w === 'rain') this.layer('umbrella', l.stall.base + 4, (c) => (fine ? paintFineUmbrella(c, l, d) : paintUmbrella(c, l)));
    // whole-street pictures are big, so ones no longer on screen are let go
    for (const key of before) if (!this.layers.includes(key)) this.textures.remove(key);
  }

  private rebuild(): void {
    const l = this.place;
    for (const a of this.actors.values()) this.remove(a);
    this.actors.clear();
    for (const v of this.vehicles) v.sprite.destroy();
    this.vehicles = [];
    this.steam?.destroy();
    this.keeper?.sprite.destroy();
    this.keeper?.shadow.destroy();

    this.aim();
    this.paintScene();
    this.keeper = this.actor('keeper', KEEPER, l.keeper);
    this.keeper.shadow.setVisible(false);
    this.keeper.sprite.setDepth(l.stall.base - 5);
    this.steam = this.add.graphics().setDepth(l.stall.base + 3);
    this.tint?.destroy();
    this.tint = this.add.graphics().setDepth(10000);
  }

  /** Dawn to noon, fog that lifts a little, rain that does not: drawn over everything, so it is the same from near and far. */
  private sky(): void {
    const l = this.place, k = this.morning ? Math.min(1, this.morning.time / MORNING.seconds) : 0;
    const dawn = Math.max(0, 1 - k / 0.35);
    this.sun?.setPosition(Math.round(l.w * 0.14), Math.round(l.horizon * (0.82 - 0.45 * k)));
    const g = this.tint.clear();
    g.fillStyle(0x241a4a, 0.2 * dawn).fillRect(0, 0, l.w, l.h);
    g.fillStyle(0xff8a3a, 0.14 * dawn).fillRect(0, 0, l.w, l.h);
    if (this.weather === 'fog') {
      g.fillStyle(0xf1f0ea, 0.24 - 0.16 * k).fillRect(0, 0, l.w, l.h);
      // thickest far off
      for (let i = 0; i < 5; i++) g.fillStyle(0xf1f0ea, 0.12 * (1 - 0.6 * k)).fillRect(0, l.horizon - 34 + i * 4, l.w, 40 - i * 8);
    }
    if (this.weather === 'rain') {
      g.fillStyle(0x1a2540, 0.2).fillRect(0, 0, l.w, l.h);
      g.fillStyle(0xcfe0f5, 0.55);
      for (let i = 0; i < (l.w * l.h) / 420; i++) g.fillRect((i * 37 + Math.floor(this.clock * 30)) % l.w, (i * 53 + i * i + Math.floor(this.clock * 190)) % l.h, this.closer ? 0.4 : 1, 4);
    }
  }

  private actor(name: string, look: Look, at: Spot): Actor {
    const shadow = this.add.ellipse(at.x, at.y, 11, 3, 0x2a1430, 0.28);
    const sprite = this.add.image(at.x, at.y, this.pose(name, look, 'stand')).setOrigin(SPRITE.footX / SPRITE.w, SPRITE.footY / SPRITE.h);
    return { sprite, shadow, look, key: name, x: at.x, y: at.y, dir: 1 };
  }

  private pose(name: string, look: Look, pose: Pose): string {
    return this.texture(`${name}-${pose}`, () => paintPerson(look, pose));
  }

  private show(a: Actor, pose: Pose): void {
    const d = this.fine;
    a.sprite.setTexture(d > 1 ? this.texture(`${a.key}-${pose}-${d}`, () => paintFinePerson(a.look, pose, d)) : this.pose(a.key, a.look, pose)).setScale(1 / d);
    // the picture faces right, and its feet are not in the middle, so a turned one needs its own anchor
    a.sprite.setFlipX(a.dir < 0);
    a.sprite.setOrigin((a.dir < 0 ? SPRITE.w - SPRITE.footX : SPRITE.footX) / SPRITE.w, SPRITE.footY / SPRITE.h);
    a.sprite.setPosition(this.snap(a.x), this.snap(a.y));
    a.shadow.setPosition(this.snap(a.x), this.snap(a.y));
  }

  /** To the nearest pixel of the drawing. */
  private snap(v: number): number { return Math.round(v * this.fine) / this.fine; }

  /** Walks towards a spot. True once there. */
  private walk(a: Actor, to: Spot, dt: number, speed = WALK_SPEED): boolean {
    const dx = to.x - a.x, dy = to.y - a.y, far = Math.hypot(dx, dy), step = speed * dt;
    if (Math.abs(dx) > 0.5) a.dir = dx < 0 ? -1 : 1;
    if (far <= step) { a.x = to.x; a.y = to.y; return true; }
    a.x += (dx / far) * step;
    a.y += (dy / far) * step;
    return false;
  }

  /** Where someone stops to look at the price before joining a line. */
  private stopFor(c: Customer): Spot {
    const l = this.place;
    return c.woman ? { x: l.apart[0].x + (c.id % 3) * 10, y: l.edge.right.y } : { x: l.counter.x - 20 + (c.id % 4) * 6, y: l.edge.left.y };
  }

  private stepCustomer(c: Customer, a: Actor, dt: number): void {
    const l = this.place;
    const step = `walk${Math.floor(this.clock * 7 + c.id) % 4}` as Pose;
    const edge = c.side < 0 ? l.edge.left : l.edge.right;
    let pose: Pose = 'stand';
    if (c.stage === 'coming') {
      // walks from the edge to the front of the stall in exactly the time the rules allow
      const k = Math.min(1, c.t / MORNING.walkIn), stop = this.stopFor(c);
      a.dir = c.side < 0 ? 1 : -1;
      a.x = edge.x + (stop.x - edge.x) * k;
      a.y = edge.y + (stop.y - edge.y) * k;
      if (k < 1) pose = step;
    } else if (c.stage === 'thinking') {
      a.dir = c.woman ? -1 : 1;
    } else if (c.stage === 'waiting') {
      if (!this.walk(a, spotFor(l, c.place!), dt)) pose = step;
      else a.dir = c.woman ? -1 : 1;
    } else if (c.stage === 'pouring') {
      // a man steps up to the kettle; a woman is handed hers where she stands
      if (!this.walk(a, c.woman ? spotFor(l, c.place!) : l.counter, dt)) pose = step;
      else a.dir = c.woman ? -1 : 1;
    } else if (c.stage === 'drinking') {
      if (!this.walk(a, spotFor(l, c.place!), dt)) pose = step;
      else {
        a.dir = a.x < l.keeper.x ? 1 : -1;
        pose = 'hold';
      }
    } else if (c.stage === 'leaving') {
      // leaves by the side they came from, fast enough to be gone in time
      const need = Math.abs(edge.x - a.x) / Math.max(0.5, MORNING.walkOut - c.t);
      if (!this.walk(a, edge, dt, Math.max(WALK_SPEED, need))) pose = step;
    }
    this.show(a, pose);
    a.sprite.setDepth(Math.round(a.y));
    a.shadow.setDepth(Math.round(a.y) - 0.5);
    if (c.woman && c.served) {
      const d = this.fine, key = d > 1 ? this.texture(`flask-${d}`, () => paintFineFlask(d)) : this.texture('flask', paintFlask);
      a.flask ??= this.add.image(a.x, a.y, key);
      a.flask.setTexture(key).setScale(1 / d).setPosition(this.snap(a.x) + a.dir * 7, this.snap(a.y) - 9).setDepth(Math.round(a.y) + 0.5);
    }
  }

  private remove(a: Actor): void {
    a.sprite.destroy();
    a.shadow.destroy();
    a.flask?.destroy();
  }

  private traffic(dt: number): void {
    const l = this.place;
    for (const lane of ['far', 'near'] as const) {
      if ((this.nextRide[lane] -= dt) > 0 || this.vehicles.some((v) => (v.dir > 0) === (lane === 'far'))) continue;
      // trucks pass now and then, not one after another: they cross in front of the customers
      this.nextRide[lane] = lane === 'far' ? 4 + Math.random() * 9 : 10 + Math.random() * 14;
      // keep left: the lane by the stall runs rightward and takes the small ones, so they do not hide the customers
      const dir = lane === 'far' ? 1 : -1;
      const ride: Ride = lane === 'far' ? (Math.random() < 0.7 ? 'bike' : 'rickshaw') : (`truck${Math.floor(Math.random() * 4)}` as Ride);
      const key = this.texture(ride, () => paintRide(ride));
      const x = dir > 0 ? -RIDES[ride].w : l.w;
      const y = lane === 'far' ? l.farLane : l.nearLane;
      const sprite = this.add.image(x, y, key).setOrigin(0, 1).setFlipX(dir < 0).setDepth(y);
      this.vehicles.push({ sprite, ride, x, dir });
    }
    this.vehicles = this.vehicles.filter((v) => {
      v.x += v.dir * RIDES[v.ride].speed * dt;
      // the road is behind whoever has come this close: what passes on it is not in the picture
      v.sprite.setX(Math.round(v.x)).setVisible(!this.closer);
      const gone = v.dir > 0 ? v.x > l.w + 4 : v.x < -RIDES[v.ride].w - 4;
      if (gone) v.sprite.destroy();
      return !gone;
    });
  }

  override update(_time: number, delta: number): void {
    const dt = Math.min(0.1, delta / 1000);
    this.clock += dt;
    const l = this.place;
    this.traffic(dt);
    this.sky();
    const people = this.morning?.customers ?? [];
    for (const c of people) {
      let a = this.actors.get(c.id);
      if (!a) {
        const at = c.stage === 'coming' || c.stage === 'leaving' ? (c.side < 0 ? l.edge.left : l.edge.right) : c.stage === 'thinking' ? this.stopFor(c) : c.stage === 'pouring' && !c.woman ? l.counter : spotFor(l, c.place!);
        a = this.actor(`c${c.look}${c.woman ? 'w' : 'm'}`, lookFor(c.look, c.woman), at);
        this.actors.set(c.id, a);
      }
      this.stepCustomer(c, a, dt);
    }
    for (const [id, a] of this.actors) {
      if (people.some((c) => c.id === id)) continue;
      this.remove(a);
      this.actors.delete(id);
    }
    const pouring = this.morning?.pouringId != null;
    // seen from near, the pan is held steady; far off it bobs so the work can be seen
    this.show(this.keeper, pouring && (this.closer || Math.sin(this.clock * 9) > 0) ? 'pour' : 'stand');
    // steam off the kettle
    this.steam.clear();
    const near = this.closer;
    const x0 = l.stall.x + (near ? 20 : 11), y0 = l.stall.base - (near ? 22 : 25);
    const puffs = near ? 12 : 4;
    for (let i = 0; i < puffs; i++) {
      const k = (this.clock * 0.45 + i / puffs) % 1, x = x0 + Math.sin(k * 7 + i) * 2, y = y0 - k * 18;
      this.steam.fillStyle(0xffffff, (1 - k) * (near ? 0.4 : 0.6));
      if (near) this.steam.fillCircle(x, y, 0.5 + k * 1.8);
      else this.steam.fillRect(Math.round(x), Math.round(y), 2 + Math.round(k * 2), 2);
    }
  }

  /** Where a customer's head is, for the words above it. */
  headOf(id: number): Spot | null {
    const a = this.actors.get(id);
    if (!a) return null;
    const tall = this.closer ? 31 : 27;
    const x = (a.x - this.view.x) * this.view.unit, y = (a.y - tall - this.view.y) * this.view.unit;
    // nobody out of the picture gets words above them
    return x < 0 || x > this.place.w * this.screen.px ? null : { x, y };
  }
}
