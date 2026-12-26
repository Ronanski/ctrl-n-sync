// Phase 14 AOI 2026-12-27 (coordinator: the fan checks on design, no screen value even as a check). DESIGN ZERO of the engine fan laws
// (boiler.js anFanAt = the laws of anFanStep): at the K1AU3-D2-0-003 MCR fan flows they give the printed MCR pressures, PA discharge
// 1,862 mmH2O at 387,620 kg/h, SA 1,537 at 236,950, ID inlet -610 at 732,730 kg/h of gas (furnace top -15 + inlet losses 595), and the
// FA header 5,230 mmH2O at 22.8 T/H (MB-054), within 1 %. The 150 MW plant against the same laws is the fans test beside this file (not in CI).
// Usage: node tests/regress/fans_design.js [html]
const fs = require('fs');
const { open } = require('./lib.js');
const html =
  process.argv.find(a => /\.html$/.test(a)) ||
  'dist/' + fs.readdirSync('dist').find(x => /^logic-sim-v[\d.]+(?:-beta\.\d+)?\.html$/.test(x));
(async () => {
  const { browser, page, errs } = await open(html);
  await page.waitForFunction(() => window.AN && typeof AN.fanAt === 'function', null, { timeout: 120000 });
  const d = await page.evaluate(() => AN.fanAt({ pa: 387.62, sa: 236.95, fa: 22.8, nfa: 1, gas: 732.73, air: 596 }));
  const near = (a, b, p) => Math.abs(a - b) <= Math.abs(b) * p;
  const ok = near(d.paP, 1862, 0.01) && near(d.saP, 1537, 0.01) && near(d.gi, -610, 0.01) && near(d.faP, 5230, 0.01);
  console.log((ok ? 'PASS' : 'FAIL') + ' design zero: PA 1862 / SA 1537 / ID inlet -610 / FA header 5230 mmH2O: ' + JSON.stringify({ paP: Math.round(d.paP), saP: Math.round(d.saP), gi: Math.round(d.gi), faP: Math.round(d.faP) }));
  console.log('page errors: ' + errs.length);
  await browser.close();
  process.exit(ok && !errs.length ? 0 : 1);
})();
