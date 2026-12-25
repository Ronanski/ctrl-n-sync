/* Stage 6 (from the stage 5 save "150 MW held 30 min", Cold path): the feedwater heaters into service as an operator does, then
   150 -> 90 -> 45 MW with the unit load demand. On the Cold path the five extraction MOVs MV-TS1001 ~ 1005 (DITL-94 ~ 98) stand closed
   in MANUAL: the deaerator water and the feedwater to the economizer are ~53 C (st150: HPH No.2 outlet 245 C), so 150 MW needs ~100 T/H
   of coal (design 89), the feeder demand reaches the ABC-004C HIGH MONITOR 33.32 % and the coal master drops to MANUAL.
   Heaters: the drain level controllers LICHD A first (their own SV), then each MOV REMOTE (field) and OPEN P.B., the lowest pressure
   first (No.5 LPH -> No.4 -> No.3 deaerator -> No.2 / No.1 HPH), 5 min apart. Pass: coal at 150 MW, then 90 MW and 45 MW each held
   30 min, no trip. Usage: node 6-heaters-and-load-down.cjs dist/logic-sim-*.html <150 MW save.json> [out.json] */
const OV = require('../../../tools/model/operator-values.cjs'); /* typed numbers: one place, source beside each */
const SC = require('../../../tools/model/startup-curve.cjs'); /* FHI Fig 5 BOILER COLD SHUTDOWN: the load-down pressure and rate */
(async () => { const H = await require('./base.cjs')(process.argv[2], process.argv[3]);
 /* the pressure the operator holds while a master is not AUTO: the FHI load-down curve at the load (Fig 5: 127 at 60 %, 126 at 40 %,
    100 at 30 %; was a fixed 123) */
 /* the curve at the load ORDERED (TCS target load TCE970-1, U.tcsT), not the MW: with the generator on the governor reference the MW follows the pressure, so a curve read at the MW chases itself up (Warm stage 4 2026-12-24: 45 -> 58 MW, 100 -> 123 kg/cm2) */
 const PT = u => SC.shPct('down', ((Number.isFinite(u.ld) && u.ld > 0 ? u.ld : +u.MW || 0) / 150) * 100);
 const out = process.argv[4] || 'c-down.json';
 const num = (s, i) => parseFloat(String(s).split(' ')[1].split('/')[i]);
 const pv = async t => num(await H.g(t), 0), mv = async t => num(await H.g(t), 2), mode = async t => (await H.g(t)).replace(/.*\d/, '');
 /* an address of the sheets (M.xxxx, I.xxxx) as the drawing labels it */
 const adr = (a, sh) => H.page.evaluate(([a, sh]) => { for (const s of AN.sheets) { if (sh && s.name !== sh) continue; const T = s.S; if (!T) continue; for (const n in T.lab) if (T.lab[n] && String(T.lab[n].t).trim() === a) return +T.rt.v[n]; } return null; }, [a, sh]);
 /* a CRT push button of an analog sheet (hmi-mock.js data-apb): the input of that address at 1 for 2.5 s of plant time, then 0 */
 const apb = async (sh, a) => { if (H.LV) return H.LV.apb(sh, a); /* LIVE: the button on its page (Feedwater 3 ELEMENT) */ const set = x => H.page.evaluate(([sh, a, x]) => { const T = AN.sheets.find(s => s.name === sh).S; let k = 0; for (const n of T.ext) { const t = T.lab[n] && String(T.lab[n].t).trim(); if (t === a && T.rt.force[n] === undefined) { T.rt.ext[n] = x; k++; } } AN.settle(); return k; }, [sh, a, x]); const k = await set(1); await H.run(2.5); await set(0); return k; };
 const U = () => H.page.evaluate(() => { const U = AN.unit, c = AN.tcs(); return { Tb: U.Tb, Pms: U.Pms, Prh: U.Prh, MW: U.MW, ld: U.tcsT, Qs: U.Qs, Qfw: U.fwQp, st: U.tb.st, step: c.step, cur: c.cur, hold: c.hold, Fc: U.Fc }; });
 const mft = async () => /SER=1/.test(await H.outs('DITL-03A', 'MASTER FUEL TRIP'));
 const lvl = () => pv('LICBR1001');
 const tags = ['PICHR1003', 'PICHR1391', 'FICFW1007', 'LICBR1001', 'FIC-CF', 'FIC-CM', 'HS-COAL', 'FICFA1071', 'FICFA1081', 'AICFG112', 'PIC-COBM', 'HIC-BM', 'EIC-TM', 'HIC-ULD', 'TICBR1130', 'TICBR1140', 'TICBR1150', 'TICMS1004', 'TICHR1002', 'PICFG108'];
 const modes = async () => (await Promise.all(tags.map(async t => t + ' ' + (await mode(t))))).join(', ');
 const say = async w => { const u = await U(); console.log(w + ' | MW ' + u.MW.toFixed(1) + ' bed ' + (+u.Tb).toFixed(0) + ' MSP ' + u.Pms.toFixed(1) + ' Prh ' + u.Prh.toFixed(1) + ' Qs ' + u.Qs.toFixed(0) + ' Qfw ' + u.Qfw.toFixed(0) + ' coal ' + u.Fc.toFixed(1) + ' lvl ' + (await lvl()).toFixed(0) + ' MST ' + (await pv('TICMS1004')).toFixed(0) + ' RHT ' + (await pv('TICHR1002')).toFixed(0) + ' O2 ' + (await pv('AICFG112')).toFixed(1) + ' step ' + u.step + '/' + u.cur + ' ' + String(u.hold || '').slice(0, 60)); };
 const log = (...a) => console.log('  ' + a.join(' '));

 /* a DITL MOV: the REMOTE field switch first (the row whose service is REMOTE), then the OPEN P.B. row */
 const movOpen = async d => { const [rr, r0] = await H.page.evaluate(d => { const sd = S.sheets.concat(WORLD.inst || []).find(z => z.name.endsWith(d)); const rr = []; let r0 = -1; for (let r = 0; r < 30; r++) { let n = ''; try { n = DREAD.inName(sd, r); } catch (e) {} if (/SHUT-OFF MOV REMOTE$/.test(n) && !DUI.rowVal(sd, r)) rr.push(r); if (/OPEN PB$/.test(n) && r0 < 0) r0 = r; } return [rr, r0]; }, d);
   /* the field REMOTE selector: its faceplate REMOTE in LIVE (was LS_OP.fieldRow in the page, a JS step) */
   if (H.LV) { for (const r of rr) await H.LV.press(d, r, 'REMOTE'); } else await H.page.evaluate(([d, rr]) => { const sd = S.sheets.concat(WORLD.inst || []).find(z => z.name.endsWith(d)); WORLD.live = true; for (const r of rr) LS_OP.fieldRow(sd.name, r, true, 'REMOTE'); }, [d, rr]);
   /* the REMOTE status reaches the OPEN logic on the next scan: run 3 s before the press */
   await H.run(3); return r0 >= 0 ? 'row ' + r0 + ' ' + (await H.press(d, r0)) : 'no OPEN PB'; };
 const heat = () => H.page.evaluate(() => { const U = AN.unit; return 'DA ' + (U.da ? U.da.T.toFixed(0) : '?') + ' C, HPH out ' + U.hpT2 + ' C, MOV ' + JSON.stringify(U.hpMov) + ' coal ' + U.Fc.toFixed(1) + ' O2 ' + (+U.o2v).toFixed(1); });
 let mBad = '', pLo = 1e9, pHi = -1e9, lmax = 0, n150 = 0, n90 = 0, n45 = 0, phase = 'heat', done = {}, coalAt150 = null, tgt = null, tLd = null;
 /* resume (argv[5] = 'd45'): start from the 90 MW save of this stage (heaters, RH and 90 MW for 30 min already passed there) */
 const from = process.argv[5] || ''; if (from === 'd45') { phase = 'd45'; await H.T('man', 'HIC-ULD', OV.v('LOAD_45')); log('ULD 45 (resume from the 90 MW save)'); }
 /* resume (argv[5] = 'd90'): a save taken on the way down to 90 MW or in its hold (-m / -120 saves; the heaters already in). The 2 h local
    piece ends before the 90 MW hold does from the 150 MW start (KANA 2026-12-24): the next piece goes on at ULD 90, not back to the heater step */
 if (from === 'd90') { phase = 'd90'; await H.T('man', 'HIC-MWRL', SC.rateMW('down')); await H.T('man', 'HIC-ULD', OV.v('LOAD_90')); log('ULD 90 (resume on the way to 90 MW)'); }
 const crossed = {}; /* save points on the way down (coordinator 2026-12-24: 150, 120, 90, 60, 45 MW) */
 const once = async (k, f) => { if (!done[k]) { done[k] = 1; const r = await f(); log(k, r == null ? '' : r); } };
 const slow = u => { const dp = u.Pms - (H.pP ?? u.Pms); H.pP = u.Pms; if (u.m % 3) return 0; if (u.Pms > (PT(u) + 3) && dp > -0.3) return -0.5; if (u.Pms < (PT(u) - 5) && dp < 0.3) return 0.5; return 0; };
 await H.run(5); log('start', await modes()); log('start', await heat()); H.lastMW = (await U()).MW;
 for (const t of ['LICHD11011', 'LICHD11012', 'LICHD11021', 'LICHD11022', 'LICHD11031', 'LICHD11032', 'LICHD11051', 'LICHD11052', 'LICHD11061', 'LICHD11062']) { const s = num(await H.g(t), 1); await H.T('auto', t, s); }
/* REMOTE (AOI 2026-12-22): the RH outlet set point is ABC-020 S2-LN6 (488 C at 45 MW, 538 C from 112 MW) through the SV switch of
   TICHR1002A on its REMOTE leg. A force manual (HICHR1002A.MAN) puts that switch on LOCAL and it stays there until the operator
   selects REMOTE (plant.js "force manual cancels REMOTE"); without it the SV held 538 at 45 MW. AUTO at its PV then REMOTE (KANA audit 2026-12-24: the typed 538 had no source of its own) */
 const rhAuto = async () => { await H.T('auto', 'HICHR1002A') /* no value: a MAN station in AUTO follows its AUTO-MV leg (ABC-020); the live arrows in AUTO held it at 10 % before 2026-12-25 */; await H.T('auto', 'TICHR1002A', await pv('TICHR1002A')) /* at its PV: the R right after takes the SV of ABC-020 S2-LN6 */; await H.T('rem', 'TICHR1002A');
    const r = await H.page.evaluate(() => { const sd = S.sheets.concat(WORLD.inst || []).find(z => z.name.endsWith('DITL-35')); for (let i = 0; i < 30; i++) { let n = ''; try { n = DREAD.inName(sd, i); } catch (e) {} if (/OPEN/.test(n) && !/COMMAND|OPENED/.test(n) && /M\.\d/.test(n)) return i; } return -1; });
    const p = r >= 0 ? await H.press('DITL-35', r) : 'no OPEN PB'; await H.run(30); await H.T('auto', 'TICHR1002', OV.v('RH_OUT_SV'));
    return 'DITL-35 row ' + r + ' ' + p + ' | ' + (await H.g('HICHR1002A')) + ' ' + (await H.g('TICHR1002A')) + ' ' + (await H.g('TICHR1002')); };
log('RH temperature', await rhAuto());
 const movs = ['DITL-98', 'DITL-97', 'DITL-96', 'DITL-95', 'DITL-94'];
 for (let m = 1; m <= 600; m++) {
   await H.run(60); await H.hwGuard(); /* hotwell / make-up bypass guard (base.cjs) */
   if (await mft()) { console.log('MFT at minute ' + m + ' (TCS trip: ' + (await H.page.evaluate(() => AN.unit.tc && AN.unit.tc.trip)) + '): ' + ((await H.outs('DITL-06')) + ' | ' + (await H.outs('DITL-05'))).split(' | ').filter(x => /=1$/.test(x) && /FIRST/.test(x)).join(', ')); break; }
   const u = await U(); u.m = m; if (u.st !== 'load') { console.log('turbine left load at minute ' + m + ': ' + u.st + ' ' + (await H.page.evaluate(() => AN.unit.tc && AN.unit.tc.trip))); break; }
   lmax = Math.max(lmax, Math.abs(await lvl()));
   /* Phase 14 ACCEPTANCE Part 2 Condensate (record only, no pass rule here): the hotwell and deaerator levels (AN_CYC.levels, mm) and any
      level alarm of the condenser / hotwell / deaerator standing in the alarm list (AN.laneAlm) through the heaters and the load change */
   { const q = await H.page.evaluate(() => { const v = AN_CYC.levels(), a = (AN.laneAlm ? [...AN.laneAlm(new Map())] : []).map(x => String((x[1] && x[1].nm) || x[0])).filter(t => /HOTWELL|DEAERATOR.*LEVEL|CONDENSER.*LEVEL|STORAGE TANK.*LEVEL/i.test(t)); return { hw: v.hw, da: v.da, a }; });
     H.cd = H.cd || { hw: [1e9, -1e9], da: [1e9, -1e9], a: new Set() }; H.cd.hw = [Math.min(H.cd.hw[0], q.hw), Math.max(H.cd.hw[1], q.hw)]; H.cd.da = [Math.min(H.cd.da[0], q.da), Math.max(H.cd.da[1], q.da)]; q.a.forEach(t => H.cd.a.add('m' + m + ' ' + phase + ' ' + t));
     if (m % 10 === 0) log('m' + m, 'levels hotwell ' + (+q.hw).toFixed(0) + ' DA ' + (+q.da).toFixed(0) + ' mm' + (q.a.length ? ' ALARM ' + q.a.join('; ') : '')); }
   /* heaters: one MOV every 5 min */
   const k = Math.floor((m - 1) / 5); if ((m - 1) % 5 === 0 && k < movs.length) log('m' + m, movs[k], await movOpen(movs[k]), await heat());
   /* coal by hand while FIC-CM is MANUAL (the HIGH MONITOR); R again once the feeder demand is below it, then the masters A */
   if (!/REM/.test(await mode('FIC-CM'))) { const g = await H.g('FIC-CM'), q = slow(u); if (q) await H.T('man', 'FIC-CM', num(g, 2) + q * 2);
     const d = (await adr('SI0141', 'ABC-004A')) - num(g, 0); if (m > 25 && (await adr('M.0130', 'ABC-004A')) === 0 && Math.abs(d) < 1.5) { await H.T('rem', 'FIC-CM'); await H.run(20); log('m' + m, 'FIC-CM back to R', await H.g('FIC-CM'), await heat()); }
     else if (m > 25 && m % 5 === 0) { const b = await H.page.evaluate(() => +LS_LIVE.mvOf(LS_LIVE.fp('HIC-BM'))); await H.T('man', 'HIC-BM', Math.max(0, b - Math.sign(d) * 0.5)); if (m % 10 === 0) log('m' + m, 'FIC-CM', g, 'SI0141 - coal', d.toFixed(1), 'M.0130', await adr('M.0130', 'ABC-004A')); } }
   if (/REM/.test(await mode('FIC-CM')) && !/AUTO/.test(await mode('PIC-COBM')) && Math.abs(u.Pms - PT(u)) < OV.v('MSP_HAND_BAND') && u.Qs > 230 && (await adr('M.2013')) === 0) { await H.T('auto', 'PIC-COBM', num(await H.g('PIC-COBM'), 0) /* bumpless at the PV; then base.cjs mspGuard moves the SV to the HB + line drop goal at 2.1 kg/cm2 a minute (tools/model/msp-sv.cjs, KANA 2026-12-23; was 123, no source) */); await H.T('auto', 'HS-COAL'); await H.T('auto', 'HIC-BM'); await H.run(5); log('m' + m, 'boiler master', await H.g('PIC-COBM'), 'HIC-BM ' + (await mode('HIC-BM')), 'I.0082 ' + (await adr('I.0082'))); }
   if (/AUTO/.test(await mode('PIC-COBM')) && !/AUTO/.test(await mode('EIC-TM'))) { const e = await H.page.evaluate(() => +LS_LIVE.mvOf(LS_LIVE.fp('EIC-TM'))); if (Math.abs(e - u.MW) < 2) { await H.T('auto', 'EIC-TM'); log('m' + m, 'EIC-TM', await mode('EIC-TM')); } }
   /* OPERATOR_GUIDE 7.2 / 7.5 (PR-OPE-5003): MSF < 220 T/H = BU-CMD M.2013, HIC-BM and EIC-TM M by the logic, CCS out. The operator holds
      MSP with HIC-BM M and walks the TCS target down at the Fig 5 rate (0.78 %/min = 1.17 MW/min; was 1.5) only while MSP is inside the curve +- 3 and steady (|dP| < 0.5 a minute).
      HIC-BM moves on the pressure RATE: k = 0.05 (curve - P) - 1.0 dP a minute, max 1 %. The drum pressure integrates heat in minus steam out,
      and the CFB bed answers a coal move only after ~10 ~ 15 min (HIC-BM held at 45 MW: bed 824 -> 783 C in 20 min, MSP -1.2 a minute);
      a rule on the pressure itself (k = 0.25 (123 - P) - 1.5 dP, run e) kept turning past the target: MSP 115 ~ 130 at 45 MW. */
   /* YUI 2026-12-24 (live rehearsal at x1, 90 -> 57.8 MW in 2 h = 0.27 MW/min): the TCS target stepped only while MSP sat inside
      123 +- 3, but the pressure of the load (msp-sv.cjs goal: HB sliding line + line drop, the SV of every other test operator) is ~126
      below 90 MW, so MSP 126.6 ~ 127 held the steps for most minutes (10 steps in 80 min). Now (KANA 2026-12-24) the FHI Fig 5 curve gives both
      the pressure (PT) and the rate (1.17 MW a plant minute), and the step follows the plant clock */
   /* KANA 2026-12-25 (load-down below 60 MW at 0.1 ~ 0.2 MW a minute, Fig 5 asks 0.43 ~ 0.56): on the governor reference the MW follows the
      pressure, and Fig 5 drops the pressure 26 kg/cm2 from 40 % to 30 % (about 1 kg/cm2 a minute at its own rate). The rule above braked
      every pressure fall (- 1.0 dP), so the pressure fell about 0.3 a minute. Step test at 54 MW (HIC-BM -2 %): coal burns within 1 min,
      bed 7 ~ 8 min, heat to the water about 6 min; the plant was not the limit. Now the brake is on the rate error against the fall the
      curve plans at its own load rate (dPT = slope of SH_P.down x the Fig 5 rate), and the TCS step waits on that rate error */
   if (phase === 'd45' && !/AUTO/.test(await mode('HIC-BM'))) {
     const dP = u.Pms - (H.bP ?? u.Pms); H.bP = u.Pms; const pt = PT(u), lp = (Math.min(tgt ?? u.MW, u.MW) / 150) * 100, dPT = tgt != null && tgt > 45 ? -(SC.shPct('down', lp) - SC.shPct('down', lp - 1)) * SC.rateDownPct(lp) : 0 /* the pressure fall a minute the Fig 5 curve plans at its own load rate (kg/cm2 per % x % a minute) */, eR = dP - dPT; const k = Math.max(-1, Math.min(1, 0.05 * (pt - u.Pms) - 1.0 * eR));
     const b = await H.page.evaluate(() => +LS_LIVE.mvOf(LS_LIVE.fp('HIC-BM'))); if (Math.abs(k) >= 0.1) { /* LIVE: the faceplate arrows move 1 % a press, so the small per-minute steps add up in the wanted value (as stage 5 H.bmW) */ H.bmW = H.bmW != null && Math.abs(H.bmW - b) < 3 ? H.bmW + k : b + k; await H.T('man', 'HIC-BM', Math.max(0, H.bmW)); }
     /* the Fig 5 step per PLANT minute: in LIVE a pass of this loop takes more than one plant minute (the clicks run at x1 while the plant
        runs), so the step follows the plant clock AN.unit.t, not the pass count (YUI r7 2026-12-24: 0.47 MW/min with a step per pass) */
     const tNow = await H.page.evaluate(() => AN.unit.t), dm = tLd == null ? 1 : Math.max(0, (tNow - tLd) / 60); tLd = tNow;
     if (tgt == null) tgt = u.MW; /* a LOAD UP pressed again in NORMAL OPERATION (step 7 done) keeps cur 6 until TCA526 FINISH; the operator still sets a new target (live d45 2026-12-25: stalled 40 min at 70 MW) */ if ((u.cur < 0 || (u.cur === 6 && u.step >= 7)) && Math.abs(u.Pms - PT(u)) < OV.v('MSP_HAND_BAND') && Math.abs(eR) < 0.5 * Math.max(1, dm) && tgt > 45) { tgt = Math.max(45, Math.min(tgt, u.MW) - SC.rateMWdownAt((Math.min(tgt, u.MW) / 150) * 100) * dm); /* the Fig 5 segment rate */ await H.T('tcs', 'loadup', { mw: tgt, rate: SC.RATE.down }); }
     if (m % 10 === 0) log('m' + m, 'BU-CMD by hand: HIC-BM ' + (b + k).toFixed(1) + ' %, TCS target ' + tgt.toFixed(1)); }
   /* load: 150 held while the heaters go in and the masters return, then ULD 90, then 45 */
   if (phase === 'heat' && m > 30 && /AUTO/.test(await mode('EIC-TM')) && u.MW > 147) { n150++; if (n150 >= 10) { phase = 'd90'; coalAt150 = u.Fc; await say('150 MW with heaters, ' + await heat()); await H.save(out.replace('.json', '-150hx.json')); await H.T('man', 'HIC-MWRL', SC.rateMW('down')); await H.T('man', 'HIC-ULD', OV.v('LOAD_90')); log('ULD 90'); } }
   if (((phase === 'd90' && Math.abs(u.MW - 90) < 2) || (phase === 'd45' && Math.abs(u.MW - 45) < 2)) && !mBad) { const b = await H.holdModes(); if (b) { mBad = phase + ' minute ' + m + ': ' + b; log('HOLD FAIL, out of mode at ' + mBad); } }
   if (phase === 'd90' && Math.abs(u.MW - 90) < 2) { n90++; if (n90 >= 30) { phase = 'd45'; await say('90 MW held 30 min'); await H.save(out.replace('.json', '-90.json')); await H.T('man', 'HIC-ULD', OV.v('LOAD_45')); log('ULD 45'); } }
   if (phase === 'd45' && Math.abs(u.MW - 45) < 2) { n45++; pLo = Math.min(pLo, u.Pms); pHi = Math.max(pHi, u.Pms); if (n45 >= 30) { await say('45 MW held 30 min'); await H.save(out); break; } }
   for (const [k, w] of [['120', 120], ['60', 60]]) if (!crossed[k] && phase !== 'heat' && u.MW <= w && H.lastMW > w) { crossed[k] = 1; await H.save(out.replace('.json', '-' + k + '.json')); await say(k + ' MW save'); }
   H.lastMW = u.MW; /* a crossing, not a resume below the mark */
   if (m % 10 === 0) await say('m' + m + ' ' + phase + ' ' + (await heat()) + (process.env.VB ? ' ' + (await modes()) : ''));
   /* a resume point every 20 min (live run 2026-12-24: a 1 h piece stopped at 63.6 MW with no save to go on from) */
   if (m % 20 === 0) await H.save(out.replace('.json', '-m.json'));
 }
 if (H.cd) console.log('CONDENSATE hotwell ' + H.cd.hw.map(x => x.toFixed(0)).join(' ~ ') + ' mm, deaerator ' + H.cd.da.map(x => x.toFixed(0)).join(' ~ ') + ' mm, level alarms: ' + ([...H.cd.a].slice(0, 20).join(' | ') || 'none'));
 const ok = !mBad && (from === 'd45' || ((coalAt150 != null || from === 'd90') && n90 >= 30)) && n45 >= 30 && lmax < 150; if (mBad) console.log('stations out of their hold mode: ' + mBad);
 console.log((ok ? 'PASS' : 'FAIL') + ' coal at 150 MW with heaters ' + (coalAt150 == null ? '-' : coalAt150.toFixed(1)) + ' T/H, 90 MW ' + n90 + ' min, 45 MW ' + n45 + ' min (MSP ' + pLo.toFixed(1) + ' ~ ' + pHi.toFixed(1) + '), drum max ' + lmax.toFixed(0) + ' mm', H.errs.slice(0, 2));
 await H.browser.close(); process.exit(ok ? 0 : 1); })();
