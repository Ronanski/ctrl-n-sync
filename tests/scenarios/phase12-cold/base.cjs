/* Phase 12 Cold to sync (YUI 2026-12-02): browser harness. Loads a save point (AN.engState capture + DITL capture) into dist/*.html, then
   AN.run = false: DITL150.savePut restores AN.run = true and the app clock would free-run between page calls. run(s) steps 0.5 s plant
   steps as fast as the CPU goes (fast forward). Usage of every stage: node <stage>.cjs dist/logic-sim-*.html <save.json> */
// shared browser harness: load a save, expose run/T/outs/state
const fs = require('fs');
const { open } = require('../../regress/lib.js');
const { LINEUP, lineup150, reinstate } = require('./lineup150.cjs');
const MSP = require('../../../tools/model/msp-sv.cjs');
const OVv = require('../../../tools/model/operator-values.cjs').v; /* typed numbers: one place, source beside each */
module.exports = async (html, sp) => {
  /* LIVE=1 (Part 3, live run; YUI 2026-12-23): the same operator, done by visible clicks in the real app (live.cjs): html is then the
     app's address (the Beta site or a station build), the save point is loaded through its Plant menu, time runs on the app's own
     clock (LIVE_SPEED, default 10) and T / press / tcs are clicks on the pages and faceplates; reads stay JS */
  const LV = process.env.LIVE ? await require('./live.cjs')({ url: /^(https?|file):/.test(html) ? html : require('url').pathToFileURL(require('path').resolve(html)).href,
    save: sp === 'cold' || sp === '150' ? null : sp, start: sp === 'cold' ? 'Cold' : undefined /* sp '150' (LIVE only) = the start chooser's 150 MW row, the app's own st150 */, shots: process.env.SHOT, video: process.env.VIDEO, headed: !!process.env.HEADED }) : null;
  const { browser, page, errs } = LV ? { browser: LV.b, page: LV.page, errs: LV.errs } : await open(html);
  if (LV) { await LV.speed(+(process.env.LIVE_SPEED || 10)); await LV.run(); }
  else { await page.waitForFunction(() => AN.sheets && AN.sheets.length >= 54 && window.WORLD && WORLD.idx && window.DITL150, null, { timeout: 180000 });
  await page.waitForTimeout(1500); }
  /* sp 'cold' = the Cold start button itself (AN.loadStart('cold', true), as tests/regress/idf_cold_start.js), not a save file */
  /* SAVE POINT FIRST (user 2026-12-12, CLAUDE.md): Cold and more than 2 h of plant time need FULL_RUN=1 locally (CI has CI=true) */
  const spOk = !!(process.env.CI || process.env.FULL_RUN === '1'),
    spNo = w => { if (!spOk) throw new Error(w + ' is not allowed locally: start from the nearest save point (CLAUDE.md), or FULL_RUN=1 when the user asked for it'); };
  let simT = 0;
  if (sp === 'cold') spNo('a full Cold start');
  if (LV) {}
  else if (sp === 'cold') await page.evaluate(async () => { await AN.ades(); WORLD.set(true); await AN.loadStart('cold', true); AN.run = false; });
  else { const sv = JSON.parse(fs.readFileSync(sp, 'utf8'));
    await page.evaluate(async sv => { AN.run = false; WORLD.set(true); await DITL150.savePut({ kf: sv.kf, kd: sv.kd, ver: sv.ver || '' }); AN.run = false; }, sv); }
  const run0 = s => ((simT += s) > 7200 && spNo('a run of more than 2 h plant time (' + Math.round(simT / 60) + ' min)'), page.evaluate(async n => { const C = AN.sheets.find(s => s.name === 'ABC-001C'); for (let j = 0; j < n * 2; j++) { WORLD.live = true; AN.stepSet(C, 0.5); WORLD.tick(0.5); if (j % 200 === 199) await new Promise(r => setTimeout(r, 0)); } }, s));
  /* PRESS REFUSED stops the run (coordinator 2026-12-25 after the MV-MS1391 roll stall): WORLD.dpress / dset return false when the app does
     not take a press (no sheet, or the world not running: dock-eng.js live()); that is never a permissive of the drawing (those act on
     the pressed signal inside the logic). Every refused press of any stage is recorded on the page and the next H.run throws with it */
  await page.evaluate(() => { const W = window.WORLD; if (!W || W.__rf) return; W.__rf = []; for (const k of ['dpress', 'dset']) { const f = W[k];
    W[k] = (nm, row, v) => { const r = f(nm, row, v); if (r === false) W.__rf.push(k + ' ' + nm + ' row ' + (+row + 1) + (W.on && W.live ? '' : ' (world not running)')); return r; }; } });
  /* MACHINE GUARD (coordinator 2026-12-27, after the Cold piece 2 "pass" with BFWP A tripped): a running machine (live runs; headless only with MGUARD=1) (a DITL drawing with a
     RUNNING output) that stops without an operator STOP press fails the run at that minute, with the TRIP / first-out rows of its drawing.
     The STOP presses of the operator (any WORLD.dpress of a row named STOP, the faceplate click goes the same way) are recorded on the page */
  await page.evaluate(() => { const W = window.WORLD; if (!W || W.__mg) return; W.__mg = { ostop: new Set(), prev: null, list: null };
    const f = W.dpress; W.dpress = (nm, row, v) => { try { const a = S.sheets.concat(W.inst || []).find(x => x.name === nm || x.name.endsWith(nm)); const i = a && DUI.rowInfo(a, +row);
      if (a && i && /\bSTOP\b/.test(i.svc || '')) W.__mg.ostop.add(a.name); } catch (e) {} return f(nm, row, v); }; });
  const mguard = async () => { const r = await page.evaluate(() => { const W = window.WORLD, M = W && W.__mg; if (!M || !W.on) return {};
      const all = S.sheets.concat(W.inst || []).filter(a => /DITL-/.test(a.name));
      if (!M.list) M.list = all.filter(a => { try { return LS_OP.runOut(a.name) != null; } catch (e) { return false; } }).map(a => a.name);
      const now = {}; for (const n of M.list) { try { now[n] = LS_OP.runOut(n); } catch (e) { now[n] = null; } }
      /* a machine in its drawing's AUTO (SEQUENCE) mode stopped by that sequence is not a trip (the bottom ash screw coolers DITL-21A cycle
         on the furnace DP band: AUTO SEQUENCE MODE SELECTED, AUTO SEQUENCE STOP COMMAND): logged on the page, not failed */
      const auto = a => { try { for (let i = 0; i < 70; i++) { const x = DUI.rowInfo(a, i); if (x && /AUTO (SEQUENCE )?(MODE )?SELECTED/.test(x.svc || '') && DUI.rowVal(a, i) === 1) return true; } } catch (e) {} return false; };
      const out = []; M.auto = M.auto || []; if (M.prev) for (const n of M.list) if (M.prev[n] === 1 && now[n] === 0 && !M.ostop.has(n)) { const a = all.find(x => x.name === n); let fo = [];
        if (auto(a)) { M.auto.push(n + ' stopped by its AUTO sequence at plant ' + (AN.unit.t / 60).toFixed(1) + ' min'); continue; }
        try { fo = (DUI.outs(a) || []).filter(o => /TRIP|FIRST|INTERLOCK/.test(o.name) && DUI.outVal(a, o.row) === 1).map(o => o.name); for (let i = 0; i < 70; i++) { const x = DUI.rowInfo(a, i); if (x && /TRIP|INTERLOCK|> ?\d|LL\b|LOW/.test(x.svc || '') && DUI.rowVal(a, i) === 1) fo.push('row ' + (i + 1) + ' ' + x.svc); } } catch (e) {}
        try { const m = /DITL-(\d+)[A-Z]?(?: #B)?$/.exec(n); if (m) for (const b of all.filter(x => x !== a && new RegExp('DITL-' + m[1] + '[A-Z]$').test(x.name))) for (let i = 0; i < 70; i++) { const x = DUI.rowInfo(b, i); if (x && /TRIP COMMAND|> ?\d/.test(x.svc || '') && DUI.rowVal(b, i) === 1) fo.push(b.name.replace(/^\(\w+\)\s*/, '') + ' row ' + (i + 1) + ' ' + x.svc); } } catch (e) {}
        out.push(n + ' stopped without an operator STOP at plant ' + (AN.unit.t / 60).toFixed(1) + ' min' + (fo.length ? ': ' + fo.slice(0, 8).join('; ') : '')); }
      for (const n of M.list) if (now[n] === 0) M.ostop.delete(n); M.prev = now; return { out, auto: M.auto.splice(0) }; });
    for (const x of r.auto || []) console.log('machine guard: ' + x);
    if (r.out && r.out.length) throw new Error('MACHINE TRIP: ' + r.out.join(' | ')); };
  const refused = async () => { const r = await page.evaluate(() => (window.WORLD && WORLD.__rf ? WORLD.__rf.splice(0) : [])); if (r.length) throw new Error('PRESS REFUSED by the app: ' + r.join('; ')); };
  const run = async s => { await refused(); const r = await (LV ? ((simT += s) > 7200 && spNo('a run of more than 2 h plant time'), LV.wait(s)) : run0(s)); await refused(); if (LV ? process.env.MGUARD !== '0' : process.env.MGUARD === '1') await mguard(); return r; };
  /* a step that has no on-screen path (coordinator 2026-12-24: JS is read-only in a live test): headless it just runs; LIVE it is
     logged and counted, and the run STOPS unless LIVE_ALLOW_JS=1 (then the report says "clicks, with N steps by JS") */
  const jsSteps = [];
  const js = async (what, f) => { if (LV) { jsSteps.push(what); await LV.log('JS STEP (no on-screen path):', what);
      if (process.env.LIVE_ALLOW_JS !== '1') throw new Error('live run: a step by JS, not by the screen: ' + what + ' (LIVE_ALLOW_JS=1 runs on and counts it)'); }
    return f(); };
  if (LV) process.on('exit', () => { const n = jsSteps.length + (LV.noPath ? LV.noPath.length : 0); console.log('LIVE SUMMARY: clicks, with ' + n + ' steps by JS or without an on-screen path' + (n ? ': ' + [...new Set(jsSteps.concat(LV.noPath || []))].join(' ; ') : '')); });
  const T = (f, ...a) => (LV ? LV.T(f, ...a) : page.evaluate(([f, a]) => ((WORLD.live = true), TOP[f](...a)), [f, a]));
 /* the furnace bottom drains V-BD1005 ~ V-BD1021: the field faceplate has CLOSE / 10 / 25 / 50 % (hx-sys-ms.js LHD), so LIVE takes the
    nearest of them */
  let lhdQ = null;
  const lhd = async o => { if (!LV) return page.evaluate(o => AN.field('lhd', o), o);
   const q = [0, 10, 25, 50].filter(b => b <= o).pop() /* the step at or below the wanted opening: the nearest (1 -> 0, 5 -> 10 %) opened 10 % at 112 kg/cm2 and the click to CLOSE came 4 plant min later, drum +146 -> -422 mm, L.L. MFT (Hot live stage 2 2026-12-25) */; if (q === lhdQ) return; lhdQ = q;
   const sel = '#plantws [data-open][aria-label*="bottom drains" i]';
   if (!(await LV.where(sel))) await LV.pageTo('Drum and superheaters').catch(() => {}); /* hx-page-boiler-steam.js title */
   if (!(await LV.where(sel)) || !(await LV.click(sel, '', 'bottom drains'))) return js('bottom drains ' + q + ' %', () => page.evaluate(o => AN.field('lhd', o), q));
   await page.waitForTimeout(800); const lab = q ? q + ' %' : 'CLOSE';
   if (!(await LV.click('#fpop button,#fpop2 button,.fpo-box button,#plfp button', '^' + lab + '$', 'drains ' + lab))) return js('bottom drains ' + lab, () => page.evaluate(o => AN.field('lhd', o), q));
   await page.waitForTimeout(400); for (const w of ['^EXECUTE$', '^OK$', '^Yes$']) if (await LV.where('button', w)) { await LV.click('button', w, 'confirm'); break; }
   await LV.log('field: bottom drains', lab); await LV.closeAny?.(); };
  /* a DITL push button row by its service name (re), its field REMOTE selectors first (the rows "... REMOTE (MODE) SELECTED" not yet
     made). LIVE: each by its faceplate button (REMOTE, then the push button); headless: the same rows in the page */
  const ditl = async (d, re) => { const [rr, pr] = await page.evaluate(([d, re]) => { const sd = S.sheets.concat(WORLD.inst || []).find(z => z.name.endsWith(d)); const v = r => String((DUI.rowInfo(sd, r) || {}).svc || ''), R = [];
      for (let r = 0; r < 30; r++) if (/REMOTE( MODE)? SELECTED|REMOTE$/.test(v(r)) && !DUI.rowVal(sd, r)) R.push(r); let P = -1; for (let r = 0; r < 30; r++) if (new RegExp(re).test(v(r))) { P = r; break; } return [R, P]; }, [d, re]);
    if (LV) { for (const r of rr) await LV.press(d, r, 'REMOTE'); return pr < 0 ? 'none' : pr + ' ' + (await LV.press(d, pr)); }
    /* WORLD.live first, as press() below: between two H.run the scan job is idle and clears it (world.js scanJob), and WORLD.dpress refuses a
       press then (dock-eng.js live()). The Cold stage 3 opened MV-MS1391 this way at minute 11: refused, the turbine had no main steam
       (only the warming bypass MV-MS1392) and the ATS acceleration stalled at 40 rpm (YUI 2026-12-25) */
    return page.evaluate(([d, rr, pr]) => { WORLD.live = true; const sd = S.sheets.concat(WORLD.inst || []).find(z => z.name.endsWith(d)); for (const r of rr) LS_OP.fieldRow(sd.name, r, true, 'REMOTE'); return pr < 0 ? 'none' : pr + ' ' + WORLD.dpress(sd.name, pr); }, [d, rr, pr]); };
  /* a TCS command (AN.turbine): the push button of its page in LIVE */
  const tcs = (cmd, arg) => (LV ? LV.tcs(cmd, arg) : page.evaluate(([c, a]) => AN.turbine(c, a), [cmd, arg]));
  const press = (sh, i) => LV ? LV.press(sh, i) : page.evaluate(([sh, i]) => { WORLD.live = true; const a = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith(sh)); return WORLD.dpress(a.name, i); }, [sh, i]);
  const outs = (sh, re) => page.evaluate(([sh, re]) => { const a = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith(sh)); return (DUI.outs(a) || []).filter(o => !re || new RegExp(re).test(o.name)).map(o => o.name.replace(/Output row (\d+) · /, 'r$1 ') + '=' + DUI.outVal(a, o.row)).join(' | '); }, [sh, re || '']);
  const ins = sh => page.evaluate(sh => { const a = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith(sh)); return a.rows.map((r, i) => { let n = ''; try { n = DREAD.inName(a, i); } catch (e) {} return /·/.test(n) ? i + ':' + n.replace(/Input row \d+ · /, '').slice(0, 50) + '=' + DUI.rowVal(a, i) : null; }).filter(Boolean).join(' | '); }, sh);
  const g = t => page.evaluate(t => { try { const f = LS_LIVE.fp(t); return t + ' ' + (+LS_LIVE.pvOf(f)).toFixed(1) + '/' + (+LS_LIVE.svOf(f)).toFixed(1) + '/' + (+LS_LIVE.mvOf(f)).toFixed(1) + LS_LIVE.modeOf(f); } catch (e) { return t + ' ?'; } }, t);
  const st = () => page.evaluate(() => { const U = AN.unit; return `t ${(U.t / 60).toFixed(0)}min Tb ${U.Tb.toFixed(0)} Pd ${U.Pd.toFixed(1)} Pms ${U.Pms.toFixed(1)} Qs ${U.Qs.toFixed(0)} ms ${U.ms.toFixed(0)} oil ${(U.oilF || 0).toFixed(2)} Fc ${U.Fc.toFixed(1)} MW ${U.MW.toFixed(1)} tb ${U.tb.st} rpm ${U.tb.rpm.toFixed(0)} vac ${(+U.vac).toFixed(2)}`; });
  /* live test (Part 3 from save points, 2026-12-20): SHOT=<dir> shows the operator overview and takes a picture at the start and at every
     save of a stage, so a stage run is also its before / after evidence */
  const shotDir = process.env.SHOT, shot = async n => { if (!shotDir) return; await page.evaluate(() => { const s = document.getElementById('scstart'); if (s) s.remove(); if (window.lsShellC && lsShellC.showOv) lsShellC.showOv(); });
    await page.waitForTimeout(1200); await page.screenshot({ path: require('path').join(shotDir, n + '.png') }); };
  const save = f => page.evaluate(() => ({ kf: AN.engState.capture(), kd: ditlCapture(), ver: '' })).then(o => fs.writeFileSync(f, JSON.stringify(o))).then(() => shot(require('path').basename(f, '.json')));
  /* OPERATOR_GUIDE 2.6 (PR-OPE-5002): with coal in and bed > 750 C (start of retract at 700, all out above 750), the start-up burners go
     out one by one, order A, D, B, C: "OFF" P.B. on DITL-09 (row 10, M.0119 / M.1719 / M.0219 / M.1619). The burner shutdown sequence
     closes the oil valves and purges the gun. One every 5 min (call once a minute with the minute). Returns a log text or ''. */
  let bOff = -99;
  const burnersOut = async m => { if (m - bOff < 5) return ''; const tb = await page.evaluate(() => AN.unit.Tb); if (tb <= 750) return '';
    const inS = []; for (const b of ['A', 'D', 'B', 'C']) { const sfx = b === 'A' ? '' : ' #' + b;
      const on = await page.evaluate(sfx => { const x = S.sheets.concat(WORLD.inst || []).find(z => z.name.endsWith('DITL-10' + sfx)); for (let i = 0; i < 30; i++) { let n = ''; try { n = DREAD.inName(x, i); } catch (e) {} if (/BURNER . IN SERVICE/.test(n)) return DUI.rowVal(x, i) ? 1 : 0; } return 0; }, sfx);
      if (on) inS.push([b, sfx]); }
    if (!inS.length) return '';
    /* the last burner: with all oil valves closed, PRIMARY AIR FLOW L.L. (ABC-007 n72 < 200 T/H, TON 5 s, M.3131 -> DITL-03F row 17) is an MFT.
       PA (FICFA1071) is raised first to > 230 T/H (above the 220 T/H LOW alarm, M.3130), +2 % a minute (2026-12-04: PA 187 T/H, MFT) */
    if (inS.length === 1) { const pa = await g('FICFA1071'); const pv = parseFloat(pa.split(' ')[1]); if (!(pv > 230)) { const mv = parseFloat(pa.split('/')[2]) || 0; if (/MAN/.test(pa)) await T('man', 'FICFA1071', mv + 2); return 'PA first: ' + pa; } }
    const [b, sfx] = inS[0]; bOff = m; return 'burner ' + b + ' OFF P.B. ' + (await press('DITL-09' + sfx, 10)) + ', bed ' + tb.toFixed(0) + ' C'; };
  /* the boiler trip causes that stand now (the SER outputs of the MFT sheets DITL-03B ~ 03H): the first-out panel keeps the first cause
     only, so after a restart from a trip it still shows the TURBINE TRIP of that trip while the turbine stays tripped */
  const why = () => page.evaluate(() => { const r = []; for (const a of S.sheets.concat(WORLD.inst || [])) { if (!/DITL-03[B-H]$/.test(a.name)) continue;
    for (const q of DUI.outs(a) || []) if (/SER|IRP/.test(q.name) && DUI.outVal(a, q.row) === 1) r.push(a.name.replace(/^.*?(DITL)/, '$1') + ' ' + q.name.replace(/^Output row \d+ · /, '')); } return r.join(', ') || 'none standing'; });
  /* burners C and D ON P.B. (DITL-09 #C / #D row 8) only when the burner is not yet IN SERVICE (DITL-10): Warm / Hot restarts light all
     four in w1-warm-hot-light-off.cjs */
  const lightCD = async () => { for (const m of ['#C', '#D']) if (await page.evaluate(m => { const a = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith('DITL-10 ' + m)); const o = a && (DUI.outs(a) || []).find(q => /BURNER . IN SERVICE/.test(q.name)); return !(o && DUI.outVal(a, o.row) === 1); }, m)) { await press('DITL-09 ' + m, 8); await run(90); } };
  /* hotwell guard (Hot restart 2026-12-04): after the trip the hotwell stands low; condensate pump A with the deaerator level valve
     LICCD1104 in AUTO at 100 % empties it to LSLL-CD1110 (M.3211) and the pump stops (DITL-61A), then the deaerator empties into the
     boiler. The operator throttles LICCD1104 by hand while the hotwell falls below -100 mm (5 % a step, not under 10 %) and gives it
     back to AUTO above 0 mm; the make-up (LCV-MU1110 AUTO, MV-MU1001 open) fills the hotwell */
  const hwGuard = async () => { const [hw, mv, md] = await page.evaluate(() => [AN_CYC.levels().hw, +LS_LIVE.mvOf(LS_LIVE.fp('LICCD1104')), LS_LIVE.modeOf(LS_LIVE.fp('LICCD1104'))]);
    if (hw < -100 && mv > 10) await T('man', 'LICCD1104', Math.max(10, mv - 5)); else if (hw > 0 && /MAN/.test(md)) await T('auto', 'LICCD1104');
    /* Cold run 2026-12-05: in stage 2 the hotwell fell to -281 mm, LSLL-CD1110 stopped both condensate pumps (DITL-61A / #B STOPPED),
       the deaerator emptied to -2041 mm and the boiler feed pump lost suction in stage 3. Operator: once the hotwell is back above 0 mm,
       restart condensate pump A (REMOTE, DITL-61A start), one try per 12 guard calls (~2 min) */
    if (hw > 0 && !(await page.evaluate(() => LS_OP.runOut('DITL-61A'))) && !(await page.evaluate(() => LS_OP.runOut('DITL-61A #B')))) {
      if (!(cepN-- > 0)) { cepN = 12; await (LV ? LV.press('DITL-61A', null, 'REMOTE') : page.evaluate(() => ((WORLD.live = true), LS_OP.dremote('DITL-61A', 'CEP A')))); await run(3); await T('motor', 'DITL-61A', true); console.log('CEP A restart', await page.evaluate(() => LS_OP.runOut('DITL-61A'))); } }
    /* the make-up bypass MV-MU1001 (DITL-60, opened for the blow-off in stage 2 / W1) stays open after the bypass is in: the hotwell then
       rises past HIGH-HIGH (LT-CD1110 300 mm, alarm list PD-016) with LICCD1110A at 0 % and the spill LICCD1110B at 100 % (Hot 150 MW save
       2026-12-20: 351 mm). Operator: CLOSE P.B. (row 11, M.0381) above the HIGH alarm 150 mm, OPEN P.B. (row 2, M.0380) below LOW -150 mm */
    { const o = await outs('DITL-60', 'FULLY (OPEN|CLOSED) · CRT'), op = /FULLY OPEN · CRT=1/.test(o), cl = /FULLY CLOSED · CRT=1/.test(o);
      if (hw > 150 && op) console.log('MV-MU1001 CLOSE P.B. at hotwell', hw.toFixed(0), await press('DITL-60', 11));
      else if (hw < -150 && cl) console.log('MV-MU1001 OPEN P.B. at hotwell', hw.toFixed(0), LV ? await ditl('DITL-60', 'OPEN PB$') : await press('DITL-60', 2)); } /* LIVE: REMOTE first, its faceplate offers OPEN only in REMOTE (live stage 2 2026-12-24) */
    await airGuard(); await solids(); await dfGuard(); await onLoad(); await htrGuard(); await backGuard(); await mspGuard(); };
  /* the on-load line-up (KANA 2026-12-23, lineup150.cjs): once on load (> 40 MW, coal in), the selectors to REMOTE, the MOV AUTO push
     buttons, the TCS standby oil pumps to AUTO, the oil purifier and six ABC stations to AUTO that the chain never put in */
  let luDone = 0;
  const onLoad = async () => { if (luDone) return;
    if (!(await page.evaluate(() => (AN.unit.MW || 0) > 40 && (AN.unit.Fc || 0) > 5))) return;
    luDone = 1;
    let r;
    if (!LV) r = await page.evaluate(([L, f]) => (0, eval)('(' + f + ')')(L), [LINEUP, lineup150.toString()]);
    else { /* live: the plan of the same function (dry), each step by its screen path in that order */
      const plan = await page.evaluate(([L, f]) => { const d = []; (0, eval)('(' + f + ')')(L, d); return d; }, [LINEUP, lineup150.toString()]);
      r = [];
      for (const q of plan) {
        const x = q.k === 'tcs' ? await LV.machKey(q.v, 'AUTO') : q.k === 'chem' ? await LV.machKey(q.v, 'START') : q.k === 'sw' ? await LV.fieldValve(q.v, q.x) : await LV.press(q.sh, q.r, q.act);
        r.push((q.sh ? q.sh + ' r' + (q.r + 1) : q.k + ' ' + q.v) + ' ' + (q.act || '') + (x ? ' ' + x : ''));
        if (q.act === 'START' || q.act === 'MAN') await run(1); } }
    for (const t of LINEUP.abc) await (LINEUP.abcSv && LINEUP.abcSv[t] ? T('auto', t, OVv(LINEUP.abcSv[t])) : T('auto', t));
    console.log('on-load line-up: ' + r.join(', ') + ', AUTO ' + LINEUP.abc.join(' / ')); };
  /* No.1 LP heater into service once on load (lineup150.cjs LINEUP.reinstate, KANA 2026-12-24): one REINSTATE HTR #1 press a guard round
     while its inlet / outlet MOV is FULLY CLOSED or its bypass FULLY OPEN (the sheets open it in steps) */
  const htrGuard = async () => { if (!luDone) return;
    const [r, plan] = await page.evaluate(([L, f, lv]) => { const d = lv ? [] : null; const r = (0, eval)('(' + f + ')')(L, d); return [r, d]; }, [LINEUP, reinstate.toString(), !!LV]);
    if (LV) for (const q of plan) await LV.press(q.sh, q.r); /* LIVE: the REINSTATE push button on its faceplate */
    if (r.length) console.log('heater line-up: ' + r.join(', ')); };
  /* the stations a sheet forced to MANUAL at low load or at the trip (lineup150.cjs LINEUP.back, KANA 2026-12-23): above 220 T/H main
     steam, a station still MANUAL goes to A (a station whose force is still on stays MANUAL: the faceplate A is refused), then R where
     the drawn set point comes through the REMOTE leg. Every 6th guard round */
  let bkN = 0;
  const backGuard = async () => { if (bkN-- > 0) return; bkN = 6;
    if (!(await page.evaluate(() => +AN.unit.ms > 220))) return;
    for (const t of LINEUP.back) { const [md, pv, sv] = await page.evaluate(t => { const f = LS_LIVE.fp(t); return [LS_LIVE.modeOf(f), +LS_LIVE.pvOf(f), +LS_LIVE.svOf(f)]; }, t);
      /* A only with the PV at its SV (OPERATOR_GUIDE 5.11 "AICFG112 A ... kapag malapit sa SV ang O2"): the guard pressed the O2 trim A at
         O2 11 % against its SV 3.5 at 68 MW (Cold stage 5, 2026-12-24) */
      if (md === 'MAN' && Math.abs(pv - sv) <= Math.max(0.5, 0.02 * Math.abs(sv))) { await T('auto', t); console.log('back to AUTO:', await g(t)); } }
    /* through T: the live run presses R by the mouse (the page of the station has no TOP; live line-up from cold 2026-12-24 stopped here) */
    for (const t of LINEUP.backRem) if ((await page.evaluate(t => LS_LIVE.modeOf(LS_LIVE.fp(t)), t)) === 'AUTO') await T('rem', t); };
  /* the main steam pressure set point (KANA 2026-12-23, tools/model/msp-sv.cjs, the one place for every test operator): once PIC-COBM is
     in AUTO, the operator moves its SV to the HB pressure at the MSVs + the line drop of the load (126.58 at 150 MW, 125.56 at 90 MW) at
     2.1 kg/cm2 a minute, up or down, on every guard round (the load ramps too). Before: the Cold operator held SV 123, no design source */
  let mspT = null;
  const mspGuard = async () => {
    const [md, sv, mw, drop, pv] = await page.evaluate(d => { const f = LS_LIVE.fp('PIC-COBM'); return [LS_LIVE.modeOf(f), +LS_LIVE.svOf(f), +AN.unit.MW, (0, eval)(d), +LS_LIVE.pvOf(f)]; }, MSP.DROP_JS);
    if (md !== 'AUTO' || !isFinite(sv)) { mspT = null; return; }
    const g = MSP.goal(mw, drop), dt = mspT == null ? 0 : Math.min(1, (simT - mspT) / 60); mspT = simT; /* at most one minute of slide a round (a long guard step in between, e.g. the draft changeover, is no step of the SV) */
    const nx = MSP.next(sv, g, dt, isFinite(pv) ? pv : sv); /* rising: at most MSP.LEAD above the pressure (AOI 2026-12-24: uncapped, 123 -> 126.6 at 2.1 a minute took the coal to 99.8 T/H and both masters to MANUAL) */
    if (Math.abs(nx - sv) > 1e-3) await T('auto', 'PIC-COBM', nx); /* through T: by the mouse in a live run */ };
  /* furnace draft HYDRAULIC CONTROL select (ABC-008 M.0200 / M.0202): NOT scripted yet, findings 2026-12-24 in
     docs/versions/updates/phase14-kana-typed-numbers-audit-2026-12-24.md section 1 */
  let cepN = 0;
  /* seawater debris filters (KANA 2026-12-23): the S-1502 / S-1504 panels of DITL-39 start NOT IN OPERATION after a Cold start and drop out
     with no seawater pump running (03b-sim.js FD, row 1 ANY SEAWATER PUMP RUNNING), so with the pumps back the filters never backwashed: the
     Warm / Hot saves made from this chain carried dirt 3.5 / 1.4 (DP 2138 / 1190 mmH2O against the 800 flush point, O&M L18-4 p36 7.4).
     Operator: with a seawater pump running and a panel not in operation (output row 3 / 14), REMOTE AUTO START P.B. (row 8 M.0790 / row 19
     M.0792); the panel PLC then flushes on DP high 30 s or the 4 h cycle timer by itself */
  let dfN = 0;
  const dfGuard = async () => { if (dfN-- > 0) return; dfN = 6;
    const st = await page.evaluate(() => { const a = S.sheets.find(x => /DITL-39$/.test(x.name)), o = (WORLD.out && WORLD.out[a.name]) || new Set(); return [o.has(0), o.has(3), o.has(14)]; });
    if (!st[0]) return;
    if (!st[1]) console.log('S-1502 debris filter REMOTE AUTO START', await press('DITL-39', 7));
    if (!st[2]) console.log('S-1504 debris filter REMOTE AUTO START', await press('DITL-39', 18)); };
  /* bed solids line-up (Phase 14, YUI 2026-12-22, Cold 150 MW bed 913 C): after a Cold start the bed holds the initial charge 100 t
     (cfb.js AN_BI tCold, T9 p3) against the design 194 t (FHI P2S7 Fig 9, overall furnace DP 1630 mmH2O); with half the solids the bed
     gives less heat to the walls (cfb.js bedK) and stood at 913 C at 150 MW. The chain never lined up the solids systems. Once on load
     (> 40 MW, coal in) the operator: ash removal line (DITL-BA61 B.A RESET, two-way CLOSE, vent fan, vibrating screen, screw conveyor,
     elevator, chain), the four bottom ash screw coolers to REMOTE at the field and the AUTO SEQUENCE (DITL-21C row 7: the logic starts
     them on the furnace DP), limestone isolating valves OPEN (DITL-LS212 M.184C), rotofeeder START (DITL-LS110), FILL CYCLE START
     (DITL-LS10, after the oil burners are out) and the SO2 control AICFG10571 to AUTO, the sand vent fan, system and isolating valves ON and START (DITL-774 / 776 /
     771). Sand runs while the overall furnace DP (DPICFG108 PV) is under its set point and stops above it (DITL-771 row 3 STOP).
     Probe from cold-150mw-fresh: bed 913 -> 899.7 C after 5.5 h of sand (inventory 109 -> 152 t) */
  let solN = 0, solOn = 0, sandOn = 0, lmN = 0;
  const solids = async () => { if (solN-- > 0) return; solN = 6;
    if (!(await page.evaluate(() => (AN.unit.MW || 0) > 40 && (AN.unit.Fc || 0) > 5))) return;
    if (!solOn) { solOn = 1;
      for (const r of [16, 7, 12, 10, 4, 2, 0]) { await press('DITL-BA61', r); await run(20); }
      const FR = [];
      for (const x of ['', ' #B', ' #C', ' #D']) FR.push(['DITL-21A' + x, 5], ['DITL-21A' + x, 20], ['DITL-21B' + x, 2]);
      for (const r of [0, 2, 4, 6]) FR.push(['DITL-21C', r]);
      /* live: each field REMOTE switch by the REMOTE button of its faceplate (only the ones not yet made) */
      if (LV) { for (const [sh, r] of FR) if (!(await page.evaluate(([sh, r]) => !!DUI.rowVal(S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith(sh)), r), [sh, r]))) await LV.press(sh, r, 'REMOTE'); }
      else await page.evaluate(FR => { for (const [sh, r] of FR) LS_OP.fieldRow(sh, r, 1, 'REMOTE'); }, FR);
      /* a later stage starts from a lined-up save: the switches that toggle are pressed only when not yet made */
      await run(20); if (!/r4 [^|]*USED AUTO SEQUENCE=1/.test(await outs('DITL-21C', 'USED AUTO SEQUENCE'))) { await press('DITL-21C', 7); await run(30); }
      if (/11:M\.183E[^|]*=0/.test(await ins('DITL-LS10'))) { await press('DITL-LS212', 9); await run(60); } await T('auto', 'AICFG10571');
      if (/1:-M\.0881 SYSTEM READY=0/.test(await ins('DITL-771'))) { await press('DITL-776', 2); await run(20); } /* the isolating valves OPEN on their faceplate gives ROUTE OK and SYSTEM READY;
       the silo vent fan comes with the system START (probe 2026-12-24 at 150 MW: no silo toggle switch, DITL-774 rows 6 / 7 and DITL-776 row 4,
       is needed; they have no address and no screen; sand supply is unlimited in the model) */
      console.log('solids line-up:', await g('AICFG10571'), '|', (await outs('DITL-21C', 'USED AUTO SEQUENCE')).split(' | ').filter(x => /^r4 /.test(x)).join('')); }
    /* the rotofeeder start is refused while an oil burner is in (DITL-LS110 M.1829 ANY OIL BNR IN SERVICE): tried again each round */
    if (!(lmN-- > 0) && !/RUNNING=1/.test(await outs('DITL-LS10', 'SYSTEM RUNNING'))) { lmN = 5; await press('DITL-LS110', 7); await run(10); await press('DITL-LS10', 2); await run(10);
      if (/RUNNING=1/.test(await outs('DITL-LS10', 'SYSTEM RUNNING'))) console.log('limestone system RUNNING', await g('AICFG10571')); }
    /* AOI 2026-12-25 (coordinator, rule 0): the sand stops at the DPICFG108 set point, one rule for every load (was 1630, the MCR value, at all loads) */
    const dps = String(await g('DPICFG108')).split(' ')[1].split('/'), dp = parseFloat(dps[0]), dsv = parseFloat(dps[1]);
    if (!isFinite(dsv)) return;
    if (!sandOn && dp < dsv) { sandOn = 1; console.log('sand START at furnace DP', dp, await press('DITL-771', 2)); }
    else if (sandOn && dp > dsv) { sandOn = 0; console.log('sand STOP at furnace DP', dp, await press('DITL-771', 3)); } };
  /* air guard (Cold stage 3, 2026-12-05): with the oil burners in service the SA header stood at 200 T/H (FICFA1081 MAN 35 %) and the
     burner air at 13.5 T/H, 1.3 T/H above BURNER x SEC. AIR FLOW < 18.7 % (12.155 T/H, DITL-14 row 21 M.3128, the burner SHUTDOWN
     COMMAND); a small dip shut burner A, and with PA 187 T/H < 200 (ABC-007 M.3131) the loss of the oil was an MFT. The operator keeps
     the SA header above 230 T/H (burner ignition air 14.36 T/H needs the header at its design 213 T/H, M&S 1612 13-4-73; same rule as
     the Warm / Hot light-off) and the PA above 230 T/H (over the 220 T/H LOW alarm M.3130) while any oil burner is in: +2 % a step
     on a MAN station, a station in AUTO is left to its loop.
     Phase 14 (YUI 2026-12-12, Hot restart): the PA part only once coal is in. PRIMARY AIR FLOW L.L. (M.3131, DITL-03F) trips the boiler
     only when the oil goes out (Cold stage 3 above; Hot light-off 2026-12-11 with PA 84 T/H on four oil burners: no MFT), and
     OPERATOR_GUIDE 1.3 says after the light-off "bawasan ang hangin sa minimum". With PA held at 230 T/H on oil alone the bed of
     the Hot restart stood at 651 C (oil 8 T/H, 100 min) and never reached the 700 C coal permit; with PA at its purge setting it reached
     709 C in 22 min (hot-815 save, same code) */
  const airGuard = async () => { const [oil, coal] = await page.evaluate(() => [(AN.unit.oilF || 0) > 0.01, (AN.unit.Fc || 0) > 0.1]); if (!oil) return;
    for (const t of coal ? ['FICFA1081', 'FICFA1071'] : ['FICFA1081']) { const s = await g(t), pv = parseFloat(s.split(' ')[1]), mv = parseFloat(s.split('/')[2]) || 0;
      if (/MAN/.test(s) && pv < 230 && mv < 80) await T('man', t, Math.min(80, mv + 2)); } };
  /* LIVE keeps its own 1920 x 1080 screen: live.cjs clicks by that size (r7 / r8 2026-12-24: the page shrank to 1600 x 900 here, so
     the page list below y 900 and the Plant menu were off the screen while the click tool took them as visible) */
  if (shotDir) { if (!LV) await page.setViewportSize({ width: 1600, height: 900 }); await shot('start-' + require('path').basename(String(sp), '.json')); }
  /* hold judge (coordinator 2026-12-24, after a Hot 150 MW hold passed with the masters dropped to MANUAL at minute 2): the masters and the
     main stations in their load-hold mode, read every minute of a hold. A master in MANUAL is not a failure while the drawing's
     back-up command holds it there: BU-CMD M.2013 (ABC-001C: steam flow < 220 T/H, HP bypass or blow-off open, turbine trip),
     CLAUDE.md 10. Returns the stations out of their mode, '' when all are in it */
  const HOLD_MODE = { 'PIC-COBM': 'AUTO', 'HIC-BM': 'AUTO', 'EIC-TM': 'AUTO', 'FIC-CM': 'REM', 'HS-COAL': 'REM', FICFA1071: 'REM', FICFA1081: 'REM', FICFW1007: 'REM', LICBR1001: 'AUTO' },
    /* HS-COAL too: its force manual M.2020 (ABC-004A OR) takes "BOILER PRESSURE CONTROL IN MANUAL" (PIC-COBM.MAN), so the coal master
       goes MANUAL with the boiler master (checked 12-24: M on PIC-COBM puts HS-COAL in MANUAL at once) */
    BU_HELD = ['PIC-COBM', 'HIC-BM', 'EIC-TM', 'HS-COAL'];
  const holdModes = async () => {
    const bu = await page.evaluate(() => { for (const sh of AN.sheets) { if (sh.name !== 'ABC-001C' || !sh.S) continue; const T = sh.S; for (const n in T.lab) if (T.lab[n] && String(T.lab[n].t).trim() === 'M.2013') return +T.rt.v[n] > 0.5; } return false; });
    const bad = [];
    for (const [t, w] of Object.entries(HOLD_MODE)) { const md = String(await g(t)).replace(/.*\d/, ''); if (!md.includes(w) && !(bu && BU_HELD.includes(t))) bad.push(t + ' ' + md.trim()); }
    return bad.join(', ');
  };
  /* the main feedwater valve by hand before the roll (stage 3 rule, OPERATOR_GUIDE 7.4, moved here 2026-12-25 so stage 2 uses it too: Hot
     live stage 2, the HP bypass at 110 kg/cm2 took ~136 T/H of steam against ~135 T/H through the start-up valve at 100 %, drum -253 mm at
     the save and L.L. MFT 7 min later). Feed = the steam made, less 0.5 T/H per mm of level and 1.5 T/H per mm a minute of rise, at most
     +-2 % a minute, +-5 % beyond 100 mm, on LICBR1001A MAN (its output is FICFW1007's) from 20 T/H of steam; call once a minute */
  const fwHand = async (Qs, m) => { if (!(Qs > 20)) return; const lv = await page.evaluate(() => +LS_LIVE.pvOf(LS_LIVE.fp('LICBR1001B'))), H = fwHand;
    H.mvA = H.mvA ?? (parseFloat((await g('FICFW1007')).split('/')[2]) || 0);
    const a0 = H.mvA, dl = lv - (H.lA ?? lv); H.lA = lv; const fw = await page.evaluate(() => +LS_LIVE.pvOf(LS_LIVE.fp('FICFW1007'))); const kA = Math.abs(lv) > 100 ? 5 : 2;
    H.mvA = Math.max(0, Math.min(100, H.mvA + Math.round(Math.max(-kA, Math.min(kA, (Qs - 0.5 * lv - 1.5 * dl - fw) / 15)))));
    if (H.mvA !== a0 || !H.hand) { await T('man', 'LICBR1001A', H.mvA); if (!H.hand) { H.hand = 1; console.log('m' + m, 'main valve by hand', await g('LICBR1001A'), await g('LICBR1001B')); } } };
  return { browser, page, errs, run, T, press, tcs, LV, js, jsSteps, lhd, ditl, outs, ins, g, st, save, burnersOut, why, lightCD, hwGuard, holdModes, fwHand };
};
