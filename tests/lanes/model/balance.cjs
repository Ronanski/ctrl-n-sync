/* Phase 11 gate item 3 (YUI 2026-12-05): THE WHOLE-PLANT WATER / STEAM BALANCE CLOSES. ports.js anPortTick closes one window each plant
   minute: in (make-up) - out (main steam and RH vents, blowdown and drains, sootblower steam, tube leaks) - the change of the water and
   steam every part holds (store.<part>.mw) = res, T/H. Checks (headless world, the app's "At 150 MW" start = the st150 steady save):
   - every closed window has every boundary port and store written (missing empty);
   - 150 MW held: |res| <= 1 T/H in each minute;
   - a sootblower blowing (N-1011, 4.32 T/H for about 230 s, as tests/lanes/model/sootblower-steam.cjs): its steam leaves the drum
     and leaves the cycle (port ms.sb): |res| <= 1 T/H in each minute of the blow;
   - the deaerator pegged from the aux header fed by the cold reheat (AOI 2026-12-24): |res| <= 1 T/H with > 2 T/H pegging.
   Usage: node tests/lanes/model/balance.cjs */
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
    /* the closed windows, one a plant minute */
    const run = async (sec, win) => {
      let last = null;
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
    const w0 = [];
    await run(120, w0); /* the first windows after a load span the load: not judged */
    const w1 = [];
    await run(180, w1);
    /* the sootblower: header in service (MV-SB1001 held open in the field, PCV-SB1053 60 % by hand), N-1011 sent out */
    const T = k => AN.sheets.find(s => s.name === k).S;
    const c = AN.hmiCtrls(T('ABC-017')).find(q => q.tag === 'PICSB1052'),
      S2 = T('ABC-017'),
      st = S2.rt.st[c.amt.id];
    st.al = c.autoLeg;
    st.fm = c.autoLeg === 'A' ? 'B' : 'A';
    if (c.manBlk && S2.rt.st[c.manBlk.id]) S2.rt.st[c.manBlk.id].val = 60;
    else S2.rt.ext[c.manNet] = 60;
    for (const [S3, n] of AN.modeNets('PICSB1052')) S3.rt.ext[n] = 1;
    const v = S.sheets.find(x => /\)DITL-80S$/.test(x.name));
    hold = () => {
      MST[v.name][0].pos = 100;
    };
    await run(120, []);
    const s = WORLD.sbLances().find(x => x._lance.n === 1011);
    s._lance.dir = 1;
    const w2 = [];
    await run(300, w2);
    /* AOI 2026-12-24: the deaerator pegged from the aux header, the header fed from the cold reheat (PCV-AS1020, port crh.aux): its
       PCV-AS1030 opened 40 % by hand (PICCD1104 MANUAL, as the sootblower valve above) over the deaerator pressure (5.1 kg/cm2 g). The take-off must
       leave the reheater and the hotwell (turbine.js tbDraws aux, plant.js anCycFlows): before, it was steam from nothing (45 MW app
       base save: res -6.4 T/H with 6.8 T/H through PCV-AS1020). The sootblower is retracted first */
    hold = null;
    s._lance.dir = -1;
    await run(240, []);
    const cP = AN.hmiCtrls(T('ABC-056')).find(q => q.tag === 'PICCD1104'),
      S5 = T('ABC-056'),
      st5 = S5.rt.st[cP.amt.id];
    st5.al = cP.autoLeg;
    st5.fm = cP.autoLeg === 'A' ? 'B' : 'A';
    if (cP.manBlk && S5.rt.st[cP.manBlk.id]) S5.rt.st[cP.manBlk.id].val = 40;
    else S5.rt.ext[cP.manNet] = 40;
    for (const [S3, n] of AN.modeNets('PICCD1104')) S3.rt.ext[n] = 1;
    /* judged from the minute the valve opens: no wait. The first try (2026-12-24) read -1.95 ~ -3.7 T/H for 4 minutes: the header drew on the
       main steam (PCV-AS1010, 4.5 T/H falling as PCV-AS1020 took over) and that steam left the heat chain but not the drum water (plant.js
       lhdQ, fixed). Now 0.93 / 0.07 / 0.05 / -0.03 T/H */
    const w3 = [];
    for (let i = 0; i < 4; i++) {
      const k = w3.length;
      await run(60, w3);
      for (let j = k; j < w3.length; j++) Object.assign(w3[j], { aux: +((U().pt['crh.aux'] || {}).m || 0).toFixed(2), peg: +((U().pt['aux.peg'] || {}).m || 0).toFixed(2) });
    }
    return { w1, w2, w3 };
  };
  let r;
  try {
    r = await E.js('(' + body.toString() + ')()');
  } catch (e) {
    console.log('FAIL the run stopped: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e));
    process.exit(1);
  }
  const show = w => w.map(x => `res ${x.res} (in ${x.in}, out ${x.out}, dStore ${x.dStore}, sootblower ${x.msb})`).join('; ');
  const miss = [...r.w1, ...r.w2].filter(x => x.missing.length);
  ck(!miss.length, 'every window has its ports and stores' + (miss.length ? ': missing ' + miss[0].missing.join(', ') : ''));
  ck(r.w1.length >= 3 && r.w1.every(x => Math.abs(x.res) <= 1), '150 MW held, ' + r.w1.length + ' minutes: ' + show(r.w1));
  ck(r.w2.some(x => x.out > 1) && r.w2.every(x => Math.abs(x.res) <= 1), 'sootblower N-1011 blowing, ' + r.w2.length + ' minutes: ' + show(r.w2));
  ck(r.w3.length >= 3 && r.w3.some(x => x.peg > 2) && r.w3.every(x => Math.abs(x.res) <= 1), 'deaerator pegged from the cold reheat, ' + r.w3.length + ' minutes: ' + r.w3.map(x => `res ${x.res} (pegging ${x.peg}, cold reheat to aux ${x.aux}, dStore ${x.dStore})`).join('; '));
  console.log(fail ? 'FAIL balance' : 'PASS balance: the whole-plant water / steam balance closes within 1 T/H each plant minute');
  process.exit(fail ? 1 : 0);
})();
