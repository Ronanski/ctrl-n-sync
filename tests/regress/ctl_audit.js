// Controls audit 2026-12-26 (YUI): two faults the mouse found at 150 MW (every faceplate button of the approved pages pressed by a click).
//  1. Sootblower sequence (page Sootblowers): the drawing's PROGRAM RESET P.B. (DITL-80A input row 3, M.4000) had no button. It must be
//     on the faceplate and, after EXECUTE, press DITL-80A row 3.
//  2. A manual station that does not take the operator value showed open ▲ ▼ that did nothing, with no word why: coal feeder A speed
//     FICCL1061A in AUTO (it follows its AUTO-MV leg). The arrows must be shut with the reason; after M they open and ▲ moves the output.
//  3. Drum level low-low bypass (page Purge and trip): BYPASS is refused at 150 MW (DITL-03E out row 27 needs S4 I.0560 MFT = 1) and the
//     faceplate said nothing. It must say what the drawing needs.
// Usage: node tests/regress/ctl_audit.js [html]
const { open, startAs, pressRun, openHx } = require('./lib.js');
const fs = require('fs');
const html = process.argv.find(a => /\.html$/.test(a)) || 'dist/' + fs.readdirSync('dist').find(x => /^logic-sim-v[\d.]+(?:-beta\.\d+)?\.html$/.test(x));
(async () => {
  const { browser, page: p, errs } = await open(html);
  let fail = 0;
  const ck = (ok, w) => {
    console.log((ok ? 'PASS ' : 'FAIL ') + w);
    if (!ok) fail++;
  };
  await p.setViewportSize({ width: 1920, height: 1080 });
  await startAs(p, '150 MW');
  await pressRun(p);
  await p.evaluate(() => {
    const L = (window.__L = []),
      o = WORLD.dpress;
    WORLD.dpress = (...a) => {
      const r = o(...a);
      L.push([String(a[0]), a[1], r]);
      return r;
    };
  });
  const clickSel = async sel => {
    const q = await p.evaluate(sel => {
      const e = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 2);
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2];
    }, sel);
    if (q) await p.mouse.click(q[0], q[1]);
    await p.waitForTimeout(400);
    return !!q;
  };
  const btn = (box, t) =>
    p.evaluate(
      ([box, t]) => {
        const e = [...document.querySelectorAll(box + ' button')].find(b => b.textContent.trim() === t && b.getBoundingClientRect().width > 0);
        if (!e) return null;
        const r = e.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2, off: e.disabled };
      },
      [box, t]
    );
  /* 1. sootblower PROGRAM RESET */
  await openHx(p, 'HX-sootblowers');
  ck(await clickSel('#plantws [data-open="mach:Sootblower sequence"]'), 'Sootblowers: the Sootblower sequence opens by a click');
  const rs = await btn('.fpo-box,#fpop', 'PROGRAM RESET');
  ck(!!rs && !rs.off, 'the faceplate has PROGRAM RESET (DITL-80A row 3 M.4000), enabled');
  if (rs) {
    await p.mouse.click(rs.x, rs.y);
    await p.waitForTimeout(300);
    const ex = await btn('.fpo-box,#fpop', 'EXECUTE');
    if (ex) await p.mouse.click(ex.x, ex.y);
    await p.waitForTimeout(500);
    const L = await p.evaluate(() => window.__L);
    ck(L.some(([s, r, ok]) => /DITL-80A$/.test(s) && r === 3 && ok), 'PROGRAM RESET + EXECUTE presses DITL-80A row 3 (' + JSON.stringify(L) + ')');
  }
  await p.keyboard.press('Escape');
  /* 2. coal feeder A speed station in AUTO */
  await openHx(p, 'HX-coal');
  ck(await clickSel('#plantws [data-open="loop:FICCL1061A"]'), 'Coal: the feeder A speed station FICCL1061A opens by a click');
  const rd = () => p.evaluate(() => +LS_LIVE.mvOf(LS_LIVE.fp('FICCL1061A')));
  const st = () =>
    p.evaluate(() => {
      const f = document.getElementById('plfp'),
        up = [...f.querySelectorAll('button')].find(b => b.textContent.trim() === '▲' && b.getBoundingClientRect().width > 0),
        why = f.querySelector('.fplock');
      return { off: up ? up.disabled : null, why: why ? why.textContent : '' };
    });
  let s = await st();
  ck(s.off === true && /AUTO/.test(s.why), 'in AUTO the ▲ ▼ are shut and the faceplate says why (' + JSON.stringify(s) + ')');
  const m = await btn('#plfp', 'M');
  if (m) await p.mouse.click(m.x, m.y);
  await p.waitForTimeout(800);
  s = await st();
  ck(s.off === false && !s.why, 'after M the ▲ ▼ are open (' + JSON.stringify(s) + ')');
  const v0 = await rd(),
    up = await btn('#plfp', '▲');
  if (up) await p.mouse.click(up.x, up.y);
  await p.waitForTimeout(1500);
  const v1 = await rd();
  ck(v1 > v0 + 0.01, 'in MANUAL ▲ raises the output (' + v0.toFixed(2) + ' -> ' + v1.toFixed(2) + ')');
  await p.keyboard.press('Escape');
  /* 3. drum level low-low bypass: the reason from the drawing */
  await openHx(p, 'HX-purge-trip');
  ck(await clickSel('#plantws [data-open="mach:Drum level low-low bypass"]'), 'Purge and trip: the drum level low-low bypass opens by a click');
  await p.waitForTimeout(800);
  const t3 = await p.evaluate(() => [...document.querySelectorAll('.fpo-box,#fpop')].filter(c => c.getBoundingClientRect().width > 0).map(c => c.innerText).join(' '));
  ck(/BYPASS needs MFT = 1 \(now 0\)/.test(t3), 'at 150 MW the faceplate says BYPASS needs MFT = 1 (DITL-03E)');
  ck(errs.length === 0, 'no page error' + (errs.length ? ' (' + errs[0] + ')' : ''));
  await browser.close();
  console.log(fail ? fail + ' FAIL' : 'ALL PASS');
  process.exit(fail ? 1 : 0);
})();
