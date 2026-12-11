/* ACCEPTANCE Part 2 "Fans, air, flue gas, air heater, ESP" (Phase 14, YUI 2026-12-11): the operating point of every running fan against its
   own vendor curve, from saves at 45 / 90 / 150 MW (browser harness tests/scenarios/phase12-cold/base.cjs, the plant run 2 min first).
   - PAF / SAF (Cheng Chen D2-003 p151 / p145, boiler.js AN_FD.cpa / csa): flow (the fan inlet transmitters), outlet pressure on the
     system (U.fnPaP / fnSaP) and the full-open curve at that flow (anFdCrv): the point must be under the curve (the inlet vanes take the
     rest); current (U.fnPafI / fnSafI) under the motor rated current (TECO 373 / 192 A)
   - IDF (D1-003 p157, AN_FD.cid at 1141 rpm, affinity at the coupling speed): coupling speed inside 350 ~ 1145 rpm, current under 350 A
   - FA blowers (Continental 500.04 chart AN_FAB): flow under the end of the chart 38.4 T/H, header pressure under the shut-off head
     6,600 mmH2O, current under 49.4 A (TECO AFJH FLA) and over the DITL-28B row 12 L.L. 24.6 A
   Usage: node tools/accept/fans.cjs dist/logic-sim-*.html <save.json> [<save.json> ...] */
'use strict';
const path = require('path');
const base = require(path.join(__dirname, '..', '..', 'tests', 'scenarios', 'phase12-cold', 'base.cjs'));
/* the curve laws (boiler.js anFdCrv, anIdfN) are inside the engine of the page: the same files are loaded here in a node vm, as
   tests/lanes/boiler/furnace-draft.cjs does */
const fs = require('fs'),
  vm = require('vm'),
  ctx = { window: {}, console, Math, AN: {} };
ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of ['boiler.js', 'cfb.js', 'unit.js'])
  try {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'analog', 'engine', f), 'utf8'), ctx, { filename: f });
  } catch (e) {}
const law = c => vm.runInContext(c, ctx);
const [html, ...saves] = process.argv.slice(2);
let bad = 0;
const ok = (c, t) => {
  if (!c) bad++;
  console.log((c ? 'PASS ' : 'FAIL ') + t);
};
(async () => {
  for (const sv of saves) {
    const H = await base(html, sv);
    await H.run(120);
    const r = await H.page.evaluate(() => {
      const U = AN.unit,
        av = l => {
          for (const [S, b] of l || []) {
            const s = S.rt.st[b.id];
            if (s && isFinite(s.val)) return +s.val;
          }
          return NaN;
        };
      return {
        MW: U.MW,
        qpa: av(U.fn.qpa),
        ppa: U.fnPaP,
        ipa: U.fnPafI,
        qsa: av(U.fn.qsa),
        psa: U.fnSaP,
        isa: U.fnSafI,
        mvid: U.idfV ? +U.idfV.S.rt.v[U.idfV.n] : NaN,
        iid: U.fnIdfI,
        qfa: U.fnFaQ,
        pfa: U.fnFaP && U.fnFaP[0],
        ifa: [U.fnIa, U.fnIb]
      };
    });
    r.cpa = law(`anFdCrv('pa', ${r.qpa})`);
    r.csa = law(`anFdCrv('sa', ${r.qsa})`);
    r.nid = law(`anIdfN(${r.mvid || 0})`);
    const f = x => (isFinite(x) ? (+x).toFixed(1) : String(x)),
      tag = path.basename(sv) + ' (' + f(r.MW) + ' MW)';
    console.log(tag, JSON.stringify(r));
    ok(r.ppa > 0 && r.ppa <= r.cpa, tag + ' PAF ' + f(r.qpa) + ' T/H at ' + f(r.ppa) + ' mmH2O, curve ' + f(r.cpa) + ' (under the full-open curve)');
    ok(r.ipa > 0 && r.ipa <= 373, tag + ' PAF current ' + f(r.ipa) + ' A (rated 373)');
    ok(r.psa > 0 && r.psa <= r.csa, tag + ' SAF ' + f(r.qsa) + ' T/H at ' + f(r.psa) + ' mmH2O, curve ' + f(r.csa) + ' (under the full-open curve)');
    ok(r.isa > 0 && r.isa <= 192, tag + ' SAF current ' + f(r.isa) + ' A (rated 192)');
    ok(r.nid >= 350 && r.nid <= 1145, tag + ' IDF coupling speed ' + f(r.nid) + ' rpm (350 ~ 1145)');
    ok(r.iid > 0 && r.iid <= 350, tag + ' IDF current ' + f(r.iid) + ' A (rated 350)');
    ok(r.qfa > 0 && r.qfa < 38.4 && r.pfa < 6600, tag + ' FA ' + f(r.qfa) + ' T/H at ' + f(r.pfa) + ' mmH2O (chart end 38.4 T/H, shut-off 6,600)');
    const ifa = r.ifa.filter(x => x > 0);
    ok(ifa.length >= 1 && ifa.every(x => x > 24.6 && x <= 49.4), tag + ' FA blower current ' + ifa.map(f).join(' / ') + ' A (L.L. 24.6, FLA 49.4)');
    await H.browser.close();
  }
  console.log((bad ? 'FAIL' : 'PASS') + ' fans: ' + bad + ' failed');
  process.exit(bad ? 1 : 0);
})();
