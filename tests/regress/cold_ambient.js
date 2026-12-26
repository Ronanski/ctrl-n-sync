// Cold load is at the room (YUI 2026-12-26, Cold by mouse piece 1). anUnitCold (unit.js) left the cyclone lining (hot face Tcy, back
// TcyB), the gas leaving it (tgB) and the outlet thermocouples (tcCy, gCy) at the 150 MW anchors (844 / 855 / 316 / 824 C). Since the
// doorway exchange of cfb.js (PR 970) the lining gives its heat back to the bed with the fans stopped: the bed of a Cold plant rose
// 30 -> 123 C in 20 plant minutes with no fire, fans, oil or coal. Checks: after the Cold load every one of these is the ambient, and
// with Run and nothing started the bed stays at the ambient for 300 plant seconds.
// Usage: node tests/regress/cold_ambient.js [html]
const { open, startAs, pressRun } = require('./lib.js');
const fs = require('fs');
const html = process.argv.find(a => /\.html$/.test(a)) || 'dist/' + fs.readdirSync('dist').find(x => /^logic-sim-v[\d.]+(?:-beta\.\d+)?\.html$/.test(x));
(async () => {
  const { browser, page: p } = await open(html);
  let fail = 0;
  const ck = (ok, w) => {
    console.log((ok ? 'PASS ' : 'FAIL ') + w);
    if (!ok) fail++;
  };
  await startAs(p, 'Cold');
  const u = await p.evaluate(() => {
    const U = AN.unit;
    return { a: U.Tamb, Tcy: U.Tcy, TcyB: U.TcyB, tgB: U.tgB, tcCy: U.tcCy, gCy: Array.isArray(U.gCy) ? U.gCy[0] : U.gCy, Tb: U.Tb };
  });
  for (const k of ['Tcy', 'TcyB', 'tgB', 'tcCy', 'gCy', 'Tb']) ck(Math.abs(u[k] - u.a) < 0.01, 'Cold load ' + k + ' ' + (+u[k]).toFixed(1) + ' C = ambient ' + u.a + ' C');
  await pressRun(p);
  await p.evaluate(() => (AN.spd = 10));
  const T = () => p.evaluate(() => AN.unit.t);
  const t0 = await T();
  while ((await T()) - t0 < 300) await p.waitForTimeout(300);
  const tb = await p.evaluate(() => +AN.unit.Tb);
  ck(Math.abs(tb - u.a) < 1, 'bed after 300 s with nothing started ' + tb.toFixed(1) + ' C (ambient ' + u.a + ' C)');
  console.log(fail ? fail + ' FAIL' : 'ALL PASS');
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
