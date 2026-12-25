/* KANA 2026-12-25: the turbine trips through the IBD gates in the WHOLE engine at 150 MW (tools/trace/world.cjs), rebuilt from the old desk
   test of the regress folder, tcs_ibd_desk (tcs-sheets.js alone in a vm, which no longer loads: it needs tcs-tpc / tcs-dcs / the turbine
   constants). The causes are made the way the plant makes them, not set by hand:
   - CONTROL OIL PRESSURE VERY LOW (IBD TA-13): COP-B to MANUAL, COP-A stopped (TCE305 / 310, MANUAL needed): the control oil falls and the
     turbine trips, first out CONTROL OIL;
   - COP-A started again: TRIP RESET is still refused, held by BOILER MFT and the trip oil (at 150 MW the turbine trip is a unit trip);
   - TURBINE MANUAL TRIP (CCR, TA-1): MANUAL TRIP;
   - TCS MAJOR TROUBLE (IBD TA-9, a fault of the Plant menu): the turbine trips on it and the standby main oil pump starts;
   Covered elsewhere and not repeated: vacuum very low (tests/regress/plant_utilities.js), overspeed and the TA-1 trip physics
   (tests/lanes/model/turbine-scenarios.cjs), the oil pump standby starts (tests/lanes/integrator/tcs-motors.cjs).
   Usage: node tests/lanes/integrator/tcs-ibd-trips.cjs */
const path = require('path');
const { load } = require(path.join(__dirname, '../../../tools/trace/world.cjs'));
(async () => {
  const E = load();
  await E.start('150');
  const U = () => E.AN.unit,
    c = () => U().tc || U().tco,
    ta1 = () => {
      const x = c();
      return x && x.ib && x.ib.v['TA-1'] ? x.ib.v['TA-1'][3] : NaN;
    },
    sec = s => E.step(s * 2),
    op = (p, o) => E.AN.turbine('oil', { p, op: o });
  let bad = 0;
  const ok = (x, t) => {
    console.log((x ? 'PASS ' : 'FAIL ') + t);
    if (!x) bad++;
  };
  sec(10);
  ok(ta1() === 1 && !c().trip, '150 MW latched (TA-1 = ' + ta1() + '), no trip');
  /* manual trip */
  E.AN.turbine('trip');
  sec(3);
  ok(c().trip === 'MANUAL TRIP', 'TURBINE MANUAL TRIP: "' + c().trip + '"');
  /* the turbine trip to the boiler side: TCS-DI1003 "#1 Turbine trip" (STN102 I.0400, ABC-050) broadcast to STN101 M.3200 "T/B TRIP (BC FROM
     S2)" on ABC-001C / 010 / 013 (unit.js U.bcast), and the house operation OR of ABC-013 (M.3200, M.3220, M.3221) */
  const bc = E.js(`(()=>{const S=n=>AN.sheets.find(s=>s.name===n).S,v=(n,t)=>{const T=S(n),i=T.lab.findIndex(l=>l&&String(l.t).trim()===t);return i<0?NaN:+T.rt.v[i]};
    const T=S('ABC-013'),m=T.lab.findIndex(l=>l&&String(l.t).trim()==='M.3200'),g=T.ord.find(b=>b.k==='OR'&&(b.i||[]).includes(m));
    return {i400:v('ABC-050','I.0400'),c:v('ABC-001C','M.3200'),d:v('ABC-010','M.3200'),e:v('ABC-013','M.3200'),or:g?+T.rt.v[g.o[0]]:NaN}})()`);
  ok(bc.i400 === 1 && bc.c === 1 && bc.d === 1 && bc.e === 1 && bc.or === 1, 'turbine trip broadcast: I.0400 ' + bc.i400 + ', M.3200 on ABC-001C / 010 / 013 ' + [bc.c, bc.d, bc.e].join(' / ') + ', ABC-013 house operation OR ' + bc.or);
  await E.start('150');
  sec(10);
  /* the TCS MAJOR TROUBLE input net of IBD TA-9, from the generated netlist itself (310SC90-794) */
  const vm = require('vm'),
    cx = {};
  vm.createContext(cx);
  vm.runInContext(require('fs').readFileSync(path.join(__dirname, '../../../src/analog/engine/tcs-ibd-data.js'), 'utf8') + ';this.X = TCS_IBD_SHEETS', cx);
  const m = cx.X.find(s => s.id === 'TA-9').i.find(i => /TCS MAJOR/.test(i[1]))[0];
  E.AN.turbine('fault', { id: 'TA-9', net: m, on: true });
  sec(3);
  ok(c().mop[1] === true && /TCS MAJOR/.test(c().trip || ''), 'TCS MAJOR TROUBLE (TA-9 net ' + m + '): MOP-B ' + c().mop[1] + ', trip "' + c().trip + '"');
  /* a fresh 150 MW plant for the control oil case */
  await E.start('150');
  sec(10);
  /* 1. control oil very low */
  op('copB', 'man');
  sec(1);
  const r1 = op('copA', 'man') + op('copA', 'stop');
  let t = 0;
  for (; t < 120 && !c().trip; t++) sec(1);
  ok(/CONTROL OIL/.test(c().trip || ''), 'COP-A stopped, COP-B in MANUAL ' + JSON.stringify(r1) + ': trip after ' + t + ' s = "' + c().trip + '"');
  /* the cause gone (COP-A running again), TRIP RESET is still refused: at 150 MW the turbine trip tripped the boiler (BOILER MFT, unit
     trip) and dumped the trip oil; both hold TA-1 until the unit is reset (IBD TA-1 reset group). The desk test reset at once because it had
     no boiler */
  op('copA', 'start');
  sec(20);
  const rr = E.AN.turbine('tripreset');
  sec(5);
  ok(/BOILER MFT/.test(rr) && ta1() === 0, 'COP-A running again, TRIP RESET refused: ' + JSON.stringify(rr) + ', TA-1 = ' + ta1());
  /* main steam temperature very low at load (IBD TA-11, the TRIP column of the set point table: 427.2 C at 104.2 kg/cm2 first stage up to
     432 C at 150): the main steam temperature transmitter (TICMS1004 PV, the signal the TCS reads) held at 400 C, as a transmitter fault
     of the Plant menu holds an AI; the line, the first stage pressure and the IBD gates are the engine's own */
  await E.start('150');
  sec(10);
  E.js(`(()=>{for(const s of AN.sheets){if(!s.S)continue;const q=(AN.hmiCtrls(s.S)||[]).find(x=>x.tag==='TICMS1004');if(q&&q.q&&q.q.pv!=null){s.S.rt.force[q.q.pv]=400;return}}})()`);
  sec(12);
  ok(/MAIN STEAM/.test(c().trip || ''), 'main steam temperature 400 C at 150 MW: trip "' + c().trip + '"');
  /* Cold start (the start screen "Cold": AN.plantCold after the 150 MW load, hmi-op.js): the turbine is not reset (TA-1 = 0) and no
     trip event stands (nothing tripped a running turbine) */
  await E.start('150');
  E.js('AN.plantCold()');
  sec(10);
  ok(ta1() === 0 && !c().trip, 'Cold: not reset (TA-1 = ' + ta1() + '), no trip event "' + (c().trip || '') + '"');
  console.log(bad ? 'FAILED ' + bad : 'ALL PASS');
  process.exit(bad ? 1 : 0);
})();
