/* Phase 14 KANA 2026-12-25 (coordinator, after tests/regress/unit_trip.js failed for weeks with no Checks run showing it): every test file
   under tests/ is run by Checks, or is on the short list tests/lanes/not-in-lanes.txt with a reason. Run by Checks = tests/tce/*.cjs (not
   run.cjs), tests/lanes/<lane>/*.cjs, a line of tests/lanes/regress.txt, or a file that one of those (or checks.yml) names (a helper such
   as tests/regress/lib.js, a scenario part a lane runs). Fails on: a test in neither place, a list line with no reason, a list line for a
   file that is gone or that Checks now runs (take it off the list). Node only, no browser, about 1 s. */
const fs = require('fs'),
  path = require('path');
const root = path.resolve(__dirname, '..', '..', '..');
const rel = f => path.relative(root, f).split(path.sep).join('/');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const all = walk(path.join(root, 'tests')).filter(f => /\.(c?js)$/.test(f)).map(rel).sort();
const run = new Set(all.filter(f => (/^tests\/tce\/[^/]+\.cjs$/.test(f) && f !== 'tests/tce/run.cjs') || /^tests\/lanes\/[^/]+\/[^/]+\.cjs$/.test(f)));
const lines = p => (fs.existsSync(p) ? fs.readFileSync(p, 'utf8').split(/\r?\n/).map(l => l.trim()).filter(l => l && l[0] !== '#') : []);
for (const l of lines(path.join(root, 'tests', 'lanes', 'regress.txt'))) run.add(l);
/* the files Checks runs name the helpers and parts they use: follow the names, a few levels deep */
const named = new Set(),
  text = f => (fs.existsSync(path.join(root, f)) ? fs.readFileSync(path.join(root, f), 'utf8') : '');
let blob = text('.github/workflows/checks.yml'),
  front = [...run];
for (let depth = 0; depth < 4 && front.length; depth++) {
  blob += front.map(text).join('\n');
  const nx = [];
  for (const f of all) {
    if (run.has(f) || named.has(f)) continue;
    const b = path.basename(f),
      esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (blob.includes(f) || new RegExp('[\'"/]' + esc(b) + '[\'"]').test(blob) || new RegExp('/' + esc(b.replace(/\.c?js$/, '')) + '[\'"]').test(blob) /* without the extension only as a path ('./lib', 'regress/why'): a bare quoted word ("why") is not a file name */) (named.add(f), nx.push(f));
  }
  front = nx;
}
const listF = path.join(root, 'tests', 'lanes', 'not-in-lanes.txt'),
  list = new Map();
let bad = 0;
const fail = m => (bad++, console.log('FAIL ' + m));
for (const l of lines(listF)) {
  const [p, ...r] = l.split('|');
  const f = p.trim(),
    why = r.join('|').trim();
  if (!why) fail(f + ': on tests/lanes/not-in-lanes.txt with no reason');
  if (!all.includes(f)) fail(f + ': on tests/lanes/not-in-lanes.txt but the file is gone (take the line off)');
  else if (run.has(f) || named.has(f)) fail(f + ': Checks runs it now (take the line off tests/lanes/not-in-lanes.txt)');
  list.set(f, why);
}
const orphan = all.filter(f => !run.has(f) && !named.has(f));
for (const f of orphan) if (!list.has(f)) fail(f + ': no lane runs it and it is not on tests/lanes/not-in-lanes.txt (add it to a lane, or to the list with a reason)');
console.log((bad ? 'FAIL' : 'PASS') + ' test files: ' + all.length + ', run by Checks ' + run.size + ', named by them ' + named.size + ', on the short list ' + list.size + (bad ? ', problems ' + bad : ''));
process.exit(bad ? 1 : 0);
