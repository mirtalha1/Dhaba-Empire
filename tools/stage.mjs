// Stages the moments the picture review checks: a full queue with empty glasses coming back, hot-day water at the
// matka, the train passing the poles, a customer under the roof posts (thatch, tin and the brick room), and the
// all-items scene with every thing, decoration, work, cot, helper and festival prop at once.
// Run after `npm run build`. Uses the same cached Chromium as the other tools and adds nothing to install.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { launch } from './browser.mjs';
import { trainAt, trainKForPole } from '../src/views/daylight.ts';
import { poleXs } from '../src/views/paint/fine/ground.ts';
import { MORNING, THINGS } from '../src/content/economy.ts';
import { PIECES } from '../src/content/decor.ts';
import { WORKS } from '../src/content/town.ts';

const root = path.resolve(process.env.DIST || 'dist'), types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
const server = http.createServer((q, r) => {
  const at = q.url.split('?')[0], file = path.join(root, path.normalize(at === '/' ? '/index.html' : at));
  fs.readFile(file, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); r.end(e ? '' : d); });
});
await new Promise((done) => server.listen(0, done));
fs.mkdirSync('shots', { recursive: true });
const browser = await launch();
const problems = [];
const url = `http://127.0.0.1:${server.address().port}/?check`;
const sizes = [['phone', 390, 760, 3, true], ['wide', 970, 760, 1, false]];
const only = process.env.STAGE_ONLY, onlySize = process.env.STAGE_SIZE;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/** A fresh page on the built game, at one of Mir's sizes. */
async function open(width, height, dpr, touch) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: dpr, hasTouch: touch });
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404') && !m.text().includes('ERR_')) problems.push(`console: ${m.text()}`); });
  await page.goto(url);
  await page.waitForFunction(() => !!window.chaiCheck && !!window.__dhabaStreet);
  await page.waitForTimeout(400);
  return page;
}

/** A fixed seed and day, full shelf, and the stall open. Weather is the rules' own for that seed and day. */
async function start(page, { seed, day, weather, things = [], ice = 0, extra = {} }) {
  // on a computer the active tab folds the menu card away; switch away and back on the fresh page (cheap, before
  // the stall has all its things) so a 970 picture is staged with the card open, the way the game is played there
  await page.evaluate(() => document.querySelector('[data-tab="goal"]')?.click());
  await page.waitForTimeout(120);
  await page.evaluate(() => document.querySelector('[data-tab="today"]')?.click());
  await page.waitForTimeout(200);
  await page.evaluate(({ seed, day, weather, things, ice, extra }) => {
    const c = window.chaiCheck, g = c.state().game;
    Object.assign(g, {
      seed, day, phase: 'before', cash: 500000, stars: 5, served: 5000, things: [...things], since: [0, 0], steps: [],
      morning: null, report: null, away: null, city: undefined, settings: { recipe: [3, 3, 3], price: 55 },
      shelf: { milk: 400, patti: 400, sugar: 400, gur: 0 },
    }, extra);
    if (ice) g.ice = ice; else delete g.ice;
    c.day(day, weather);
    c.give(0);
  }, { seed, day, weather, things, ice, extra });
  await page.waitForTimeout(350);
  await page.evaluate(() => document.querySelector('[data-do="open"]')?.click());
  await page.waitForFunction(() => window.chaiCheck.state().phase === 'open');
  await page.waitForTimeout(300);
}

/**
 * The game clock on the page, under the check's control: real time, a slower morning so the picture can keep up
 * with the rules on a busy machine, or frozen so a picture can be taken of one exact moment. The picture itself
 * (Phaser) keeps running; only the rules' clock changes.
 */
async function clock(page, mode, factor = 1) {
  await page.evaluate(({ mode, factor }) => {
    if (!window.__clock) {
      const real = Date.now.bind(Date), c = { mode: 'real', factor: 1, virt: real(), last: real(), frozen: real() };
      window.__clock = c; window.__clockReal = real;
      Date.now = () => {
        if (c.mode === 'freeze') return c.frozen;
        const now = real(), d = now - c.last;
        c.last = now;
        if (c.mode === 'slow') c.virt += d * c.factor; else c.virt = now;
        return c.virt;
      };
      window.chaiCheck.state().game.seen = window.__clock.virt;
    }
    const c = window.__clock, real = window.__clockReal;
    if (mode === 'freeze') { c.frozen = Date.now(); c.mode = 'freeze'; }
    else { c.mode = mode; c.factor = factor; c.last = real(); c.virt = c.last; }
    window.chaiCheck.state().game.seen = Date.now();
  }, { mode, factor });
}

