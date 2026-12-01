/* Phase 12 (NANA, 2026-11-29): FEEDWATER / CONDENSATE scenarios, headless, the one world of the app (tools/trace/world.cjs: the same
   src/ files the Worker runs). Own file beside YUI's phase12-trips.cjs (no clash). Nothing is forced: each event starts the way it
   starts in the plant (trainer field fault) or on the CRT (the operator's faceplate press), and the logic and the physics answer.
     bfp90  BFWP A trips in the field at 90 MW (trainer fault mt.bfwpa, MIT-P1115A); start = the 90 MW save point of the sweep
            (/mnt/project-files/phase11/savepoints, settle90) when present, else skipped with a note
     cep    condensate pump A trips in the field at 150 MW (trainer fault mt.cepa, MIT-P1116A), pump B on standby in AUTO
     hph    the operator puts both No.2 HP heater drain valves (ABC-036 LICHD11061 / LICHD11062) to MANUAL 0 % at 150 MW: the shell
            fills, LEVEL HIGH-HIGH (ABC-036 M.0203) closes the extraction valve MV-TS1001 (DITL-94), the heater is out of service
     step   unit load demand down 150 -> 130 MW on HIC-ULD (ABC-001A TARGET MW, COS SI0243 "TARGET MW SETUP FROM CCS CRT", the
            operator's faceplate set), CCS in AUTO
   Two groups (as phase12-trips.cjs):
     LOGIC  the logic answer inside 60 s: deterministic
     PLANT  what the plant does after it (--plant): a failure is a finding of the plant model, not a reason to change the check
   The limits are the alarm list (src/data/alarms: drum level switches LSH-BR1001 H 127 / LSL-BR1001 L -100 mm, PD-019) and the drawing; none is a screen value.
   Usage: node tests/scenarios/phase12-fw.cjs [bfp90|cep|hph|step ...] [--plant]   (one scenario per process: run them in parallel) */
const path = require('path'), fs = require('fs');
const { load } = require(path.join(__dirname, '..', '..', 'tools', 'trace', 'world.cjs'));
const args = process.argv.slice(2);
const PLANT = args.includes('--plant');
const want = args.filter(a => !a.startsWith('--'));
const SC = want.length ? want : ['bfp90', 'cep', 'hph', 'step'];
const SP90 = process.env.SP90 || '/mnt/project-files/phase11/savepoints/psd-9d21bc9/m096.json';

/* H: read the DITL outputs and the ABC controllers; the operator's faceplate presses as the HMI does them (src/ui/hmi/hmi.js setMode,
   swMode, pulse = AN.latchMode, setMV) */
