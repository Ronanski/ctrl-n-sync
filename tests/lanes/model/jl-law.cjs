/* Phase 11 (2026-11-29, Rule 0 list item 1 CLOSED): the solids law of the furnace is Johnsson & Leckner per size class of the equilibrium
   bed (cfb.js AN_BB jl, anBedPsd, anBbPhiV). The old fitted kKL 9.2 and its settle blend AN.jlW are gone: no file of src names them.
   Headless world: phi is 1 at the MCR gas, falls with the gas, and its sensitivity at MCR (d ln phi / d ln U) is the one of the
   per-class bed (10.9 at the design feed; > 4.5 is what the 150 MW pressure loop needs, blocker-a-bed-law-2026-11-29.md) */
const fs = require('fs'),
  path = require('path');
const { root } = require('../../../tools/trace/world.cjs');
const bad = [];
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
for (const f of walk(path.join(root, 'src')).filter(f => /\.js$/.test(f))) {
  const t = fs.readFileSync(f, 'utf8'),
    rel = path.relative(root, f);
  if (/AN_BB\.kKL|\bkKL\s*:/.test(t)) bad.push(rel + ': uses the deleted kKL law');
  if (/\bjlW\b/.test(t)) bad.push(rel + ': names the deleted settle blend jlW');
}
const src = fs.readFileSync(path.join(root, 'src/analog/engine/cfb.js'), 'utf8');
const vm = require('vm'),
  ctx = { Math, console };
vm.createContext(ctx);
const grab = n => { const i = src.indexOf(n); if (i < 0) throw new Error('missing ' + n); return i; };
/* the three pieces the law needs, run alone: AN_BB.jl, AN_PSD, anBedPsd, anBbPhiV */
const jl = src.slice(grab('  jl: {'), src.indexOf('},', grab('  jl: {')) + 1);
const psd = src.slice(grab('const AN_PSD = {'), grab('/* beta.286: the share of the anchor conductance'));
vm.runInContext('var AN_BB = {' + jl.replace(/^\s*jl:/, 'jl:') + '};\n' + psd + '\nthis.phi = anBbPhiV; this.psd = anBedPsd;', ctx);
const h = 1e-4,
  E = (Math.log(ctx.phi(1 + h)) - Math.log(ctx.phi(1 - h))) / (2 * h);
if (Math.abs(ctx.phi(1) - 1) > 1e-9) bad.push('phi at the MCR gas is ' + ctx.phi(1) + ', not 1');
if (!(ctx.phi(0.8) < ctx.phi(0.9) && ctx.phi(0.9) < 1)) bad.push('phi does not fall with the gas');
if (!(E > 4.5)) bad.push('d ln phi / d ln U at MCR ' + E.toFixed(2) + ' (the per-class bed gives 10.9)');
if (bad.length) {
  console.log('FAIL solids law J&L per size class: problems ' + bad.length);
  for (const x of bad) console.log('  ' + x);
  process.exit(1);
}
console.log('PASS solids law J&L per size class: no kKL / jlW in src; phi(MCR) 1, falls with the gas, sensitivity at MCR ' + E.toFixed(2) + ', cyclone cut ' + (ctx.psd().d50c * 1e6).toFixed(1) + ' um');
process.exit(0);
