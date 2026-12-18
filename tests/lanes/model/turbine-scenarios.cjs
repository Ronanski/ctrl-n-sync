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
  /* 5. valve tests at 150 MW (tcs.js TCE220 / 222 / 224 / 226): the MSV(A) partial stroke to 85 % takes no MW (the MSV area at full stroke =
     the CV group at 140 %, 0.85 x 1.4 > the CV lift 0.95) and comes back full open; the CV(A) partial test (sheets, above 76 MW) closes CV(A) 10 % and back;
     the CRV(A) test shuts ICV(A) then RSV(A) and reopens them, the other side passes the IP steam (one side shut = 94 % flow, TCS_VT_K) */
  {
    const E = await fresh(),
      U = E.AN.unit,
      mw0 = U.MW,
      vt = () => U.tb.vt || {};
    /* 2026-12-18: the CV PARTIAL TEST runs on the sheets; its load permissive is TCE222 A003 = NOT008 of CPL C007 76 / 75 MW (331DM09784
       page 149): only ABOVE 76 MW (the old model refused it above 75 MW, a misread). CV(A) closes 10 % of its lift and comes back */
    ok(E.AN.turbine('vtest', { v: 'cvA', op: 'partial' }) === '', 'CV(A) partial test accepted at ' + mw0.toFixed(0) + ' MW (TCE222: above 76 MW)');
    let lc = 9, lo0 = 1e9;
    for (let i = 1; i <= 2 * 200 && vt().sel; i++) {
      E.step(1);
      lo0 = Math.min(lo0, U.MW);
      if (Number.isFinite(vt().lA)) lc = Math.min(lc, vt().lA);
    }
    ok(!vt().sel && !(U.tc && U.tc.trip) && lc < 0.7 && lc > 0.55, 'CV(A) partial test done: CV(A) lift lowest ' + (100 * lc).toFixed(1) + ' %, no trip');
    ok(lo0 > mw0 - 1.5, 'MW held during the CV test: lowest ' + lo0.toFixed(1) + ' MW from ' + mw0.toFixed(1));
    ok(E.AN.turbine('vtest', { v: 'msvA', op: 'partial' }) === '', 'MSV(A) partial test accepted at 150 MW');
    let lo = 1e9, mMin = 1;
    for (let i = 1; i <= 2 * 420 && vt().sel; i++) {
      E.step(1);
      lo = Math.min(lo, U.MW);
      if (vt().mA != null) mMin = Math.min(mMin, vt().mA);
    }
    ok(!vt().sel && !(U.tc && U.tc.trip), 'MSV(A) test done, no trip (MSV(A) lowest ' + (100 * mMin).toFixed(1) + ' %)');
    ok(mMin <= 0.86 && mMin >= 0.84, 'MSV(A) stroked to 85 % (TCE220 CPL 85 / 86 %)');
    ok(lo > mw0 - 1.5, 'MW held during the MSV test: lowest ' + lo.toFixed(1) + ' MW from ' + mw0.toFixed(1));
    ok(E.AN.turbine('vtest', { v: 'crvA', op: 'close' }) === '', 'CRV(A) test accepted at 150 MW');
    let iMin = 1, rMin = 1, lo2 = 1e9;
    for (let i = 1; i <= 2 * 180 && vt().sel; i++) {
      E.step(1);
      lo2 = Math.min(lo2, U.MW);
      iMin = Math.min(iMin, vt().iA != null ? vt().iA : 1);
      rMin = Math.min(rMin, vt().rA != null ? vt().rA : 1);
    }
    ok(iMin <= 0.001 && rMin <= 0.03, 'CRV(A): ICV(A) ' + (100 * iMin).toFixed(1) + ' %, RSV(A) ' + (100 * rMin).toFixed(1) + ' % at the lowest');
    ok(!vt().sel && !(U.tc && U.tc.trip) && vt().iA >= 1 && vt().rA >= 1, 'CRV(A) test complete, both reopened, no trip');
    ok(lo2 > mw0 - 15, 'MW during the CRV test: lowest ' + lo2.toFixed(1) + ' MW (the IP side B carries the steam)');
  }
  /* 6. WARM / HOT restart states (src/data/stwarm.txt / sthot.txt, the physics-trip save points of the start screen): the ATS start-up
     mode follows the lower of the HP first stage and reheat bowl metal (tcs.js TCS.modes, 310SC90-775 Fig. 1 / 2: WARM 230 ~ 420 C, HOT
     above 420 C); ROLL is refused while the turbine is tripped; TURBINE RESET is refused while a trip input holds (here BOILER MFT: the
     boiler is bottled up, no fire). The full run-up needs a boiler restart first (not in this test) */
  for (const [k, mode, lo, hi] of [
    ['warm', 'warm', 230, 420],
    ['hot', 'hot', 420, 1e9]
  ]) {
    const E = await fresh(),
      U = E.AN.unit,
      zlib = require('zlib'),
      fs = require('fs'),
      txt = fs.readFileSync(path.resolve(__dirname, '..', '..', '..', 'src', 'data', 'st' + k + '.txt'), 'utf8');
    E.ctx.__sp = JSON.parse(zlib.gunzipSync(Buffer.from(txt, 'base64')).toString());
    await E.js('DITL150.savePut(__sp)');
    E.step(4);
    const c = U.tc,
      m = Math.min(c.Thp, c.Trh);
    ok(c.mode === mode && m >= lo && m < hi, k + ': ATS mode ' + c.mode + ' at metal ' + m.toFixed(0) + ' C (band ' + lo + ' ~ ' + (hi > 1e8 ? '' : hi) + ' C)');
    const r1 = E.AN.turbine('roll');
    ok(/press TURBINE RESET first/.test(r1), k + ': ROLL refused while tripped (' + r1 + ')');
    const r2 = E.AN.turbine('tripreset');
    ok(/BOILER MFT/.test(r2), k + ': TURBINE RESET refused, held by the boiler MFT (' + r2 + ')');
  }
  process.exit(bad ? 1 : 0);
})();
