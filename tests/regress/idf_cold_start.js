// Phase 11 (YUI 2026-11-29): the ID fan, then the SA and PA fans, start from a Cold load through the DITL, as the operator lines it up, and the air preheater
// drive can be tripped and reset at its field panel (faceplate FIELD · LOCAL PANEL, RELAY TRIP / RESET).
//   Line-up (drawings): DITL-25A I.0042 IDF REMOTE = the field LOCAL / REMOTE selector at the HV panel (LS_OP.dremote, field operator);
//   instrument air in service first (IA compressor A, local panel); ABC-008 M.0201 DAMPER CONTROL select (memory list 101), so PICFG108A takes its MAN value (in HYDRAULIC CONTROL M.0202 it follows LN13);
//   the air preheater started (DITL-43 START P.B., DITL-25B rows 27 ~ 29); hydraulic coupling HICHR1002A / B, PAF / SAF vanes open
//   (DITL-25A rows 5 / 6), ID fan inlet vane closed (row 7 M.3117 <= 2 %), coupling 13 %; then the ID fan START P.B. (DITL-25A row 1).
//   APH NOT TRIP DITL-43 row 5 I.0651 is a field state (src/world/field/boiler.js 12): the faceplate TRIP holds it out of normal
//   (AN.fault fs.FA1052.notTrip), the drive stops; RESET puts it back, the drive starts again.
//   Then the drum fill, the furnace purge (DITL-01 / 02 / 03A) to the MFT reset, and the light-off of start-up burner A (DITL-07 ~ 18).
// Usage: node tests/regress/idf_cold_start.js [html]
const fs = require('fs');
const { open } = require('./lib.js');
const html =
  process.argv.find(a => /\.html$/.test(a)) ||
  'dist/' + fs.readdirSync('dist').find(x => /^logic-sim-v[\d.]+(?:-beta\.\d+)?\.html$/.test(x));
