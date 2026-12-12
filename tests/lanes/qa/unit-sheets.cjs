/* Phase 6 (user 2026-11-26 "Alam mo nmn pala n dapat hiwalay na sheet eh!"): every unit of a shared drawing (burner A ~ D, BFWP A / B,
   lube oil, the sootblower lances N-1011 ~ N-1038, the DITL-38 MCV table, the unit sets of src/world/inst/*.json) is its OWN sheet of
   the logic viewer, live on its own. One logic source: the units are built from the one drawing, so the logic of every unit must be the
   logic of the drawing. This test fails when a unit differs from its drawing in anything but its addresses, its text and its live state:
   the blocks (type, pins, the wires in and out, set / reset, comparator kind and set point, timer kind and time), the input rows and the
   output rows. A unit of some rows only (inst JSON "rows": DITL-21D row 22, DITL-80M lances) holds only blocks of the drawing.
   It also counts the unit sheets the viewer lists (src/ui/shell/ditl.js unit list = WORLD.instOf). */
const W = require('../../../tools/trace/world.cjs');
let bad = 0;
const fail = m => (bad++, console.log('FAIL', m));
const pick = (o, ks) => {
  const r = {};
  for (const k of ks) if (o && o[k] !== undefined) r[k] = o[k];
  return r;
};
/* the logic of a block; geometry (box, pp), text and live state (st, q, done, ev, Q, A, Bn, rq) are not logic */
const GK = ['t', 'k', 'ins', 'out', 's', 'r', 'bar', 'spri', 'rt', 'cmp', 'eq', 'kind', 'sp', 'unit', 'N', 'ks', 'up', 'pin', 'cin', 'rev'];
const gsig = g =>
  JSON.stringify(
    Object.assign(pick(g, GK), {
      miss: (g.miss || []).length,
      tm: g.tm && typeof g.tm === 'object' ? [g.tm.kind, g.tm.lab, g.tm.nt && g.tm.nt.t, g.tm.ut && g.tm.ut.t] : g.tm
    })
  );
(async () => {
  const E = W.load();
  await E.start('150');
  const I = E.WORLD.instOf;
  if (!I || !I.size) {
    fail('no unit map (WORLD.instOf)');
    process.exit(1);
  }
  let fam = 0,
    units = 0,
    part = 0;
  for (const [s, L] of I) {
    if (L.length < 2) continue;
    fam++;
    if (L[0] !== s) fail(s.name + ': unit A is not the drawing itself');
    const A = s.nl.gates.map(gsig),
      As = new Set(A),
      src = JSON.stringify(s.nl.src),
      outs = JSON.stringify(s.nl.outs);
    const names = new Set();
    for (const x of L.slice(1)) {
      units++;
      if (names.has(x.name)) fail(x.name + ': two units with one name');
      names.add(x.name);
      if (!x.nl) {
        fail(x.name + ': no logic');
        continue;
      }
      if (x.cells !== s.cells || x.rows.length !== s.rows.length) fail(x.name + ': not drawn from ' + s.name);
      const B = x.nl.gates.map(gsig);
      if (x._inst && x._inst.only) {
        part++;
        const extra = B.filter(g => !As.has(g));
        if (extra.length) fail(x.name + ': ' + extra.length + ' block(s) not on the drawing, first ' + extra[0].slice(0, 160));
        continue;
      }
      if (B.length !== A.length) {
        fail(x.name + ': ' + B.length + ' blocks, the drawing ' + A.length);
        continue;
      }
      const i = A.findIndex((g, j) => g !== B[j]);
      if (i >= 0) fail(x.name + ' block ' + i + ' differs from the drawing:\n  drawing ' + A[i].slice(0, 200) + '\n  unit    ' + B[i].slice(0, 200));
      if (JSON.stringify(x.nl.src) !== src) fail(x.name + ': input rows differ from the drawing');
      if (JSON.stringify(x.nl.outs) !== outs) fail(x.name + ': output rows differ from the drawing');
    }
  }
  /* YUI 2026-12-12 (user 2026-11-26 / 12-12: every unit sheet has its own tags and addresses): a tag of the I/O list shown on a unit
     sheet (drawing text, row text, its valve model) whose address another unit of the drawing shows and this one does not is the tag of
     the other unit (was 3: DITL-28A #B MOS-F1055A-1, DITL-32 / 33 #B ZSO / ZSC / XV-FW1111-1 / FW1121-1) */
  const wrong = E.js(`(() => {
    const W = WORLD, io = new Map(), TR = /\\b[A-Z]{1,6}\\d?-[A-Z]{1,3}\\d{3,4}[A-Z]?(?:-[A-Z0-9]{1,3})?\\b/g,
      AR = /\\b(?:[IOM]\\.[0-9A-F]{4}|A[IO]\\d{4}|[DP][IO]\\d{4})\\b/g, out = [];
    for (const r of window.WIRING || []) if (r[3]) (io.get(r[3]) || io.set(r[3], new Set()).get(r[3])).add(r[2]);
    const seen = x => {
      const t = [];
      for (const c of Array.isArray(x.tx) ? x.tx : []) if (c && c.t) t.push(W.showText(x, c.t));
      for (const k in x.cells || {}) for (const c of Array.isArray(x.cells[k]) ? x.cells[k] : []) if (c && c.t) t.push(W.showText(x, c.t));
      for (const v of (x.nl && x.nl.mv) || []) {
        for (const f of v.fb || []) if (f.tag) t.push(W.showText(x, f.tag));
        for (const q of ['open', 'close']) if (v[q] && v[q].tag) t.push(W.showText(x, v[q].tag));
      }
      const adr = new Set(), tags = new Set();
      for (const s of t) {
        for (const a of s.match(AR) || []) adr.add(a);
        for (const g of s.match(TR) || []) if (io.has(g)) tags.add(g);
      }
      return { x, adr, tags };
    };
    for (const [s, L] of W.instOf) {
      if (L.length < 2) continue;
      const u = L.map(seen);
      for (const c of u.slice(1)) {
        const bad = [...c.tags].filter(g => { const A = [...io.get(g)]; return !A.some(a => c.adr.has(a)) && u.some(o => o !== c && A.some(a => o.adr.has(a))); });
        if (bad.length) out.push(c.x.name + ': ' + bad.join(', '));
      }
    }
    return out;
  })()`);
  for (const w of await wrong) fail('the tag of another unit on ' + w);
  console.log('drawings with more than one unit ' + fam + ', unit sheets B ~ D / lances / valves ' + units + ' (' + part + ' of some rows only)');
  if (fam < 41 || units < 141) fail('unit sheets fell: ' + fam + ' drawings / ' + units + ' units (2026-11-26: 41 / 141)');
  console.log(bad ? 'FAIL unit-sheets: ' + bad : 'PASS unit-sheets: every unit runs the logic of its drawing; only addresses, text and state differ');
  process.exit(bad ? 1 : 0);
})();