const colorGap = (a, b) => Math.round(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]));

/** The colour of the picture around each point, from a screenshot of the scene. */
async function sample(page, points) {
  const box = await page.locator('#scene').boundingBox();
  if (!box) throw new Error('the scene is not on the page');
  const raw = await page.screenshot({ clip: box });
  return sampleRaw(page, raw, { x: 0, y: 0, scale: raw.readUInt32BE(16) / box.width }, points);
}

/** Reads colours from an image already taken (a whole-page screenshot), with the scene's offset in page pixels. */
async function sampleFull(page, raw, box, points) {
  const vw = page.viewportSize().width;
  return sampleRaw(page, raw, { x: box.x, y: box.y, scale: raw.readUInt32BE(16) / vw }, points);
}

async function sampleRaw(page, raw, at, points) {
  return page.evaluate(async ({ b64, points, at }) => {
    const image = new Image();
    image.src = `data:image/png;base64,${b64}`;
    await image.decode();
    const c = document.createElement('canvas');
    c.width = image.width; c.height = image.height;
    const x = c.getContext('2d');
    x.drawImage(image, 0, 0);
    const mean = (p) => {
      const cx = Math.round((p.x + at.x) * at.scale), cy = Math.round((p.y + at.y) * at.scale);
      let r = 0, g = 0, b = 0, n = 0;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const px = cx + dx, py = cy + dy;
        if (px < 0 || py < 0 || px >= c.width || py >= c.height) continue;
        const d = x.getImageData(px, py, 1, 1).data;
        r += d[0]; g += d[1]; b += d[2]; n++;
      }
      return n ? [Math.round(r / n), Math.round(g / n), Math.round(b / n)] : [0, 0, 0];
    };
    return Object.fromEntries(Object.entries(points).map(([k, p]) => [k, mean(p)]));
  }, { b64: raw.toString('base64'), points, at });
}

const ALL_THINGS = THINGS.map((t) => t.id);
const ALL_DECOR = {
  own: PIECES.map((p) => p.id),
  at: { cloth: 'chamak', floor: 'tiles', seat: 'takiya', wall: 'sheesh', roof: 'taj', keep: 'sehra', pic: 'masjid', hang: 'jhalar' },
};
const ALL_WORKS = Object.fromEntries(WORKS.map((w) => [w.id, { day: 1, by: 'dada' }]));

/**
 * Stages the all-items scene: every thing, every work, every cot, Baba's cart, all helpers, one decoration of each
 * kind and a full set of customers (six waiting, six on the standing places, a takeaway at the right end and a
 * cold-water visitor at the left end). Guddu is serving the person at standing place 4 so his serving place and the
 * tarp/cot/roof ordering are all in the picture.
 */
async function stageFull(page, { day, extra = {} }) {
  // open with the bare stall (fast to click through), then give it every thing: the heavy painting of all the
  // things happens after the click, so Playwright is not waiting for a busy main thread while the menu loads
  await start(page, { seed: 2, day, weather: 'clear', things: [], extra: { baba: { told: 0, in: true }, works: { done: ALL_WORKS }, decor: ALL_DECOR, ...extra } });
  await clock(page, 'freeze');
  // freeze the rules before the heavy all-things picture is painted, so no customer can finish before we stage them
  await page.evaluate((ids) => {
    const c = window.chaiCheck, g = c.state().game;
    g.things = [...ids];
    c.give(0);
  }, ALL_THINGS);
  await page.evaluate(() => {
    const c = window.chaiCheck, m = c.state().game.morning;
    m.due = []; m.customers = []; delete m.thirsty; delete m.ice; m.visits = []; m.trays = []; m.soldOut = null; m.waterId = null; m.time = 40; m.brewing = 999;
    let id = m.nextId;
    const add = (o) => { const row = { id: id++, side: 1, look: 200 + id, woman: false, party: 100 + id, member: 0, takeaway: false, stage: 'waiting', t: 0, place: null, mind: 0, queued: 6, served: false, says: null, ...o }; m.customers.push(row); return row.id; };
    for (let i = 0; i < 6; i++) add({ stage: 'waiting', place: { kind: 'wait', index: i }, side: i < 2 || i === 5 ? -1 : 1, queued: 5 + i });
    for (const i of [0, 1, 2, 3, 5]) add({ stage: 'drinking', place: { kind: 'stand', index: i }, side: i < 3 ? -1 : 1, served: true, t: 12 });
    const target = add({ stage: 'pouring', place: { kind: 'stand', index: 4 }, side: 1, served: false });
    const water = add({ stage: 'water', place: { kind: 'stand', index: 1 }, side: -1, served: false });
    const takeaway = add({ stage: 'pouring', takeaway: true, place: { kind: 'wait', index: 2 }, side: 1, served: false });
    m.pouringId = takeaway; m.waterId = water; m.nextId = id;
    c.give(0);
    window.__everything = { target, water, takeaway };
  });
  // wait for the new actors to exist, then put the pourer on their cot and Guddu beside them: the all-items scene
  // is too heavy for slow walking in headless rendering, and the check is about the resting order, not the walk
  await page.waitForFunction(() => {
    const s = window.__dhabaStreet, e = window.__everything, act = s.actorsInfo();
    return !!e && [e.target, e.water, e.takeaway].every((id) => act.some((a) => a.id === id));
  }, null, { timeout: 10000 }).catch(() => {});
  await page.evaluate(() => {
    const s = window.__dhabaStreet, e = window.__everything, l = s.place;
    const c = s.morning.customers.find((x) => x.id === e.target), a = s.actors.get(e.target), spot = l.standing[4];
    if (a) { a.x = spot.x; a.y = spot.y; a.cot = s.cotFor(c); }
    if (s.guddu) { s.guddu.x = spot.x - 8; s.guddu.y = spot.y + 2; }
  });
  await page.waitForFunction(() => {
    const s = window.__dhabaStreet, e = window.__everything, t = s.actors.get(e.target), g = s.gudduInfo();
    return !!t && !!g && g.serving && Math.hypot(g.x - t.x, g.y - t.y) < 14;
  }, null, { timeout: 10000 }).catch(() => {});
  // the town's ambulance is a moving ride in the near lane: stop it where the all-items picture can see and measure it
  await page.evaluate(() => {
    const s = window.__dhabaStreet, l = s.place;
    s.stageRides([{ ride: 'gaari', x: Math.max(4, l.stone.x + 16 - 122) }]);
  });
  await page.waitForTimeout(500);
}

