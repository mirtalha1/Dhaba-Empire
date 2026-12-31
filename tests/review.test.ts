import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { eveningOf, newGame, type Game } from '../src/rules/game.ts';
import { panelHtml } from '../src/screens/panel.ts';
import { LAYER } from '../src/views/layers.ts';
import { THINGS } from '../src/content/economy.ts';
import { SEASONS } from '../src/content/calendar.ts';
import { fixtures } from '../src/views/fixtures.ts';
import { layout, type Layout } from '../src/views/layout.ts';
import { REVIEW, REVIEW_REQUIRED, reviewPlaces, type Grounded, type ReviewEntry } from '../src/views/review.ts';

const ALL = THINGS.map((t) => t.id);
const ALL_DRESS = { cloth: 'chamak', floor: 'tiles', seat: 'takiya', wall: 'sheesh', roof: 'taj', keep: 'sehra', pic: 'masjid', hang: 'jhalar' } as const;
const NO_ROOF = new Set(['chhappar', 'tin', 'pakka', 'hall', 'meter', 'ghari', 'mitthu', 'parandi', 'bulbs', 'aina', 'plant']);
const NO_PAKKA = new Set(['pakka', 'hall']);
const state = (name: string, things: readonly string[], dress: Record<string, string> = {}, rain = false) => ({ name, things: [...things], dress, rain });

const STATES = [
  state('base', []),
  ...ALL.map((id) => state(`only ${id}`, [id])),
  state('all', [...ALL, 'thela:barsaat'], { ...ALL_DRESS }),
  state('all in rain', [...ALL, 'thela:barsaat'], { ...ALL_DRESS }, true),
  state('all without a roof', [...ALL.filter((id) => !NO_ROOF.has(id)), 'thela:barsaat'], { cloth: 'chamak', floor: 'tiles', seat: 'takiya', keep: 'sehra', pic: 'masjid' }),
  state('all without a brick room', [...ALL.filter((id) => !NO_PAKKA.has(id)), 'thela:barsaat'], { ...ALL_DRESS }),
  state('all without a brick room in rain', [...ALL.filter((id) => !NO_PAKKA.has(id)), 'thela:barsaat'], { ...ALL_DRESS }, true),
  state('tarpal over the stall', ['tarpal']),
  state('tarpal in rain', ['tarpal'], {}, true),
  state('bench in rain', ['bench'], {}, true),
  state('two benches', ['bench', 'bench2']),
  state('table by the bench', ['bench', 'bench2', 'mez']),
  state('table in rain', ['bench', 'mez'], {}, true),
  state('two benches in rain', ['bench', 'bench2'], {}, true),
  state('second bench alone in rain', ['bench', 'bench2', 'charpai3'], {}, true),
  state('charpai in rain', ['charpai'], {}, true),
  state('second charpai in rain', ['charpai2'], {}, true),
  state('third charpai in rain', ['charpai3'], {}, true),
  state('third charpai against the table in rain', ['charpai3', 'tarp'], {}, true),
  state('first two charpais under a tarpaulin in rain', ['charpai', 'charpai2', 'tarp'], {}, true),
  state('mat, picture and cot in rain', ['charpai', 'dari', 'charpai2'], { pic: 'masjid' }, true),
  state('road slate', ['slate2']),
  state('covered cart', ['thela:cover']),
  ...SEASONS.flatMap((s) => [state(`cart ${s.id}`, [`thela:${s.id}`]), state(`cart ${s.id} in rain`, [`thela:${s.id}`], {}, true)]),
];

const FIXTURE_ENTRIES = REVIEW.filter((e): e is ReviewEntry & { fixture: string } => !!e.fixture);
const ownerOf = (name: string): ReviewEntry | undefined =>
  FIXTURE_ENTRIES.filter((e) => name === e.fixture || name.startsWith(e.fixture)).sort((a, b) => b.fixture.length - a.fixture.length)[0];

