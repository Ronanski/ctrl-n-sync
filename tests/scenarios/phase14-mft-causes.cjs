/* ACCEPTANCE Part 2 "Diesel oil, burners, purge, MFT" (Phase 14 prep, YUI 2026-12-11): the MFT causes of DITL-03A that the plant model
   gives a value for, from the 150 MW start, one fresh plant per case. The transmitter (the output net of its AI block on the ABC sheet,
   S.rt.force, as tools/alarms/force.cjs does) or the model value (Object.defineProperty) is set past the switch set point that
   src/world/plantsw.js reads (drum level LSHH 254 / LSLL -178 mm on ABC-010 AI0130 / AI0258; furnace pressure PSHH 267 / PSLL -267
   mmH2O on ABC-008 AI0132 / AI0260 / AI0388; instrument air PSL-IA1706 2.8 kg/cm2 on unit.js iaPU, all from the alarm list). First the
   normal side for 10 s (no MFT), then past the set point: DITL-03A MASTER FUEL TRIP within 10 s and the first out of DITL-05 / 06 names
   that cause (one first out only).
   Usage: node tests/scenarios/phase14-mft-causes.cjs [case ...] */
'use strict';
const path = require('path'),
  { load } = require(path.join(__dirname, '..', '..', 'tools', 'trace', 'world.cjs'));
let bad = 0;
const ok = (c, t) => {
  if (!c) bad++;
  console.log((c ? 'PASS ' : 'FAIL ') + t);
};
const HELP = `globalThis.H = {
  sh: n => DITL.S.sheets.concat(WORLD.inst || []).find(s => s.name.endsWith(')' + n)),
  out: (n, re) => { const s = H.sh(n), o = (DUI.outs(s) || []).find(q => new RegExp(re).test(q.name)); return o ? DUI.outVal(s, o.row) : null; },
  fo: () => ['DITL-05', 'DITL-06'].flatMap(n => { const s = H.sh(n); return (DUI.outs(s) || []).filter(o => DUI.outVal(s, o.row) === 1 && !/NO TRIP PRESENT|BOILER TRIP SIGNAL PRESENT/.test(o.name)).map(o => String(o.name).replace(/^Output row \\d+ · /, '').replace(/ · CRT.*$/, '')); })
}; 0`;
/* the output nets of the AI blocks of address ai on sheet nm */
const aiNets = (AN, nm, ai, stn) => {
  const o = [];
  for (const sh of AN.sheets) {
    if ((nm && sh.name !== nm) || !sh.S) continue;
    for (const b of sh.S.blk) {
      if (b.k !== 'AI' || !b.o || b.o[0] == null) continue;
      const m = /^(?:S(\d)\s*)?(AI\d{4})$/.exec((AN.nm(sh.S, b.o[0]) || '').trim());
      if (m && m[2] === ai && (stn == null || String(m[1] || sh.stn) === String(stn))) o.push([sh.S, b.o[0]]);
    }
  }
  return o;
};
/* the value a switch of plantsw.js reads: the ABC net of that label when it is driven (drum level LIBR1001x.PV), else the input value of
   the AI block (st.val); the test holds it */
