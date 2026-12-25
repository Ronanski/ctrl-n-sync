/* Stage 5 (from the stage 4 save, 45 MW from Cold): 45 -> 150 MW as OPERATOR_GUIDE 4.5 ~ 5.11 (PR-OPE-5002 hakbang 5), then 150 -> 90 MW
   with the unit load demand (HIC-ULD). Only operator actions: A / M / R, SV, MV, the ABC-010 3-ELEMENT push button and the TCS target.
   The feedwater heaters go into service at 45 MW (OPERATOR_GUIDE 4.8). Pass: 150 MW held 30 min with MSP within 8 kg/cm2 of the boiler master SV and the drum level inside +-150 mm, then 90 MW (the CCS
   load ramp range of tests/regress/load_ramp.js) held 30 min, no trip. 90 -> 45 MW (below 220 T/H the BU-CMD M.2013 takes HIC-BM to
   MANUAL) is not in this stage. Usage: node 5-load-to-150mw.cjs dist/logic-sim-*.html <45 MW save.json> [out.json] */
const OV = require('../../../tools/model/operator-values.cjs'); /* typed numbers: one place, source beside each */
const SC = require('../../../tools/model/startup-curve.cjs'); /* FHI start-up curves (Fig 2 / 3 / 4): the pressure and load rate by start type */
(async () => { const H = await require('./base.cjs')(process.argv[2], process.argv[3]);
 const MODE = await H.page.evaluate(SC.MODE_JS); console.log('start type', MODE, 'load rate', SC.rateMW(MODE), 'MW/min, pressure to', SC.topP(MODE), 'kg/cm2 at 40 %');
 /* the pressure the operator holds until the boiler master AUTO: the start type's curve at the load (was a fixed 123); from the AUTO the
    one SV rule of base.cjs mspGuard (tools/model/msp-sv.cjs) */
 /* the curve at the load ORDERED (TCS target load TCE970-1, U.tcsT), not the MW: with the generator on the governor reference the MW follows the pressure, so a curve read at the MW chases itself up (Warm stage 4 2026-12-24: 45 -> 58 MW, 100 -> 123 kg/cm2) */
 const PT = u => SC.shPct(MODE, ((Number.isFinite(u.ld) && u.ld > 0 ? u.ld : +u.MW || 0) / 150) * 100);
 const out = process.argv[4] || 'c-150.json';
 const num = (s, i) => parseFloat(String(s).split(' ')[1].split('/')[i]);
 const pv = async t => num(await H.g(t), 0), mv = async t => num(await H.g(t), 2), mode = async t => (await H.g(t)).replace(/.*\d/, '');
 /* an address of the sheets (M.xxxx, I.xxxx) as the drawing labels it */
 const adr = (a, sh) => H.page.evaluate(([a, sh]) => { for (const s of AN.sheets) { if (sh && s.name !== sh) continue; const T = s.S; if (!T) continue; for (const n in T.lab) if (T.lab[n] && String(T.lab[n].t).trim() === a) return +T.rt.v[n]; } return null; }, [a, sh]);
 /* a CRT push button of an analog sheet (hmi-mock.js data-apb): the input of that address at 1 for 2.5 s of plant time, then 0 */
 const apb = async (sh, a) => { if (H.LV) return H.LV.apb(sh, a); /* LIVE: the button on its page (Feedwater 3 ELEMENT) */ const set = x => H.page.evaluate(([sh, a, x]) => { const T = AN.sheets.find(s => s.name === sh).S; let k = 0; for (const n of T.ext) { const t = T.lab[n] && String(T.lab[n].t).trim(); if (t === a && T.rt.force[n] === undefined) { T.rt.ext[n] = x; k++; } } AN.settle(); return k; }, [sh, a, x]); const k = await set(1); await H.run(2.5); await set(0); return k; };
 const U = () => H.page.evaluate(() => { const U = AN.unit, c = AN.tcs(); return { Tb: U.Tb, Pms: U.Pms, Prh: U.Prh, MW: U.MW, ld: U.tcsT, Qs: U.Qs, Qfw: U.fwQp, st: U.tb.st, step: c.step, cur: c.cur, hold: c.hold, Fc: U.Fc, Tfw: parseFloat(U.hpT2) || 0 }; });
 const mft = async () => /SER=1/.test(await H.outs('DITL-03A', 'MASTER FUEL TRIP'));
 const lvl = () => pv('LICBR1001');
 const tags = ['PICHR1003', 'PICHR1391', 'FICFW1007', 'LICBR1001', 'FIC-CF', 'FIC-CM', 'HS-COAL', 'FICFA1071', 'FICFA1081', 'AICFG112', 'PIC-COBM', 'HIC-BM', 'EIC-TM', 'HIC-ULD', 'TICBR1130', 'TICBR1140', 'TICBR1150', 'TICMS1004', 'TICHR1002', 'PICFG108'];
 const modes = async () => (await Promise.all(tags.map(async t => t + ' ' + (await mode(t))))).join(', ');
 const say = async w => { const u = await U(); console.log(w + ' | MW ' + u.MW.toFixed(1) + ' bed ' + (+u.Tb).toFixed(0) + ' MSP ' + u.Pms.toFixed(1) + ' Prh ' + u.Prh.toFixed(1) + ' Qs ' + u.Qs.toFixed(0) + ' Qfw ' + u.Qfw.toFixed(0) + ' coal ' + u.Fc.toFixed(1) + ' lvl ' + (await lvl()).toFixed(0) + ' MST ' + (await pv('TICMS1004')).toFixed(0) + ' RHT ' + (await pv('TICHR1002')).toFixed(0) + ' O2 ' + (await pv('AICFG112')).toFixed(1) + ' step ' + u.step + '/' + u.cur + ' ' + String(u.hold || '').slice(0, 60)); };
/* both RH / SH gas bias dampers in AUTO (Hot 2026-12-04: HICHR1002B left MANUAL 100 % kept HICHR1002A out of AUTO, RH 500 C and the
   turbine at its valve limit, 145 MW) */
/* REMOTE (AOI 2026-12-22): the RH outlet set point is ABC-020 S2-LN6 (488 C at 45 MW, 538 C from 112 MW) through the SV switch of
   TICHR1002A on its REMOTE leg. A force manual (HICHR1002A.MAN) puts that switch on LOCAL and it stays there until the operator
   selects REMOTE (plant.js "force manual cancels REMOTE"); without it the SV held 538 at 45 MW. AUTO at its PV then REMOTE (KANA audit 2026-12-24: the typed 538 had no source of its own) */
const rhAuto = async () => { await H.T('auto', 'HICHR1002B'); await H.T('auto', 'HICHR1002A') /* no value: a MAN station in AUTO follows its AUTO-MV leg (ABC-020); the live arrows in AUTO held it at 10 % before 2026-12-25 */; await H.T('auto', 'TICHR1002A', await pv('TICHR1002A')) /* at its PV: the R right after takes the SV of ABC-020 S2-LN6 */; await H.T('rem', 'TICHR1002A');
    const r = await H.page.evaluate(() => { const sd = S.sheets.concat(WORLD.inst || []).find(z => z.name.endsWith('DITL-35')); for (let i = 0; i < 30; i++) { let n = ''; try { n = DREAD.inName(sd, i); } catch (e) {} if (/OPEN/.test(n) && !/COMMAND|OPENED/.test(n) && /M\.\d/.test(n)) return i; } return -1; });
    const p = r >= 0 ? await H.press('DITL-35', r) : 'no OPEN PB'; await H.run(30); await H.T('auto', 'TICHR1002', OV.v('RH_OUT_SV'));
    return 'DITL-35 row ' + r + ' ' + p + ' | ' + (await H.g('HICHR1002A')) + ' ' + (await H.g('TICHR1002A')) + ' ' + (await H.g('TICHR1002')); };
 const log = (...a) => console.log('  ' + a.join(' '));
 const movOpen = async d => { const [rr, r0] = await H.page.evaluate(d => { const sd = S.sheets.concat(WORLD.inst || []).find(z => z.name.endsWith(d)); const rr = []; let r0 = -1; for (let r = 0; r < 30; r++) { let n = ''; try { n = DREAD.inName(sd, r); } catch (e) {} if (/SHUT-OFF MOV REMOTE$/.test(n) && !DUI.rowVal(sd, r)) rr.push(r); if (/OPEN PB$/.test(n) && r0 < 0) r0 = r; } return [rr, r0]; }, d);
   /* the field REMOTE selector: its faceplate REMOTE in LIVE (was LS_OP.fieldRow in the page, a JS step) */
   if (H.LV) { for (const r of rr) await H.LV.press(d, r, 'REMOTE'); } else await H.page.evaluate(([d, rr]) => { const sd = S.sheets.concat(WORLD.inst || []).find(z => z.name.endsWith(d)); WORLD.live = true; for (const r of rr) LS_OP.fieldRow(sd.name, r, true, 'REMOTE'); }, [d, rr]);
   /* the REMOTE status reaches the OPEN logic on the next scan: run 3 s before the press */
   await H.run(3); return r0 >= 0 ? 'row ' + r0 + ' ' + (await H.press(d, r0)) : 'no OPEN PB'; };
 const heat = () => H.page.evaluate(() => { const U = AN.unit; return 'DA ' + (U.da ? U.da.T.toFixed(0) : '?') + ' C, HPH out ' + U.hpT2 + ' C, MOV ' + JSON.stringify(U.hpMov) + ' coal ' + U.Fc.toFixed(1) + ' O2 ' + (+U.o2v).toFixed(1); });
 /* UP_TO=90 (YUI 2026-12-25, coordinator "Live 45 -> 90 MW"): the same operator up to 90 MW (ULD LOAD_90), held 30 min, then the end */
const TOPMW = +(process.env.UP_TO || 150), TOPKEY = TOPMW < 150 ? 'LOAD_90' : 'LOAD_150';
let mBad = '', lo = 1e9, hi = -1e9, lmax = 0, n150 = 0, n45 = 0, tgt = 45, down = 0, done = {};
 /* coal by hand while the masters are not in AUTO: the coal answers the pressure only after minutes (bed heat), so a step of 0.5 every
    3 min, and none while the pressure already moves the right way (> 0.3 kg/cm2 a minute) */
 const slow = u => { const dp = u.Pms - (H.pP ?? u.Pms); H.pP = u.Pms; if (H.hx) { /* while the heaters go in (a large, slow heat step): coal by the
     pressure RATE each minute (as stage 6 under BU-CMD: a coal move shows in MSP only after ~10 ~ 15 min, a rule on the pressure itself
    swung MSP 128 -> 112 and the drum to L.L. with the burners out, 2026-12-04), +-2 T/H at most */ const tfw = u.Tfw, tfw0 = H.tF ?? tfw; H.tF = tfw;
    /* plus the heat each kg of feedwater no longer needs: steam per coal rises as (h_steam - h_fw) falls. A heater step (HPH No.1: feedwater
       81 -> 189 C in 7 min) is +30 % steam at the same coal; the pressure shows it only minutes later, then the drum shrinks to L.L.
       Coal follows (h_s - h_fw new) / (h_s - h_fw old), h_fw ~ 4.2 kJ/kg K x T, h_s ~ 2690 kJ/kg (saturated steam ~120 kg/cm2) */
    const ff = u.Fc * ((2690 - 4.2 * tfw) / (2690 - 4.2 * tfw0) - 1);
    /* the pressure feedback is small and clamped +-1 T/H a minute (the coal shows in MSP only ~10 ~ 15 min later: Kp 1.2 per kg/cm2/min
       cut the coal 37 -> 22 in 10 min and MSP swung 126 -> 110 -> 131, drum L.L., 2026-12-04); the heater heat step stays outside the clamp */
    return Math.max(-1, Math.min(1, 0.03 * (PT(u) - u.Pms) - 0.5 * dp)) + ff; }
   /* FHI Fig 1 rate (<= 1 kg/cm2 a minute) both ways: a faster rise is cut at once, whatever the pressure (Warm 2026-12-04: MSP 105 -> 133 at
      2 ~ 3 kg/cm2 a minute with the coal held, the blow-off PCV-MS1001 opened 38 % upstream of the steam flow element FIQMS1031, the
      feedwater SV missed that steam and the drum fell to -226 mm) */
   if (dp > 1) return -0.5;
   if (u.m % 3) return 0; if (u.Pms > (PT(u) + 3) && dp > -0.3) return -0.5; if (u.Pms < (PT(u) - 5) && dp < 0.3) return 0.5; return 0; };
 const once = async (k, f) => { if (!done[k]) { done[k] = 1; const r = await f(); log(k, r == null ? '' : r); } };
 await H.run(5);
 /* the set points first (coordinator 2026-12-25, live 100 -> 150 MW from a save with the masters still MANUAL): every station in AUTO is put
    on its sourced SV of tools/model/station-sv.cjs (AOI, PR 938) by the operator typing it on the faceplate (H.T: a click in LIVE) */
 { let SV = null; try { SV = require('../../../tools/model/station-sv.cjs'); } catch (e) {}
   if (SV) { const r = await SV.read(H.page), fix = [];
     for (const [t, x] of Object.entries(r)) { const w = SV.want(t); if (x.m === 'AUTO' && typeof w === 'number' && !(Math.abs(x.sv - w) < 1e-6)) { await H.T('auto', t, w); fix.push(t + ' ' + x.sv + ' -> ' + w); } }
     log('set points (station-sv.cjs):', fix.join(', ') || 'all on their sourced SV', '| still differ:', (await SV.diff(H.page)).join(', ') || 'none'); } }
 /* a run resumed from a save taken after the hand-over (a c-150-last piece, or a user's save mid load-up): the steps already done
    stay done. Without this the coal step (m 2) typed HS-COAL MAN and FIC-CF AUTO again and the masters fell out of AUTO: Warm
    2026-12-24 from a 133 MW save with PIC-COBM / HIC-BM / EIC-TM AUTO and ULD 150 (the save keeps them, read back on the reload), the
    drum swung -131 / +236 mm (H.H. 254) while the operator handed over a second time. The modes are read, not assumed. */
 if (/AUTO/.test(await mode('PIC-COBM')) && /AUTO/.test(await mode('HIC-BM')) && /REM/.test(await mode('FIC-CM'))) {
   for (const k of ['coal', 'tadbs', 'air', 'cf', 'cm', 'bm']) done[k] = 1;
   if (/AUTO/.test(await mode('EIC-TM'))) { done.tm = 1; tgt = Math.max(tgt, (await U()).MW); }
   if (done.tm && num(await H.g('HIC-ULD'), 2) >= OV.v(TOPKEY) - 0.5) done.uld = 1;
   log('resumed after the hand-over:', Object.keys(done).join(' '), '|', await modes()); }
 for (let m = 1; m <= 900; m++) {
   { const b = await H.burnersOut(m); if (b) log('m' + m, b); } /* OPERATOR_GUIDE 2.6: no start-up burner left in service under coal */
   await H.run(60); await H.hwGuard(); /* hotwell / make-up bypass guard (base.cjs) */ if (await mft()) { console.log('MFT at minute ' + m + ' (TCS trip: ' + (await H.page.evaluate(() => AN.unit.tc && AN.unit.tc.trip)) + '): ' + ((await H.outs('DITL-06')) + ' | ' + (await H.outs('DITL-05'))).split(' | ').filter(x => /=1$/.test(x) && /FIRST/.test(x)).join(', ') + ' | standing: ' + (await H.why()) + ' | lvl ' + (await lvl()).toFixed(0)); break; }
   const u = await U(); u.m = m; if (u.st !== 'load') { console.log('turbine left load at minute ' + m + ': ' + u.st + ' ' + (await H.page.evaluate(() => AN.unit.tc && AN.unit.tc.trip))); break; }
   const l = await lvl(); lmax = Math.max(lmax, Math.abs(l));
   /* MS blow-off PICMS1002 (PCV-MS1001, ABC-013) SV = HP bypass SV + 5 (OPERATOR_GUIDE 3.1 / 3.3), kept on the whole load-up: with the HP bypass on
      REMOTE its SV follows the pressure up, and a blow-off left at an older SV opens (Warm 2026-12-24: SV 125 at MSP 125, 25 %). Its MV > 5 % is
      M.0255 (ABC-013 HIGH MONITOR) = BU-CMD M.2013 (ABC-001C): the boiler and turbine masters and the load demand went MANUAL at 81.5 MW and stayed */
   { const hp = num(await H.g('PICMS1006'), 1), bo = await H.g('PICMS1002'); if (/AUTO/.test(bo) && Number.isFinite(hp) && num(bo, 1) < hp + 5 - 0.05) await H.T('auto', 'PICMS1002', hp + 5); }
   /* 4.5 LP bypass and the RH blow-off: the LP bypass closed by hand -10 %/min, then A 7.6 and R; RH blow-off PICHR1391 closed -10 %/min, then A */
   /* YUI 2026-12-25 (live 100 -> 150 MW from KANA's hot-loadup-100mw save, TRIP "HP TURBINE INLET/EXHAUST STEAM DIFF. PRESS. VERY HIGH"):
      the save had the LP bypass already in REMOTE, and this step put it back to AUTO 7.6 and then R. 7.6 is the SV BEFORE the sync
      (operator-values LP_BYP_SV); at 100 MW the reheat is ~20 kg/cm2, so the bypass opened wide (MV 94 %) while the operator typed the SV
      down by the arrows, the reheat pressure fell and the TCS tripped the turbine. An LP bypass already in REMOTE is left there. */
   if (!done.lp && /REM/.test(await mode('PICHR1003'))) done.lp = 1;
   /* a save taken after the coal / air hand-over (live 45 -> 90 MW 2026-12-25, part 2 from the save at 66.5 MW): FIC-CF and FIC-CM already
      REMOTE. The m 2 step put FIC-CF back to AUTO (its LOCAL SV) and held the coal while the pressure fell: those steps are done */
   if (m === 1 && !done.coal && /REM/.test(await mode('FIC-CF')) && /REM/.test(await mode('FIC-CM'))) { for (const k of ['coal', 'tadbs', 'air', 'cf', 'cm']) done[k] = 1; H.hxDone = 1; tgt = Math.max(tgt, u.MW); log('coal and air masters already REMOTE in the save: hand-over steps done'); }
   if (!done.lp) { const v = await mv('PICHR1003'); if (v > 0.5) await H.T('man', 'PICHR1003', Math.max(0, v - 10)); else await once('lp', async () => (await H.T('auto', 'PICHR1003', OV.v('LP_BYP_SV')), await H.run(5), await H.T('rem', 'PICHR1003'), await H.g('PICHR1003'))); }
   /* RH blow-off: OPERATOR_GUIDE 3.3 -5 %/min, and held while MSP > 125 or rising > 0.5 kg/cm2 a minute (FHI Fig 1 rate). Closing it sends
      the vented reheat steam through the IP / LP turbine: at a held 45 MW the governor closes the CV and MSP rises. Warm 2026-12-06: -10 %/min
      from 100 % lifted MSP 122 -> 132 in 11 min, over the blow-off PICMS1002 SV 128 (HP SV + 5): PCV-MS1001 vents upstream of FIQMS1031,
      the feedwater misses that steam and the drum fell to -166 mm (three times, each time MSP passed 128) */
   const dpr = u.Pms - (H.rP ?? u.Pms); H.rP = u.Pms;
   if (!done.rb) { const v = await mv('PICHR1391'); if (v > 0.5) { if (u.Pms <= (PT(u) + 2) && dpr <= 0.5) await H.T('man', 'PICHR1391', Math.max(0, v - 5)); } else await once('rb', async () => (await H.T('auto', 'PICHR1391', OV.v('RH_BLOWOFF_SV')), await H.g('PICHR1391'))); }
   /* feedwater heaters into service at low load, after the ICV -> CV transfer (I.0418, the permissive of DITL-94 ~ 98): the drain level
      controllers LICHD A, then the extraction MOVs MV-TS1005 -> 1001 (DITL-98 -> 94), REMOTE and OPEN P.B., one every 5 min. Left closed
      (as in the first runs), the feedwater reaches the economizer at ~53 C and 150 MW needs ~100 T/H of coal; put in at 150 MW, the
      120 C step of the feedwater swings the drum to L.L. (stage 6 run 2026-12-03) */
   if (m === 2) await once('hd', async () => { for (const t of ['LICHD11011', 'LICHD11012', 'LICHD11021', 'LICHD11022', 'LICHD11031', 'LICHD11032', 'LICHD11051', 'LICHD11052', 'LICHD11061', 'LICHD11062']) await H.T('auto', t, num(await H.g(t), 1)); return heat(); });
   { const k = (m - 3) / 5, mv5 = ['DITL-98', 'DITL-97', 'DITL-96', 'DITL-95', 'DITL-94']; if (k >= 0 && k < 5 && Number.isInteger(k)) log('m' + m, mv5[k], await movOpen(mv5[k]), await heat()); }
   /* 4.6 feedwater three element at FW > 110 T/H with M.0228 = 0 */
   if (!done.fw3 && u.Qfw > 110 && (await adr('M.0228')) === 0 && !/REM/.test(await H.g('FICFW1007')) /* a mid-load save already has the 3-element hand-over: no MAN 0 bump (live 90 -> 150, 2026-12-25) */) await once('fw3', async () => { await H.T('man', 'LICBR1001', OV.v('SHUT')); await H.T('rem', 'FICFW1007'); await H.run(3); await H.T('auto', 'LICBR1001', OV.v('DRUM_LVL_SV')); const k = await apb('ABC-010', 'M.054E'); await H.run(5); return 'PB ' + k + ' M.0222 ' + (await adr('M.0222')) + ' ' + (await H.g('FICFW1007')) + ' ' + (await H.g('LICBR1001')); });
   if (done.fw3 && !/REM/.test(await mode('FICFW1007')) && u.Qfw > 110 && (await adr('M.0228')) === 0) { await H.T('rem', 'FICFW1007'); await apb('ABC-010', 'M.054E'); log('m' + m, 'FW 3-element again', await H.g('FICFW1007')); }
   /* 5.1 ~ 5.5 coal and air masters. The feeders FICCL1061A/B/C A first: with the three in MANUAL ABC-004A M.0131 holds FIC-CF in
      MANUAL (NOT M.0131 through the ON DELAY M.0132), and in AUTO they take the FIC-CM output, which tracks them (bumpless) */
   if (m === 2) await once('coal', async () => { await H.T('man', 'HS-COAL', OV.v('COAL_CAL_CORR')); for (const f of 'ABC') await H.T('auto', 'FICCL1061' + f); await H.run(3); await H.T('auto', 'FIC-CF', await pv('FIC-CF')); return (await H.g('HS-COAL')) + ' ' + (await H.g('FIC-CF')) + ' ' + (await H.g('FIC-CM')); });
   /* while FIC-CF is LOCAL the coal is its SV, by hand: Fig 1 rate (<= 1 kg/cm2 a minute) towards the curve */
   if (done.coal && !done.cf) { const k = slow(u); if (k) await H.T('auto', 'FIC-CF', num(await H.g('FIC-CF'), 1) + k); }
   if (process.env.DBG && m >= +(process.env.DBG_FROM || 40) && m <= +(process.env.DBG_TO || 80)) console.log('  dbg m' + m, 'P ' + u.Pms.toFixed(1), 'Qs ' + u.Qs.toFixed(0), 'coal ' + u.Fc.toFixed(1), 'lvl ' + (await lvl()).toFixed(0), await H.g('FIC-CF'), await H.g('FIC-CM'), await H.g('PICMS1006'), await heat());
   /* the coal / air masters wait until the heaters are in (last MOV at m23) AND the pressure has settled: curve +- 3 and |dP| < 0.3 a minute for
      5 minutes. A fixed minute 40 handed over at MSP 126 and falling 2 a minute with the coal at 22 T/H: MSP 84, then 135, drum L.L. (2026-12-04) */
   { const dq = u.Pms - (H.hP ?? u.Pms); H.hP = u.Pms; H.hs = m >= 30 && Math.abs(u.Pms - PT(u)) < OV.v('MSP_HAND_BAND') && Math.abs(dq) < 0.3 ? (H.hs || 0) + 1 : 0; if (H.hs >= 5) H.hxDone = 1; }
   H.hx = !H.hxDone;
   if (m >= 40 && !done.tadbs) { const v = await H.page.evaluate(() => +LS_LIVE.mvOf(LS_LIVE.fp('HIC-TADBS'))); if (Math.abs(v) > 0.5) await H.T('man', 'HIC-TADBS', v > 0 ? Math.max(0, v - 5) : Math.min(0, v + 5)); else await once('tadbs', async () => H.g('HIC-TADBS')); }
   if (done.tadbs && !done.air) await once('air', async () => { await H.T('rem', 'FICFA1071'); await H.T('rem', 'FICFA1081'); await H.T('man', 'AICFG112', OV.v('O2_TRIM_NEUTRAL')); await H.run(30); return (await H.g('FICFA1071')) + ' ' + (await H.g('FICFA1081')); });
   if (done.air && !done.cf) await once('cf', async () => { await H.T('rem', 'FIC-CF'); await H.run(30); return (await H.g('FIC-CF')) + ' ' + (await H.g('FIC-CM')); });
   /* 5.5: FIC-CM R + A only when its REMOTE SV SI0141 (ABC-004A, the fuel demand of HIC-BM; the faceplate SV is the LOCAL one until R) meets the coal: HIC-BM moved by hand 1 %/min towards it; meanwhile the
      coal is the FIC-CM MV by hand at the Fig 1 rate */
   if (done.cf && !done.cm) { const g = await H.g('FIC-CM'), d = (await adr('SI0141', 'ABC-004A')) - num(g, 0), b = await H.page.evaluate(() => +LS_LIVE.mvOf(LS_LIVE.fp('HIC-BM')));
     if (Math.abs(d) >= 1.5) { await H.T('man', 'HIC-BM', Math.max(0, b - Math.sign(d) * Math.min(1, Math.abs(d) / 10 + 0.2))); const k = slow(u); if (k) await H.T('man', 'FIC-CM', num(g, 2) + k); if (m % 5 === 0) log('m' + m, 'FIC-CM remote SV', d.toFixed(1), 'from the coal', g, 'HIC-BM', b.toFixed(1)); } }
   if (done.cf && !done.cm) { const g = await H.g('FIC-CM'), d = num(g, 0) - (await adr('SI0141', 'ABC-004A')); if (Math.abs(d) < 1.5) await once('cm', async () => { /* R alone: the A after it is LOCAL AUTO (FIC-CM.LOC = 1 holds SI0141 on its ramp) */ await H.T('rem', 'FIC-CM'); await H.run(30); return (await H.g('FIC-CM')) + ' feeders ' + (await modes()); }); }
   /* 5.6 boiler follow by hand: the TCS target 0.5 ~ 3 MW/min by MSP, HIC-BM only raised while MSP < the curve, until the boiler master AUTO */
   if (!done.bm && done.cm) {
     /* a target step only while the last one is done (cur < 0) and MSP is above the curve - 2, at the start type's FHI load rate (Cold 0.38 /
        Warm 0.53 / Hot 0.57 %/min; was 1 %/min): a larger step drew MSP down to 95 */
     /* YUI 2026-12-25 (Cold 45 -> 65 MW took 4 h, the FHI curve asks 0.38 % a minute; the same brake KANA found going down, PR 939): MSP sat at
        122.9 ~ 123.0, just under the old gate PT - 2 = 123, and dq >= 0 stopped every step on a pressure noise of 0.01. The step now waits
        on the rate error against the rise the curve plans at its own load rate (dPT = slope of SH_P x RATE, 0 on the flat top above 40 %)
        and on the hand-over band around the curve (MSP_HAND_BAND), as stage 6 */
     const dq = u.Pms - (H.tP ?? u.Pms); H.tP = u.Pms; const lq = (Math.max(tgt ?? u.MW, u.MW) / 150) * 100, dPT = (SC.shPct(MODE, lq + 1) - SC.shPct(MODE, lq)) * SC.RATE[SC.kind(MODE)], eR = dq - dPT;
     const r = (u.cur < 0 || (u.cur === 6 && u.step >= 7)) /* LOAD UP pressed again in NORMAL OPERATION stays cur 6 (as stage 6, 2026-12-25) */ && u.Pms >= PT(u) - OV.v('MSP_HAND_BAND') && eR > -0.5 && tgt < u.MW + 3 ? SC.rateMW(MODE) : 0; if (r) { tgt = Math.min(TOPMW, Math.max(tgt, u.MW) + r); const x = await H.T('tcs', 'loadup', { mw: tgt, rate: SC.RATE[SC.kind(MODE)] }); if (x && m % 5 === 0) log('m' + m, 'target', tgt, x); }
     /* HIC-BM by the pressure error and its rate each minute (+1.5 / -1 % at most); lowered only above 126 (OPERATOR_GUIDE 5.6: near the
        minimum air a lower HIC-BM cuts the fuel demand at LN40). With the heaters in, +0.5 % every 2 min let MSP fall to 96 */
     const dp = u.Pms - (H.bP ?? u.Pms); H.bP = u.Pms; /* the stage 6 rate rule (BU-CMD, MSP 121.5 ~ 128.6): 0.25 / 1.5 lifted the coal 30 -> 46 T/H in 10 min at MSP 116 and the drum went
        L.L. (2026-12-04): the coal shows in MSP only after ~10 ~ 15 min */
     let kb = Math.max(-1, Math.min(1, 0.05 * (PT(u) - u.Pms) - 1.0 * (dp - dPT))); if (kb < 0 && u.Pms < (PT(u) + 3) && dp <= 1) kb = 0; /* the brake on the rate error (dp - dPT), not on every rise the curve itself plans (YUI 2026-12-25, as PR 939) */ /* lowered below 126 only against a rise faster than the Fig 1 rate */
     if (Math.abs(kb) >= 0.1) { const b = await H.page.evaluate(() => +LS_LIVE.mvOf(LS_LIVE.fp('HIC-BM')));
       /* the wanted value adds up over the minutes (live 45 -> 90 MW 2026-12-25: the faceplate arrow is 1 % a press, a 0.15 % step from the
          shown value each minute never reached half a press, HIC-BM stood at 36.9 while the step asked 37.4 and MSP fell to 118 with no load-up) */
       H.bmW = H.bmW != null && Math.abs(H.bmW - b) < 3 ? H.bmW + kb : b + kb; await H.T('man', 'HIC-BM', H.bmW); } }
   /* spray water shut-off valves DITL-32 / 32 #B (1st stage) and DITL-33 / 33 #B (2nd stage) OPEN P.B.: closed, they hold the spray
      controllers in MANUAL (ABC-011 M.0234 = I.0011 AND I.0091 = SOV CLOSED). The OPEN P.B. is the operator's way here (AUTO is a held CRT
      memory, WORLD.dset, not a press; not used) */
   if (m === 1) await once('sov', async () => { const r = []; for (const d of ['DITL-32', 'DITL-32 #B', 'DITL-33', 'DITL-33 #B']) { const row = await H.page.evaluate(d => { const a = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith(d)); for (let i = 0; i < 30; i++) { let n = ''; try { n = DREAD.inName(a, i); } catch (e) {} if (/OPEN/.test(n) && !/COMMAND|OPENED/.test(n) && /M\.\d/.test(n)) return i; } return -1; }, d); r.push(d + ' row ' + row + ' ' + (row >= 0 ? await H.press(d, row) : '')); } await H.run(30); for (const d of ['DITL-32', 'DITL-32 #B', 'DITL-33', 'DITL-33 #B']) r.push(d + ' ' + (await H.outs(d, 'OPENED|CLOSED'))); return r.join(' ; '); });
   /* 5.7 SH spray: inner loop A at its own PV, then R, then the outer A at its design SV (KANA audit 2026-12-24: the inner SVs 394 / 418
      were HMI snapshot values; once R the inner SV is the outer's output, and while the outer is MANUAL its MV tracks the inner SV, so
      A at the PV then R moves no valve: Hot 150 MW save, TICBR1150 453.2 / 453.1, TICBR1130 391.3 / 391.3 after R). The drawing holds
      the inner in MANUAL while its SOV is shut (ABC-011 M.0234 = I.0011 AND I.0091); the outer is forced MANUAL until the inner is R
      (M.0230 / M.0240), so it is pressed again each minute until it takes */
   for (const [a, b, kb] of [['TICBR1130', 'TICBR1140', 'SH_PANEL2_OUT_SV'], ['TICBR1150', 'TICMS1004', 'SH_OUT_SV']]) {
     const ma = await mode(a), mb = await mode(b);
     if (!/REM/.test(ma)) { await H.T('auto', a, await pv(a)); await H.run(10); await H.T('rem', a); await H.run(5); }
     else if (!/AUTO|REM/.test(mb)) { await H.T('auto', b, OV.v(kb)); await H.run(5); if (/AUTO/.test(await mode(b))) log('m' + m, 'spray', (await H.g(a)) + ' ' + (await H.g(b)) + ' at MW ' + u.MW.toFixed(0)); }
     if (m % 15 === 0 && !/AUTO|REM/.test(await mode(b))) log('m' + m, 'spray not yet', (await H.g(a)) + ' ' + (await H.g(b))); }
   /* 5.8 boiler master AUTO at MSF > 230 T/H with M.2013 = 0, 5.9 turbine master A when its MV meets the TCS target, 5.10 HIC-ULD 150 */
   if (!done.bm && done.cm && u.Qs > 230 && Math.abs(u.Pms - PT(u)) < OV.v('MSP_HAND_BAND') && (await adr('M.2013')) === 0) await once('bm', async () => { await H.T('auto', 'PIC-COBM', num(await H.g('PIC-COBM'), 0) /* bumpless at the PV; then base.cjs mspGuard moves the SV to the HB + line drop goal at 2.1 kg/cm2 a minute (tools/model/msp-sv.cjs, KANA 2026-12-23; was 123, no source) */); await H.T('auto', 'HS-COAL'); await H.T('auto', 'HIC-BM'); await H.run(5); return (await H.g('PIC-COBM')) + ' ' + (await H.g('HS-COAL')) + ' HIC-BM ' + (await mode('HIC-BM')) + ' I.0082 ' + (await adr('I.0082')); });
   if (done.bm && !done.tm) { const e = await H.page.evaluate(() => +LS_LIVE.mvOf(LS_LIVE.fp('EIC-TM'))); if (Math.abs(e - tgt) < 1 || m % 20 === 0) await once('tm', async () => (await H.T('auto', 'EIC-TM'), await H.run(5), 'EIC-TM ' + (await mode('EIC-TM')) + ' MV ' + e.toFixed(1) + ' target ' + tgt)); }
   /* a run started from a 150 MW save comes here after the ULD 90 press (the once-steps run again): keep 90, not 150 */
   if (done.tm && !done.uld) await once('uld', async () => (await H.T('man', 'HIC-MWRL', SC.rateMW(down ? 'down' : MODE)), await H.T('man', 'HIC-ULD', OV.v(down ? 'LOAD_90' : TOPKEY)), 'ULD ' + (await mode('HIC-ULD'))));
   /* 5.11 O2 trim at > 220 T/H near its SV; reheat temperature and the remaining loops A above 60 % load (PR-OPE-5002) */
   if (!done.o2 && u.Qs > 220) { const g = await H.g('AICFG112'); if (Math.abs(num(g, 0) - num(g, 1)) < 0.5) await once('o2', async () => (await H.T('auto', 'AICFG112', num(g, 1)), await H.g('AICFG112'))); }
   /* RH steam temperature (gas dampers) A above 90 MW: in MANUAL the RH stays ~500 C and the same 458 T/H of steam gives 144 MW, not 150 */
   if (!done.rh && u.MW > Math.min(90, TOPMW - 3)) await once('rh', rhAuto);
   /* tallies: 150 MW for 30 min, then down to 45 MW */
   if (done.bm) { const sv = num(await H.g('PIC-COBM'), 1); lo = Math.min(lo, u.Pms - sv); hi = Math.max(hi, u.Pms - sv); }
   if (!down && u.MW > TOPMW - 3 && !mBad) { const b = await H.holdModes(); if (b) { mBad = 'minute ' + m + ': ' + b; log('HOLD FAIL, out of mode at ' + mBad); } }
   if (!down && u.MW > TOPMW - 3) { n150++; if (n150 === 1) { await H.save(out.replace('.json', '-reach.json')); await say(TOPMW + ' MW reached at minute ' + m); console.log('  modes ' + await modes()); } if (n150 >= 30 && TOPMW < 150) { await H.save(out); await say(TOPMW + ' MW held 30 min'); break; } if (n150 >= 30) { down = m; await H.save(out); await say('150 MW held 30 min'); await H.T('man', 'HIC-ULD', OV.v('LOAD_90')); log('ULD 90'); } }
   if (down && u.MW < 92) { n45++; if (n45 >= 30) { await say('90 MW held 30 min at minute ' + m); await H.save(out.replace('.json', '-down90.json')); break; } }
   if (m % 20 === 0) await H.save(out.replace('.json', '-last.json')); /* a save point to look at a stall */
   if (m % 10 === 0 || process.env.VB) await say('m' + m + (process.env.VB ? ' ' + (await H.g('FICFW1007')) + ' ' + (await H.g('LICBR1001')) + ' ' + (await H.g('PICMS1006')) + ' ' + (await H.g('PICMS1002')) + ' ' + (await H.g('TICBR1130')) + ' Pd ' + (await H.page.evaluate(() => AN.unit.Pd.toFixed(1))) : ''));
 }
 const ok = !mBad && n150 >= 30 && (TOPMW < 150 || n45 >= 30) && lo > -8 && hi < 8 && lmax < 150; if (mBad) console.log('stations out of their hold mode: ' + mBad);
 console.log((ok ? 'PASS' : 'FAIL') + ' ' + TOPMW + ' MW ' + n150 + ' min, back at 90 MW ' + n45 + ' min, MSP - SV ' + lo.toFixed(1) + ' .. ' + hi.toFixed(1) + ', drum max ' + lmax.toFixed(0) + ' mm', H.errs.slice(0, 2));
 await H.browser.close(); process.exit(ok ? 0 : 1); })();
