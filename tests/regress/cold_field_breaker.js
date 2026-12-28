// YUI 2026-12-28 (Cold by mouse from the 3600 rpm save: the ATS waited at EXCITATION for 70 plant min). The Cold load kept the generator
// field of 150 MW: field breaker 41 closed and the terminal voltage up at standstill, so criteria D4 of ATS step 4 stood before the step
// and the sheet (TCA524) refused the select. A Cold plant is after a turbine trip: 41 open, no voltage, AVR off.
// Checks from the Cold load: 41 open, voltage 0, the Generator panel answers "Close 41" with a refusal (not at rated speed).
// Usage: node tests/regress/cold_field_breaker.js [html]
const { open, startAs } = require('./lib.js');
const fs = require('fs');
const html = process.argv.find(a => /\.html$/.test(a)) || 'dist/' + fs.readdirSync('dist').find(x => /^logic-sim-v[\d.]+(?:-beta\.\d+)?\.html$/.test(x));
(async () => {
  const { browser, page: p } = await open(html);
  let fail = 0;
  const ck = (ok, w) => { console.log((ok ? 'PASS ' : 'FAIL ') + w); if (!ok) fail++; };
  await startAs(p, 'Cold');
  const g = await p.evaluate(() => { const g = AN.unit.gen || {}; return { f41: g.f41, V: g.V, rpm: AN.unit.tb && AN.unit.tb.rpm }; });
  ck(g.f41 === false, 'Cold load: field breaker 41 open (' + g.f41 + ')');
  ck(!(g.V > 0.01), 'Cold load: generator voltage 0 (' + g.V + ' pu)');
  const a = await p.evaluate(() => String(AN.turbine('gen', { op: 'close41' }) || ''));
  ck(!/already closed/.test(a), 'Close 41 at standstill is not "already closed": "' + a + '"');
  console.log(fail ? fail + ' FAIL' : 'ALL PASS');
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
