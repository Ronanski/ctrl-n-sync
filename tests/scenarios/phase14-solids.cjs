/* ACCEPTANCE Part 2 "Coal, limestone, sand, bottom ash, fly ash" (Phase 14, YUI 2026-12-11): each feeder, cooler and conveyor follows
   its DITL / PLC sheet. From the 150 MW start (headless world, tools/trace/world.cjs):
   - at 150 MW: coal feeders A ~ C RUNNING on DITL-19 / #B / #C and coal flowing (U.Fc); limestone rotofeed RUNNING on DITL-LS110 and
     limestone flowing (U.lmQ); the bottom ash screw coolers that DITL-21A says RUNNING; the sand injection system stopped (DITL-771
     SYSTEM STOP, no sand at steady load);
   - an MFT (DITL-03F EMERGENCY TRIP P.B. (OPC), as phase14-mft-causes.cjs opc-pb): every coal feeder STOPPED on its sheet within 2 s and
     the coal flow 0 within 5 s (DITL-19 trip on MFT), the rotofeed stopped on DITL-LS110 and the limestone flow 0, the sand system takes
     the MFT BOILER STOP of DITL-771; the bottom ash coolers stay with their own AUTO SEQUENCE (no MFT input on DITL-21A).
   Usage: node tests/scenarios/phase14-solids.cjs */
'use strict';
const path = require('path'),
  fs = require('fs'),
  { load } = require(path.join(__dirname, '..', '..', 'tools', 'trace', 'world.cjs'));
const HELP = eval(fs.readFileSync(path.join(__dirname, 'phase14-mft-causes.cjs'), 'utf8').match(/const HELP = (`[\s\S]*?`);/)[1]);
let bad = 0;
const ok = (c, t) => {
  if (!c) bad++;
  console.log((c ? 'PASS ' : 'FAIL ') + t);
};
(async () => {
  const E = load();
  await E.start('150');
  E.js(HELP);
  E.step(4);
  const st = () =>
    JSON.parse(
      E.js(`(() => {
        const g = (n, re) => {
          const s = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith(n)),
            q = (DUI.outs(s) || []).find(q => new RegExp(re).test(q.name));
          return q ? DUI.outVal(s, q.row) : null;
        };
        const U = AN.unit;
        return JSON.stringify({
          feed: ['DITL-19', 'DITL-19 #B', 'DITL-19 #C'].map(n => g(n, 'RUNNING · CRT')).join(''),
          fstop: ['DITL-19', 'DITL-19 #B', 'DITL-19 #C'].map(n => g(n, 'STOPPED · CRT')).join(''),
          Fc: +U.Fc,
          roto: g('DITL-LS110', 'ROTOFEED RUNNING'),
          lm: +U.lmQ,
          cool: ['DITL-21A', 'DITL-21A #B', 'DITL-21A #C', 'DITL-21A #D'].map(n => g(n, 'SCREW COOLER . RUNNING')).join(''),
          ctrip: ['DITL-21A', 'DITL-21A #B', 'DITL-21A #C', 'DITL-21A #D'].map(n => g(n, 'SCREW COOLER . TRIP')).join(''),
          sstop: g('DITL-771', 'SYSTEM STOP'),
          smft: g('DITL-771', 'MFT BOILER STOP'),
          mft: H.out('DITL-03A', 'MASTER FUEL TRIP')
        });
      })()`)
    );
  const a = st();
  ok(a.feed === '111' && a.Fc > 80, '150 MW: coal feeders A / B / C RUNNING (DITL-19) ' + a.feed + ', coal ' + a.Fc.toFixed(1) + ' T/H');
  ok(a.roto === 1 && a.lm > 0, '150 MW: limestone rotofeed RUNNING (DITL-LS110) ' + a.roto + ', limestone ' + a.lm.toFixed(2) + ' T/H');
  ok(/1/.test(a.cool) && a.ctrip === '0000', '150 MW: bottom ash screw coolers running (DITL-21A A ~ D) ' + a.cool + ', no trip ' + a.ctrip);
  ok(a.sstop === 1 && a.smft === 0, '150 MW: sand injection system stopped (DITL-771 SYSTEM STOP ' + a.sstop + '), no MFT stop ' + a.smft);
  E.js(`for (const r of [24, 25]) H.sh('DITL-03F').sig[r + ':S'] = false`);
  let tStop = NaN,
    tFc = NaN,
    tLm = NaN,
    b;
  for (let i = 1; i <= 120; i++) {
    E.step(1);
    b = st();
    if (isNaN(tStop) && b.feed === '000' && b.fstop === '111') tStop = i / 2;
    if (isNaN(tFc) && b.Fc < 0.1) tFc = i / 2;
    if (isNaN(tLm) && b.roto === 0 && b.lm < 0.01) tLm = i / 2;
  }
  ok(b.mft === 1, 'MFT by the OPC push button: MASTER FUEL TRIP ' + b.mft);
  ok(tStop <= 2, 'MFT: coal feeders A / B / C STOPPED on DITL-19 at ' + tStop + ' s');
  ok(tFc <= 5, 'MFT: coal flow 0 at ' + tFc + ' s');
  ok(tLm <= 60, 'MFT: limestone rotofeed stopped (DITL-LS110) and limestone flow 0 at ' + tLm + ' s');
  ok(b.smft === 1 && b.sstop === 1, 'MFT: sand injection takes the MFT BOILER STOP (DITL-771) ' + b.smft + ', system stopped ' + b.sstop);
  ok(b.ctrip === '0000', 'MFT: bottom ash coolers keep their AUTO SEQUENCE, no cooler trip ' + b.ctrip + ' (running ' + b.cool + ')');
  console.log((bad ? 'FAIL' : 'PASS') + ' phase14-solids: ' + bad + ' failed');
  process.exit(bad ? 1 : 0);
})();
