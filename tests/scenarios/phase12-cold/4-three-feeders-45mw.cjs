/* Stage 4 (from the stage 3 save at 44.5 MW with feeder A only, MSP 44): feeders B and C, the three FICCL1061A/B/C together, coal cut
   when the pressure rises > 1 kg/cm2 a minute (Fig 1) or MSP > curve + 2, +1 % every 2 min under curve - 5. Pass: 45 MW with MSP above
   curve - 8 for 30 min. The curve: the FHI start-up curve of the start type at the load (tools/model/startup-curve.cjs; at 45 MW Cold /
   Warm 100, Hot 118.4 kg/cm2; was a fixed 123 / 125 / 118 / 115). */
const OV = require('../../../tools/model/operator-values.cjs'); /* typed numbers: one place, source beside each */
const SC = require('../../../tools/model/startup-curve.cjs'); /* FHI start-up curves (Fig 2 / 3 / 4): the pressure by start type and load */
(async () => { const H = await require('./base.cjs')(process.argv[2], process.argv[3]);
 const MODE = await H.page.evaluate(SC.MODE_JS); console.log('start type', MODE, 'pressure at 45 MW', SC.shPct(MODE, 30).toFixed(1), 'kg/cm2');
 /* the curve at the load ORDERED (TCS target load TCE970-1, U.tcsT), not the MW: with the generator on the governor reference the MW follows the pressure, so a curve read at the MW chases itself up (Warm stage 4 2026-12-24: 45 -> 58 MW, 100 -> 123 kg/cm2) */
 const PT = u => SC.shPct(MODE, ((Number.isFinite(u.ld) && u.ld > 0 ? u.ld : +u.MW || 0) / 150) * 100);
 const lv = () => H.page.evaluate(() => +LS_LIVE.pvOf(LS_LIVE.fp('LICBR1001B')));
 const mft = async () => /SER=1/.test(await H.outs('DITL-03A', 'MASTER FUEL TRIP'));
 const fo = async () => ((await H.outs('DITL-06')) + ' | ' + (await H.outs('DITL-05'))).split(' | ').filter(x => /=1$/.test(x) && /FIRST/.test(x)).join(', ');
 const drain = async () => { const l = await lv(), P = await H.page.evaluate(() => AN.unit.Pd), st = P < 20 ? 3 : P < 60 ? 1 : 1; H.op = H.op || 0;
   const o0 = H.op; if (l > 100) H.op = Math.min(40, H.LV && H.op < 10 ? 10 : H.op + st) /* LIVE: the field drain steps CLOSE / 10 / 25 / 50 %, so +1 % a pass opened 10 % only after ten passes: the bypass-in swell ran to +167 mm (Cold by mouse piece 3, YUI 2026-12-27); the first step at once, as the light-off (w1) */; else if (l < -20) H.op = 0; else if (l < 40 && H.op > 0) H.op = Math.max(0, H.op - st);
   if (H.op !== o0) await H.lhd(H.op);
   await H.hwGuard(); /* hotwell / make-up bypass guard (base.cjs), as stages 2 and 3 */
   /* OPERATOR_GUIDE 1.x: level falling below -60 mm: start-up valve LICBR1001B MAN +5 %/min (here +1 % per 10 s); back to AUTO SV 0 once it rises */
   const lp = H.lp ?? l; H.lp = l;
   if (H.noB) {} else if (l < -60 && l <= lp) { if (!H.fm) { H.fm = 1; H.mv = parseFloat((await H.g('LICBR1001B')).split('/')[2]) || 0; } H.mv = Math.min(100, H.mv + Math.max(1, Math.min(5, (lp - l) / 5))); await H.T('man', 'LICBR1001B', H.mv); }
   else if (H.fm && l > lp) { H.fm = 0; await H.T('auto', 'LICBR1001B', OV.v('DRUM_LVL_SV')); } };
 const go = async s => { for (let k = 0; k < s / 10; k++) { await H.run(10); await drain(); if (k % 3 === 2 && H.vb) console.log('  ', (await lv()).toFixed(0), 'drn', H.op, await H.g('LICBR1001B'), await H.g('FICFW1007'), await H.page.evaluate(() => 'Pd ' + AN.unit.Pd.toFixed(1) + ' Qs ' + AN.unit.Qs.toFixed(0))); if (k % 6 === 5 && await mft()) return false; } return !(await mft()); };
 const say = async w => console.log(w + ' ' + await H.st() + ' | lvl ' + (await lv()).toFixed(0) + ' drn ' + (H.op||0) + ' ' + await H.g('PICFG108') + ' | lv ' + JSON.stringify(await H.page.evaluate(() => { const y = AN_CYC.levels(); for (const k in y) y[k] = Math.round(y[k]); return y; })) + ' fwQp ' + (await H.page.evaluate(() => AN.unit.fwQp.toFixed(0))) + ' | coalOK ' + ((await H.ins('DITL-19')).match(/15:[^|]*=(\d)/) || [])[1]);
 const stop = async w => { console.log('MFT during ' + w + ': ' + await fo() + ' | standing: ' + (await H.why()) + ' | ' + (await H.st()) + '\n  last TCS / trip events: ' + (await H.page.evaluate(() => (window.lsEvents || []).filter(e => /^TCS|TURBINE TRIP|TA-/.test(String(e.sh) + ' ' + String(e.text))).slice(0, 10).map(e => JSON.stringify(e).slice(0, 220)).join('\n   ')))); await H.browser.close(); process.exit(1); };
 await H.run(10); await H.lhd(0);
 // B: four burners, oil valves 50 %, ID fan AUTO above its 14 % force-manual limit
 await H.lightCD();
 await H.T('auto', 'LICBR1001B', OV.v('DRUM_LVL_SV')); H.vm = parseFloat((await H.g('PICMS1002')).split('/')[2]) || 0;

 H.vm = 0;
 const P = () => H.page.evaluate(() => AN.unit);
 const ditlOpen = (d, re) => H.ditl(d, re); /* base.cjs: field REMOTE then the push button, by the screen in LIVE */
 
 const cep = async () => { if (await H.page.evaluate(() => /RUNNING[^|]*=0/.test(''))) return; const o = await H.outs('DITL-61A', 'A RUNNING'); if (/=0$/.test(o) && await H.page.evaluate(() => AN_CYC.levels().hw > -150)) console.log('CEP A start', await H.press('DITL-61A', 1)); };
 const U = () => H.page.evaluate(() => { const U = AN.unit, ts = AN.tcs ? AN.tcs() : {}; return { Pms: U.Pms, Prh: U.Prh, cdP: U.cdP, MW: U.MW, ld: U.tcsT, rpm: U.tb.rpm, st: U.tb.st, step: ts.step, cur: ts.cur, hold: ts.hold, Tb: U.Tb, Fc: U.Fc, Qs: U.Qs }; });
 /* Phase 14 (YUI 2026-12-12, Hot restart): the coal of stage 3 is shared over the three feeders (before: 20 % each at once, 16 -> 63 T/H
    in 2 min on the Hot chain, MSP 118 -> 137 kg/cm2 and DRUM LEVEL L.L. at minute 15) */
 const cl0 = Math.max(5, (await H.page.evaluate(() => AN.unit.Fc || 0)) / 3);
 let rb = 85, lpOn = 1, roll = 1, exc = null, sync = 1, load = 1, cl = cl0, lvA = 0;
 for (let m = 1; m <= 600; m++) { if (!(await go(60))) await stop('D' + m); await cep();
   { const b = await H.burnersOut(m); if (b) console.log('D' + m + 'm ' + b); } /* OPERATOR_GUIDE 2.6: the burners still in go out once the bed is > 750 C */
   const u = await U();
   /* Phase 14 (YUI 2026-12-12, Hot restart): stage 3 ends synchronized at 45 MW with the LP bypass PICHR1003 in REMOTE (OPERATOR_GUIDE
      4.3: R at the sync, SV = first stage + 5.1) and the bypass servicing done (3.3: RH blow-off shut). Putting it back to AUTO SV 7.6 and
      opening the RH blow-off on RH > 8.5 (the 3.4 rule before the roll) at 45 MW took the cold reheat 10 -> 7.6 kg/cm2 with the blow-off
      95 % open, and TA-21 HP TURBINE INLET/EXHAUST STEAM DIFF. PRESS. VERY HIGH tripped the turbine at minute 7. Synchronized: the LP
      bypass stays in REMOTE and the RH blow-off goes shut */
   if (m === 1 && u.MW > 0.5 && /REM/.test(await H.g('PICHR1003'))) { H.syn = 1; rb = 0; await H.T('man', 'PICHR1391', OV.v('SHUT')); console.log('synchronized: LP bypass stays', await H.g('PICHR1003'), 'RH blow-off', await H.g('PICHR1391')); }
   if (!H.syn && (!lpOn && u.cdP < 0.16 || (m === 1))) { await H.T('auto', 'PICHR1003', OV.v('LP_BYP_SV')); lpOn = 1; console.log('LP bypass AUTO at cdP', u.cdP.toFixed(3), await H.g('PICHR1003')); }
   if (!H.syn && lpOn && rb > 0 && u.Prh < 8.2) { rb = Math.max(0, rb - 5); await H.T('man', 'PICHR1391', rb); }
   if (!H.syn && lpOn && rb < 100 && u.Prh > 8.5) { rb = Math.min(100, rb + (u.Prh > 9 ? 10 : 5)); await H.T('man', 'PICHR1391', rb); }
   /* coal by hand on feeder A: hold MSP at the start type's curve (HP bypass SV) */
   const dp = u.Pms - (H.pP ?? u.Pms); H.pP = u.Pms;
   /* Fig 1: saturation <= 110 C/h, ~1 kg/cm2 a minute near 100 kg/cm2. Near the set pressure (MSP >= 115) the coal answers in MSP only
      after 10 ~ 15 min (bed and refractory heat), so the hold uses the stage 5 coal trim: 0.03 T/H per kg/cm2 below the curve less 0.5 T/H per
      kg/cm2/min of rise, clamped +-1 T/H a minute on the three feeders (Warm 2026-12-04: the step rule 1 T/H per feeder a minute swung
      MSP 98 -> 125 -> 117 and stage 5 began on a falling MSP, drum L.L. at its minute 31) */
   if (u.Pms >= PT(u) - 8 || H.hold) { if (!H.hold && m > 1) { H.hold = 1; H.clt = 3 * cl; } if (H.hold) { H.clt = Math.max(15, Math.min(180, H.clt + Math.max(-1, Math.min(1, 0.03 * (PT(u) - u.Pms) - 0.5 * dp)))); cl = H.clt / 3; } }
   else if (dp > 1 || u.Pms > PT(u) + 2) cl = Math.max(5, cl - 1); else if (m % 2 === 0 && dp < 0.5 && u.Pms < PT(u) - 5 && cl < 60) cl += 1;
   for (const f of 'ABC') await H.T('man', 'FICCL1061' + f, +cl.toFixed(2));
   /* level: start-up valve hand assist is in drain(); move to the main valve LICBR1001A when the steam passes 60 T/H (OPERATOR_GUIDE 4.2) */
   if (!lvA && u.Qs > 60) { lvA = 1; await H.T('man', 'LICBR1001B', parseFloat((await H.g('LICBR1001B')).split('/')[2]) || 0); await H.T('auto', 'LICBR1001A', OV.v('DRUM_LVL_SV')); H.noB = 1; console.log('level to LICBR1001A', await H.g('LICBR1001A')); }
   if (lvA) { const b = parseFloat((await H.g('LICBR1001B')).split('/')[2]) || 0; if (b > 0) await H.T('man', 'LICBR1001B', Math.max(0, b - 5)); }
   if (m === 1) for (const x of ['#B', '#C']) { for (const f of 'ABC') await H.T('man', 'FICCL1061' + f, +cl.toFixed(2)); await H.press('DITL-20 ' + x, 5); await go(60); await H.press('DITL-19 ' + x, 6); await go(20); console.log('feeder', x, await H.outs('DITL-19 ' + x, 'RUNNING · CRT')); }
   /* main steam stop MOV: the warming bypass MV-MS1392 first, the MOV MV-MS1391 10 min later (DITL-38) */
   if (m === 1) { await H.T('auto', 'TICLO1002', OV.v('LUBE_OIL_SV')); console.log('lube oil temp control', await H.g('TICLO1002')); }
   if (m === 1) console.log('MV-MS1392', await ditlOpen('DITL-38 #MV-MS1392', 'OPEN P\\.?B\\.?$'));
   if (m === 11) console.log('MV-MS1391', await ditlOpen('DITL-38 #MV-MS1391', 'OPEN P\\.?B\\.?$'));
   if (m === 3 || m === 13) console.log('MS MOVs', await H.outs('DITL-38 #MV-MS1392', 'FULL'), '|', await H.outs('DITL-38 #MV-MS1391', 'FULL'), 'Pmsv', await H.page.evaluate(() => AN.unit.Pmsv));
   /* the turbine takes its main steam through MV-MS1391 (U.msG): shut, the HEAT SOAK CONTROL of the acceleration (TCE207 A007) hands the speed to
      the CVs with no steam behind them and the roll stalls (YUI 2026-12-25). A refused open stops the run here, not 2 h later */
   if (m === 13 && !/FULL OPENED · CRT=1/.test(await H.outs('DITL-38 #MV-MS1391', 'FULL OPENED'))) throw new Error('MV-MS1391 did not open (DITL-38)');
   if (/MAN/.test(await H.g('PICHR1003')) && sync == null) { await H.T('auto', 'PICHR1003', OV.v('LP_BYP_SV')); if (m % 10 === 0) console.log('LP bypass back to AUTO', await H.g('PICHR1003')); }
   /* ATS: AUTO on, HOLD OFF once the hold condition has cleared; a refused step is logged (TCS 310SC90-775) */
   /* read the TCS state (read only), then each press by H.tcs: the Start-up criteria buttons in LIVE (was AN.turbine in the page) */
   if (lpOn) { const c = await H.page.evaluate(() => { const c = AN.tcs(); return { auto: !!c.auto, hold: String(c.hold || ''), cur: c.cur, step: c.step }; }); let st = '';
     if (!c.auto) st += 'auto ' + JSON.stringify(await H.tcs('auto', 1)) + ' '; if (/press HOLD OFF/.test(c.hold)) st += 'holdoff ' + JSON.stringify(await H.tcs('holdoff')) + ' ';
     const nm = ['warm', 'prep', 'rub', 'accel', 'excite', 'sync', 'loadup']; if (c.cur < 0 && c.step < 6) { const k = nm[c.step + 1]; st += k + ' ' + JSON.stringify(await H.tcs(k, 45)); }
     if (st && (m % 10 === 0 || /holdoff|auto /.test(st))) console.log('m' + m + ' ATS:', st.slice(0, 200));
     if (roll == null && u.rpm > 50) { roll = m; console.log('ROLLING at', m); }
     if (sync == null && u.MW > 0.5 && u.step >= 5) { sync = m; console.log('SYNC at', m, 'MW', u.MW.toFixed(1)); await H.T('rem', 'PICHR1003'); } }
   if (false) { const r = 0; if (!r) { load = m; console.log('LOADUP 45 at', m); } else if (m % 5 === 0) console.log('loadup refused', r); }
   if (m % 10 === 0) await say('D' + m + 'm rpm ' + u.rpm.toFixed(0) + ' st ' + u.st + ' step ' + u.step + '/' + u.cur + ' hold ' + String(u.hold || '').slice(0, 80) + ' MW ' + u.MW.toFixed(1) + ' Prh ' + u.Prh.toFixed(1) + ' cdP ' + u.cdP.toFixed(3) + ' rb ' + rb + ' cl ' + cl + ' ' + await H.g('PICMS1006') + ' ' + await H.g('PICHR1003'));
   if (m % 30 === 0) await H.save('c-M.json');
   /* the hand-over to stage 5 needs 30 min at 45 MW above curve - 8 and MSP steady for the last 10 min (curve +-3, under 0.3 kg/cm2/min) */
   H.ns = Math.abs(dp) < 0.3 && Math.abs(u.Pms - PT(u)) < 3 ? (H.ns || 0) + 1 : 0;
   if (u.MW > 44.5 && u.Pms > PT(u) - 8) { H.n45 = (H.n45 || 0) + 1; if (H.n45 >= 30 && H.ns >= 10) { console.log('45 MW and MSP held 30 min at', m, 'MSP', u.Pms.toFixed(1), 'coal', (3 * cl).toFixed(1)); await H.save('c-45b.json'); break; } } }
 console.log('DONE', H.errs.slice(0, 2)); await H.browser.close(); })();
