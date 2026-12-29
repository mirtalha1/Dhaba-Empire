// A quick look at the built game in a browser at the small phone, phone and shared-window sizes: it loads without
// errors, the picture fits, the tabs switch, one tap opens the day, the day ends and the saved stall comes back.
// Run after `npm run build`. About a minute. PLAYWRIGHT and CHROME can point at the installed copies.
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
const problems = [], url = `http://127.0.0.1:${server.address().port}/?check`;
const sizes = [['small', 320, 560, 2], ['phone', 390, 760, 3], ['wide', 970, 760, 1]];

for (const [name, width, height, dpr] of sizes) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: dpr, hasTouch: name !== 'wide' });
  page.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404') && !m.text().includes('ERR_')) problems.push(`${name}: ${m.text()}`); });
  await page.goto(url);
  await page.waitForFunction(() => !!window.chaiCheck);
  await page.waitForTimeout(500);
  const shot = (s) => page.screenshot({ path: `shots/smoke-${name}-${s}.png` });
  const fits = async (s) => {
    const bad = await page.evaluate(() => {
      const panel = document.getElementById('panel'), dock = document.getElementById('dock');
      const scene = document.getElementById('scene').getBoundingClientRect(), canvas = document.querySelector('#game canvas').getBoundingClientRect();
      const short = canvas.width < scene.width - 0.5 || canvas.height < scene.height - 0.5 ? [`the picture is ${canvas.width}x${canvas.height} in a ${scene.width}x${scene.height} space`] : [];
      const sideways = document.documentElement.scrollWidth > innerWidth + 1 ? ['the page scrolls sideways'] : [];
      const scrolls = panel.scrollHeight > panel.clientHeight && getComputedStyle(panel).overflowY === 'auto';
      return short.concat(sideways, [...dock.querySelectorAll('button')].filter((b) => {
        const r = b.getBoundingClientRect();
        return r.right > innerWidth + 1 || (r.bottom > innerHeight + 1 && (b.classList.contains('go') || !panel.contains(b) || !scrolls));
      }).map((b) => `off screen: ${b.getAttribute('aria-label') || b.textContent}`));
    });
    if (bad.length) problems.push(`${name} ${s}: ${bad.join(', ')}`);
  };
  await shot('plan');
  await fits('plan');
  if (!(await page.locator('#panel .goal').isVisible())) problems.push(`${name}: the day's goal is not shown before opening`);
  if (!(await page.locator('[data-do="open"]').isVisible())) problems.push(`${name}: the open button is not shown`);
  // the four tabs keep the picture the same height
  const tall = () => page.evaluate(() => document.getElementById('scene').getBoundingClientRect().height);
  const before = await tall();
  for (const tab of ['stock', 'grow', 'goal', 'today']) {
    await page.click(`[data-tab="${tab}"]`);
    await page.waitForTimeout(450);
    if ((await page.getAttribute(`[data-tab="${tab}"]`, 'aria-current')) !== 'true') problems.push(`${name}: the ${tab} tab is not marked`);
    if (name !== 'wide' && Math.abs((await tall()) - before) > 1) problems.push(`${name}: the picture changes size on the ${tab} tab`);
    await fits(`tab ${tab}`);
    if (tab === 'goal') {
      const goal = await page.evaluate(() => {
        const more = document.querySelector('details.more');
        const body = more?.querySelector('.more-body');
        const jantri = [...document.querySelectorAll('details.more h3')].find((h) => h.textContent?.includes('Jantri'));
        const hidden = (el) => !!el && (typeof el.checkVisibility !== 'function' || !el.checkVisibility());
        return { more: !!more, folded: !!more && !more.open, hidden: hidden(body) && hidden(jantri) };
      });
      if (!goal.more || !goal.folded || !goal.hidden) problems.push(`${name}: the Goal records are not folded under More`);
    }
  }
  await page.click('[data-do="open"]');
  await page.waitForFunction(() => window.chaiCheck.state().phase === 'open');
  await page.waitForTimeout(650);
  await shot('open');
  await fits('open');
  await page.evaluate(() => window.chaiCheck.skip(200));
  await page.waitForFunction(() => window.chaiCheck.state().phase === 'done');
  await page.waitForTimeout(450);
  await shot('done');
  await fits('done');
  const day = await page.evaluate(() => { const s = window.chaiCheck.state(); return { day: s.stall.day, cash: s.stall.cash, after: s.game.report?.after }; });
  if (day.cash !== day.after) problems.push(`${name}: the cash box does not match the day's report: ${JSON.stringify(day)}`);
  await page.click('[data-do="next"]');
  await page.waitForFunction(() => window.chaiCheck.state().phase === 'before' && window.chaiCheck.state().stall.day === 2);
  await page.reload();
  await page.waitForFunction(() => !!window.chaiCheck);
  await page.waitForTimeout(400);
  const kept = await page.evaluate(() => window.chaiCheck.state().stall);
  if (kept.day !== 2 || kept.cash !== day.cash) problems.push(`${name}: the saved stall did not come back: ${JSON.stringify(kept)}`);
  await shot('next');
  await page.close();
}
await browser.close();
server.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('No errors.');
