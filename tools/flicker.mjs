// Films the stall on a phone with the processor slowed down, frame by frame, through the things that change the
// screen. Fails on a frame where the picture is blank, and if the picture changes height while the stall is open.
export async function flicker(browser, url) {
  const problems = [];
  for (const [name, width, height] of [['phone', 390, 760], ['small', 320, 560]]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: true });
    page.on('pageerror', (e) => problems.push(`${name} film: ${e.message}`));
    await page.goto(url);
    await page.waitForTimeout(2500);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    let step = 'set up';
    const frames = [];
    cdp.on('Page.screencastFrame', (f) => { frames.push([step, f.data]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 50, maxWidth: width, maxHeight: height, everyNthFrame: 1 });
    const act = async (what, fn) => { step = what; await fn(); await page.waitForTimeout(1500); };
    const click = (s) => () => page.click(s);
    const tall = () => page.evaluate(() => Math.round(document.getElementById('scene').getBoundingClientRect().height));
    const heights = [];
    const open = async (what, fn) => { await act(what, fn); heights.push(`${what} ${await tall()}`); };
    await act('stock', click('[data-do="topup"]'));
    await act('price tab', click('[data-do="plan.price"]'));
    await act('market', click('[data-do="market"]'));
    await act('stall', click('[data-tab="today"]'));
    for (const tab of ['grow', 'goal', 'today']) await act(`${tab} tab`, click(`[data-tab="${tab}"]`));
    await open('open', click('[data-do="open"]'));
    await open('a choice', () => page.evaluate(() => { const m = window.chaiCheck.state().morning; window.chaiCheck.skip(m.visits[0].at - m.time + 1); }));
    await open('the answer', click('[data-do="say-no"]'));
    await open('cup and price', click('[data-do="change"]'));
    await open('done changing', click('[data-do="done-changing"]'));
    await open('open stock', click('[data-tab="stock"]'));
    await open('open market', click('[data-do="stock.market"]'));
    await open('back', click('[data-tab="today"]'));
    await open('closing', click('[data-do="shut"]'));
    await act('day over', click('[data-do="shut-yes"]'));
    await act('next day', click('[data-do="next"]'));
    await cdp.send('Page.stopScreencast');
    if (new Set(heights.map((h) => h.split(' ').pop())).size > 1) problems.push(`${name}: the picture changes size while the stall is open: ${heights.join(', ')}`);
    // a band across the picture, below the top bar: a drawn street is never one flat colour there
    const blank = await page.evaluate(async (all) => {
      const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), out = [];
      for (const [what, data] of all) {
        const image = new Image();
        image.src = `data:image/jpeg;base64,${data}`;
        await image.decode();
        c.width = 100; c.height = 40;
        x.drawImage(image, 0, image.height * 0.12, image.width * 0.65, image.height * 0.12, 0, 0, 100, 40);
        const d = x.getImageData(0, 0, 100, 40).data;
        let spread = 0;
        for (let ch = 0; ch < 3; ch++) {
          let sum = 0, squares = 0;
          for (let i = ch; i < d.length; i += 4) { sum += d[i]; squares += d[i] * d[i]; }
          spread += Math.sqrt(Math.max(0, squares / 4000 - (sum / 4000) ** 2)) / 3;
        }
        if (spread < 5) out.push(what);
      }
      return out;
    }, frames);
    if (blank.length) problems.push(`${name}: ${blank.length} blank frames, at: ${[...new Set(blank)].join(', ')}`);
    console.log(name, 'filmed', frames.length, 'frames,', blank.length, 'blank');
    await page.close();
  }
  return problems;
}
