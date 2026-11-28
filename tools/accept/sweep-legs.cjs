#!/usr/bin/env node
/* The 45-150 MW design-curve sweep in four parallel legs from the save points (user 2026-11-28 8:47 PM PHT: fast forward + save points,
   legs in parallel). Legs: A 150 -> 120, B sp120 -> 90, C sp90 -> 60, D sp60 -> 45 (tools/accept/part1.cjs FROM / STOP_AT).
   Usage:
     node tools/accept/sweep-legs.cjs <built html> <save dir> <out dir> make   one full run that writes sp120 / sp90 / sp60 / sp45
                                                                              (after any model change) and judges it
     node tools/accept/sweep-legs.cjs <built html> <save dir> <out dir>        the four legs in parallel, joined, judged
   The judge report is <out dir>/sweep.md; the joined samples <out dir>/sweep-samples.json */
'use strict';
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const [html, dir, out, mode] = process.argv.slice(2);
if (!out) { console.error('usage: sweep-legs.cjs <built html> <save dir> <out dir> [make]'); process.exit(2); }
const root = path.resolve(__dirname, '..', '..'), P1 = path.join(__dirname, 'part1.cjs'), J = path.join(root, 'tools/model/sweep-judge.cjs');
fs.mkdirSync(out, { recursive: true }); fs.mkdirSync(dir, { recursive: true });
const leg = (nm, env) => new Promise((ok, no) => {
  const t0 = Date.now(), log = fs.openSync(path.join(out, nm + '.log'), 'w');
  const c = spawn(process.execPath, [P1, html], { env: { ...process.env, SWEEP: '1', OUT: path.join(out, nm + '.json'), OUT_SWEEP: path.join(out, nm + '-s.json'), ...env }, stdio: ['ignore', log, log] });
  c.on('exit', code => { console.log(`leg ${nm}: exit ${code}, ${((Date.now() - t0) / 60000).toFixed(1)} min`); code === 0 ? ok() : no(new Error('leg ' + nm + ' failed, see ' + path.join(out, nm + '.log'))); });
});
const sp = n => path.join(dir, 'sp' + n + '.json');
(async () => {
  let parts;
  if (mode === 'make') { await leg('full', { SAVE_DIR: dir }); parts = ['full']; }
  else {
    for (const n of [120, 90, 60]) if (!fs.existsSync(sp(n))) throw new Error(sp(n) + ' missing: run with make first');
    await Promise.all([leg('A', { STOP_AT: '120' }), leg('B', { FROM: sp(120), STOP_AT: '90' }), leg('C', { FROM: sp(90), STOP_AT: '60' }), leg('D', { FROM: sp(60) })]);
    parts = ['A', 'B', 'C', 'D'];
  }
  const S = parts.map(p => JSON.parse(fs.readFileSync(path.join(out, p + '-s.json'), 'utf8')));
  const all = S[0]; for (const x of S.slice(1)) all.SW = all.SW.concat(x.SW);
  fs.writeFileSync(path.join(out, 'sweep-samples.json'), JSON.stringify(all));
  const j = spawn(process.execPath, [J, path.join(out, 'sweep-samples.json'), path.join(out, 'sweep.md')], { stdio: 'inherit' });
  j.on('exit', c => process.exit(c));
})().catch(e => { console.error(e.message); process.exit(1); });
