/* Phase 12 (YUI, 2026-11-29): TRIP scenarios from "At 150 MW", headless, the one world of the app (tools/trace/world.cjs: the same src/
   files the Worker runs). Nothing is forced: each trip is started the way it starts in the plant or on the CRT, and the logic and the
   physics answer by themselves.
     mft  the operator presses BOILER EMERGENCY TRIP P.B. on the CRT (DITL-03F input row 20, M.0530 -> O.0601 TR253; HMI "MFT-PB",
          hx-page-purge-trip.js 03F|o|18)
     tt   turbine trip (AN.turbine('trip'), the TCS trip of the trainer)
     gen  generator breaker 52G trips open, turbine not tripped (trainer fault gen.52g)
     bfp  BFWP A trips in the field (trainer fault mt.bfwpa, MIT-P1115A), BFWP B on standby in AUTO
     idf / paf / saf  the ID / PA / SA fan trips in the field (trainer faults mt.idf / mt.paf / mt.saf: the ELECTRIC TROUBLE flag of
          DITL-25A / 26A / 27A); one fan each, so the logic gives the MFT (DITL-03A, first out IDF / PAF / SAF STOPPED, DITL-05 / 06)
   Each check names the drawing it comes from. Two groups:
     LOGIC  the trip chain inside 30 s (first out, MFT outputs, turbine / 52G, standby start): deterministic, the Checks gate
     PLANT  what the plant does in the next 5 min (fans in service after the MFT, house load holds, drum level, no MFT on a BFWP trip):
            run with --plant (sim-tests); a failure here is a finding of the plant model, not a reason to change the check
   Usage: node tests/scenarios/phase12-trips.cjs [mft|tt|gen|bfp ...] [--plant]   (one scenario per process: run them in parallel) */
const path = require('path');
const { load } = require(path.join(__dirname, '..', '..', 'tools', 'trace', 'world.cjs'));
const args = process.argv.slice(2);
const PLANT = args.includes('--plant');
const want = args.filter(a => !a.startsWith('--'));
const FAN = { idf: 'IDF', paf: 'PAF', saf: 'SAF' };
const SC = want.length ? want : ['mft', 'tt', 'gen', 'bfp', 'idf', 'paf', 'saf'];

const HELP = `globalThis.H = {
  sh: n => DITL.S.sheets.concat(WORLD.inst || []).find(s => s.name.endsWith(')' + n)),
  out: (n, re) => { const s = H.sh(n), o = (DUI.outs(s) || []).find(q => new RegExp(re).test(q.name)); return o ? DUI.outVal(s, o.row) : null; },
  row: (n, r) => { const s = H.sh(n), i = s.rows.findIndex(x => +x.n === r); return DUI.rowVal(s, i); },
  ctl: (k, t) => { const S = AN.sheets.find(s => s.name === k).S, c = AN.hmiCtrls(S).find(c => c.tag === t);
    return { pv: +S.rt.v[c.q.pv], sv: c.q.sv != null ? +S.rt.v[c.q.sv] : NaN, mv: +S.rt.v[c.out], m: c.amt ? S.rt.st[c.amt.id].pk : '-' }; },
  fo: () => ['DITL-05', 'DITL-06'].flatMap(n => { const s = H.sh(n); return (DUI.outs(s) || []).filter(o => DUI.outVal(s, o.row) === 1 && !/NO TRIP PRESENT|BOILER TRIP SIGNAL PRESENT/.test(o.name)).map(o => String(o.name).replace(/^Output row \\d+ · /, '').replace(/ · .*/, '')); }),
  net: k => { const p = AN.tce(), i = p.idx.get(k); return i === undefined ? NaN : +p.v[i]; },
  st: () => { const U = AN.unit, L = H.ctl('ABC-010', 'LICBR1001'), F = H.ctl('ABC-010', 'FICFW1007'), P = H.ctl('ABC-008', 'PICFG108');
    return { MW: U.MW, tb: U.tb.st, rpm: U.tb.rpm, Pd: U.Pd, Fc: U.Fc, lvl: L.pv, fw: F.pv, fp: P.pv, fpM: P.m,
      mft: H.out('DITL-03A', 'MASTER FUEL TRIP'), g52: H.out('DITL-89', 'GCB 52G1 ON'), g52o: H.row('DITL-03E', 3),
      idf: H.out('DITL-25A', 'IDF RUNNING'), paf: H.out('DITL-26A', 'PAF RUNNING'), saf: H.out('DITL-27A', 'SAF RUNNING'),
      bfa: H.out('DITL-23A', 'BFWP A RUNNING'), bfb: H.out('DITL-23A #B', 'RUNNING'), hpb: H.ctl('ABC-050', 'PICMS1006').mv, gs: H.net('TCE196:i005'), rb: H.net('TCE182:ffr005') }; }
}; 0`;