const HELP = `globalThis.H = {
  sh: n => DITL.S.sheets.concat(WORLD.inst || []).find(s => s.name.endsWith(')' + n)),
  out: (n, re) => { const s = H.sh(n), o = (DUI.outs(s) || []).find(q => new RegExp(re).test(q.name)); return o ? DUI.outVal(s, o.row) : null; },
  C: (k, t) => { const S = AN.sheets.find(s => s.name === k).S; return { S, c: AN.hmiCtrls(S).find(c => c.tag === t) }; },
  ctl: (k, t) => { const { S, c } = H.C(k, t);
    return { pv: +S.rt.v[c.q.pv], sv: c.q.sv != null ? +S.rt.v[c.q.sv] : NaN, mv: +S.rt.v[c.out], m: c.amt ? S.rt.st[c.amt.id].pk : '-',
      rem: c.svSw && S.rt.st[c.svSw.id] ? S.rt.st[c.svSw.id].pk : '-' }; },
  bit: (k, a) => { const S = AN.sheets.find(s => s.name === k).S; for (let i = 0; i < S.rt.v.length; i++) if ((AN.nm(S, i) || '') === a) return +S.rt.v[i]; return NaN; },
  latch: (S, c, kind) => { const m = c.modes.find(z => AN.MODEK[kind].includes(z.kind)); AN.latchMode(c.tag, kind, m ? [S, m.n] : null); },
  sw: (S, c, m) => { const q = S.rt.st[c.svSw.id]; if (q) { q.al = 'A'; q.fm = m; } },
  mode: (S, c, m) => { const st = S.rt.st[c.amt.id]; st.al = c.autoLeg; st.fm = m === 'A' ? c.autoLeg : c.autoLeg === 'A' ? 'B' : 'A'; },
  man: (k, t, mv) => { const { S, c } = H.C(k, t); H.mode(S, c, 'M'); H.latch(S, c, 'MAN');
    if (c.manBlk && S.rt.st[c.manBlk.id]) S.rt.st[c.manBlk.id].val = mv; else S.rt.ext[c.manNet] = mv; AN.settle(); },
  auto: (k, t) => { const { S, c } = H.C(k, t); if (c.remote && c.svSw && S.rt.st[c.svSw.id] && S.rt.st[c.svSw.id].pk === 'A') H.sw(S, c, 'B');
    H.mode(S, c, 'A'); H.latch(S, c, 'LOC'); AN.settle(); },
  rem: (k, t) => { const { S, c } = H.C(k, t); H.sw(S, c, 'A'); H.latch(S, c, 'REM'); AN.settle(); },
  uld: v => { const S = AN.sheets.find(s => s.name === 'ABC-001A').S; for (let i = 0; i < S.rt.v.length; i++) if ((AN.nm(S, i) || '') === 'COS manual ▸ SI0243' && S.ext.includes(i)) { S.rt.ext[i] = v; AN.settle(); return true; } return false; },
  st: () => { const U = AN.unit, L = H.ctl('ABC-010', 'LICBR1001'), F = H.ctl('ABC-010', 'FICFW1007'), D = H.ctl('ABC-031', 'LICCD1104'), W = H.ctl('ABC-031', 'LICCD1110A'), K = H.ctl('ABC-036', 'LICHD11061');
    return { MW: U.MW, tb: U.tb.st, Pd: U.Pd, ms: U.ms, lvl: L.pv, fw: F.pv, fwSv: F.sv, fwM: F.m, fwR: F.rem, lmM: L.m,
      mft: H.out('DITL-03A', 'MASTER FUEL TRIP'), bfa: H.out('DITL-23A', 'BFWP A RUNNING'), bfb: H.out('DITL-23A #B', 'RUNNING'),
      cpa: H.out('DITL-61A', 'CONDENSATE PUMP A RUNNING'), cpb: H.out('DITL-61A #B', 'CONDENSATE PUMP B RUNNING'),
      m0228: H.bit('ABC-010', 'M.0228'), m0203: H.bit('ABC-036', 'M.0203'),
      daL: D.pv, daSv: D.sv, daP: +U.da.P, hw: W.pv, h2L: K.pv, mov2: U.hpMov[1], tFw: +U.hpT2, uld: H.bit('ABC-001A', 'COS manual ▸ SI0243') }; }
}; 0`;

