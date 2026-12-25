// The street view. It draws what the rules say is happening and decides nothing about money.
import Phaser from 'phaser';
import { MORNING } from '../content/economy.ts';
import type { Customer, Morning } from '../rules/morning.ts';
import { layout, spotFor, type Layout, type Spot } from './layout.ts';
import { sheet } from './paint/draw.ts';
import { paintGround } from './paint/ground.ts';
import { KEEPER, SPRITE, lookFor, paintFlask, paintPerson, type Look, type Pose } from './paint/people.ts';
import { paintStall } from './paint/stall.ts';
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
  private clock = 0;
  private ready = false;

  constructor() { super('street'); }

  create(): void {
    this.ready = true;
    this.rebuild();
  }

  /** The screen changed size: paint the fixed things again and move everyone to their new places. */
  fit(w: number, h: number): void {
    const next = layout(w, h);
    if (next.w === this.place.w && next.h === this.place.h) return;
    this.place = next;
    if (this.ready) this.rebuild();
  }

  private texture(key: string, paint: () => HTMLCanvasElement): string {
    if (!this.textures.exists(key)) this.textures.addCanvas(key, paint());
    return key;
  }

  private layer(name: string, depth: number, paint: (c: CanvasRenderingContext2D, l: Layout) => void): void {
    const key = `${name}-${this.place.w}x${this.place.h}`;
    this.texture(key, () => { const c = sheet(this.place.w, this.place.h); paint(c.getContext('2d')!, this.place); return c; });
    this.fixed.push(this.add.image(0, 0, key).setOrigin(0).setDepth(depth));
  }

  private rebuild(): void {
    const l = this.place;
    for (const o of this.fixed) o.destroy();
    this.fixed = [];
    for (const a of this.actors.values()) this.remove(a);
    this.actors.clear();
    for (const v of this.vehicles) v.sprite.destroy();
    this.vehicles = [];
    this.steam?.destroy();
    this.keeper?.sprite.destroy();
    this.keeper?.shadow.destroy();

    this.layer('ground', 0, paintGround);
    // the stall sorts by the line it stands on, so people in front of it are drawn over it
    this.layer('stall', l.stall.base + 2, paintStall);
    this.keeper = this.actor('keeper', KEEPER, l.keeper);
    this.keeper.shadow.setVisible(false);
    this.keeper.sprite.setDepth(l.stall.base - 5);
    this.steam = this.add.graphics().setDepth(l.stall.base + 3);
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
    a.sprite.setTexture(this.pose(a.key, a.look, pose));
    // the picture faces right, and its feet are not in the middle, so a turned one needs its own anchor
    a.sprite.setFlipX(a.dir < 0);
    a.sprite.setOrigin((a.dir < 0 ? SPRITE.w - SPRITE.footX : SPRITE.footX) / SPRITE.w, SPRITE.footY / SPRITE.h);
    a.sprite.setPosition(Math.round(a.x), Math.round(a.y));
    a.shadow.setPosition(Math.round(a.x), Math.round(a.y));
  }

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
    return c.woman ? { x: l.apart[0].x + (c.id % 3) * 10, y: l.edge.right.y } : { x: l.counter.x - 8 + (c.id % 5) * 9, y: l.edge.left.y };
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
      a.flask ??= this.add.image(a.x, a.y, this.texture('flask', paintFlask));
      a.flask.setPosition(Math.round(a.x) + a.dir * 7, Math.round(a.y) - 9).setDepth(Math.round(a.y) + 0.5);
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
      v.sprite.setX(Math.round(v.x));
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
    this.show(this.keeper, pouring && Math.sin(this.clock * 9) > 0 ? 'pour' : 'stand');
    // steam off the kettle
    this.steam.clear();
    const x0 = l.stall.x + 11, y0 = l.stall.base - 25;
    for (let i = 0; i < 4; i++) {
      const k = (this.clock * 0.45 + i / 4) % 1;
      this.steam.fillStyle(0xffffff, (1 - k) * 0.6).fillRect(Math.round(x0 + Math.sin(k * 7 + i) * 2), Math.round(y0 - k * 18), 2 + Math.round(k * 2), 2);
    }
  }

  /** Where a customer's head is, for the words above it. */
  headOf(id: number): Spot | null {
    const a = this.actors.get(id);
    return a ? { x: a.x, y: a.y - 27 } : null;
  }
}