/** Checks the full scene: every thing present, all people measured, the cart inside the visible picture, card open wide. */
async function checkFull(page, { name, width, scene, words }) {
  const now = await page.evaluate(() => {
    const s = window.__dhabaStreet, l = s.place, g = window.chaiCheck.state().game;
    return {
      overlaps: s.overlaps(), helpers: s.helperOverlaps(), behind: s.behindStall(), table: s.inTheTable(), cot: s.inACot(),
      things: g.things, missing: window.__allThings.filter((id) => !g.things.includes(id)), stall: l.stall, w: l.w, covered: s.screen.covered,
      thelaRight: l.stall.x + l.stall.width + 57 + 24, thelaLeft: l.stall.x + l.stall.width + 57,
      guddu: s.gudduInfo(),
    };
  });
  if (now.missing.length) problems.push(`${name} ${scene}: things missing from the all-items scene: ${now.missing.join(', ')}`);
  if (now.overlaps.length) problems.push(`${name} ${scene}: ${now.overlaps.length} pairs of customers overlapped, e.g. ${JSON.stringify(now.overlaps[0])}`);
  if (now.helpers.length) problems.push(`${name} ${scene}: ${now.helpers.length} helper overlaps, e.g. ${JSON.stringify(now.helpers[0])}`);
  if (now.behind) problems.push(`${name} ${scene}: ${now.behind} people were behind the stall's front line`);
  if (now.table) problems.push(`${name} ${scene}: someone stood in the table (${now.table})`);
  if (now.cot) problems.push(`${name} ${scene}: someone stood in a cot (${now.cot})`);
  if (now.thelaRight > now.w - now.covered + 0.5) problems.push(`${name} ${scene}: Baba's cart is cut off at the right (cart to ${now.thelaRight}, visible to ${now.w - now.covered})`);
  if (width > 600 && !(now.covered > 0)) problems.push(`${name} ${scene}: the 970 scene was staged with the menu card folded (nothing covered)`);
  if (!now.guddu?.serving) problems.push(`${name} ${scene}: Guddu was not serving the customer at standing place 4`);
  // one whole-page picture is both the artefact and the colour source for the mirror check; a second screenshot
  // of the busy all-items canvas takes much longer than the check itself
  const raw = await page.screenshot();
  fs.writeFileSync(`shots/stage-${name}-${scene}.png`, raw);
  const box = await page.locator('#scene').boundingBox();
  const hang = await page.evaluate(() => window.__dhabaStreet.hangCheck());
  const hangNames = hang.map((h) => h.name).sort().join(',');
  if (hangNames !== 'aina') problems.push(`${name} ${scene}: the mirror check could not find a customer at the right end (${hangNames || 'none'})`);
  const cols = await sampleFull(page, raw, box, Object.fromEntries(hang.flatMap((h) => [[`${h.name}Inside`, h.inside], [`${h.name}Item`, h.item]])));
  for (const h of hang) {
    const inside = cols[`${h.name}Inside`], item = cols[`${h.name}Item`], gap = colorGap(inside, item);
    // the overlap is the customer's head if the mirror hangs behind; if the mirror is in front (the old fault), the
    // overlap is the same colour as the mirror above the head
    if (gap < 30) problems.push(`${name} ${scene}: the ${h.name} hangs over the customer at the counter end (overlap ${JSON.stringify(inside)} vs mirror ${JSON.stringify(item)})`);
    console.log(`${name} ${scene} ${h.name}: overlap ${JSON.stringify(inside)}, mirror ${JSON.stringify(item)}, gap ${gap}`);
  }
  // the ambulance and the school van are the first game's size (62x36 and 60x34), not the toy-sized art they once were
  const rides = await page.evaluate(() => ({ rides: window.__dhabaStreet.ridesInfo(), person: window.__dhabaStreet.personSize() }));
  const amb = rides.rides.find((r) => r.ride === 'gaari'), one = rides.person;
  if (!amb) problems.push(`${name} ${scene}: the ambulance ride was not drawn in the all-items picture`);
  else {
    if (one && (amb.drawn.h < one.h * 1.05 || amb.drawn.w < one.w * 2.5)) problems.push(`${name} ${scene}: the ambulance is drawn ${amb.drawn.w.toFixed(1)} x ${amb.drawn.h.toFixed(1)} beside a ${one.w.toFixed(1)} x ${one.h.toFixed(1)} person — too small for a van`);
    if (amb.lane !== 'near') problems.push(`${name} ${scene}: the ambulance should pass in the near lane, not the ${amb.lane} lane`);
    if (amb.drawn.y < now.stall.base + 24) problems.push(`${name} ${scene}: the ambulance top at ${amb.drawn.y.toFixed(1)} is above the waiting feet line ${(now.stall.base + 24).toFixed(1)} and covers the queue`);
    console.log(`${name} ${scene} gaari: drawn ${amb.drawn.w.toFixed(1)}x${amb.drawn.h.toFixed(1)} in ${amb.lane} lane, top ${amb.drawn.y.toFixed(1)}; person ${one ? `${one.w.toFixed(1)}x${one.h.toFixed(1)}` : 'missing'}`);
  }
  console.log(`${name} ${scene}: ${now.things.length} things, ${now.overlaps.length} overlaps, ${now.helpers.length} helper overlaps, ${now.behind} behind, ${now.table} in table, ${now.cot} in cot, cart to ${now.thelaRight.toFixed(1)} of ${(now.w - now.covered).toFixed(1)} visible`);
  return now;
}

