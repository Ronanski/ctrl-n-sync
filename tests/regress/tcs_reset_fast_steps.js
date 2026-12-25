// TURBINE RESET at the app's fast-forward step (YUI 2026-12-25, Hot start by mouse from KANA's Hot save: the MANUAL TRIP of the save
// never cleared, press after press). IBD TA-1: RESET = A(PB TURBINE RESET, NOT TURBINE TRIP COMMAND, ...); the TRIP COMMAND of TA-9
// falls only once the trip oil pressure is back (TA-9 row 7 TURBINE TRIP OIL PRESS. VERY LOW TRIP), so the reset passes on the third
// scan of the held button. The button was held 1.5 s: three scans of 0.5 s, but two of the 1 s steps the app takes at x5 and faster
// (sched.js AN_STEP_MAX). Now it is held 1.5 s and at least three scans (tcs-trip.js tcsTripReset).
// Checks, from Start at 150 MW: Turbine trip; the boiler MFT inputs of TA-9 held at 0 (the Hot save had the MFT reset and the burners
// in); then TURBINE RESET clears the trip with 0.5 s steps AND with 1 s steps.
// Usage: node tests/regress/tcs_reset_fast_steps.js [html]
const { open } = require('./lib.js');
const fs = require('fs');
const html =
  process.argv.find(a => /\.html$/.test(a)) ||
  'dist/' + fs.readdirSync('dist').find(x => /^logic-sim-v[\d.]+(?:-beta\.\d+)?\.html$/.test(x));
(async () => {
  const { browser, page, errs } = await open(html);
  await page.waitForFunction(() => AN.sheets && AN.sheets.length >= 54 && window.WORLD && WORLD.idx && window.DITL150, null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  let fail = 0;
  const ck = (c, m) => {
    console.log((c ? 'PASS ' : 'FAIL ') + m);
    if (!c) fail++;
  };
  const one = dt =>
    page.evaluate(dt => {
      AN.run = false;
      AN.reset();
      ditlStates();
      AN.plantLoad150();
      DITL150.apply();
      const C1 = AN.sheets.find(s => s.name === 'ABC-001C');
      const run = (sec, h) => {
        for (let i = 0; i < Math.round(sec / h); i++) {
          WORLD.live = true;
          AN.stepSet(C1, h);
          WORLD.tick(h);
        }
      };
      const o = {};
      run(10, 0.5);
      o.tr = AN.turbine('trip') || '';
      run(30, 0.5);
      o.trip0 = (AN.tcsTrip() || {}).first || '';
      /* the boiler MFT that followed the trip: its two TA-9 inputs held at 0 (rows 21 / 22 BOILER MFT 2 / 1) */
      for (const net of [21, 22]) AN.turbine('fault', { id: 'TA-9', net, on: 0 });
      run(5, dt);
      o.held = ((AN.tcsTrip() || {}).held || []).filter(Boolean);
      o.r = AN.turbine('tripreset') || '';
      run(6, dt);
      o.trip1 = (AN.tcsTrip() || {}).first || '';
      return o;
    }, dt);
  for (const dt of [0.5, 1]) {
    const o = await one(dt);
    console.log(JSON.stringify(o));
    ck(o.tr === '' && /MANUAL TRIP/.test(o.trip0), dt + ' s steps: Turbine trip from 150 MW latches MANUAL TRIP');
    ck(o.trip1 === '', dt + ' s steps: TURBINE RESET clears it (held before: ' + (o.held.join(', ') || 'none') + ')');
  }
  ck(!errs.length, 'no page error' + (errs.length ? ': ' + errs[0] : ''));
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
