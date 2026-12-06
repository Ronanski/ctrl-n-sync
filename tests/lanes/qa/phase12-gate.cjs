/* Phase 12 gate (scenario tests; docs/PHASES.md row 12, docs/ACCEPTANCE.md Part 2 "Galaw sa trip at sira").
   Row 12 may be TAPOS only when ALL of these hold:
   1. the Checks run the trip scenarios from 150 MW, LOGIC (tests/scenarios/phase12-trips.cjs, .github/workflows/checks.yml): MFT button,
      turbine trip, 52G trip (load rejection), BFWP A trip, ID / PA / SA fan trips;
   2. the long runs that do not fit a Checks job (each 30 ~ 90 min of wall time) are recorded with their result, the commit they ran on
      and their log, in tools/accept/results/phase12-record.json, every one PASS:
      - plant: the same 7 trips, 5 min after each (--plant), with the plant answer (fans, house load, drum, furnace pressure);
      - start-ups: Cold, Warm and Hot to 150 MW, 90 and 45 MW, each held 30 min, no trip, drum within +-150 mm (tests/scenarios/phase12-cold/);
      - steady: 60 min at 150 MW with nothing pressed, every item within +-2 % of the start (ANSI/ANS-3.5);
      - repeatability: the trip scenarios twice from the same start, the same numbers;
      - malfunctions: tests/scenarios/phase12-faults.cjs over the whole list of the app (AN.fault() + WORLD.ftrip()), every one with its
        written expected answer, ALL PASS;
      - real time: tests/scenarios/phase12-realtime.cjs, the app in a browser at x1 for 60 min, plant time = clock +-1 %, no minute
        lost (ACCEPTANCE Part 2 "Real time"; the tablet run belongs to the live run of Part 3);
   3. the design-curve sweep after the last change of the 150 MW start passed (the Phase 11 gate reads it).
   Until then the row stays BAHAGI and this prints what is left. */
const fs = require('fs'),
  path = require('path');
const root = path.resolve(__dirname, '..', '..', '..');
const rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const left = [];
const ck = rd('.github/workflows/checks.yml');
const m = ck.match(/for s in ([a-z ]+); do node tests\/scenarios\/phase12-trips\.cjs/);
const inCk = m ? m[1].trim().split(/\s+/) : [];
for (const s of ['mft', 'tt', 'gen', 'bfp', 'idf', 'paf', 'saf']) if (!inCk.includes(s)) left.push('trip scenario ' + s + ' not in the Checks');
let R = null;
try {
  R = JSON.parse(rd('tools/accept/results/phase12-record.json'));
} catch (e) {}
if (!R) left.push('no record of the long runs (tools/accept/results/phase12-record.json)');
else {
  for (const k of ['plant', 'cold', 'warm', 'hot', 'steady', 'repeat', 'faults', 'realtime']) {
    const x = R[k];
    if (!x) left.push(k + ': not run');
    else if (x.res !== 'PASS') left.push(k + ': ' + (x.res || '?') + (x.left ? ' (' + x.left + ')' : ''));
    else if (!x.commit || !x.date) left.push(k + ': PASS without its commit / date');
  }
  if (R.faults && R.faults.res === 'PASS' && !(R.faults.n > 0 && R.faults.pass === R.faults.n)) left.push('faults: ' + R.faults.pass + ' / ' + R.faults.n);
}
const tapos = /^\|\s*12\s*\|[^|]*\|[^|]*\|\s*TAPOS\s*\|/m.test(rd('docs/PHASES.md'));
if (tapos && left.length) {
  for (const x of left) console.log('  FAIL row 12 is TAPOS but ' + x);
  console.log('FAIL phase12-gate');
  process.exit(1);
}
console.log(tapos ? 'PASS phase12-gate: row 12 TAPOS, every condition met' : 'PASS phase12-gate: row 12 not TAPOS; left: ' + (left.join('; ') || 'nothing, it may be marked TAPOS'));