function scenario(sc) {
  const E = load();
  if (sc === 'bfp90') {
    if (!fs.existsSync(SP90)) return Promise.resolve({ sc, ck: [], log: ['skipped: no 90 MW save point at ' + SP90] });
    E.ctx.__sp = fs.readFileSync(SP90, 'utf8');
    E.js('AN.st150 = (o => ({ kf: o.kf, kd: o.kd, ver: o.ver }))(JSON.parse(__sp)); delete globalThis.__sp');
  }
  return E.start('150').then(() => {
    E.js(HELP);
    const st = () => JSON.parse(E.js('JSON.stringify(H.st())'));
    const ck = [], log = [];
    const C = (grp, ok, w) => ck.push({ grp, ok: !!ok, w });
    const f = (x, d = 0) => (isFinite(x) ? (+x).toFixed(d) : String(x));
    const say = (t, s) => log.push(`${t}s MW ${f(s.MW, 1)} drum ${f(s.Pd, 1)} level ${f(s.lvl)} mm FW ${f(s.fw)} / SV ${f(s.fwSv)} T/H ${s.fwM}${s.fwR} BFWP ${s.bfa}${s.bfb} CEP ${s.cpa}${s.cpb} DA ${f(s.daL)} / ${f(s.daSv)} mm ${f(s.daP, 2)} kg/cm2 hotwell ${f(s.hw)} mm No.2 HPH ${f(s.h2L)} mm MOV ${f(s.mov2)} % FW out ${f(s.tFw, 1)} C`);
    let t = 0;
    const run = (sec, cb) => { for (let k = 0; k < sec * 2; k++) { E.step(1); t += 0.5; if (cb) cb(t); } };
    run(10);
    const s0 = st();
    say(0, s0);
    const lo = sc === 'bfp90' ? 85 : 145, hi = sc === 'bfp90' ? 95 : 155;
    C('LOGIC', s0.MW > lo && s0.MW < hi && s0.mft === 0 && s0.bfa === 1 && s0.bfb === 0 && s0.cpa === 1 && s0.cpb === 0 && s0.fwM === 'A' && s0.mov2 > 99,
      `start: ${f(s0.MW, 1)} MW, no MFT, BFWP A and CEP A in service, B on standby, FICFW1007 AUTO, MV-TS1001 open`);
    let lvMin = s0.lvl, lvMax = s0.lvl, daMin = s0.daL, daMax = s0.daL, mftAt = null, m0228 = 0, bAt = null, cbAt = null, hhAt = null, movAt = null;
    const watch = tt => {
      if (tt % 1) return;
      const s = st();
      lvMin = Math.min(lvMin, s.lvl); lvMax = Math.max(lvMax, s.lvl); daMin = Math.min(daMin, s.daL); daMax = Math.max(daMax, s.daL);
      if (mftAt == null && s.mft === 1) mftAt = tt;
      if (s.m0228 > 0.5) m0228 = 1;
      if (bAt == null && s.bfb === 1) bAt = tt;
      if (cbAt == null && s.cpb === 1) cbAt = tt;
      if (hhAt == null && s.m0203 > 0.5) hhAt = tt;
      if (movAt == null && s.mov2 < 1) movAt = tt;
      if (tt % 60 === 0) say(tt, s);
    };
    const t0 = t;
    if (sc === 'bfp90') E.js(`WORLD.ftrip('mt.bfwpa', true)`);
    if (sc === 'cep') E.js(`WORLD.ftrip('mt.cepa', true)`);
    if (sc === 'hph') { E.js(`H.man('ABC-036', 'LICHD11061', 0)`); E.js(`H.man('ABC-036', 'LICHD11062', 0)`); }
    if (sc === 'step') C('LOGIC', E.js('H.uld(130)'), 'HIC-ULD TARGET MW (COS SI0243) is the operator set of ABC-001A');
    /* LOGIC: 60 s */
    run(60, tt => watch(tt - t0));
    const s1 = st();
    if (sc === 'bfp90') {
      C('LOGIC', s1.bfa === 0 && bAt != null && bAt <= 10, `BFWP A tripped, standby BFWP B running at ${bAt} s (DITL-23A #B auto start)`);
      C('LOGIC', m0228 === 1 && s1.fwM === 'B', 'FICFW1007 forced MANUAL during the change-over: ABC-010 M.0228 = OR#112 <- AND#113 (NOT M.3343 AND NOT M.3344, no BFWP running), the station stays MANUAL until the operator (CLAUDE.md 10)');
      C('LOGIC', mftAt == null, 'no MFT (a BFWP trip with the standby started is no MFT cause on DITL-03A)');
    }
    if (sc === 'cep') {
      C('LOGIC', s1.cpa === 0 && cbAt != null && cbAt <= 10, `CEP A tripped, standby CEP B running at ${cbAt} s (DITL-61A #B auto start)`);
      C('LOGIC', mftAt == null && s1.bfa === 1 && s1.fwM === 'A', 'no MFT, BFWP A and FICFW1007 AUTO not touched');
    }
    if (sc === 'hph') {
      C('LOGIC', s1.fwM === 'A' && mftAt == null, 'drain valves closed by the operator: FICFW1007 AUTO, no MFT');
    }
    if (sc === 'step') C('LOGIC', s1.uld < 131 && mftAt == null, `TARGET MW ${f(s1.uld, 1)}, no MFT`);
    if (PLANT) {
      if (sc === 'bfp90') {
        /* the operator puts the feedwater back to 3-element (OPERATOR_GUIDE 4.6): FICFW1007 A then R, LICBR1001 stays A */
        E.js(`H.auto('ABC-010', 'FICFW1007')`); E.js(`H.rem('ABC-010', 'FICFW1007')`);
        const sOp = st();
        log.push(`operator at 60 s: FICFW1007 A + R -> ${sOp.fwM}${sOp.fwR}, level master ${sOp.lmM}`);
        run(540, tt => watch(tt - t0));
        const s9 = st();
        C('PLANT', s9.fwM === 'A' && s9.fwR === 'A', 'FICFW1007 back in AUTO REMOTE (3-element) after the operator press');
        C('PLANT', mftAt == null && s9.MW > 85, 'no MFT in 10 min, MW ' + f(s9.MW, 1));
        C('PLANT', lvMin > -100 && lvMax < 127 && Math.abs(s9.lvl) < 30, `drum level inside the alarm band (LSH / LSL-BR1001 H 127 / L -100 mm): ${f(lvMin)} .. ${f(lvMax)} mm, ${f(s9.lvl)} mm at 10 min`);
      }
      if (sc === 'cep') {
        run(540, tt => watch(tt - t0));
        const s9 = st();
        C('PLANT', mftAt == null && s9.MW > 145, 'no MFT in 10 min, MW ' + f(s9.MW, 1));
        C('PLANT', daMin > -500 && daMax < 200, `deaerator level held by LICCD1104 inside PL -500 / PH 200 mm (DCS data): ${f(daMin)} .. ${f(daMax)} mm (SV ${f(s0.daSv)})`);
        C('PLANT', lvMin > -100 && lvMax < 127, `drum level: ${f(lvMin)} .. ${f(lvMax)} mm`);
      }
      if (sc === 'hph') {
        run(840, tt => watch(tt - t0));
        const s9 = st();
        C('PLANT', hhAt != null, `No.2 HPH level HIGH-HIGH (ABC-036 M.0203) at ${hhAt} s, level ${f(s9.h2L)} mm`);
        C('PLANT', movAt != null && movAt >= hhAt, `MV-TS1001 closed by DITL-94 after the HIGH-HIGH: fully closed at ${movAt} s`);
        C('PLANT', s9.tFw < s0.tFw - 15, `final feedwater temperature falls with No.2 HPH out: ${f(s0.tFw, 1)} -> ${f(s9.tFw, 1)} C`);
        C('PLANT', mftAt == null && lvMin > -100 && lvMax < 127, `no MFT, drum level ${f(lvMin)} .. ${f(lvMax)} mm`);
      }
      if (sc === 'step') {
        let mw = [];
        run(1740, tt => { watch(tt - t0); if ((tt - t0) % 60 === 0) mw.push(+E.js('AN.unit.MW')); });
        const s9 = st();
        C('PLANT', Math.abs(s9.MW - 130) < 2.5, `MW at 30 min ${f(s9.MW, 1)} (target 130)`);
        C('PLANT', lvMin > -100 && lvMax < 127, `drum level on the load step: ${f(lvMin)} .. ${f(lvMax)} mm`);
        C('PLANT', Math.abs(s9.fw - s9.fwSv) < 15 && s9.fwM === 'A', `FICFW1007 follows its 3-element SV: FW ${f(s9.fw)} / SV ${f(s9.fwSv)} T/H`);
        C('PLANT', daMin > -500 && daMax < 200, `deaerator level ${f(daMin)} .. ${f(daMax)} mm (alarm list PH 200 / PL -500 of LICCD1104)`);
        C('PLANT', mftAt == null, 'no MFT');
      }
      const nan = E.js(`Object.entries(AN.unit).filter(([k,v])=>typeof v==='number'&&!isFinite(v)&&!/^(hxT0|sbTh)$/.test(k)).map(([k])=>k).join(',')`);
      C('PLANT', !nan, 'no NaN in the plant model' + (nan ? ': ' + nan : ''));
    }
    return { sc, ck, log };
  });
}

(async () => {
  let fail = 0;
  for (const sc of SC) {
    const r = await scenario(sc);
    console.log(`== ${sc}`);
    for (const l of r.log) console.log('   ' + l);
    for (const c of r.ck) { console.log(`${c.ok ? 'PASS' : 'FAIL'} [${c.grp}] ${c.w}`); if (!c.ok) fail++; }
  }
  console.log(fail ? 'FAILED ' + fail : 'ALL PASS');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('ERROR', e.stack); process.exit(1); });
