#!/usr/bin/env node
/* The 45-150 MW design-curve sweep in parallel legs from the save points (user 2026-11-28 8:47 PM PHT: fast forward + save points,
   legs in parallel; 2026-11-29 "Ang bagal ata": the legs are cut to the same wall time).
   Usage:
     node tools/accept/sweep-legs.cjs <built html> <save dir> <out dir> make   one full run (after any model change): a save point every
                                                                              6 plant minutes + index.json, and the judge of that run
     node tools/accept/sweep-legs.cjs <built html> <save dir> <out dir>        LEGS (default 4 = the cloud runner's CPUs) legs in parallel,
                                                                              joined, judged
   The cut points come from <save dir>/index.json: the save point nearest each 1/LEGS of the WALL time of the make run (a 45 MW minute
   costs more than a 150 MW one, so equal plant minutes is not equal time). Leg k starts from cut k (leg 1 from the 150 MW start) and
   ends at cut k+1 (part1.cjs STOP_GM), so the joined samples are the one full run minute for minute.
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
/* the cut points: for each 1/LEGS of the make run's wall time, the save point nearest it (each used once, in order) */
const cuts = (idx, n) => {
  const c = [];
  for (let k = 1; k < n; k++) {
    const w = (idx.total.wall * k) / n, after = c.length ? c[c.length - 1].gm : -1;
    const s = idx.saves.filter(x => x.gm > after).sort((a, b) => Math.abs(a.wall - w) - Math.abs(b.wall - w))[0];
    if (s) c.push(s);
  }
  return c;
};
(async () => {
  const t0 = Date.now();
  let parts;
  if (mode === 'make') { await leg('full', { SAVE_DIR: dir }); parts = ['full']; }
  else {
    const ix = path.join(dir, 'index.json');
    if (!fs.existsSync(ix)) throw new Error(ix + ' missing: run with make first');
    const c = cuts(JSON.parse(fs.readFileSync(ix, 'utf8')), Math.max(1, +process.env.LEGS || 4));
    parts = c.map((_, i) => String.fromCharCode(65 + i)).concat(String.fromCharCode(65 + c.length));
    console.log('cuts at plant minute', c.map(x => Math.round(x.gm) + ' (' + x.stage + ')').join(', '));
    await Promise.all(parts.map((p, i) => leg(p, { ...(i ? { FROM: path.join(dir, c[i - 1].file) } : {}), ...(i < c.length ? { STOP_GM: String(c[i].gm) } : {}) })));
  }
  const S = parts.map(p => JSON.parse(fs.readFileSync(path.join(out, p + '-s.json'), 'utf8')));
  const all = S[0]; for (const x of S.slice(1)) all.SW = all.SW.concat(x.SW);
  fs.writeFileSync(path.join(out, 'sweep-samples.json'), JSON.stringify(all));
  console.log('round', ((Date.now() - t0) / 60000).toFixed(1), 'min,', all.SW.length, 'samples');
  const j = spawn(process.execPath, [J, path.join(out, 'sweep-samples.json'), path.join(out, 'sweep.md')], { stdio: 'inherit' });
  j.on('exit', c => process.exit(c));
})().catch(e => { console.error(e.message); process.exit(1); });
