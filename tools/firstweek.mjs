// Plays a brand new game through its first week in the real page, at a phone size and in a window 970 wide, and takes
// pictures into shots/. Run after `npm run build`, and LOOK at the pictures. PLAYWRIGHT and CHROME can point at the installed copies.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright/index.mjs');
const root = path.resolve('dist'), types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
const server = http.createServer((q, r) => {
  const at = q.url.split('?')[0], file = path.join(root, path.normalize(at === '/' ? '/index.html' : at));
  fs.readFile(file, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); r.end(e ? '' : d); });
});
await new Promise((done) => server.listen(0, done));
fs.mkdirSync('shots', { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
let bad = 0;
for (const [width, height] of [[390, 760], [970, 760]]) {
  const page = await b.newPage({ viewport: { width, height } }), errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/?check`); await page.waitForFunction(() => window.chaiCheck); await page.waitForTimeout(900);
  const tap = async (sel) => { const e = page.locator(sel).first(); if (!(await e.count()) || !(await e.isEnabled())) return false; await e.click({ timeout: 4000 }).catch((x) => console.log('missed', sel)); await page.waitForTimeout(560); return true; };
  const st = () => page.evaluate(() => { const g = window.chaiCheck.state().game; return { day: g.day, phase: g.phase, things: g.things.join(), cash: g.cash, cups: g.served }; });
  for (let d = 1; d <= 7; d++) {
    await page.screenshot({ path: `shots/week-${width}-${d}a.png` });
    await tap('#tabs [data-tab="grow"]'); if (d === 1) await page.screenshot({ path: `shots/week-${width}-shop.png` });
    for (const id of ['stall', 'comfort', 'kitchen']) {
      await tap(`#panel [data-group="${id}"]`);
      await tap('#panel [data-thing]:enabled');
    }
    await tap('#tabs [data-tab="today"]'); await tap('[data-do="topup"]'); await tap('[data-do="open"]');
    for (let k = 0; k < 6; k++) { await page.evaluate(() => window.chaiCheck.skip(5)); }
    await page.waitForTimeout(150); await page.screenshot({ path: `shots/week-${width}-${d}b.png` });
    for (let k = 0; k < 60 && (await st()).phase === 'open'; k++) await page.evaluate(() => window.chaiCheck.skip(10));
    await page.waitForTimeout(600); console.log(width, JSON.stringify(await st())); if (!(await tap('[data-do="next"]'))) { console.log(await page.locator('#panel button').allInnerTexts()); break; }
  }
  if (errors.length) { bad++; console.log(errors); }
  await page.close();
}
await b.close(); server.close();
process.exit(bad ? 1 : 0);
