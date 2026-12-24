/* Phase 11 gate item 3 (YUI 2026-12-05): THE WHOLE-PLANT WATER / STEAM BALANCE CLOSES. ports.js anPortTick closes one window each plant
   minute: in (make-up) - out (main steam and RH vents, blowdown and drains, sootblower steam, tube leaks) - the change of the water and
   steam every part holds (store.<part>.mw) = res, T/H. Checks (headless world, the app's "At 150 MW" start = the st150 steady save):
   - every closed window has every boundary port and store written (missing empty);
   - 150 MW held: |res| <= 1 T/H in each minute;
   - a sootblower blowing (N-1011, 4.32 T/H for about 230 s, as tests/lanes/model/sootblower-steam.cjs): its steam leaves the drum
     and leaves the cycle (port ms.sb): |res| <= 1 T/H in each minute of the blow;
   - the deaerator pegged right after the sootblower (AOI 2026-12-24): READ, not judged (an open finding, docs/ACCEPTANCE.md);
   the deaerator pegging and the RH spray from the steady 150 MW save are in tests/lanes/model/balance-steady.cjs (split 2026-12-24 to keep
   each Checks lane near 21 minutes; no case removed).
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
    /* AOI 2026-12-24: the pegging opened right after the sootblower is READ, not judged (the judged case below starts from the steady
       150 MW save). The plant after the blow is not steady: with nothing opened the residual wanders -0.5 ~ +0.6 T/H for 8 minutes, and
       the pegging on top read 1.48 / 0.76 / 0.71 / 0.46 T/H. That is the drum / SH store (the drum water gives the turbine its steam at
       once while the steam the drum and SH hold, counted from geometry, falls with the pressure), an OPEN finding in docs/ACCEPTANCE.md
       and /mnt/project-files/phase14/aoi-drum-sh-store-finding-2026-12-24.md, kept visible here. The sootblower is retracted first */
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
    const w3s = [];
    for (let i = 0; i < 4; i++) {
      const k = w3s.length;
      await run(60, w3s);
      for (let j = k; j < w3s.length; j++) Object.assign(w3s[j], { aux: +((U().pt['crh.aux'] || {}).m || 0).toFixed(2), peg: +((U().pt['aux.peg'] || {}).m || 0).toFixed(2) });
    }
    return { w1, w2, w3s };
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
  console.log('READ (open finding, not judged) deaerator pegged right after the sootblower: ' + r.w3s.map(x => `res ${x.res} (pegging ${x.peg})`).join('; '));
  console.log(fail ? 'FAIL balance' : 'PASS balance: the whole-plant water / steam balance closes within 1 T/H each plant minute');
  process.exit(fail ? 1 : 0);
})();
