/* KANA 2026-12-25: HOUSE LOAD OPERATION, 52L1 (GCB 2310) opened by the instructor at 150 MW (elec.js anElecL52 0). Moved here from the
   desk test tests/regress/elec_desk.js, which can no longer see it: since Phase 14 (2026-12-13) the drop of DCS CONTROL MODE ON (I.0082)
   is made by the TCS sheet TCE180 itself (its reset group, 52L open), not by the model, and the turbine target is written by the unit step
   from anElecStep's return (one path). Checks, from the app's "At 150 MW" start (the st150 save), 30 s after the open:
   - 52L1 open, 52G1 still closed: house load (elec.js house = 1), nothing to the grid (export 0);
   - the ABC input I.0937 (52L1 open) = 1;
   - the turbine target U.tcsT = the house load (elec.js aux, MW);
   - DCS CONTROL MODE ON I.0082 = 0 on the ABC (TCE180 p.127: on house load the TCS holds its own target).
   Usage: node tests/lanes/gen/house-load.cjs */
const W = require('../../../tools/trace/world.cjs');
(async () => {
  const E = W.load();
  E.ctx.__st150 = JSON.parse(W.gz('st150.txt'));
  let fail = 0;
  const ck = (ok, w) => {
    console.log((ok ? 'PASS ' : 'FAIL ') + w);
    if (!ok) fail++;
  };
  const body = async () => {
    const C1 = AN.sheets.find(s => s.name === 'ABC-001C');
    const run = async sec => {
      for (let i = 0; i < sec * 2; i++) {
        WORLD.live = true;
        AN.stepSet(C1, 0.5);
        WORLD.tick(0.5);
        if (i % 100 === 99) await new Promise(r => setTimeout(r, 0));
      }
    };
    await AN.loadStart('150', true);
    AN.settle();
    DITL150.apply();
    await DITL150.savePut({ kf: __st150.kf, kd: __st150.kd, ver: __st150.ver || 'st150' });
    await run(20);
    const lab = (sh, t) => {
      const S = AN.sheets.find(s => s.name === sh).S,
        n = S.lab.findIndex(l => l && String(l.t).trim() === t);
      return n < 0 ? NaN : +S.rt.v[n];
    };
    const U = AN.unit,
      o = { mw0: U.MW, dcs0: lab('ABC-001C', 'I.0082') };
    o.cmd = AN.turbine('52l', 0);
    await run(30);
    const e = AN.elec();
    Object.assign(o, { mw: U.MW, l52: U.el.l52, house: e.house, exp: e.exp, aux: e.aux, tcsT: U.tcsT, i937: U.di && U.di.l52 ? +U.di.l52.S.rt.v[U.di.l52.n] : NaN, dcs: lab('ABC-001C', 'I.0082') });
    return o;
  };
  let r;
  try {
    r = await E.js('(' + body.toString() + ')()');
  } catch (e) {
    console.log('FAIL the run stopped: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e));
    process.exit(1);
  }
  ck(r.cmd === '' && r.dcs0 === 1, 'at 150 MW (' + (+r.mw0).toFixed(1) + ' MW, DCS CONTROL MODE ON ' + r.dcs0 + '): open 52L1 accepted ' + JSON.stringify(r.cmd));
  ck(r.l52 === false && r.house === 1 && r.exp === 0, '52L1 open: house load ' + r.house + ', export ' + r.exp + ' MW');
  ck(r.i937 === 1, 'ABC input I.0937 (52L1 open) = ' + r.i937);
  ck(Math.abs(r.tcsT - r.aux) < 1e-6, 'turbine target ' + (+r.tcsT).toFixed(2) + ' MW = house load ' + (+r.aux).toFixed(2) + ' MW (generator ' + (+r.mw).toFixed(1) + ' MW)');
  ck(r.dcs === 0, 'DCS CONTROL MODE ON I.0082 = ' + r.dcs + ' (TCE180 drops it on house load)');
  console.log(fail ? 'FAILED ' + fail : 'ALL PASS');
  process.exit(fail ? 1 : 0);
})();
