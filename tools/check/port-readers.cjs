/* PORTS WITHOUT A READER (AOI 2026-12-24). A port of src/analog/engine/ports.js that names readers (to: [...]) is a flow or a state one
   part hands to another. If no code reads it, the flow is taken on one side and never given or taken on the other: the cold reheat
   steam to the aux header (crh.aux) was such a port, 6.8 T/H of steam made from nothing at 45 MW. This check lists every port with a
   reader named (or an io in / out boundary port) that no file of src/ reads (a line that holds the quoted id and is not the port's
   own anPortSet). The ports unread on 2026-12-24 are in port-readers-baseline.json, each with why it is harmless (MIRROR / SIGNAL / BOUNDARY): the check fails on a
   NEW unread port, and on a baseline port that is read now (take it off the list). Usage: node tools/check/port-readers.cjs [--write] */
const fs = require('fs'),
  path = require('path');
const root = path.resolve(__dirname, '..', '..');
const { AN_PORTS, AN_PBAL } = require(path.join(root, 'src/analog/engine/ports.js'));
const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) walk(p);
    else if (/\.js$/.test(f.name) && !p.endsWith(path.join('engine', 'ports.js'))) files.push(fs.readFileSync(p, 'utf8'));
  }
})(path.join(root, 'src'));
const lines = files.flatMap(s => s.split('\n'));
const unread = [];
for (const [id, p] of Object.entries(AN_PORTS.list)) {
  if (!(p.to || []).length && !p.io) continue;
  if (AN_PBAL.IN.includes(id) || AN_PBAL.OUT.includes(id)) continue; /* read by the whole-plant balance (ports.js anPortTick) */
  const q = new RegExp("['\"`]" + id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + "['\"`]");
  if (!lines.some(l => q.test(l) && !/anPortSet\(\s*U\s*,\s*['"`]/.test(l))) unread.push(id);
}
const bf = path.join(__dirname, 'port-readers-baseline.json');
if (process.argv.includes('--write')) {
  const old = fs.existsSync(bf) ? JSON.parse(fs.readFileSync(bf, 'utf8')) : {};
  const why = old.unread && !Array.isArray(old.unread) ? old.unread : {};
  fs.writeFileSync(bf, JSON.stringify({ note: old.note || 'ports with a reader named in ports.js that no src file reads', unread: Object.fromEntries(unread.map(x => [x, why[x] || 'TO JUDGE'])) }, null, 1) + '\n');
  console.log('written ' + unread.length);
  process.exit(0);
}
const B0 = JSON.parse(fs.readFileSync(bf, 'utf8')).unread,
  base = Array.isArray(B0) ? B0 : Object.keys(B0) /* id -> why it is harmless */;
const fresh = unread.filter(x => !base.includes(x)),
  stale = base.filter(x => !unread.includes(x));
if (fresh.length) console.log('FAIL new port(s) with no reader: ' + fresh.join(', ') + ' (read it where ports.js says, or the flow is lost or made from nothing)');
if (stale.length) console.log('FAIL read now, take off port-readers-baseline.json: ' + stale.join(', '));
console.log(fresh.length || stale.length ? 'FAIL port-readers' : 'PASS port-readers: ' + unread.length + ' unread ports, all on the 2026-12-24 list, none new');
process.exit(fresh.length || stale.length ? 1 : 0);
