// Phase 11 (YUI 2026-11-29): the ID fan, then the SA and PA fans, start from a Cold load through the DITL, as the operator lines it up, and the air preheater
// drive can be tripped and reset at its field panel (faceplate FIELD · LOCAL PANEL, RELAY TRIP / RESET).
//   Line-up (drawings): DITL-25A I.0042 IDF REMOTE = the field LOCAL / REMOTE selector at the HV panel (LS_OP.dremote, field operator);
//   ABC-008 M.0201 DAMPER CONTROL select (memory list 101), so PICFG108A takes its MAN value (in HYDRAULIC CONTROL M.0202 it follows LN13);
//   the air preheater started (DITL-43 START P.B., DITL-25B rows 27 ~ 29); hydraulic coupling HICHR1002A / B, PAF / SAF vanes open
//   (DITL-25A rows 5 / 6), ID fan inlet vane closed (row 7 M.3117 <= 2 %), coupling 13 %; then the ID fan START P.B. (DITL-25A row 1).
//   APH NOT TRIP DITL-43 row 5 I.0651 is a field state (src/world/field/boiler.js 12): the faceplate TRIP holds it out of normal
//   (AN.fault fs.FA1052.notTrip), the drive stops; RESET puts it back, the drive starts again.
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
       pump running (DITL-24), and the drum level L.L. interlock bypassed while the furnace is below 150 C (DITL-03E rows 26 / 27 M.0550,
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
    ck(!errs.length, 'no page error' + (errs.length ? ': ' + errs.slice(0, 2).join(' | ') : ''));
  } catch (e) {
    ck(false, 'ERR ' + e.message);
  }
  await browser.close();
  console.log(bad ? 'FAILED ' + bad : 'ALL PASS');
  process.exit(bad ? 1 : 0);
})();
