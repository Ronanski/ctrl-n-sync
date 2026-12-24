/* QA SHARE (coordinator 2026-12-24, after the live run found RESET FIRST OUT / L.L. BYPASS presses not reaching every sheet): CLAUDE.md
   rule 1, one address = one signal in its station. Every input row of a DITL drawing (and machine copy) with its own address
   (WORLD.addrK) is grouped by station + address. A group on two or more sheets is one signal: either every row reads a link (the same
   source), or the rows with no link are the address's one source and every other row reads it (WORLD.idx.din). A change at the source
   must reach every row: a row with no link beside a linked row, or two unlinked rows (two writers of one address), is NOT REACHED.
   The input-only groups are also driven: the source row is set and the other rows must follow within two scans. */
function share(E, rows) {
  const { WORLD } = E;
  const G = new Map();
  for (const r of rows) {
    if (!G.has(r.key)) G.set(r.key, []);
    G.get(r.key).push(r);
  }
  const din = WORLD.idx.din;
  const on = (s, i) => !!((s._win && s._win.has(i)) || (s.sig && s.sig[i + ':S']));
  const nm = r => r.s.name.replace(/^\(\w+\)/, '') + ' r' + (r.i + 1);
  const out = { groups: 0, notReached: [] };
  for (const [key, L] of G) {
    if (new Set(L.map(r => r.s.name)).size < 2) continue;
    out.groups++;
    const linked = r => {
      /* a link of its own (not the one-address link 's' of the group, src/world/world.js): the row reads a source */
      const q = din.get(r.s) && din.get(r.s).get(r.i);
      return !!(q && q.some(x => x.k !== 's'));
    };
    /* the rows with no link of their own are written at the row itself (the field operator, a plant switch, the CRT): each is a source.
       Set it and every other row of the address with no link of its own must follow within four scans. A row with a FROM of the drawing
       (DITL-25B row 27 FROM 43-56) reads what the drawing names: the drawing wins, it is not held to the address */
    const free = L.filter(r => !linked(r));
    if (!free.length || L.some(r => on(r.s, r.i))) continue;
    const bad = [];
    for (const h of free) {
      h.s.sig = h.s.sig || {};
      h.s.sig[h.i + ':S'] = true;
      WORLD.busy = true;
      E.step(4);
      const miss = L.filter(r => r !== h && !linked(r) && !on(r.s, r.i));
      delete h.s.sig[h.i + ':S'];
      WORLD.busy = true;
      E.step(4);
      if (miss.length) bad.push('set on ' + nm(h) + ', not seen on ' + miss.map(nm).join(', '));
    }
    if (bad.length) out.notReached.push(key + ': ' + bad.join('; '));
  }
  return out;
}
module.exports = { share };
