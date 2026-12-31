// The street view. It draws what the rules say is happening and decides nothing about money.
import { thelaAt } from './paint/fine/thela.ts';
import Phaser from 'phaser';
import { MORNING } from '../content/economy.ts';
import { sipsTaken, spotOf, type Customer, type Morning } from '../rules/morning.ts';
import { paintFinePlate } from './paint/fine/plate.ts';
import { BODY, besideSpot, COTS, MEZ, seatsOut, endFor, FRONT, TABLE, wayRound } from '../rules/places.ts';
import type { Weather } from '../rules/weather.ts';
import type { Crop as Field, FestivalId } from '../rules/calendar.ts';
import type { CityId } from '../content/cities.ts';
import type { EventId } from '../rules/events.ts';
import { paintFineHappening, paintFineShamiana, petrolAt } from './paint/fine/happening.ts';
import { fixtures } from './fixtures.ts';
import { BULBS, mandiAt, paintFineBalloons, paintFineBunting, paintFineFlag, paintFineGoat, paintFineMandi, paintFineTable, paintFinePrep } from './paint/fine/festive.ts';
import { atStall, daylight, roadGap, schoolAt, TRAIN, trainAt, trainHead, type Light } from './daylight.ts';
import { LAYER } from './layers.ts';
import { spanOf } from '../rules/day.ts';
import { errandRoute, layout, pixelSize, spotFor, type Layout, type Spot } from './layout.ts';
import { sheet, type Ctx } from './paint/draw.ts';
import { KEEPER, SPRITE, inRain, lookFor, type Look, type Pose } from './paint/people.ts';
import { SUN, paintFineLand, paintFineNear, paintFineSky, paintFineStone, paintFineSun, poleXs } from './paint/fine/ground.ts';
import { BROLLY, CHILD, paintFineBrolly, paintFineChild, paintFineFlask, paintFinePerson, paintFineScholar } from './paint/fine/people.ts';
import { PEOPLE } from '../content/characters.ts';
import { STORIES, type Crew } from '../content/crew.ts';
import { matkaIceAt, matkaTumblerAt, paintFineCup, paintFineIce, paintFineMilkCan, paintFineRoadSlate, paintFineSlate, paintFineTub, paintFineTumbler, ROAD_SLATE, roadSlateAt, roofPosts } from './paint/fine/stall.ts';
import { paintFineRide } from './paint/fine/vehicles.ts';
import { paintFineFamilies } from './paint/fine/grow.ts';
import { paintFineBricks, paintFineWork, townSpot } from './paint/fine/town.ts';
import type { WorkId } from '../content/town.ts';
import { PIECES, type DecorKind } from '../content/decor.ts';
import { Pen } from './paint/fine/pen.ts';
import { RIDES, type Ride } from './paint/vehicles.ts';

/** One colour part of the way to another. */
const blend = (a: number, b: number, t: number): number => {
  const part = (shift: number) => Math.round(((a >> shift) & 255) * (1 - t) + ((b >> shift) & 255) * t) << shift;
  return part(16) | part(8) | part(0);
};

/** The children at their lesson: where each sits from the left edge and the line, their shirt, skin, and whether a girl. */
const CLASS = [[10, 0, '#7fa6c9', '#c98a5b', false], [19, 3, '#d9738d', '#dda873', true], [28, -1, '#e2a23b', '#a96c42', false], [15, 8, '#5d8a62', '#c98a5b', false], [27, 9, '#e9e2cf', '#dda873', true]] as const;

/** Where the street is being looked at from: the road, the stall up close, or the milestone up close. */
export type Focus = 'road' | 'stall' | 'stone';
import type { OnStreet } from '../screens/zoom.ts';
interface Crop { x: number; y: number; w: number; h: number }
interface Piece { key: string; depth: number; x: number; y: number; paint: () => HTMLCanvasElement }

interface Actor {
  sprite: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
  look: Look;
  key: string;
  pose: Pose;
  x: number;
  y: number;
  dir: 1 | -1;
  /** The chai a woman carries away. */
  flask?: Phaser.GameObjects.Image;
  brolly?: Phaser.GameObjects.Image;
  /** What they are eating, and how long they have stood at Baba Karam Din's cart. */
  plate?: Phaser.GameObjects.Image;
  atCart?: number;
  /** The cot whose gate they have come through, while they are on its side of it. */
  cot?: (typeof COTS)[number] | null;
  /** Where they stop to look before joining the line, chosen as they set out so that it does not move under them. */
  stop?: Spot;
  /** What they were doing when last looked at. */
  was?: Customer['stage'];
  /** Someone with a glass in hand that has to come back, and how long they have been putting it down. */
  glass?: boolean;
  /** Which end of the table the empty glass is being taken to, once chosen. */
  returnEnd?: 'left' | 'right';
  putting: number;
  /** How many sips have gone from that glass. */
  sips?: number;
}

interface Vehicle { sprite: Phaser.GameObjects.Image; ride: Ride; x: number; dir: 1 | -1 }

/** How the chai maker's work stands. */
interface Bar {
  morning: Morning | null;
  /** Glasses in the tub waiting to be washed, how long this wash has gone on, and one washed and not yet put back. */
  dirty: number;
  /** Empty ones put down at the right-hand end, those the maker is carrying to the tub, and the clean ones last counted. */
  aside: number;
  carrying: number;
  clean: number;
  washing: number;
  rinsed: boolean;
  held: Phaser.GameObjects.Image | null;
  filling: Phaser.GameObjects.Image | null;
  tub: Phaser.GameObjects.Image | null;
  stack: Phaser.GameObjects.Image[];
  used: Phaser.GameObjects.Image[];
  splash: Phaser.GameObjects.Graphics;
}

/** Seconds somebody stands at Baba Karam Din's cart. */
const CART_STOP = 1.6;
/** Nasreen Apa, once she is frying beside the stall. */
/** New clothes for Eid. */
const EID_TOPS = ['#f4f1e8', '#8fd0c8', '#f2b8c6', '#c9d98a', '#ffd36b', '#b9a8f0'] as const;
export const BASHIR: Look = { skin: '#c98a5b', top: '#e9e2cf', vest: '#5d8a62', hat: 1, grey: true, beard: true };
export const GUDDU: Look = { skin: '#dda873', top: '#e2a23b', hat: 0 };
export const COOK: Look = { skin: '#c98a5b', top: '#b8485a', dup: '#e2a23b', f: true };
export const BABA_LOOK: Look = { skin: '#b57a4e', top: '#e9dcc0', vest: '#7a4a2c', hat: 1, grey: true, beard: true };
const WALK_SPEED = 34;
const KEEPER_SPEED = 62;
/** How many glasses the stall owns, how long a wash takes, and how far into a new cup he may still be washing. */
const GLASSES = 8, WASH = 0.65, WASHED_BY = 0.7;

/** How long the petals fall for when the brick room goes up, and the dust before them. */
const CHEER = { lasts: 6, dust: 1.5 } as const;
/** How many times nearer the stall is when it is looked at closer. */
const NEARER = 2;

export class Street extends Phaser.Scene {
  /** Filled in by the page: the morning being played, if one is open. */
  morning: Morning | null = null;
  place: Layout = layout(195, 180);
  private actors = new Map<number, Actor>();
  private keeper!: Actor;
  private cook: Actor | null = null;
  /** The old ustaad and the boy, once they are hired. */
  private hands: Actor[] = [];
  /** Guddu, or whoever stands in for him, with what he is doing on the street. */
  private guddu: Actor | null = null;
  private waiterTarget: number | null = null;
  private waiterHold = 0;
  private errand: { due: number; phase: 'leave' | 'away' | 'back'; leg?: number } | null = null;
  private errandFetch: Morning['fetch'] | null = null;
  private vehicles: Vehicle[] = [];
  /** Set by the picture check: hold the traffic where it was put, so a staged ride stays in frame. */
  private holdTraffic = false;
  private fixed: Phaser.GameObjects.GameObject[] = [];
  private steam!: Phaser.GameObjects.Graphics;
  /** The dust and the petals when the brick room goes up, and when that began. */
  private petals!: Phaser.GameObjects.Graphics;
  private cheered: number | null = null;
  private bar!: Bar;
  private nextRide = { far: 2, near: 5 };
  private weather: Weather = 'clear';
  private field: Field = 'mustard';
  private festival: FestivalId | null = null;
  /** Whether what the festival sells has been got ready. */
  private prepared = false;
  private kites!: Phaser.GameObjects.Graphics;
  private town: CityId = 'lalamusa';
  private grown = 2;
  private evening = false;
  private event: EventId | null = null;
  /** What the festival's choices have put out: a flag, a goat, a table. */
  private props: readonly string[] = [];
  /** The price chalked on the slate, once there is one. */
  private slate: number | null = null;
  private slateSign: Phaser.GameObjects.Image | null = null;
  /** The block of ice by the matka, while there is any. */
  private ice = false;
  private iceBlock: Phaser.GameObjects.Image | null = null;
  /** The steel tumbler on the matka; hidden while a cold-water drinker has it in hand. */
  private tumbler: Phaser.GameObjects.Image | null = null;
  private upstairs: Phaser.GameObjects.Image | null = null;
  /** The small things that have been bought for the stall. */
  private things: readonly string[] = [];
  /** The pieces chosen for its look. */
  private dress: Partial<Record<DecorKind, string>> = {};
  private sun: Phaser.GameObjects.Image | null = null;
  private tint!: Phaser.GameObjects.Graphics;
  /** The passing of the day: the sky's colour, the shade over everything, lamps, the glare, and what goes by. */
  private wash!: Phaser.GameObjects.Graphics;
  private shade!: Phaser.GameObjects.Graphics;
  private glow!: Phaser.GameObjects.Graphics;
  private airs!: Phaser.GameObjects.Graphics;
  private far!: Phaser.GameObjects.Graphics;
  private hens!: Phaser.GameObjects.Graphics;
  private scholars: Phaser.GameObjects.Image[] = [];
  /** Set while the stall's look is being chosen, so that the colours are seen as they are. */
  plain = false;
  private focus: Focus = 'road';
  /** What is being tried on, which the close view keeps in the picture. */
  private tried: string | null = null;
  private lesson = false;
  private lessonMilk = false;
  private pupils: Phaser.GameObjects.Image[] = [];
  /** The top left of what is on screen, and how many screen pixels one unit of the street takes. */
  private view = { x: 0, y: 0, unit: 1 };
  private screen = { px: 1, dpr: 1, covered: 0 };
  /** How finely things are drawn now: pixels of drawing to each unit of the street. Not always a whole number. */
  private fine = 1;
  /** Whole-street pictures that have been painted and are being kept. */
  private layers = new Set<string>();
  private clock = 0;
  private ready = false;

  constructor() { super('street'); }

