// A save made on the live page keeps the TCS memory (YUI 2026-12-26, Hot start by mouse). On the live page the engine runs in the Worker
// and the page is a mirror: a save there can hold the TCS soft logic memory one scan behind the plant (save-hot-bypass-at-roll-pressure:
// unit sm.n 153360, memory n 153359). At the first step after loading it, the memory was taken for another plant's and wiped: the rotor
// temperatures of the thermal stress (TCA751 THSC T1 .. T5) fell from 520 C to 0 C, the HP surface stress read -1400 N/mm2 and the
// speed hold (TCA767 / TCA768) held the automatic start-up at the rub check for good.
// Checks, from Start at 150 MW: a save with the memory one scan behind loads with the rotor temperatures kept (and an exact save too).
// Usage: node tests/regress/tce_memory_one_scan.js [html]
const { open } = require('./lib.js');
const fs = require('fs');
const html =
  process.argv.find(a => /\.html$/.test(a)) ||
  'dist/' + fs.readdirSync('dist').find(x => /^logic-sim-v[\d.]+(?:-beta\.\d+)?\.html$/.test(x));
(async () => {
  const { browser, page, errs } = await open(html);
  await page.waitForFunction(() => AN.sheets && AN.sheets.length >= 54 && window.WORLD && WORLD.idx && window.DITL150, null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  let fail = 0;
  const ck = (c, m) => {
    console.log((c ? 'PASS ' : 'FAIL ') + m);
    if (!c) fail++;
  };
  const one = lag =>
    page.evaluate(async lag => {
      AN.run = false;
      AN.reset();
      ditlStates();
      AN.plantLoad150();
      DITL150.apply();
      const C1 = AN.sheets.find(s => s.name === 'ABC-001C');
      const run = sec => {
        for (let i = 0; i < sec * 2; i++) {
          WORLD.live = true;
          AN.stepSet(C1, 0.5);
          WORLD.tick(0.5);
        }
      };
      const T1 = () => {
        const p = AN.tce();
        return Math.round(+p.v[p.idx.get('TCA751:thsc.T1')]);
      };
      run(5);
      const kf = AN.engState.capture(),
        kd = ditlCapture();
      /* the memory of the keyframe (state.js tce) put one scan behind the plant, as the live page saved it */
      let hit = 0;
      const walk = x => {
        if (!x || typeof x !== 'object') return;
        if (x.$o && x.$o.tce && x.$o.tce.$o && typeof x.$o.tce.$o.n === 'number') {
          x.$o.tce.$o.n -= lag;
          hit = 1;
        }
        for (const k in x) walk(x[k]);
      };
      walk(kf);
      const t0 = T1();
      await DITL150.savePut({ kf, kd, ver: '' });
      AN.run = false;
      run(2);
      return { hit, t0, t1: T1() };
    }, lag);
  for (const lag of [0, 1]) {
    const o = await one(lag);
    console.log(JSON.stringify(o));
    ck(o.hit && o.t0 > 400 && Math.abs(o.t1 - o.t0) <= 2, 'save with the TCS memory ' + lag + ' scan(s) behind: rotor temperature kept (' + o.t0 + ' -> ' + o.t1 + ' C)');
  }
  ck(!errs.length, 'no page error' + (errs.length ? ': ' + errs[0] : ''));
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
