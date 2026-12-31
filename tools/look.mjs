// Plays the built game in a browser at phone and computer sizes, takes pictures into shots/ and fails on any error.
// Run after `npm run build`. PLAYWRIGHT and CHROME can point at the installed copies.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { flicker } from './flicker.mjs';
import { launch } from './browser.mjs';

const root = path.resolve('dist');
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
const server = http.createServer((q, r) => {
  const file = path.join(root, path.normalize(q.url.split('?')[0] === '/' ? '/index.html' : q.url.split('?')[0]));
  fs.readFile(file, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); r.end(e ? '' : d); });
});
await new Promise((done) => server.listen(0, done));
const browser = await launch();
fs.mkdirSync('shots', { recursive: true });
const problems = [];
const sizes = { phone: [390, 760, 3], small: [320, 560, 2], wide: [1366, 700, 1] };
const only = process.env.LOOK_ONLY;

for (const [name, [width, height, dpr]] of Object.entries(sizes).filter(([name]) => !only || name === only)) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: dpr, hasTouch: name !== 'wide' });
  page.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404') && !m.text().includes('ERR_')) problems.push(`${name}: ${m.text()}`); });
  await page.goto(`http://127.0.0.1:${server.address().port}/?check`);
  await page.waitForTimeout(2500);
  const shot = (s) => page.screenshot({ path: `shots/${name}-${s}.png` });
  const fits = async (s) => {
    const bad = await page.evaluate(() => {
      const panel = document.getElementById('panel'), dock = document.getElementById('dock');
      const scene = document.getElementById('scene').getBoundingClientRect(), canvas = document.querySelector('#game canvas').getBoundingClientRect();
      const short = canvas.width < scene.width - 0.5 || canvas.height < scene.height - 0.5 ? [`the picture is ${canvas.width}x${canvas.height} in a ${scene.width}x${scene.height} space`] : [];
      // the main button must be on screen; the others may be a scroll away, but never off to the side
      const scrolls = panel.scrollHeight > panel.clientHeight && getComputedStyle(panel).overflowY === 'auto';
      return short.concat([...dock.querySelectorAll('button')].filter((b) => { const r = b.getBoundingClientRect(); return r.right > innerWidth + 1 || (r.bottom > innerHeight + 1 && (b.classList.contains('go') || !panel.contains(b) || !scrolls)); }).map((b) => `off screen: ${b.getAttribute('aria-label') || b.textContent}`));
    });
    if (bad.length) problems.push(`${name} ${s}: ${bad.join(', ')}`);
  };
  await shot('1-before');
  await fits('before');
  // on a computer the menus lie over the picture: the stall and everyone at it stay clear of them
  const clear = async (s) => {
    if (name !== 'wide') return;
    const r = await page.evaluate(() => ({ ...window.chaiCheck.reach(), card: document.getElementById('dock').getBoundingClientRect().left }));
    if (r.left < 0 || r.right > r.card) problems.push(`${name} ${s}: the stall or its line is under the card: ${JSON.stringify(r)}`);
  };
  await clear('before');
  // a laptop window shared with something else is narrower than the screen it is on
  if (name === 'wide') {
    for (const [wide, tall] of [[970, 640], [830, 560]]) {
      await page.setViewportSize({ width: wide, height: tall });
      await page.waitForTimeout(1200);
      await shot(`1-window-${wide}`);
      await clear(`at ${wide} wide`);
      await fits(`at ${wide} wide`);
    }
    await page.setViewportSize({ width: 1366, height: 700 });
    await page.waitForTimeout(1200);
  }
  // while the stall is open the picture has the screen: all of its width on a computer, most of its height on a phone
  const room = async (s) => {
    const r = await page.evaluate(() => {
      const scene = document.getElementById('scene').getBoundingClientRect(), panel = document.getElementById('panel').getBoundingClientRect();
      return { across: scene.width / innerWidth, down: scene.height / innerHeight, card: (panel.width * panel.height) / (innerWidth * innerHeight) };
    });
    if (name === 'wide' ? r.across < 0.99 || r.card > 0.15 : r.down < 0.5) problems.push(`${name} ${s}: the picture has too little room while the stall is open: ${JSON.stringify(r)}`);
  };
  /** The colour of the sky and of the whole picture, each averaged, to see that the day really does pass. */
  const tone = async () => {
    // the card lies over the picture on a computer and grows with whatever turns up, so it is left out of the measure
    const card = await page.addStyleTag({ content: '#panel { visibility: hidden }' });
    const shot = (await page.locator('#scene').screenshot()).toString('base64');
    await card.evaluate((el) => el.remove());
    return page.evaluate(async (data) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const c = document.createElement('canvas');
      c.width = image.width; c.height = image.height;
      const x = c.getContext('2d');
      x.drawImage(image, 0, 0);
      const mean = (tall) => { const d = x.getImageData(0, 0, c.width, Math.max(1, Math.round(c.height * tall))).data; const sum = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) sum[j] += d[i + j]; return sum.map((v) => v / (d.length / 4)); };
      return { sky: mean(0.2), all: mean(1) };
    }, shot);
  };
  // tap the way a player would
  await page.click('[data-do="plan.price"]');
  await page.click('[data-do="market"]');
  await page.waitForTimeout(600);
  await shot('1b-market');
  await fits('market');
  if ((await page.locator('#panel canvas[data-copy^="market"]').count()) !== 1) problems.push(`${name}: the market has no picture`);
  await page.click('[data-buy="milk.1"]');
  await page.click('[data-buy="milk.-1"]');
  await page.waitForTimeout(600);
  await shot('1c-stocked');
  await page.click('[data-tab="today"]');
  await page.waitForTimeout(600);
  // the four tabs: the menus keep one height, so the picture does not jump from one to the next
  const tall = () => page.evaluate(() => document.getElementById('scene').getBoundingClientRect().height);
  const before = await tall();
  for (const tab of ['stock', 'grow', 'goal', 'today']) {
    await page.click(`[data-tab="${tab}"]`);
    await page.waitForTimeout(700);
    await shot(`1e-tab-${tab}`);
    await fits(`tab ${tab}`);
    if (name !== 'wide' && Math.abs((await tall()) - before) > 1) problems.push(`${name}: the picture changes size on the ${tab} tab`);
    if ((await page.getAttribute(`[data-tab="${tab}"]`, 'aria-current')) !== 'true') problems.push(`${name}: the ${tab} tab is not marked`);
  }
  // on a computer the card folds away to its tabs, and opens again
  if (name === 'wide') {
    for (const shown of [false, true]) {
      await page.click('[data-tab="today"]');
      await page.waitForTimeout(700);
      if ((await page.locator('#panel').isVisible()) !== shown) problems.push(`${name}: the card did not ${shown ? 'open' : 'fold'}`);
      if (!shown) await shot('1f-folded');
    }
  }
  await page.click('[data-do="shelf"]');
  await page.waitForTimeout(700);
  await shot('1d-shelf');
  if ((await page.locator('#zoom canvas[data-copy="shelf"]').count()) !== 1) problems.push(`${name}: the shelf did not come up close`);
  await page.click('[data-do="zoom-close"]');
  await page.waitForTimeout(700);
  await page.click('[data-do="plan.recipe"]');
  await page.click('[data-cup="1.4"]');
  const columns = await page.evaluate(() => [...document.querySelectorAll('#panel .steps.cup > .rec > .pips, #panel .steps.cup > .pot > div')].map((e) => Math.round(e.getBoundingClientRect().left)));
  if (new Set(columns).size > 1) problems.push(`${name}: the recipe rows do not line up: ${columns}`);
  await page.click('[data-do="plan.price"]');
  await page.click('[data-price="1"]');
  await page.click('[data-do="plan.recipe"]');
  if (!(await page.locator('#panel .goal').isVisible())) problems.push(`${name}: the day’s goal is not shown before opening`);
  await page.click('[data-do="open"]');
  // the first day is two minutes; this walk looks at so much that it is given five
  await page.evaluate(() => { const m = window.chaiCheck.state().morning; m.seconds = 300; for (const a of m.due) a.at *= 2.5; for (const v of m.visits) { v.at *= 2.5; v.until *= 2.5; } });
  await page.waitForTimeout(9000);
  await shot('2-first-customers');
  await room('open');
  const dawn = await tone();
  // a quiet hour can be hurried
  const time = () => page.evaluate(() => window.chaiCheck.state().morning.time);
  await page.click('[data-do="hurry"]');
  const slow = await time();
  await page.waitForTimeout(3000);
  const ran = (await time()) - slow;
  if (ran < 6) problems.push(`${name}: hurried, three seconds ran only ${ran.toFixed(1)}`);
  await page.click('[data-do="hurry"]');
  await page.evaluate(() => window.chaiCheck.skip(45));
  // watched all through a busy stretch: nobody's way goes through the table or behind it
  let through = 0;
  let stacked = 0;
  for (let i = 0; i < 70; i++) { await page.waitForTimeout(100); through = Math.max(through, await page.evaluate(() => window.chaiCheck.inTheTable())); stacked = Math.max(stacked, await page.evaluate(() => window.chaiCheck.crowding())); }
  if (stacked) problems.push(`${name}: ${stacked} pairs stood on top of one another`);
  if (through) problems.push(`${name}: ${through} walked through the table`);
  await shot('3-busy');
  await fits('busy');
  await clear('busy');
  // a choice walks up to the counter, and slows a hurried day
  // on a slow machine the choice can be up already, and hurrying past one already seen is the player's own doing
  const already = await page.evaluate(() => { const up = !!document.querySelector('.note.choice'); if (!up) document.querySelector('[data-do="hurry"]')?.click(); return up; });
  await page.evaluate(() => { const m = window.chaiCheck.state().morning; window.chaiCheck.skip(Math.max(0, m.visits[0].at - m.time + 1) / 3); });
  await page.waitForTimeout(900);
  if (!(await page.locator('.note.choice').isVisible())) problems.push(`${name}: the first choice did not come up`);
  else {
    await shot('3-choice');
    await fits('choice');
    if (!already && (await page.textContent('[data-do="hurry"]')) !== 'Hurry ▸▸') problems.push(`${name}: a choice did not slow the hurried day`);
    await page.click('[data-do="say-yes"]');
    await page.waitForTimeout(700);
    if ((await page.locator('.note.choice').count()) || !(await page.locator('#toast').isVisible())) problems.push(`${name}: the answer did not say what came of it`);
  }
  // a customer can be spoken to
  // the day has lulls longer than a check should sit through, so the clock is moved on until someone is there
  let who = await page.evaluate(() => window.chaiCheck.someone());
  for (let i = 0; !who && i < 60; i++) {
    await page.evaluate(() => window.chaiCheck.skip(1));
    await page.waitForTimeout(500);
    who = await page.evaluate(() => window.chaiCheck.someone());
  }
  if (!who) problems.push(`${name}: nobody at the stall could be tapped`);
  else {
    // whoever is picked may walk on before the tap lands, so it gets three goes
    let spoke = false;
    for (let go = 0; go < 3 && !spoke; go++) {
      if (go) who = (await page.evaluate(() => window.chaiCheck.someone())) ?? who;
      const before = await page.evaluate(() => JSON.stringify(window.chaiCheck.state().morning.customers.map((c) => c.says)));
      await (name === 'wide' ? page.mouse.click(who.x, who.y) : page.touchscreen.tap(who.x, who.y));
      spoke = before !== await page.evaluate(() => JSON.stringify(window.chaiCheck.state().morning.customers.map((c) => c.says)));
      if (!spoke) await page.waitForTimeout(700);
    }
    if (!spoke) problems.push(`${name}: a tapped customer said nothing`);
    await page.waitForTimeout(700);
  }
  // the market can be reached while the stall is open, and what is bought goes on the shelf
  const milk = () => page.evaluate(() => window.chaiCheck.state().morning.shelf.milk);
  await page.click('[data-tab="stock"]');
  await page.click('[data-do="stock.market"]');
  await page.waitForTimeout(700);
  const had = await milk();
  await page.click('[data-buy="milk.1"]');
  await page.waitForTimeout(700);
  await shot('3-busy-market');
  await fits('open market');
  if ((await milk()) <= had) problems.push(`${name}: milk bought while open did not reach the shelf`);
  await page.click('[data-tab="today"]');
  await page.waitForTimeout(700);
  // the sky is not the stall, the table is; a second tap on the picture steps back
  const near = () => page.getAttribute('#closer', 'aria-pressed');
  const tap = async (at) => { await (name === 'wide' ? page.mouse.click(at.x, at.y) : page.touchscreen.tap(at.x, at.y)); await page.waitForTimeout(700); };
  const stallAt = () => page.evaluate(() => window.chaiCheck.stallAt());
  // people standing at the table would take the taps that are meant for it
  await page.evaluate(() => { const m = window.chaiCheck.state().morning; window.held = [m.customers.splice(0), m.due.splice(0)]; });
  await page.waitForTimeout(600);
  const table = await stallAt();
  await tap({ x: 30, y: table.y - 110 });
  if ((await near()) !== 'false') problems.push(`${name}: a tap on the sky came closer`);
  await tap(table);
  if ((await near()) !== 'true') problems.push(`${name}: a tap on the stall did not come closer`);
  await tap(await stallAt());
  if ((await near()) !== 'false') problems.push(`${name}: a second tap did not step back`);
  // the milestone can be looked at too
  await tap(await page.evaluate(() => window.chaiCheck.stoneAt()));
  if ((await near()) !== 'true') problems.push(`${name}: a tap on the milestone did not come closer`);
  await page.waitForTimeout(1500);
  await shot('3a-stone');
  await fits('stone');
  await tap(await page.evaluate(() => window.chaiCheck.stoneAt()));
  if ((await near()) !== 'false') problems.push(`${name}: a second tap did not step back from the milestone`);
  await tap(table);
  await shot('3b-closer');
  await fits('closer');
  // close up, the one behind the stall has something to say
  await tap(await page.evaluate(() => window.chaiCheck.keeperAt()));
  if (!(await page.locator('#toast').isVisible()) || (await near()) !== 'true') problems.push(`${name}: tapping yourself did not get a line`);
  await page.evaluate(() => { const m = window.chaiCheck.state().morning; m.customers.push(...window.held[0]); m.due.push(...window.held[1]); });
  for (const weather of ['fog', 'rain']) {
    await page.evaluate((w) => window.chaiCheck.day(3, w), weather);
    await page.waitForTimeout(2500);
    await shot(`3c-closer-${weather}`);
  }
  // nobody sits on a wet charpai
  await page.evaluate(() => { window.chaiCheck.state().game.things.push('charpai', 'charpai2'); window.chaiCheck.day(3, 'rain'); window.chaiCheck.skip(8); });
  await page.waitForTimeout(3000);
  // a redraw in those seconds puts the day's own weather back, so ask for rain once more before counting
  await page.evaluate(() => window.chaiCheck.day(3, 'rain'));
  await page.waitForTimeout(300);
  const wet = await page.evaluate(() => window.chaiCheck.sitting());
  if (wet) problems.push(`${name}: ${wet} sitting out in the rain`);
  await page.evaluate(() => { const things = window.chaiCheck.state().game.things; things.splice(things.indexOf('charpai'), 1); things.splice(things.indexOf('charpai2'), 1); window.chaiCheck.day(3, 'rain'); });
  await page.click('#closer');
  await page.waitForTimeout(2500);
  await shot('3d-rain');
  await page.evaluate(() => window.chaiCheck.day(1, 'clear'));
  await page.click('[data-do="change"]');
  await page.click('[data-cup="1.1"]');
  const filled = await page.locator('.pips button.on[data-cup^="1."]').count();
  if (filled !== 1) problems.push(`${name}: one bar of patti shows as ${filled}`);
  await page.waitForTimeout(8000);
  await shot('4-changing');
  await fits('changing');
  await page.click('[data-do="done-changing"]');
  // one o'clock, even when the busy checks before this have carried the morning past it
  await page.evaluate(() => {
    const c = window.chaiCheck, m = c.state().morning, at = m.seconds * 0.54;
    if (m.time > at) m.time = at; else c.skip(at - m.time);
  });
  await page.waitForTimeout(1500);
  await shot('4b-one-oclock');
  const noon = await tone();
  await page.evaluate(() => window.chaiCheck.skip(320));
  await page.waitForTimeout(800);
  await shot('5-done');
  // dawn and sunset are cousins; it is the middle of the day that must look unlike both
  const dusk = await tone(), apart = (a, b) => Math.round(Math.hypot(...a.map((v, i) => v - b[i])));
  for (const [when, other] of [['dawn', dawn], ['sunset', dusk]]) {
    // the wide picture shows more fields across its top fifth, so its sky moves less in the average
    if (apart(noon.sky, other.sky) < (name === 'wide' ? 55 : 70) || apart(noon.all, other.all) < 50) problems.push(`${name}: one o’clock and ${when} look too alike: sky ${apart(noon.sky, other.sky)}, all ${apart(noon.all, other.all)}`);
    console.log(name, when, 'to one o’clock: sky', apart(noon.sky, other.sky), 'all', apart(noon.all, other.all));
  }
  await fits('done');
  const s = await page.evaluate(() => window.chaiCheck.state());
  const r = s.game.report;
  if (s.phase !== 'done' || s.stall.cash !== r.after || r.before - r.bought + r.took + r.tips + (r.reward ?? 0) + (r.other ?? 0) + (r.repaid ?? 0) - (r.power ?? 0) - (r.wire ?? 0) + (r.rusks ?? 0) + (r.pakora ?? 0) + (r.lassi ?? 0) + (r.pink ?? 0) + (r.naan ?? 0) + (r.baba ?? 0) + Object.values(r.sides ?? {}).reduce((a, v) => a + v, 0) - r.gas - (r.spice ?? 0) - r.lent !== r.after || r.before !== 1500) problems.push(`${name}: money does not add up: ${JSON.stringify(r)}`);
  await page.click('[data-do="next"]');
  await page.waitForTimeout(800);
  await shot('6-next');
  // close it and come back: the same stall, on the same morning
  await page.reload();
  await page.waitForTimeout(6000);
  const again = await page.evaluate(() => window.chaiCheck.state().stall);
  if (again.day !== 2 || again.cash !== r.after) problems.push(`${name}: the stall was not kept: ${JSON.stringify(again)}`);
  // six hours later
  await page.evaluate(() => {
    const g = JSON.parse(localStorage.getItem('chai-dhaba-2'));
    g.seen -= 6 * 3600 * 1000;
    g.saves += 5;
    dispatchEvent(new StorageEvent('storage', { key: 'chai-dhaba-2', newValue: JSON.stringify(g) }));
  });
  await page.waitForTimeout(1500);
  await shot('7-away');
  await fits('away');
  const back = await page.evaluate(() => window.chaiCheck.state());
  if (back.stall.day !== 2 || !back.game.away || back.stall.cash !== r.after + back.game.away.share) problems.push(`${name}: time away went wrong: ${JSON.stringify(back.game.away)}`);
  await page.click('[data-do="thanks"]');
  // a new small thing each morning: here all of them at once, bought one tap at a time
  // by this morning a real stall has sold enough cups for every step of the first chapter to have come
  await page.evaluate(() => {
    window.chaiCheck.day(31, 'clear');
    const g = window.chaiCheck.state().game;
    g.served = 600;
    delete g.steps;
    window.chaiCheck.give(60000);
  });
  await page.waitForTimeout(600);
  await shot('8-things-for-sale');
  await fits('things for sale');
  // for the saving row the box holds a little less than Bashir asks
  await page.evaluate(() => { const g = window.chaiCheck.state().game; g.cash = 500; window.chaiCheck.give(0); });
  // the shop: every group fits, everything has a picture, and what is picked to save for is kept on the morning screen
  await page.click('[data-tab="grow"]');
  await page.click('[data-group="helpers"]');
  await page.click('[data-save="bashir"]');
  await page.click('[data-tab="today"]');
  await page.waitForTimeout(600);
  if (!(await page.locator('.saving').count())) problems.push(`${name}: what is being saved for is not on the morning screen`);
  await shot('8a-saving');
  await page.click('.saving');
  await page.waitForTimeout(600);
  await page.click('[data-save=""]');
  await page.evaluate(() => window.chaiCheck.give(60000));
  await page.waitForTimeout(600);
  // building first: some things wait for a roof, and the samose for Nasreen Apa
  for (const group of ['decor', 'building', 'stall', 'comfort', 'helpers', 'kitchen']) {
    await page.click(`[data-group="${group}"]`);
    await page.waitForTimeout(1200);
    await shot(`8b-shop-${group}`);
    await fits(`shop ${group}`);
    const blank = await page.evaluate(() => [...document.querySelectorAll('canvas[data-ware].unseen')].map((c) => c.dataset.ware));
    if (blank.length) problems.push(`${name}: nothing to see of ${blank.join()}`);
    if (group === 'decor') {
      // tried on: it stands on the stall, seen close, and nothing is paid
      const cash = await page.evaluate(() => window.chaiCheck.state().stall.cash);
      await page.locator('[data-try]').first().click();
      await page.waitForTimeout(1500);
      await shot('8c-tried-on');
      if ((await page.getAttribute('#closer', 'aria-pressed')) !== 'true') problems.push(`${name}: trying a thing on did not come closer`);
      await page.locator('.ware.tried [data-try]').click();
      await page.waitForTimeout(600);
      if ((await page.evaluate(() => window.chaiCheck.state().stall.cash)) !== cash) problems.push(`${name}: trying a thing on cost money`);
      if (await page.locator('[data-try="calendar"]').count()) {
        await page.locator('[data-try="calendar"]').click();
        await page.waitForTimeout(1200);
        await shot('8c-tried-calendar');
        if ((await page.getAttribute('#closer', 'aria-pressed')) !== 'true') problems.push(`${name}: trying the calendar did not look at the stall`);
        await page.locator('.ware.tried [data-try]').click();
        await page.waitForTimeout(400);
      }
      continue;
    }
    {
      const far = group === 'building' ? ['parking'] : group === 'stall' ? ['billboard'] : [];
      for (const id of far) {
        if (!(await page.locator(`[data-try="${id}"]`).count())) continue;
        await page.locator(`[data-try="${id}"]`).click();
        await page.waitForTimeout(900);
        if ((await page.getAttribute('#closer', 'aria-pressed')) !== 'false') problems.push(`${name}: trying ${id} did not stay on the road view`);
        await shot(`8c-tried-${id}`);
        await page.locator('.ware.tried [data-try]').click();
        await page.waitForTimeout(400);
      }
    }
    for (let i = 0; i < 31 && (await page.locator('.ware [data-thing]').count()); i++) {
      await page.locator('.ware [data-thing]').first().click();
      await page.waitForTimeout(650);
    }
  }
  await page.click('[data-tab="today"]');
  await page.waitForTimeout(600);
  const has = await page.evaluate(() => window.chaiCheck.state().stall.things);
  if (has.length !== 41) problems.push(`${name}: not everything could be bought: ${has.join()}`);
  await page.waitForTimeout(1500);
  await page.click('[data-do="plan.recipe"]');
  await page.click('[data-masala="adrak"]');
  await shot('9-things');
  await page.click('#closer');
  await page.waitForTimeout(2500);
  await shot('9b-things-closer');
  await page.evaluate(() => window.chaiCheck.day(31, 'rain'));
  await page.waitForTimeout(2500);
  await shot('9c-things-rain');
  await page.click('#closer');
  await page.evaluate(() => window.chaiCheck.day(31, 'clear'));
  await page.click('[data-do="plan.price"]');
  await page.click('[data-do="market"]');
  await page.waitForTimeout(600);
  await page.click('[data-tab="today"]');
  await page.waitForTimeout(600);
  await page.click('[data-do="open"]');
  await page.evaluate(() => window.chaiCheck.skip(30));
  // nobody's way goes through a cot
  let cots = 0;
  let piled = 0;
  for (let i = 0; i < 100; i++) { await page.waitForTimeout(100); cots = Math.max(cots, await page.evaluate(() => window.chaiCheck.inACot() + window.chaiCheck.inTheTable())); piled = Math.max(piled, await page.evaluate(() => window.chaiCheck.crowding())); }
  if (piled) problems.push(`${name}: ${piled} pairs stood on top of one another at the busy time`);
  if (cots) problems.push(`${name}: ${cots} walked through a cot or the table`);
  await shot('9d-things-busy');
  await clear('busy with everything');
  await page.click('#closer');
  await page.waitForTimeout(2500);
  await shot('9e-things-busy-closer');
  await page.click('#closer');
  await page.evaluate(() => window.chaiCheck.skip(700));
  await page.waitForTimeout(800);
  await shot('9f-things-done');
  await fits('things done');
  // the climb: with every goal met the stall can become a dhaba, and the first of the second chapter can be bought
  await page.evaluate(() => {
    const g = JSON.parse(localStorage.getItem('chai-dhaba-2'));
    g.saves += 5;
    g.phase = 'before'; g.day = 32; g.cash = 90000; g.stars = 2.6; g.served = 1300; g.since = []; g.morning = null; g.report = null; g.away = null;
    dispatchEvent(new StorageEvent('storage', { key: 'chai-dhaba-2', newValue: JSON.stringify(g) }));
  });
  await page.waitForTimeout(900);
  await shot('9g-ready-to-climb');
  await fits('ready to climb');
  await page.click('[data-tab="goal"]');
  await page.waitForTimeout(700);
  await shot('9g-goal');
  await fits('goal');
  // the ready chapter action stays in reach, and the records wait folded under More
  const goalReady = await page.evaluate(() => {
    const button = document.querySelector('#act [data-do="advance"]');
    const r = button?.getBoundingClientRect();
    const more = document.querySelector('details.more');
    const body = more?.querySelector('.more-body');
    const jantri = [...document.querySelectorAll('details.more h3')].find((h) => h.textContent?.includes('Jantri'));
    const hidden = (el) => !!el && (typeof el.checkVisibility !== 'function' || !el.checkVisibility());
    return {
      actionOnScreen: !!button && !!r && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth,
      actionInBar: !!button && !document.querySelector('#panel [data-do="advance"]'),
      moreFolded: !!more && !more.open,
      recordsHidden: hidden(body) && hidden(jantri),
    };
  });
  if (!goalReady.actionOnScreen || !goalReady.actionInBar) problems.push(`${name}: the chapter action is not in the fixed bar on the Goal tab`);
  if (!goalReady.moreFolded || !goalReady.recordsHidden) problems.push(`${name}: the Goal records are not folded under More`);
  await page.click('details.more > summary');
  await page.waitForTimeout(400);
  const goalMore = await page.evaluate(() => {
    const more = document.querySelector('details.more');
    const body = more?.querySelector('.more-body');
    return { open: !!more?.open, shows: !!body && (typeof body.checkVisibility !== 'function' || body.checkVisibility()) };
  });
  if (!goalMore.open || !goalMore.shows) problems.push(`${name}: the Goal records do not open under More`);
  await shot('9g-goal-more');
  await page.click('details.more > summary');
  await page.waitForTimeout(300);
  await page.click('[data-do="advance"]');
  await page.waitForTimeout(700);
  // the Plan has opened by itself to say so, and on a wide screen a tap on the open tab would fold it away
  await shot('9h-second-chapter');
  await page.waitForTimeout(700);
  if (await page.locator('details.waits:not([open])').count()) await page.click('details.waits > summary');
  // whatever the Plan puts forward is bought from there; the brick room came with the chapter
  const forward = await page.getAttribute('#panel [data-thing]', 'data-thing');
  await page.click(`#panel [data-thing="${forward}"]`);
  await page.waitForTimeout(700);
  const up = await page.evaluate(() => window.chaiCheck.state().game);
  if (up.since?.length !== 1 || !up.things.includes(forward) || !up.things.includes('pakka')) problems.push(`${name}: the second chapter did not begin: ${JSON.stringify(up.since)}`);
  // the two with names: a question, its answer, and a page with a cup of their own
  await page.evaluate(() => {
    const g = JSON.parse(localStorage.getItem('chai-dhaba-2'));
    g.saves += 5;
    g.phase = 'before'; g.day = 9; g.cash = 2000; g.morning = null; g.report = null; g.away = null;
    // his question has this morning
    g.told = { day: 9, id: 'master', had: { master: 9 } };
    Object.assign(g.people.master, { met: 2, cups: 4, right: 3, scene: 3, sceneDay: 8, pending: true });
    Object.assign(g.people.amma, { met: 4, cups: 1, right: 0, scene: 1, sceneDay: 5, last: { day: 8, off: 2, line: 'Rang halka hai, puttar.' } });
    dispatchEvent(new StorageEvent('storage', { key: 'chai-dhaba-2', newValue: JSON.stringify(g) }));
  });
  await page.waitForTimeout(1500);
  await shot('10-question');
  await fits('question');
  if (await page.locator('details.waits:not([open])').count()) await page.click('details.waits > summary');
  await page.click('[data-do="ans.master.yes"]');
  await page.waitForTimeout(700);
  await shot('10b-answered');
  await page.click('[data-do="heard"]');
  await page.waitForTimeout(700);
  await page.click('[data-do="page.amma"]');
  await page.waitForTimeout(700);
  await shot('11-page');
  await fits('page');
  await page.click('[data-pcup="0.5"]');
  await page.click('[data-pcup="1.2"]');
  await page.waitForTimeout(300);
  await shot('11b-own-cup');
  await fits('own cup');
  await page.click('[data-do="closepage"]');
  await page.waitForTimeout(700);
  const two = await page.evaluate(() => window.chaiCheck.state().game);
  if (two.cash !== 1400 || two.people.master.answers.slates !== 'yes' || String(two.people.amma.cup) !== '5,2,3' || two.settings.recipe.join() === '5,2,3') problems.push(`${name}: the two with names went wrong: Rs ${two.cash} ${JSON.stringify(two.people)}`);
  await shot('12-people');
  await fits('people');
  // the shelf runs out: it is said loudly, more can be fetched and serving carries on
  await page.evaluate(() => {
    const g = JSON.parse(localStorage.getItem('chai-dhaba-2'));
    g.saves += 5;
    g.phase = 'before'; g.day = 9; g.cash = 0; g.morning = null; g.report = null; g.away = null; g.shelf = { milk: 9, patti: 50, sugar: 80, gur: 0 }; g.settings.recipe = [3, 3, 3];
    dispatchEvent(new StorageEvent('storage', { key: 'chai-dhaba-2', newValue: JSON.stringify(g) }));
  });
  await page.waitForTimeout(1500);
  await shot('13-short');
  await fits('short of stock');
  await page.click('[data-do="open"]');
  await page.evaluate(() => window.chaiCheck.skip(90));
  await page.waitForTimeout(1200);
  await shot('13b-khatam');
  await fits('khatam');
  if (!(await page.locator('.khatam-board').count()) || !(await page.locator('[data-do="fetch"]').isVisible())) problems.push(`${name}: the shelf ran out and the screen did not say so`);
  await page.click('[data-do="fetch"]');
  await page.waitForTimeout(900);
  if (!(await page.locator('.khatam-board').count())) problems.push(`${name}: the board went before the runner came back`);
  await page.evaluate(() => window.chaiCheck.skip(6));
  await page.waitForTimeout(600);
  if (await page.locator('.khatam-board').count()) problems.push(`${name}: more was fetched and it still says khatam`);
  // the clock reaches sunset before the day is done, through a one o’clock that looks like one
  await page.evaluate(() => { const m = window.chaiCheck.state().morning; window.chaiCheck.skip(m.seconds * 0.54 - m.time); });
  await page.waitForTimeout(1500);
  await shot('13b-afternoon');
  await page.evaluate(() => { const m = window.chaiCheck.state().morning; window.chaiCheck.skip(m.seconds * 0.88 - m.time); });
  await page.waitForTimeout(1500);
  await shot('13b-evening');
  await page.evaluate(() => { const m = window.chaiCheck.state().morning; window.chaiCheck.skip(m.seconds - 3 - m.time); });
  await page.waitForTimeout(300);
  const late = await page.evaluate(() => [window.chaiCheck.state().phase, document.querySelector('[data-live="clock"]')?.textContent, window.chaiCheck.state().morning?.until]);
  const last = late[2] >= 23 ? ['10:50 pm', '11:00 pm', 'Last cups'] : ['6:50 pm', '7:00 pm', 'Last cups'];
  if (late[0] === 'open' && !last.includes(late[1])) problems.push(`${name}: at the last moment the clock says ${late[1]}`);
  await page.evaluate(() => window.chaiCheck.skip(60));
  await page.waitForTimeout(700);
  await page.click('[data-do="next"]');
  await page.waitForTimeout(700);
  await page.click('[data-do="open"]');
  await page.waitForTimeout(700);
  await page.click('[data-do="shut"]');
  await page.waitForTimeout(700);
  await shot('13c-close-up');
  await fits('closing up');
  await page.click('[data-do="shut-yes"]');
  await page.waitForTimeout(700);
  if ((await page.evaluate(() => window.chaiCheck.state().phase)) !== 'done') problems.push(`${name}: the stall could not be closed early`);
  await page.click('[data-do="next"]');
  await page.waitForTimeout(700);
  // the slate, the matka and the radio each come up close when tapped, from the road and from nearer
  await page.evaluate(() => { const c = window.chaiCheck; c.state().game.things.push('slate', 'matka', 'radio'); c.give(0); });
  for (const nearer of [false, true]) {
    if (nearer) { await page.click('#closer'); await page.waitForTimeout(900); }
    const where = `${name}, ${nearer ? 'close' : 'from the road'}`, price = () => page.evaluate(() => window.chaiCheck.state().game.settings.price);
    const open = async (what) => { await tap(await page.evaluate((w) => window.chaiCheck.thingAt(w), what)); await page.waitForTimeout(300); };
    // the slate is in the middle of the table: a tap over the table, clear of it, must still come closer
    if (!nearer) {
      const slateAt = await page.evaluate(() => window.chaiCheck.thingAt('slate')), stall = await stallAt();
      await tap({ x: slateAt.x, y: slateAt.y - (slateAt.y - stall.y) - Math.abs(slateAt.x - (await page.evaluate(() => window.chaiCheck.thingAt('matka'))).x) * 0.7 });
      if ((await near()) !== 'true') problems.push(`${where}: with a slate on the table, a tap on the stall no longer comes closer`);
      await tap({ x: slateAt.x, y: stall.y - 80 });
      if ((await near()) !== 'false') await page.click('#closer');
      await page.waitForTimeout(700);
    }
    await open('slate');
    if (!(await page.locator('#zoom .sheet.slate').isVisible())) problems.push(`${where}: a tap on the slate did not bring it up`);
    else {
      const was = await price();
      await page.click(`#zoom [data-price="${nearer ? -1 : 1}"]`);
      await page.waitForTimeout(500);
      if ((await price()) === was || !(await page.textContent('#zoom .chai output'))?.includes(String(await price()))) problems.push(`${where}: the price could not be changed on the slate`);
      await shot(`13d-slate${nearer ? '-close' : ''}`);
      await page.click('#zoom [data-do="zoom-close"]');
      await page.waitForTimeout(500);
    }
    await open('matka');
    if (!(await page.locator('#zoom .sheet.matka').isVisible())) problems.push(`${where}: a tap on the matka did not bring it up`);
    else await page.click('#zoom [data-do="zoom-close"]');
    await page.waitForTimeout(500);
    await open('radio');
    if (!(await page.getByText('Follow the day').isVisible())) problems.push(`${where}: a tap on the radio did not open the sound box`);
    else await page.getByText('Back to the stall').click();
    await page.waitForTimeout(500);
  }
  await page.click('#closer');
  await page.waitForTimeout(700);
  // starting over is in the menu, and asks twice
  await page.click('#soundbtn');
  await page.waitForTimeout(600);
  await page.click('[data-do="erase"]');
  await page.waitForTimeout(600);
  await page.click('[data-do="erase-yes"]');
  await page.waitForTimeout(600);
  const gone = await page.evaluate(() => window.chaiCheck.state().stall);
  if (gone.day !== 1 || gone.cash !== 1500 || gone.things.length) problems.push(`${name}: starting over left something: ${JSON.stringify(gone)}`);
  console.log(name, 'sold', r.sold, 'box', r.after, 'stars', s.stall.stars.toFixed(2));
  await page.close();
}
// the copy kept online: a stand-in for the page's database, holding a stall played on another device
if (!only) {
  const page = await browser.newPage({ viewport: { width: 390, height: 760 } });
  page.on('pageerror', (e) => problems.push(`online copy: ${e.message}`));
  const url = `http://127.0.0.1:${server.address().port}/?check`;
  await page.goto(url);
  await page.waitForTimeout(1500);
  const other = await page.evaluate(() => { const g = window.chaiCheck.state().game; return { ...g, saves: 40, cash: 9000, day: 5 }; });
  await page.addInitScript((g) => {
    window.stored = { saves: g.saves, game: JSON.stringify(g) };
    const doc = { get: async () => ({ exists: true, data: () => window.stored, metadata: { fromCache: false } }), set: async (v) => { window.stored = v; } };
    window.claude = { use: async (name) => (name === 'db' ? { doc: () => doc } : { id: async () => 'me' }) };
  }, other);
  await page.evaluate(() => localStorage.clear());
  await page.goto(url);
  await page.waitForTimeout(2500);
  const here = await page.evaluate(() => window.chaiCheck.state().stall);
  if (here.cash !== 9000 || here.day !== 5) problems.push(`online copy: an empty browser did not pick up the stall: ${JSON.stringify(here)}`);
  await page.click('[data-do="plan.price"]');
  await page.click('[data-price="1"]');
  await page.waitForTimeout(2500);
  const sent = await page.evaluate(() => JSON.parse(window.stored.game));
  if (sent.cash !== 9000 || sent.settings.price !== other.settings.price + 5) problems.push(`online copy: a change was not sent: ${JSON.stringify(sent.settings)} Rs ${sent.cash}`);
  console.log('online copy', sent.saves, 'saves');
  await page.close();
}
if (!only) problems.push(...await flicker(browser, `http://127.0.0.1:${server.address().port}/?check`));
await browser.close();
server.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('No errors.');
