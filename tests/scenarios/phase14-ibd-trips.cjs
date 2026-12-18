/* ACCEPTANCE Part 2 "Turbine trips" (Phase 14 prep, YUI 2026-12-11): every trip input of IBD TA-9 (TURBINE TRIP COMMAND) whose process
   value the model has, from the 150 MW start, one fresh plant per case. The value is held by the test (Object.defineProperty, as
   tests/lanes/model/turbine-scenarios.cjs does): first on the normal side of the comparator's OFF point for 10 s (no trip), then just
   past its ON point (trip within the DI timer + 2 scans, and the first out of TA-9 names that trip). The ON / OFF points are the CMP
   blocks of the IBD sheets as the app reads them (AN.tcsIbdSheets(), [dir, ON, OFF, unit]); they are read live here and printed, so the
   test fails when a sheet reading changes.
   Cases with no model value for the PV are listed at the end, with the reason (no case is made up for them).
   Usage: node tests/scenarios/phase14-ibd-trips.cjs [case ...] */
'use strict';
const path = require('path'),
  W = require(path.resolve(__dirname, '..', '..', 'tools', 'trace', 'world.cjs'));
let bad = 0;
const ok = (c, t) => {
  if (!c) bad++;
  console.log((c ? 'PASS ' : 'FAIL ') + t);
};
const hold = (o, k, v) => Object.defineProperty(o, k, { get: () => v.x, set: () => {}, configurable: true });
/* the CMP of sheet id that reads input net n, as the app parsed the drawing: [dir 1 = ON >= / 0 = ON <=, ON, OFF, unit] */
const cmpOf = (AN, id, k) => {
  const s = AN.tcsIbdSheets().find(x => x.id === id);
  return s ? s.g.filter(g => g[0] === 'CMP')[k] : null;
};
/* [name, sheet, which CMP (index among the sheet's CMP blocks, the 2/3 trip comparators), set the PV, first out of TA-9, normal, past]
   normal / past: a function of the CMP [dir, ON, OFF] */