// Every content list is registered, and every registered thing/piece/etc exists.
test('the review register covers every thing, decoration, work, event, festival, season and helper', () => {
  const ids = (kind: ReviewEntry['kind']) => REVIEW.filter((e) => e.kind === kind).map((e) => e.id);
  const check = (label: string, want: readonly string[], got: readonly string[]) => {
    const missing = want.filter((x) => !got.includes(x));
    const extra = got.filter((x) => !want.includes(x));
    assert.deepEqual(missing, [], `${label} not in the review register: ${missing.join(', ')}`);
    assert.deepEqual(extra, [], `${label} in the review register but not in the game: ${extra.join(', ')}`);
  };
  check('things', REVIEW_REQUIRED.things, ids('thing'));
  check('decor pieces', REVIEW_REQUIRED.pieces, ids('piece'));
  check('works', REVIEW_REQUIRED.works, ids('work'));
  check('events', REVIEW_REQUIRED.events, ids('event'));
  check('festivals', REVIEW_REQUIRED.festivals, ids('festival'));
  check('seasons', REVIEW_REQUIRED.seasons, ids('season'));
  for (const id of REVIEW_REQUIRED.helpers) assert.ok(REVIEW.some((e) => e.id === id), `helper ${id} is not in the review register`);
  // every row says what it is and how it is checked
  for (const e of REVIEW) {
    assert.ok(e.what && e.where, `${e.id}: a review row needs a name and where it is drawn`);
    assert.ok(e.checks.length > 0, `${e.id}: a review row needs at least one check`);
  }
});

// Every fixture name the fixture list can produce has an owner in the register; every registered fixture is produced.
test('every fixture name is owned by the review register, and every registered fixture is drawn', () => {
  const layouts = [layout(160, 180, 0, true), layout(195, 180, 0, true), layout(243, 178, 0, true)];
  const seen = new Set<string>();
  for (const l of layouts) for (const s of STATES) for (const f of fixtures(l, s.things, s.dress as never, s.rain)) {
    const owner = ownerOf(f.name);
    assert.ok(owner, `${s.name}: fixture "${f.name}" has no owner in src/views/review.ts (register the item or add its fixture)`.replace('${s.name}', s.name));
    seen.add(owner!.id);
    if (owner!.depth) assert.ok(Math.abs(f.depth - owner!.depth(l)) < 1e-9, `${s.name}: fixture ${f.name} is at ${f.depth}, register expects ${owner!.depth(l)}`);
  }
  for (const e of FIXTURE_ENTRIES) assert.ok(seen.has(e.id), `fixture ${e.fixture} is registered but never drawn (remove the row or fix its prefix)`);
  // the longest match must decide, so two fixture rows cannot both own the same name
  for (const e of FIXTURE_ENTRIES) {
    const same = FIXTURE_ENTRIES.filter((o) => o !== e && o.fixture === e.fixture);
    assert.equal(same.length, 0, `two rows register the same fixture ${e.fixture}`);
  }
});

const HALF = 6.5, BODY_TOP = 26.5;
function orderProblems(l: Layout, label: string, g: Grounded, depth: number): string[] {
  const out: string[] = [];
  const span = g.span(l), top = g.top(l), bottom = g.bottom(l), ground = g.ground(l);
  for (const p of reviewPlaces(l)) {
    const beside = span.some(([a, b]) => a <= p.x + HALF && b >= p.x - HALF);
    if (!beside) continue;
    const inBody = top <= p.y && bottom >= p.y - BODY_TOP;
    if (!inBody) {
      // an overhead or low thing that stays above the person's head needs no order
      continue;
    }
    if (Math.abs(depth - p.y) < 0.01 || Math.abs(ground - p.y) < 0.01) out.push(`${label}: depth ${depth} or ground ${ground} ties ${p.name} at ${p.y}; the order can flip when the fixtures are redrawn`);
    else if ((depth > p.y) !== (ground > p.y)) out.push(`${label}: depth ${depth} and feet line ${ground} are on opposite sides of ${p.name} at ${p.y} (feet ${ground}, draw ${depth})`);
  }
  return out;
}

function orderTest() {
  const layouts = [layout(160, 180, 0, true), layout(195, 180, 0, true), layout(243, 178, 0, true), layout(324, 180, 115, true)];
  const problems: string[] = [];
  for (const l of layouts) {
    // props and works carry their own ground and depth
    for (const e of REVIEW) {
      if (e.fixture || !e.ground) continue;
      assert.ok(e.span && e.top && e.bottom, `${e.id}: a grounded row needs span, top and bottom`);
      assert.ok(e.depth, `${e.id}: a prop with a ground line needs its depth`);
      problems.push(...orderProblems(l, `${e.id}`, { ground: e.ground, span: e.span, top: e.top, bottom: e.bottom }, e.depth!(l)));
    }
    // fixtures: check each actual fixture against its owner's geometry
    for (const s of STATES) for (const f of fixtures(l, s.things, s.dress as never, s.rain)) {
      const o = ownerOf(f.name);
      if (!o || !o.ground) continue;
      assert.ok(o.span && o.top && o.bottom, `${o.id}: a grounded fixture row needs span, top and bottom`);
      problems.push(...orderProblems(l, `${o.id} (${f.name}, ${s.name})`, { ground: o.ground, span: o.span, top: o.top, bottom: o.bottom }, f.depth));
    }
  }
  return problems;
}

