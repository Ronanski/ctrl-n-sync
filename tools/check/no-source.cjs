/* VALUES WITH NO DESIGN SOURCE (ACCEPTANCE Part 2 "Values na walang design source", target 0; YUI 2026-12-12). Counts, per file of src,
   the lines that carry an OPEN "NO-SOURCE" mark. A line that only tells the history of a mark that is gone ("was NO-SOURCE", "were
   NO-SOURCE": the value now has its source on the same line) is not counted: the old count (`grep -rn NO-SOURCE src`) took those too.
   RATCHET: it fails when a file has MORE open marks than its baseline (tools/check/no-source-baseline.json) or a new file has any. The
   baseline only goes down: a part that finds the source (design data, or a physics derivation written beside the value) removes the
   mark and runs --update.
   HMI notes (team 2026-12-18, audit 3 #5 "UI note, not a value"): a page comment that names a signal or drawing the page does not show
   is marked "NOT SHOWN (no signal)" / "NOT SHOWN (no drawing)" in src/ui, not NO-SOURCE; they are counted on their own line below so
   the total stays visible (values + HMI notes).
   The word itself in quotes ("NO-SOURCE", a comment that defines the mark) is not a mark. Trainer fault settings carry
   "TRAINER SETTING" with their basis and the choice among identical machines "TEAM LINE-UP" (team 2026-12-18): neither is a plant value.
   Usage: node tools/check/no-source.cjs [--update] [--list] */
const fs = require('fs'),
  path = require('path');
const root = path.resolve(__dirname, '..', '..');
const walk = p => {
  const q = path.join(root, p);
  if (!fs.existsSync(q)) return [];
  if (fs.statSync(q).isFile()) return [p];
  return fs.readdirSync(q).flatMap(f => walk(path.join(p, f)));
};
const MARK = /NO-SOURCE/,
  PAST = /\b(?:[Ww]as|[Ww]ere|Before:?|[Rr]eplaces?)\b[^;]{0,40}NO-SOURCE/;
const files = walk('src').filter(f => /\.(c?js)$/.test(f)).sort();
const cnt = {},
  hits = {};
let hist = 0,
  ui = 0,
  defs = 0;
for (const f of files)
  fs.readFileSync(path.join(root, f), 'utf8')
    .split('\n')
    .forEach((l, i) => {
      if (/NOT SHOWN \(no (signal|drawing)\)/.test(l) && f.startsWith('src' + path.sep + 'ui')) ui++;
      if (/"NO-SOURCE"/.test(l)) defs++;
      l = l.replace(/"NO-SOURCE"/g, '');
      if (!MARK.test(l)) return;
      if (PAST.test(l) && l.split('NO-SOURCE').length === 2) return void hist++;
      (hits[f] = hits[f] || []).push(i + 1);
      cnt[f] = (cnt[f] || 0) + 1;
    });
const BF = path.join(__dirname, 'no-source-baseline.json'),
  base = fs.existsSync(BF) ? JSON.parse(fs.readFileSync(BF, 'utf8')) : {};
const total = Object.values(cnt).reduce((a, b) => a + b, 0),
  btotal = Object.values(base).reduce((a, b) => a + b, 0);
if (process.argv.includes('--list')) for (const f of Object.keys(cnt)) console.log(cnt[f], f, 'lines', hits[f].join(','));
if (process.argv.includes('--update')) {
  const up = Object.keys(cnt).filter(f => cnt[f] > (base[f] || 0));
  if (up.length && Object.keys(base).length) {
    console.log('FAIL no-source --update: the baseline only goes down; more open marks than the baseline in ' + up.join(', '));
    process.exit(1);
  }
  fs.writeFileSync(BF, JSON.stringify(cnt, null, 1) + '\n');
  console.log('no-source baseline written: ' + total + ' open marks in ' + Object.keys(cnt).length + ' files (was ' + btotal + ')');
  process.exit(0);
}
const over = Object.keys(cnt).filter(f => cnt[f] > (base[f] || 0));
for (const f of over) console.log('FAIL ' + f + ': ' + cnt[f] + ' open NO-SOURCE marks, baseline ' + (base[f] || 0) + ' (lines ' + hits[f].join(',') + ')');
console.log(
  (over.length ? 'FAIL' : 'PASS') + ' no-source: ' + total + ' open NO-SOURCE marks in ' + Object.keys(cnt).length + ' files (baseline ' + btotal + '); history lines not counted ' + hist + '; HMI notes NOT SHOWN (not values) ' + ui + '; definitions of the word ' + defs
);
process.exit(over.length ? 1 : 0);
