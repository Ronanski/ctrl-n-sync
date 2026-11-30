/* Phase 11 AOI 2026-11-28: the furnace pressure the ID fan holds with the air the draft draws in (unit.js anIdDraft; the cold law of
   the start-up procedure is deleted, Rule 0). The engine laws in a node vm, no browser. Checks, cold bed 100 t, SAF stopped, IDF
   alone at coupling 13 % (anIdfN):
   - inlet vane closed (the DITL-25A start line-up, row 6 M.3117): the furnace stays near 0 (within -5 mmH2O);
   - inlet vane open 100 %: the draft deepens on the fan curve to about -226 mmH2O (the SA path draws ~156 T/H), above the furnace
     pressure switch L.L. -267 (alarm list PSLL-FG1085);
   - the SAF running (150 MW air 616 T/H, SA 236.95): no draft air, the same as anIdPf of the running air (150 MW unchanged). */
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const R = path.join(__dirname, '../../../src/analog/engine/');
const ctx = { window: {}, console, Math, AN: {} };
ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of ['boiler.js', 'cfb.js', 'unit.js'])
  try {
    vm.runInContext(fs.readFileSync(R + f, 'utf8'), ctx, { filename: f });
  } catch (e) {
    /* the files also call page-only code at load (sheets, wiring): only the top-level laws are used here */
  }
const run = c => vm.runInContext(c, ctx);
const bad = [];
const ok = (c, m) => (console.log((c ? 'PASS ' : 'FAIL ') + m), c || bad.push(m));
ok(run('typeof anIdDraft') === 'function' && run('typeof anIdPf') === 'function', 'the laws load (anIdDraft, anIdPf)');
/* Phase 12 AOI 2026-11-29: the second argument is the furnace gas (unit.js U.mIdG, the mole balance): a cold furnace with no fuel makes
   the gas of its air, so mG = taf there; the 150 MW check gives the gas of the old ratio, so the identity with anIdPf is the same check */
const dr = (taf, saQ, bedI, d, mv, mG = taf) => run(`anIdDraft(${taf}, ${mG}, ${saQ}, ${bedI}, 30, true, anIdfN(${mv}), ${d}, 0)`);
const closed = dr(0, 0, 100, 0, 13),
  open = dr(0, 0, 100, 100, 13);
ok(closed <= 0 && closed > -5, 'vane closed, MV 13 %, SAF stopped: furnace ' + closed.toFixed(1) + ' mmH2O (near 0)');
ok(open < -200 && open > -267, 'vane 100 %, MV 13 %, SAF stopped: furnace ' + open.toFixed(1) + ' mmH2O (-226, above L.L. -267)');
const run150 = dr(616, 236.95, 194.2, 100, 46.1, (616 * 732.73) / 596),
  ref = run('anIdPf((616 * AN_FD.ga.G) / AN_FD.ga.A, 30, true, anIdfN(46.1), 100, 0)');
ok(Math.abs(run150 - ref) < 1e-9, 'SAF running: no draft air, same as anIdPf ' + run150.toFixed(2) + ' = ' + ref.toFixed(2));
console.log((bad.length ? 'FAIL' : 'PASS') + ' furnace draft: problems ' + bad.length);
process.exit(bad.length ? 1 : 0);
