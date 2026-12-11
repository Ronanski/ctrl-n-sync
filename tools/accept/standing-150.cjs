/* ACCEPTANCE Part 2 "Alarms at priority": the alarm lines standing at steady 150 MW with no operator action. From the 150 MW start
   (tools/trace/world.cjs = the src the Worker runs), steps MIN plant minutes and lists every line of the alarm scan (AN.laneAlm, the
   call the Operator Station makes) at each 10 min mark.
   Usage: node tools/accept/standing-150.cjs [MIN=30] [out.json] */
'use strict';
const W = require('path').join(__dirname, '..', 'trace', 'world.cjs');
const fs = require('fs');
(async () => {
  const MIN = +(process.argv[2] || 30);
  const E = require(W).load();
  await E.start('150');
  const AN = E.AN;
  const snap = () => [...AN.laneAlm(new Map())].map(([k, o]) => ({ k, nm: o && o.nm }));
  const marks = [];
  for (let m = 0; m <= MIN; m += 10) {
    if (m) E.step(1200);
    const s = snap();
    marks.push({ min: m, n: s.length, lines: s });
    console.log('min ' + m + ': ' + s.length + ' standing' + (s.length ? ' :: ' + s.map(x => x.k).join(', ') : ''));
  }
  if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(marks, null, 1));
  process.exit(0);
})();