// Mir: "when thatched roof is bought people pass through its pillars"; and "thats why i said we need a pipeline
// catching these issues fix and a review of all existing items". Every standing piece is sorted on the line its feet
// stand on; a piece drawn on the wrong side of anyone's feet is a picture fault even if no one has reported it yet.
test('every standing piece, prop and hanging thing is drawn on the same side of people as the line its feet stand on', () => {
  const problems = orderTest();
  assert.deepEqual(problems, [], `standing pieces on the wrong side of people:\n${problems.join('\n')}`);
});

// The plate itself: these are the cases the review found and fixed, kept so they cannot come back.
test('jhandi poles sort on their feet line, jhandi hangs under the roof and the cart room keeps Baba on the phone', () => {
  const l = layout(195, 180, 0, true), b = l.stall.base, x0 = l.stall.x;
  const noRoof = fixtures(l, ['jhandi'], {}, false);
  const pole = noRoof.find((f) => f.name === 'jhandi');
  assert.ok(pole && pole.depth === b - 2, `jhandi without a roof should be on its pole feet line b-2, got ${pole?.depth}`);
  const withRoof = fixtures(l, ['jhandi', 'chhappar'], {}, false);
  assert.ok(withRoof.some((f) => f.name === 'jhandi-under'), 'jhandi hangs under the eaves once there is a roof');
  assert.ok(fixtures(l, ['jhandi', 'pakka'], {}, false).some((f) => f.name === 'jhandi-under'), 'the brick room keeps the jhandi under its tin roof');
  const low = fixtures(l, ['aina', 'plant', 'chhappar'], {}, false).find((f) => f.name.startsWith('hung-low-'));
  assert.ok(low && low.depth === b, `the mirror and plant hang on the roof front line b, got ${low?.depth}`);
  const tarp = fixtures(l, ['charpai', 'tarp'], {}, false);
  assert.ok(tarp.find((f) => f.name === 'charpai-tarp')?.depth === b + 21, 'tarp posts sort on the cot front line b+21, not on the sitters at b+22');
  assert.ok(tarp.find((f) => f.name === 'charpai')?.depth === b + 21, 'charpai front legs sort on b+21');
  const stood = fixtures(l, ['charpai', 'charpai2', 'charpai3'], {}, true).filter((f) => f.name.endsWith('-stood'));
  assert.equal(stood.length, 3, 'three cots stand up in rain without a tarpaulin');
  const spans = stood.map((f) => f.name).sort();
  assert.deepEqual(spans, ['charpai-stood', 'charpai2-stood', 'charpai3-stood']);
  assert.ok(fixtures(l, ['charpai', 'charpai2', 'charpai3'], {}, true).filter((f) => f.name.endsWith('-stood')).every((f) => f.depth === b + 2.5), 'stood cots sort on their feet line b+2.5');
  assert.equal(x0 % 1, 0, 'layout keeps the stall on a whole unit');
});

// The two helper faults found by the all-items review: Guddu's serving place and his errand route.
test('Guddu stands beside a customer rather than on a neighbour, and runs to the market behind the queue', async () => {
  const { besideSpot, BODY, tooClose, STAND, WAIT } = await import('../src/rules/places.ts');
  const all = [...STAND, ...WAIT];
  for (const target of all) {
    for (const side of [-1, 1] as const) {
      const at = besideSpot(target, all.filter((s) => s !== target), side);
      assert.ok(Math.hypot(at.x - target.x, at.y - target.y) <= 13.5, `the helper stands too far from ${JSON.stringify(target)} to hand a cup over`);
      for (const p of all) if (p !== target) assert.ok(!tooClose(at, p), `serving ${JSON.stringify(target)} from ${JSON.stringify(at)} overlaps ${JSON.stringify(p)}`);
    }
  }
  assert.ok(BODY.x > 11.5);
  const { errandRoute } = await import('../src/views/layout.ts');
  const l = layout(195, 180, 0, true), { leave, back } = errandRoute(l), x0 = l.stall.x, base = l.stall.base;
  const home = { x: x0 + 56, y: base - 5 };
  const path = [home, ...leave, ...back];
  const others = [
    ...l.waiting.map((p, i) => ({ name: `wait${i}`, ...p })),
    ...l.standing.map((p, i) => ({ name: `stand${i}`, ...p })),
    { name: 'ends.left', ...l.ends.left }, { name: 'ends.right', ...l.ends.right },
    { name: 'keeper', ...l.keeper }, { name: 'cook', x: x0 - 36, y: base - 3 },
    { name: 'bashir', x: x0 + 17, y: base - 5 }, { name: 'baba', x: x0 + 118, y: base - 4 },
  ];
  for (let i = 1; i < path.length; i++) {
    for (let t = 0; t <= 1; t += 0.05) {
      const p = { x: path[i - 1].x + (path[i].x - path[i - 1].x) * t, y: path[i - 1].y + (path[i].y - path[i - 1].y) * t };
      for (const o of others) assert.ok(!tooClose(p, o), `Guddu's errand route passes within a body of ${o.name} at ${JSON.stringify(o)} (${JSON.stringify(p)})`);
    }
  }
});

