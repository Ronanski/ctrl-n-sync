/* Phase 12 RIN 2026-11-29: turbine scenarios from the 150 MW start, judged by the TCS trip logic (IBD TA-9 / TA-17 / TA-18) and the
   physics, not by a plant record. One fresh plant per case.
   1. TURBINE TRIP (TA-1 push button): the main steam cut within 1 s and every valve shut within 1.5 s (the trip scan + the closing
      times of turbine.js AN_TBV, derived from the actuators),
      no speed rise above 3600 rpm + 0.5 % (the steam behind shut valves only), 52G open, the HP bypass (ABC-050) takes the main steam
      within 10 s and the LP bypass (ABC-051) the reheat steam within 30 s, the speed falls on the swing equation with the type-test
      losses (unit.js anTbCoast: 6.2 rpm/s at 3600 rpm CALC, between 4 and 8 here).
   2. SHAFT VIBRATION VERY HIGH (IBD TA-17, page 36): No.1 X >= 0.200 mm ALONE does not trip (the A gate needs ANY OTHER shaft HIGH >=
      0.125 mm, TA-18); with No.2 X high too it trips after the 3 s DI timer, first out NO.1 TURBINE SHAFT VIBRATION VERY HIGH TRIP.
      The TSI value is held by the test (the model has no vibration fault): it tests the trip path of the logic, not a cause.
   3. TURBINE OVERSPEED: a 52G opening at 150 MW (full load rejection) stays under the overspeed trip (IBD TA-15, 2/3 at 110.5 %): no trip, PLU fires. */
const path = require('path'),
  W = require(path.resolve(__dirname, '..', '..', '..', 'tools', 'trace', 'world.cjs'));
let bad = 0;
const ok = (c, t) => {
  if (!c) bad++;
  console.log((c ? 'PASS ' : 'FAIL ') + t);
};
const hold = (U, k, v) => Object.defineProperty(U, k, { get: () => v, set: () => {}, configurable: true });
const fresh = async () => {
  const E = W.load();
  await E.start('150');
  E.step(4);
  return E;
};
(async () => {
  /* 1. turbine trip */
  {
    const E = await fresh(),
      U = E.AN.unit;
    E.js("AN.turbine('trip')");
    let pk = 0, shut = NaN, cut = NaN, hpb = NaN, lpb = NaN;
    const r0 = [];
    for (let i = 1; i <= 120; i++) {
      E.step(1);
      const t = i / 2;
      pk = Math.max(pk, U.tb.rpm);
      if (isNaN(cut) && !(U.ms > 0.5)) cut = t;
      if (isNaN(shut) && !(U.gv > 0.001) && !(U.tb.icv > 0.001)) shut = t;
      if (isNaN(hpb) && U.mhp > 20) hpb = t;
      if (isNaN(lpb) && U.qlp > 20) lpb = t;
      if (t === 20 || t === 30) r0.push(U.tb.rpm);
    }
    const dec = (r0[0] - r0[1]) / 10;
    ok(!!(U.tc && U.tc.trip), 'turbine tripped (' + (U.tc && U.tc.trip) + ')');
    ok(cut <= 1, 'no main steam to the turbine at ' + cut + ' s (the trip scan 0.5 s + MSV 0.38 s, AN_TBV)');
    ok(shut <= 1.5, 'CVs and ICVs read shut at ' + shut + ' s (+ ICV 0.47 s and one scan)');
    ok(pk <= 3600 * 1.005, 'speed peak ' + pk.toFixed(0) + ' rpm, no rise above 100.5 % after the trip');
    ok(!(U.MW > 0.5), '52G open, MW ' + U.MW.toFixed(1));
    ok(hpb <= 10, 'HP bypass passes the main steam at ' + hpb + ' s (<= 10 s), ' + (U.mhp || 0).toFixed(0) + ' T/H at 60 s');
    ok(lpb <= 30, 'LP bypass passes the reheat steam at ' + lpb + ' s (<= 30 s), ' + (U.qlp || 0).toFixed(0) + ' T/H at 60 s');
    ok(dec > 4 && dec < 8, 'coast-down ' + dec.toFixed(2) + ' rpm/s at 20 ~ 30 s (swing equation, CALC 6.2 at 3600 rpm)');
  }
  /* 2. shaft vibration very high */
  {
    const E = await fresh(),
      U = E.AN.unit;
    hold(U, 'loVx1', 0.21);
    E.step(20);
    ok(!(U.tc && U.tc.trip), 'No.1 X 0.21 mm alone: no trip for 10 s (TA-17 needs another shaft HIGH)');
    hold(U, 'loVx2', 0.13);
    let t = NaN;
    for (let i = 1; i <= 20 && isNaN(t); i++) {
      E.step(1);
      if (U.tc && U.tc.trip) t = i / 2;
    }
    ok(t >= 3 && t <= 5, 'with No.2 X 0.13 mm the turbine trips at ' + t + ' s (DI 3 s of TA-17)');
    ok(U.tc && U.tc.ib && U.tc.ib.first === 'NO.1 TURBINE SHAFT VIBRATION VERY HIGH TRIP', 'first out: ' + (U.tc && U.tc.ib && U.tc.ib.first));
  }
  /* 4. condenser vacuum very low (TA-9 input 1, AN_CD.Ptrip 0.26 ata): the condenser pressure is held by the test (the air in-leak fault
     cd.air grows over hours), so this is the trip path: 0.25 ata no trip, 0.27 ata trip with that first out */
  {
    const E = await fresh(),
      U = E.AN.unit;
    hold(U, 'cdP', 0.25);
    E.step(20);
    ok(!(U.tc && U.tc.trip), 'condenser 0.25 ata for 10 s: no trip (trip above 0.26 ata)');
    hold(U, 'cdP', 0.27);
    let t = NaN;
    for (let i = 1; i <= 20 && isNaN(t); i++) {
      E.step(1);
      if (U.tc && U.tc.trip) t = i / 2;
    }
    ok(t <= 2, 'condenser 0.27 ata: turbine trip at ' + t + ' s, first out ' + (U.tc && U.tc.ib && U.tc.ib.first));
    ok(U.tc && U.tc.ib && U.tc.ib.first === 'CONDENSER VACUUM VERY LOW TRIP', 'first out names the vacuum');
  }
  /* 3. full load rejection at 150 MW, under the overspeed trip */
  {
    const E = await fresh(),
      U = E.AN.unit;
    E.js("WORLD.ftrip('gen.52g',true)");
    let pk = 0, plu = false;
    for (let i = 1; i <= 20; i++) {
      E.step(1);
      pk = Math.max(pk, U.tb.rpm);
      plu = plu || !!U.tb.plu;
    }
    ok(plu, 'PLU (power load unbalance) fires on the 52G opening');
    ok(pk < 3600 * 1.105 && !(U.tc && U.tc.trip), 'peak ' + ((100 * pk) / 3600).toFixed(1) + ' %, under the overspeed trip 110.5 % (IBD TA-15 2/3), no trip');
  }
  process.exit(bad ? 1 : 0);
})();
