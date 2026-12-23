/* Phase 12 Cold to sync (YUI 2026-12-02): browser harness. Loads a save point (AN.engState capture + DITL capture) into dist/*.html, then
   AN.run = false: DITL150.savePut restores AN.run = true and the app clock would free-run between page calls. run(s) steps 0.5 s plant
   steps as fast as the CPU goes (fast forward). Usage of every stage: node <stage>.cjs dist/logic-sim-*.html <save.json> */
// shared browser harness: load a save, expose run/T/outs/state
const fs = require('fs');
const { open } = require('/home/user/ctrl-n-sync/tests/regress/lib.js');
const { LINEUP, lineup150 } = require('./lineup150.cjs');
const MSP = require('/home/user/ctrl-n-sync/tools/model/msp-sv.cjs');
module.exports = async (html, sp) => {
  const { browser, page, errs } = await open(html);
  await page.waitForFunction(() => AN.sheets && AN.sheets.length >= 54 && window.WORLD && WORLD.idx && window.DITL150, null, { timeout: 180000 });
  await page.waitForTimeout(1500);
  /* sp 'cold' = the Cold start button itself (AN.loadStart('cold', true), as tests/regress/idf_cold_start.js), not a save file */
  /* SAVE POINT FIRST (user 2026-12-12, CLAUDE.md): Cold and more than 2 h of plant time need FULL_RUN=1 locally (CI has CI=true) */
  const spOk = !!(process.env.CI || process.env.FULL_RUN === '1'),
    spNo = w => { if (!spOk) throw new Error(w + ' is not allowed locally: start from the nearest save point (CLAUDE.md), or FULL_RUN=1 when the user asked for it'); };
  let simT = 0;
  if (sp === 'cold') spNo('a full Cold start');
  if (sp === 'cold') await page.evaluate(async () => { await AN.ades(); WORLD.set(true); await AN.loadStart('cold', true); AN.run = false; });
  else { const sv = JSON.parse(fs.readFileSync(sp, 'utf8'));
    await page.evaluate(async sv => { AN.run = false; WORLD.set(true); await DITL150.savePut({ kf: sv.kf, kd: sv.kd, ver: sv.ver || '' }); AN.run = false; }, sv); }
  const run = s => ((simT += s) > 7200 && spNo('a run of more than 2 h plant time (' + Math.round(simT / 60) + ' min)'), page.evaluate(async n => { const C = AN.sheets.find(s => s.name === 'ABC-001C'); for (let j = 0; j < n * 2; j++) { WORLD.live = true; AN.stepSet(C, 0.5); WORLD.tick(0.5); if (j % 200 === 199) await new Promise(r => setTimeout(r, 0)); } }, s));
  const T = (f, ...a) => page.evaluate(([f, a]) => ((WORLD.live = true), TOP[f](...a)), [f, a]);
  const press = (sh, i) => page.evaluate(([sh, i]) => { WORLD.live = true; const a = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith(sh)); return WORLD.dpress(a.name, i); }, [sh, i]);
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
      if (!(cepN-- > 0)) { cepN = 12; await page.evaluate(() => ((WORLD.live = true), LS_OP.dremote('DITL-61A', 'CEP A'))); await run(3); await T('motor', 'DITL-61A', true); console.log('CEP A restart', await page.evaluate(() => LS_OP.runOut('DITL-61A'))); } }
    /* the make-up bypass MV-MU1001 (DITL-60, opened for the blow-off in stage 2 / W1) stays open after the bypass is in: the hotwell then
       rises past HIGH-HIGH (LT-CD1110 300 mm, alarm list PD-016) with LICCD1110A at 0 % and the spill LICCD1110B at 100 % (Hot 150 MW save
       2026-12-20: 351 mm). Operator: CLOSE P.B. (row 11, M.0381) above the HIGH alarm 150 mm, OPEN P.B. (row 2, M.0380) below LOW -150 mm */
    { const o = await outs('DITL-60', 'FULLY (OPEN|CLOSED) · CRT'), op = /FULLY OPEN · CRT=1/.test(o), cl = /FULLY CLOSED · CRT=1/.test(o);
      if (hw > 150 && op) console.log('MV-MU1001 CLOSE P.B. at hotwell', hw.toFixed(0), await press('DITL-60', 11));
      else if (hw < -150 && cl) console.log('MV-MU1001 OPEN P.B. at hotwell', hw.toFixed(0), await press('DITL-60', 2)); }
    await airGuard(); await solids(); await dfGuard(); await onLoad(); await backGuard(); await mspGuard(); await draftGuard(); };
  /* the on-load line-up (KANA 2026-12-23, lineup150.cjs): once on load (> 40 MW, coal in), the selectors to REMOTE, the MOV AUTO push
     buttons, the TCS standby oil pumps to AUTO, the oil purifier and six ABC stations to AUTO that the chain never put in */
  let luDone = 0;
  const onLoad = async () => { if (luDone) return;
    if (!(await page.evaluate(() => (AN.unit.MW || 0) > 40 && (AN.unit.Fc || 0) > 5))) return;
    luDone = 1;
    const r = await page.evaluate(([L, f]) => (0, eval)('(' + f + ')')(L), [LINEUP, lineup150.toString()]);
    for (const t of LINEUP.abc) await T('auto', t);
    console.log('on-load line-up: ' + r.join(', ') + ', AUTO ' + LINEUP.abc.join(' / ')); };
  /* the stations a sheet forced to MANUAL at low load or at the trip (lineup150.cjs LINEUP.back, KANA 2026-12-23): above 220 T/H main
     steam, a station still MANUAL goes to A (a station whose force is still on stays MANUAL: the faceplate A is refused), then R where
     the drawn set point comes through the REMOTE leg. Every 6th guard round */
  let bkN = 0;
  const backGuard = async () => { if (bkN-- > 0) return; bkN = 6;
    if (!(await page.evaluate(() => +AN.unit.ms > 220))) return;
    for (const t of LINEUP.back) if ((await page.evaluate(t => LS_LIVE.modeOf(LS_LIVE.fp(t)), t)) === 'MAN') { await T('auto', t); console.log('back to AUTO:', await g(t)); }
    for (const t of LINEUP.backRem) await page.evaluate(t => { if (LS_LIVE.modeOf(LS_LIVE.fp(t)) === 'AUTO') TOP.rem(t); }, t); };
  /* the main steam pressure set point (KANA 2026-12-23, tools/model/msp-sv.cjs, the one place for every test operator): once PIC-COBM is
     in AUTO, the operator moves its SV to the HB pressure at the MSVs + the line drop of the load (126.58 at 150 MW, 125.56 at 90 MW) at
     2.1 kg/cm2 a minute, up or down, on every guard round (the load ramps too). Before: the Cold operator held SV 123, no design source */
  let mspT = null;
  const mspGuard = async () => {
    const [md, sv, mw, drop] = await page.evaluate(d => { const f = LS_LIVE.fp('PIC-COBM'); return [LS_LIVE.modeOf(f), +LS_LIVE.svOf(f), +AN.unit.MW, (0, eval)(d)]; }, MSP.DROP_JS);
    if (md !== 'AUTO' || !isFinite(sv)) { mspT = null; return; }
    const g = MSP.goal(mw, drop), dt = mspT == null ? 0 : Math.min(1, (simT - mspT) / 60); mspT = simT; /* at most one minute of slide a round (a long guard step in between, e.g. the draft changeover, is no step of the SV) */
    const nx = MSP.next(sv, g, dt);
    if (Math.abs(nx - sv) > 1e-3) await page.evaluate(v => ((WORLD.live = true), TOP.auto('PIC-COBM', v)), nx); };
  /* the furnace draft back to the hydraulic coupling (KANA 2026-12-23). ABC-008: flip-flop M.0202 = HYDRAULIC CONTROL (set by the CRT
     push button M.0200 HYDRAULIC CONTROL SELECT, TPS 2 s, ANDed with |damper station - LN13 of the coupling MV| < 1 %), reset by M.0201
     DAMPER CONTROL SELECT. In DAMPER the coupling PICFG108 is forced MANUAL (M.0205 = OR(..., NOT M.0202)); in HYDRAULIC the inlet damper
     follows LN13 (wide open above 14 % coupling) and the coupling holds the furnace. Normal running is HYDRAULIC (OPERATOR_GUIDE 1.2 / 5.11,
     the 150 MW start); the Warm / Hot light-off selects DAMPER for the ID fan start (w1, guide 9.1) and nothing selected HYDRAULIC again, so
     the Warm / Hot 150 / 90 MW saves ran with the coupling MANUAL 70 %. Operator, once on load: damper PICFG108A to MAN, open it 1 % a step
     while the furnace is within -30 ~ -2 mmH2O, the coupling (MAN) trims the furnace to its set point -16 (error / 8 %, at most 2 % a step);
     at 100 % (= LN13 of the coupling) press HYDRAULIC CONTROL, then PICFG108 A. Prototype from the Hot 150 MW save: furnace -48 ~ -1 mmH2O
     (alarm L -65), no trip, PICFG108 AUTO at -16 */
  let drN = 0, drDone = 0;
  const draftGuard = async () => { if (drDone || drN-- > 0) return; drN = 6;
    const x0 = await page.evaluate(() => { const c = CHECK.H(); return { mw: +AN.unit.MW, idf: c.bit('ABC-008', 'M.3304'), sel: c.bit('ABC-008', 'M.0202') }; });
    if (!(x0.mw > 40) || !(x0.idf > 0.5)) return;
    if (x0.sel > 0.5) { drDone = 1; return; }
    const s = () => page.evaluate(() => { const c = CHECK.H(); return { fp: c.FP(), hc: c.mv('ABC-008', 'PICFG108'), dm: c.mv('ABC-008', 'PICFG108A') }; });
    let x = await s(), lo = x.fp, hi = x.fp;
    await T('man', 'PICFG108A', x.dm);
    for (let k = 0; k < 400 && x.dm < 99.5; k++) {
      if (x.fp > -30 && x.fp < -2) await T('man', 'PICFG108A', Math.min(100, x.dm + 1));
      await run(10); x = await s(); lo = Math.min(lo, x.fp); hi = Math.max(hi, x.fp);
      const d = Math.max(-2, Math.min(2, Math.round((x.fp + 16) / 8)));
      if (d) await T('man', 'PICFG108', x.hc + d);
      await run(10); x = await s(); lo = Math.min(lo, x.fp); hi = Math.max(hi, x.fp); }
    await page.evaluate(() => ((WORLD.live = true), CHECK.H().setx('ABC-008', 'M.0200', 1))); await run(3); await page.evaluate(() => CHECK.H().setx('ABC-008', 'M.0200', 0)); await run(2);
    await T('auto', 'PICFG108'); drDone = 1;
    console.log('furnace draft to HYDRAULIC CONTROL:', await g('PICFG108'), '|', await g('PICFG108A'), '| furnace', lo.toFixed(0), '~', hi.toFixed(0), 'mmH2O'); };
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
     771). Sand runs while the overall furnace DP (DPICFG108 PV) is under the design 1630 and stops above it (DITL-771 row 3 STOP).
     Probe from cold-150mw-fresh: bed 913 -> 899.7 C after 5.5 h of sand (inventory 109 -> 152 t) */
  let solN = 0, solOn = 0, sandOn = 0, lmN = 0;
  const solids = async () => { if (solN-- > 0) return; solN = 6;
    if (!(await page.evaluate(() => (AN.unit.MW || 0) > 40 && (AN.unit.Fc || 0) > 5))) return;
    if (!solOn) { solOn = 1;
      for (const r of [16, 7, 12, 10, 4, 2, 0]) { await press('DITL-BA61', r); await run(20); }
      await page.evaluate(() => { for (const x of ['', ' #B', ' #C', ' #D']) { LS_OP.fieldRow('DITL-21A' + x, 5, 1, 'REMOTE'); LS_OP.fieldRow('DITL-21A' + x, 20, 1, 'REMOTE'); LS_OP.fieldRow('DITL-21B' + x, 2, 1, 'REMOTE'); } for (const r of [0, 2, 4, 6]) LS_OP.fieldRow('DITL-21C', r, 1, 'REMOTE'); });
      /* a later stage starts from a lined-up save: the switches that toggle are pressed only when not yet made */
      await run(20); if (!/r4 [^|]*USED AUTO SEQUENCE=1/.test(await outs('DITL-21C', 'USED AUTO SEQUENCE'))) { await press('DITL-21C', 7); await run(30); }
      if (/11:M\.183E[^|]*=0/.test(await ins('DITL-LS10'))) { await press('DITL-LS212', 9); await run(60); } await T('auto', 'AICFG10571');
      if (/1:-M\.0881 SYSTEM READY=0/.test(await ins('DITL-771'))) for (const [sh, r] of [['DITL-774', 5], ['DITL-774', 6], ['DITL-776', 3], ['DITL-776', 2]]) { await press(sh, r); await run(20); }
      console.log('solids line-up:', await g('AICFG10571'), '|', (await outs('DITL-21C', 'USED AUTO SEQUENCE')).split(' | ').filter(x => /^r4 /.test(x)).join('')); }
    /* the rotofeeder start is refused while an oil burner is in (DITL-LS110 M.1829 ANY OIL BNR IN SERVICE): tried again each round */
    if (!(lmN-- > 0) && !/RUNNING=1/.test(await outs('DITL-LS10', 'SYSTEM RUNNING'))) { lmN = 5; await press('DITL-LS110', 7); await run(10); await press('DITL-LS10', 2); await run(10);
      if (/RUNNING=1/.test(await outs('DITL-LS10', 'SYSTEM RUNNING'))) console.log('limestone system RUNNING', await g('AICFG10571')); }
    const dp = parseFloat((await g('DPICFG108')).split(' ')[1]);
    if (!sandOn && dp < 1630) { sandOn = 1; console.log('sand START at furnace DP', dp, await press('DITL-771', 2)); }
    else if (sandOn && dp > 1630) { sandOn = 0; console.log('sand STOP at furnace DP', dp, await press('DITL-771', 3)); } };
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
  if (shotDir) { await page.setViewportSize({ width: 1600, height: 900 }); await shot('start-' + require('path').basename(String(sp), '.json')); }
  return { browser, page, errs, run, T, press, outs, ins, g, st, save, burnersOut, why, lightCD, hwGuard };
};
