/* Stage W1 (Phase 12 Warm / Hot restart, 2026-12-04): from the start-screen save point src/data/stwarm.txt or sthot.txt (a 150 MW trip
   that the physics cooled, bottled up: fans stopped, MFT held) to the state of the Cold chain's c-B.json (start-up burners in service,
   bed > 700 C, coal permit DITL-19 rows 15 / 16), so stages 2 ~ 6 continue from it.
   Operator steps, as tests/regress/idf_cold_start.js (Cold fan start, purge, light-off) and OPERATOR_GUIDE 1.1 ~ 1.5:
   ID / SA / PA fans through DITL-25A / 27A / 26A (field REMOTE, vanes, FA blower A, PAF lube oil pump); the superheater pass flue gas bias
   damper HICHR1002B to >= 60 % SH (DITL-01 row 19, M.0507, a FURNACE PURGE PERMISSIVE input); furnace purge (DITL-02 row 6, 5 min, MFT
   reset); burners A ~ D light-off (DITL-09 row 9 "ON"); oil by the Fig 1 saturation rate. The drum is already at pressure: the MS blow-off
   PICMS1002 holds it (AUTO, its own SV) and the steam goes nowhere else until stage 2 (HP bypass).
   Usage: node w1-warm-hot-light-off.cjs dist/logic-sim-*.html <warm|hot .json, decoded from src/data/st*.txt> <out.json> */