const net = (AN, nm, lab) => {
  const S = AN.sheets.find(x => x.name === nm).S;
  return [S, S.lab.findIndex(x => x && String(x.t).trim() === lab)];
};
const forceNets = (AN, nm, labs) => {
  const N = labs.map(l => net(AN, nm, l));
  return v => N.forEach(([S, n]) => (S.rt.force[n] = v));
};
const holdAI = (AN, nm, ais, stn) => {
  const v = { x: null };
  for (const [S, o] of ais.flatMap(a => aiNets(AN, nm, a, stn))) {
    const b = S.blk.find(z => z.k === 'AI' && z.o && z.o[0] === o),
      st = S.rt.st[b.id];
    let r = st.val;
    /* null = the model's own value passes (the normal side of the case) */
    Object.defineProperty(st, 'val', { get: () => (v.x == null ? r : v.x), set: x => (r = x), configurable: true });
  }
  return x => (v.x = x);
};
const holdU = keys => E => {
  const v = { x: NaN };
  for (const k of keys) Object.defineProperty(E.AN.unit, k, { get: () => v.x, set: () => {}, configurable: true });
  return x => (v.x = x);
};
/* [case, setter, normal, past, first out] */
const CASES = [
  ['drum-hh', E => forceNets(E.AN, 'ABC-010', ['LIBR10011.PV', 'LIBR10012.PV']), 100, 270, /DRUM LEVEL H\.H\./],
  ['drum-ll', E => forceNets(E.AN, 'ABC-010', ['LIBR10011.PV', 'LIBR10012.PV']), -100, -260, /DRUM LEVEL L\.L\./],
  ['furnace-hh', E => holdAI(E.AN, 'ABC-008', ['AI0132', 'AI0260', 'AI0388']), 150, 280, /FURNACE PRESSURE H\.H\./],
  ['furnace-ll', E => holdAI(E.AN, 'ABC-008', ['AI0132', 'AI0260', 'AI0388']), -150, -280, /FURNACE PRESSURE L\.L\./],
  /* the air flow transmitters (SA AI0513, PA AI0484, FA AI0545, every sheet that reads them): ABC-006 total air = SUM < 151.5 T/H for
     5 s = M.3100 TOTAL AIR FLOW < 25 % MCR; the PA flow alone low = PRIMARY AIR FLOW L.L. (DITL-03F) */
  ['air-25', E => holdAI(E.AN, null, ['AI0513', 'AI0484', 'AI0545']), null, 0, /TOTAL AIR FLOW < 25% MCR/],
  ['pa-ll', E => holdAI(E.AN, null, ['AI0484']), null, 0, /PRIMARY AIR FLOW L\.L\./],
  /* RH outlet header TT-HR1002-1 / -2 (I/O list STN102 AI0867 / AI0899): DITL-03H rows 10 / 11 (field/ditl.js 5b) > 568 C = REHEATER OUTLET HEADER TEMP. H.H. (MFT) */
  ['rh-hh', E => holdAI(E.AN, null, ['AI0867', 'AI0899'], 2), null, 580, /REHEATER OUTLET HEADER TEMP\. H\.H\./],
  /* furnace lower layer temperature (ABC-027 AI0832 ~ AI0866, the comparator > 700 C = M.3339 FURNACE LOWER LAYER UNDER TEMP. ADEQUATE FOR
     COAL FIRING, DITL-03F row 16) under 700 C (the ABC-027 bit falls 40 ~ 60 s after the temperature, so the case waits up to 120 s) with coal in and no start-up burner in service = FURNACE TEMP. INADEQUATE FOR COAL FIRING */
  ['furnace-temp', E => holdAI(E.AN, 'ABC-027', ['AI0832', 'AI0833', 'AI0834', 'AI0835', 'AI0836', 'AI0837', 'AI0864', 'AI0865', 'AI0866']), null, 650, /FURNACE TEMP\. INADE?QUATE/, 120],
  /* the field emergency trip push buttons (OPC) BOILER EMERGENCY TRIP P.B.(1) / (2) (N.C.), DITL-03F rows 25 / 26: pressed = the contact opens */
  ['opc-pb', E => v => { if (v) for (const r of [24, 25]) E.js(`H.sh('DITL-03F').sig['${r}:S'] = false`); }, null, 1, /EMERGENCY TRIP P\.B\. ON \(OPC\)/],
  /* both FA blowers stopped: FAB A trips in the field (mt.faa, MIT-F1055A) and the trip contact of the standby FAB B (DITL-28A #B row 4
     I.0367 FAB B TRIP) keeps B from its auto start; DITL-03B: FAB A STOPPED AND FAB B STOPPED, 60 SEC. ON DELAY = ALL FAB STOPPED */
  ['fab-all', E => v => { if (v) { E.js(`WORLD.ftrip('mt.faa', true)`); E.js(`H.sh('DITL-28A #B').sig['3:S'] = true`); } }, null, 1, /ALL FAB STOPPED/, 90],
  /* loss of instrument air: the compressor headers A / B (PT-IA0706-A / B) and the unit 1 header (PT-IA1706) together, unit.js AN_AIR */
  ['inst-air', holdU(['iaPA', 'iaPB', 'iaPU']), 5.5, 2.5, /INSTRUMENT AIR PRESSURE L\.L\./]
];
const want = process.argv.slice(2);
(async () => {
  for (const [nm, mk, normal, past, re, wait = 10] of CASES) {
    if (want.length && !want.includes(nm)) continue;
    const E = load();
    await E.start('150');
    E.js(HELP);
    E.step(4);
    const mft = () => E.js(`H.out('DITL-03A', 'MASTER FUEL TRIP')`),
      set = mk(E);
    set(normal);
    E.step(20);
    ok(mft() === 0, nm + ': ' + (normal == null ? 'the model value' : normal) + ' for 10 s, no MFT');
    set(past);
    let t = NaN;
    for (let i = 1; i <= wait * 2 && isNaN(t); i++) {
      E.step(1);
      if (mft() === 1) t = i / 2;
    }
    const fo = JSON.parse(E.js('JSON.stringify(H.fo())'));
    ok(t <= wait, nm + ': ' + past + ' gives the MFT at ' + t + ' s');
    ok(fo.length === 1 && re.test(fo[0]), nm + ': first out ' + (fo.join(', ') || 'none'));
  }
  /* CYCLONE OUTLET GAS TEMP. H.H. (NO REHEATER STEAM), DITL-03H: AND(HP bypass ZT-MS1020 < 5 %, row 18 input = turbine tripped,
     cyclone A (TT-FG1095-A and 1096-A) > 535 OR cyclone B > 535) -> ON DELAY -> rows 14 / 16 / 17. A turbine trip at 150 MW gives
     the MFT itself first (TURBINE TRIP FIRST OUT), so this cause is checked as its signal: with the HP bypass open after the trip the
     H.H. stays 0; the bypass held shut (U.hpbO 0, a failed valve) gives the H.H. while the cyclone is hot */
  if (!want.length || want.includes('cyclone-hh')) {
    const E = load();
    await E.start('150');
    E.js(HELP);
    E.step(4);
    const U = E.AN.unit,
      hh = () => E.js(`DUI.outVal(H.sh('DITL-03H'), 13)`);
    ok(hh() === 0, 'cyclone-hh: 150 MW, cyclone ' + (+U.gCy[0]).toFixed(0) + ' C, turbine running: no H.H.');
    E.AN.turbine('fault', { id: 'TA-9', net: 20, on: 1 });
    let on = 0;
    for (let i = 0; i < 50; i++) (E.step(1), (on |= hh()));
    ok(on === 0 && U.hpbO > 5, 'cyclone-hh: turbine tripped, HP bypass open ' + (+U.hpbO).toFixed(0) + ' %: no H.H. for 25 s');
    let x = 0;
    Object.defineProperty(U, 'hpbO', { get: () => x, set: () => {}, configurable: true });
    let t = NaN;
    for (let i = 1; i <= 40 && isNaN(t); i++) (E.step(1), hh() === 1 && (t = i / 2));
    ok(t <= 20, 'cyclone-hh: HP bypass held shut, cyclone ' + (+U.gCy[0]).toFixed(0) + ' C > 535: H.H. at ' + t + ' s');
  }
  console.log('Covered elsewhere: IDF / PAF / SAF STOPPED, BOILER EMERGENCY TRIP P.B. (CRT), TURBINE TRIP (tests/scenarios/phase12-trips.cjs), DRUM LEVEL L.L. by a transmitter fault (phase12-faults.cjs), LOSS OF ALL FUEL (Phase 12 stage runs, bed 698 C feeders trip).');
  console.log((bad ? 'FAIL' : 'PASS') + ' phase14-mft-causes: ' + bad + ' failed');
  process.exit(bad ? 1 : 0);
})();
