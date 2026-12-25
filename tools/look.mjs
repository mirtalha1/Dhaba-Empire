// Plays the built game in a browser at phone and computer sizes, takes pictures into shots/ and fails on any error.
// Run after `npm run build`. PLAYWRIGHT and CHROME can point at the installed copies.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright/index.mjs');
const root = path.resolve('dist');
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
const server = http.createServer((q, r) => {
  const file = path.join(root, path.normalize(q.url.split('?')[0] === '/' ? '/index.html' : q.url.split('?')[0]));
  fs.readFile(file, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); r.end(e ? '' : d); });
});
await new Promise((done) => server.listen(0, done));
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
fs.mkdirSync('shots', { recursive: true });
const problems = [];
const sizes = { phone: [390, 760, 3], small: [320, 560, 2], wide: [1366, 700, 1] };

for (const [name, [width, height, dpr]] of Object.entries(sizes)) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: dpr, hasTouch: name !== 'wide' });
  page.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404') && !m.text().includes('ERR_')) problems.push(`${name}: ${m.text()}`); });
  await page.goto(`http://127.0.0.1:${server.address().port}/?check`);
  await page.waitForTimeout(2500);
  const shot = (s) => page.screenshot({ path: `shots/${name}-${s}.png` });
  const fits = async (s) => {
    const bad = await page.evaluate(() => {
      const panel = document.getElementById('panel');
      const scene = document.getElementById('scene').getBoundingClientRect(), canvas = document.querySelector('#game canvas').getBoundingClientRect();
      const short = canvas.width < scene.width - 0.5 || canvas.height < scene.height - 0.5 ? [`the picture is ${canvas.width}x${canvas.height} in a ${scene.width}x${scene.height} space`] : [];
      return short.concat([...panel.querySelectorAll('button')].filter((b) => { const r = b.getBoundingClientRect(); return r.bottom > innerHeight + 1 || r.right > innerWidth + 1; }).map((b) => `off screen: ${b.getAttribute('aria-label') || b.textContent}`));
    });
    if (bad.length) problems.push(`${name} ${s}: ${bad.join(', ')}`);
  };
  await shot('1-before');
  await fits('before');
  // tap the way a player would
  await page.click('[data-cup="1.4"]');
  await page.click('[data-price="1"]');
  await page.click('[data-do="open"]');
  await page.waitForTimeout(9000);
  await shot('2-first-customers');
  await page.evaluate(() => window.chaiCheck.skip(45));
  await page.waitForTimeout(7000);
  await shot('3-busy');
  await fits('busy');
  // the sky is not the stall, the table is; a second tap on the picture steps back
  const near = () => page.getAttribute('#closer', 'aria-pressed');
  const tap = async (at) => { await (name === 'wide' ? page.mouse.click(at.x, at.y) : page.touchscreen.tap(at.x, at.y)); await page.waitForTimeout(700); };
  const stallAt = () => page.evaluate(() => window.chaiCheck.stallAt());
  const table = await stallAt();
  await tap({ x: 30, y: table.y - 110 });
  if ((await near()) !== 'false') problems.push(`${name}: a tap on the sky came closer`);
  await tap(table);
  if ((await near()) !== 'true') problems.push(`${name}: a tap on the stall did not come closer`);
  await tap(await stallAt());
  if ((await near()) !== 'false') problems.push(`${name}: a second tap did not step back`);
  await tap(table);
  await shot('3b-closer');
  await fits('closer');
  for (const weather of ['fog', 'rain']) {
    await page.evaluate((w) => window.chaiCheck.day(3, w), weather);
    await page.waitForTimeout(2500);
    await shot(`3c-closer-${weather}`);
  }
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
  await page.evaluate(() => window.chaiCheck.skip(320));
  await page.waitForTimeout(800);
  await shot('5-done');
  await fits('done');
  const s = await page.evaluate(() => window.chaiCheck.state());
  const made = s.morning.tally.took + s.morning.tally.tips - s.morning.tally.cost;
  if (s.phase !== 'done' || s.stall.cash !== 1500 + made) problems.push(`${name}: money does not add up: ${JSON.stringify(s.stall)} made ${made}`);
  await page.click('[data-do="next"]');
  await page.waitForTimeout(800);
  await shot('6-next');
  console.log(name, 'sold', s.morning.tally.sold, 'made', made, 'stars', s.stall.stars.toFixed(2));
  await page.close();
}
await browser.close();
server.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('No errors.');