// Mir, looking at the all-items picture: "why the ambulance is so small in this pic". The town's ambulance was a
// parked 27x18 toy and the school van a 31x17 one; the first game's were 62x36 and 60x34, in the same units as its
// 36x38 people. A 62-wide ambulance cannot park beside Baba's cart without covering the queue, so both pass on the
// road again, as in the first game: the school van in the far lane with the bikes, the ambulance in the near lane
// below the feet of everyone at the stall. The right street lamp still stands short of the cart.
test('the town\'s rides are the first game\'s size in their own lanes, and the right street lamp stands short of the cart', async () => {
  const { RIDES } = await import('../src/views/paint/vehicles.ts');
  assert.ok(RIDES.gaari.w >= 62 && RIDES.gaari.h >= 36, `the ambulance is ${RIDES.gaari.w}x${RIDES.gaari.h}; the first game's is 62x36`);
  assert.ok(RIDES.van.w >= 60 && RIDES.van.h >= 34, `the school van is ${RIDES.van.w}x${RIDES.van.h}; the first game's is 60x34`);
  assert.equal(RIDES.van.h, RIDES.bike.h, 'the school van shares the far lane with the bikes and rickshaws, and should be no taller than they are');
  for (const l of [layout(160, 180, 0, true), layout(195, 180, 0, true), layout(243, 178, 0, true), layout(324, 180, 115, true)]) {
    const base = l.stall.base, seen = l.stone.x + 16;
    // the ambulance passes in the near lane, below the road line and the feet of everyone standing at the stall
    assert.ok(l.nearLane - RIDES.gaari.h >= base + 24, `the near-lane ambulance top ${l.nearLane - RIDES.gaari.h} is above the waiting feet line ${base + 24} at w ${l.w}`);
    const cart = { left: l.stall.x + 105, right: l.stall.x + 129 };
    const lamp = seen - 44;
    assert.ok(lamp < cart.left - 1, `the right street lamp at ${lamp} is inside the cart at ${cart.left}..${cart.right}`);
  }
});

// Mir: "random objects appear before i buy them like the radio, and other things as well"
test('what the town puts out on its own days stands clear of the stall, and never looks like something bought', () => {
  const own = REVIEW.filter((e) => e.checks.includes('not-yours'));
  assert.deepEqual(own.map((e) => e.id).sort(), ['prop:happening-cricket', 'prop:happening-petrol', 'prop:shamiana']);
  for (const l of [layout(160, 180, 0, true), layout(195, 180, 0, true), layout(243, 178, 0, true), layout(324, 180, 115, true)]) for (const e of own) {
    if (e.depth!(l) < LAYER.near + 1) continue; // far behind, with the poles
    for (const [from, to] of e.span!(l)) assert.ok(to <= l.stall.x - 8 || from >= l.stall.x + l.stall.width + 40, `${e.id} at ${from} to ${to} stands by the stall at ${l.stall.x}`);
  }
  // no radio, lantern or stool is painted for a day of the town's: those belong to src/views/paint/fine/stall.ts
  const street = readFileSync(new URL('../src/views/street.ts', import.meta.url), 'utf8'), town = readFileSync(new URL('../src/views/paint/fine/happening.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(street, /'bijli'/);
  assert.doesNotMatch(town, /stool\(|event === 'bijli'/);
});

test('a stall that trades after dark with no light of its own is told whose lantern it is', () => {
  const g = { ...newGame(2, 0), day: 22 } as Game;
  assert.ok(eveningOf(g));
  const plan = (things: Game['things']) => panelHtml({ g: { ...g, things }, tab: 'today', shop: 'stall', aisle: 'chai', trying: null, reading: false, changing: false, closing: false, erasing: false, person: null, said: null, looking: false, moving: null, visiting: false, hurry: false, earned: null });
  assert.match(plan([]), /neighbour lends you his laltain/);
  assert.doesNotMatch(plan(['laltain']), /lends you his laltain/);
});
