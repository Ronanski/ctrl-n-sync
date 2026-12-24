/* Phase 14 roll test (YUI 2026-12-25, coordinator after the Cold roll stall): from a pre-roll save of each start type the Cold stage 3
   operator (tests/scenarios/phase12-cold/3-roll-sync-load.cjs, ROLL_TEST=1) opens the main steam stop MOV MV-MS1391, runs the ATS and
   must take the turbine from the rub check to 1800 rpm within 120 plant minutes of the roll, no trip. Each save is one case; the start
   type and its roll pressure come from the save itself (FHI start-up curves, tools/model/startup-curve.cjs).
   Usage: CI=true FULL_RUN=1 node tests/scenarios/phase14-roll-1800.cjs <app.html or URL> <pre-roll save.json> [<save.json> ...]
   Long run (30 ~ 80 min of wall time a case): not a Checks job; its result is recorded in the update doc of the change. */
const { spawnSync } = require('child_process'),
  path = require('path');
const [app, ...saves] = process.argv.slice(2);
if (!app || !saves.length) {
  console.log('usage: node tests/scenarios/phase14-roll-1800.cjs <app> <save.json> [...]');
  process.exit(2);
}
const st3 = path.join(__dirname, 'phase12-cold', '3-roll-sync-load.cjs');
let fail = 0;
for (const s of saves) {
  const r = spawnSync(process.execPath, [st3, app, s, path.join(require('os').tmpdir(), 'roll-1800-out.json')], {
    env: Object.assign({}, process.env, { ROLL_TEST: '1' }),
    encoding: 'utf8',
    maxBuffer: 1 << 28
  });
  const out = String(r.stdout || '') + String(r.stderr || ''),
    line = out.split('\n').filter(l => /^(PASS|FAIL) roll test|Error|MFT during/.test(l)).slice(-1)[0] || 'FAIL no result (exit ' + r.status + ')';
  console.log(path.basename(s) + ': ' + line);
  if (r.status !== 0 || !/^PASS/.test(line)) fail++;
}
console.log(fail ? fail + ' FAIL' : 'ALL PASS');
process.exit(fail ? 1 : 0);
