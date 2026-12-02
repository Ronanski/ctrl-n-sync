/* Phase 12 Cold to sync (YUI 2026-12-02): browser harness. Loads a save point (AN.engState capture + DITL capture) into dist/*.html, then
   AN.run = false: DITL150.savePut restores AN.run = true and the app clock would free-run between page calls. run(s) steps 0.5 s plant
   steps as fast as the CPU goes (fast forward). Usage of every stage: node <stage>.cjs dist/logic-sim-*.html <save.json> */
// shared browser harness: load a save, expose run/T/outs/state
const fs = require('fs');
const { open } = require('/home/user/ctrl-n-sync/tests/regress/lib.js');
module.exports = async (html, sp) => {
  const { browser, page, errs } = await open(html);
  await page.waitForFunction(() => AN.sheets && AN.sheets.length >= 54 && window.WORLD && WORLD.idx && window.DITL150, null, { timeout: 180000 });
  await page.waitForTimeout(1500);
  const sv = JSON.parse(fs.readFileSync(sp, 'utf8'));
  await page.evaluate(async sv => { AN.run = false; WORLD.set(true); await DITL150.savePut({ kf: sv.kf, kd: sv.kd, ver: sv.ver || '' }); AN.run = false; }, sv);
  const run = s => page.evaluate(async n => { const C = AN.sheets.find(s => s.name === 'ABC-001C'); for (let j = 0; j < n * 2; j++) { WORLD.live = true; AN.stepSet(C, 0.5); WORLD.tick(0.5); if (j % 200 === 199) await new Promise(r => setTimeout(r, 0)); } }, s);
  const T = (f, ...a) => page.evaluate(([f, a]) => ((WORLD.live = true), TOP[f](...a)), [f, a]);
  const press = (sh, i) => page.evaluate(([sh, i]) => { WORLD.live = true; const a = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith(sh)); return WORLD.dpress(a.name, i); }, [sh, i]);
  const outs = (sh, re) => page.evaluate(([sh, re]) => { const a = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith(sh)); return (DUI.outs(a) || []).filter(o => !re || new RegExp(re).test(o.name)).map(o => o.name.replace(/Output row (\d+) · /, 'r$1 ') + '=' + DUI.outVal(a, o.row)).join(' | '); }, [sh, re || '']);
  const ins = sh => page.evaluate(sh => { const a = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith(sh)); return a.rows.map((r, i) => { let n = ''; try { n = DREAD.inName(a, i); } catch (e) {} return /·/.test(n) ? i + ':' + n.replace(/Input row \d+ · /, '').slice(0, 50) + '=' + DUI.rowVal(a, i) : null; }).filter(Boolean).join(' | '); }, sh);
  const g = t => page.evaluate(t => { try { const f = LS_LIVE.fp(t); return t + ' ' + (+LS_LIVE.pvOf(f)).toFixed(1) + '/' + (+LS_LIVE.svOf(f)).toFixed(1) + '/' + (+LS_LIVE.mvOf(f)).toFixed(1) + LS_LIVE.modeOf(f); } catch (e) { return t + ' ?'; } }, t);
  const st = () => page.evaluate(() => { const U = AN.unit; return `t ${(U.t / 60).toFixed(0)}min Tb ${U.Tb.toFixed(0)} Pd ${U.Pd.toFixed(1)} Pms ${U.Pms.toFixed(1)} Qs ${U.Qs.toFixed(0)} ms ${U.ms.toFixed(0)} oil ${(U.oilF || 0).toFixed(2)} Fc ${U.Fc.toFixed(1)} MW ${U.MW.toFixed(1)} tb ${U.tb.st} rpm ${U.tb.rpm.toFixed(0)} vac ${(+U.vac).toFixed(2)}`; });
  const save = f => page.evaluate(() => ({ kf: AN.engState.capture(), kd: ditlCapture(), ver: '' })).then(o => fs.writeFileSync(f, JSON.stringify(o)));
  return { browser, page, errs, run, T, press, outs, ins, g, st, save };
};
