/* Phase 12, ANSI/ANS-3.5 real time (docs/ACCEPTANCE.md Part 2 "Real time"): the real app in a browser, Start at 150 MW, speed x1, RUN,
   the plant view open, MIN minutes of wall time (default 60). Each minute: the plant time of the sheet on screen against the wall clock.
   PASS: the whole run within +-1 % of the clock, and no minute short by more than 1 % (no plant time lost = no step skipped: the
   scheduler puts a late timer's time into its next step, sched.js, so a lost minute shows as a short minute). No page error.
   Usage: node tests/scenarios/phase12-realtime.cjs [app.html] [--min=60]   (the long run is recorded in tools/accept/results/phase12-record.json) */
const { open } = require('../regress/lib.js');
const fs = require('fs');
const html = process.argv.find(a => /\.html$/.test(a)) || 'dist/' + fs.readdirSync('dist').find(x => /^logic-sim-v[\d.]+(?:-beta\.\d+)?\.html$/.test(x));
const MIN = +((process.argv.find(a => a.startsWith('--min=')) || '').slice(6) || 60);
let fail = 0;
const ck = (ok, w) => { console.log((ok ? 'PASS ' : 'FAIL ') + w); if (!ok) fail++; };
(async () => {
  const { browser, page, errs } = await open(html);
  await page.evaluate(async () => { await AN.loadStart('150'); AN.spd = 1; AN.runOn(); if (window.lsSetTab) lsSetTab('operate'); });
  const t = () => page.evaluate(() => { const sh = AN.sheets[AN.i]; return sh && sh.S ? +sh.S.rt.t : NaN; });
  await page.waitForTimeout(5000);
  const T0 = await t(), W0 = Date.now();
  let tp = T0, wp = W0, worst = 0;
  for (let m = 1; m <= MIN; m++) {
    await page.waitForTimeout(Math.max(0, W0 + m * 60000 - Date.now()));
    const tn = await t(), wn = Date.now();
    const r = (tn - tp) / ((wn - wp) / 1000);
    worst = Math.max(worst, Math.abs(1 - r));
    console.log('m' + m + ' plant ' + (tn - tp).toFixed(2) + ' s in ' + ((wn - wp) / 1000).toFixed(2) + ' s, x' + r.toFixed(4));
    tp = tn; wp = wn;
  }
  const R = (tp - T0) / ((wp - W0) / 1000);
  ck(Math.abs(1 - R) <= 0.01, MIN + ' min at x1: plant time / clock = ' + R.toFixed(4) + ' (+-1 %)');
  ck(worst <= 0.01, 'no minute short or long by more than 1 % (worst ' + (100 * worst).toFixed(2) + ' %)');
  ck(!errs.length, 'no page error' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await browser.close();
  console.log(fail ? 'FAILED ' + fail : 'ALL PASS');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('ERROR', e.stack); process.exit(1); });
