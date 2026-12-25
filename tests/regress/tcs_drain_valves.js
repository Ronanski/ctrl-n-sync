// The turbine drain valves move by their push buttons (YUI 2026-12-26, Hot start by mouse from KANA's Hot save: the automatic start-up
// waited in TURBINE PREPARATION for good). CRI 1.25 DRAIN VALVE OPEN (TCA543 A001) = the six seat drains full open (MSV A / B, CV A / B
// above seat, CRV A / B below seat; IBD 310SC90-794 TC-1, 2, 7, 8, 12, 13). On those sheets the open / close command leaves the 3 s pulse
// through the box OPEN / CLOSE to the MCC; the reader cut that wire, so the MCC nets that move the valve (tcs-dev.js TCS_DEV) had no
// source and no drain ever moved. The sheets also had no push button on any screen (tcs-trip.js TCS_IBD_PBN).
// Checks, from Start at 150 MW (drains closed, transfer done): MANUAL then OPEN on each of the six opens it full (35 s travel);
// CRI 1.25 is then made; CLOSE on TC-1 closes it again and CRI 1.25 drops.
// Usage: node tests/regress/tcs_drain_valves.js [html]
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
  const o = await page.evaluate(() => {
    AN.run = false;
    AN.reset();
    ditlStates();
    AN.plantLoad150();
    DITL150.apply();
    const C1 = AN.sheets.find(s => s.name === 'ABC-001C');
    const run = sec => {
      for (let i = 0; i < sec * 2; i++) {
        WORLD.live = true;
        AN.stepSet(C1, 0.5);
        WORLD.tick(0.5);
      }
    };
    const DR = [['TC-1', 'msvA'], ['TC-2', 'msvB'], ['TC-7', 'cvA'], ['TC-8', 'cvB'], ['TC-12', 'crvA'], ['TC-13', 'crvB']];
    const pos = () => DR.map(d => Math.round((((AN.unit.dev || {}).mov || {})[d[1]] || {}).p || 0));
    const cri = () => {
      const p = AN.tce();
      return +p.v[p.idx.get('TCA543:a001')] || 0;
    };
    const r = {};
    run(5);
    r.p0 = pos();
    r.c0 = cri();
    r.pb = DR.map(d => (AN.turbine('ibd', { id: d[0], pb: 'MANUAL' }) || '') + (AN.turbine('ibd', { id: d[0], pb: 'OPEN' }) || ''));
    run(40);
    r.p1 = pos();
    r.c1 = cri();
    r.cl = AN.turbine('ibd', { id: 'TC-1', pb: 'CLOSE' }) || '';
    run(40);
    r.p2 = pos();
    r.c2 = cri();
    return r;
  });
  console.log(JSON.stringify(o));
  ck(o.p0.every(x => x === 0) && o.c0 === 0, 'Start at 150 MW: the six seat drains closed, CRI 1.25 not made');
  ck(o.pb.every(x => x === ''), 'MANUAL and OPEN taken by the six sheets');
  ck(o.p1.every(x => x === 100) && o.c1 === 1, 'after OPEN: all six full open, CRI 1.25 DRAIN VALVE OPEN made');
  ck(o.cl === '' && o.p2[0] === 0 && o.p2.slice(1).every(x => x === 100) && o.c2 === 0, 'CLOSE on TC-1: the MSV A drain closes, CRI 1.25 drops');
  ck(!errs.length, 'no page error' + (errs.length ? ': ' + errs[0] : ''));
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