for (const [name, width, height, dpr, touch] of sizes.filter(([s]) => !onlySize || s === onlySize)) {
  // ---- 0. All items at once: all 66 things, all works, all cots, all helpers and every decoration kind ----
  // Mir: "thats why i said we need a pipeline catching these issues fix and a review of all existing items".
  // The scenes use the real prop days for seed 2: day 31 is Choti Eid (balloons, goat, free table, flag, bunting and
  // festival goods), day 34 is a mandi day with Shaadi next door (three animals and the shamiana), and day 11 is the
  // petrol price jump (the pump sign).
  const fullScenes = [
    ['everything', 31, { feasts: { day: 31, done: { table: 'yes', flag: 'big' }, pet: true, flags: 1 } }],
    // the mandi and petrol days are the optional second half of the review: `STAGE_ALL=1 npm run stage` or
    // `STAGE_ONLY=mandi npm run stage`. `ready` runs the everything scene; the register covers the rest structurally.
    ...(only === 'mandi' || process.env.STAGE_ALL ? [['mandi', 34, { feasts: { day: 34, done: { table: 'yes', flag: 'big' }, flags: 1 } }]] : []),
    ...(only === 'petrol' || process.env.STAGE_ALL ? [['petrol', 11, {}]] : []),
  ];
  for (const [scene, day, extra] of fullScenes) {
    if (only && only !== scene) continue;
    const page = await open(width, height, dpr, touch);
  await page.evaluate((ids) => { window.__allThings = ids; }, ALL_THINGS);
  await stageFull(page, { day, extra });
  await checkFull(page, { name, width, scene, words: day });
    await page.close();
  }

  // ---- 1. A full queue, someone taking a cup at the left end, and two empty glasses coming back ----
  if (!only || only === 'queue') {
    const page = await open(width, height, dpr, touch);
    await start(page, { seed: 2, day: 40, weather: 'clear', things: ['matka'] });
    // slow the morning first, so the picture gets a frame before the staged people move on
    await clock(page, 'slow', 0.4);
    await page.evaluate(() => {
      const c = window.chaiCheck, g = c.state().game, m = g.morning;
      m.due = []; m.customers = []; delete m.thirsty; m.visits = []; m.trays = []; m.soldOut = null; m.waterId = null; m.time = 40; m.brewing = 999;
      let id = m.nextId;
      const add = (o) => { const row = { id: id++, side: 1, look: 200 + id, woman: false, party: 100 + id, member: 0, takeaway: false, stage: 'waiting', t: 0, place: null, mind: 0, queued: 6, served: false, says: null, ...o }; m.customers.push(row); return row.id; };
      for (let i = 0; i < 6; i++) add({ stage: 'waiting', place: { kind: 'wait', index: i }, side: i < 2 || i === 5 ? -1 : 1, queued: 5 + i });
      const pourer = add({ stage: 'pouring', place: { kind: 'stand', index: 1 }, side: -1, served: false });
      // two people who have finished their chai and are about to bring the empty glass back, near the right end
      const first = add({ stage: 'drinking', place: { kind: 'stand', index: 4 }, side: 1, served: true, t: 12.5 });
      const second = add({ stage: 'drinking', place: { kind: 'stand', index: 5 }, side: 1, served: true, t: 12.5 });
      m.pouringId = pourer; m.nextId = id;
      c.give(0);
      window.__queue = { returners: [first, second], pourer };
    });
    const seenWithGlass = new Set(), putDown = new Set();
    const overlaps = [];
    let behind = 0, table = 0, cot = 0, shot = false, frozen = false;
    const end = Date.now() + 90000;
    while (Date.now() < end) {
      const now = await page.evaluate(() => ({
        overlaps: window.__dhabaStreet.overlaps(), behind: window.__dhabaStreet.behindStall(),
        table: window.__dhabaStreet.inTheTable(), cot: window.__dhabaStreet.inACot(),
        actors: window.__dhabaStreet.actorsInfo(), ids: window.__queue.returners,
      }));
      overlaps.push(...now.overlaps); behind = Math.max(behind, now.behind); table = Math.max(table, now.table); cot = Math.max(cot, now.cot);
      for (const id of now.ids) {
        const a = now.actors.find((x) => x.id === id);
        if (!a) continue;
        if (a.stage === 'leaving' && a.glass) seenWithGlass.add(id);
        if (seenWithGlass.has(id) && !a.glass) putDown.add(id);
      }
      // once both are walking back with the empty glass, stop the morning so the picture can take its time
      if (!frozen && seenWithGlass.size === 2 && now.actors.filter((a) => now.ids.includes(a.id) && a.stage === 'leaving').length === 2) {
        await clock(page, 'freeze'); frozen = true;
        // the morning is stopped, so Hurry only speeds the picture along (the two walks back clear quicker)
        await page.click('[data-do="hurry"]').catch(() => {});
      }
      if (frozen && !shot && now.actors.some((a) => now.ids.includes(a.id) && a.putting > 0 && a.glass)) {
        const still = await page.evaluate(() => ({ overlaps: window.__dhabaStreet.overlaps(), behind: window.__dhabaStreet.behindStall() }));
        overlaps.push(...still.overlaps); behind = Math.max(behind, still.behind);
        await page.screenshot({ path: `shots/stage-${name}-queue.png` });
        shot = true;
      }
      if (putDown.size === now.ids.length && frozen) break;
      await wait(45);
    }
    if (!shot) await page.screenshot({ path: `shots/stage-${name}-queue.png` });
    if (seenWithGlass.size < 2 || putDown.size < 2) problems.push(`${name} queue: the two empty glasses were not both returned in the staged moment (saw ${seenWithGlass.size} with glass, ${putDown.size} put down)`);
    if (overlaps.length) problems.push(`${name} queue: ${overlaps.length} pairs of people overlapped, e.g. ${JSON.stringify(overlaps[0])}`);
    if (behind > 0) problems.push(`${name} queue: ${behind} people were behind the stall's front line`);
    if (table || cot) problems.push(`${name} queue: someone stood in the table (${table}) or a cot (${cot})`);
    console.log(`${name} queue: ${seenWithGlass.size} glasses came back, ${putDown.size} put down, ${overlaps.length} overlaps, ${behind} behind, ${table} in table, ${cot} in cot`);
    await page.close();
  }

  // ---- 2. A hot morning with ice in the matka: the cold-water visitor drinks a glass of water ----
  if (!only || only === 'heat') {
    const page = await open(width, height, dpr, touch);
    await start(page, { seed: 2, day: 32, weather: 'heat', things: ['matka'], ice: 2 });
    const before = await page.evaluate(() => {
      const g = window.chaiCheck.state().game, m = g.morning;
      m.due = []; m.customers = []; // only the cold-water visitors, so the matka is in plain sight
      m.thirsty = (m.thirsty ?? []).slice(0, 1);
      if (m.thirsty[0]) m.thirsty[0].side = -1; // come in from the near side, by the matka
      const at = m.thirsty?.[0]?.at ?? 0;
      m.time = Math.max(0, at - 0.1);
      window.chaiCheck.give(0);
      return { weather: m.weather, ice: m.ice, thirsty: m.thirsty?.length ?? 0, first: at };
    });
    if (before.weather !== 'heat' || before.thirsty < 1 || !(before.ice > 0)) problems.push(`${name} heat: the staged morning is not hot with iced water and thirsty arrivals: ${JSON.stringify(before)}`);
    // the visitor walks in at real speed; once the water stage begins, stop the morning so the picture can catch up
    const startEnd = Date.now() + 15000;
    let drinking = false;
    while (Date.now() < startEnd) {
      if (await page.evaluate(() => !!window.__dhabaStreet.watering())) { await clock(page, 'freeze'); drinking = true; break; }
      await wait(40);
    }
    let seen = null;
    if (!drinking) problems.push(`${name} heat: the cold-water visitor never reached the water stage`);
    else {
      try {
        await page.waitForFunction(() => !!window.__dhabaStreet.watering()?.atMatka, null, { timeout: 45000 });
        // the first sip is due at a fixed moment in the water beat; put the morning clock at it and look at the picture
        await page.evaluate((at) => { const m = window.chaiCheck.state().morning, w = window.__dhabaStreet.watering(); const c = m.customers.find((x) => x.id === w.id); c.t = at; }, MORNING.waterSips[0] + 0.05);
        await page.waitForFunction(() => {
          const w = window.__dhabaStreet.watering();
          return !!w && w.atMatka && w.pose === 'wsip' && !w.tumblerAtMatka;
        }, null, { timeout: 15000 });
        seen = await page.evaluate(() => ({ water: window.__dhabaStreet.watering(), tumblerAtMatka: window.__dhabaStreet.watering()?.tumblerAtMatka, tumblerShown: window.__dhabaStreet.tumblerShown() }));
        await page.screenshot({ path: `shots/stage-${name}-heat.png` });
        await clock(page, 'real');
      } catch (e) {
        problems.push(`${name} heat: nobody was seen drinking water from the steel tumbler at the matka (${e.message.split('\n')[0]})`);
        await page.screenshot({ path: `shots/stage-${name}-heat.png` });
      }
    }
    if (seen && (!seen.water?.atMatka || seen.water?.pose !== 'wsip')) problems.push(`${name} heat: the water drinker was not sipping at the matka: ${JSON.stringify(seen.water)}`);
    if (seen && (seen.tumblerAtMatka !== false || seen.tumblerShown !== false)) problems.push(`${name} heat: the steel tumbler was still on the matka while in a drinker's hand`);
    // finish the water: it is counted, and the tumbler goes back on the pot
    let back = false, drank = 0;
    if (drinking) for (let i = 0; i < 100 && !back; i++) {
      await wait(100);
      const now = await page.evaluate(() => ({ water: window.__dhabaStreet.watering(), drank: window.chaiCheck.state().morning.tally.drank ?? 0, shown: window.__dhabaStreet.tumblerShown() }));
      drank = now.drank;
      back = !now.water && now.drank > 0 && now.shown;
    }
    if (drinking && !back) problems.push(`${name} heat: the water was not finished and counted, or the tumbler did not go back on the matka`);
    if (drinking && !(drank >= 1)) problems.push(`${name} heat: no glass of water was counted`);
    console.log(`${name} heat: ${seen ? `pose ${seen.water?.pose} at matka ${seen.water?.atMatka}, tumbler at matka ${seen.tumblerAtMatka}` : 'no water seen'}, drank ${drank}, tumbler back ${back}`);
    await page.close();
  }

  // ---- 3. A customer at the right counter end under every roof: thatch, tin and the brick room's tin roof ----
  // two people sit on the wooden bench, on it and not in it, and it is put away in rain
  if (!only || only === 'bench') {
    const page = await open(width, height, dpr, touch);
    await start(page, { seed: 4, day: 10, weather: 'clear', things: ['slate', 'garland', 'matka', 'bench'], extra: { served: 160, stars: 1 } });
    let seen = 0, inside = 0, crowded = 0, shot = false;
    for (let i = 0; i < 140; i++) {
      await page.waitForTimeout(250);
      const now = await page.evaluate(() => ({ sit: window.chaiCheck.sitting(), inside: window.chaiCheck.inACot() + window.chaiCheck.inTheTable(), over: window.__dhabaStreet.overlaps().length, phase: window.chaiCheck.state().phase }));
      if (now.phase !== 'open') break;
      seen = Math.max(seen, now.sit); inside += now.inside; crowded += now.over;
      if (now.sit === 2 && !shot) { shot = true; await page.screenshot({ path: `shots/stage-${name}-bench.png` }); }
    }
    if (seen !== 2) problems.push(`${name} bench: ${seen} people sat on it at once, not two`);
    if (inside) problems.push(`${name} bench: someone walked through a seat or the table`);
    if (crowded) problems.push(`${name} bench: people stood on one another`);
    await page.evaluate(() => { window.chaiCheck.state().game.phase = 'before'; window.chaiCheck.state().game.morning = null; window.chaiCheck.day(11, 'rain'); });
    await page.waitForTimeout(500);
    await page.screenshot({ path: `shots/stage-${name}-bench-rain.png` });
    console.log(`${name} bench: ${seen} sat at once, ${inside} walked through it, ${crowded} overlaps`);
    await page.close();
  }

  if (!only || only === 'roof') {
    for (const [roof, suffix] of [['chhappar', ''], ['tin', '-tin'], ['pakka', '-pakka']]) {
      const page = await open(width, height, dpr, touch);
      await start(page, { seed: 2, day: 40, weather: 'clear', things: [roof, 'matka'] });
      await clock(page, 'freeze');
      await page.evaluate(() => {
        const c = window.chaiCheck, m = c.state().game.morning;
        m.due = []; m.customers = []; delete m.thirsty; delete m.ice; m.visits = []; m.trays = []; m.soldOut = null; m.waterId = null; m.time = 40; m.brewing = 999;
        m.pouringId = 207;
        m.customers.push({ id: 207, side: 1, look: 207, woman: false, party: 207, member: 0, takeaway: false, stage: 'pouring', t: 1, place: { kind: 'stand', index: 4 }, mind: 0, queued: 5, served: false, says: null });
        m.nextId = 208;
        c.give(0);
      });
      await page.waitForFunction(() => !!window.__dhabaStreet.roofCheck(), null, { timeout: 15000 }).catch(() => {});
      const info = await page.evaluate(() => window.__dhabaStreet.roofCheck());
      if (!info) problems.push(`${name} roof ${roof}: nobody was drawn at the right counter end`);
      else {
        const cols = await sample(page, Object.fromEntries(info.posts.flatMap((p) => [[`${p.name}Above`, p.above], [`${p.name}Inside`, p.inside], [`${p.name}Aside`, p.aside]])));
        await page.screenshot({ path: `shots/stage-${name}-roof${suffix}.png` });
        for (const p of info.posts) {
          const above = cols[`${p.name}Above`], inside = cols[`${p.name}Inside`], aside = cols[`${p.name}Aside`];
          const postGap = colorGap(above, aside), bodyGap = colorGap(inside, above);
          if (postGap < 18) problems.push(`${name} roof ${roof}: the ${p.name} post does not stand out from the background (${JSON.stringify({ above, aside })})`);
          if (bodyGap < 25) problems.push(`${name} roof ${roof}: the ${p.name} post is drawn over the customer at the right end (body ${JSON.stringify(inside)} vs post ${JSON.stringify(above)})`);
          console.log(`${name} roof${suffix} ${p.name}: post ${JSON.stringify(above)}, inside ${JSON.stringify(inside)}, beside ${JSON.stringify(aside)}, body gap ${bodyGap}`);
        }
      }
      await page.close();
    }
  }

  // ---- 4. The train passing: it runs behind the electricity poles, not over them ----
  if (!only || only === 'train') {
    const page = await open(width, height, dpr, touch);
    await start(page, { seed: 2, day: 40, weather: 'clear' });
    const w = await page.evaluate(() => window.__dhabaStreet.place.w);
    const poleX = poleXs(w)[0];
    const k = trainKForPole(w, poleX);
    if (trainAt(k) === null) problems.push(`${name} train: the chosen moment ${k} is not in a train run`);
    await clock(page, 'freeze');
    await page.evaluate((k) => {
      const g = window.chaiCheck.state().game, m = g.morning;
      m.due = []; delete m.thirsty; delete m.ice; m.visits = []; m.trays = []; m.customers = []; m.soldOut = null;
      m.time = k * (m.seconds ?? 300);
      window.chaiCheck.give(0);
    }, k);
    await page.waitForTimeout(500);
    const info = await page.evaluate(() => window.__dhabaStreet.trainCheck());
    if (!info) problems.push(`${name} train: the train was not running at the staged moment`);
    else {
      const cols = await sample(page, { above: info.above, band: info.band, aside: info.aside });
      await page.screenshot({ path: `shots/stage-${name}-train.png` });
      if (!(info.depth.train < info.depth.near)) problems.push(`${name} train: train depth ${info.depth.train} is not under the poles ${info.depth.near}`);
      const bandGap = colorGap(cols.band, cols.above), poleGap = colorGap(cols.above, cols.aside);
      if (poleGap < 18) problems.push(`${name} train: the sample at the pole does not stand out from the field beside it (${JSON.stringify(cols)})`);
      if (bandGap > 35) problems.push(`${name} train: the train is drawn over the pole at y ${info.band.y}: band ${JSON.stringify(cols.band)} vs pole ${JSON.stringify(cols.above)}`);
      console.log(`${name} train: pole x ${info.poleX.toFixed(1)}, pole ${JSON.stringify(cols.above)}, beside ${JSON.stringify(cols.aside)}, train band ${JSON.stringify(cols.band)}, gap ${bandGap}`);
    }
    await page.close();
  }

  // ---- 5. The town's rides: the school van and the ambulance at the first game's size, in their own lanes ----
  if (!only || only === 'rides') {
    const page = await open(width, height, dpr, touch);
    await start(page, { seed: 2, day: 39, weather: 'clear', extra: { works: { done: { van: { day: 1, by: 'dada' }, gaari: { day: 1, by: 'dada' } } } } });
    await clock(page, 'freeze');
    await page.evaluate(() => {
      const c = window.chaiCheck, m = c.state().game.morning;
      // later in the morning, past the first azan, so its toast does not stand over the road in the picture
      m.due = []; m.customers = []; delete m.thirsty; delete m.ice; m.visits = []; m.trays = []; m.soldOut = null; m.waterId = null; m.time = 80; m.brewing = 999;
      c.give(0);
    });
    await page.waitForTimeout(400);
    await page.evaluate(() => {
      const s = window.__dhabaStreet, l = s.place;
      s.stageRides([{ ride: 'van', x: Math.max(2, l.stall.x - 64) }, { ride: 'gaari', x: Math.max(4, l.stone.x + 16 - 122) }]);
    });
    await page.waitForTimeout(700);
    await page.screenshot({ path: `shots/stage-${name}-rides.png` });
    const info = await page.evaluate(() => {
      const s = window.__dhabaStreet, l = s.place;
      return { rides: s.ridesInfo(), person: s.personSize(), place: { base: l.stall.base, road: l.road, far: l.farLane, near: l.nearLane } };
    });
    const van = info.rides.find((r) => r.ride === 'van');
    const amb = info.rides.find((r) => r.ride === 'gaari');
    if (!info.person) problems.push(`${name} rides: no person at the stall to compare the rides with`);
    else {
      for (const [label, r, least] of [['school van', van, 0.95], ['ambulance', amb, 1.05]]) {
        if (!r) problems.push(`${name} rides: the ${label} was not drawn`);
        else if (r.drawn.h < info.person.h * least || r.drawn.w < info.person.w * 2.5) problems.push(`${name} rides: the ${label} is drawn ${r.drawn.w.toFixed(1)} x ${r.drawn.h.toFixed(1)} beside a ${info.person.w.toFixed(1)} x ${info.person.h.toFixed(1)} person — too small for a vehicle`);
      }
    }
    if (van && van.lane !== 'far') problems.push(`${name} rides: the school van should pass in the far lane, not the ${van.lane} lane`);
    if (amb) {
      if (amb.lane !== 'near') problems.push(`${name} rides: the ambulance should pass in the near lane, not the ${amb.lane} lane`);
      if (amb.drawn.y < info.place.base + 24) problems.push(`${name} rides: the ambulance top at ${amb.drawn.y.toFixed(1)} is above the waiting feet line ${(info.place.base + 24).toFixed(1)} and covers the queue`);
    }
    console.log(`${name} rides: van ${van ? `${van.drawn.w.toFixed(1)}x${van.drawn.h.toFixed(1)} in ${van.lane}` : 'missing'}, gaari ${amb ? `${amb.drawn.w.toFixed(1)}x${amb.drawn.h.toFixed(1)} in ${amb.lane}` : 'missing'}, person ${info.person ? `${info.person.w.toFixed(1)}x${info.person.h.toFixed(1)}` : 'missing'}`);
    await page.close();
  }
}
await browser.close();
server.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('No errors.');