const CASES = [
  ['vacuum', 'TA-10', 0, (E, v) => hold(E.AN.unit, 'cdP', v), 'CONDENSER VACUUM VERY LOW TRIP'],
  ['control-oil', 'TA-13', 0, (E, v) => hold(E.AN.unit, 'loCtl', v), 'CONTROL OIL PRESS. VERY LOW TRIP'],
  ['bearing-oil', 'TA-13', 2, (E, v) => hold(E.AN.unit, 'loBrg', v), 'BEARING OIL PRESS. VERY LOW TRIP'],
  ['trip-oil', 'TA-14', 2, (E, v) => hold(E.AN.unit, 'loTrip', v), 'TURBINE TRIP OIL PRESS. VERY LOW TRIP'],
  ['hood-temp', 'TA-14', 1, (E, v) => hold(E.AN.unit.tc, 'Tx', v), 'LP TURBINE EXHAUST HOOD STEAM TEMP. VERY HIGH TRIP'],
  ['hp-exhaust-temp', 'TA-20', 1, (E, v) => hold(E.AN.unit.xt.T, 'cr', v), 'HP TURBINE EXHAUST STEAM TEMP. VERY HIGH TRIP'],
  ['overspeed', 'TA-15', 1, (E, v) => hold(E.AN.unit.tb, 'rpm', { get x() { return (v.x / 100) * 3600; } }), 'TURBINE SPEED (TURBINE OVERSPEED) TRIP']
];
const VIB = [
  ['vib-2', 'loVx2', 'loVx1', 'NO.2 TURBINE SHAFT VIBRATION VERY HIGH TRIP'],
  ['vib-3', 'loVx3', 'loVx1', 'NO.3 GEN. SHAFT VIBRATION VERY HIGH TRIP'],
  ['vib-4', 'loVx4', 'loVx1', 'NO.4 GEN. SHAFT VIBRATION VERY HIGH TRIP']
];
const want = process.argv.slice(2);
const fresh = async () => {
  const E = W.load();
  await E.start('150');
  E.step(4);
  return E;
};
const tripAt = (E, n) => {
  const U = E.AN.unit;
  for (let i = 1; i <= n; i++) {
    E.step(1);
    if (U.tc && U.tc.trip) return i / 2;
  }
  return NaN;
};
const first = U => U.tc && U.tc.ib && U.tc.ib.first;
(async () => {
  for (const [nm, id, k, set, fo] of CASES) {
    if (want.length && !want.includes(nm)) continue;
    const E = await fresh(),
      U = E.AN.unit,
      c = cmpOf(E.AN, id, k);
    if (!c) {
      ok(false, nm + ': no CMP ' + k + ' on ' + id);
      continue;
    }
    const [dir, on, off, unit] = c[3],
      span = Math.abs(on - off) || Math.abs(on) * 0.02,
      normal = dir ? off - span : off + span,
      past = dir ? on + span * 0.2 : on - span * 0.2,
      v = { x: normal };
    set(E, v);
    E.step(20);
    ok(!(U.tc && U.tc.trip), nm + ': ' + normal.toFixed(3) + ' ' + unit + ' (normal side of OFF ' + off + ') for 10 s, no trip');
    v.x = past;
    const t = tripAt(E, 20);
    ok(t <= 4, nm + ': ' + past.toFixed(3) + ' ' + unit + ' (past ON ' + (dir ? '>= ' : '<= ') + on + ', ' + id + ') trips at ' + t + ' s');
    ok(first(U) === fo, nm + ': first out ' + first(U));
  }
  for (const [nm, k1, k2, fo] of VIB) {
    if (want.length && !want.includes(nm)) continue;
    const E = await fresh(),
      U = E.AN.unit;
    hold(U, k1, { x: 0.21 });
    E.step(20);
    ok(!(U.tc && U.tc.trip), nm + ': ' + k1 + ' 0.21 mm alone, no trip for 10 s (TA-17 A gate needs another shaft HIGH, TA-18 >= 0.125)');
    hold(U, k2, { x: 0.13 });
    const t = tripAt(E, 20);
    ok(t >= 3 && t <= 5, nm + ': with ' + k2 + ' 0.13 mm trips at ' + t + ' s (DI 3 s of TA-17)');
    ok(first(U) === fo, nm + ': first out ' + first(U));
  }
  for (const [nm, key, fo] of [
    ['86g-a', 'a', 'GEN./UNIT TRANS. PROTECTION A & GEN. LOCKOUT RELAY A'],
    ['86g-b', 'b', 'GEN./UNIT TRANS. PROTECTION B & GEN. LOCKOUT RELAY B']
  ]) {
    if (want.length && !want.includes(nm)) continue;
    const E = await fresh(),
      U = E.AN.unit,
      L = U.lo86 || (U.lo86 = { a: false, b: false, t: false, why: '' });
    hold(L, key, { x: true });
    const t = tripAt(E, 20);
    ok(t <= 2, nm + ': lockout relay 86G-' + key.toUpperCase() + ' trips the turbine at ' + t + ' s');
    ok(first(U) === fo, nm + ': first out ' + first(U));
  }
  /* MAIN STEAM TEMP. VERY LOW (TA-11): 2/3 variable comparators, the trip line a function of the HP first stage pressure (tcs-trip.js
     TCS_MST_LOW, TCS_MST from the sheet), on the MID of TE-MSn902 = the PV of TICMS1004 (tcs.js tcsPV). The PV net of the controller is
     forced (S.rt.force, as tools/alarms/force.cjs does): 520 C for 10 s, then 400 C */
  if (!want.length || want.includes('mst-low')) {
    const E = await fresh(),
      U = E.AN.unit,
      AN = E.AN;
    let pv = null;
    for (const sh of AN.sheets) {
      if (!sh.S || /^ABC-000/.test(sh.name) || !AN.hmiCtrls) continue;
      const q = (AN.hmiCtrls(sh.S) || []).find(x => x.tag === 'TICMS1004');
      if (q && q.q && q.q.pv != null) {
        pv = { S: sh.S, n: q.q.pv };
        break;
      }
    }
    ok(!!pv, 'mst-low: TICMS1004 PV net found');
    if (pv) {
      pv.S.rt.force[pv.n] = 520;
      E.step(20);
      ok(!(U.tc && U.tc.trip), 'mst-low: main steam 520 C for 10 s, no trip');
      pv.S.rt.force[pv.n] = 400;
      const t = tripAt(E, 20);
      ok(t <= 4, 'mst-low: main steam 400 C trips at ' + t + ' s (TA-11 line at the 150 MW first stage pressure)');
      ok(first(U) === 'MAIN STEAM TEMP. VERY LOW TRIP', 'mst-low: first out ' + first(U));
    }
  }
  /* HP TURBINE INLET / EXHAUST DIFF. PRESS. (TA-21, the line of TCS_DP on the first stage pressure PT-ST1001 ABC-052 AI0883) and HP
     TURBINE EXHAUST STEAM PRESS. VERY HIGH (TA-22, 2/3 >= 44.9 kg/cm2 g): both read the cold reheat pressure PT-CR1006 (ABC-019 AI0529,
     tcs-trip.js tcsCrp). Its AI input is held: the model value for 10 s (no trip), then 5 kg/cm2 (the difference far over the line) or
     46 kg/cm2 g (over 44.9) */
  for (const [nm, x, fo] of [
    ['hp-dp', 5, 'HP TURBINE INLET/EXHAUST STEAM DIFF. PRESS. VERY HIGH TRIP'],
    ['hp-exh-p', 46, 'HP TURBINE EXHAUST STEAM PRESS. VERY HIGH TRIP']
  ]) {
    if (want.length && !want.includes(nm)) continue;
    const E = await fresh(),
      U = E.AN.unit,
      S = E.AN.sheets.find(q => q.name === 'ABC-019').S,
      v = { x: null };
    for (const b of S.blk.filter(z => z.k === 'AI' && z.o && /AI0529$/.test((E.AN.nm(S, z.o[0]) || '').trim()))) {
      const st = S.rt.st[b.id];
      let r = st.val;
      Object.defineProperty(st, 'val', { get: () => (v.x == null ? r : v.x), set: y => (r = y), configurable: true });
    }
    E.step(20);
    ok(!(U.tc && U.tc.trip), nm + ': cold reheat pressure of the model for 10 s, no trip');
    v.x = x;
    const t = tripAt(E, 20);
    ok(t <= 4, nm + ': PT-CR1006 ' + x + ' kg/cm2 g trips at ' + t + ' s');
    ok(first(U) === fo, nm + ': first out ' + first(U));
  }
  /* TCS MAJOR TROUBLE (TA-9 input 20) and TURBINE SHUTDOWN COMMAND (input 18, the ATS SHUT-DOWN step): no plant value makes them; the input
     is held as the instructor's field fault does (AN.turbine('fault', { id, net, on }), tcs-trip.js tcsTripFault) */
  for (const [nm, net, fo] of [
    ['major-trouble', 20, 'TCS MAJOR TROUBLE'],
    ['shutdown', 18, 'TURBINE SHUTDOWN COMMAND']
  ]) {
    if (want.length && !want.includes(nm)) continue;
    const E = await fresh(),
      U = E.AN.unit;
    E.step(20);
    ok(!(U.tc && U.tc.trip), nm + ': 10 s at 150 MW, no trip');
    E.AN.turbine('fault', { id: 'TA-9', net, on: 1 });
    const t = tripAt(E, 20);
    ok(t <= 2, nm + ': TA-9 input ' + net + ' held trips at ' + t + ' s');
    ok(first(U) === fo, nm + ': first out ' + first(U));
  }
  /* BACK-UP OVERSPEED (TA-15 SE-STn001-1 / 2 / 3, 111.75 %): reached only in OVER SPEED TEST MODE (BK-UP) (tcs.js TCS_OST, TCE177), which
     adds 108 rpm to the back-up readings (TCE145) and runs the speed up by its pattern. The test is permitted off the line in governing
     mode, so the generator breaker opens first at 150 MW (trainer fault gen.52g, the turbine stays at speed), then the CRT ON: the trip
     comes at 4023 - 108 = 3915 rpm, before the MAIN electrical overspeed (3978 rpm) */
  if (!want.length || want.includes('backup-overspeed')) {
    const E = await fresh(),
      U = E.AN.unit;
    E.step(10);
    E.js("WORLD.ftrip('gen.52g',true)");
    E.step(240);
    ok(U.tb.st === 'roll' && !(U.tc && U.tc.trip), 'backup-overspeed: 52G open, turbine at speed ' + U.tb.rpm.toFixed(0) + ' rpm, no trip');
    ok(E.AN.turbine('ostbk', 1) === '', 'backup-overspeed: OVERSPEED TEST (BK-UP) ON accepted (governing mode)');
    let t = NaN, rpm = 0;
    for (let i = 1; i <= 400 && isNaN(t); i++) {
      E.step(1);
      if (U.tc && U.tc.trip) (t = i / 2), (rpm = U.tb.rpm);
    }
    ok(rpm > 3900 && rpm < 3930, 'backup-overspeed: trips at ' + rpm.toFixed(0) + ' rpm (4023 - 108 = 3915) after ' + t + ' s');
    ok(first(U) === 'TURBINE SPEED (TURBINE BACK-UP OVERSPEED) TRIP', 'backup-overspeed: first out ' + first(U));
  }
  /* THRUST BEARING FAILURE (TA-12, Phase 14 row 79): the trainer fault wipes the pads and moves the rotor (tcs.js loRp); 2 / 3 of the
     rotor position CMPs past their ON trip, with the first out of that side */
  for (const [nm, ft, k] of [
    ['thrust-plus', 'tb.thrF', 1],
    ['thrust-minus', 'tb.thrR', 2]
  ]) {
    if (want.length && !want.includes(nm)) continue;
    const E = await fresh(),
      U = E.AN.unit,
      c = cmpOf(E.AN, 'TA-12', k);
    E.step(20);
    ok(!(U.tc && U.tc.trip) && U.loRp === 0, nm + ': rotor position ' + U.loRp + ' mm in service, no trip for 10 s');
    E.js("WORLD.ftrip('" + ft + "',true)");
    const t = tripAt(E, 2 * 120);
    const [dir, on] = c[3];
    ok(t > 0 && (dir ? U.loRp >= on : U.loRp <= on), nm + ': ' + ft + ' trips at ' + t + ' s, rotor ' + (+U.loRp).toFixed(3) + ' mm (TA-12 ON ' + (dir ? '>= ' : '<= ') + on + ')');
    ok(/THRUST BEARING FAILURE/.test(first(U) || ''), nm + ': first out ' + first(U));
  }
  console.log(
    'Covered elsewhere: NO.1 vibration and vacuum (tests/lanes/model/turbine-scenarios.cjs), BOILER MFT 1 / 2 (tests/scenarios/phase12-trips.cjs mft)'
  );
  console.log((bad ? 'FAIL' : 'PASS') + ' phase14-ibd-trips: ' + bad + ' failed');
  process.exit(bad ? 1 : 0);
})();