(async () => {
  const { browser, page, errs } = await open(html);
  let bad = 0;
  const ck = (c, m) => (console.log((c ? 'PASS ' : 'FAIL ') + m), c || bad++);
  try {
    await page.waitForFunction(() => AN.sheets && AN.sheets.length >= 54 && window.WORLD && WORLD.idx, null, { timeout: 180000 });
    await page.evaluate(async () => {
      await AN.ades();
      WORLD.set(true);
      document.getElementById('loadcold').click();
      await AN._startP;
    });
    const run = s =>
      page.evaluate(async n => {
        const C = AN.sheets.find(s => s.name === 'ABC-001C');
        for (let j = 0; j < n * 2; j++) {
          WORLD.live = true;
          AN.stepSet(C, 0.5);
          WORLD.tick(0.5);
          if (j % 200 === 199) await new Promise(r => setTimeout(r, 0));
        }
      }, s);
    const rows = (sh, L) =>
      page.evaluate(([sh, L]) => {
        const s = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith(sh));
        return L.map(n => +DUI.rowVal(s, n - 1)).join('');
      }, [sh, L]);
    const fp = () => page.evaluate(() => +LS_LIVE.pvOf(LS_LIVE.fp('PICFG108')));
    /* an operator action while the plant runs (RUN): WORLD.live, as the app's scan loop holds it */
    const T = (f, ...a) => page.evaluate(([f, a]) => ((WORLD.live = true), TOP[f](...a)), [f, a]);
    /* instrument air first (the dampers and the FA blower SOVs are air operated: without air the spring valves sit in their fail
       position and the line-up is false): IA compressor A at its local panel (DITL-113 row 6 RUNNING contact; Cold = all in LOCAL,
       unit.js AN_AIR), the header to the IHI T2A PIC1 7.14 kg/cm2 */
    await page.evaluate(() => ((WORLD.live = true), LS_OP.fieldRow('DITL-113', 5, 1, 'IA compressor A local start')));
    await run(240);
    const ia = await page.evaluate(() => +AN.unit.iaPU);
    ck(ia > 5, 'instrument air in service before the fans: unit header PT-IA1706 ' + ia.toFixed(2) + ' kg/cm2');
    await run(2);
    ck((await rows('DITL-43', [5, 10])) === '10', 'Cold: APH NOT TRIP (DITL-43 row 5, I.0651) made, APH stopped');
    /* the faceplate of the air preheater: FIELD RELAY TRIP / RESET, EXECUTE */
    const press = lbl =>
      page.evaluate(async l => {
        WORLD.live = true;
        LS_FPOP.motor({ ad: 'DITL-43', n: 'Air preheater' });
        await new Promise(r => setTimeout(r, 300));
        const b = [...document.querySelectorAll('#fpop button.fpo-cmd')].find(x => x.textContent === l && x.closest('.fld'));
        if (!b || b.disabled) return b ? 'disabled' : 'no button';
        b.click();
        const go = [...document.querySelectorAll('#fpop button')].find(x => /EXECUTE/i.test(x.textContent) && x.offsetParent);
        if (!go) return 'no EXECUTE';
        go.click();
        return 'ok';
      }, lbl);
    await T('motor', 'DITL-43', true);
    await run(30);
    ck((await rows('DITL-43', [5, 10, 12, 13])) === '1111', 'APH START P.B.: RUNNING, SPEED NOT LOW / NOT L.L. (DITL-43 rows 10 / 12 / 13)');
    const t1 = await press('TRIP');
    await run(5);
    ck(t1 === 'ok' && (await rows('DITL-43', [5, 10])) === '00', 'faceplate RELAY TRIP (' + t1 + '): NOT TRIP 0, the APH stops');
    const t2 = await press('RESET');
    await run(2);
    await T('motor', 'DITL-43', true);
    await run(30);
    ck(t2 === 'ok' && (await rows('DITL-43', [5, 10])) === '11', 'faceplate RESET (' + t2 + '): NOT TRIP 1, the APH starts again');
    /* the ID fan line-up and start */
    await page.evaluate(() => ((WORLD.live = true), LS_OP.dremote('DITL-25A', 'ID fan')));
    await page.evaluate(() => CHECK.H().setx('ABC-008', 'M.0201', 1));
    await run(3);
    await page.evaluate(() => CHECK.H().setx('ABC-008', 'M.0201', 0));
    for (const [t, x] of [['HICHR1002A', 100], ['HICHR1002B', 100], ['FICFA1071', 100], ['FICFA1081', 100], ['PICFG108A', 0], ['PICFG108', 13]]) await T('man', t, x);
    await run(30);
    const lu = await rows('DITL-25A', [5, 6, 7, 10]),
      il = await page.evaluate(() => ((WORLD.live = true), LS_OP.interlock('DITL-25A').miss.map(m => m.no + ' ' + m.svc)));
    ck(lu === '1111' && !il.length, 'line-up: PAF / SAF vanes opened, ID fan inlet vane closed, IDF REMOTE (DITL-25A rows 5 / 6 / 7 / 10 = ' + lu + '), interlock missing: ' + (il.join(', ') || 'none'));
    await T('motor', 'DITL-25A', true);
    await run(10);
    const r17 = await rows('DITL-25A', [18]),
      p = await fp();
    ck(r17 === '1' && p < 0, 'ID fan START P.B.: IDF RUNNING (DITL-25A row 18) in 10 s, furnace pressure ' + p.toFixed(1) + ' mmH2O');
    /* then the SAF and the PAF (DITL-27A / 26A), as their drawings ask: field REMOTE, the inlet vane closed (row 5 M.3112 / row 4), the
       FA blower running (DITL-28A, its inlet FCD at 25 %: DITL-28B row 27 M.3115 FCD DEMAND AT 25 % = FAB A FCD READY), the PAF lube oil
       pump running (DITL-24), the FAB SOVs in AUTO (DITL-28C), and the drum level L.L. interlock bypassed while the furnace is below 150 C (DITL-03E rows 26 / 27 M.0550,
       M.3331): the Cold drum is below L.L. */
    const miss = d => page.evaluate(d => ((WORLD.live = true), LS_OP.interlock(d).miss.map(m => m.no + ' ' + m.svc)), d),
      runO = d => page.evaluate(d => LS_OP.runOut(d), d);
    await page.evaluate(() => ((WORLD.live = true), LS_OP.dremote('DITL-27A', 'SAF')));
    await T('man', 'FICFA1081', 0);
    await run(20);
    const mS = await miss('DITL-27A');
    await T('motor', 'DITL-27A', true);
    await run(20);
    ck(!mS.length && (await runO('DITL-27A')) === 1, 'SAF: REMOTE, inlet vane closed, START P.B.: running (interlock missing: ' + (mS.join(', ') || 'none') + ')');
    await page.evaluate(() => ((WORLD.live = true), LS_OP.dremote('DITL-26A', 'PAF'), LS_OP.dremote('DITL-24', 'PAF lube oil pump'), LS_OP.dremote('DITL-28A', 'FA blower A')));
    await T('man', 'FICFA1055A', 25);
    /* FAB A TO SILENCE SOV and OUTLET SOV to AUTO (DITL-28C rows 2 / 13, M.1032 / M.1052): with air the silencer SOV opens only on its
       command, and DITL-28B row 28 M.3118 TO SILENCE SOV OPENED is half of FAB A FCD READY (DITL-28A row 5 M.1033) */
    await page.evaluate(() => { WORLD.live = true; const c = S.sheets.concat(WORLD.inst || []).find(x => /DITL-28C$/.test(x.name)); [1, 12].forEach(i => WORLD.dpress(c.name, i)); });
    await run(3);
    await T('motor', 'DITL-24', true);
    await T('motor', 'DITL-28A', true);
    await run(30);
    ck((await runO('DITL-24')) === 1 && (await runO('DITL-28A')) === 1, 'PAF lube oil pump A (DITL-24) and FA blower A (DITL-28A, inlet FCD 25 %) running');
    await page.evaluate(() => ((WORLD.live = true), WORLD.dpress(S.sheets.find(x => /DITL-03E$/.test(x.name)).name, 25)));
    await T('man', 'FICFA1071', 0);
    await run(20);
    const mP = await miss('DITL-26A');
    await T('motor', 'DITL-26A', true);
    await run(30);
    const pf = await fp(),
      all = [await runO('DITL-25A'), await runO('DITL-27A'), await runO('DITL-26A')].join('');
    ck(!mP.length && all === '111' && pf < 0, 'PAF: drum level L.L. bypass (furnace < 150 C), inlet vane closed, START P.B.: ID / SA / PA fans running (' + all + '), furnace ' + pf.toFixed(1) + ' mmH2O (interlock missing: ' + (mP.join(', ') || 'none') + ')');
    /* drum fill and FURNACE PURGE (DITL-01 permissive, DITL-02 sequence, DITL-03A MFT): the drum above L.L. (BFWP A through MV-FW1001 and
       the start-up valve LICBR1001B), the furnace draft on the ID fan inlet damper (PICFG108A AUTO, DAMPER CONTROL M.0201), the PA / SA
       vanes up to TOTAL AIR FLOW >= 25 % MCR (DITL-01 row 13 / DITL-03A row 6), the four burner S.A. dampers to the purge position
       25 % (FICFA1043A ~ D, DITL-02 rows 2 ~ 5 M.3126 ~: 23 ~ 27 %), FURNACE PURGE START P.B. (DITL-02 row 6, M.0500), 5 min, PURGE
       COMPLETED resets the MFT */
    const dOut = (sh, re) => page.evaluate(([sh, re]) => { const a = S.sheets.find(x => x.name.endsWith(sh)), o = (DUI.outs(a) || []).find(q => new RegExp(re).test(q.name)); return o ? DUI.outVal(a, o.row) : null; }, [sh, re]);
    const perm = () => page.evaluate(() => ((WORLD.live = true), (LS_OP.interlock('DITL-01@9').miss || []).map(m => m.no + ' ' + m.svc)));
    await page.evaluate(() => ((WORLD.live = true), LS_OP.dremote('DITL-22', 'LOP'), LS_OP.dremote('DITL-23A', 'BFWP A'), LS_OP.dremote('DITL-38 #MV-FW1001', 'MV-FW1001')));
    await run(2);
    await T('motor', 'DITL-22', true);
    await run(30);
    await T('motor', 'DITL-23A', true);
    await run(30);
    await page.evaluate(() => ((WORLD.live = true), LS_OP.dpress('DITL-38 #MV-FW1001', 4)));
    await run(60);
    await T('man', 'LICBR1001B', 30);
    let fm = 0;
    while (fm < 15 && (await rows('DITL-03A', [10])) !== '0') (await run(60), fm++);
    ck((await rows('DITL-03A', [10])) === '0', 'drum fill: BFWP A, MV-FW1001, start-up valve 30 %: DRUM LEVEL L.L. clear (DITL-03A row 10) in ' + fm + ' min');
    await T('auto', 'PICFG108A');
    let pMax = -1e9;
    for (let x = 1; x <= 12; x++) {
      await T('man', 'FICFA1071', x);
      await T('man', 'FICFA1081', x);
      await run(15);
      pMax = Math.max(pMax, await fp());
    }
    for (let i = 0; i < 6; i++) (await run(20), (pMax = Math.max(pMax, await fp())));
    const pm = await perm();
    ck(!pm.length && (await dOut('DITL-01', 'FURNACE PURGE PERMISSIVE')) === 1, 'PA / SA vanes 12 %, ID fan damper AUTO: FURNACE PURGE PERMISSIVE (DITL-01), missing: ' + (pm.join(', ') || 'none') + ', furnace max ' + pMax.toFixed(0) + ' mmH2O');
    for (const t of ['FICFA1043A', 'FICFA1043B', 'FICFA1043C', 'FICFA1043D']) await T('man', t, 25);
    await run(30);
    const sad = await rows('DITL-02', [2, 3, 4, 5]);
    await page.evaluate(() => ((WORLD.live = true), WORLD.dpress(S.sheets.find(x => /DITL-02$/.test(x.name)).name, 5)));
    await run(10);
    const inP = await dOut('DITL-02', 'PURGE IN PROGRESS');
    ck(sad === '1111' && inP === 1, 'burner S.A. dampers at the purge position (DITL-02 rows 2 ~ 5 = ' + sad + '), PURGE START P.B.: FURNACE PURGE IN PROGRESS');
    let tC = 0;
    for (let k = 1; k <= 28 && !tC; k++) (await run(15), (await dOut('DITL-02', '^Output row 15 · FURNACE PURGE COMPLETED')) === 1 && (tC = k * 15 + 10));
    await run(5);
    const mft = await dOut('DITL-03A', 'MASTER FUEL TRIP'),
      fans4 = [await runO('DITL-25A'), await runO('DITL-27A'), await runO('DITL-28A'), await runO('DITL-26A')].join('');
    ck(tC >= 290 && tC <= 330 && mft === 0 && fans4 === '1111', 'FURNACE PURGE COMPLETED after ' + tC + ' s (5 min), MFT reset (MASTER FUEL TRIP ' + mft + '), ID / SA / FA / PA running (' + fans4 + ')');
    /* LIGHT-OFF of start-up burner A (DITL-07 permission, DITL-09 command, DITL-12 / 13 lighting cycle, DITL-14 shutdown): atomizing
       air = plant air (PA compressor A at its local panel, DITL-114 row 6: PSL-PA1043-A1 NOT LOW), diesel oil pump A (DITL-31), the
       unit 1 supply FCV-DO1012 (HICDO1012) open with the ring back pressure PICDO1008 in AUTO, the burner S.A. damper at the ignition
       position 16 % (FICFA1043A, M.3124 14 ~ 18 %), the oil FCV at the ignition position 25 % (FICDO1043A, M.312C 23 ~ 27 %), and the
       SA fan vane up until BURNER A SEC. AIR FLOW < 18.7 % (DITL-14 row 22, M.3128) is clear: it holds BURNER A SHUTDOWN COMMAND */
    await page.evaluate(() => ((WORLD.live = true), LS_OP.fieldRow('DITL-114', 5, 1, 'PA compressor A local start'), LS_OP.dremote('DITL-31', 'DOP A')));
    await run(3);
    await T('motor', 'DITL-31', true);
    await T('man', 'FICFA1043A', 16);
    await T('man', 'FICDO1043A', 25);
    await T('man', 'HICDO1012', 50);
    await T('auto', 'PICDO1008');
    await run(120);
    /* the burner air is a branch of the SA header (its ignition air 14.36 T/H, M&S 1612 13-4-73, needs the SA header near its design
       flow): the SA fan vane up, 4 % a step, until BURNER A SEC. AIR FLOW < 18.7 % (DITL-14 row 22) clears */
    for (let v = 16; v <= 80; v += 4) {
      await T('man', 'FICFA1081', v);
      await run(20);
      if ((await rows('DITL-14', [22])) === '0') break;
    }
    const rI = await page.evaluate(() => { const a = S.sheets.find(x => /DITL-07$/.test(x.name)); return (DUI.outs(a) || []).find(q => /PERMISSION TO START BURNER A/.test(q.name)).row; }),
      pB = await page.evaluate(r => ((WORLD.live = true), (LS_OP.interlock('DITL-07@' + r).miss || []).map(m => m.no + ' ' + m.svc)), rI),
      sdC = await dOut('DITL-14', 'SHUTDOWN COMMAND · 10-20');
    ck(!pB.length && sdC === 0 && (await runO('DITL-31')) === 1, 'burner A line-up (plant air, DOP A, HICDO1012 / PICDO1008, S.A. damper 16 %, oil FCV 25 %, SAF vane 16 %): PERMISSION TO START BURNER A (missing: ' + (pB.join(', ') || 'none') + '), no SHUTDOWN COMMAND (' + sdC + ')');
    await page.evaluate(() => ((WORLD.live = true), WORLD.dpress(S.sheets.find(x => /DITL-09$/.test(x.name)).name, 8)));
    let tS = 0;
    for (let k = 1; k <= 12 && !tS; k++) (await run(5), (await dOut('DITL-12', 'BURNER A IN SERVICE')) === 1 && (tS = k * 5));
    await run(30);
    const svc = await dOut('DITL-12', 'BURNER A IN SERVICE'),
      fl = await dOut('DITL-18', 'BURNER A FLAME DETECTOR ON'),
      mft2 = await dOut('DITL-03A', 'MASTER FUEL TRIP'),
      fans5 = [await runO('DITL-25A'), await runO('DITL-27A'), await runO('DITL-28A'), await runO('DITL-26A')].join('');
    ck(tS > 0 && svc === 1 && fl === 1 && mft2 === 0 && fans5 === '1111', 'BURNER A "ON" P.B.: lighting cycle, BURNER A IN SERVICE in ' + tS + ' s, FLAME DETECTOR ON (' + fl + ') 30 s later, no MFT (' + mft2 + '), fans ' + fans5);
    ck(!errs.length, 'no page error' + (errs.length ? ': ' + errs.slice(0, 2).join(' | ') : ''));
  } catch (e) {
    ck(false, 'ERR ' + e.message);
  }
  await browser.close();
  console.log(bad ? 'FAILED ' + bad : 'ALL PASS');
  process.exit(bad ? 1 : 0);
})();
