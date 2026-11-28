/* Phase 11 (AOI 2026-11-29, Cold ID fan start): after a Cold load the air preheater starts from the DCS, so the ID fan start permissives of
   DITL-25B rows 27 ~ 29 (AIR PREHEATER SPEED NOT LOW / NOT L.L. / RUNNING) can be made. The NOT TRIP contact of the APH drive panel (DITL-43
   input row 5, IO list STN103 I.0651 XA-FA1052M1) is a field state, normal = made (src/world/field/boiler.js section 12). Before, it had no
   source: a Cold load left it 0, the APH inverter (03b-sim.js invStep) took it as a trip and refused the START, and the ID fan could not be
   started. The drawing's own start: the CRT START P.B. (DITL-43 row 3, M.1420), through the AND with NOT TRIP and NOT LOCAL, to the START
   COMMAND of the inverter panel. Headless world, no browser. */
const { load } = require('../../../tools/trace/world.cjs');
const bad = [];
const ok = (c, m) => c || bad.push(m);
(async () => {
  const E = load();
  await new Promise(r => setTimeout(r, 300));
  await E.AN.loadStart('cold', true);
  E.step(8);
  const W = E.WORLD,
    D = E.ctx.DUI,
    sh = n => E.DITL.S.sheets.concat(W.inst || []).find(x => x.name.replace(/^\(\d+\)/, '') === n),
    a = sh('DITL-43'),
    b = sh('DITL-25B'),
    rv = (s, r) => +D.rowVal(s, r) /* rows counted from 0 */;
  ok(!!a && !!b, 'DITL-43 and DITL-25B are loaded');
  if (a && b) {
    ok(rv(a, 4) === 1, 'Cold: DITL-43 row 5 AIR PREHEATER NOT TRIP (I.0651) = 1, the drive panel is healthy');
    ok(rv(a, 9) === 0, 'Cold: DITL-43 row 10 AIR PREHEATER RUNNING = 0 before the start');
    W.live = true /* the plant is running (Simulate), as the app's scan loop sets it */;
    ok(W.dpress('DITL-43', 2) !== false, 'START P.B. taken (DITL-43 row 3)');
    E.step(20);
    ok(rv(a, 9) === 1, 'START P.B. (row 3, M.1420): DITL-43 row 10 AIR PREHEATER RUNNING = 1');
    ok([11, 12].every(r => rv(a, r) === 1), 'DITL-43 rows 12 / 13 SPEED NOT LOW / NOT L.L. = 1');
    ok([26, 27, 28].every(r => rv(b, r) === 1), 'DITL-25B rows 27 ~ 29 (APH SPEED NOT LOW / NOT L.L. / RUNNING) = 1: the ID fan start permissive');
  }
  if (bad.length) {
    console.log('FAIL air preheater Cold start: problems ' + bad.length);
    for (const x of bad) console.log('  ' + x);
    process.exit(1);
  }
  console.log('PASS air preheater Cold start: NOT TRIP made, START P.B. runs it, the ID fan permissive rows are made');
  process.exit(0);
})();
