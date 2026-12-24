// Phase 14 (YUI 2026-12-24): the EXCITATION AUTO START (field breaker 41 close request, G-4) goes out only while the TCS sheet runs
// ATS step 4 (TCA524 STEP CONTROL MD EXEC), at every step size. Live run from the hot pre-sync save: at speed x1 the model excited the
// generator before the sheet took the step 4 select; the sheet refuses a select while its end criteria D4 already stand (310SC90-795
// sheet 8) and the ATS waited at EXCITATION for good (at x5 it passed by timing). No browser. Usage: node tests/regress/tcs_excite_waits_sheet.js
const fs = require('fs'),
  vm = require('vm');
const stubs = ['var tcsHwMode = () => undefined;', 'var tcsTripScan = () => undefined;', 'var AN = { sheets: [] };', "var tcsShDcs = () => '';"];
const run = (dt, exec) => {
  const ctx = { console, Math, JSON, __ex: exec };
  vm.createContext(ctx);
  for (const f of ['tcs-gen.js', 'tcs.js']) vm.runInContext(fs.readFileSync('src/analog/engine/' + f, 'utf8'), ctx, { filename: f });
  vm.runInContext(stubs.join('\n') + "\nvar tcsShNet = n => (n === 'TCA524:md.EXEC' ? __ex : undefined);", ctx);
  return vm.runInContext(
    `(() => { const U = { tb: { st: 'roll', rpm: 3600, icv: 0.1 }, gv: 0.1, t: 0, Tamb: 30 }; const c = tcsInit(U, 'hot');
      c.step = 3; c.cur = 4; c.ph = 'in'; c.auto = true;
      for (let i = 0; i < 20 / ${dt}; i++) { tcsStep(U, ${dt}); U.tb.rpm = 3600; }
      return !!(U.gen && U.gen.f41); })()`,
    ctx
  );
};
let f = 0;
const ck = (ok, t) => {
  console.log((ok ? 'PASS ' : 'FAIL ') + t);
  if (!ok) f++;
};
for (const dt of [0.1, 0.5]) {
  ck(!run(dt, 0), 'step ' + dt + ' s: field breaker 41 stays open while the sheet does not run step 4');
  ck(run(dt, 1), 'step ' + dt + ' s: field breaker 41 closes once the sheet runs step 4');
}
console.log(f ? f + ' FAIL' : 'ALL PASS');
process.exit(f ? 1 : 0);