  create(): void {
    this.ready = true;
    // the automatic checks reach the picture through this, so they can see where everyone is drawn
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('check')) (window as unknown as { __dhabaStreet: Street }).__dhabaStreet = this;
    this.rebuild();
  }

  /** The screen changed size: paint the fixed things again and move everyone to their new places. */
  fit(w: number, h: number, px: number, dpr: number, covered = 0, cart = false): void {
    const next = layout(w, h, covered, cart), same = next.w === this.place.w && next.h === this.place.h && next.stall.x === this.place.stall.x && covered === this.screen.covered;
    if (same && px === this.screen.px && dpr === this.screen.dpr) { if (this.ready) this.aim(); return; }
    this.place = next;
    this.screen = { px, dpr, covered };
    if (this.ready) this.rebuild();
  }

  /** The kind of morning it is: its weather, what stands in the fields and which festival is on. */
  setDay(weather: Weather, field: Field, festival: FestivalId | null, prepared: boolean, town: CityId = 'lalamusa', evening = false, event: EventId | null = null, props: readonly string[] = [], grown = 2): void {
    const same = weather === this.weather && field === this.field && festival === this.festival && town === this.town && evening === this.evening && event === this.event && props.join() === this.props.join() && grown === this.grown;
    if (same && prepared === this.prepared) return;
    this.weather = weather;
    this.field = field;
    this.festival = festival;
    this.prepared = prepared;
    this.town = town;
    this.evening = evening;
    this.event = event;
    this.props = props;
    this.grown = grown;
    if (!this.ready) return;
    if (same) this.paintScene(); else this.rebuild();
  }

  /** In Ramzan the stall opens at sunset, and among the cinemas it always does. */
  private get night(): boolean { return this.evening; }

  /** Whether Master Akram's children are at their letters under the left-hand tree, with Amma Sakina's milk beside them. */
  setLesson(on: boolean, milk: boolean): void {
    if (on === this.lesson && milk === this.lessonMilk) return;
    this.lesson = on;
    this.lessonMilk = milk;
    if (this.ready) this.seatClass();
  }

  private seatClass(): void {
    for (const o of this.pupils) o.destroy();
    this.pupils = [];
    if (!this.lesson) return;
    const d = this.fine, y = this.place.yard + 2;
    CLASS.forEach(([x, dy, top, skin, girl], i) => {
      const key = this.texture(`child-${i}-${d}`, () => paintFineChild(top, skin, girl, i === 1, d));
      this.pupils.push(this.add.image(x, y + dy, key).setOrigin(CHILD.footX / CHILD.w, CHILD.footY / CHILD.h).setScale(1 / d).setDepth(y + dy));
    });
    if (this.lessonMilk) {
      const key = this.texture(`lessoncan-${d}`, () => paintFineMilkCan(d));
      this.pupils.push(this.add.image(4, y + 3, key).setOrigin(0.5, 1).setScale(1 / d).setDepth(y + 3));
    }
  }

  setThings(things: readonly string[], look: Partial<Record<DecorKind, string>> = {}): void {
    if (things.join() === this.things.join() && JSON.stringify(look) === JSON.stringify(this.dress)) return;
    this.things = [...things];
    this.dress = { ...look };
    if (this.ready) { this.aim(); this.paintScene(); this.hireCook(); this.hireHands(); }
  }

  /** The one at work today, under a name of its own where a relative stands in, so their pictures are kept apart. */
  private hand(id: Crew, key: string, own: Look, at: Spot): Actor {
    return this.away.includes(id) ? this.actor(`${key}-in`, STORIES[id].by.look, at) : this.actor(key, own, at);
  }

  private hireCook(): void {
    this.cook?.sprite.destroy();
    this.cook?.shadow.destroy();
    this.cook = null;
    if (!this.things.includes('nasreen')) return;
    const { stall } = this.place;
    this.cook = this.hand('nasreen', 'cook', COOK, { x: stall.x - 36, y: stall.base - 3 });
    this.show(this.cook, 'stand');
    this.cook.sprite.setDepth(stall.base - 3);
    this.cook.shadow.setDepth(stall.base - 3.5);
  }
  private hireHands(): void {
    for (const a of this.hands) { a.sprite.destroy(); a.shadow.destroy(); }
    this.hands = [];
    this.guddu = null;
    this.waiterTarget = null;
    this.waiterHold = 0;
    this.errand = null;
    this.errandFetch = null;
    const { stall } = this.place;
    // Baba Karam Din stands behind his cart, once it is uncovered
    if (this.things.some((t) => t.startsWith('thela:') && t !== 'thela:cover')) {
      const at = thelaAt(this.place), a = this.actor('baba', BABA_LOOK, { x: at.x + at.w / 2 + 1, y: stall.base - 4 });
      a.dir = -1;
      this.show(a, 'stand');
      a.sprite.setDepth(stall.base - 4);
      a.shadow.setVisible(false);
      this.hands.push(a);
    }
    for (const [id, look, dx] of [['bashir', BASHIR, 17], ['guddu', GUDDU, 56]] as const) {
      if (!this.things.includes(id)) continue;
      const a = this.hand(id, id, look, { x: stall.x + dx, y: stall.base - 5 });
      if (id === 'guddu') { a.dir = -1; this.guddu = a; }
      this.show(a, 'stand');
      a.sprite.setDepth(stall.base - 5);
      a.shadow.setVisible(false);
      this.hands.push(a);
    }
  }


  /** The other dishes on the big slate by the road, or nothing while there is only the small one on the table. */
  private board: readonly string[] | null = null;
  setSlate(price: number | null, board: readonly string[] | null = null): void {
    if (price === this.slate && String(board) === String(this.board)) return;
    this.slate = price;
    this.board = board;
    if (this.ready) this.hangSlate();
  }

  /** Who is away today, with a relative standing in their place. */
  private away: readonly string[] = [];
  setAway(away: readonly string[]): void {
    if (away.join() === this.away.join()) return;
    this.away = away;
    if (this.ready) { this.hireCook(); this.hireHands(); }
  }

  /** The coloured bulbs are unlit, the neighbour's wire being busy with the TV. */
  dark = false;

  /** What is left in the rusk jar and on the snack strips, as they are to be drawn. */
  private jars: readonly string[] = [];
  setJars(jars: readonly string[]): void {
    if (jars.join() === this.jars.join()) return;
    this.jars = jars;
    if (this.ready) this.paintScene();
  }

  setIce(ice: boolean): void {
    if (ice === this.ice) return;
    this.ice = ice;
    if (this.ready) this.layIce();
  }

  private layIce(): void {
    const { stall } = this.place, d = this.fine;
    if (!this.ice) { this.iceBlock?.setVisible(false); return; }
    const at = matkaIceAt(stall);
    this.iceBlock = this.put(this.iceBlock, this.texture(`ice-${d}`, () => paintFineIce(d)), at.x, at.y, stall.base + 2.5);
  }

  private layTumbler(): void {
    if (!this.things.includes('matka')) { this.tumbler?.destroy(); this.tumbler = null; return; }
    const { stall } = this.place, d = this.fine, at = matkaTumblerAt(stall);
    this.tumbler = this.put(this.tumbler, this.texture(`tumbler-${d}`, () => paintFineTumbler(d)), at.x, at.y, stall.base + 2.55);
  }

  private hangSlate(): void {
    const { stall } = this.place, d = this.fine;
    if (this.slate === null) { this.slateSign?.setVisible(false); return; }
    const price = this.slate, { board } = this;
    if (board) {
      const at = roadSlateAt(this.place);
      this.slateSign = this.put(this.slateSign, this.texture(`slate-${price}-${board.length}-${d}`, () => paintFineRoadSlate(d, price, board.length)), at.x, at.y, at.y + ROAD_SLATE.h / 2);
      return;
    }
    this.slateSign = this.put(this.slateSign, this.texture(`slate-${price}-${d}`, () => paintFineSlate(d, price)), stall.x + 24, stall.base - 7, stall.base + 3.3);
  }

  /** The close view is this same street seen from nearer, so the two can never disagree. Nearer is drawn finer. */
  look(focus: Focus, tried: string | null = null): void {
    this.focus = focus;
    this.tried = tried;
    if (!this.ready) return;
    this.aim();
    this.paintScene();
    this.hangSlate();
    this.layIce();
    this.seatClass();
  }

  /** Whether a tap, in screen pixels from the corner of the picture, landed on the stall or on those crowding it. */
  onStall(x: number, y: number): boolean {
    const { stall } = this.place, { view } = this;
    const at = { x: view.x + x / view.unit, y: view.y + y / view.unit };
    return at.x > stall.x - 20 && at.x < stall.x + stall.width + 20 && at.y > stall.base - 46 && at.y < stall.base + 26;
  }

  /** Whether a tap landed on the milestone, or near enough for a finger. */
  /** Close up, which of the people behind the stall is under this spot: you, or whoever you have hired. */
  crewAt(x: number, y: number): string | null {
    if (this.focus !== 'stall') return null;
    const { view } = this, at = { x: view.x + x / view.unit, y: view.y + y / view.unit };
    // head and shoulders only: the table stands in front of the rest of them
    return [this.keeper, this.cook, ...this.hands].find((a) => {
      if (!a?.sprite.visible) return false;
      const box = a.sprite.getBounds();
      return Math.abs(at.x - box.centerX) < box.width * 0.28 && at.y > box.y + box.height * 0.15 && at.y < box.y + box.height * 0.6;
    })?.key ?? null;
  }
  /** Where on the screen you stand, for the checks. */
  keeperSpot(): { x: number; y: number } {
    const box = this.keeper.sprite.getBounds(), { view } = this;
    return { x: (box.centerX - view.x) * view.unit, y: (box.y + box.height * 0.35 - view.y) * view.unit };
  }
  /** How many are sitting down, for the check that nobody sits out in the rain. */
  sitting(): number { return [...this.actors.values()].filter((a) => a.pose.startsWith('sit')).length; }
  /** The painted part of a canvas texture, in its own pixels (no transparent air round the drawing). */
  private painted(t: Phaser.Textures.Texture): { x: number; y: number; w: number; h: number } | null {
    const src = t.getSourceImage();
    if (!(src instanceof HTMLCanvasElement)) return null;
    const { width, height } = src, ctx = src.getContext('2d');
    if (!ctx || !width || !height) return null;
    const d = ctx.getImageData(0, 0, width, height).data;
    let x0 = width, y0 = height, x1 = 0, y1 = 0;
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (d[(y * width + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x + 1 > x1) x1 = x + 1; if (y + 1 > y1) y1 = y + 1; }
    return x1 > x0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
  }
  /** For the picture check: how big a person is drawn here, in street units. */
  personSize(): { w: number; h: number } | null {
    const people: Actor[] = [];
    for (const c of this.morning?.customers ?? []) {
      const a = this.actors.get(c.id);
      if (a?.sprite.visible && (c.stage === 'waiting' || c.stage === 'drinking' || c.stage === 'pouring' || c.stage === 'water')) people.push(a);
    }
    people.push(this.keeper);
    for (const a of people) {
      const b = this.painted(a.sprite.texture);
      if (!b || !a.sprite.scaleX) continue;
      return { w: b.w * a.sprite.scaleX, h: b.h * a.sprite.scaleX };
    }
    return null;
  }
  /** For the picture check: the rides on the road, with the painted size of each and where it is drawn (street units). */
  ridesInfo(): { ride: Ride; lane: 'far' | 'near'; x: number; y: number; drawn: { x: number; y: number; w: number; h: number } }[] {
    const out: { ride: Ride; lane: 'far' | 'near'; x: number; y: number; drawn: { x: number; y: number; w: number; h: number } }[] = [];
    for (const v of this.vehicles) {
      const b = this.painted(v.sprite.texture), size = RIDES[v.ride], scale = v.sprite.scaleX;
      if (!b || !scale || !v.sprite.visible) continue;
      const x = v.dir < 0 ? size.w - (b.x + b.w) * scale : b.x * scale;
      out.push({ ride: v.ride, lane: v.dir > 0 ? 'far' : 'near', x: v.x, y: v.sprite.y, drawn: { x: v.x + x, y: v.sprite.y - size.h + b.y * scale, w: b.w * scale, h: b.h * scale } });
    }
    return out;
  }
  /** For the picture check: stop the traffic and put these rides on the road where they can be measured and seen. */
  stageRides(rides: readonly { ride: Ride; x: number }[]): void {
    this.holdTraffic = true;
    for (const v of this.vehicles) v.sprite.destroy();
    this.vehicles = [];
    const l = this.place, d = this.scaleFor('road').fine;
    for (const { ride, x } of rides) {
      const key = this.texture(`${ride}-${d}`, () => paintFineRide(ride, d));
      const dir: 1 | -1 = ride === 'gaari' ? -1 : 1, y = dir > 0 ? l.farLane : l.nearLane;
      const sprite = this.add.image(x, y, key).setScale(1 / d).setOrigin(0, 1).setDepth(y).setFlipX(dir < 0);
      this.vehicles.push({ sprite, ride, x, dir });
    }
  }
  /** Where Guddu is, for the checks that he serves and runs errands. */
  gudduInfo(): { x: number; y: number; visible: boolean; serving: boolean; errand: string | null } | null {
    const a = this.guddu;
    return a ? { x: a.x, y: a.y, visible: a.sprite.visible, serving: this.waiterTarget !== null, errand: this.errand?.phase ?? null } : null;
  }
  /** Where on the screen one of these customers can be tapped, for the checks. */
  someone(ids: readonly number[]): { x: number; y: number } | null {
    const { view } = this;
    for (const id of ids) {
      const a = this.actors.get(id);
      if (!a?.sprite.visible) continue;
      const box = a.sprite.getBounds(), x = (box.centerX - view.x) * view.unit, y = (box.y + box.height * 0.6 - view.y) * view.unit;
      if (this.personAt(x, y) === id && !this.thingAt(x, y)) return { x, y };
    }
    return null;
  }
  /** The customer under this spot on the screen, the nearest first. */
  personAt(x: number, y: number): number | null {
    const { view } = this, at = { x: view.x + x / view.unit, y: view.y + y / view.unit };
    let found: number | null = null, depth = -Infinity;
    for (const [id, a] of this.actors) {
      const box = a.sprite.getBounds();
      // the picture of a person has air round it: the middle of it is them
      if (a.sprite.visible && Math.abs(at.x - box.centerX) < box.width * 0.3 && at.y > box.y + box.height * 0.1 && at.y < box.bottom && a.sprite.depth > depth) { found = id; depth = a.sprite.depth; }
    }
    return found;
  }
  /** Where a small thing stands: left, top, width and height on the street. */
  private boxOf(what: OnStreet): readonly [number, number, number, number] {
    const { x, width, base } = this.place.stall;
    const at: Record<OnStreet, readonly [number, number, number, number]> = {
      slate: [x + 19, base - 11, 10, 8], matka: [x - 12, base - 19, 9, 20], rusks: [x + width + 1, base - 16, 9, 16], packets: [x - 12, base - 38, 12, 17], radio: [x + width + 10, base - 17, 10, 17],
      thela: [x + width + 56, base - 30, 30, 30],
      mitthu: [x + width + 5, base - 38, 10, 10], tv: [x + 21, base - 38, 14, 10], fridge: [x - 2, base - 21, 9, 20], store: [x - 12, base - 30, 9, 29],
    };
    if (what === 'slate' && this.board) { const { x: mid, y: up } = roadSlateAt(this.place); return [mid - ROAD_SLATE.w / 2, up - ROAD_SLATE.h / 2, ROAD_SLATE.w, ROAD_SLATE.h]; }
    return at[what];
  }
  /** The small thing under this spot on the screen, if there is one that can be looked at closer. */
  thingAt(x: number, y: number): OnStreet | null {
    const { view } = this, at = { x: view.x + x / view.unit, y: view.y + y / view.unit };
    // a finger is wider than these look from the road
    const room = this.focus === 'road' ? 2 : 1;
    if (this.focus === 'stone') return null;
    return (['slate', 'matka', 'radio', 'rusks', 'packets', 'mitthu', 'tv', 'fridge', 'store', 'thela'] as const).find((what) => {
      if (what === 'thela' ? !this.things.some((t) => t.startsWith('thela:')) : !this.things.includes(what)) return false;
      const [left, top, w, h] = this.boxOf(what);
      return at.x > left - room && at.x < left + w + room && at.y > top - room && at.y < top + h + room;
    }) ?? null;
  }
  /** The same box in screen pixels. */
  thingBox(what: OnStreet): { x: number; y: number; w: number; h: number } {
    const [left, top, w, h] = this.boxOf(what), { view } = this;
    return { x: (left - view.x) * view.unit, y: (top - view.y) * view.unit, w: w * view.unit, h: h * view.unit };
  }
  /** Where a thing being tried on is drawn, in screen pixels from the corner of the picture, for the shop checks. */
  tryBox(id: string): { x: number; y: number; w: number; h: number } { return this.onScreen(...this.tryPlace(id)); }
  /** The same box in units of the street: left, top, width and height. */
  private tryPlace(id: string): [number, number, number, number] {
    const l = this.place, { x, width, base } = l.stall;
    if (id === 'parking') return [3, l.road - 27, 10, 26];
    if (id === 'billboard') {
      const bx = Math.round(l.w * 0.07), by = l.horizon + 8;
      return [bx, by - 24, 24, 25];
    }
    // a picture on two legs stands just past the signboard, to the right of the stall
    if (PIECES.find((p) => p.id === id)?.kind === 'pic') return [x + width + 38, base - 31, 16, 25];
    const small = ['slate', 'matka', 'rusks', 'packets', 'radio', 'thela', 'mitthu', 'tv', 'fridge', 'store'];
    if (small.includes(id)) { const [left, top, w, h] = this.boxOf(id as OnStreet); return [left, top, w, h]; }
    // anything else is part of the stall itself; it is seen when the stall is in the picture
    const tall = this.things.includes('hall') ? 56 : 38;
    return [x + 4, base - tall, width - 8, tall];
  }
  /** A box on the street, in screen pixels from the corner of the picture. */
  private onScreen(left: number, top: number, w: number, h: number): { x: number; y: number; w: number; h: number } {
    const { view } = this;
    return { x: (left - view.x) * view.unit, y: (top - view.y) * view.unit, w: w * view.unit, h: h * view.unit };
  }
  onStone(x: number, y: number): boolean {
    const { stone } = this.place, { view } = this;
    const at = { x: view.x + x / view.unit, y: view.y + y / view.unit };
    return at.x > stone.x - 9 && at.x < stone.x + 18 && at.y > stone.y - 22 && at.y < stone.y + 7;
  }

  get stoneSpot(): Spot {
    const { stone } = this.place, { view } = this;
    return { x: (stone.x + 4.5 - view.x) * view.unit, y: (stone.y - 6 - view.y) * view.unit };
  }

  /** The middle of the table, in screen pixels from the corner of the picture. */
  get stallSpot(): Spot {
    const { stall } = this.place, { view } = this;
    return { x: (stall.x + stall.width / 2 - view.x) * view.unit, y: (stall.base - 10 - view.y) * view.unit };
  }

  /** Screen pixels in each unit of the street, as it is being looked at. */
  get unit(): number { return this.view.unit; }

  /** The stall, its places, the milestone and what stands beside it, in street units. */
  private stage(): { left: number; right: number } {
    const l = this.place, xs = [...l.waiting, ...l.standing].flatMap((s) => [s.x - 8, s.x + 8]);
    let left = Math.min(...xs, l.stall.x - 20, l.stone.x);
    let right = Math.max(...xs, l.stall.x + l.stall.width + 54, l.stone.x + 16);
    const cart = this.things.find((t) => t.startsWith('thela:') && t !== 'thela:cover');
    if (cart) { const at = thelaAt(l); right = Math.max(right, at.x + at.w + 2); }
    if (this.board) { const at = roadSlateAt(l); left = Math.min(left, at.x - ROAD_SLATE.w / 2 - 2); }
    return { left, right };
  }

  /** How big a unit of the street is on screen from each place it is looked at, and how finely it is drawn there. */
  private scaleFor(focus: Focus): { unit: number; fine: number } {
    const { px, dpr } = this.screen;
    const size = pixelSize(dpr, px, focus !== 'road');
    let unit = px;
    const across = this.across, down = this.place.h * px;
    if (focus === 'stall') {
      // always clearly nearer, and more so where the whole line still fits. On a phone the ends of a long line are let go:
      // keeping everybody in the picture would mean not coming closer at all
      const each = dpr >= 3 ? 3 : 2, span = this.stage(), fit = across / Math.max(1, span.right - span.left + 4);
      const want = Math.min(down / 70, Math.max(2 * px, Math.min(across / 78, down / 100)));
      const cap = Math.max(NEARER * px, fit);
      unit = Math.max(Math.ceil((1.4 * px) / each) * each, Math.floor(Math.min(want, cap) / each + 0.25) * each);
    } else if (focus === 'stone') {
      // near enough to read, in whole drawn pixels so the letters come out even
      unit = Math.max(4, Math.floor(Math.min(across / 40, down / 34) / size)) * size;
    }
    return { unit, fine: unit / size };
  }

  /** The width of the picture in screen pixels. */
  private get across(): number { return (this.place.w - this.screen.covered) * this.screen.px; }

  private viewOf(focus: Focus): { x: number; y: number; unit: number } {
    const l = this.place, b = l.stall.base, { px } = this.screen;
    const { unit } = this.scaleFor(focus);
    if (focus === 'road') return { x: 0, y: 0, unit };
    const vw = (l.w * px) / unit, vh = (l.h * px) / unit;
    // what is looked at goes in the middle of what can be seen, clear of anything lying over the right-hand side
    const half = ((l.w - this.screen.covered) * px) / unit / 2;
    const within = (v: number, most: number) => Math.round(Math.min(most, Math.max(0, v)));
    if (focus === 'stone') return { x: within(l.stone.x + 4.5 - half, l.w - vw), y: within(l.stone.y - 8 - vh / 2, l.h - vh), unit };
    // the table a little above the middle, without cutting off the maker's head. With a hall upstairs as much of it
    // is taken in as leaves the drinkers their feet
    const usual = Math.min(b + 34 - vh, b - 46), hall = this.things.includes('hall');
    // whatever stands on the roof, or on the hall over it
    const high = this.dress.roof ? (hall ? 90 : 64) : hall ? 80 : 0, top = high ? Math.min(usual, Math.max(b - high, b + 28 - vh)) : usual;
    const span = this.stage(), whole = span.right - span.left <= half * 2;
    // where the line does not fit, the table and whoever is being served are what is come to see
    let middle = whole ? (span.left + span.right) / 2 : l.stall.x + l.stall.width / 2;
    if (this.tried) {
      // moved over only as far as it takes to have the thing itself in the picture
      const [left, , w] = this.tryPlace(this.tried);
      middle = Math.max(left + w + 6 - half, Math.min(left - 6 + half, middle));
    }
    return { x: within(middle - half, l.w - vw), y: within(top, l.h - vh), unit };
  }

  private aim(): void {
    this.fine = this.scaleFor(this.focus).fine;
    this.view = this.viewOf(this.focus);
    const { x, y, unit } = this.view;
    // held by its top left corner, so that it lands on whole pixels whatever the size of the screen
    this.cameras.main.setOrigin(0, 0).setZoom(unit).setScroll(x, y);
  }

  /** The part of the street that is painted: all of it, except right up at the milestone, where only what shows is. */
  private cropFor(focus: Focus): Crop {
    const l = this.place;
    if (focus !== 'stone') return { x: 0, y: 0, w: l.w, h: l.h };
    const v = this.viewOf(focus), { px } = this.screen;
    return { x: v.x, y: v.y, w: Math.min(l.w - v.x, Math.ceil((l.w * px) / v.unit) + 1), h: Math.min(l.h - v.y, Math.ceil((l.h * px) / v.unit) + 1) };
  }

  private texture(key: string, paint: () => HTMLCanvasElement): string {
    if (!this.textures.exists(key)) this.textures.addCanvas(key, paint());
    return key;
  }

  /** Everything that does not move, as it is in this weather, with how far forward each stands. */
  private scenery(focus: Focus): Piece[] {
    const l = this.place, w = this.weather, d = this.scaleFor(focus).fine, crop = this.cropFor(focus);
    const piece = (name: string, depth: number, paint: (c: Ctx, d: number) => void): Piece => ({
      key: `${name}-${Object.values(this.dress).join('.')}-${w}-${this.field}-${this.festival}-${this.event}-${this.props.join('+')}-${this.town}-${this.grown}-${this.night}-${l.w}x${l.h}-${l.stall.x}-${crop.x},${crop.y},${crop.w}x${crop.h}-${d}`,
      depth,
      x: crop.x,
      y: crop.y,
      paint: () => { const c = sheet(crop.w * d, crop.h * d), ctx = c.getContext('2d')!; ctx.translate(-Math.round(crop.x * d), -Math.round(crop.y * d)); paint(ctx, d); return c; },
    });
    const list = [
      piece('sky', LAYER.sky, (c) => paintFineSky(c, l, w, d, this.night)),
      piece('land', LAYER.land, (c) => paintFineLand(c, l, w, d, this.field, this.town, this.grown)),
      piece('near', LAYER.near, (c) => paintFineNear(c, l, w, d, this.town)),
      piece('stone', l.stone.y, (c) => paintFineStone(c, l, d)),
      ...fixtures(l, [...atStall(this.things, this.night), ...this.jars], this.dress, w === 'rain').map((f) => piece(f.name, f.depth, (c) => f.paint(c, d))),
    ];
    const fest = this.festival;
    if (fest) list.push(piece('bunting', l.stall.base + 6, (c) => paintFineBunting(c, l, d, fest)));
    if (fest && this.prepared) list.push(piece('prep', l.stall.base + 3, (c) => paintFinePrep(c, l, d, fest)));
    const event = this.event;
    if (event === 'shaadi') list.push(piece('shamiana', l.stall.base - 14, (c) => paintFineShamiana(c, l, d)));
    // the match day's flags hang from the town's poles, far behind the stall; the petrol board stands off to the left
    else if (event === 'cricket' || event === 'petrol') list.push(piece('happening', event === 'petrol' ? petrolAt(l).y : LAYER.near + 0.1, (c) => paintFineHappening(c, l, d, event)));
    // what the town has built, and the bricks for what it is building: "work:nal", "work:shajar:5", "bricks:van"
    for (const prop of this.props) {
      const [kind, id, stage] = prop.split(':') as [string, WorkId, string | undefined];
      // the school van and the ambulance are moving rides on the road (traffic), not fixed pieces
      if (kind === 'work' && id !== 'van' && id !== 'gaari') list.push(piece(`work-${id}-${stage ?? ''}`, townSpot(l, id).depth, (c) => paintFineWork(c, l, d, id, Number(stage ?? 10) / 10, this.night)));
      else if (kind === 'bricks') list.push(piece(`bricks-${id}`, id === 'pul' ? l.yard + 6 : townSpot(l, id).depth, (c) => paintFineBricks(c, l, d, id)));
    }
    const out = (id: string) => this.props.includes(id);
    if (out('goat')) list.push(piece('goat', l.stall.base + 4, (c) => paintFineGoat(c, l, d)));
    if (out('mandi')) for (const i of [0, 1, 2] as const) list.push(piece(`mandi-${i + 1}`, mandiAt(l, i).y, (c) => paintFineMandi(c, l, d, i)));
    if (out('table')) list.push(piece('table', l.stall.base + 16, (c) => paintFineTable(c, l, d)));
    if (out('balloons')) list.push(piece('balloons', l.stall.base + 8, (c) => paintFineBalloons(c, l, d)));
    if (out('flag-small') || out('flag-big')) list.push(piece('flag', l.stall.base + 3, (c) => paintFineFlag(c, l, d, out('flag-big'))));
    return list;
  }

  private get sunny(): boolean { return !this.night && (this.weather === 'clear' || this.weather === 'heat'); }

  private sunTexture(d: number): string {
    return this.texture(`sun-${d}`, () => { const c = sheet(SUN * d, SUN * d); paintFineSun(c.getContext('2d')!, SUN, d); return c; });
  }

  /** Puts the fixed things up. Done again when the street changes size, weather or how near it is seen. */
  private paintScene(): void {
    const d = this.fine;
    for (const o of this.fixed) o.destroy();
    this.fixed = [];
    for (const { key, depth, paint, x, y } of this.scenery(this.focus)) {
      this.layers.add(this.texture(key, paint));
      this.fixed.push(this.add.image(x, y, key).setOrigin(0).setScale(1 / d).setDepth(depth));
    }
    this.sun?.destroy();
    this.sun = this.sunny ? this.add.image(0, 0, this.sunTexture(d)).setScale(1 / d).setDepth(LAYER.sun) : null;
    this.layTumbler();
    // whole-street pictures are big: only the far and near ones for this weather and size are kept
    const wanted = new Set((['road', 'stall', 'stone'] as const).flatMap((focus) => this.scenery(focus).map((s) => s.key)));
    for (const key of this.layers) if (!wanted.has(key)) { this.textures.remove(key); this.layers.delete(key); }
  }

  /** Paints ahead what a tap would need, one piece in each frame, so that coming closer and stepping back are at once. */
  private paintAhead(): void {
    const next: Focus = this.focus === 'road' ? 'stall' : 'road', d = this.scaleFor(next).fine;
    const layer = this.scenery(next).find((s) => !this.textures.exists(s.key));
    if (layer) { this.layers.add(this.texture(layer.key, layer.paint)); return; }
    if (this.sunny && !this.textures.exists(`sun-${d}`)) { this.sunTexture(d); return; }
    for (const a of [this.keeper, ...this.actors.values()]) {
      if (this.textures.exists(this.poseKey(a.key, a.pose, d, a.sips))) continue;
      this.pose(a.key, a.look, a.pose, d, a.sips);
      return;
    }
    // and last the milestone, which is small but would otherwise be painted on the tap
    const stone = this.focus === 'road' ? this.scenery('stone').find((s) => !this.textures.exists(s.key)) : undefined;
    if (stone) { this.layers.add(this.texture(stone.key, stone.paint)); }
  }

  private rebuild(): void {
    const l = this.place;
    for (const a of this.actors.values()) this.remove(a);
    this.actors.clear();
    for (const v of this.vehicles) v.sprite.destroy();
    this.vehicles = [];
    this.steam?.destroy();
    this.clearBar();
    this.keeper?.sprite.destroy();
    this.keeper?.shadow.destroy();

    this.aim();
    this.paintScene();
    this.keeper = this.actor('keeper', KEEPER, l.keeper);
    this.keeper.shadow.setVisible(false);
    this.keeper.sprite.setDepth(l.stall.base - 5);
    this.bar = { morning: this.morning, dirty: 0, aside: 0, carrying: 0, clean: GLASSES, rinsed: false, washing: 0, held: null, filling: null, tub: null, stack: [], used: [], splash: this.add.graphics().setDepth(l.stall.base + 3.4) };
    this.slateSign?.destroy();
    this.slateSign = null;
    this.hangSlate();
    this.iceBlock?.destroy();
    this.iceBlock = null;
    this.layIce();
    this.upstairs?.destroy();
    this.upstairs = null;
    this.seatClass();
    this.hireCook();
    this.hireHands();
    this.steam = this.add.graphics().setDepth(l.stall.base + 3);
    this.petals = this.add.graphics().setDepth(l.road + 40);
    this.kites?.destroy();
    this.kites = this.add.graphics().setDepth(LAYER.sun + 0.5);
    this.tint?.destroy();
    this.tint = this.add.graphics().setDepth(10000);
    for (const o of [this.wash, this.shade, this.glow, this.airs, this.far, this.hens, ...this.scholars]) o?.destroy();
    this.scholars = [];
    // over the painted sky and under the sun; then the shade over the street, with the lamps shining through it
    this.wash = this.add.graphics().setDepth(LAYER.sky + 0.5);
    // the train runs over the land and under the poles and trees; the hens scratch in the yard, in front of both
    this.far = this.add.graphics().setDepth(LAYER.train);
    this.hens = this.add.graphics().setDepth(l.yard + 9);
    this.shade = this.add.graphics().setDepth(9990).setBlendMode(Phaser.BlendModes.MULTIPLY);
    this.glow = this.add.graphics().setDepth(9995).setBlendMode(Phaser.BlendModes.ADD);
    this.airs = this.add.graphics().setDepth(10001);
  }

  /** How far through the day it is: 0 while setting up, 1 once the last cup has gone. */
  /** How fast the day is being run: everyone walks as fast as the clock does. */
  pace = 1;
  private get passed(): number { return this.plain ? 0.46 : this.morning ? Math.min(1, this.morning.time / spanOf(this.morning)) : 0; }
  /** The hour this day shuts; a picture that is not a day's trading stands in a morning. */
  private get until(): number { return this.plain ? 12 : this.morning?.until ?? (this.morning ? 12 : 19); }

  /** The day going by, drawn over everything, so that it is the same from near and far. */
  private sky(): void {
    const l = this.place, k = this.passed, light = daylight(k, this.weather, this.night, this.until);
    if (this.sun) {
      const visible = ((l.w - this.screen.covered) * this.screen.px) / this.view.unit, skyH = Math.max(1, l.horizon - this.view.y);
      this.sun.setPosition(this.snap(this.view.x + visible * light.sun.x), this.snap(this.view.y + skyH * (0.12 + 0.86 * light.sun.y))).setTint(light.sun.colour);
    }
    const wash = this.wash.clear(), bands = 18, bh = l.horizon / bands;
    for (let i = 0; i < bands && light.wash > 0.01; i++) wash.fillStyle(blend(light.top, light.low, (i / (bands - 1)) ** 1.15), light.wash).fillRect(0, i * bh, l.w, bh + 0.5);
    const shade = this.shade.clear();
    if (light.tint !== 0xffffff) shade.fillStyle(light.tint, 1).fillRect(0, 0, l.w, l.h);
    this.lamps(light);
    this.distance(k, light);
    this.poultry();
    this.overhead(k);
    this.walkToSchool(k);
    const g = this.tint.clear();
    if (light.glare > 0) g.fillStyle(0xfff8dc, light.glare).fillRect(0, 0, l.w, l.h);
    if (light.mist > 0.01) for (let i = 0; i < 6; i++) g.fillStyle(0xf4eee6, light.mist * (0.42 - i * 0.05)).fillRect(0, l.horizon - 20 + i * 5, l.w, 9);
    // the coloured bulbs shine, and show best after dark
    if (this.things.includes('bulbs') && !this.dark) {
      const { x: x0, width: w, base: b } = l.stall, span = (w + 33) / 4;
      for (let i = 0; i < 16; i++) {
        const t = ((i % 4) + 0.5) / 4, on = (Math.floor(this.clock * 2) + i) % 3;
        g.fillStyle(Phaser.Display.Color.HexStringToColor(BULBS[(i % 4 + Math.floor(i / 4)) % BULBS.length]).color, (this.night ? 0.3 : 0.1) * (on ? 1 : 0.5)).fillCircle(x0 - 17 + Math.floor(i / 4) * span + t * span, b - 38.6 + Math.sin(t * Math.PI) * 3, 2.4);
      }
    }
    if (this.weather === 'heat') {
      g.fillStyle(0xffe27a, 0.05 + 0.09 * k).fillRect(0, 0, l.w, l.h);
      // the air shaking over the road
      g.fillStyle(0xfff6d0, 0.22);
      for (let i = 0; i < 9; i++) g.fillRect(this.snap((i * 41) % l.w + Math.sin(this.clock * 3 + i) * 3), this.snap(l.road + 4 + (i * 13) % 30), this.snap(7), 1 / this.fine);
    }
    if (this.weather === 'dust') {
      g.fillStyle(0xc8964e, 0.2).fillRect(0, 0, l.w, l.h);
      g.fillStyle(0xf1d9a4, 0.55);
      for (let i = 0; i < (l.w * l.h) / 700; i++) g.fillRect(this.snap((i * 53 + i * i + this.clock * 90) % l.w), this.snap((i * 37 + Math.sin(this.clock * 2 + i) * 4 + l.h) % l.h), this.snap(2 + (i % 3)), 1 / this.fine);
    }
    if (this.weather === 'fog') {
      g.fillStyle(0xf1f0ea, 0.24 - 0.2 * k).fillRect(0, 0, l.w, l.h);
      // thickest far off
      for (let i = 0; i < 5; i++) g.fillStyle(0xf1f0ea, 0.12 * (1 - 0.6 * k)).fillRect(0, l.horizon - 34 + i * 4, l.w, 40 - i * 8);
    }
    if (this.weather === 'rain') {
      g.fillStyle(0x1a2540, 0.2).fillRect(0, 0, l.w, l.h);
      g.fillStyle(0xcfe0f5, 0.55);
      // each drop one drawn pixel wide
      for (let i = 0; i < (l.w * l.h) / 420; i++) g.fillRect(this.snap((i * 37 + this.clock * 30) % l.w), this.snap((i * 53 + i * i + this.clock * 190) % l.h), 1 / this.fine, this.snap(4));
    }
  }

  /** Lamps and lit windows before the sun is up, and after it is down: the stove, the village and the road. */
  private lamps(light: Light): void {
    const g = this.glow.clear(), l = this.place, on = light.lamps;
    if (on < 0.03) return;
    const halo = (x: number, y: number, r: number, strength: number, colour = 0xffa53a) => {
      for (let i = 0; i < 10; i++) g.fillStyle(colour, strength * on * 0.03).fillCircle(x, y, r * (1 - i * 0.09));
    };
    const { x, width, base } = l.stall;
    // the fire under the kettle never stands still
    // under the kettle and clear of the slate, which has to stay black for its chalk to be read
    halo(x + 17, base - 14, 14 + Math.sin(this.clock * 9) * 0.8, 1.4);
    halo(x + width / 2, base - 18, 66, 0.35);
    if (this.town === 'lalamusa') for (let i = 0; i < l.w / 17; i++) {
      if (this.grown < 1 && i % 6 !== 1) continue;
      const wx = this.snap((i * 47 + i * i * 3) % l.w), wy = this.snap(l.horizon - 13 - ((i * 13) % 5));
      g.fillStyle(0xffc25a, 0.85 * on).fillRect(wx, wy, 1.4, 1.6);
      halo(wx + 0.7, wy + 0.8, 4, 1);
    }
    if (this.focus !== 'stone') for (const v of this.vehicles) {
      const front = v.dir > 0 ? v.x + RIDES[v.ride].w : v.x, y = (v.dir > 0 ? l.farLane : l.nearLane) - 7;
      halo(front, y, 4, 3, 0xfff0b0);
      // the beam, fading as it reaches down the road
      for (const [long, wide] of [[30, 9], [20, 6], [11, 4]]) g.fillStyle(0xfff0b0, on * 0.06).fillTriangle(front, y, front + v.dir * long, y + 7 - wide, front + v.dir * long, y + 7 + wide / 2);
    }
  }

  /** A train far off across the fields, on its way through Lalamusa junction. */
  private distance(k: number, light: Light): void {
    const g = this.far.clear(), l = this.place, at = this.town === 'lalamusa' ? trainAt(k) : null;
    if (at === null || !this.morning) return;
    const { car, cars } = TRAIN, y = l.horizon - 1, head = this.snap(trainHead(k, l.w)!);
    for (let i = 0; i <= cars; i++) {
      const x = head - (i + 1) * car;
      g.fillStyle(i ? 0x8c2f2c : 0x1f5c46, 1).fillRect(x, y - (i ? 6 : 8), car - 1, i ? 5 : 7);
      g.fillStyle(0xf2c53c, 1).fillRect(x, y - (i ? 3 : 4), car - 1, 0.8);
      g.fillStyle(light.lamps > 0.2 ? 0xffd97a : 0xcfe6f2, 1);
      for (let j = 1; j < car - 3 && i; j += 3) g.fillRect(x + j, y - 5.2, 1.8, 1.8);
      g.fillStyle(0x1b1820, 1).fillRect(x + 1.5, y - 1, 2.4, 1.6).fillRect(x + car - 5, y - 1, 2.4, 1.6);
    }
    g.fillStyle(0x1f5c46, 1).fillRect(head - 5, y - 11, 2.4, 3.4);
    for (let i = 0; i < 7; i++) g.fillStyle(0xf4f1ea, 0.75 - i * 0.09).fillCircle(head - 4 - i * 6, y - 14 - i * 1.6 + Math.sin(this.clock * 3 + i) * 1.2, 2.2 + i * 0.6);
  }

  /** Two hens scratching in the yard once there is a village round the stall. */
  private poultry(): void {
    if (this.town !== 'lalamusa' || this.grown < 1) return;
    const g = this.hens.clear(), l = this.place;
    for (const [seed, col] of [[0, 0xf3e3cc], [1, 0xb4532a]] as const) {
      // they keep to the edge of the yard once Nasreen Apa's stove is there
      const x = this.snap((this.things.includes('nasreen') ? 3 + seed * 9 : 14 + seed * 17) + Math.sin(this.clock * 0.22 + seed * 2) * (this.things.includes('nasreen') ? 2 : 4)), y = this.snap(l.yard + 7 + seed * 3);
      const peck = Math.floor(this.clock * 2 + seed * 1.7) % 4 === 0 ? 1 : 0;
      g.fillStyle(col, 1).fillRect(x, y - 3, 6, 4).fillRect(x + 5, y - 4 - peck, 2, 3);
      g.fillStyle(0xc4142d, 1).fillRect(x + 6, y - 5 - peck, 2, 1).fillRect(x, y - 2, 2, 1);
      g.fillStyle(0x6a5248, 1).fillRect(x + 1, y + 1, 1, 2).fillRect(x + 4, y + 1, 1, 2);
    }
  }

  /** Birds off to the fields at dawn and home again at dusk, and a kite turning over the road at noon. */
  private overhead(k: number): void {
    const g = this.airs.clear(), l = this.place;
    if (this.weather === 'rain' || this.weather === 'dust') return;
    const px = 1 / this.fine;
    const bird = (x: number, y: number, span: number, flap: number) => {
      g.lineStyle(Math.max(px, span / 6), 0x2b2038, 0.9).lineBetween(x - span, y - flap, x, y).lineBetween(x, y, x + span, y - flap);
    };
    const out = this.night ? k < 0.3 : k < 0.24;
    if (out) for (let i = 0; i < 9; i++) {
      const way = this.night ? -1 : 1, x = (((this.clock * (11 + (i % 3)) - i * 9) % (l.w + 90)) + l.w + 90) % (l.w + 90) - 45;
      bird(way > 0 ? x : l.w - x, l.horizon - 58 + (i % 4) * 5 + Math.abs(i - 4) * 2, 2.6, Math.sin(this.clock * 9 + i) * 1.8);
    }
    if (!this.night && k > 0.7) {
      const a = this.clock * 0.5;
      bird(l.w * 0.66 + Math.cos(a) * 24, l.horizon - 56 + Math.sin(a) * 8, 5.5, 1 + Math.sin(this.clock * 1.7));
    }
  }

  /** The children on the village path on their way to school. */
  private walkToSchool(k: number): void {
    const holiday = this.festival === 'eid' || this.festival === 'azha' || this.festival === 'azadi';
    const at = this.morning ? schoolAt(k, this.weather, holiday, this.night, this.until) : null, l = this.place, d = this.fine;
    if (at === null) { for (const o of this.scholars) o.setVisible(false); return; }
    for (let i = 0; i < 6; i++) {
      const girl = i % 3 === 1, step = (Math.floor(this.clock * 4 + i) % 2) as 0 | 1;
      const key = this.texture(`scholar-${i}-${step}-${d}`, () => paintFineScholar(['#c98a5b', '#dda873', '#a96c42'][i % 3], girl, step, d));
      const x = this.snap(-10 + at * (l.w + 90) - i * 11 - (i > 2 ? 14 : 0)), y = l.yard + 3 + (i % 2) * 2;
      this.scholars[i] ??= this.add.image(x, y, key);
      this.scholars[i].setTexture(key).setOrigin(CHILD.footX / CHILD.w, CHILD.footY / CHILD.h).setScale(1 / d).setPosition(x, y).setDepth(y).setVisible(true);
    }
  }

  /** Basant: kites over the village, each pulling at its string. */
  private fly(): void {
    const g = this.kites.clear();
    const l = this.place, cols = [0xff5a8a, 0xffd23c, 0x3fbcae, 0x8a6ad0, 0xf4f1e8, 0xe2352f];
    const top = Math.max(12, l.horizon - 92), room = Math.max(20, l.horizon - 34 - top);
    if (this.festival === 'basant') {
      for (let i = 0; i < 9; i++) {
        const x = this.snap(((i * 61) % (l.w - 16)) + 8 + Math.sin(this.clock * 0.7 + i * 2) * 6), y = this.snap(top + ((i * 37) % room) + Math.sin(this.clock * 1.3 + i) * 3);
        const r = 3 + (i % 3);
        g.lineStyle(1 / this.fine, 0x5a3a2a, 0.5).lineBetween(x, y + r, x - 10 + (i % 2) * 20, l.horizon - 8);
        g.fillStyle(cols[i % cols.length], 1).fillTriangle(x, y - r, x + r * 0.8, y, x - r * 0.8, y);
        g.fillStyle(cols[(i + 2) % cols.length], 1).fillTriangle(x - r * 0.8, y, x + r * 0.8, y, x, y + r);
      }
    } else if (this.town === 'lalamusa' && this.grown >= 2 && this.weather !== 'rain' && this.weather !== 'dust') {
      // ordinary dry days still have a kite or two over the roofs once the town has grown up
      for (let i = 0; i < 2; i++) {
        const x = this.snap(l.w * (i ? 0.68 : 0.24) + Math.sin(this.clock * 0.5 + i * 3) * 7), y = this.snap(l.horizon - 66 - i * 14 + Math.sin(this.clock * 0.8 + i) * 3), r = 2.4;
        g.lineStyle(1 / this.fine, 0x5a3a2a, 0.35).lineBetween(x, y + r, x + (i ? -8 : 9), l.yard - 2);
        g.fillStyle(cols[i ? 3 : 0], 0.9).fillTriangle(x, y - r, x + r * 0.8, y, x - r * 0.8, y);
        g.fillStyle(cols[i ? 1 : 2], 0.9).fillTriangle(x - r * 0.8, y, x + r * 0.8, y, x, y + r);
      }
    }
  }

  private glass(level: number, d: number): string {
    return this.texture(`cup-${level}-${d}`, () => paintFineCup(d, level));
  }

  private flask(d: number): string {
    return this.texture(`flask-${d}`, () => paintFineFlask(d));
  }

  /** A small thing on or by the table, put exactly here. */
  private put(image: Phaser.GameObjects.Image | null, key: string, x: number, y: number, depth: number): Phaser.GameObjects.Image {
    const out = image ?? this.add.image(x, y, key);
    return out.setTexture(key).setScale(1 / this.fine).setPosition(this.snap(x), this.snap(y)).setDepth(depth).setVisible(true);
  }

  /**
   * The chai maker's work and every glass in sight. A glass is taken from the clean ones, filled, carried along
   * the table and put into a hand; it comes back to the tub, is washed there and goes back with the clean ones.
   */
  /** How many customers' feet are inside a cot's legs, for the check that nobody walks through one. */
  inACot(): number {
    const { x, base } = this.place.stall;
    return COTS.filter((cot) => this.isOut(cot)).reduce((n, cot) => n + [...this.actors.values()].filter((a) => a.x > x + cot.from + 1 && a.x < x + cot.to - 1 && a.y > base + 17 && a.y < base + 21).length, 0);
  }

  /** How many customers' feet are on the table's ground or behind it, for the check that nobody walks through it. */
  inTheTable(): number {
    const { x, width, base } = this.place.stall;
    return [...this.actors].filter(([, a]) => a.x > x - 3 && a.x < x + width + 3 && a.y < base + FRONT).length;
  }

  /** How many customers' feet are behind the stall's front line, anywhere across the yard, for the check that nobody waits in the field. */
  behindStall(): number {
    const { base } = this.place.stall;
    return [...this.actors.values()].filter((a) => a.sprite.visible && a.y < base + FRONT).length;
  }

  /** Where every glass is, for the check that none goes missing. */
  glasses(): { clean: number; dirty: number; aside: number; carrying: number; out: number } {
    const { clean, dirty, aside, carrying } = this.bar;
    return { clean, dirty, aside, carrying, out: [...this.actors.values()].filter((a) => a.glass).length };
  }

  /** Whoever is drinking at the matka just now, and whether the steel tumbler is in their hand or on the pot. */
  watering(): { id: number; pose: Pose; atMatka: boolean; tumblerAtMatka: boolean } | null {
    for (const [id, a] of this.actors) {
      const c = this.morning?.customers.find((x) => x.id === id);
      if (c?.stage !== 'water' || !a.sprite.visible) continue;
      const spot = this.place.ends.left;
      return { id, pose: a.pose, atMatka: Math.hypot(a.x - spot.x, a.y - spot.y) < 1, tumblerAtMatka: !!this.tumbler?.visible };
    }
    return null;
  }

  /** Every customer on the street just now, for the automatic picture check. */
  actorsInfo(): { id: number; x: number; y: number; pose: Pose; glass: boolean; putting: number; stage: string }[] {
    return [...this.actors.entries()].map(([id, a]) => ({
      id, x: a.x, y: a.y, pose: a.pose, glass: !!a.glass, putting: a.putting,
      stage: this.morning?.customers.find((c) => c.id === id)?.stage ?? '',
    }));
  }

  /** Whether the matka's steel tumbler is on the pot (not in a drinker's hand), for the automatic picture check. */
  tumblerShown(): boolean { return !!this.tumbler?.visible; }

  private tend(dt: number): void {
    const bar = this.bar, k = this.keeper, l = this.place, { x: x0, base } = l.stall, d = this.fine;
    if (bar.morning !== this.morning) { bar.morning = this.morning; bar.dirty = bar.aside = bar.carrying = 0; bar.rinsed = false; bar.washing = 0; }
    const who = this.morning?.customers.find((c) => c.id === this.morning!.pouringId);
    const t = who?.t ?? 0;
    const tubSide = { x: x0 + 11, y: l.keeper.y };
    // where the maker stands to set something on the counter for someone at that end, and where it is set
    const serveAt = { left: { x: x0 + 13, y: l.keeper.y }, right: { x: x0 + 35, y: l.keeper.y } };
    const counter = { left: { x: x0 + 3, y: base - 13 }, right: { x: x0 + 45.5, y: base - 13 } };
    let setDown: 'left' | 'right' | null = null;
    let pose: Pose = 'stand';
    let hand: 'none' | 'clean' | 'full' | 'flask' | 'dirty' = bar.rinsed ? 'clean' : 'none';
    let pouring = -1;
    const atTub = Math.abs(k.x - tubSide.x) < 3;
    const wash = bar.dirty > 0 && (who ? t < WASHED_BY && atTub : true);
    // empties left at the far end are fetched when there is time, or when the clean ones have run out
    const fetch = !wash && (bar.carrying > 0 || (bar.aside > 0 && (!who || bar.clean === 0)));
    if (wash) {
      if (this.walk(k, tubSide, dt, KEEPER_SPEED)) {
        k.dir = -1;
        pose = Math.floor(this.clock * 8) % 2 ? 'wash' : 'wash2';
        bar.washing += dt;
        if (bar.washing >= WASH) { bar.dirty = 0; bar.washing = 0; bar.rinsed = true; }
      }
    } else if (fetch) {
      if (!bar.carrying) {
        if (this.walk(k, l.keeper, dt, KEEPER_SPEED)) { k.dir = 1; bar.carrying = bar.aside; bar.aside = 0; }
      } else if (this.walk(k, tubSide, dt, KEEPER_SPEED)) { bar.dirty += bar.carrying; bar.carrying = 0; }
      if (bar.carrying) { hand = 'dirty'; pose = 'give'; }
    } else if (who && t >= 2) {
      // along to whichever end it is for, and down on the front of the counter for them to take
      const side = endFor(spotOf(who.place!));
      hand = who.takeaway ? 'flask' : 'full';
      if (this.walk(k, serveAt[side], dt, KEEPER_SPEED)) {
        k.dir = side === 'right' ? 1 : -1;
        if (t >= 2.4) setDown = side;
      }
      pose = 'give';
    } else {
      // back to where the chai is poured
      if (this.walk(k, l.keeper, dt, KEEPER_SPEED)) {
        k.dir = 1;
        bar.rinsed = false;
        hand = 'none';
        if (who && t >= 0.8) {
          pose = t < 1 ? 'pawa' : Math.floor(this.clock * 7) % 2 ? 'pour' : 'pour2';
          pouring = who.takeaway ? 0 : Math.max(0, Math.min(4, 1 + Math.floor((t - 1.1) * 4)));
        }
      } else if (hand !== 'none') pose = 'give';
    }
    this.show(k, pose);

    // what is in the maker's hand
    const at = setDown ? counter[setDown] : { x: k.x + k.dir * 10.1, y: k.y - 14.5 };
    if (hand === 'none') bar.held?.setVisible(false);
    else if (hand === 'flask') bar.held = this.put(bar.held, this.flask(d), at.x, at.y + (setDown ? -1 : 5), setDown ? base + 3.5 : base + 3);
    else bar.held = this.put(bar.held, this.glass(hand === 'full' ? 4 : hand === 'dirty' ? -1 : 0, d), at.x, at.y, setDown ? base + 3.5 : k.sprite.depth + 0.1);
    // what is under the stream
    if (pouring < 0) bar.filling?.setVisible(false);
    else {
      const flask = who!.takeaway;
      bar.filling = this.put(bar.filling, flask ? this.flask(d) : this.glass(pouring, d), x0 + 44.6, base - (flask ? 16.4 : 15.1), base + 3);
    }
    // the clean ones: all there are, less those anywhere else
    let out = bar.dirty + bar.aside + bar.carrying + (hand === 'full' || hand === 'clean' ? 1 : 0) + (pouring >= 0 && !who!.takeaway ? 1 : 0);
    for (const a of this.actors.values()) if (a.glass) out++;
    bar.clean = Math.max(0, GLASSES - out);
    for (let i = 0; i < GLASSES; i++) {
      const col = i % 3, row = Math.floor(i / 3);
      bar.stack[i] = this.put(bar.stack[i] ?? null, this.glass(0, d), x0 + 36.7 + col * 2.6 + row * 1.2, base - 15.1 - row * 2.6, base + 3 - row * 0.1);
      bar.stack[i].setVisible(i < bar.clean);
    }
    // and those put down at the right-hand end, waiting to be fetched
    for (let i = 0; i < 2; i++) {
      const slot = bar.used.length > 3 + i ? bar.used[3 + i] : null;
      bar.used[3 + i] = this.put(slot, this.glass(-1, d), x0 + 47.6 + i * 1.8, base - 15.1 + i * 0.8, base + 3.2 + i * 0.01);
      bar.used[3 + i].setVisible(i < bar.aside);
    }
    // the dirty ones stand in the tub with their tops showing
    for (let i = 0; i < 3; i++) {
      bar.used[i] = this.put(bar.used[i] ?? null, this.glass(-1, d), x0 + 2.4 + i * 2.6, base - 16.6, base + 2.5);
      bar.used[i].setVisible(i < bar.dirty);
    }
    bar.tub = this.put(bar.tub, this.texture(`tub-${d}`, () => paintFineTub(d)), x0 + 4.8, base - 14.6, base + 3.2);
    // water thrown up while washing
    bar.splash.clear();
    if (pose === 'wash' || pose === 'wash2') {
      const px = 1 / d;
      for (let i = 0; i < 10; i++) {
        const q = (this.clock * 2.2 + i / 10) % 1;
        const x = x0 + 4.8 + Math.sin(i * 2.4) * (1.5 + q * 3.5), y = base - 16.5 - Math.sin(q * Math.PI) * (2 + (i % 3));
        bar.splash.fillStyle(i % 2 ? 0xffffff : 0x8fd4ee, 1).fillRect(this.snap(x), this.snap(y), px, px);
      }
    }
  }

  /** Whether a cot is there and out on its legs. */
  private isOut(cot: (typeof COTS)[number]): boolean {
    return seatsOut(this.things, this.weather === 'rain').includes(cot);
  }

  /** Which cot the person in this place sits on, if there is one there. */
  private cotFor(c: Customer): (typeof COTS)[number] | null {
    // stood up out of the rain, a cot is nobody's seat: people stand where it was. Under the tarpaulin it stays out
    if (c.place?.kind !== 'stand') return null;
    return COTS.find((cot) => this.isOut(cot) && (cot.spots as readonly number[]).includes(c.place!.index)) ?? null;
  }

  /** What Baba Karam Din has on his cart today, when it is there and uncovered. */
  private get cart(): string | null {
    const t = this.things.find((x) => x.startsWith('thela:') && x !== 'thela:cover');
    return t ? t.slice(6) : null;
  }
  /** Where somebody buying from the cart stands: in front of it, or behind whoever is there. */
  private cartSpot(a: Actor): Spot {
    const at = thelaAt(this.place), b = this.place.stall.base, spots = [{ x: at.x + 9, y: b + 11 }, { x: at.x + 11, y: b + 22 }, { x: at.x + 25, y: b + 14 }];
    const taken = [...this.actors.values()].filter((o) => o !== a && o.atCart !== undefined && o.atCart < CART_STOP);
    return spots.find((s) => !taken.some((o) => Math.abs(o.x - s.x) < BODY.x && Math.abs(o.y - s.y) < BODY.y)) ?? spots[2];
  }

  /** Walks there, going round the end of a cot to get onto it or off it. */
  private go(a: Actor, to: Spot, cot: (typeof COTS)[number] | null, dt: number, speed = WALK_SPEED): boolean {
    const gate = (at: (typeof COTS)[number]): Spot => ({ x: this.place.stall.x + at.gate.x, y: this.place.stall.base + at.gate.y });
    // nobody walks over a cot or the table: they go round whatever is in the way
    const out = [TABLE, ...(this.things.includes('mez') ? [MEZ] : []), ...COTS.filter((at) => this.isOut(at))], { x, base } = this.place.stall;
    const there = (spot: Spot): boolean => {
      const next = wayRound({ x: a.x - x, y: a.y - base }, { x: spot.x - x, y: spot.y - base }, out);
      if (next.x === spot.x - x && next.y === spot.y - base) return this.walk(a, spot, dt, speed);
      this.walk(a, { x: x + next.x, y: base + next.y }, dt, speed);
      return false;
    };
    if (a.cot && a.cot !== cot) {
      if (there(gate(a.cot))) a.cot = null;
      return false;
    }
    if (cot && !a.cot) {
      if (there(gate(cot))) a.cot = cot;
      return false;
    }
    return there(to);
  }

  private clearBar(): void {
    if (!this.bar) return;
    for (const o of [this.bar.held, this.bar.filling, this.bar.tub, this.bar.splash, ...this.bar.stack, ...this.bar.used]) o?.destroy();
  }

  private actor(name: string, look: Look, at: Spot): Actor {
    const shadow = this.add.image(at.x, at.y, this.shadowTexture(this.fine)).setScale(1 / this.fine);
    const sprite = this.add.image(at.x, at.y, this.pose(name, look, 'stand', this.fine)).setScale(1 / this.fine);
    return { sprite, shadow, look, key: name, pose: 'stand', x: at.x, y: at.y, dir: 1, putting: 0 };
  }

  private shadowTexture(d: number): string {
    return this.texture(`shadow-${d}`, () => {
      const c = sheet(11 * d, 3 * d);
      new Pen(c.getContext('2d')!, d).oval(5.5, 1.5, 5.5, 1.5, 'rgba(42,20,48,.28)');
      return c;
    });
  }

  /** Only a glass in the hand looks different once it has been drunk from. */
  private poseKey(name: string, pose: Pose, d: number, sips = 0): string {
    return `${name}-${pose}${sips && /^(carry|hold|sip|sithold|sitsip)/.test(pose) ? `-drunk${sips}` : ''}-${d}`;
  }

  private pose(name: string, look: Look, pose: Pose, d: number, sips = 0): string {
    return this.texture(this.poseKey(name, pose, d, sips), () => paintFinePerson(look, pose, d, 1 - sips / MORNING.sips.length));
  }

  private show(a: Actor, pose: Pose): void {
    const d = this.fine;
    a.pose = pose;
    a.sprite.setTexture(this.pose(a.key, a.look, pose, d, a.sips)).setScale(1 / d);
    // the picture faces right, and its feet are not in the middle, so a turned one needs its own anchor
    a.sprite.setFlipX(a.dir < 0);
    const wide = a.sprite.width, foot = Math.round(SPRITE.footX * d);
    a.sprite.setOrigin((a.dir < 0 ? wide - foot : foot) / wide, Math.round(SPRITE.footY * d) / a.sprite.height);
    a.sprite.setPosition(this.snap(a.x), this.snap(a.y));
    a.shadow.setTexture(this.shadowTexture(d)).setScale(1 / d).setPosition(this.snap(a.x), this.snap(a.y));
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

  /**
   * Where someone stops to look at the price: the first place in line on their side that nobody has or is making
   * for. With every place gone the line runs on outwards, past the edge of a small screen.
   */
  private stopFor(c: Customer): Spot {
    const l = this.place, left = c.side < 0;
    const taken: Spot[] = [];
    for (const o of this.morning!.customers) {
      if (o === c) continue;
      if (o.place?.kind === 'wait' && o.stage !== 'leaving' && o.stage !== 'gone') taken.push(spotFor(l, o.place));
      else if (o.stage === 'coming' || o.stage === 'thinking') { const stop = this.actors.get(o.id)?.stop; if (stop) taken.push(stop); }
    }
    const free = (s: Spot) => !taken.some((t) => Math.abs(t.x - s.x) < 14 && Math.abs(t.y - s.y) < 12);
    const line = l.waiting.filter((s) => (s.x < l.stall.x + 24) === left && free(s));
    // whoever has stepped aside keeps off the places in the line, and stands past the end of it
    if (line.length && !c.aside) return line[0];
    // nobody waits in front of Baba Karam Din's cart
    for (let k = 0; ; k++) {
      const s = { x: left ? l.stall.x - 69 - k * 16 : l.stall.x + (this.cart ? 148 : 117) + k * 16, y: l.stall.base + (k % 2 ? 9 : 5) };
      if (free(s)) return s;
    }
  }

  /**
   * For the picture check: where the running train is and three points on the pole it is passing — one above the
   * train, one inside it and one in the field beside it. If the train is under the poles, the first two show the
   * same pole colour, and that colour stands out from the field beside it.
   */
  trainCheck(): { k: number; poleX: number; above: Spot; band: Spot; aside: Spot; depth: { train: number; near: number } } | null {
    const l = this.place, k = this.passed, at = trainAt(k);
    if (at === null || !this.morning) return null;
    const w = l.w, poles = poleXs(w), head = trainHead(k, w)!;
    const covered = (x: number) => [0, 1, 2, 3, 4, 5, 6].some((i) => { const from = head - (i + 1) * TRAIN.car; return x >= from && x <= from + TRAIN.car - 1; });
    const poleX = poles.find(covered) ?? poles[0];
    const { view } = this, dpr = this.screen.dpr, atScreen = (x: number, y: number): Spot => ({ x: ((x - view.x) * view.unit) / dpr, y: ((y - view.y) * view.unit) / dpr });
    return { k, poleX, above: atScreen(poleX, l.horizon - 25), band: atScreen(poleX, l.horizon - 3), aside: atScreen(poleX - 5, l.horizon - 25), depth: { train: this.far.depth, near: LAYER.near } };
  }

  /**
   * For the picture check: the roof posts and points on each one above a customer's head and through their body,
   * for a customer standing at the right end of the counter. If the post stands behind them, the upper sample is
   * wood and the lower one is the customer; if the post is drawn over them (the old fault), both are wood.
   */
  roofCheck(): { actorId: number; posts: { name: 'front' | 'back'; postX: number; above: Spot; inside: Spot; aside: Spot }[] } | null {
    const l = this.place, end = l.ends.right, posts = roofPosts(l), { view } = this, dpr = this.screen.dpr;
    const atScreen = (x: number, y: number): Spot => ({ x: ((x - view.x) * view.unit) / dpr, y: ((y - view.y) * view.unit) / dpr });
    const who = [...this.actors.entries()].find(([, a]) => a.sprite.visible && Math.abs(a.x - end.x) < 2 && Math.abs(a.y - end.y) < 2);
    if (!who) return null;
    const base = l.stall.base;
    const one = (name: 'front' | 'back', postX: number) => ({
      name, postX, above: atScreen(postX, base - 36), inside: atScreen(postX, base - 12),
      aside: atScreen(postX + (name === 'front' ? 6 : -6), base - 36),
    });
    return { actorId: who[0], posts: [one('front', posts.front[1]), one('back', posts.back[1])] };
  }

  /**
   * For the picture check: the mirror at the right end reaches down over the top of the head of a customer taking
   * a cup. Returns a point in the overlap and a point on the mirror above the head, both in screen pixels. If the
   * head is in front, the overlap looks like the head; if the mirror is in front (the old fault), it looks like the
   * mirror.
   */
  hangCheck(): { name: 'aina'; inside: Spot; item: Spot }[] {
    const l = this.place, { x: x0, base: b } = l.stall, { view } = this, dpr = this.screen.dpr;
    const atScreen = (x: number, y: number): Spot => ({ x: ((x - view.x) * view.unit) / dpr, y: ((y - view.y) * view.unit) / dpr });
    const at = (end: Spot): boolean => [...this.actors.values()].some((a) => a.sprite.visible && Math.abs(a.x - end.x) < 3 && Math.abs(a.y - end.y) < 3);
    if (!at(l.ends.right)) return [];
    return [{ name: 'aina', inside: atScreen(x0 + 57.8, b - 20.5), item: atScreen(x0 + 59.4, b - 25.5) }];
  }

  /** The left and right of the stall's places and of everyone standing at it, in screen pixels, for the checks. */
  reach(): { left: number; right: number } {
    const { view } = this, l = this.place;
    const xs = [...l.waiting, ...l.standing].flatMap((s) => [s.x - 8, s.x + 8]);
    for (const c of this.morning?.customers ?? []) {
      const a = this.actors.get(c.id);
      if (a?.sprite.visible && (c.stage === 'waiting' || c.stage === 'drinking')) xs.push(a.x - 8, a.x + 8);
    }
    return { left: (Math.min(...xs) - view.x) * view.unit, right: (Math.max(...xs) - view.x) * view.unit };
  }

  /** Where the feet of the people who should be resting are, for the overlap check: waiting, drinking, pouring, at the water, or looking at the price. */
  private resting(c: Customer, a: Actor): Spot | null {
    if (c.stage === 'thinking') return a.stop ?? null;
    if ((c.stage === 'waiting' || c.stage === 'drinking') && c.place) return spotFor(this.place, c.place);
    if (c.stage === 'pouring' && c.place) return this.gudduServing() && !c.takeaway ? spotFor(this.place, c.place) : this.place.ends[endFor(spotOf(c.place))];
    if (c.stage === 'water') return this.place.ends.left;
    return null;
  }

  /**
   * Pairs of people whose drawn bodies overlap, for the check that nobody stands on anyone. A returning glass counts
   * anywhere, so a cup carried back through the queue or onto someone taking a cup is caught. A drinker stepping
   * past another drinker or a seated friend on the way to the tub is not a fault, nor are two people walking past
   * one another. Returns what the check needs to say who overlapped and where.
   */
  overlaps(): { a: number; b: number; ax: number; ay: number; bx: number; by: number; aStage: string; bStage: string }[] {
    const people = [...this.actors.entries()].flatMap(([id, a]) => {
      const c = this.morning?.customers.find((x) => x.id === id);
      if (!c || c.family || !a.sprite.visible) return [];
      const place = this.resting(c, a), resting = !!place && Math.hypot(a.x - place.x, a.y - place.y) < 1, returning = c.stage === 'leaving' && !!a.glass;
      return [{ id, a, c, resting, returning }];
    });
    const out: { a: number; b: number; ax: number; ay: number; bx: number; by: number; aStage: string; bStage: string }[] = [];
    for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) {
      const p = people[i], q = people[j];
      // two people at their places, or a glass coming back past someone in the queue, taking a cup, at the matka or
      // looking at the price (a passing drinker is not in the way of the glass)
      const blocking = (x: typeof p) => x.resting && x.c.stage !== 'drinking';
      const involved = (p.resting && q.resting) || (p.returning && blocking(q)) || (q.returning && blocking(p));
      if (involved && Math.abs(p.a.x - q.a.x) < BODY.x && Math.abs(p.a.y - q.a.y) < BODY.y) {
        out.push({ a: p.id, b: q.id, ax: Math.round(p.a.x * 10) / 10, ay: Math.round(p.a.y * 10) / 10, bx: Math.round(q.a.x * 10) / 10, by: Math.round(q.a.y * 10) / 10, aStage: p.c.stage, bStage: q.c.stage });
      }
    }
    return out;
  }

  /**
   * Pairs where a helper rests on a customer: Guddu beside the person whose cup he is handing over, or any of the
   * hands standing at a waiting, drinking, water or returning body. Guddu's own target is allowed to be close; a
   * neighbour is not. Walking helpers and walking customers are left to `overlaps()`'s walking rule.
   */
  helperOverlaps(): { a: string; b: number; ax: number; ay: number; bx: number; by: number; aStage: string; bStage: string }[] {
    const m = this.morning, atHome = (a: Actor): boolean => a.pose === 'stand' || a.pose === 'wash' || a.pose === 'wash2';
    const helpers: { key: string; a: Actor }[] = [];
    if (this.keeper && atHome(this.keeper)) helpers.push({ key: 'keeper', a: this.keeper });
    if (this.cook && atHome(this.cook)) helpers.push({ key: 'cook', a: this.cook });
    for (const a of this.hands) {
      if (this.errand) continue;
      if (a === this.guddu && this.waiterTarget !== null && a.pose === 'give') helpers.push({ key: 'guddu', a });
      else if (a !== this.guddu && atHome(a)) helpers.push({ key: a.key, a });
      else if (a === this.guddu && this.waiterTarget === null && atHome(a)) helpers.push({ key: 'guddu', a });
    }
    const people = [...this.actors.entries()].flatMap(([id, a]) => {
      const c = m?.customers.find((x) => x.id === id);
      if (!c || c.family || !a.sprite.visible) return [];
      const place = this.resting(c, a), resting = !!place && Math.hypot(a.x - place.x, a.y - place.y) < 1, returning = c.stage === 'leaving' && !!a.glass;
      return [{ id, a, c, resting, returning }];
    });
    const out: { a: string; b: number; ax: number; ay: number; bx: number; by: number; aStage: string; bStage: string }[] = [];
    for (const h of helpers) for (const p of people) {
      if (h.key === 'guddu' && this.waiterTarget === p.id) continue;
      if (!(p.resting || p.returning)) continue;
      if (Math.abs(h.a.x - p.a.x) < BODY.x && Math.abs(h.a.y - p.a.y) < BODY.y) {
        out.push({ a: h.key, b: p.id, ax: Math.round(h.a.x * 10) / 10, ay: Math.round(h.a.y * 10) / 10, bx: Math.round(p.a.x * 10) / 10, by: Math.round(p.a.y * 10) / 10, aStage: h.a.pose, bStage: p.c.stage });
      }
    }
    return out;
  }

  /** How many pairs of people are drawn on top of one another, for the check that nobody is. */
  crowding(): number { return this.overlaps().length + this.helperOverlaps().length; }

  /** Whether Guddu is here carrying cups round rather than away at the market. */
  private gudduServing(): boolean { return !!this.guddu && !this.errand; }

  /** Guddu's round: cups to whoever is being served, and the run to the market when the shelf is short. */
  private stepGuddu(dt: number, open: boolean): void {
    const a = this.guddu;
    if (!a) return;
    const l = this.place, { stall } = l, home = { x: stall.x + 56, y: stall.base - 5 }, route = errandRoute(l);
    const m = this.morning, frame = Math.floor(this.clock * 7) % 4;
    if (m?.fetch && m.fetch !== this.errandFetch) {
      this.errandFetch = m.fetch;
      this.errand = { due: m.fetch.due, phase: 'leave', leg: 0 };
      this.waiterTarget = null;
      this.waiterHold = 0;
      // if he was out among the guests, he starts the run from home so he never cuts through the counter front
      if (Math.hypot(a.x - home.x, a.y - home.y) > 0.5) { a.x = home.x; a.y = home.y; }
    }
    if (!open && this.errand && this.errand.phase !== 'back') {
      this.errand.phase = 'back';
      this.errand.leg = 0;
      a.x = route.back[0].x; a.y = route.back[0].y;
    }
    if (this.errand) {
      // the run goes behind the table and out past the left of the field, never across the queue or the ends
      const run = route.back.reduce((n, p, i, all) => (i ? n + Math.hypot(p.x - all[i - 1].x, p.y - all[i - 1].y) : 0), 0);
      const speed = Math.max(WALK_SPEED * 2, run / 1.1);
      if (this.errand.phase === 'leave') {
        const i = this.errand.leg ?? 0, to = route.leave[i];
        if (!this.go(a, to, null, dt, speed)) {
          a.sprite.setVisible(true); a.shadow.setVisible(true);
          this.show(a, `walk${frame}` as Pose);
          a.sprite.setDepth(Math.round(a.y));
        } else if (i + 1 >= route.leave.length) {
          a.sprite.setVisible(false); a.shadow.setVisible(false);
          this.errand.phase = 'away'; this.errand.leg = 0;
        } else {
          this.errand.leg = i + 1;
        }
        return;
      }
      if (this.errand.phase === 'away') {
        if (m?.fetch && m.time < m.fetch.due - run / speed - 0.35) return;
        a.x = route.back[0].x; a.y = route.back[0].y; a.sprite.setVisible(true); a.shadow.setVisible(true);
        this.errand.phase = 'back'; this.errand.leg = 0;
      }
      const i = this.errand.leg ?? 0, to = route.back[i];
      if (!this.go(a, to, null, dt, speed)) {
        a.sprite.setVisible(true); a.shadow.setVisible(true);
        this.show(a, `walk${frame}` as Pose);
        a.sprite.setDepth(Math.round(a.y));
      } else if (i + 1 >= route.back.length) {
        a.dir = -1; this.show(a, 'stand');
        a.sprite.setDepth(stall.base - 5); a.shadow.setVisible(false);
        this.errand = null; this.errandFetch = null;
      } else {
        this.errand.leg = i + 1;
      }
      return;
    }
    const target = open && m ? m.customers.find((c) => c.stage === 'pouring' && !c.takeaway && !c.family && c.place) : undefined;
    if (target) {
      if (this.waiterTarget !== target.id) { this.waiterTarget = target.id; this.waiterHold = 0; }
      const spot = spotFor(l, target.place!), side = spot.x < stall.x + stall.width / 2 ? -1 : 1;
      // stand beside the person being served, on a side clear of the neighbours (the target itself is not in the way)
      const occupied: Spot[] = [];
      for (const [id, o] of this.actors) if (id !== target.id && o.sprite.visible) occupied.push({ x: o.x, y: o.y });
      for (const h of [this.keeper, this.cook, ...this.hands]) if (h && h !== a && h.sprite.visible) occupied.push({ x: h.x, y: h.y });
      const at = besideSpot(spot, occupied, side);
      a.sprite.setVisible(true); a.shadow.setVisible(true);
      if (!this.go(a, at, null, dt, WALK_SPEED * 1.35)) this.show(a, `carry${frame}` as Pose);
      else { a.dir = at.x > spot.x ? -1 : 1; this.show(a, 'give'); }
      a.sprite.setDepth(Math.round(a.y));
      return;
    }
    const just = open && m && this.waiterTarget ? m.customers.find((c) => c.id === this.waiterTarget && c.stage === 'drinking' && !c.family) : undefined;
    if (just && this.waiterHold < 0.35) {
      this.waiterHold += dt;
      a.sprite.setVisible(true); a.shadow.setVisible(true);
      a.sprite.setDepth(Math.round(a.y));
      this.show(a, 'give');
      return;
    }
    this.waiterTarget = null; this.waiterHold = 0;
    a.sprite.setVisible(true); a.shadow.setVisible(true);
    if (!this.go(a, home, null, dt, WALK_SPEED * 1.5)) {
      this.show(a, `walk${frame}` as Pose);
      a.sprite.setDepth(Math.round(a.y));
    } else {
      a.dir = -1; this.show(a, 'stand');
      a.sprite.setDepth(stall.base - 5); a.shadow.setVisible(false);
    }
  }

  /**
   * The way between the front row and an end of the table goes along the front and then straight up to it, or down
   * from it and then along: cut across, it goes through whoever is waiting. Null once past the corner.
   */
  private viaAisle(a: Actor, end: 'left' | 'right', out: boolean, to?: Spot): Spot | null {
    if (a.cot) return null;
    const at = this.place.returns[end], corner = { x: at.x + (end === 'left' ? -3 : 3), y: this.place.stall.base + 21 };
    if (out) return a.y < corner.y - 1 && Math.abs(a.x - at.x) < 8 && Math.abs(to!.x - at.x) > 8 ? corner : null;
    return a.y > corner.y - 5 && Math.abs(a.x - corner.x) > 1 ? corner : null;
  }

  /** Whether the end of the table is free for `a` to put an empty glass down: nobody taking a cup or returning one there. */
  private returnFree(a: Actor, end: 'left' | 'right'): boolean {
    const spot = this.place.returns[end], m = this.morning;
    for (const [id, o] of this.actors) {
      if (o === a || !o.sprite.visible) continue;
      const c = m?.customers.find((x) => x.id === id);
      if (c?.stage === 'leaving' && o.glass && o.returnEnd === end) return false;
      // a cup about to be handed over at this end claims it before the pourer has finished walking there
      if (c?.stage === 'pouring' && c.place && endFor(spotOf(c.place)) === end) return false;
      // the matka's end is the left one: a cold-water visitor walking to it claims that end too
      if (c?.stage === 'water' && end === 'left') return false;
      if (Math.abs(o.x - spot.x) < BODY.x && Math.abs(o.y - spot.y) < BODY.y) return false;
    }
    return true;
  }

  private stepCustomer(c: Customer, a: Actor, dt: number): void {
    const l = this.place;
    const frame = Math.floor(this.clock * 7 + c.id) % 4;
    const step = `walk${frame}` as Pose;
    const edge = c.side < 0 ? l.edge.left : l.edge.right;
    let pose: Pose = 'stand';
    const { x: x0, base } = l.stall;
    // the glass put into their hand stays there until they bring it back
    if (a.was === 'pouring' && c.stage !== 'pouring' && c.served && !c.takeaway) a.glass = true;
    const end = c.place ? endFor(spotOf(c.place)) : c.side < 0 ? 'left' : 'right';
    a.was = c.stage;
    a.sips = sipsTaken(c);
    if (c.family) { this.stepFamily(c, a, dt, step); return; }
    if (c.stage === 'coming') {
      // walks from the edge to the front of the stall in exactly the time the rules allow
      const k = Math.min(1, c.t / MORNING.walkIn), stop = (a.stop ??= this.stopFor(c));
      a.dir = c.side < 0 ? 1 : -1;
      a.x = edge.x + (stop.x - edge.x) * k;
      a.y = edge.y + (stop.y - edge.y) * k;
      if (k < 1) pose = step;
    } else if (c.stage === 'water') {
      // at the matka's end of the table, the steel tumbler raised and set down again between sips
      a.stop = undefined;
      const spot = l.ends.left, soon = Math.hypot(spot.x - a.x, spot.y - a.y) / Math.max(0.25, MORNING.waterSips[0] - 0.2 - Math.min(c.t, MORNING.waterSips[0] - 0.2));
      if (!this.go(a, spot, null, dt, c.t < MORNING.waterSips[0] ? Math.max(WALK_SPEED, soon) : WALK_SPEED)) pose = step;
      else {
        a.dir = -1;
        const sipping = MORNING.waterSips.some((at) => c.t >= at && c.t < at + MORNING.waterSip);
        pose = sipping ? 'wsip' : 'whold';
      }
    } else if (c.stage === 'thinking') {
      // someone has just been given the place they are looking from: they move along to the next
      const gone = !a.stop || (c.aside && l.waiting.some((s) => s.x === a.stop!.x && s.y === a.stop!.y)) || this.morning!.customers.some((o) => o !== c && o.place?.kind === 'wait' && o.stage !== 'leaving' && o.stage !== 'gone' && Math.abs(spotFor(l, o.place).x - a.stop!.x) < 14 && Math.abs(spotFor(l, o.place).y - a.stop!.y) < 12);
      if (gone) a.stop = this.stopFor(c);
      if (!this.go(a, a.stop!, null, dt)) pose = step;
      else a.dir = c.side < 0 ? 1 : -1;
    } else if (c.stage === 'waiting') {
      if (!this.go(a, spotFor(l, c.place!), null, dt)) pose = step;
      else a.dir = end === 'right' ? -1 : 1;
    } else if (c.stage === 'pouring') {
      if (this.gudduServing() && !c.takeaway && c.place) {
        // with Guddu carrying the cups, they wait at their own place and he brings it over
        const spot = spotFor(l, c.place), cot = this.cotFor(c);
        if (!this.go(a, spot, cot, dt, WALK_SPEED * 1.35)) pose = step;
        else { a.dir = end === 'right' ? -1 : 1; pose = cot ? 'sit' : 'stand'; }
      } else {
        // up to the front of the counter, at the end nearest them
        if (!this.go(a, l.ends[end], null, dt, WALK_SPEED * 1.3)) pose = step;
        else {
          a.dir = end === 'right' ? -1 : 1;
          // a hand goes out to meet what is handed over
          if (c.t >= 2.4) pose = 'give';
        }
      }
    } else if (c.stage === 'drinking') {
      const spot = spotFor(l, c.place!), cot = this.cotFor(c);
      const gate = cot && !a.cot ? { x: l.stall.x + cot.gate.x, y: l.stall.base + cot.gate.y } : null;
      const far = gate ? Math.hypot(gate.x - a.x, gate.y - a.y) + Math.hypot(spot.x - gate.x, spot.y - gate.y) : Math.hypot(spot.x - a.x, spot.y - a.y);
      const soon = far / Math.max(0.3, MORNING.sips[0] - 0.3 - c.t);
      const aisle = cot ? null : this.viaAisle(a, end, true, spot);
      if (aisle ? (this.go(a, aisle, null, dt, Math.max(WALK_SPEED, soon * 1.3)), true) : !this.go(a, spot, cot, dt, c.t < MORNING.sips[0] ? Math.max(WALK_SPEED, soon) : WALK_SPEED)) pose = `carry${frame}` as Pose;
      else {
        // turned to whoever they came with, or else to the stall
        const friend = this.morning!.customers.find((o) => o !== c && o.party === c.party && o.stage === 'drinking');
        const at = friend ? spotFor(l, friend.place!).x : l.keeper.x;
        a.dir = a.x < at ? 1 : -1;
        const sipping = MORNING.sips.some((at) => c.t >= at && c.t < at + MORNING.sip);
        pose = cot ? (sipping ? 'sitsip' : 'sithold') : sipping ? 'sip' : 'hold';
      }
    } else if (c.stage === 'leaving' && a.glass) {
      // the empty one first: beside the tub at the left, or by the clean glasses at the right. If that end is busy
      // with a cup being handed over or another glass coming back, wait where they are; they never cross the queue.
      const pick = end;
      if (!this.returnFree(a, pick)) pose = 'hold';
      else {
        a.returnEnd = pick;
        if (!this.viaAisle(a, pick, false) ? !this.go(a, l.returns[pick], null, dt, WALK_SPEED * (a.cot ? 1.8 : 1.2)) : (this.go(a, this.viaAisle(a, pick, false)!, null, dt, WALK_SPEED * 1.4), true)) pose = `carry${frame}` as Pose;
        else {
          a.dir = pick === 'left' ? 1 : -1;
          pose = 'hold';
          a.putting += dt;
          if (a.putting >= 0.35) { a.glass = false; if (pick === 'left') this.bar.dirty++; else this.bar.aside++; }
        }
      }
    } else if (c.stage === 'leaving' && c.ate === 'baba' && this.cart && (a.atCart ?? 0) < CART_STOP) {
      // to the cart for a plate, and away with it. Somebody there already is waited for a step back
      a.atCart ??= 0;
      const at = this.cartSpot(a);
      if (!this.go(a, at, null, dt, WALK_SPEED * 1.8)) pose = step;
      else { a.dir = 1; pose = 'give'; a.atCart = (a.atCart ?? 0) + dt; }
    } else if (c.stage === 'leaving') {
      // leaves by the side they came from, fast enough to be gone in time; from the cart, by the near one
      if (a.atCart) { if (!this.go(a, l.edge.right, null, dt, WALK_SPEED * 1.3)) pose = step; }
      else {
      const need = (Math.abs(edge.x - a.x) + (a.cot ? 20 : 0)) / Math.max(0.5, MORNING.walkOut - c.t);
      if (!this.go(a, edge, null, dt, Math.max(WALK_SPEED, need))) pose = step;
      }
    }
    this.show(a, pose);
    a.sprite.setDepth(Math.round(a.y));
    a.shadow.setDepth(Math.round(a.y) - 0.5);
    // nobody holds an umbrella up under the tarpaulin
    const covered = !!a.cot && this.things.includes('tarp');
    a.brolly?.setVisible(!covered);
    if (a.look.rain === 'umbrella' && !covered) {
      // its top goes where the handle in their hand ends
      const d = this.fine, col = a.look.wet!;
      const key = this.texture(`brolly-${col}-${d}`, () => paintFineBrolly(col, d));
      a.brolly = this.put(a.brolly ?? null, key, a.x - a.dir * 6.6 + a.dir * (BROLLY.w / 2 - BROLLY.handleX), a.y - 34.4 - (BROLLY.handleY - BROLLY.h / 2), Math.round(a.y) + 0.2).setFlipX(a.dir < 0);
    }
    // the plate is in the other hand: from when they are at their place, and from the cart once they have been to it
    const fromCart = c.ate === 'baba', eating = !!c.ate && (fromCart ? (a.atCart ?? 0) > CART_STOP * 0.6 : c.stage === 'drinking' && !c.takeaway && pose !== 'carry0' && !pose.startsWith('carry'));
    if (eating) {
      const left = fromCart ? 2 : c.t > MORNING.drink * 0.75 ? 0 : c.t > MORNING.drink * 0.4 ? 1 : 2, load = fromCart ? this.cart! : '';
      const key = this.texture(`plate-${c.ate}-${load}-${left}-${this.fine}`, () => paintFinePlate(c.ate!, load, left, this.fine));
      a.plate = this.put(a.plate ?? null, key, a.x - a.dir * 5.4, a.y - (a.cot ? 11.4 : 14.6), Math.round(a.y) + 0.3);
    } else a.plate?.setVisible(false);
    if (c.takeaway && c.served) {
      // while they are still at the table it shows above its edge
      const depth = a.y < base + 4 && a.x < x0 + l.stall.width + 10 ? base + 3 : Math.round(a.y) + 0.5;
      a.flask = this.put(a.flask ?? null, this.flask(this.fine), a.x + a.dir * 7, a.y - 9, depth);
    }
  }

  private remove(a: Actor): void {
    const { key } = a;
    a.sprite.destroy();
    a.shadow.destroy();
    a.flask?.destroy();
    a.brolly?.destroy();
    a.plate?.destroy();
    // a new face comes with every customer, so the pictures of those who have gone are let go
    if (key !== 'keeper' && ![...this.actors.values()].some((o) => o !== a && o.key === key)) {
      for (const name of this.textures.getTextureKeys()) if (name.startsWith(`${key}-`)) this.textures.remove(name);
    }
  }

  private traffic(dt: number): void {
    if (this.holdTraffic) return;
    const l = this.place;
    for (const lane of ['far', 'near'] as const) {
      if ((this.nextRide[lane] -= dt) > 0 || this.vehicles.some((v) => (v.dir > 0) === (lane === 'far'))) continue;
      // trucks pass now and then, not one after another: they cross in front of the customers
      // a convoy brings truck upon truck, and dear petrol keeps them all at home
      const spaced = this.event === 'convoy' && lane === 'near' ? 0.25 : this.event === 'petrol' ? 2.5 : 1;
      this.nextRide[lane] = (lane === 'far' ? 4 + Math.random() * 9 : 10 + Math.random() * 14) * spaced * roadGap(this.passed, this.night, this.until);
      // keep left: the lane by the stall runs rightward and takes the small ones, so they do not hide the customers
      const dir = lane === 'far' ? 1 : -1;
      // once the town has its school van, it goes by among the small ones; its ambulance passes in the near lane,
      // below the feet of everyone at the stall
      const ride: Ride = lane === 'far'
        ? (this.props.includes('work:van') && Math.random() < 0.25 ? 'van' : Math.random() < 0.7 ? 'bike' : 'rickshaw')
        : (this.props.includes('work:gaari') && Math.random() < 0.25 ? 'gaari' : (`truck${Math.floor(Math.random() * 4)}` as Ride));
      const d = this.scaleFor('road').fine, key = this.texture(`${ride}-${d}`, () => paintFineRide(ride, d));
      const x = dir > 0 ? -RIDES[ride].w : l.w;
      const y = lane === 'far' ? l.farLane : l.nearLane;
      const sprite = this.add.image(x, y, key).setScale(1 / d).setOrigin(0, 1).setFlipX(dir < 0).setDepth(y);
      this.vehicles.push({ sprite, ride, x, dir });
    }
    this.vehicles = this.vehicles.filter((v) => {
      v.x += v.dir * RIDES[v.ride].speed * dt;
      const far = this.scaleFor('road').fine;
      v.sprite.setPosition(Math.round(v.x * far) / far, Math.round((v.dir > 0 ? l.farLane : l.nearLane) * far) / far).setVisible(this.focus !== 'stone');
      const gone = v.dir > 0 ? v.x > l.w + 4 : v.x < -RIDES[v.ride].w - 4;
      if (gone) v.sprite.destroy();
      return !gone;
    });
  }

  /** Where a family turns in for the stairs, at their own side of the room. */
  private door(c: Customer): Spot {
    const { x, width, base } = this.place.stall, out = c.member * 6, y = base + 4 + (c.member % 2) * 3;
    return { x: c.side < 0 ? x - 10 - out : x + width + 9 + out, y };
  }

  /** A family walks to the side of the room and goes up, is seen at the windows, and comes down again. */
  private stepFamily(c: Customer, a: Actor, dt: number, step: Pose): void {
    const edge = c.side < 0 ? this.place.edge.left : this.place.edge.right, door = this.door(c);
    let pose: Pose = 'stand', inside = false;
    if (c.stage === 'coming') {
      const k = Math.min(1, c.t / MORNING.walkIn), stop = (a.stop ??= door);
      a.dir = c.side < 0 ? 1 : -1;
      a.x = edge.x + (stop.x - edge.x) * k;
      a.y = edge.y + (stop.y - edge.y) * k;
      if (k < 1) pose = step;
    } else if (c.stage === 'thinking') {
      a.stop = door;
      if (!this.go(a, door, null, dt)) pose = step;
    } else if (c.stage === 'leaving') {
      const need = Math.abs(edge.x - a.x) / Math.max(0.5, MORNING.walkOut - c.t);
      if (!this.go(a, edge, null, dt, Math.max(WALK_SPEED, need))) pose = step;
    } else {
      inside = this.go(a, door, null, dt, WALK_SPEED * 1.3);
      if (!inside) pose = step;
    }
    this.show(a, pose);
    a.sprite.setVisible(!inside).setDepth(Math.round(a.y));
    a.shadow.setVisible(!inside).setDepth(Math.round(a.y) - 0.5);
  }

  /** The families at the windows of the hall, drawn again only when who is there changes. */
  private seatUpstairs(): void {
    const up = new Map<number, Customer[]>();
    for (const c of this.morning?.customers ?? []) {
      if (!c.family || (c.stage !== 'waiting' && c.stage !== 'drinking') || this.actors.get(c.id)?.sprite.visible !== false) continue;
      (up.get(c.party) ?? up.set(c.party, []).get(c.party)!).push(c);
    }
    const d = this.fine, l = this.place, families = this.things.includes('hall') ? [...up.values()] : [];
    const who = families.map((f) => f.map((c) => `${c.look}${c.woman ? 'w' : 'm'}`).join('.')).join('_');
    if (!who) { this.upstairs?.setVisible(false); return; }
    const x = l.stall.x - 14, y = l.stall.base - 70, w = l.stall.width + 28, h = 20;
    const key = this.texture(`upstairs-${who}-${l.w}x${l.h}-${l.stall.x}-${d}`, () => {
      const canvas = sheet(w * d, h * d), ctx = canvas.getContext('2d')!;
      ctx.translate(-Math.round(x * d), -Math.round(y * d));
      paintFineFamilies(ctx, l, d, families.map((f) => f.map((c) => { const look = lookFor(c.look, c.woman); return { skin: look.skin, top: look.top, woman: c.woman }; })));
      return canvas;
    });
    this.upstairs ??= this.add.image(0, 0, key).setOrigin(0);
    this.upstairs.setTexture(key).setPosition(x, y).setScale(1 / d).setDepth(l.stall.base + 5.65).setVisible(true);
  }

  override update(_time: number, delta: number): void {
    const dt = Math.min(0.1, delta / 1000) * this.pace;
    this.clock += dt;
    const l = this.place;
    const open = !!this.morning && !this.morning.done, beat = Math.floor(this.clock * 2.6);
    // nobody keeps busy with no one to serve: she fries while there are people, the hired men work while there are cups to
    const here = open && this.morning!.customers.some((c) => c.stage !== 'coming' && c.stage !== 'leaving' && c.stage !== 'gone');
    const cups = open && (this.morning!.pouringId !== null || (!!this.bar && this.bar.dirty > 0) || this.morning!.customers.some((c) => c.stage === 'drinking'));
    // with the tawa on her other side she turns to it and back
    if (this.cook) this.cook.dir = this.things.includes('tawa') && Math.floor(this.clock / 4) % 2 ? -1 : 1;
    if (this.cook) this.show(this.cook, here ? (Math.floor(this.clock * 3) % 2 ? 'wash' : 'wash2') : 'stand');
    // the older hands work at the stall; Guddu has his own round with the tray
    this.hands.forEach((a, i) => {
      if (a === this.guddu) return;
      // a plate goes across the cart to whoever is at it
      if (a.key === 'baba') { this.show(a, [...this.actors.values()].some((o) => o.atCart !== undefined && o.atCart > 0 && o.atCart < CART_STOP) ? 'give' : 'stand'); return; }
      this.show(a, cups && (beat + i * 3) % 7 < 3 ? ((beat % 2) ? 'wash' : 'wash2') : 'stand');
    });
    this.traffic(dt);
    this.sky();
    this.fly();
    const people = this.morning?.customers ?? [];
    for (const c of people) {
      let a = this.actors.get(c.id);
      if (!a) {
        const at = c.stage === 'coming' || c.stage === 'leaving' ? (c.side < 0 ? l.edge.left : l.edge.right) : c.family ? this.door(c) : c.stage === 'thinking' ? this.stopFor(c) : c.stage === 'water' ? l.ends.left : c.stage === 'pouring' ? (this.gudduServing() && !c.takeaway && c.place ? spotFor(l, c.place) : l.ends[endFor(spotOf(c.place!))]) : spotFor(l, c.place!);
        const wet = this.weather === 'rain';
        const eid = !c.who && (this.festival === 'eid' || this.festival === 'azha');
        const name = c.who ?? `c${c.look}${c.woman ? 'w' : 'm'}${eid ? '+eid' : ''}`, plain = c.who ? PEOPLE[c.who].look : lookFor(c.look, c.woman);
        const dry = eid ? { ...plain, top: EID_TOPS[c.look % EID_TOPS.length] } : plain;
        a = this.actor(wet ? `${name}+rain` : name, wet ? inRain(c.who ? { ...dry, ...PEOPLE[c.who].rain } : dry, c.look) : dry, at);
        a.glass = c.stage === 'drinking' && !c.family;
        if (c.stage === 'thinking') a.stop = at;
        a.was = c.stage;
        if (c.stage === 'drinking') a.cot = this.cotFor(c);
        this.actors.set(c.id, a);
      }
      this.stepCustomer(c, a, dt);
    }
    for (const [id, a] of this.actors) {
      if (people.some((c) => c.id === id)) continue;
      this.remove(a);
      this.actors.delete(id);
    }
    this.stepGuddu(dt, open);
    this.seatUpstairs();
    this.tend(dt);
    // the tumbler is in one place only: on the matka, or in the hand of whoever is drinking from it
    this.tumbler?.setVisible(![...this.actors.values()].some((a) => a.pose === 'whold' || a.pose === 'wsip'));
    // steam off the kettle
    this.steam.clear();
    const x0 = l.stall.x + 25, y0 = l.stall.base - 22;
    for (let i = 0; i < 12; i++) {
      const k = (this.clock * 0.45 + i / 12) % 1, x = x0 + Math.sin(k * 7 + i) * 2, y = y0 - k * 18;
      this.puff(x, y, 0.5 + k * 1.8, (1 - k) * 0.4);
    }
    this.stepCheer();
    this.paintAhead();
  }

  /** A big day for the stall: the builders' dust clears off it, and gende ke phool come down. */
  cheer(): void {
    this.cheered = this.clock;
  }
  private stepCheer(): void {
    this.petals.clear();
    if (this.cheered === null) return;
    const l = this.place, t = this.clock - this.cheered;
    if (t > CHEER.lasts) { this.cheered = null; return; }
    const top = l.stall.base - 66, wide = l.stall.width + 24, left = l.stall.x - 12;
    // the dust hides the stall for a moment, so that the new wall is there when it clears
    // the farther clouds first, and each lets go of the wall a little after the last
    for (let row = 0; t < CHEER.dust && row < 10; row++) for (let i = 0; i < 16; i++) {
      const n = row * 16 + i, late = ((n * 0.618) % 1) * 0.35, k = Math.max(0, t / CHEER.dust - late) / 0.65;
      if (k >= 1) continue;
      const x = left + ((i + (row % 2) * 0.5) / 15.5) * wide + (i - 7.5) * k * 1.5, y = top + (row / 9) * 66 + ((n * 0.383) % 1) * 4 - k * 7;
      this.puff(x, y, (5.5 + (n % 4)) * (1 - k * 0.5), 1 - k * k, [0xdcc79e, 0xd6bf95, 0xcfb68a][(n * 7) % 3], this.petals);
    }
    for (let i = 0; i < 54; i++) {
      const from = 0.5 + ((i * 0.271) % 1) * 2.4, fall = (t - from) / 2.6;
      if (fall < 0 || fall > 1) continue;
      const x = left - 14 + ((i * 0.618) % 1) * (wide + 28) + Math.sin(fall * 9 + i) * 3, y = top - 16 + fall * 92;
      this.petals.fillStyle([0xf4a81d, 0xffcf3f, 0xe8621a][i % 3], fall > 0.85 ? (1 - fall) / 0.15 : 1);
      this.petals.fillRect(this.snap(x), this.snap(y), i % 2 ? 2 : 1.5, i % 2 ? 1.5 : 2);
    }
  }

  /** A round puff of steam made of whole drawn pixels. */
  private puff(x: number, y: number, radius: number, alpha: number, colour = 0xffffff, on = this.steam): void {
    const px = 1 / this.fine, r = Math.max(1, Math.round(radius * this.fine)), cx = this.snap(x), cy = this.snap(y);
    on.fillStyle(colour, alpha);
    for (let row = -r; row < r; row++) {
      const half = Math.round(Math.sqrt(r * r - (row + 0.5) * (row + 0.5)));
      on.fillRect(cx - half * px, cy + row * px, 2 * half * px, px);
    }
  }

  /** Where a customer's head is, for the words above it. */
  headOf(id: number): Spot | null {
    const a = this.actors.get(id);
    if (!a) return null;
    const tall = a.look.rain === 'umbrella' ? 40 : 31;
    const x = (a.x - this.view.x) * this.view.unit, y = (a.y - tall - this.view.y) * this.view.unit;
    // nobody out of the picture gets words above them
    return x < 0 || x > this.across ? null : { x, y };
  }
}