function scenario(sc) {
  const E = load();
  return E.start('150').then(() => {
    E.js(HELP);
    const st = () => JSON.parse(E.js('JSON.stringify(H.st())'));
    const fo = () => JSON.parse(E.js('JSON.stringify(H.fo())'));
    const ck = [];
    const C = (grp, ok, w) => ck.push({ grp, ok: !!ok, w });
    const log = [];
    const say = (t, s) => log.push(`${t}s MW ${s.MW.toFixed(1)} turbine ${s.tb} ${s.rpm.toFixed(0)} rpm, drum ${s.Pd.toFixed(1)} kg/cm2, coal ${s.Fc.toFixed(1)} T/H, level ${s.lvl.toFixed(0)} mm, FW ${s.fw.toFixed(0)} T/H, furnace ${s.fp.toFixed(0)} mmH2O ${s.fpM}, MFT ${s.mft}, 52G ${s.g52}, fans IDF ${s.idf} PAF ${s.paf} SAF ${s.saf}, BFWP A ${s.bfa} B ${s.bfb}`);
    E.step(20); /* 10 s settle */
    const s0 = st();
    say(0, s0);
    C('LOGIC', s0.MW > 145 && s0.mft === 0 && s0.g52 === 1 && s0.idf === 1 && s0.bfa === 1 && s0.bfb === 0, 'start: 150 MW, no MFT, 52G1 ON, fans running, BFWP A in service and B on standby');
    if (sc === 'mft') E.js(`WORLD.dpress(H.sh('DITL-03F').name, 19)`);
    if (sc === 'tt') E.js(`AN.turbine('trip')`);
    if (sc === 'gen') E.js(`WORLD.ftrip('gen.52g', true)`);
    if (sc === 'bfp') E.js(`WORLD.ftrip('mt.bfwpa', true)`);
    if (FAN[sc]) E.js(`WORLD.ftrip('mt.${sc}', true)`);
    let t = 0;
    const run = (sec, cb) => { for (let k = 0; k < sec * 2; k++) { E.step(1); t += 0.5; if (cb) cb(t); } };
    /* LOGIC: the trip chain inside 30 s */
    let s5 = null;
    let e0 = 1e9, e1 = -1e9; /* furnace pressure over the first 30 s (the fan trips: the swing is over within seconds) */
    run(30, tt => { if (tt === 5) s5 = st(); if (FAN[sc] && tt % 1 === 0) { const p = st().fp; e0 = Math.min(e0, p); e1 = Math.max(e1, p); } });
    const s30 = st(), f30 = fo();
    say(5, s5);
    say(30, s30);
    log.push('first out at 30 s: ' + (f30.join(', ') || 'none'));
    if (sc === 'mft') {
      C('LOGIC', s5.mft === 1, 'DITL-03A MASTER FUEL TRIP (MFT) = 1 by the emergency trip button (DITL-03F O.0601 -> DITL-03A row 14)');
      C('LOGIC', f30.length === 1 && /BOILER EMERGENCY TRIP P.B. ON \(CRT\)/.test(f30[0]), 'first out (DITL-06 row 17 O.0601) is the CRT emergency trip button, latched first: ' + f30.join(', '));
      C('LOGIC', s5.Fc < 1, 'coal 0 T/H within 5 s (MFT stops the coal feeders): ' + s5.Fc.toFixed(1));
      C('LOGIC', s5.tb !== 'load' && s5.MW < 5 && s5.g52 === 0 && s5.g52o === 1, 'MFT trips the turbine (DITL-03A MFT 1 / MFT 2 to the TCS) and 52G1 opens (IBD TA-6): ' + s5.tb + ', 52G1 OPEN ' + s5.g52o);
    }
    if (sc === 'tt') {
      C('LOGIC', s5.tb !== 'load' && s5.MW < 5, 'turbine tripped, MW ' + s5.MW.toFixed(1));
      C('LOGIC', s5.g52 === 0 && s5.g52o === 1, '52G1 opens after the turbine trip (IBD TA-6: 52G open by ST TRIP)');
      C('LOGIC', s5.mft === 1 && f30.includes('TURBINE TRIP FIRST OUT'), 'TURBINE TRIP -> MFT (DITL-03A row 19, IRP bypass off), first out TURBINE TRIP (DITL-06 row 27): ' + f30.join(', '));
      C('LOGIC', s30.hpb > 50, 'HP bypass PCV-MS1020 opens (ABC-050 PICMS1006 MV ' + s30.hpb.toFixed(0) + ' %)');
    }
    if (sc === 'gen') {
      C('LOGIC', s5.g52 === 0 && s5.g52o === 1, '52G1 open: GCB 52G1 ON (DITL-89) 0, 52G1 OPEN (DITL-03E row 3) 1');
      C('LOGIC', s5.tb !== 'off' && s5.rpm > 3500 && s5.rpm < 3780, 'turbine NOT tripped: it holds its own speed (house load), ' + s5.tb + ' ' + s5.rpm.toFixed(0) + ' rpm');
      C('LOGIC', s30.mft === 0, 'no MFT at 30 s (the 52G trip alone is no MFT cause on DITL-03A)');
      /* the only runback drawn: GOVERNOR RUNBACK (TCE p.128 TCE182: PLU OPERATED, or the 60 s HOUSE LOAD OPERATION) sets FASV OPERATED
         (FFR005) and puts GOV.SET (TCE p.136 TCE196 I005) at the runback position, IP START 4.2 % as drawn; the DCS RUNBACK COMMAND to
         the TCS (TCE195) is drawn '-' and no DITL / ABC sheet has a boiler runback. Phase 14 (2026-12-13): read on the sheets, which
         govern the house load now (the model's own copy, tb.gs / hlT, is deleted) */
      C('LOGIC', Math.abs(s30.gs - 4.2) < 0.05 && s30.rb === 1, 'governor runback: FASV OPERATED ' + s30.rb + ', GOV.SET at the runback position 4.2 %: ' + s30.gs.toFixed(2) + ' % at 30 s (TCE182 / TCE196)');
      C('LOGIC', s30.Fc < s0.Fc - 30 && s30.Fc > 1, 'boiler runs back: coal ' + s0.Fc.toFixed(0) + ' -> ' + s30.Fc.toFixed(0) + ' T/H, fire kept');
    }
    if (sc === 'bfp') {
      C('LOGIC', s5.bfa === 0 && s5.bfb === 1, 'BFWP A tripped, standby BFWP B auto start (DITL-23A #B AUTO STARTING)');
      C('LOGIC', s30.mft === 0 && s30.MW > 145, 'no MFT, MW ' + s30.MW.toFixed(1));
      C('LOGIC', s30.fw > 0.9 * s0.fw, 'feedwater back with BFWP B: ' + s30.fw.toFixed(0) + ' T/H of ' + s0.fw.toFixed(0));
    }
    if (FAN[sc]) {
      const F = FAN[sc];
      C('LOGIC', s5[sc] === 0, F + ' stopped by its field trip (' + F + ' RUNNING ' + s5[sc] + ')');
      C('LOGIC', s5.mft === 1 && f30.length === 1 && new RegExp(F + ' STOPPED FIRST OUT').test(f30[0]), F + ' STOPPED -> MFT (DITL-03A), first out ' + F + ' STOPPED alone: ' + f30.join(', '));
      C('LOGIC', s5.Fc < 1 && s5.tb !== 'load' && s5.g52 === 0, 'MFT stops the coal and trips the turbine, 52G1 open: coal ' + s5.Fc.toFixed(1) + ', turbine ' + s5.tb);
    }
    if (PLANT) {
      /* PLANT: the next 4.5 min (to 300 s) */
      let fansOff = null, mftAt = null, lvlMin = 1e9, fpMin = 1e9, fpMax = -1e9;
      run(270, tt => {
        if (tt % 5) return;
        const s = st();
        if (fansOff == null && (s.idf === 0 || s.saf === 0 || s.paf === 0)) fansOff = tt;
        if (mftAt == null && s.mft === 1) mftAt = tt;
        lvlMin = Math.min(lvlMin, s.lvl); fpMin = Math.min(fpMin, s.fp); fpMax = Math.max(fpMax, s.fp);
        if (tt % 60 === 0) say(tt, s);
      });
      const s9 = st();
      log.push(`plant 30..300 s: fans first stopped ${fansOff == null ? 'never' : fansOff + ' s'}, MFT ${mftAt == null ? 'none' : (sc === 'gen' || sc === 'bfp' ? 'at ' + mftAt + ' s' : 'held')}, level min ${lvlMin.toFixed(0)} mm, furnace ${fpMin.toFixed(0)} .. ${fpMax.toFixed(0)} mmH2O, first out ${fo().join(', ') || 'none'}`);
      if (sc === 'mft' || sc === 'tt') {
        C('PLANT', fansOff == null, 'fans stay in service 5 min after the MFT for the post purge (an MFT is no fan trip on DITL-25A ~ 27A): fans first stopped at ' + (fansOff == null ? 'never' : fansOff + ' s'));
        C('PLANT', fpMin > -150 && fpMax < 150, 'furnace pressure held by PICFG108 in AUTO: ' + fpMin.toFixed(0) + ' .. ' + fpMax.toFixed(0) + ' mmH2O');
      }
      if (sc === 'gen') {
        C('PLANT', mftAt == null && s9.tb !== 'off', 'house load holds 5 min (no MFT, turbine at speed): MFT ' + (mftAt == null ? 'none' : 'at ' + mftAt + ' s, first out ' + fo().join(', ')));
        C('PLANT', fpMin > -150 && fpMax < 150, 'furnace pressure held by PICFG108 in AUTO: ' + fpMin.toFixed(0) + ' .. ' + fpMax.toFixed(0) + ' mmH2O');
      }
      if (FAN[sc]) {
        /* the direction of the furnace pressure: the ID fan lost, the SA / PA fans push gas in with nothing drawing it out (positive); the PA or
           SA fan lost, the ID fan draws on with less air in (negative) */
        const up = sc === 'idf';
        C('PLANT', up ? e1 > 0 : e0 < s0.fp - 50, 'furnace pressure in the first 30 s moves the way the lost fan sends it (' + (up ? 'up, the ID fan lost' : 'down, a forced draft fan lost') + '): ' + e0.toFixed(0) + ' .. ' + e1.toFixed(0) + ' mmH2O from ' + s0.fp.toFixed(0));
      }
      if (sc === 'bfp') {
        C('PLANT', mftAt == null && s9.MW > 145, 'no MFT in 5 min, MW ' + s9.MW.toFixed(1));
        C('PLANT', lvlMin > -100, 'drum level stays inside the alarm band: min ' + lvlMin.toFixed(0) + ' mm');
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