const OV = require('../../../tools/model/operator-values.cjs'); /* typed numbers: one place, source beside each */
(async () => { const H = await require('./base.cjs')(process.argv[2], process.argv[3]);
 const out = process.argv[4] || 'w-B.json', P = H.page;
 const rows = (sh, L) => P.evaluate(([sh, L]) => { const s = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith(sh)); return L.map(n => +DUI.rowVal(s, n - 1)).join(''); }, [sh, L]);
 const dOut = (sh, re) => P.evaluate(([sh, re]) => { const a = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith(sh)), o = (DUI.outs(a) || []).find(q => new RegExp(re).test(q.name)); return o ? DUI.outVal(a, o.row) : null; }, [sh, re]);
 const runO = d => P.evaluate(d => LS_OP.runOut(d), d);
 const miss = d => P.evaluate(d => ((WORLD.live = true), (LS_OP.interlock(d).miss || []).map(m => m.no + ' ' + m.svc)), d);
 /* LIVE (live run, YUI 2026-12-24): the field selector, the local panel and the DITL push buttons are clicks on the faceplate of the
    machine (FIELD · LOCAL PANEL, REMOTE); what has no page item stays a JS call and says so in the log ("JS, no page") */
 const LV = H.LV, viaJs = H.js; /* a step with no screen path: counted, and it stops a live run (base.cjs js) */
 /* YUI 2026-12-26 (Cold by mouse, piece 1 tries 1 and 5): the PAF REMOTE click was logged but DITL-26A rows 10 / 22 REMOTE MODE
    SELECTED read 0 on the page and PAF START was refused. Cause: the page showed the plant up to 35 s late (the engine ran on while the
    page was busy; eng-host.js now holds the plant, tests/regress/screen_lag.js). The operator looks at the REMOTE lamp (read only, up to
    10 s of plant); not lit is logged, no second press */
 const remOk = d => P.evaluate(d => { const s = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith(d)); const r = [];
   for (let i = 1; i < 80; i++) { let f; try { f = DUI.rowInfo(s, i); } catch (e) { continue; } if (f && /REMOTE (MODE )?SELECTED/.test(f.svc || '')) r.push(DUI.rowVal(s, i)); }
   return !r.length || r.every(v => v === 1); }, d);
 const rem = async (d, n) => { if (LV && (await LV.press(d, null, 'REMOTE')) === '') {
     for (let k = 0; k < 5 && !(await remOk(d)); k++) await H.run(2);
     if (!(await remOk(d))) await LV.log(n + ' REMOTE lamp NOT lit 10 s after the click (' + d + ')');
     return true; }
   return viaJs(n + ' field selector REMOTE (' + d + ')', () => P.evaluate(([d, n]) => ((WORLD.live = true), LS_OP.dremote(d, n)), [d, n])); };
 const field = async (d, i, n) => { if (LV && (await LV.press(d, i, 'START')) === '') return true;
   return viaJs(n + ' (' + d + ' row ' + i + ')', () => P.evaluate(([d, i, n]) => ((WORLD.live = true), LS_OP.fieldRow(d, i, 1, n)), [d, i, n])); };
 const dpress = async (re, i) => { const nm = await P.evaluate(re => S.sheets.concat(WORLD.inst || []).find(x => new RegExp(re).test(x.name)).name, re);
   if (LV && (await LV.press(nm.replace(/^\(\w+\)\s*/, ''), i)) === '') return true;
   return viaJs(nm + ' row ' + i, () => P.evaluate(([nm, i]) => ((WORLD.live = true), WORLD.dpress(nm, i)), [nm, i])); };
 const lhd = H.lhd; /* the furnace bottom drains: base.cjs (field faceplate CLOSE / 10 / 25 / 50 % in LIVE) */
 const mft = async () => (await dOut('DITL-03A', 'MASTER FUEL TRIP')) === 1;
 const lv = () => P.evaluate(() => +LS_LIVE.pvOf(LS_LIVE.fp('LICBR1001')));
 const say = async w => console.log(w + ' | ' + (await H.st()) + ' | lvl ' + (await lv()).toFixed(0) + ' | ' + (await H.g('PICFG108')) + ' ' + (await H.g('PICMS1002')) + ' ' + (await H.g('LICBR1001B')) + ' da ' + (await P.evaluate(() => Math.round(AN_CYC.levels().da))));
 /* the drum swells when the hot bed and the fans start to make steam again: the operator drains (OPERATOR_GUIDE 1.x, stage 1 drain) */
 const drain = async () => { const l = await lv(); H.op = H.op || 0; const o0 = H.op;
   /* Cold light-off (YUI 2026-12-27, live piece 2 try 3): the field drain has steps CLOSE / 10 / 25 / 50 % (base.cjs lhd takes the step
      at or below), so +2 % a pass opened 10 % only after five passes above +100 mm: the swell of the rising oil ran on to +164 mm (about
      3 min above +150) before the drain opened. In the light-off the first step is taken at once */
   if (l > 100) H.op = Math.min(40, H.lo && H.op < 10 ? 10 : H.op + 2); else if (l < -20) H.op = 0; else if (l < 40 && H.op > 0) H.op = Math.max(0, H.op - 2);
   /* Cold light-off: the first boil (water near 100 C at 0 kg/cm2) swells the drum by ~250 mm in 5 min (run 2026-12-12: 97 -> 340 mm,
      DRUM LEVEL H.H. MFT): the operator drains to about -150 mm before it (from -29 mm the swell still ran to 318 mm) */
   if (H.lo) { const [tw, pd] = await P.evaluate(() => [+AN.unit.Tw, +AN.unit.Pd]); H.pre = tw > 80 && pd < 1; if (H.pre && l > -150) H.op = Math.min(40, Math.max(H.op, o0) + 4); }
   if (H.op !== o0) await lhd(H.op);
   if (H.hwg) await H.hwGuard();
   /* OPERATOR_GUIDE 1.x (stage 1): level falling below -60 mm: start-up valve LICBR1001B MAN +1 ~ 5 % a step; back to AUTO SV 0 once it rises */
   if (H.fw) { const lp = H.lp ?? l; H.lp = l;
     /* at drum pressure the light-off steams 60 ~ 90 T/H at once (Hot 2026-12-04: -60 mm assist at 5 % a step ran to L.L.): the assist starts
        below 0 mm and follows the fall (one % per 2 mm a step, up to 10 %) */
     /* (the first boil: the start-up valve assist only below -200 mm, else it fills against the drain and the swell) */
     if (l < (H.pre ? -200 : 0) && l < lp) { if (!H.fm) { H.fm = 1; H.mv = parseFloat((await H.g('LICBR1001B')).split('/')[2]) || 0; } H.mv = Math.min(100, H.mv + Math.max(1, Math.min(10, (lp - l) / 2))); await H.T('man', 'LICBR1001B', H.mv); }
     else if (H.fm && l > lp) { H.fm = 0; await H.T('auto', 'LICBR1001B', OV.v('DRUM_LVL_SV')); }
     /* a start-up valve left in MAN (logic force or an earlier assist) feeding while the level is high: back to AUTO SV 0 (OPERATOR_GUIDE 9.4) */
     else if (!H.fm && l > 50 && /MAN/.test(await H.g('LICBR1001B'))) await H.T('auto', 'LICBR1001B', OV.v('DRUM_LVL_SV')); }
   /* furnace draft: the ID fan hydraulic coupling PICFG108 stays MANUAL below 14 % (ABC-008 M.0205); with the damper PICFG108A in AUTO
      the operator raises the coupling while the furnace is above 0 mmH2O (more air and the hot gas: +64 mmH2O and a furnace pressure
      MFT at the first light-off, 2026-12-04) */
   if (H.idf) { const f = await P.evaluate(() => [+LS_LIVE.pvOf(LS_LIVE.fp('PICFG108')), +LS_LIVE.mvOf(LS_LIVE.fp('PICFG108')), LS_LIVE.modeOf(LS_LIVE.fp('PICFG108'))]);
     if (/MAN/.test(f[2]) && f[0] > 0) await H.T('man', 'PICFG108', Math.min(70, f[1] + 2)); else if (/MAN/.test(f[2]) && f[0] < -60 && f[1] > 14) await H.T('man', 'PICFG108', f[1] - 1); } };
 const R = async s => { for (let k = 0; k < s; k += 10) { await H.run(Math.min(10, s - k)); await drain(); } };
 /* Cold light-off: instrument air first (idf_cold_start.js): without air the start-up valve LICBR1001B and the dampers hold their
    position (unit.js anAv), so the drum never fills. IA compressor A at its local panel (DITL-113 row 6), header PT-IA1706 > 5 kg/cm2 */
 if (+process.env.LIGHTOFF_TO && process.env.FROM !== 'heatup') { await field('DITL-113', 5, 'IA compressor A local start'); await H.run(240); console.log('IA ' + (await P.evaluate(() => (+AN.unit.iaPU).toFixed(2))) + ' kg/cm2'); }
 const fo = async () => ((await H.outs('DITL-06')) + ' | ' + (await H.outs('DITL-05'))).split(' | ').filter(x => /=1$/.test(x) && /FIRST/.test(x)).join(', ');
 const fail = async w => { console.log('FAIL ' + w + ' | ' + (await H.st()) + ' | lvl ' + (await lv()).toFixed(0) + ' | first out: ' + (await fo()) + ' | ' + (await H.g('PICFG108')) + ' | standing: ' + (await H.why()) + ' | ' + (await H.g('LICBR1001B')) + '\n  first out: ' + ((await H.outs('DITL-05')) + ' | ' + (await H.outs('DITL-06'))).split(' | ').filter(x => /=1$/.test(x)).join(' | ')); await H.browser.close(); process.exit(1); };
 /* YUI 2026-12-27 (Cold by mouse, piece 2): the auxiliary cooling water first. BFWP A tripped about 64 plant min into the oil heat-up on
    DITL-23B rows 10 ~ 13 (all four bearing temperatures > 100 C, TRIP COMMAND O.013C): its lube oil is cooled by the ACW (unit.js
    anLosRet, KSB LOS on the ACW) and no ACW pump ran in the Cold line-up (U.acQ 0). ACWP A (DITL-76): REMOTE, then START */
 /* YUI 2026-12-27 (piece 2 try 4): the make-up water too. The heat-up vents about 35 T/H of steam; with no make-up water pump running
    (DITL-112, cooling.js muFeed 0) LCV-MU1110 at 100 % and MV-MU1001 open give nothing, the hotwell fell to LSLL-CD1110 (-300 mm) and
    stopped condensate pump A (DITL-61A row 12). MWP A: REMOTE, then START */
 const mwp = async () => { if (!(await runO('DITL-112'))) { await rem('DITL-112', 'MWP A'); await R(3); const m = await miss('DITL-112').catch(() => []); await H.T('motor', 'DITL-112', true); await R(30);
   console.log('MWP A', await runO('DITL-112'), m.length ? 'missing before START: ' + m.join(', ') : ''); } };
 /* YUI 2026-12-27 (coordinator: compare the Cold line-up with KANA's on-load list, lineup150.cjs / PR 898): machines that run at the
    150 MW line-up and that the mouse Cold line-up had not started by 22 kg/cm2 (start and end saves compared): seawater pumps A and B
    (DITL-29A, two by MB-020) and the seawater booster pump A (DITL-30) for the condenser vacuum and the auxiliary cooling water cooler,
    the plant / instrument air dryer A (DITL-45). Each: REMOTE, then START; what the drawing still misses is logged */
 const startM = async (d, n) => { if (await runO(d)) return; await rem(d, n); await R(3); const m = await miss(d).catch(() => []); await H.T('motor', d, true); await R(30);
   console.log(n, await runO(d), m.length ? 'missing before START: ' + m.join(', ') : ''); };
 const preCoal = async () => { for (const [d, n] of [['DITL-29A', 'SWP A'], ['DITL-29A #B', 'SWP B'], ['DITL-30', 'SW booster pump A'], ['DITL-45', 'air dryer A']]) await startM(d, n); };
 const acw = async () => { await mwp(); if (!(await runO('DITL-76'))) { await rem('DITL-76', 'ACWP A'); await R(3); const m = await miss('DITL-76'); await H.T('motor', 'DITL-76', true); await R(30);
   console.log('ACWP A', await runO('DITL-76'), m.length ? 'missing before START: ' + m.join(', ') : '', 'ACW flow', await P.evaluate(() => Math.round(+AN.unit.acQ || 0))); } };
 /* FROM=heatup (YUI 2026-12-26, Cold by mouse piece 2): the save is the STOP_AT=burners save (fans, drum feed and four oil burners
    already in service); the operator goes on with the heat-up only. Without it a save start runs the whole line-up again (piece 2 try 1:
    the burners were lit a second time and the run tripped on LOSS OF ALL FUEL) */
 /* KANA 2026-12-27 (Warm by mouse, piece 2 try 1): after the trip the HP bypass PICMS1006 is on its AUTO leg with the SV of the logic
    (ABC-050 station select M.0704 <- M.0124 turbine trip / 52G open; its MANUAL is refused, live click 2026-12-27), 80.3 kg/cm2 in the
    Warm save. The save's blow-off PICMS1002 SV is 115 (ABC-013 b, the trip preset), so the light-off raised the drum 59 -> 87 kg/cm2,
    the bypass opened to 56 % at once (~100 T/H), the drum fell from +26 to below -100 mm in 2 min and DRUM LEVEL L.L. stopped the PA
    fan (DITL-26A). OPERATOR_GUIDE 9 (Warm / Hot): the blow-off holds the pressure found. The operator sets PICMS1002 AUTO at the drum
    pressure he finds, below the bypass SV (Cold: LIGHTOFF_TO / HOLD_PD keep their own way) */
 const holdP = async () => { if (!(+process.env.LIGHTOFF_TO) && !(+process.env.HOLD_PD) && process.argv[3] !== 'cold') {
   const p0 = Math.ceil(await P.evaluate(() => AN.unit.Pd)); await H.T('auto', 'PICMS1002', p0); console.log('blow-off holds', await H.g('PICMS1002')); } };
 lineup: { if (process.env.FROM === 'heatup') { H.idf = H.hwg = H.fw = 1;
   /* a resume from a save (FROM=heatup) takes the bottom drains as the save left them (YUI 2026-12-27, Cold by mouse piece 2b try 1: the
      22 kg/cm2 save had them at 25 %; the operator took them as closed, never closed them, and the drum fell +23 -> -182 mm in 4 plant min
      with the start-up valve at 100 %) */
   H.op = await P.evaluate(() => (AN.fieldState().lhd && AN.lhdPct ? +AN.lhdPct() || 0 : 0) /* what the drain page shows (hx-sys-ms.js) */); if (H.op) console.log('bottom drains found at ' + H.op + ' % in the save');
   await R(5); await say('resumed at the burners save'); await holdP(); await acw(); if (process.env.PRECOAL === '1') await preCoal(); break lineup; }
 await R(5); await say('start'); await holdP();
 /* the field operator puts the condenser outlet valves V-SW1009 / 1010 to the normal line-up (cooling.js swLineup, 35 %): the save
    carries 40 %, where the outlet taps PT-SW1110-A2 / B2 read under their LOW 0.3 (KANA 2026-12-23, seawater siphon geometry).
    First the debris filters: the Warm / Hot saves have both DITL-39 panels NOT IN OPERATION (the Cold chain that made them never pressed
    START), so S-1502 / S-1504 never flushed (Warm dirt 3.5, DP 2138 mmH2O; Hot 1.4, 1190; flush point 800, O&M L18-4 p36 7.4). REMOTE
    AUTO START P.B. (DITL-39 row 8 M.0790 / row 19 M.0792): the panel PLC flushes on DP high 30 s, 3 min a flush, until the DP is under 800 */
 /* only with a seawater pump running (DITL-39 output row 1 ANY SEAWATER PUMP RUNNING): S-1502's START needs it (its faceplate blocks the
    press without it; the Cold save has no pump running here, the JS press went nowhere, live line-up 2026-12-24) */
 if (await P.evaluate(() => { const a = S.sheets.find(x => /DITL-39$/.test(x.name)); return DUI.outVal(a, 0) === 1; })) {
   /* KANA 2026-12-27 (Warm by mouse, piece 1 try 1): the Warm save of 12-26 (trip-hold.cjs) keeps both panels IN OPERATION (DITL-39
      output rows 4 / 15 = 1); the faceplate then greys AUTO START (it is lit), the press was refused and the live run stopped. The
      operator looks at the IN OPERATION lamp first and presses START only for a panel that is not in operation */
   for (const [o, r] of [[3, 7], [14, 18]]) if (!(await P.evaluate(o => DUI.outVal(S.sheets.find(x => /DITL-39$/.test(x.name)), o) === 1, o))) await dpress('DITL-39$', r); }
 for (let m = 0; m < 30 && (await P.evaluate(() => AN.unit.swDp1 >= 800 || AN.unit.swBw1 > 0)); m++) await R(60);
 console.log('S-1502 DP', await P.evaluate(() => Math.round(AN.unit.swDp1)), 'mmH2O after the flushes');
 { const [v0, now] = await P.evaluate(() => [AN.swV0(), AN.swValves ? AN.swValves() : {}]);
   for (const t of ['V-SW1009', 'V-SW1010']) if (now[t] !== v0[t]) { if (LV) await LV.fieldValve(t, v0[t]); else await P.evaluate(([t, v]) => AN.swValve(t, v), [t, v0[t]]); } }
 /* 1.1 fans. The air preheater runs (bottled up after the trip); the instrument air is in service (IA header) */
 if (!(await runO('DITL-43'))) { await H.T('motor', 'DITL-43', true); await R(30); }
 if (!(await runO('DITL-25A'))) {
   await rem('DITL-25A', 'ID fan');
   /* DAMPER CONTROL select (ABC-008 M.0201): its CRT push button on the Furnace and flue gas page (hx-page-furnace-gas.js) */
   if (LV) { /* the DAMPER CONTROL CRT push button of ABC-008 (Furnace and flue gas, [data-apb]); the old selector looked for a data-apb
      attribute, the page renders it as data-hook, so it was never found and the step went by JS (live line-up 2026-12-24) */
     if ((await LV.apb('ABC-008', 'M.0201')) !== '') await viaJs('DAMPER CONTROL', () => P.evaluate(() => CHECK.H().setx('ABC-008', 'M.0201', 1))); await P.waitForTimeout(500); for (const w of ['^EXECUTE$', '^OK$']) if (await LV.where('button', w)) { await LV.click('button', w, 'confirm'); break; } await R(3); }
   else { await P.evaluate(() => CHECK.H().setx('ABC-008', 'M.0201', 1)); await R(3); await P.evaluate(() => CHECK.H().setx('ABC-008', 'M.0201', 0)); }
   for (const [t, x] of [['HICHR1002A', OV.v('GAS_BIAS_START')], ['HICHR1002B', OV.v('GAS_BIAS_START')], ['FICFA1071', OV.v('AIR_FULL')], ['FICFA1081', OV.v('AIR_FULL')], ['PICFG108A', OV.v('IDF_DAMP_START')], ['PICFG108', OV.v('IDF_COUPLING_START')]]) await H.T('man', t, x);
   await R(30); const m = await miss('DITL-25A'); await H.T('motor', 'DITL-25A', true); await R(10); H.idf = 1; await H.T('auto', 'PICFG108A');
   /* the gas bias dampers back to AUTO once the ID fan runs (opened 100 % only for its start line-up) */
   await H.T('auto', 'HICHR1002B'); await H.T('auto', 'HICHR1002A'); /* the hot furnace gas: the draft on the ID fan damper at once (MAN 0 gave +250 mmH2O and the PA / SA fans tripped, 2026-12-04) */
   console.log('IDF', await runO('DITL-25A'), 'missing', m.join(', ') || 'none'); }
 if (!(await runO('DITL-27A'))) { await rem('DITL-27A', 'SAF'); await H.T('man', 'FICFA1081', OV.v('FAN_VANE_START')); await R(20); const m = await miss('DITL-27A'); await H.T('motor', 'DITL-27A', true); await R(20); console.log('SAF', await runO('DITL-27A'), 'missing', m.join(', ') || 'none'); }
 if (!(await runO('DITL-26A'))) {
   await rem('DITL-26A', 'PAF'); await rem('DITL-24', 'PAF lube oil pump'); await rem('DITL-28A', 'FA blower A');
   await H.T('man', 'FICFA1055A', OV.v('FA_BLOWER_START'));
   await dpress('DITL-28C$', 1); await dpress('DITL-28C$', 12);
   await R(3); if (!(await runO('DITL-24'))) await H.T('motor', 'DITL-24', true); if (!(await runO('DITL-28A'))) await H.T('motor', 'DITL-28A', true); await R(30);
   /* Cold light-off (LIGHTOFF_TO): the drum is empty, so the DRUM LEVEL L.L. interlock of the PAF is bypassed while the furnace is below
      150 C (DITL-03E row 26 M.0550, as tests/regress/idf_cold_start.js); the drum is filled after the fans (start-up valve, below) */
   if (+process.env.LIGHTOFF_TO) await dpress('DITL-03E$', 25);
   await H.T('man', 'FICFA1071', OV.v('FAN_VANE_START')); await R(20); const m = await miss('DITL-26A'); await H.T('motor', 'DITL-26A', true); await R(30);
   console.log('PAF', await runO('DITL-26A'), 'missing', m.join(', ') || 'none');
   /* a START with no effect (Hot live 2026-12-25, once, not repeated with the same presses): what the drawing missed after the press, and whether the press reached the sheet */
   if (!(await runO('DITL-26A'))) console.log('PAF START had no effect: missing now', (await miss('DITL-26A')).join(', ') || 'none', '|', await H.outs('DITL-26A', 'START|PERMI|READY|TRIP|RUN|STOP'));
   /* read only: every input row of the sheet, and whether the fan comes 60 s later (a slow start sequence or a press not taken) */
   if (!(await runO('DITL-26A'))) { console.log('PAF inputs:', await P.evaluate(() => { const s = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith('DITL-26A')); const r = [];
       for (let i = 1; i < 80; i++) { let f, v; try { f = DUI.rowInfo(s, i); v = DUI.rowVal(s, i); } catch (e) { continue; } if (f && v != null) r.push('r' + i + ' ' + String(f.svc || f.tag || '').slice(0, 40) + '=' + v); } return r.join(' | '); }));
     await R(60); console.log('PAF 60 s later:', await runO('DITL-26A'), '|', await H.outs('DITL-26A', 'START|RUN|STOP')); } }
 H.idf = 1;
 const fans = [await runO('DITL-25A'), await runO('DITL-27A'), await runO('DITL-26A')].join('');
 if (fans !== '111') await fail('fans ' + fans);
 /* feedwater: BFWP A and MV-FW1001 (bottled up after a warm trip the pump may be stopped), the start-up valve LICBR1001B AUTO SV 0 */
 await acw(); await preCoal();
 if (!(await runO('DITL-23A'))) { await rem('DITL-22', 'LOP'); await rem('DITL-23A', 'BFWP A'); await R(2); if (!(await runO('DITL-22'))) { await H.T('motor', 'DITL-22', true); await R(30); }
   /* YUI 2026-12-26 (Cold by mouse, piece 1 try 4): the pump START waits for its lube oil: DITL-23A row 2 I.0090 BFWP A LUB. OIL PRESS.
      LOW (< 1.5 kg/cm2) blocks the start and the faceplate shows START greyed until the aux LOP has built the pressure. The operator
      looks at the oil pressure, then starts (read only, up to 120 s) */
   for (let k = 0; k < 12 && (await P.evaluate(() => DUI.rowVal(S.sheets.find(x => /DITL-23A$/.test(x.name)), 2))) === 1; k++) await R(10);
   await H.T('motor', 'DITL-23A', true); await R(30); console.log('BFWP A', await runO('DITL-23A'));
   /* read only: a refused START names what the drawing still misses and the selector rows (piece 1 try 9: the lube oil pump START greyed) */
   for (const d of ['DITL-22', 'DITL-23A']) if (!(await runO(d))) console.log(d, 'not running: missing', (await miss(d)).join(', ') || 'none', '|', await H.outs(d, 'REMOTE|LOCAL|START|RUN|STOP|TRIP|PERMI'), '| selector rows', await P.evaluate(d => { const s = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith(d)), r = [];
       for (let i = 0; i < 40; i++) { let f; try { f = DUI.rowInfo(s, i); } catch (e) { continue; } if (f && /REMOTE|LOCAL/.test(f.svc || '')) r.push('r' + (i + 1) + '=' + DUI.rowVal(s, i)); } return r.join(' '); }, d)); }
 /* condensate: after the trip both condensate pumps stand stopped (CONDENSATE PUMPS OUTLET PRESSURE LOW), the deaerator then empties
    into the boiler feed: condensate pump A (DITL-61A) and the hotwell / deaerator level loops in AUTO */
 /* the makeup bypass MV-MU1001 (DITL-60): field selector REMOTE, then its OPEN P.B. */
 if (LV) { await rem('DITL-60', 'MV-MU1001'); const r = await P.evaluate(() => { const sd = S.sheets.find(z => z.name.endsWith('DITL-60')); for (let r = 0; r < 30; r++) if (/OPEN PB$/.test(String((DUI.rowInfo(sd, r) || {}).svc || ''))) return r; return -1; }); console.log('MV-MU1001', r >= 0 ? await dpress('DITL-60$', r) : 'no open pb'); }
 else console.log('MV-MU1001', await P.evaluate(() => { WORLD.live = true; const sd = S.sheets.find(z => z.name.endsWith('DITL-60')); for (let r = 0; r < 30; r++) { const v = String((DUI.rowInfo(sd, r) || {}).svc || ''); if (/ REMOTE( SELECTED)?$/.test(v) && !DUI.rowVal(sd, r)) LS_OP.fieldRow(sd.name, r, true, 'MV-MU1001 REMOTE'); } for (let r = 0; r < 30; r++) { const v = String((DUI.rowInfo(sd, r) || {}).svc || ''); if (/OPEN PB$/.test(v)) return r + ' ' + WORLD.dpress(sd.name, r); } return 'no open pb'; }));
 H.hwg = 1;
 if (!(await runO('DITL-61A'))) { await rem('DITL-61A', 'CEP A'); await R(3); const m = await miss('DITL-61A'); await H.T('motor', 'DITL-61A', true); await R(30); console.log('CEP A', await runO('DITL-61A'), 'missing', m.join(', ') || 'none'); }
 await H.T('auto', 'LICCD1104'); await H.T('auto', 'LICCD1110A');
 /* OPERATOR_GUIDE step 1 drum level: the start-up valve LICBR1001B only, FICFW1007 / LICBR1001A in MAN (M.0226), the main feedwater valve
    shut until MSF > 60 T/H (OPERATOR_GUIDE 4.2). The Hot save holds LICBR1001A / FICFW1007 MAN 18.3 % from the 150 MW trip: at drum pressure it fed
    ~200 T/H against 60 ~ 80 T/H of steam, the operator drain stood open and stage 2 (drain reset) ran to DRUM LEVEL H.H. in 60 s */
 await H.T('man', 'LICBR1001A', OV.v('SHUT')); await R(5); await H.T('man', 'FICFW1007', OV.v('SHUT')) /* FICFW1007 MAN follows the LICBR1001A MV: both to 0 */;
 /* Cold light-off: the drum fill (idf_cold_start.js): MV-FW1001 OPEN (DITL-38 #MV-FW1001), start-up valve MAN 30 % until DRUM LEVEL
    L.L. clears (DITL-03A row 10), then AUTO SV 0 as below */
 if (+process.env.LIGHTOFF_TO) { await rem('DITL-38 #MV-FW1001', 'MV-FW1001'); await dpress('DITL-38 #MV-FW1001$', 4); await R(60);
   await H.T('man', 'LICBR1001B', OV.v('STARTUP_VALVE_FILL')); let fm = 0; while (fm < 150 && (await rows('DITL-03A', [10])) !== '0') { await R(60); fm++; if (fm % 20 === 1) console.log('  fill m' + fm, await H.g('LICBR1001B'), await H.g('FICFW1007'), await P.evaluate(() => 'fw ' + (+AN.unit.fwQp || 0).toFixed(1) + ' bfwp ' + LS_OP.runOut('DITL-23A') + ' mvfw ' + JSON.stringify(AN.ditlPos ? AN.ditlPos('DITL-38 #MV-FW1001', 0) : '?'))); }
   console.log('drum fill ' + fm + ' min, level ' + (await lv()).toFixed(0) + ' mm, L.L. ' + (await rows('DITL-03A', [10]))); }
 await H.T('auto', 'LICBR1001B', OV.v('DRUM_LVL_SV')); H.fw = 1;
 await say('fans');
 /* the SH pass flue gas bias damper to the SH side (DITL-01 row 19 M.0507 >= 60 %): its MAN station HICHR1002B (ABC-020, TCV-FG1117,
    src/ui/plant/hmi-bias.js), 5 % a step. Before 2026-12-11 this moved HIC-TADBS, the PA flow bias of ABC-002 (-50 ~ +50 T/H), so the
    damper never reached 60 % */
 for (let k = 0; k < 40 && (await rows('DITL-01', [20])) !== '1'; k++) { const v = await P.evaluate(() => +LS_LIVE.mvOf(LS_LIVE.fp('HICHR1002B'))); await H.T('man', 'HICHR1002B', Math.min(100, v + 5)); await R(10); }
 console.log('bias damper', await H.g('HICHR1002B'), 'M.0507', await rows('DITL-01', [20]));
 if (await mft()) {
 /* 1.2 purge: furnace draft AUTO on the ID fan damper, PA / SA vanes up to TOTAL AIR >= 25 % MCR, S.A. dampers 25 %, PURGE START */
 await H.T('auto', 'PICFG108A');
 for (let x = 1; x <= 14 && (await dOut('DITL-01', 'FURNACE PURGE PERMISSIVE')) !== 1; x++) { await H.T('man', 'FICFA1071', x); await H.T('man', 'FICFA1081', x); await R(20); }
 const pm = await miss('DITL-01@9');
 if ((await dOut('DITL-01', 'FURNACE PURGE PERMISSIVE')) !== 1) await fail('purge permissive, missing ' + pm.join(', '));
 for (const t of ['FICFA1043A', 'FICFA1043B', 'FICFA1043C', 'FICFA1043D']) await H.T('man', t, 25);
 await R(30); await dpress('DITL-02$', 5); await R(10);
 let tC = 0; for (let k = 1; k <= 28 && !tC; k++) { await R(15); if ((await dOut('DITL-02', '^Output row 15 · FURNACE PURGE COMPLETED')) === 1) tC = k * 15 + 10; }
 await R(5); if (await mft()) await fail('purge (' + tC + ' s): MFT still set');
 await say('purge completed ' + tC + ' s, MFT reset'); await H.save(out.replace(/\.json$/, '-purge.json')); }
 /* 1.3 / 1.5 light-off: plant air (atomizing), DOP A, HICDO1012 / PICDO1008, each burner S.A. damper 16 % and oil FCV 25 % (ignition
    positions), SAF vane 16 %, then BURNER "ON" P.B. (DITL-09 row 9), one at a time */
 await field('DITL-114', 5, 'PA compressor A local start'); if (!(await runO('DITL-31'))) { await rem('DITL-31', 'DOP A'); await R(3); await H.T('motor', 'DITL-31', true); }
 /* RESET FIRST OUT (M.0517, DITL-05 / 06 row 2) is an output of the furnace purge (DITL-02 out 8, "02-58" on both rows): no operator
    press of its own (the press on the DITL-05 row was a JS write over a linked row, removed 2026-12-24) */
 console.log('first out', await fo());
 await H.T('man', 'HICDO1012', OV.v('OIL_PRESS_VALVE')); await H.T('auto', 'PICDO1008'); await H.T('man', 'FICFA1081', OV.v('SAF_IGNITION'));
 for (const b of 'ABCD') {
   const sfx = b === 'A' ? '' : ' #' + b;
   /* S.A. damper at its igniting position (M.3124 band 14 ~ 18 %): BURNER x SEC. AIR FLOW must be above 12.155 T/H (LC, 18.7 %) */
   await H.T('man', 'FICFA1043' + b, 16); await H.T('man', 'FICDO1043' + b, 25); await R(60);
   /* SAF vane up until BURNER x SEC. AIR FLOW < 18.7 % (DITL-14 row 22, M.3128) clears: it holds the SHUTDOWN COMMAND (idf_cold_start) */
   /* the burner air is a branch of the SA header: its ignition air (14.36 T/H, M&S 1612 13-4-73) needs the SA header at its design flow
      (213 T/H); held a little above it until the burners are in, so the light-off pressure pulse does not take it under the limit */
   for (let k = 0; k < 20 && ((await rows('DITL-14' + sfx, [22])) === '1' || (await P.evaluate(() => +LS_LIVE.pvOf(LS_LIVE.fp('FICFA1081')))) < 230); k++) { const v = await P.evaluate(() => +LS_LIVE.mvOf(LS_LIVE.fp('FICFA1081'))); await H.T('man', 'FICFA1081', Math.min(80, v + 4)); await R(20); }
   console.log('burner ' + b + ' SA', await H.g('FICFA1043' + b), await H.g('FICFA1081'), 'low', await rows('DITL-14' + sfx, [22]));
   const pr = await P.evaluate(sfx => { const a = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith('DITL-07' + sfx)); const o = (DUI.outs(a) || []).find(q => /PERMISSION TO START BURNER/.test(q.name)); WORLD.live = true; return o ? DUI.outVal(a, o.row) + ' missing ' + (LS_OP.interlock(a.name.replace(/^.*?(DITL)/, '$1') + '@' + o.row).miss || []).map(m => m.no + ' ' + m.svc).join(', ') : 'no permission row'; }, sfx);
   console.log('burner ' + b + ' permission ' + pr);
   const r = await H.press('DITL-09' + sfx, 8);
   let t = 0; for (let k = 1; k <= 12 && !t; k++) { await R(5); if ((await dOut('DITL-10' + sfx, 'BURNER . IN SERVICE')) === 1) t = k * 5; }
   await R(30); if (await mft()) await fail('burner ' + b);
   console.log('burner ' + b + ' ON P.B. ' + r + ', IN SERVICE in ' + t + ' s, oil ' + (await P.evaluate(() => (AN.unit.oilF || 0).toFixed(2)))); }
 await say('four burners');
 /* STOP_AT=burners: a short piece of the live run ends here with its own save (the heat-up goes on from it) */
 if (process.env.STOP_AT === 'burners') { await H.save(out.replace(/\.json$/, '-burners.json')); console.log('STOP_AT burners', H.errs.slice(0, 2)); await H.browser.close(); return; }
 } /* end of the line-up (FROM=heatup skips it) */
 /* oil by the saturation rate (Fig 1, <= 100 C/h) with the drum held by the MS blow-off PICMS1002 (AUTO at its own SV); the bed rises
    to > 700 C and the coal permit (DITL-19 rows 15 / 16, furnace lower layer temperature) */
 /* the drum water temperature U.Tw (saturation once it boils; below the first boil the water heats at 0 kg/cm2 g, Fig 1 "0 to 10 psig
    42 min") is the rate the operator holds; Warm / Hot start at pressure, where U.Tw = the saturation temperature as before.
    LIGHTOFF_TO=<kg/cm2> (Cold light-off: LIGHTOFF_TO=22 node w1-warm-hot-light-off.cjs <html> cold <out.json>) stops at that drum pressure and prints the
    largest 5 min rise of the drum SATURATION temperature (FHI Fig 1 / Sect 8 Tab 9 limit 110 C/h; below 0 kg/cm2 g it is 100 C, the water
    warming at the atmosphere is printed as Tw) */
 const tw = () => P.evaluate(() => (isFinite(AN.unit.Tw) ? AN.unit.Tw : AN.tsat(AN.unit.Pd)));
 const loTo = +process.env.LIGHTOFF_TO || 0, t5 = []; H.lo = loTo > 0;
 /* the rates are per PLANT time (AN.unit.t). Live (YUI 2026-12-26, Cold by mouse piece 2 try 2): one pass of R(60) took 2.5 ~ 5.3 plant
    min (the waits end on the plant clock, the drain and draft clicks add more), so the old "x 60 per pass" rate read 2.5 ~ 5 times too
    high: it printed up to 240 C/h, cut the oil to its floor and judged FAIL while the true rise was about 40 ~ 55 C/h */
 const now = () => P.evaluate(() => AN.unit.t);
 let oilv = 25, tsP = await tw(), tP = await now(), t0 = tP, mk = 1;
 /* Cold (YUI 2026-12-27, Cold by mouse piece 2b): there is no bypass before vacuum, so the drum is held at 35 kg/cm2 by the MS blow-off
    PICMS1002 in AUTO, SV 35 (OPERATOR_GUIDE 2.1 "ABC-013 PICMS1002 (MS blow-off) A, SV 35 kg/cm2"). Try 3 had no hold: 24 -> 87+ kg/cm2
    in 52 plant min with the blow-off shut, the level fell to -263 mm (DRUM LEVEL L.L., PA fan trip DITL-26A row 16). Try 4 held it by
    hand 2 %/min as the headless 1-heat-to-coal-permit.cjs: a live pass is 5 plant min, so the hand steps of ~10 % swung the drum 29 ~ 51
    kg/cm2 and the oil rule (rise slows to 0 at the hold) left the bed at 566 C after 200 plant min. Now: the oil rise slows to 0 only on
    the way up (hold - 5 .. hold); once the blow-off is in AUTO at the hold the saturation rate stays ~0, the oil goes on rising by the rate
    rule for the bed, and the blow-off takes the steam (rise slowed again only if it is past 95 %). HOLD_PD=<kg/cm2> on a resume from a
    Cold save; a Cold start holds at 35 */
 const hold = +process.env.HOLD_PD || (process.argv[3] === 'cold' && !loTo ? 35 : 0);
 if (hold) console.log('drum to be held at ' + hold + ' kg/cm2 by the MS blow-off in AUTO');
 for (let m = 1; m <= (loTo ? 600 : 300); m++) {
   await R(60); if (await mft()) await fail('oil m' + m);
   const ts = await tw(), tN = await now(), r = ((ts - tsP) * 3600) / Math.max(1, tN - tP); tsP = ts; tP = tN; t5.push([tN, await P.evaluate(() => AN.tsat(AN.unit.Pd))]);
   const pm = (tN - t0) / 60, a5 = t5.filter(q => q[0] <= tN - 300).pop();
   if (a5) H.r5 = Math.max(H.r5 || 0, ((t5[t5.length - 1][1] - a5[1]) * 3600) / (tN - a5[0]));
   if (loTo && pm >= 5 * mk) { mk = Math.floor(pm / 5) + 1; console.log('m' + pm.toFixed(0) + ' Tw ' + ts.toFixed(1) + ' C, Tsat ' + t5[t5.length - 1][1].toFixed(1) + ' C, Pd ' + (await P.evaluate(() => AN.unit.Pd.toFixed(2))) + ', rise ' + r.toFixed(0) + ' C/h, largest 5 min rise so far ' + (H.r5 || 0).toFixed(0) + ' C/h, oil ' + oilv + ' %'); }
   /* SAVE_AT_PD=<kg/cm2>: one save on the way (the repeat of a stretch starts there) */
   if (+process.env.SAVE_AT_PD && !H.svPd && (await P.evaluate(() => AN.unit.Pd)) >= +process.env.SAVE_AT_PD) { H.svPd = 1; await H.save(out.replace(/\.json$/, '-' + process.env.SAVE_AT_PD + 'ksc.json')); await say('saved at ' + process.env.SAVE_AT_PD + ' kg/cm2'); }
   if (loTo && (await P.evaluate(() => AN.unit.Pd)) >= loTo) { console.log((H.r5 <= 110 ? 'PASS' : 'FAIL') + ' light-off to ' + loTo + ' kg/cm2 in ' + pm.toFixed(0) + ' plant min, largest 5 min rise ' + (H.r5 || 0).toFixed(0) + ' C/h (FHI Fig 1 / Sect 8 Tab 9: 110)'); break; }
   const Pn = await P.evaluate(() => AN.unit.Pd);
   if (hold && !H.boA && Pn >= hold - 0.5) { H.boA = 1; await H.T('auto', 'PICMS1002', hold); await say('MS blow-off AUTO SV ' + hold); }
   const bo = hold && H.boA ? parseFloat((await H.g('PICMS1002')).split('/')[2]) || 0 : 0;
   const rmax = hold && (H.boA ? bo > 95 : Pn >= hold - 5) ? Math.max(10, H.boA ? 10 : (100 * (hold - Pn)) / 5) : 100;
   if (r > rmax) oilv = Math.max(10, oilv - 3); else if (r < rmax - 15) oilv = Math.min(60, oilv + 2);
   for (const x of 'ABCD') await H.T('man', 'FICDO1043' + x, oilv);
   if (m % 10 === 0) await say('m' + m + ' oil ' + oilv + ' % rate ' + r.toFixed(0) + ' C/h');
   if (!loTo && (await rows('DITL-19', [16, 17])) === '11' && (await P.evaluate(() => AN.unit.Tb)) > 700) { await say('coal permit m' + m); break; } }
 await H.save(out); console.log('SAVED ' + out, H.errs.slice(0, 2)); await H.browser.close(); })();
