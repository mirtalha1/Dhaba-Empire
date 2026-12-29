// Stages four moments of the real game in a browser and checks the picture faults that slipped through before:
// a full queue with empty glasses coming back, hot-day water at the matka, the train passing the poles, and a
// customer at the counter under the roof posts.
// Run after `npm run build`. Uses the same cached Chromium as the other tools and adds nothing to install.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { launch } from './browser.mjs';
import { trainAt, trainKForPole } from '../src/views/daylight.ts';
import { poleXs } from '../src/views/paint/fine/ground.ts';
import { MORNING } from '../src/content/economy.ts';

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
async function start(page, { seed, day, weather, things = [], ice = 0 }) {
  await page.evaluate(({ seed, day, weather, things, ice }) => {
    const c = window.chaiCheck, g = c.state().game;
    Object.assign(g, {
      seed, day, phase: 'before', cash: 500000, stars: 5, served: 5000, things: [...things], since: [0, 0], steps: [],
      morning: null, report: null, away: null, city: undefined, settings: { recipe: [3, 3, 3], price: 55 },
      shelf: { milk: 400, patti: 400, sugar: 400, gur: 0 },
    });
    if (ice) g.ice = ice; else delete g.ice;
    c.day(day, weather);
    c.give(0);
  }, { seed, day, weather, things, ice });
  await page.waitForTimeout(350);
  await page.click('[data-tab="today"]');
  await page.waitForTimeout(200);
  await page.click('[data-do="open"]');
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
  const raw = await page.locator('#scene').screenshot();
  const sceneW = await page.evaluate(() => document.getElementById('scene').getBoundingClientRect().width);
  return page.evaluate(async ({ b64, points, sceneW }) => {
    const image = new Image();
    image.src = `data:image/png;base64,${b64}`;
    await image.decode();
    const c = document.createElement('canvas');
    c.width = image.width; c.height = image.height;
    const x = c.getContext('2d');
    x.drawImage(image, 0, 0);
    const scale = image.width / sceneW;
    const mean = (p) => {
      const cx = Math.round(p.x * scale), cy = Math.round(p.y * scale);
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
  }, { b64: raw.toString('base64'), points, sceneW });
}

for (const [name, width, height, dpr, touch] of sizes.filter(([s]) => !onlySize || s === onlySize)) {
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

  // ---- 3. A customer at the right counter end under the thatch roof: the roof posts stand behind them ----
  if (!only || only === 'roof') {
    const page = await open(width, height, dpr, touch);
    await start(page, { seed: 2, day: 40, weather: 'clear', things: ['chhappar', 'matka'] });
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
    if (!info) problems.push(`${name} roof: nobody was drawn at the right counter end`);
    else {
      const cols = await sample(page, Object.fromEntries(info.posts.flatMap((p) => [[`${p.name}Above`, p.above], [`${p.name}Inside`, p.inside], [`${p.name}Aside`, p.aside]])));
      await page.screenshot({ path: `shots/stage-${name}-roof.png` });
      for (const p of info.posts) {
        const above = cols[`${p.name}Above`], inside = cols[`${p.name}Inside`], aside = cols[`${p.name}Aside`];
        const postGap = colorGap(above, aside), bodyGap = colorGap(inside, above);
        if (postGap < 18) problems.push(`${name} roof: the ${p.name} post does not stand out from the background (${JSON.stringify({ above, aside })})`);
        if (bodyGap < 25) problems.push(`${name} roof: the ${p.name} post is drawn over the customer at the right end (body ${JSON.stringify(inside)} vs post ${JSON.stringify(above)})`);
        console.log(`${name} roof ${p.name}: post ${JSON.stringify(above)}, inside ${JSON.stringify(inside)}, beside ${JSON.stringify(aside)}, body gap ${bodyGap}`);
      }
    }
    await page.close();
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
}
await browser.close();
server.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('No errors.');
