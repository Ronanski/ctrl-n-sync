/* Phase 12 (YUI, 2026-12-06): every MALFUNCTION of the trainer from "At 150 MW", headless, the one world of the app (tools/trace/world.cjs).
   ACCEPTANCE Part 2 "Malfunctions": each malfunction of the list has a written expected answer of the logic and the physics, and that answer
   happens. The list is the app's own (AN.fault() of src/analog/engine/faults.js: transmitters, stuck valves, field states; WORLD.ftrip() of
   src/world/world.js: motor trips, black-out, coal chute plugs, tube leaks, air heater, condenser air, grid, 86T, 52G, wet coal, IRP bypass),
   so a new malfunction without an expected answer here fails the test.
   Each one: the fault is put in at 10 s and the plant runs MIN plant minutes (default 5) with nothing else pressed. EXPECT (below) gives, per
   fault, what the drawing and the physics make of it; every expected answer names its source. Checks:
     SEEN    the fault reaches the field side it belongs to (the AI at its range end and its SIG.AB flag, the valve stuck, the motor stopped,
             the leak flowing ...);
     ANSWER  the expected answer of the logic / physics (MFT or none, first out, turbine, standby start, the direction of the plant value);
     CLEAN   no NaN in the plant model; an MFT or a turbine trip always shows its cause (first out / TCS trip name), never a silent one.
   Usage: node tests/scenarios/phase12-faults.cjs [id ...] [--min=5] [--list]   (one fault per process: run them in parallel) */
const path = require('path');
const { load } = require(path.join(__dirname, '..', '..', 'tools', 'trace', 'world.cjs'));
const args = process.argv.slice(2);
const MIN = +((args.find(a => a.startsWith('--min=')) || '').slice(6) || 5);
const LIST = args.includes('--list');
const SH = (args.find(a => a.startsWith('--shard=')) || '').slice(8).split('/').map(Number); /* --shard=i/n: every n-th fault from i */
const want = args.filter(a => !a.startsWith('--'));

const HELP = `globalThis.H = {
  sh: n => DITL.S.sheets.concat(WORLD.inst || []).find(s => s.name.endsWith(')' + n)),
  out: (n, re) => { const s = H.sh(n), o = s && (DUI.outs(s) || []).find(q => new RegExp(re).test(q.name)); return o ? DUI.outVal(s, o.row) : null; },
  ctl: (k, t) => { const S = AN.sheets.find(s => s.name === k).S, c = AN.hmiCtrls(S).find(c => c.tag === t);
    return { pv: +S.rt.v[c.q.pv], sv: c.q.sv != null ? +S.rt.v[c.q.sv] : NaN, mv: +S.rt.v[c.out], m: c.amt ? S.rt.st[c.amt.id].pk : '-' }; },
  fo: () => ['DITL-05', 'DITL-06'].flatMap(n => { const s = H.sh(n); return (DUI.outs(s) || []).filter(o => DUI.outVal(s, o.row) === 1 && !/NO TRIP PRESENT|BOILER TRIP SIGNAL PRESENT/.test(o.name)).map(o => String(o.name).replace(/^Output row \\d+ · /, '').replace(/ · CRT$/, '')); }),
  run: n => { const s = H.sh(n); return s ? (DUI.outs(s) || []).filter(o => /RUNNING/.test(o.name) && !/AUTO|STANDBY/.test(o.name)).some(o => DUI.outVal(s, o.row) === 1) ? 1 : 0 : null; },
  st: () => { const U = AN.unit, L = H.ctl('ABC-010', 'LICBR1001'), F = H.ctl('ABC-010', 'FICFW1007'), P = H.ctl('ABC-008', 'PICFG108');
    return { MW: U.MW, tb: U.tb.st, trip: U.tc && U.tc.trip || '', Pms: U.Pms, Pd: U.Pd, ms: U.ms, Fc: U.Fc, lvl: L.pv, fw: F.pv, fp: P.pv,
      o2: +U.o2v, vac: U.vac != null ? +U.vac : NaN, hz: U.hz != null ? +U.hz : NaN,
      mft: H.out('DITL-03A', 'MASTER FUEL TRIP'), g52: H.out('DITL-89', 'GCB 52G1 ON') }; }
}; 0`;

/* the expected answers. k: the check of the answer (s0 = the state before, a = the record of the run). src: where it comes from. */
const EXPECT = {};
const E_ = (ids, x) => [].concat(ids).forEach(i => (EXPECT[i] = x));

