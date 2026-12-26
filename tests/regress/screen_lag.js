// The screen keeps up with the plant (YUI 2026-12-26, coordinator: the PA fan / BFWP / air heater START "lost" in the Cold run by mouse,
// 2 in 5 tries). Traced: the engine (the worker) took every press within 2 ~ 5 s of plant, but the page showed the plant up to 35 s of
// plant time late (x10, CPU 6x slower: a slow PC, a second program, a screen recording), so the START was seen a minute later or not
// within the operator's wait, and a permissive read on the screen was as old. eng-host.js now holds the plant while the page has not
// put in its last patch for more than 1 s (PACE_MS). Check, with the engine in its worker as the app runs it, Cold, Run, x10, CPU 6x
// slower (DevTools throttling): for 40 s the plant time of the engine minus the plant time on the page, once a second, never more than
// 1.5 s of wall clock at x10 (15 s of plant). Old app: 22 ~ 35 s; new: 10 s. And the press itself: 6 START / STOP of the air preheater, each taken
// by the engine within 10 s of plant.
// Usage: node tests/regress/screen_lag.js [html]
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright');
const path = require('path');
const fs = require('fs');
const { startAs, pressRun } = require('./lib.js');
const html = process.argv.find(a => /\.html$/.test(a)) || 'dist/' + fs.readdirSync('dist').find(x => /^logic-sim-v[\d.]+(?:-beta\.\d+)?\.html$/.test(x));
(async () => {
  let fail = 0;
  const ck = (ok, w) => {
    console.log((ok ? 'PASS ' : 'FAIL ') + w);
    if (!ok) fail++;
  };
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: (process.env.CHROME_ARGS || '').split(' ').filter(Boolean) });
  const p = await (await b.newContext()).newPage();
  await p.addInitScript({ path: path.join(__dirname, 'top.js') });
  /* the engine in its worker, as the app runs it (lib.js open() takes the page engine, ?worker=0) */
  await p.goto(require('url').pathToFileURL(path.resolve(html)).href + '?worker=1');
  await p.waitForTimeout(1500);
  await p.evaluate(() => AN.setCat('an'));
  await p.waitForFunction(() => window.AN && AN.sheets && AN.sheets.length >= 54, null, { timeout: 60000 });
  await p.evaluate(() => AN.st150Ready().then(() => 1));
  await startAs(p, 'Cold');
  await pressRun(p);
  await p.evaluate(() => (AN.spd = 10));
  const wk = p.workers()[0];
  ck(!!wk, 'the engine runs in its worker');
  if (!wk) process.exit(1);
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  const g = [];
  for (let i = 0; i < 40; i++) {
    const e = await wk.evaluate(() => AN.unit.t);
    const q = await p.evaluate(() => AN.unit.t);
    g.push(+(e - q).toFixed(1));
    await p.waitForTimeout(1000);
  }
  const mx = Math.max(...g);
  ck(mx <= 15, 'the page at most 15 s of plant (1.5 s of wall clock) behind the engine at x10 (max ' + mx + ' s; samples ' + g.join(' ') + ')');
  const run = () => wk.evaluate(() => (S.sheets.find(x => x.name.endsWith('DITL-43')).sig['9:S'] ? 1 : 0));
  const T = () => wk.evaluate(() => AN.unit.t);
  let lost = 0;
  for (let i = 0; i < 3; i++)
    for (const on of [1, 0]) {
      await p.evaluate(on => ((WORLD.live = true), LS_OP.dmotor('DITL-43', on)), on);
      const t0 = await T(),
        w0 = Date.now();
      while ((await run()) !== on && (await T()) - t0 < 10 && Date.now() - w0 < 30000) await p.waitForTimeout(200);
      if ((await run()) !== on) lost++;
      const t1 = await T();
      while ((await T()) - t1 < 3 && Date.now() - w0 < 40000) await p.waitForTimeout(200);
    }
  ck(!lost, 'air preheater START / STOP taken by the engine within 10 s of plant: ' + (6 - lost) + ' of 6');
  console.log(fail ? fail + ' FAIL' : 'ALL PASS');
  await b.close();
  process.exit(fail ? 1 : 0);
})();
