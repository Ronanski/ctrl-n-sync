/* Phase 11 plant model, part 6 generator and electrical: the 32 reverse power case (MODEL GENERATOR ELECTRICAL : YUI, 2026-11-27).
   Moved unchanged out of tests/lanes/gen/gen-electrical.cjs (AOI 2026-12-24) so that it runs in its own Checks part (tests/lanes/first.txt
   "alone"): its CCS load-down at the design rate 1.2 MW/min (PPE-15-0080 R1) is about 64 plant minutes, and in one part with the other
   tests it made that part 75 ~ 97 minutes long. Same start, same steps, same limits. */
'use strict';
const path = require('path');
const root = path.resolve(__dirname, '..', '..', '..');
let bad = 0;
const ok = (c, m) => {
  if (!c) bad++;
  console.log((c ? 'PASS ' : 'FAIL ') + m);
};
const { load } = require(path.join(root, 'tools', 'trace', 'world.cjs'));
(async () => {
  /* the 32 reverse power through the sheets (GEE-2015-0173 p.16: #2 -0.013 pu = -2.3 MW, 10 s, SH-G-5A d32 / 6A -> 86G-A / 86G-B):
     GOV SET to 0 with 52G closed and the turbine not tripped: the generator motors at minus its losses, the lockouts trip the turbine */
  const E2 = load();
  await E2.start('150');
  E2.step(10);
  /* the honest form (phase thread 2026-11-28, no mask): the unit comes down first through the DCS, as the operator does it. In CCS (DCS
     control mode ON) the load is set on HIC-ULD (ABC-001A), the same write as its faceplate (hmi.js: the station output and, in AUTO,
     its own set input SI0243 TARGET MW SETUP FROM CCS CRT), to 45 MW, the HB case 7 load (32.7 %, the low end of the design sweep, docs/ACCEPTANCE.md).
     There the boiler fires for 45 MW, so GOV SET 0 does not take the drum to H.H. (at 150 MW it does: BOILER MFT trips the turbine
     through TA-9 before the 32 times out, KANA 2026-11-28, which is the plant's own protection) */
  const uld = v =>
    E2.js(`(()=>{const sh=AN.sheets.find(s=>s.name==='ABC-001A'),S=sh.S,b=S.blk.find(x=>x.k==='MAN'&&x.tag==='HIC-ULD');AN.stVal(sh.name,b.id,${v});
      const si=b.svI>=0?b.i[b.svI]:null,dr=si!=null?(S.drv[si]||[]).find(z=>z.k==='AMT'):null,ds=dr&&S.rt.st[dr.id];
      if(dr&&ds&&ds.pk==='A'&&dr.a!=null&&S.ext.includes(dr.a))S.rt.ext[dr.a]=${v};AN.settle&&AN.settle();return ''})()`);
  /* the CCS brings it down at the HIC-MWRL rate of the start until the logic takes the boiler master out of AUTO (ABC-001C HIC-BM
     BU-CMD M.2013, steam flow < 220 T/H): HIC-ULD then tracks the load (about 73 MW here). The case goes on from where the logic stops
     it. 2026-11-28: the start's rate is the design 1.2 MW/min (PPE-15-0080 R1; was 3.0 from a screen), so the wait is sized from the rate
     the start holds (E2.step(240) = 2 plant min), not from a fixed 40 min */
  uld(45);
  const rate = +E2.js(`(()=>{const S=AN.sheets.find(s=>s.name==='ABC-001B').S,b=S.blk.find(x=>x.k==='MAN'&&x.tag==='HIC-MWRL');return S.rt.st[b.id].val})()`) || 3;
  const nMax = Math.ceil((150 - 70) / rate / 2) + 10;
  let mLow = 150,
    mPrev = 150;
  for (let m = 0; m < nMax && mLow > 46; m++) {
    E2.step(240);
    (mPrev = mLow), (mLow = +E2.js('AN.unit.MW'));
    if (mLow < 90 && Math.abs(mPrev - mLow) < 1) break;
  }
  const low = JSON.parse(E2.js(`JSON.stringify({MW:AN.unit.MW,st:AN.unit.tb.st})`));
  ok(low.st === 'load' && low.MW < 80, 'load down through CCS (HIC-ULD set 45 MW): ' + low.MW.toFixed(1) + ' MW where the logic holds it, 52G closed');
  E2.js("AN.turbine('gov',{op:'set',v:0})");
  let tNeg = -1,
    tLo = -1,
    mwNeg = 0,
    mot = null,
    why = '';
  for (let i = 1; i <= 120 && tLo < 0; i++) {
    E2.step(2);
    const o = JSON.parse(E2.js(`JSON.stringify({MW:AN.unit.MW,lo:AN.unit.lo86,L:AN.unit.genT.L,m:-AN.unit.Pm,st:AN.unit.tb.st})`));
    if (tNeg < 0 && o.MW <= -0.013 * 176.5) (tNeg = i), (mwNeg = o.MW);
    if (o.lo.a && o.lo.b) (tLo = i), (why = o.lo.why);
    else if (o.st === 'load' && (!mot || o.MW < mot.MW)) mot = o;
  }
  /* the motoring power with the valves shut = the turbine mechanical loss (AN_TB.mech, HB) + the generator losses at no load (type test
     p31: friction and windage, core, field, exciter): it holds the 2nd step pick-up -0.013 pu (GEE-2015-0173 p16) with margin, the 1st
     step -0.008 pu about half of it. Blade windage without steam flow is not modelled (NO-SOURCE): it only adds to the motoring power */
  ok(mot && Math.abs(mot.MW + mot.m + mot.L / 1000) < 0.02 && mot.MW < -0.013 * 176.5 - 0.3,
    'motoring power ' + (mot ? mot.MW.toFixed(2) : '?') + ' MW = turbine ' + (mot ? mot.m.toFixed(2) : '?') + ' + generator ' + (mot ? (mot.L / 1000).toFixed(2) : '?') + ' MW no load, ' + (mot ? (mot.MW / 176.5).toFixed(4) : '?') + ' pu (2nd step -0.013, 1st -0.008)');
  E2.step(10);
  const st2 = E2.js('AN.unit.tb.st');
  ok(tNeg > 0 && tLo - tNeg >= 9 && tLo - tNeg <= 12 && st2 === 'off',
    'reverse power: ' + mwNeg.toFixed(2) + ' MW (motoring at the losses), 86G-A / 86G-B ' + (tLo - tNeg) + ' s after -2.3 MW (' + why + '), turbine off');
  ok(E2.js("AN.turbine('gen',{op:'reset86'})") === '' && !JSON.parse(E2.js('JSON.stringify(AN.unit.lo86)')).a, 'lockouts reset once the relay has dropped out (52G open)');
  process.exit(bad ? 1 : 0);
})().catch(e => {
  console.error(e);
  process.exit(1);
});
