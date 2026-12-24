/* AOI 2026-12-24: THE HEAT OF EACH PART at a save (whole-cycle heat residual, item after PR 918). Loads the save, lets 2 plant minutes pass,
   then reads ports.js anHeatParts every plant second for 3 minutes: kW in, out, res = in - out, dE = the change of store.<part>.E over the
   window, net = res - dE. A read only: nothing in the plant changes.
   Usage: node tools/model/heat-parts.cjs <save.json> <out.json>   (a save: { kf, kd, ver } as the app writes it) */
const W = require('../trace/world.cjs');
const SAVE = process.argv[2], OUT = process.argv[3];
(async () => {
  const E = W.load();
  E.ctx.__sv = JSON.parse(require('fs').readFileSync(SAVE, 'utf8'));
  const body = async () => {
    const C1 = AN.sheets.find(s => s.name === 'ABC-001C');
    const U = () => AN.unit;
    await AN.loadStart('150', true);
    AN.settle();
    DITL150.apply();
    await DITL150.savePut({ kf: __sv.kf, kd: __sv.kd, ver: __sv.ver || 'sv' });
    const step = async n => { for (let i = 0; i < n; i++) { WORLD.live = true; AN.stepSet(C1, 0.5); WORLD.tick(0.5); if (i % 100 === 99) await new Promise(r => setTimeout(r, 0)); } };
    await step(240);
    const parts = ['KANA', 'RIN', 'MEI', 'NANA', 'SUZU'];
    const E0 = Object.fromEntries(parts.map(k => [k, +(U().pt['store.' + k] || {}).E || 0]));
    const acc = {}; let n = 0; const rows = [];
    for (let s = 0; s < 360; s++) {
      await step(1);
      const H = LS_PORTS.anHeatParts(U());
      for (const k in H) { acc[k] = acc[k] || { in: 0, out: 0, res: 0 }; for (const f of ['in', 'out', 'res']) acc[k][f] += H[k][f] || 0; }
      n++;
    }
    const E1 = Object.fromEntries(parts.map(k => [k, +(U().pt['store.' + k] || {}).E || 0]));
    const r = {};
    for (const k in acc) r[k] = { in: +(acc[k].in / n).toFixed(0), out: +(acc[k].out / n).toFixed(0), res: +(acc[k].res / n).toFixed(0) };
    for (const k of parts) { r[k].dE = +(((E1[k] - E0[k]) * 1000) / 180).toFixed(0); r[k].net = r[k].res - r[k].dE; }
    r.all.dE = parts.reduce((a, k) => a + r[k].dE, 0); r.all.net = r.all.res - r.all.dE;
    const u = U(), pt = u.pt;
    r.info = { MW: +u.MW.toFixed(1), qwall: +pt['q.wall'].Q.toFixed(0), qbank: pt['q.bank'] && +pt['q.bank'].Q.toFixed(0), lossK: pt['q.loss.KANA'] && pt['q.loss.KANA'].Q, lossR: pt['q.loss.RIN'] && pt['q.loss.RIN'].x, pump: pt['q.pump.NANA'] && pt['q.pump.NANA'].W, cdQ: +pt['cd'].Q.toFixed(0) };
    return JSON.stringify(r);
  };
  const r = await E.js('(' + body.toString() + ')()');
  require('fs').writeFileSync(OUT, r);
  console.log(r);
  process.exit(0);
})();
