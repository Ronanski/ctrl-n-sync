/* AOI 2026-12-24: THE WHOLE-PLANT WATER / STEAM BALANCE, the cases that start from the STEADY 150 MW save (split from
   tests/lanes/model/balance.cjs to keep each Checks lane near 21 minutes; the same law, ports.js anPortTick, res = in - out - dStore, T/H
   per plant minute). Each case loads the app's "At 150 MW" save (st150) and lets 2 minutes pass unjudged (the windows after a load span it):
   - the deaerator pegged from the aux header: |res| <= 1 T/H each minute and the signed 6-minute mean <= 0.5 T/H with > 2 T/H pegging;
   - the RH spray into the reheater: |res| <= 1 T/H each minute with > 2 T/H spray.
   Usage: node tests/lanes/model/balance-steady.cjs */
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
    let hold = null;
    const U = () => AN.unit;
    /* the closed windows, one a plant minute (one last for the whole run: a window is never taken twice) */
    let last = null;
    const run = async (sec, win) => {
      for (let i = 0; i < sec * 2; i++) {
        WORLD.live = true;
        if (hold) hold();
        AN.stepSet(C1, 0.5);
        WORLD.tick(0.5);
        const b = U().ptBal && U().ptBal.last;
        if (b && b !== last) {
          last = b;
          win.push(Object.assign({ msb: +(U().msb || 0).toFixed(2) }, b));
        }
        if (i % 100 === 99) await new Promise(r => setTimeout(r, 0));
      }
    };
    await AN.loadStart('150', true);
    AN.settle();
    DITL150.apply();
    await DITL150.savePut({ kf: __st150.kf, kd: __st150.kd, ver: __st150.ver || 'st150' });
    const T = k => AN.sheets.find(s => s.name === k).S;
    /* AOI 2026-12-24: THE DEAERATOR PEGGED FROM THE AUX HEADER, judged from a steady start: the 150 MW save loaded again (a balance test
       needs a steady plant; the windows of the first 2 minutes after a load span the load, as w0). The header is fed from the cold
       reheat (PCV-AS1020, port crh.aux) and at first from the main steam (PCV-AS1010, port ms.aux); PCV-AS1030 opened 40 % by hand
       (PICCD1104 MANUAL) over the deaerator pressure (5.1 kg/cm2 g). The take-off must leave the reheater and the hotwell (turbine.js
       tbDraws aux, plant.js anCycFlows) and the main steam share the drum water (plant.js lhdQ). Before, it was steam from nothing
       (45 MW app base save: res -6.4 T/H with 6.8 T/H through PCV-AS1020). Judged from the minute the valve opens, no wait:
       - each minute |res| <= 1 T/H (the limit of every case here);
       - the SIGNED mean over 6 minutes |mean res| <= 0.5 T/H. A storage lag (the drum / SH store above) gives + then - and cancels
         in the signed mean; a lost flow does not. The limit is set from the smallest lost flow this case must catch: the main steam
         share through PCV-AS1010, 4.2 / 3.4 / 2.2 / 0.9 / ~0.3 / ~0.1 T/H as PCV-AS1020 takes over, mean ~1.9 T/H over the 6 minutes;
         0.5 is about a quarter of it, and five times the steady 150 MW hold above (|res| <= 0.11). Shown to catch both old faults
         (the cold reheat take-off left in the reheater; the main steam share kept in the drum water): docs/versions/updates/
         phase14-aoi-crh-aux-2026-12-24.md */
    await run(120, []); /* the first windows after the load span it: not judged */
    const cQ = AN.hmiCtrls(T('ABC-056')).find(q => q.tag === 'PICCD1104'),
      S7 = T('ABC-056'),
      st7 = S7.rt.st[cQ.amt.id];
    st7.al = cQ.autoLeg;
    st7.fm = cQ.autoLeg === 'A' ? 'B' : 'A';
    if (cQ.manBlk && S7.rt.st[cQ.manBlk.id]) S7.rt.st[cQ.manBlk.id].val = 40;
    else S7.rt.ext[cQ.manNet] = 40;
    for (const [S3, n] of AN.modeNets('PICCD1104')) S3.rt.ext[n] = 1;
    const w3 = [];
    for (let i = 0; i < 6; i++) {
      const k = w3.length;
      await run(60, w3);
      for (let j = k; j < w3.length; j++)
        Object.assign(w3[j], { aux: +((U().pt['crh.aux'] || {}).m || 0).toFixed(2), msaux: +((U().pt['ms.aux'] || {}).m || 0).toFixed(2), peg: +((U().pt['aux.peg'] || {}).m || 0).toFixed(2) });
    }
    /* AOI 2026-12-24: the RH spray (TCV-FW1150 from the BFWP 3rd stage, TICHR1002 ABC-019 MANUAL 30 % by hand, its block valve
       XV-FW1151 DITL-35 held open in the field): the water leaves the deaerator and joins the reheater steam (plant.js anCycFlows rhSp,
       unit.js U.rr); before, neither side had it. From the 150 MW save loaded again */
    await DITL150.savePut({ kf: __st150.kf, kd: __st150.kd, ver: __st150.ver || 'st150' });
    await run(120, []);
    const cR = AN.hmiCtrls(T('ABC-019')).find(q => q.tag === 'TICHR1002'),
      S6 = T('ABC-019'),
      st6 = S6.rt.st[cR.amt.id];
    st6.al = cR.autoLeg;
    st6.fm = cR.autoLeg === 'A' ? 'B' : 'A';
    if (cR.manBlk && S6.rt.st[cR.manBlk.id]) S6.rt.st[cR.manBlk.id].val = 30;
    else S6.rt.ext[cR.manNet] = 30;
    for (const [S3, n] of AN.modeNets('TICHR1002')) S3.rt.ext[n] = 1;
    const v35 = S.sheets.find(x => /\)DITL-35$/.test(x.name));
    hold = () => {
      if (v35) MST[v35.name][0].pos = 100;
    };
    const w4 = [];
    for (let i = 0; i < 4; i++) {
      const k = w4.length;
      await run(60, w4);
      for (let j = k; j < w4.length; j++) w4[j].rsp = +(U().wrhs || 0).toFixed(2);
    }
    hold = null;
    return { w3, w4 };
  };
  let r;
  try {
    r = await E.js('(' + body.toString() + ')()');
  } catch (e) {
    console.log('FAIL the run stopped: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e));
    process.exit(1);
  }
  const m3 = r.w3.length ? r.w3.reduce((a, x) => a + x.res, 0) / r.w3.length : NaN;
  ck(r.w3.length >= 5 && r.w3.some(x => x.peg > 2) && r.w3.every(x => Math.abs(x.res) <= 1) && Math.abs(m3) <= 0.5, 'deaerator pegged from the aux header (steady 150 MW start), ' + r.w3.length + ' minutes, signed mean ' + (isFinite(m3) ? m3.toFixed(3) : m3) + ' T/H: ' + r.w3.map(x => `res ${x.res} (pegging ${x.peg}, cold reheat to aux ${x.aux}, main steam to aux ${x.msaux}, dStore ${x.dStore})`).join('; '));
  ck(r.w4.length >= 3 && r.w4.some(x => x.rsp > 2) && r.w4.every(x => Math.abs(x.res) <= 1), 'RH spray from the BFWP 3rd stage into the reheater, ' + r.w4.length + ' minutes: ' + r.w4.map(x => `res ${x.res} (RH spray ${x.rsp}, dStore ${x.dStore})`).join('; '));
  console.log(fail ? 'FAIL balance-steady' : 'PASS balance-steady: pegging and RH spray from the steady 150 MW save close');
  process.exit(fail ? 1 : 0);
})();
