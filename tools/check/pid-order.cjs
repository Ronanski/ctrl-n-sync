/* Phase 14 row 67 (YUI 2026-12-18): P&ID line order vs HX pages: for each "A -> B -> C" line of the P&ID read, the tags that are on one page must lie along the page pipes
   in the same order (B on the pipe path from A to C). Usage: node tools/check/pid-order.cjs dist/<html> docs/phase9/pid-positions-2026-11-27.md (the P&ID read of 2026-11-27, flow diagram set K1AU3-A1-0-001 RA) */
const { chromium } = require('playwright'), fs = require('fs');
const TAG = /\b[A-Z]{1,4}-[A-Z]{0,3}\d{3,4}(?:-[A-Z0-9]+|[A-Z])?\b/g;
(async () => {
  const md = fs.readFileSync(process.argv[3], 'utf8').replace(/\*\*/g, '');
  const chains = [];
  for (const line of md.split('\n')) {
    if (!/->/.test(line) || !/^\|/.test(line)) continue;
    const cells = line.split('|'), where = cells[cells.length - 2] || '';
    for (const seg of where.split(/[.;]/)) { const t = seg.split('->').map(s => (s.match(TAG) || [])); if (t.length > 1) chains.push({ seg: seg.trim(), tags: t.map(x => x[0] || null) }); }
  }
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto('file://' + require('path').resolve(process.argv[2]));
  await p.waitForFunction(() => window.HX && HX.pages && HX.pages.length > 20, null, { timeout: 120000 });
  const res = await p.evaluate(chains => {
    const RE = /\b[A-Z]{1,4}-[A-Z]{0,3}\d{3,4}(?:-[A-Z0-9]+|[A-Z])?\b/g, out = [];
    for (const d of HX.pages) {
      const P = d.plan; if (!P || !P.items) continue;
      const items = P.items.filter(i => i._box), at = new Map();
      for (const it of items) for (const k of ['tag', 'valve', 'loop', 'motor', 'name']) if (typeof it[k] === 'string') for (const t of it[k].match(RE) || []) if (!at.has(t)) at.set(t, it._id);
      /* graph: node per item, plus junction nodes; each pipe = polyline; items whose box the polyline crosses lie on it */
      const adj = new Map(), add = (a, c) => { if (a === c) return; (adj.get(a) || adj.set(a, new Set()).get(a)).add(c); (adj.get(c) || adj.set(c, new Set()).get(c)).add(a); };
      const pt = q => { if (Array.isArray(q)) return q; const [id, port] = String(q).split('.'), it = items.find(i => i._id === id); return it ? (it._p && it._p[port]) || [it._x, it._y] : null; };
      const polys = (P.pipes || []).map((pp, n) => ({ n, pts: (pp.pts || []).map(pt).filter(Boolean), ends: [pp.pts[0], pp.pts[pp.pts.length - 1]] }));
      const onSeg = (q, a, c, tol) => { const [x, y] = q, dx = c[0] - a[0], dy = c[1] - a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2)), px = a[0] + t * dx, py = a[1] + t * dy; return Math.hypot(x - px, y - py) <= tol ? t : -1; };
      const inBox = (q, bx, m) => q[0] >= bx[0] - m && q[0] <= bx[2] + m && q[1] >= bx[1] - m && q[1] <= bx[3] + m;
      for (const pl of polys) {
        const seq = []; let s0 = 0;
        for (let i = 0; i + 1 < pl.pts.length; i++) {
          const a = pl.pts[i], c = pl.pts[i + 1], len = Math.hypot(c[0] - a[0], c[1] - a[1]);
          for (const it of items) { const ctr = [(it._box[0] + it._box[2]) / 2, (it._box[1] + it._box[3]) / 2]; const t = onSeg(ctr, a, c, Math.max(6, (it._box[3] - it._box[1]) / 2)); if (t >= 0) seq.push([s0 + t * len, 'i:' + it._id]); }
          /* other pipes whose end lies on this segment (tee) */
          for (const o of polys) if (o !== pl) for (const e of [o.pts[0], o.pts[o.pts.length - 1]]) if (e) { const t = onSeg(e, a, c, 3); if (t >= 0) seq.push([s0 + t * len, 'j:' + e[0] + ',' + e[1]]); }
          s0 += len;
        }
        /* this pipe's own ends: an item port, or a junction point */
        const e0 = pl.pts[0], e1 = pl.pts[pl.pts.length - 1];
        for (const [e, sv] of [[e0, 0], [e1, s0]]) { if (!e) continue; const it = items.find(i => inBox(e, i._box, 3)); seq.push([sv, it ? 'i:' + it._id : 'j:' + e[0] + ',' + e[1]]); }
        seq.sort((u, v) => u[0] - v[0]);
        for (let i = 0; i + 1 < seq.length; i++) add(seq[i][1], seq[i + 1][1]);
      }
      const path = (a, c) => { const prev = new Map([[a, null]]), q = [a]; while (q.length) { const u = q.shift(); if (u === c) break; for (const v of adj.get(u) || []) if (!prev.has(v)) { prev.set(v, u); q.push(v); } } if (!prev.has(c)) return null; const r = []; for (let u = c; u; u = prev.get(u)) r.push(u); return r.reverse(); };
      for (const ch of chains) {
        const on = ch.tags.map((t, k) => (t && at.has(t) ? { t, k, id: 'i:' + at.get(t) } : null)).filter(Boolean).filter((x, i, A) => A.findIndex(y => y.id === x.id) === i);
        if (on.length < 2) continue;
        let ok = true, why = '';
        for (let i = 0; i + 1 < on.length; i++) { const r = path(on[i].id, on[i + 1].id); if (!r) { ok = false; why = 'no pipe path ' + on[i].t + ' .. ' + on[i + 1].t; break; } const mid = on.filter((x, j) => j !== i && j !== i + 1 && r.includes(x.id)); if (mid.length) { ok = false; why = on[i].t + ' .. ' + on[i + 1].t + ' passes ' + mid.map(x => x.t).join(','); break; } }
        out.push({ page: d.id, ok, why, tags: on.map(x => x.t).join(' -> '), seg: ch.seg.slice(0, 160) });
      }
    }
    return out;
  }, chains);
  await b.close();
  const bad = res.filter(r => !r.ok);
  console.log('chains read', chains.length, '| checked on pages', res.length, '| in order', res.length - bad.length, '| not', bad.length);
  process.exitCode = bad.length ? 1 : 0;
  for (const r of bad) console.log('NOT', r.page, '|', r.tags, '|', r.why, '|', r.seg);
})();