function scenario(id) {
  const E = load();
  return E.start('150').then(() => {
    E.js(HELP);
    const st = () => JSON.parse(E.js('JSON.stringify(H.st())'));
    E.step(20);
    const s0 = st();
    const isAn = JSON.parse(E.js(`JSON.stringify((AN.fault ? AN.fault() : []).map(q => q.id))`)).includes(id);
    const r = isAn ? E.js(`String(AN.fault(${JSON.stringify(id)}, true))`) : E.js(`String(WORLD.ftrip(${JSON.stringify(id)}, true))`);
    const a = { id, put: r, mftAt: null, tripAt: null, min: {}, max: {}, fo: [], trip: '' };
    const keys = ['MW', 'Pms', 'Pd', 'ms', 'Fc', 'lvl', 'fw', 'fp', 'o2', 'vac', 'hz'];
    for (const k of keys) { a.min[k] = s0[k]; a.max[k] = s0[k]; }
    let t = 0;
    for (let k = 0; k < MIN * 120; k++) {
      E.step(1);
      t += 0.5;
      if (t % 5) continue;
      const s = st();
      for (const q of keys) if (isFinite(s[q])) { a.min[q] = Math.min(a.min[q], s[q]); a.max[q] = Math.max(a.max[q], s[q]); }
      if (a.mftAt == null && s.mft === 1) a.mftAt = t;
      if (a.tripAt == null && s.tb !== 'load') a.tripAt = t;
    }
    a.end = st();
    a.fo = JSON.parse(E.js('JSON.stringify(H.fo())'));
    a.trip = a.end.trip;
    a.nan = E.js(`Object.entries(AN.unit).filter(([k,v])=>typeof v==='number'&&!isFinite(v)&&!/^(hxT0|sbTh)$/.test(k)).map(([k])=>k).join(',')`);
    const x = EXPECT[id];
    a.seen = x && x.seen ? x.seen(E, s0, a) : null;
    a.ans = x && x.ans ? x.ans(E, s0, a) : null;
    return { s0, a, x };
  });
}

(async () => {
  const E0 = load();
  await E0.start('150');
  const all = JSON.parse(E0.js(`JSON.stringify((AN.fault ? AN.fault() : []).map(q => ({ id: q.id, t: q.t })).concat(WORLD.ftrip().map(q => ({ id: q.id, t: q.t }))))`));
  if (LIST) {
    for (const f of all) console.log(f.id.padEnd(16), EXPECT[f.id] ? 'expected' : 'NO EXPECTED ANSWER', '·', f.t);
    return;
  }
  let ids = want.length ? want : all.map(f => f.id);
  if (SH.length === 2 && SH[1] > 0) ids = ids.filter((_, i) => i % SH[1] === SH[0]);
  let fail = 0;
  for (const id of ids) {
    const f = all.find(q => q.id === id);
    const { s0, a, x } = await scenario(id);
    const C = [];
    const ck = (g, ok, w) => C.push({ g, ok: !!ok, w });
    ck('LIST', !!x, 'an expected answer is written for this malfunction');
    if (x) {
      ck('SEEN', a.seen && a.seen.ok, x.seenT + (a.seen ? ': ' + a.seen.w : ''));
      ck('ANSWER', a.ans && a.ans.ok, x.ansT + ' [' + x.src + ']' + (a.ans ? ': ' + a.ans.w : ''));
    }
    ck('CLEAN', !a.nan, 'no NaN in the plant model' + (a.nan ? ': ' + a.nan : ''));
    ck('CLEAN', (a.mftAt == null || a.fo.length > 0) && (a.tripAt == null || a.trip || a.mftAt != null), 'an MFT / turbine trip shows its cause: MFT ' + (a.mftAt == null ? 'none' : a.mftAt + ' s, first out ' + (a.fo.join(', ') || 'NONE')) + ', turbine ' + (a.tripAt == null ? 'on load' : 'off at ' + a.tripAt + ' s ' + (a.trip || '')));
    console.log(`== ${id} · ${f ? f.t : '?'}`);
    console.log(`   ${MIN} min: MW ${a.min.MW.toFixed(0)}..${a.max.MW.toFixed(0)}, MSP ${a.min.Pms.toFixed(1)}..${a.max.Pms.toFixed(1)}, level ${a.min.lvl.toFixed(0)}..${a.max.lvl.toFixed(0)} mm, coal ${a.min.Fc.toFixed(0)}..${a.max.Fc.toFixed(0)}, furnace ${a.min.fp.toFixed(0)}..${a.max.fp.toFixed(0)}, O2 ${a.min.o2.toFixed(1)}..${a.max.o2.toFixed(1)}`);
    for (const c of C) {
      console.log(`${c.ok ? 'PASS' : 'FAIL'} [${c.g}] ${c.w}`);
      if (!c.ok) fail++;
    }
  }
  console.log(fail ? 'FAILED ' + fail : 'ALL PASS');
  process.exit(fail ? 1 : 0);
})().catch(e => {
  console.log('ERROR', e.stack);
  process.exit(1);
});
