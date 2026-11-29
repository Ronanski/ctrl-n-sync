/* Phase 11 (AOI 2026-11-29): the solids law of the furnace is Johnsson & Leckner (cfb.js AN_BB jl). The settle input AN.jlW (blend from
   the old kKL law, tools/steady150/init/jl-blend.js) must never be set by the app: nothing in src writes it, and after the app loads, after
   the 150 MW start (the st150 save point) and after a Cold load it is unset, so anBbPhiV runs the J&L law alone (w = 1). Headless world. */
const fs = require('fs'),
  path = require('path');
const { load, root } = require('../../../tools/trace/world.cjs');
const bad = [];
const ok = (c, m) => c || bad.push(m);
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
(async () => {
  /* 1. no writer in src: the only reader is cfb.js anBbPhiV */
  for (const f of walk(path.join(root, 'src')).filter(f => /\.js$/.test(f)) /* the .txt data are gzip + base64: the save point check is below */) {
    const t = fs.readFileSync(f, 'utf8'),
      rel = path.relative(root, f);
    if (/AN\.jlW\s*=(?!=)/.test(t) || /["']jlW["']\s*:/.test(t)) bad.push(rel + ': writes AN.jlW (a settle input; only tools/steady150/init may set it)');
    if (/jlW/.test(t) && rel !== path.join('src', 'analog', 'engine', 'cfb.js')) bad.push(rel + ': reads jlW (only cfb.js anBbPhiV may)');
  }
  const E = load();
  await new Promise(r => setTimeout(r, 300));
  const w = () => E.js("typeof AN.jlW === 'undefined' ? 'unset' : String(AN.jlW)");
  ok(w() === 'unset', 'after the app loads: AN.jlW unset (law = J&L), got ' + w());
  await E.start('150');
  E.step(20);
  ok(w() === 'unset', 'after the 150 MW start (st150 save point): AN.jlW unset, got ' + w());
  ok(!/jlW/.test(JSON.stringify(E.js('AN.engState.capture()'))), 'a save point captured now holds no jlW');
  await E.AN.loadStart('cold', true);
  E.step(8);
  ok(w() === 'unset', 'after a Cold load: AN.jlW unset, got ' + w());
  if (bad.length) {
    console.log('FAIL solids law J&L only: problems ' + bad.length);
    for (const x of bad) console.log('  ' + x);
    process.exit(1);
  }
  console.log('PASS solids law J&L only: no writer of AN.jlW in src; unset after load, after the 150 MW start and after Cold; not in a save point');
  process.exit(0);
})();
