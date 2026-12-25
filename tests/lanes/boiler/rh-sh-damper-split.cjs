/* AOI 2026-12-25: ABC-020 RH / SH flue gas damper split, from the PC read of (32)ABC-020.pdf sheet 32 Rev 1 (As built 2017-10-03),
   STN102_LOOP,USERTAG.xls LOOP_AX (S2-MDL031 / 032) and linear-curves-fx.xls S2-LN5:
   - HICHR1002A range 0.0 ~ 100.0 %, SV limit 10 ~ 100 %, MV limit 10 ~ 100 %;
   - HICHR1002A.MV goes straight into F(X) S2-LN5 (X 0 ~ 100 %), no scaling: SH damper demand = 100 - RH damper up to 90 %, then 10.
   Before, the MV limits 10 ~ 100 were read as the station range and the MV was rescaled before LN5 (RH 75 % -> SH 27.8 %).
   Headless 150 MW start: the curve input is the plain MV, the SH damper output equals LN5 of the RH damper MV, and the other MAN
   stations with an engineering range (bias stations) keep their range scaling. */
const W = require('../../../tools/trace/world.cjs');
let bad = 0;
const fail = m => (bad++, console.log('FAIL', m));
(async () => {
  const E = W.load();
  await E.start('150');
  E.step(1);
  const r = JSON.parse(
    E.js(`JSON.stringify((() => {
      const sh = AN.sheets.find(s => s.name === 'ABC-020'), S = sh && sh.S;
      if (!S) return { err: 'no ABC-020' };
      const man = S.blk.find(b => b.k === 'MAN' && b.tag === 'HICHR1002A');
      const fx = S.blk.filter(b => b.k === 'FX' && /LN5$/.test(b.ln || (b.p && (b.p.ln || b.p.key)) || ''));
      const rng = AN.sheets.flatMap(s => (s.S ? s.S.blk.filter(b => b.k === 'FX' && b.fxin && b.fxin.k === 'rng').map(b => s.name) : []));
      return { p: man && man.p, fx: fx.map(b => ({ k: b.fxin ? b.fxin.k : 'plain', x: S.rt.v[b.i[0]], y: S.rt.v[b.o[0]] })), rng };
    })())`)
  );
  if (r.err) {
    fail(r.err);
    process.exit(1);
  }
  if (!r.p) fail('no MAN HICHR1002A on ABC-020');
  else {
    if (r.p.rlo !== 0 || r.p.rhi !== 100)
      fail('HICHR1002A range ' + r.p.rlo + ' ~ ' + r.p.rhi + ' (loop tag list: 0.0 ~ 100.0 %)');
    if (r.p.lo !== 10 || r.p.hi !== 100)
      fail('HICHR1002A MV limit ' + r.p.lo + ' ~ ' + r.p.hi + ' (loop tag list: 10 ~ 100 %)');
  }
  if (r.fx.length !== 1) fail('S2-LN5 blocks on ABC-020: ' + r.fx.length + ' (expected 1)');
  for (const f of r.fx) {
    if (f.k !== 'plain') fail('S2-LN5 input is rescaled (' + f.k + '): the drawing wires HICHR1002A.MV straight in');
    const want = f.x <= 90 ? 100 - Math.max(0, f.x) : 10;
    if (!(Math.abs(f.y - want) < 0.05)) fail('S2-LN5 out ' + f.y + ' at in ' + f.x + ' (curve gives ' + want + ')');
  }
  if (r.rng.includes('ABC-020')) fail('an FX on ABC-020 still takes a range-rescaled input');
  if (r.rng.length !== 20)
    fail(
      'FX blocks with a range-scaled MAN / AI input: ' +
        r.rng.length +
        ' (the 20 engineering-range bias stations expected)'
    );
  if (bad) process.exit(1);
  console.log(
    'PASS ABC-020 RH / SH damper split: HICHR1002A range 0 ~ 100, MV limit 10 ~ 100, S2-LN5 takes the plain MV (' +
      r.fx[0].x.toFixed(1) +
      ' % -> SH ' +
      r.fx[0].y.toFixed(1) +
      ' %), 20 bias stations keep their range scaling'
  );
  process.exit(0);
})();
