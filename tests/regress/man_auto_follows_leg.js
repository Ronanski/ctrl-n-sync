// 2026-12-25 (YUI, live 100 -> 150 MW by clicks: RH outlet 497 C at 150 MW, design 541): the clicking operator pressed ▼ on the RH gas
// bias damper HICHR1002A while it was in AUTO; the app kept that 10 % as the operator's value (api.js stVal s.op) for good, although
// TICHR1002A asked 100 %. A manual station in AUTO follows its AUTO-MV leg (ABC-020 "A/M", "AUTO-MV"); only a station whose AUTO leg is
// its OWN output (ABC-001B HIC-MWRL, Mina beta.112 ~ 116) keeps the operator's value.
// Checks at the 150 MW start: HICHR1002A in AUTO, an arrow value 10 % written as the faceplate does (AN.stVal), 60 s later the output is
// back on its AUTO leg (not 10, s.op empty); HIC-MWRL in AUTO keeps a written value (own-output station).
// Usage: node tests/regress/man_auto_follows_leg.js [html]
const { open } = require('./lib.js');
const fs = require('fs');
const html =
  process.argv.find(a => /\.html$/.test(a)) ||
  'dist/' + fs.readdirSync('dist').find(x => /^logic-sim-v[\d.]+(?:-beta\.\d+)?\.html$/.test(x));
(async () => {
  const { browser, page, errs } = await open(html);
  let fail = 0;
  const ck = (ok, w) => {
    console.log((ok ? 'PASS ' : 'FAIL ') + w);
    if (!ok) fail++;
  };
  await page.waitForFunction(() => AN.sheets && AN.sheets.length >= 54 && window.WORLD && WORLD.idx && window.DITL150, null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  const r = await page.evaluate(async () => {
    const C1 = AN.sheets.find(s => s.name === 'ABC-001C');
    const run = async sec => {
      for (let i = 0; i < sec * 2; i++) {
        WORLD.live = true;
        AN.stepSet(C1, 0.5);
        WORLD.tick(0.5);
        if (i % 100 === 99) await new Promise(r => setTimeout(r, 0));
      }
    };
    AN.run = false;
    await AN.loadStart('150', true);
    AN.run = false;
    await run(20);
    const stn = (nm, tag) => {
      const S = AN.sheets.find(s => s.name === nm).S,
        b = S.blk.find(q => q.k === 'MAN' && (q.tag === tag || (q.txt || []).includes(tag)));
      return { S, b, out: () => S.rt.v[b.o[0]], st: () => S.rt.st[b.id] };
    };
    const man = tag => (AN.modeNets(tag) || []).some(([S2, n]) => +S2.rt.ext[n] > 0.5);
    const A = stn('ABC-020', 'HICHR1002A'),
      o = { aMan: man('HICHR1002A'), a0: A.out() };
    AN.stVal('ABC-020', A.b.id, 10);
    await run(60);
    o.a1 = A.out();
    o.aOp = A.st().op;
    const W = stn('ABC-001B', 'HIC-MWRL');
    o.wMan = man('HIC-MWRL');
    o.w0 = W.out();
    const w = Math.round(o.w0 * 10) / 10 === 2.5 ? 2 : 2.5;
    o.wSet = w;
    AN.stVal('ABC-001B', W.b.id, w);
    await run(30);
    o.w1 = W.out();
    return o;
  });
  console.log(JSON.stringify(r));
  ck(!r.aMan, 'HICHR1002A is in AUTO at the 150 MW start');
  ck(Math.abs(r.a1 - 10) > 1 && r.aOp == null, 'HICHR1002A in AUTO: an arrow value 10 % does not stay, the output follows the AUTO-MV leg (' + r.a0.toFixed(1) + ' -> ' + r.a1.toFixed(1) + ' %)');
  ck(!r.wMan && Math.abs(r.w1 - r.wSet) < 0.01, 'HIC-MWRL in AUTO (own-output station) keeps the operator value ' + r.wSet + ' (' + r.w1 + ')');
  ck(errs.length === 0, 'no page error' + (errs.length ? ' (' + errs[0] + ')' : ''));
  await browser.close();
  console.log(fail ? fail + ' FAIL' : 'ALL PASS');
  process.exit(fail ? 1 : 0);
})();
