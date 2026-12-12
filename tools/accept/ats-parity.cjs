/* ACCEPTANCE Part 2 row 78 (TCS logic, ATS): the ATS criteria as the TCE / TCA sheets compute them against the copy in
   src/analog/engine/tcs.js (tcsCrit) that the step program reads today. Each CRI MONT.MD block (TCA550 ~ TCA567, ATS program
   310SC90-795 sheet 10) takes the criterion on its IN pin; the criterion number is the "CRI n.m" text printed at that pin on the sheet.
   Lists every criterion both sides have, and how many only the sheets have. The step program can move to the sheet nets only when
   the two agree; a criterion that differs is a finding (fix the side that is wrong, never the test).
   Usage: node tools/accept/ats-parity.cjs [start=150] [steps=40] */
'use strict';
const W = require('path').join(__dirname, '..', 'trace', 'world.cjs');
(async () => {
  const start = process.argv[2] || '150',
    steps = +(process.argv[3] || 40);
  const E = require(W).load();
  await E.start(start);
  E.step(steps);
  const R = JSON.parse(
    await E.js(`(() => {
      const P = AN.tce(), v = P.v, T = AN.tcs(), C = (T && T.crit) || {}, R = []; /* no TCS state yet (Cold before the TCS runs): sheets only */
      const SH = Object.fromEntries((window.TCE_SHEETS || []).map(s => [s.id, s]));
      for (const N of P.nets) {
        const S = SH[N.id];
        for (const m of N.macros) {
          if (!/CRI MONT/.test(m.type)) continue;
          const i = m.ins.find(i => i.name === 'IN');
          if (!i) continue;
          /* the label is printed just above the IN pin (11 ~ 53 px on TCA550 ~ 567); farther = another block's label */
          const lab = (S.t || []).filter(w => /^CRI\\s*\\d+\\.\\d+/.test(w[2]) && Math.abs(w[1] - i.y) < 60)
            .sort((a, b) => Math.abs(a[1] - i.y) - Math.abs(b[1] - i.y))[0];
          const no = lab ? /CRI\\s*(\\d+\\.\\d+)/.exec(lab[2])[1] : null, sv = v[P.res(N.id, i.net)], k = no && C[no];
          R.push({ sheet: N.id, no, sheetOk: sv, tcs: k ? +k.ok : null, txt: k ? k.txt : lab ? lab[2] : '' });
        }
      }
      return JSON.stringify(R);
    })()`)
  );
  const both = R.filter(r => r.tcs !== null),
    diff = both.filter(r => r.tcs !== r.sheetOk);
  for (const r of both) console.log((r.tcs === r.sheetOk ? 'same ' : 'DIFF ') + r.no.padEnd(5) + ' sheet ' + r.sheetOk + ' tcs.js ' + r.tcs + '  ' + r.sheet + ' ' + r.txt);
  console.log('\n' + start + ': ' + R.length + ' criterion blocks on the sheets; ' + both.length + ' also in tcs.js: ' + (both.length - diff.length) + ' same, ' + diff.length + ' differ; ' + R.filter(r => r.tcs === null).length + ' only on the sheets' + (R.some(r => !r.no) ? ' (' + R.filter(r => !r.no).length + ' with no label read)' : ''));
  process.exit(0);
})();
