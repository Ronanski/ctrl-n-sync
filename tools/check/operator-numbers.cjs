/* NO TYPED NUMBER WITHOUT A SOURCE IN THE TEST OPERATORS (coordinator 2026-12-24, KANA audit). The Cold / Warm / Hot test operators
   (tests/scenarios/phase12-cold/*.cjs) act like a control room operator: every set point, valve position or manual output they type into a
   station comes from tools/model/operator-values.cjs, where each value carries its source kind and source. This check fails when
   (a) an operator script types a bare number into a station: H.T('man' | 'auto', 'TAG', 12.3) or a ['TAG', 12.3] line-up pair, unless the
       same line says where the number comes from ("src:" in a comment);
   (b) a value in operator-values.cjs has no known source kind or an empty source;
   (c) the values marked NO-SOURCE are more than NO_SOURCE_MAX (the count only goes down: lower it when a source is found).
   Computed values (the PV for a bumpless A, a step of the operator's own loop) are not typed numbers and pass.
   Usage: node tools/check/operator-numbers.cjs [--list] */
const fs = require('fs'),
  path = require('path');
const root = path.resolve(__dirname, '..', '..');
const NO_SOURCE_MAX = 3;
const dir = path.join(root, 'tests', 'scenarios', 'phase12-cold');
const KINDS = ['DESIGN', 'LOGIC', 'TEST', 'OPERATION', 'DERIVED', 'NO-SOURCE'];
const TYPED = /\bT\(\s*'(?:man|auto|sv)'\s*,\s*'([A-Z][A-Z0-9-]{3,})'\s*,\s*(-?\d+(?:\.\d+)?)\s*\)/g,
  PAIR = /\[\s*'((?!DITL|ABC|TC[EA])[A-Z]{2,}[A-Z-]*\d[A-Z0-9-]*)'\s*,\s*(-?\d+(?:\.\d+)?)\s*\]/g;
const bad = [];
for (const f of fs.readdirSync(dir).filter(x => /\.cjs$/.test(x)).sort())
  fs.readFileSync(path.join(dir, f), 'utf8')
    .split('\n')
    .forEach((l, i) => {
      if (/src:/.test(l)) return;
      const code = l.replace(/\/\*.*?\*\//g, '').replace(/\/\/.*$/, '');
      for (const rx of [TYPED, PAIR]) for (const m of code.matchAll(rx)) bad.push(f + ':' + (i + 1) + ' ' + m[1] + ' = ' + m[2]);
    });
const { V } = require(path.join(root, 'tools', 'model', 'operator-values.cjs'));
const badV = Object.entries(V).filter(([, e]) => !Array.isArray(e) || !isFinite(e[0]) || !KINDS.includes(e[1]) || !(String(e[2] || '').length > 10));
const nos = Object.entries(V).filter(([, e]) => e[1] === 'NO-SOURCE');
if (process.argv.includes('--list')) for (const [k, e] of Object.entries(V)) console.log(e[1].padEnd(10), k, '=', e[0], '|', e[2]);
for (const b of bad) console.log('FAIL typed number with no source: ' + b + ' (put it in tools/model/operator-values.cjs with its source)');
for (const [k] of badV) console.log('FAIL operator-values ' + k + ': needs [value, kind (' + KINDS.join(' / ') + '), source]');
const over = nos.length > NO_SOURCE_MAX;
if (over) console.log('FAIL ' + nos.length + ' NO-SOURCE operator values, more than ' + NO_SOURCE_MAX + ' (the count only goes down)');
const ok = !bad.length && !badV.length && !over;
console.log((ok ? 'PASS' : 'FAIL') + ' operator-numbers: ' + bad.length + ' typed numbers without a source; ' + Object.keys(V).length + ' operator values, ' + nos.length + ' NO-SOURCE (' + nos.map(([k]) => k).join(', ') + ')');
process.exit(ok ? 0 : 1);
