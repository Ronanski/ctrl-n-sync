// 3.2.3 (SOHEE): two shut-off valves of the turbine steam that the plant model did not use (INSTRUMENT_VALVE_COVERAGE "WALA"):
//   - MV-TS1003 extraction no. 3 to the deaerator (DITL-96; PD-013): the steam the deaerator draws through it, fw.js U.da.wx (source.js Pex3 went with the Phase 11 deaerator balance). Shut,
//     the deaerator gets no extraction 3 (the pressure floor of PICCD1104 goes);
//   - XV-HR1010-1 LP bypass warming valve (DITL-83, O.0846) and TT-HR1010 (AI0870) that DITL-83 reads (turbine.js AN_HRW): AUTO opens it
//     below 250 C (after its ON DELAY) and closes it above 330 C.
//   KANA 2026-12-24: TT-HR1010 is the wall of its 28" line (turbine.js anPipeWall, design flow and pipe): with the valve shut a long time it
//   is at the room (was 228 C from a control room screen, Rule 0); the warming steam (540 kg/h at 35.7 kg/cm2 a, Copes-Vulcan sheet) heats
//   the wall with a time of about 3.3 h, so one hour of AUTO from the room opens it and warms the line part way; the close above 330 C is
//   seen from a wall put at 320 C.
// Usage: node tests/regress/extraction_warming.js [html]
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
    const r1 = x => Math.round(x * 10) / 10;
    let hold = null;
    const run = async (sec, f) => {
      for (let i = 0; i < sec * 2; i++) {
        WORLD.live = true;
        if (hold) hold();
        AN.stepSet(C1, 0.5);
        WORLD.tick(0.5);
        if (f) f();
        if (i % 100 === 99) await new Promise(r => setTimeout(r, 0));
      }
    };
    const UU = () => AN.unit;
    const p83 = () => {
      const s = S.sheets.find(x => /\)DITL-83$/.test(x.name));
      return s && s.avw ? Object.values(s.avw).map(r1) : [];
    };
    const st = () => ({ Prh: UU().Prh, ts3: (WORLD.live = true, AN.ditlPos('DITL-96', 0)), wx3: r1((UU().da || {}).wx), T10: r1(UU().hrT10), w: UU().hrW, avw: p83() });
    const o = {};
    AN.run = false;
    AN.reset();
    ditlStates();
    AN.plantCold();
    await run(120);
    o.cold = st();
    AN.run = false;
    /* 1.0.0-beta.328 (JENNIE): the start the operator uses, "At 150 MW" (AN.loadStart + the DITL + the steady state st150); the
       bare AN.plantLoad150 + DITL150.apply has no steady state: the CCS fell to MAN after 4 min and the drum level tripped the
       boiler at about 20 min, then the LP bypass steam heated TT-HR1010 to 449 C */
    await AN.ades();
    WORLD.set(true);
    document.getElementById('load150').click();
    await AN._startP;
    await run(300);
    o.l150 = st();
    /* MV-TS1003 held shut in the field */
    const v = S.sheets.find(x => /\)DITL-96$/.test(x.name));
    hold = () => {
      MST[v.name][0].pos = 0;
    };
    await run(120);
    o.shut = st();
    hold = null;
    MST[v.name][0].pos = 100;
    await run(60);
    o.back = st();
    /* XV-HR1010-1 in AUTO (DITL-83 row 10 M.0632 AUTO SELECTED) */
    hold = () => WORLD.dset('DITL-83', 0, true);
    let opened = 0, closed = 0, last = UU().hrW, Tmax = 0, tOpen = null, ww = 0, prh = 0;
    await run(3600, () => {
      if (UU().hrW !== last) {
        if (UU().hrW) { opened++; if (tOpen == null) tOpen = UU().hrT10; } else closed++;
        last = UU().hrW;
      }
      if (UU().hrW) { ww = UU().hrWw; prh = UU().Prh; }
    });
    const T1h = UU().hrT10, open1h = UU().hrW;
    /* the close: the wall put at 320 C with the valve open (a fixture), then the warming steam takes it over 330 C */
    UU().hrT10 = 320;
    await run(1800, () => {
      if (UU().hrW !== last) { if (UU().hrW) opened++; else closed++; last = UU().hrW; }
      Tmax = Math.max(Tmax, UU().hrT10);
    });
    o.auto = { opened, closed, Tmax: r1(Tmax), tOpen: r1(tOpen), T1h: r1(T1h), open1h, ww: r1(ww), prh: r1(prh), now: st() };
    hold = null;
    return o;
  });
  console.log(JSON.stringify(r));
  ck(Math.abs(r.cold.T10 - 30) < 1 && r.cold.w === 0, `Cold: TT-HR1010 ${r.cold.T10} C (ambient), warming valve closed`);
  ck(r.l150.ts3 === 100 && r.l150.wx3 > 1, `150 MW: MV-TS1003 ${r.l150.ts3} %, extraction 3 steam into the deaerator ${r.l150.wx3} T/H`);
  ck(r.l150.T10 > 25 && r.l150.w === 0 && r.l150.avw.length > 0 && r.l150.avw.every(x => Math.abs(x - r.l150.T10) < 0.5), `150 MW: TT-HR1010 ${r.l150.T10} C (the wall the start state carries; with the valve shut it falls toward the room over about 33 h), XV-HR1010-1 closed, DITL-83 reads ${r.l150.avw.join(' / ')}`);
  ck(r.shut.ts3 < 1 && r.shut.wx3 === 0, `MV-TS1003 shut: no extraction 3 steam into the deaerator (${r.shut.wx3} T/H)`);
  ck(r.back.ts3 === 100 && r.back.wx3 > 1, `MV-TS1003 open again: ${r.back.wx3} T/H`);
  const a = r.auto, wSheet = 540 * ((a.prh + 1.0332) / 35.7);
  ck(a.opened >= 1 && a.tOpen < 250, `AUTO: XV-HR1010-1 opens below 250 C (at ${a.tOpen} C)`);
  ck(Math.abs(a.ww - wSheet) / wSheet < 0.06, `AUTO: warming steam ${a.ww} kg/h at hot reheat ${a.prh} kg/cm2 (Copes-Vulcan sheet 540 kg/h at 35.7 ata, choked: ${wSheet.toFixed(0)})`);
  ck(a.open1h && a.T1h > a.tOpen + 30 && a.T1h < 330, `AUTO: after 1 h the line is warming, still open (${a.tOpen} -> ${a.T1h} C; wall time about 3.3 h)`);
  ck(a.closed >= 1 && a.Tmax >= 330 && a.Tmax < 345, `AUTO: it closes above 330 C (peak ${a.Tmax} C)`);
  ck(errs.length === 0, 'no page error' + (errs.length ? ': ' + errs.join(' | ') : ''));
  console.log(fail ? 'FAILED ' + fail : 'ALL PASS');
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
