// Checks the two picture faults that kept coming back at the sizes Mir plays: the close view cutting off
// the stall's places or hiding them under the card, and "See it" showing nothing for a picture to the right
// of the stall (or for truck parking and the board up the road). Run after `npm run build`.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { launch } from './browser.mjs';

const root = path.resolve('dist'), types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
const server = http.createServer((q, r) => {
  const at = q.url.split('?')[0], file = path.join(root, path.normalize(at === '/' ? '/index.html' : at));
  fs.readFile(file, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); r.end(e ? '' : d); });
});
await new Promise((done) => server.listen(0, done));
fs.mkdirSync('shots', { recursive: true });
const browser = await launch();
const problems = [];
const sizes = [['phone', 390, 760, 3], ['wide', 970, 760, 1]];
const rightSide = ['calendar', 'pahar', 'tasveer', 'masjid'];

/** What can be seen of the picture: the whole scene on a phone, the part left of the card on a computer. */
const sight = (page) => page.evaluate(() => {
  const scene = document.getElementById('scene').getBoundingClientRect();
  const dock = document.getElementById('dock').getBoundingClientRect();
  const wide = matchMedia('(min-width: 820px)').matches;
  return { left: scene.left, right: wide ? Math.min(scene.right, dock.left) : scene.right, top: scene.top, bottom: scene.bottom };
});

for (const [name, width, height, dpr] of sizes) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: dpr, hasTouch: name !== 'wide' });
  page.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404') && !m.text().includes('ERR_')) problems.push(`${name}: ${m.text()}`); });
  await page.goto(`http://127.0.0.1:${server.address().port}/?check`);
  await page.waitForFunction(() => !!window.chaiCheck);
  await page.waitForTimeout(700);
  const shot = (s) => page.screenshot({ path: `shots/sight-${name}-${s}.png` });
  // a morning with every chapter open, so the pictures, truck parking and the board up the road can all be tried
  await page.evaluate(() => {
    const g = window.chaiCheck.state().game;
    g.day = 31;
    g.served = 600;
    delete g.steps;
    g.since = [0, 0];
    g.cash = 60000;
    window.chaiCheck.give(0);
  });
  await page.waitForTimeout(700);

  // 0. A tap on either number of the Plan opens the sum behind it, and another shuts it
  for (const [id, words] of [['coming', 'Coming today'], ['serve', 'Pouring']]) {
    await page.click(`[data-do="why.${id}"]`);
    await page.waitForTimeout(200);
    if (!(await page.locator('.why').first().textContent().catch(() => ''))?.includes(words)) problems.push(`${name}: a tap on "${id}" does not explain it`);
    await page.click(`[data-do="why.${id}"]`);
    await page.waitForTimeout(200);
    if (await page.locator('.why').count()) problems.push(`${name}: the sum for "${id}" does not shut`);
  }
  // 1. Look closer, at the size Mir uses: the picture really does come nearer, and the stall stays in sight and clear of the
  // card. It is the picture that is measured: the button once said "Step back" over a view that had not moved at all
  const wideOf = () => page.evaluate(() => { const r = window.chaiCheck.reach(); return r.right - r.left; });
  const farWide = await wideOf();
  await page.click('#closer');
  await page.waitForTimeout(900);
  const frame = await page.evaluate(() => {
    const r = window.chaiCheck.reach(), stall = window.chaiCheck.stallAt();
    const scene = document.getElementById('scene').getBoundingClientRect();
    const dock = document.getElementById('dock').getBoundingClientRect();
    const wide = matchMedia('(min-width: 820px)').matches;
    return { left: r.left, right: r.right, stall: stall.x, edgeLeft: scene.left, edgeRight: wide ? Math.min(scene.right, dock.left) : scene.right, closer: document.getElementById('closer').getAttribute('aria-pressed') };
  });
  const times = (await wideOf()) / farWide;
  if (frame.closer !== 'true' || times < 1.4) problems.push(`${name}: Look closer did not come closer: ${times.toFixed(2)} times`);
  const room = Math.min(frame.stall - frame.edgeLeft, frame.edgeRight - frame.stall) / (frame.edgeRight - frame.edgeLeft);
  if (room < 0.3) problems.push(`${name}: the close view does not look at the stall: ${JSON.stringify(frame)}`);
  await shot('closer');
  console.log(`${name}: close view checked, ${times.toFixed(2)} times nearer`);
  await page.click('#closer');
  await page.waitForTimeout(700);

  // 2. "See it": every decoration can stand at the stall and be seen, and so can truck parking and the board up the road
  await page.click('[data-tab="grow"]');
  await page.waitForTimeout(600);
  for (const [group, wanted] of [['decor', null], ['building', 'parking'], ['stall', 'billboard']]) {
    await page.click(`#panel [data-group="${group}"]`);
    await page.waitForTimeout(500);
    let ids;
    if (wanted) {
      ids = (await page.locator(`#panel [data-try="${wanted}"]`).count()) ? [wanted] : [];
      if (!ids.length) problems.push(`${name}: ${wanted} has no “See it” to try`);
    } else {
      ids = await page.locator('#panel [data-try]').evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute('data-try')).filter(Boolean))]);
      if (!ids.length) problems.push(`${name}: the decorations have no “See it” to try`);
      for (const id of rightSide) if (!ids.includes(id)) problems.push(`${name}: ${id} has no “See it” to try`);
      // the right-hand pictures are the ones that kept slipping out of the close view
      ids = ids.filter((id) => rightSide.includes(id));
    }
    for (const id of ids) {
      const btn = page.locator(`#panel [data-try="${id}"]`).first();
      if (!(await btn.count())) { problems.push(`${name}: ${id} has no “See it”`); continue; }
      await btn.click();
      await page.waitForTimeout(450);
      const expectClose = id !== 'parking' && id !== 'billboard';
      if ((await page.getAttribute('#closer', 'aria-pressed')) !== String(expectClose)) problems.push(`${name}: trying ${id} did not frame the right view`);
      const rect = await page.evaluate((id) => window.chaiCheck.tryAt(id), id);
      const area = await sight(page);
      if (!rect) problems.push(`${name}: trying ${id} has nowhere to be drawn`);
      else if (rect.left < area.left - 1 || rect.right > area.right + 1 || rect.top < area.top - 1 || rect.bottom > area.bottom + 1)
        problems.push(`${name}: trying ${id} is out of sight: ${JSON.stringify({ rect, area })}`);
      if (name === 'wide' && (rightSide.includes(id) || id === 'parking' || id === 'billboard')) await shot(`try-${id}`);
      const off = page.locator('#panel .ware.tried [data-try]').first();
      if (await off.count()) await off.click(); else problems.push(`${name}: trying ${id} left no “Take it off” button`);
      await page.waitForTimeout(150);
    }
  }
  console.log(`${name}: try-ons checked`);
  await page.close();
}
await browser.close();
server.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('No errors.');
