/* Phase 14 KANA 2026-12-25 (coordinator: the unit trip test was in no lane, so Checks never showed its 4 old failures): the trip
   scenarios of tests/regress/unit_trip.js, two per lane test so the parts of Checks share them: idf paf. Each scenario starts at 150 MW
   (AN.plantLoad150, the app's own start; no save point older than it) and runs 260 ~ 460 s of plant time. */
const cp = require('child_process'),
  path = require('path');
const root = path.resolve(__dirname, '..', '..', '..');
const r = cp.spawnSync(process.execPath, [path.join(root, 'tests', 'regress', 'unit_trip.js'), ...'idf paf'.split(' ')], { cwd: root, stdio: 'inherit' });
process.exit(r.status === 0 ? 0 : 1);
