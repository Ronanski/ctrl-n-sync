/* Stage 3 (from the stage 2 save with the vacuum not yet made): start-up ejector DITL-54, LP bypass AUTO once the condenser is under
   0.16 ata (PS-CD1110 2oo3 blocks it above), RH blow-off by RH pressure, level to LICBR1001A at > 60 T/H (OPERATOR_GUIDE 4.2), lube oil
   TICLO1002 AUTO (else 99 C bearing oil holds the ATS at 1800 rpm), MV-MS1392 then MV-MS1391 open (DITL-38; else the ATS reads 0 main
   steam pressure), ATS AUTO with HOLD OFF, steps to SYNC and LOAD UP 45 MW. */
const OV = require('../../../tools/model/operator-values.cjs'); /* typed numbers: one place, source beside each */
const SC = require('../../../tools/model/startup-curve.cjs'); /* FHI start-up curves (Fig 2 / 3 / 4): the pressure by start type and load */
(async () => { const H = await require('./base.cjs')(process.argv[2], process.argv[3]);
 const MODE = await H.page.evaluate(SC.MODE_JS); console.log('start type', MODE, 'roll', SC.rollP(MODE), 'kg/cm2');
 /* the pressure the operator holds: the start type's curve against the unit load (was a fixed 123); no load = the roll pressure */
 /* the curve at the load ORDERED (TCS target load TCE970-1, U.tcsT), not the MW: with the generator on the governor reference the MW follows the pressure, so a curve read at the MW chases itself up (Warm stage 4 2026-12-24: 45 -> 58 MW, 100 -> 123 kg/cm2) */
 const PT = u => SC.shPct(MODE, ((Number.isFinite(u.ld) && u.ld > 0 ? u.ld : +u.MW || 0) / 150) * 100);
 const lv = () => H.page.evaluate(() => +LS_LIVE.pvOf(LS_LIVE.fp('LICBR1001B')));
 const mft = async () => /SER=1/.test(await H.outs('DITL-03A', 'MASTER FUEL TRIP'));
 /* YUI 2026-12-24 (live run rehearsal 2 at speed x1, coordinator: the station goes to AUTO as soon as the logic allows): ABC-010 lets the
    level controller LICBR1001A run in AUTO on the main valve (single element) while the start-up valve LICBR1001B is MANUAL (M.0227 =
    NOT LICBR1001B.MAN; OPERATOR_GUIDE 4.2); FICFW1007 stays force MANUAL under 100 T/H (M.0228) and follows LICBR1001A.MV. Nothing in the
    drawing holds it in MANUAL after the 52G close. From the 52G close the operator puts the start-up valve to MANUAL 0 and LICBR1001A to
    AUTO SV 0 once. Checked from hot-presync-2026-12-19 (sync -> 42 MW: drum -85 ~ +38 mm, no trip; by hand it was -101 ~ +40) and
    cold-synced-initial-load-2026-12-22. Before (since 2026-12-13) the test operator moved the main valve by hand: a clicking operator
    could not keep up at x1 (+95 -> -220 mm in 3 min, L.L. MFT). The 2026-12-12 single element L.L. was before the step program moved to the
    TCS sheets (the load-up ran at 5 %/min) */
 const fw3 = async () => { if (H.fw3) return; const st = await H.page.evaluate(() => AN.unit.tb.st); if (st !== 'load' && st !== 'sync') return;
   H.fw3 = 1; H.noB = 1; await H.T('man', 'LICBR1001B', OV.v('SHUT')); await H.T('auto', 'LICBR1001A', OV.v('DRUM_LVL_SV'));
   console.log('FW single element AUTO on the main valve', await H.g('LICBR1001A'), await H.g('FICFW1007')); };
 const fo = async () => ((await H.outs('DITL-06')) + ' | ' + (await H.outs('DITL-05'))).split(' | ').filter(x => /=1$/.test(x) && /FIRST/.test(x)).join(', ');
 const drain = async () => { const l = await lv(), P = await H.page.evaluate(() => AN.unit.Pd), st = P < 20 ? 3 : P < 60 ? 1 : 1; H.op = H.op || 0;
   const o0 = H.op; if (l > 100) H.op = Math.min(40, H.LV && H.op < 10 ? 10 : H.op + st) /* LIVE: the field drain steps CLOSE / 10 / 25 / 50 %, so +1 % a pass opened 10 % only after ten passes: the bypass-in swell ran to +167 mm (Cold by mouse piece 3, YUI 2026-12-27); the first step at once, as the light-off (w1) */; else if (l < -20) H.op = 0; else if (l < 40 && H.op > 0) H.op = Math.max(0, H.op - st);
   if (H.op !== o0) await H.lhd(H.op);
   await H.hwGuard(); /* hotwell / condensate pump guard (base.cjs): Warm / Hot after the trip and Cold stage 2 (hotwell -281 mm) */
   /* OPERATOR_GUIDE 1.x: level falling below -60 mm: start-up valve LICBR1001B MAN +5 %/min (here +1 % per 10 s); back to AUTO SV 0 once it rises */
   const lp = H.lp ?? l; H.lp = l;
   if (H.noB) {} else if (l < -60 && l <= lp) { if (!H.fm) { H.fm = 1; H.mv = parseFloat((await H.g('LICBR1001B')).split('/')[2]) || 0; } H.mv = Math.min(100, H.mv + Math.max(1, Math.min(5, (lp - l) / 5))); await H.T('man', 'LICBR1001B', H.mv); }
   else if (H.fm && l > lp) { H.fm = 0; await H.T('auto', 'LICBR1001B', OV.v('DRUM_LVL_SV')); } };
 const go = async s => { for (let k = 0; k < s / 10; k++) { await H.run(10); await drain(); if (k % 3 === 2 && H.vb) console.log('  ', (await lv()).toFixed(0), 'drn', H.op, await H.g('LICBR1001B'), await H.g('FICFW1007'), await H.page.evaluate(() => 'Pd ' + AN.unit.Pd.toFixed(1) + ' Qs ' + AN.unit.Qs.toFixed(0))); await fw3(); if (k % 6 === 5 && await mft()) return false; } return !(await mft()); };
 const say = async w => console.log(w + ' ' + await H.st() + ' | lvl ' + (await lv()).toFixed(0) + ' drn ' + (H.op||0) + ' ' + await H.g('PICFG108') + ' | lv ' + JSON.stringify(await H.page.evaluate(() => { const y = AN_CYC.levels(); for (const k in y) y[k] = Math.round(y[k]); return y; })) + ' fwQp ' + (await H.page.evaluate(() => AN.unit.fwQp.toFixed(0))) + ' | coalOK ' + ((await H.ins('DITL-19')).match(/15:[^|]*=(\d)/) || [])[1]);
 const stop = async w => { console.log('MFT causes (DITL-03A inputs at 1):', (await H.ins('DITL-03A')).split(' | ').filter(x => /=1$/.test(x)).join(', ')); console.log('MFT during ' + w + ': ' + await fo() + ' | TCS trip: ' + (await H.page.evaluate(() => AN.unit.tc && AN.unit.tc.trip)) + ' | ' + await H.st()); await H.browser.close(); process.exit(1); };
 await H.run(10); await H.lhd(0);
 // B: four burners, oil valves 50 %, ID fan AUTO above its 14 % force-manual limit
 await H.lightCD();
 /* resume-safe (2026-12-04): a save already on the main valve (LICBR1001A AUTO) keeps it; forcing the start-up valve AUTO as well made
    the two valves fight (level +-145 mm, L.L.) */
 H.vb = !!process.env.VB; const onA = /AUTO/.test(await H.g('LICBR1001A')); if (!onA) await H.T('auto', 'LICBR1001B', OV.v('DRUM_LVL_SV')); else H.noB = 1; H.vm = parseFloat((await H.g('PICMS1002')).split('/')[2]) || 0;

 H.vm = 0;
 const P = () => H.page.evaluate(() => AN.unit);
 const ditlOpen = (d, re) => H.ditl(d, re); /* base.cjs: field REMOTE then the push button, by the screen in LIVE */
 
 const cep = async () => { if (await H.page.evaluate(() => /RUNNING[^|]*=0/.test(''))) return; const o = await H.outs('DITL-61A', 'A RUNNING'); if (/=0$/.test(o) && await H.page.evaluate(() => AN_CYC.levels().hw > -150)) console.log('CEP A start', await H.press('DITL-61A', 1)); };
 const U = () => H.page.evaluate(() => { const U = AN.unit, ts = AN.tcs ? AN.tcs() : {}; return { Pms: U.Pms, Prh: U.Prh, cdP: U.cdP, MW: U.MW, ld: U.tcsT, rpm: U.tb.rpm, st: U.tb.st, step: ts.step, cur: ts.cur, hold: ts.hold || (ts.next ? 'waits: ' + ts.next : ''), Tb: U.Tb, Fc: U.Fc, Qs: U.Qs }; });
 /* the RH blow-off PICHR1391 as the stage 2 save left it (stage 2 sets it 20 %; a fixed 85 opened it at once, YUI 2026-12-27) */
 let rb = parseFloat((await H.g('PICHR1391')).split('/')[2]); if (!isFinite(rb)) rb = 85; console.log('RH blow-off found at ' + rb + ' %');
 let lpOn = 1, roll = null, exc = null, sync = null, load = null, cl = parseFloat((await H.g('FICCL1061A')).split('/')[2]) || 10, lvA = onA ? 1 : 0;
 /* Warm / Hot (from a 150 MW trip): the turbine trip of that trip is still latched (U.tc.trip) and the ATS AUTO does not stay on; the
    operator presses TURBINE RESET (TCS TA-1 RESET P.B., AN.turbine('tripreset')) once the trip inputs are clear */
 const rst = async () => { const t = await H.page.evaluate(() => (AN.unit.tc || {}).trip || ''); if (!t) return;
   /* 12-23: a lockout relay 86G / 86T left operated is reset by hand on the generator panel first (TURBINE RESET does not reset it) */
   const lo = (await H.page.evaluate(() => { const L = AN.unit.lo86 || {}; return !!(L.a || L.b || L.t); })) ? (await H.tcs('gen', { op: 'reset86' })) || 'reset' : '';
   if (lo) console.log('lockout relays -> RESET on the generator panel:', lo);
   console.log('turbine trip latched:', t, '-> TURBINE RESET', JSON.stringify(await H.tcs('tripreset'))); await H.run(5); console.log('  after reset:', JSON.stringify(await H.page.evaluate(() => (AN.unit.tc || {}).trip || 'none')), JSON.stringify(await H.page.evaluate(() => (typeof tcsTripState === 'function' ? tcsTripState(AN.unit).held : null)))); };
 /* YUI 2026-12-28: a Cold save made before the Cold load opened the field breaker (unit.js anUnitCold tcsGenTrip) has 41 closed at
    standstill; with D4 standing the sheet refuses ATS step 4 for good. The operator opens 41 on the Generator panel before EXCITATION */
 { const g = await H.page.evaluate(() => { const g = AN.unit.gen || {}, c = AN.tcs(); return { f41: !!g.f41, step: c.step, st: AN.unit.tb.st }; });
   if (g.f41 && g.step < 4 && g.st !== 'sync' && g.st !== 'load') console.log('41 closed before EXCITATION (save from before the Cold fix): Open 41', JSON.stringify(await H.tcs('gen', { op: 'open41' })), JSON.stringify(await H.page.evaluate(() => AN.unit.gen.f41))); }
 for (let m = 1; m <= 900; m++) { if (!(await go(60))) await stop('D' + m); await cep(); if (m <= 3 || m % 10 === 0) await rst();
   /* YUI 2026-12-26 (live Hot start): TURBINE PREPARATION ends only with CRI 1.25 DRAIN VALVE OPEN (TCA543 A001: the six seat drains full
      open). After a trip from load they stand closed in MANUAL (their sheets open them in AUTO on the 52G OPEN pulse, IBD TC-2 PO 60 s, long
      gone): the operator opens them, MANUAL then OPEN on the page Turbine oil pumps and motors (IBD TC-1 ...); after the 52G closes he puts
      them in AUTO, so the sheet closes them at ICV TO CV TRANSFER COMPLETED */
   if (!H.drnOp && m >= 2) { const DR = [['TC-1', 'msvA'], ['TC-2', 'msvB'], ['TC-7', 'cvA'], ['TC-8', 'cvB'], ['TC-12', 'crvA'], ['TC-13', 'crvB']];
     const st = await H.page.evaluate(k => k.map(x => +((((AN.unit.dev || {}).mov || {})[x] || {}).o || 0)), DR.map(d => d[1]));
     if (st.some(x => !x)) { for (let i = 0; i < DR.length; i++) if (!st[i]) { await H.tcs('ibd', { id: DR[i][0], pb: 'MANUAL' }); await H.tcs('ibd', { id: DR[i][0], pb: 'OPEN' }); }
       await H.run(40); console.log('m' + m + ' turbine drains opened by hand:', JSON.stringify(await H.page.evaluate(k => k.map(x => Math.round(((((AN.unit.dev || {}).mov || {})[x]) || {}).p || 0)), DR.map(d => d[1])))); }
     H.drnOp = 1; }
   if (H.drnOp === 1 && (await H.page.evaluate(() => AN.unit.tb.st === 'sync' || AN.unit.tb.st === 'load'))) { for (const id of ['TC-1', 'TC-2', 'TC-7', 'TC-8', 'TC-12', 'TC-13']) await H.tcs('ibd', { id, pb: 'AUTO' }); H.drnOp = 2; console.log('m' + m + ' 52G closed: turbine drains to AUTO'); }
   const u = await U();
   if (!lpOn && u.cdP < 0.16 || (m === 1)) { await H.T('auto', 'PICHR1003', OV.v('LP_BYP_SV')); lpOn = 1; console.log('LP bypass AUTO at cdP', u.cdP.toFixed(3), await H.g('PICHR1003')); }
   if (lpOn && rb > 0 && u.Prh < 8.2) { rb = Math.max(0, rb - 5); await H.T('man', 'PICHR1391', rb); }
   if (lpOn && rb < 100 && u.Prh > 8.5) { rb = Math.min(100, rb + (u.Prh > 9 ? 10 : 5)); await H.T('man', 'PICHR1391', rb); }
   /* coal by hand on feeder A: hold MSP 123 (HP bypass SV) */
   /* and the bed (Cold 2026-12-05: with the SA header and PA raised to 230 T/H by the air guard the bed fell 729 -> 652 C in 23 min and
      FURNACE TEMP. INADEQUATE FOR COAL FIRING tripped the boiler): the stage 2 bed rule, +1 T/H a minute while the bed is under 720 C and
      not rising; the pressure rule does not take coal away under 700 C (the HP bypass and the blow-off hold the pressure) */
   /* before the roll the steam must come to the RUB CHECK window (ATS CRITERIA A2: MS 380 ~ 420 C at a cold HP metal, Fig. 2; Cold
      2026-12-05: coal 24 ~ 28 T/H for the bed gave MS 495 C and the ATS held at A2): coal -1 T/H a minute while MS is over 420 C, down
      to 5 T/H (the floor of the pressure rule). With the four oil burners in (all oil valves opened) the bed may fall under the furnace lower layer
      permit: DITL-03F trips FURNACE TEMP. INADEQUATE FOR COAL FIRING only with a feeder running and the oil valves not all opened;
      the bed rule (+1 under 720 C) then waits */
   const dTb = u.Tb - (H.tb3 ?? u.Tb); H.tb3 = u.Tb;
   const mst = parseFloat((await H.g('TICMS1004')).split(' ')[1]) || 0, oil4 = (await H.page.evaluate(() => AN.unit.oilF || 0)) > 1.6;
   /* KANA 2026-12-27 (Warm by mouse, piece 4): after the 52G close this +2 T/H a minute ran on top of the pressure rule below. The Warm
      curve at the ordered 45 MW is 100 kg/cm2 and the drum was at 87, rising 0.35 kg/cm2 a minute (under the 0.5 cut): coal 16.7 -> 36.9
      T/H in 10 min at 34 MW (45 MW needs ~32), the HP bypass REMOTE shut, REHEATER OUTLET HEADER TEMP. > 568 C (DITL-26B M.3214) tripped
      the boiler. After the sync the coal follows the pressure only: +1 T/H a minute while the pressure is under the curve and not rising */
   if (sync == null) { if (u.Pms < (PT(u) - 5) && cl < 60) cl += 2; else if (u.Pms > (PT(u) + 3) && cl > 5 && u.Tb > 700) cl -= 2; }
   /* the reheat steam has its own RUB CHECK window (A2 1.72: 395 ~ 425 C at a cold RH bowl, Fig. 3; Cold 2026-12-05 run 2: coal held at
      5 T/H gave RH 386 C and the ATS waited at A2 for 30 min): +1 T/H a minute while RH is under 395 C and MS under 420 C (the TCS panel
      values the ATS reads). One step each 3 min: +1 T/H a minute (5 -> 15 T/H in 10 min) swelled the drum to H.H MFT at minute 17 (run 3) */
   const win = oil4 && (roll == null || (u.step ?? -1) < 3);
   const rht = await H.page.evaluate(() => { const c = (AN.tcs() || {}).crit || {}; return c['1.72'] ? +c['1.72'].val : NaN; });
   /* Phase 14 (YUI 2026-12-12, Hot restart): the windows are the ones the ATS shows (tcs.js tcsCrit 1.71 / 1.72, Fig. 2 / 3 at the HP metal
      and RH bowl temperature), not the cold metal numbers 420 / 395 / 425: after a Hot trip the metal is hot, the window is higher, and
      coal held down to 5 T/H for a 420 C MS took the bed 596 -> 508 C and the steam pressure 124 -> 47 kg/cm2 */
   const [w71, w72] = await H.page.evaluate(() => { const c = (AN.tcs() || {}).crit || {}, w = k => { const m = String((c[k] || {}).txt || '').match(/\((\d+) ~ (\d+) C/); return m ? [+m[1], +m[2]] : null; }; return [w('1.71'), w('1.72')]; });
   const msHi = w71 ? w71[1] : 420, rhLo = w72 ? w72[0] : 395, rhHi = w72 ? w72[1] : 425;
   if (u.Pms < (PT(u) - 5) && cl < 60) {} else if (u.Pms > (PT(u) + 3) && cl > 5 && u.Tb > 700) {}
   /* the windows hold until the ATS ACCELERATION step has started (A3 reads 1.71 again): run 4 rolled at minute 32, then the bed rule raised coal to
      24 T/H, MS went to 441 C and the ATS waited at 100 rpm for 100 min until HP EXHAUST STEAM TEMP. VERY HIGH tripped the turbine */
   else if (win && (mst > msHi || rht > rhHi) && cl > 5) cl -= 1; else if (win && rht < rhLo && mst < msHi && cl < 60 && m % 3 === 0) cl += 1; else if (!win && u.Tb < 720 && dTb <= 0 && cl < 60) cl += 1;
   /* after the 52G close the HP bypass goes to REMOTE (SV = MSP + 2, closed) and the steam has only the CVs at the load up rate: the coal
      follows the pressure (stage 4 rule, Fig 1), cut 2 x the rise when it rises > 0.5 kg/cm2 a minute or MSP > curve + 2, +1 when it falls under the curve */
   { const dp = u.Pms - (H.pp ?? u.Pms); H.pp = u.Pms; if (sync != null && (dp > 0.5 || u.Pms > (PT(u) + 2))) cl = Math.max(5, cl - Math.max(1, 2 * dp)); else if (sync != null && u.Pms < PT(u) - 2 && dp <= 0.1) cl = Math.min(60, cl + 1); }
   await H.T('man', 'FICCL1061A', cl);
   if (H.vb && m % 5 === 0) console.log('W' + m, 'MS', mst.toFixed(0), msHi, 'RH', (+rht).toFixed(0), rhLo + '~' + rhHi, 'Prh', u.Prh.toFixed(2), 'cl', cl, 'Fc', (+u.Fc).toFixed(1), 'Tb', u.Tb.toFixed(0), 'Pms', u.Pms.toFixed(1), 'cur', u.cur, 'win', win, await H.page.evaluate(() => { const c = (AN.tcs() || {}).crit || {}; return Object.values(c).filter(x => x && x.ok === false).map(x => x.no).join(','); }));
   /* level: start-up valve hand assist is in drain(); move to the main valve LICBR1001A when the steam passes 60 T/H (OPERATOR_GUIDE 4.2) */
   /* the start-up valve is given up only when LICBR1001A really took AUTO (Cold 2026-12-05: the A press stayed MANUAL 0 %, the start-up
      valve was closed 5 %/min anyway and the drum went L.L. at minute 10); else the start-up valve keeps the level and the press is tried
      again each minute */
   /* before the roll (Cold: ~100 T/H of steam through the HP bypass for the ~5 h HP warming) OPERATOR_GUIDE 7.4 (MSF < 120 T/H):
      main valve by hand (FICFW1007 M, LICBR1001A M) under the start-up valve LICBR1001B A SV 0 (M.0226: B AUTO only with both M);
      main valve +5 % when the level is under -80 mm and not rising, -3 % over 0 mm or rising > 40 mm a minute, -5 % over 60 mm, once a minute
      (Warm 2026-12-20: without the trend the main valve kept opening while the level already rose from -196 mm, 330 T/H feed against
      100 T/H steam, drum H.H. MFT at minute 7). Cold 2026-12-05: on
      single element (LICBR1001A A) the main valve swung the feedwater 44 ~ 241 T/H against 100 ~ 117 T/H steam and the drum went L.L.
      at minute 148; on the start-up valve alone the drum went L.L. at minute 7; three element (4.6) follows FIQMS1031, which does not
      see the HP bypass steam (FICFW1007 SV 59 T/H at 100 T/H steam), L.L. at minute 7 */
   /* Cold 2026-12-21 (fresh chain from the stage 2 save): the hand rule took LICBR1001A from its own stale MV 15 % while the feedwater
      output FICFW1007 was 0 %, and the main valve passes ~17 T/H per % at 123 kg/cm2: 18 -> 260 T/H of feed at once, +5 % -> 325 T/H
      against 60 T/H of steam, level -233 -> +311 mm (H.H. MFT) in 2 min. Now the operator starts from the valve as it stands (the
      FICFW1007 output) and sets the feed to the steam made (U.Qs, the HP bypass steam included), less 0.5 T/H per mm of level and
      1.5 T/H per mm a minute of rise, at most +-2 % a minute, +-5 % beyond 100 mm; from 20 T/H of steam (Cold HP warming runs at 25 ~ 60 T/H: gated at 60 T/H the
      level fell +99 -> -174 mm under the start-up valve alone before the main valve came in) (Warm w-D starts at -131 mm falling: +2 % a minute let the drum go L.L. at minute 3) */
   if (!lvA && roll == null) await H.fwHand(u.Qs, m); /* base.cjs fwHand: the rule above, shared with stage 2 */
   /* OPERATOR_GUIDE 4.2 at the roll: LICBR1001A A SV 0 (single element on the main valve), start-up valve closed 5 % a minute */
   if (!lvA && roll != null) { await H.T('auto', 'LICBR1001A', OV.v('DRUM_LVL_SV')); await H.run(3); const ga = await H.g('LICBR1001A');
     if (/AUTO/.test(ga)) { lvA = 1; await H.T('man', 'LICBR1001B', parseFloat((await H.g('LICBR1001B')).split('/')[2]) || 0); H.noB = 1; console.log('level to LICBR1001A', ga); }
     else if (m % 10 === 1) console.log('LICBR1001A did not take AUTO, start-up valve keeps the level', ga); }
   if (lvA) { const b = parseFloat((await H.g('LICBR1001B')).split('/')[2]) || 0; if (b > 0) await H.T('man', 'LICBR1001B', Math.max(0, b - 5)); }
   /* main steam stop MOV: the warming bypass MV-MS1392 first, the MOV MV-MS1391 10 min later (DITL-38) */
   if (m === 1) { await H.T('auto', 'TICLO1002', OV.v('LUBE_OIL_SV')); console.log('lube oil temp control', await H.g('TICLO1002')); }
   if (m === 1) console.log('MV-MS1392', await ditlOpen('DITL-38 #MV-MS1392', 'OPEN P\\.?B\\.?$'));
   /* LP bypass desuperheater spray block valve XV-CD1114 in AUTO (DITL-66 row 5 AUTO MODE SELECTED M.0522, the maintained CRT
      selection; as the 150 MW plant has it, bypass-spray-auto.js): it opens on the spray demand TICHR1012.MV (row 6). Closed, no spray
      reaches TICHR1012 (unit.js U.spr), the LP bypass outlet stays at 300 C and the LP bypass drops to MANUAL 0 % within 5 min, which
      holds the ATS at criteria 1.8 / B3 / B5 (Cold 2026-12-05 runs 2 and 5) */
   if (m === 1) console.log('XV-CD1114 AUTO', H.LV ? await H.press('DITL-66', 4) : await H.page.evaluate(() => { WORLD.live = true; return WORLD.dset(S.sheets.find(x => x.name.endsWith('DITL-66')).name, 4, true); }));
   if (m === 11) console.log('MV-MS1391', await ditlOpen('DITL-38 #MV-MS1391', 'OPEN P\\.?B\\.?$'));
   if (m === 3 || m === 13) console.log('MS MOVs', await H.outs('DITL-38 #MV-MS1392', 'FULL'), '|', await H.outs('DITL-38 #MV-MS1391', 'FULL'), 'Pmsv', await H.page.evaluate(() => AN.unit.Pmsv));
   /* the turbine takes its main steam through MV-MS1391 (U.msG): shut, the HEAT SOAK CONTROL of the acceleration (TCE207 A007) hands the speed to
      the CVs with no steam behind them and the roll stalls (YUI 2026-12-25). A refused open stops the run here, not 2 h later */
   if (m === 13 && !/FULL OPENED · CRT=1/.test(await H.outs('DITL-38 #MV-MS1391', 'FULL OPENED'))) throw new Error('MV-MS1391 did not open (DITL-38)');
   if (/MAN/.test(await H.g('PICHR1003')) && sync == null) { await H.T('auto', 'PICHR1003', OV.v('LP_BYP_SV')); if (m % 10 === 0) console.log('LP bypass back to AUTO', await H.g('PICHR1003')); }
   /* ATS: AUTO on, HOLD OFF once the hold condition has cleared; a refused step is logged (TCS 310SC90-775) */
   /* the ATS state is read; each push is H.tcs (a click on the Turbine start / Turbine operation page in LIVE) */
   if (lpOn) { const c = await H.page.evaluate(() => { const c = AN.tcs(); return { auto: !!(c.aux && c.aux.auto) /* AN.tcs() keeps the ATS AUTO under aux */, hold: c.hold || '', cur: c.cur, step: c.step }; }); let st = '';
       /* WARM_TEST=1 (YUI 2026-12-25, coordinator "HP warming gamit ang mouse, mula sa save"): from a save at the roll pressure, the ATS step 1
          HP WARMING to its end (step 1 done, no step running), then the end; FAIL with no end in 300 min (Cold OPERATOR_GUIDE ~5 h) */
       /* step >= 0 alone: in AUTO the ATS goes on to the next step at once, so "no step running" was never seen (live 2026-12-25: the warming
          ended at m79 and the run went on to the roll) */
       if (process.env.WARM_TEST) { if (c.step >= 0) { await say('PASS HP warming done at minute ' + m); await H.save('c-warm-done.json'); await H.browser.close(); process.exit(0); }
         if (m >= 300) { console.log('FAIL HP warming not done in 300 min: step ' + c.step + '/' + c.cur + ' ' + c.hold); await H.browser.close(); process.exit(1); } }
       if (!c.auto) st += 'auto ' + JSON.stringify(await H.tcs('auto', 1)) + ' '; if (/press HOLD OFF/.test(c.hold)) st += 'holdoff ' + JSON.stringify(await H.tcs('holdoff')) + ' ';
       const nm = ['warm', 'prep', 'rub', 'accel', 'excite', 'sync', 'loadup']; if (c.cur < 0 && c.step < 6) { const k = nm[c.step + 1]; st += k + ' ' + JSON.stringify(await H.tcs(k, 45)); }
     if (st && (m % 10 === 0 || /holdoff|auto /.test(st))) console.log('m' + m + ' ATS:', st.slice(0, 200));
     /* Phase 14 (YUI 2026-12-13, roll on the TCS sheets): before the roll the operator resets the TCS alarms (ANN RESET, CRT TCE050 IKR):
        the AI / valve diagnostics latch an abnormal until it (AI DIAG.MD, VALVE DIAGNOSIS FFS), e.g. the MSV LVDT while the MSV opens.
        The generator frequency AI (TCA321, 55 ~ 65 Hz) reads under its range at a low speed and keeps CRI 1.2 TCS NORMAL not OK, so the
        operator takes CRI 1.2 out with its CRITERIA BYPASS push button (CRI MONT.MD on TCA550) */
     /* YUI 2026-12-25 (live roll at x5): the bypass of a criterion lasts only while a step asks it (CRI MONT.MD, 310SC90-795 sheet 11);
        between step 1 and step 2 nothing asks 1.2, the bypass drops, and in the rub check at < 55 Hz 1.2 is not met again: the ATS waited at
        step 2 with the turbine coasting to 13 rpm. The operator presses the bypass again whenever the page shows it (not only before the roll) */
     if (m >= 2) { const f = await H.page.evaluate(() => { const p = AN.tce(), g = k => +p.v[p.idx.get(k)] > 0.5; return [g('TCA822:or003') || g('TCA822:or004'), g('TCA550:m2.EX') || g('TCA550:m2.STPIN')]; }); let r = '';
         if (f[0]) r += 'ANN RESET ' + (await H.tcs('tce', { port: 'CRT:TCE050.TCE050_1_IKR', ms: 1500 })) + (await H.tcs('tce', { port: 'CRT:TCE050.TCE050_1_IYS', ms: 1500 }));
         if (f[1]) r += 'CRI 1.2 BYPASS ' + (await H.tcs('tce', { port: 'CRT:TCA550.m2.BYPASS', ms: 1500 }));
         if (r) console.log('m' + m + ' TCS panel:', r); }
     if (roll == null && u.rpm > 50) { roll = m; console.log('ROLLING at', m); }
     /* ROLL_TEST=1 (YUI 2026-12-25, roll stall): the roll test from a pre-roll save of any start type: the ATS from the rub check to 1800 rpm
        within 120 plant minutes of the roll, no trip (an MFT stops the run in go()). tests/scenarios/phase14-roll-1800.cjs runs it per save */
     if (process.env.ROLL_TEST) { const pf = 'roll test at ' + u.Pms.toFixed(1) + ' kg/cm2 (' + MODE + '): ', to = +process.env.ROLL_TEST === 3600 ? 3585 : 1785 /* ROLL_TEST=3600: to rated speed (live run, 240 min) */, lim = to > 2000 ? 240 : 120;
       if (roll != null && u.rpm >= to) { console.log('PASS ' + pf + 'rub check -> ' + u.rpm.toFixed(0) + ' rpm, ' + (m - roll) + ' min after the roll'); if (to > 2000) await H.save('c-3600.json') /* the live run goes on from rated speed (buttons with the breaker open, then sync) */; await H.browser.close(); process.exit(0); }
       if ((roll == null && m >= 90) || (roll != null && m - roll > lim)) { console.log('FAIL ' + pf + (roll == null ? 'no roll in 90 min' : 'at ' + u.rpm.toFixed(0) + ' rpm ' + (m - roll) + ' min after the roll')); await H.browser.close(); process.exit(1); } }
     if (sync == null && u.MW > 0.5 && u.step >= 5) { sync = m; console.log('SYNC at', m, 'MW', u.MW.toFixed(1)); await H.T('rem', 'PICHR1003'); } }
     /* Cold 2026-12-21: the TCS sheet keeps CRI 1.5 REHEAT STEAM PRESS. NOT LOW (TCA532 CPL A003, 7.0 barg) in the step execution criteria
        of steps 1 ~ 5 (TCA551 m1 EX K 011111000), so the SYNCH. & INITIAL LOAD step does not finish while the reheat pressure is low.
        At the Cold initial load (6.8 MW) the HP turbine passes ~25 T/H and the reheat sits at 1.7 kg/cm2 with both bypasses in REMOTE
        (closed): the ATS waited at step 5 for 150 min. The operator keeps the bypass operation through the initial load: HP bypass
        PICMS1006 AUTO SV at the start type's curve (as before the sync) and LP bypass PICHR1003 AUTO SV 7.6, and gives them back to REMOTE once step 5 is
        finished (probe from the stage 3 save at step 5: reheat 1.7 -> 7.4 kg/cm2 in 8 min, step 5 finished at minute 6) */
     if (u.MW > 0.5 && u.cur === 5 && !H.ilb && u.Prh < 7.3) { H.ilb = 1; await H.T('auto', 'PICMS1006', Math.max(PT(u), Math.round(u.Pms))); /* not below the pressure: an SV under it opens the HP bypass to blow the drum down (Warm 2026-12-24, SV 80 at 120: bypass 100 %) */ await H.T('auto', 'PICHR1003', OV.v('LP_BYP_SV')); console.log('m' + m, 'initial load: bypasses AUTO for CRI 1.5', await H.g('PICMS1006'), await H.g('PICHR1003')); }
     if (H.ilb === 1 && u.cur !== 5 && u.step >= 5) { H.ilb = 2; await H.T('rem', 'PICMS1006'); await H.T('rem', 'PICHR1003'); console.log('m' + m, 'step 5 done: bypasses REMOTE', await H.g('PICMS1006'), await H.g('PICHR1003')); }
   if (false) { const r = 0; if (!r) { load = m; console.log('LOADUP 45 at', m); } else if (m % 5 === 0) console.log('loadup refused', r); }
   if (m % 10 === 0) await say('D' + m + 'm rpm ' + u.rpm.toFixed(0) + ' st ' + u.st + ' step ' + u.step + '/' + u.cur + ' hold ' + String(u.hold || '').slice(0, 160) + ' MW ' + u.MW.toFixed(1) + ' Prh ' + u.Prh.toFixed(1) + ' cdP ' + u.cdP.toFixed(3) + ' rb ' + rb + ' cl ' + cl + ' ' + await H.g('PICMS1006') + ' ' + await H.g('PICHR1003'));
   if (m % 30 === 0) await H.save('c-M.json');
   if (u.MW > 44.5) { console.log('45 MW at', m); await H.save('c-45.json'); break; } }
 console.log('DONE', H.errs.slice(0, 2)); await H.browser.close(); })();
