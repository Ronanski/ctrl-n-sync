// Cold load is at the room (YUI 2026-12-26, Cold by mouse piece 1; coordinator: close the whole class). The Cold load starts from the
// 150 MW anchors and anUnitCold (unit.js) puts the plant cold; every store it missed kept its 150 MW value: the cyclone lining (844 C,
// which since PR 970 heats the bed with the fans stopped: bed 30 -> 123 C in 20 plant minutes with no fire), the deaerator water (159 C),
// the HP heater shells (195 / 245 C), the condenser (100 C, then the LP heaters and the condensate), the bed ash coolers (TT-BH1060-D1
// 817 C), the generator (90 C), the cooling water. Checks, from the Cold load with Run and nothing started for 600 plant seconds:
//  1. the named stores of the lining and the bed at the ambient;
//  2. EVERY temperature transmitter of the field (U.fld TT / TI / TE, so a store added later that reaches a transmitter is caught) within
//     2 C of the ambient, except OPEN below;
//  3. the bed still at the ambient.
// OPEN (not a start value, so not fixed here): the steam temperatures of the turbine path read from the steam tables with no steam:
// main steam at the turbine TT-MS1007 (anMsT at no flow, 100 C = saturation at 1 ata) and the extraction lines TT-TS1014 / 1018 / 1023 /
// 1027 (tbPath keeps the stage enthalpies when nothing flows: 408 / 303 / 178 / 100 C). They are printed on their own line.
// Usage: node tests/regress/cold_ambient.js [html]
const { open, startAs, pressRun } = require('./lib.js');
const fs = require('fs');
const html = process.argv.find(a => /\.html$/.test(a)) || 'dist/' + fs.readdirSync('dist').find(x => /^logic-sim-v[\d.]+(?:-beta\.\d+)?\.html$/.test(x));
const OPEN = ['TTMS1007', 'TTTS1014', 'TTTS1018', 'TTTS1023', 'TTTS1027'];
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
    return { a: U.Tamb, Tcy: U.Tcy, TcyB: U.TcyB, tgB: U.tgB, tcCy: U.tcCy, gCy: Array.isArray(U.gCy) ? U.gCy[0] : U.gCy, da: U.da && U.da.T, cdTs: U.cdTs };
  });
  for (const k of ['Tcy', 'TcyB', 'tgB', 'tcCy', 'gCy', 'da', 'cdTs']) if (u[k] != null) ck(Math.abs(u[k] - u.a) < 1, 'Cold load (a few seconds after) ' + k + ' ' + (+u[k]).toFixed(1) + ' C = ambient ' + u.a + ' C');
  await pressRun(p);
  await p.evaluate(() => (AN.spd = 30));
  const T = () => p.evaluate(() => AN.unit.t);
  const t0 = await T();
  while ((await T()) - t0 < 600) await p.waitForTimeout(300);
  const r = await p.evaluate(() => ({ tb: +AN.unit.Tb, tt: Object.entries(AN.unit.fld).filter(([k, v]) => /^T[TIE]/.test(k) && typeof v === 'number' && isFinite(v)) }));
  const off = r.tt.filter(([k, v]) => Math.abs(v - u.a) > 2);
  const bad = off.filter(([k]) => !OPEN.includes(k)),
    open1 = off.filter(([k]) => OPEN.includes(k));
  ck(r.tt.length > 50, r.tt.length + ' temperature transmitters read');
  ck(!bad.length, 'every temperature transmitter within 2 C of the ambient after 600 s' + (bad.length ? ': ' + bad.map(x => x[0] + ' ' + (+x[1]).toFixed(1)).join(', ') : ''));
  console.log('OPEN (steam with no steam, turbine path) ' + (open1.map(x => x[0] + ' ' + (+x[1]).toFixed(1)).join(', ') || 'none'));
  ck(Math.abs(r.tb - u.a) < 1, 'bed after 600 s with nothing started ' + r.tb.toFixed(1) + ' C (ambient ' + u.a + ' C)');
  console.log(fail ? fail + ' FAIL' : 'ALL PASS');
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
