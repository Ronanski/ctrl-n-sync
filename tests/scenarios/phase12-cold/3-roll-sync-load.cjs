/* Stage 3 (from the stage 2 save with the vacuum not yet made): start-up ejector DITL-54, LP bypass AUTO once the condenser is under
   0.16 ata (PS-CD1110 2oo3 blocks it above), RH blow-off by RH pressure, level to LICBR1001A at > 60 T/H (OPERATOR_GUIDE 4.2), lube oil
   TICLO1002 AUTO (else 99 C bearing oil holds the ATS at 1800 rpm), MV-MS1392 then MV-MS1391 open (DITL-38; else the ATS reads 0 main
   steam pressure), ATS AUTO with HOLD OFF, steps to SYNC and LOAD UP 45 MW. */
(async () => { const H = await require('./base.cjs')(process.argv[2], process.argv[3]);
 const lv = () => H.page.evaluate(() => +LS_LIVE.pvOf(LS_LIVE.fp('LICBR1001B')));
 const mft = async () => /SER=1/.test(await H.outs('DITL-03A', 'MASTER FUEL TRIP'));
 const fo = async () => ((await H.outs('DITL-06')) + ' | ' + (await H.outs('DITL-05'))).split(' | ').filter(x => /=1$/.test(x) && /FIRST/.test(x)).join(', ');
 const drain = async () => { const l = await lv(), P = await H.page.evaluate(() => AN.unit.Pd), st = P < 20 ? 3 : P < 60 ? 1 : 1; H.op = H.op || 0;
   const o0 = H.op; if (l > 100) H.op = Math.min(40, H.op + st); else if (l < -20) H.op = 0; else if (l < 40 && H.op > 0) H.op = Math.max(0, H.op - st);
   if (H.op !== o0) await H.page.evaluate(o => AN.field('lhd', o), H.op);
   if (process.env.RESTART) await H.hwGuard(); /* Warm / Hot restart (RESTART=warm|hot): the hotwell starts low after the trip */
   /* OPERATOR_GUIDE 1.x: level falling below -60 mm: start-up valve LICBR1001B MAN +5 %/min (here +1 % per 10 s); back to AUTO SV 0 once it rises */
   const lp = H.lp ?? l; H.lp = l;
   if (H.noB) {} else if (l < -60 && l <= lp) { if (!H.fm) { H.fm = 1; H.mv = parseFloat((await H.g('LICBR1001B')).split('/')[2]) || 0; } H.mv = Math.min(100, H.mv + Math.max(1, Math.min(5, (lp - l) / 5))); await H.T('man', 'LICBR1001B', H.mv); }
   else if (H.fm && l > lp) { H.fm = 0; await H.T('auto', 'LICBR1001B', 0); } };
 const go = async s => { for (let k = 0; k < s / 10; k++) { await H.run(10); await drain(); if (k % 3 === 2 && H.vb) console.log('  ', (await lv()).toFixed(0), 'drn', H.op, await H.g('LICBR1001B'), await H.g('FICFW1007'), await H.page.evaluate(() => 'Pd ' + AN.unit.Pd.toFixed(1) + ' Qs ' + AN.unit.Qs.toFixed(0))); if (k % 6 === 5 && await mft()) return false; } return !(await mft()); };
 const say = async w => console.log(w + ' ' + await H.st() + ' | lvl ' + (await lv()).toFixed(0) + ' drn ' + (H.op||0) + ' ' + await H.g('PICFG108') + ' | lv ' + JSON.stringify(await H.page.evaluate(() => { const y = AN_CYC.levels(); for (const k in y) y[k] = Math.round(y[k]); return y; })) + ' fwQp ' + (await H.page.evaluate(() => AN.unit.fwQp.toFixed(0))) + ' | coalOK ' + ((await H.ins('DITL-19')).match(/15:[^|]*=(\d)/) || [])[1]);
 const stop = async w => { console.log('MFT during ' + w + ': ' + await fo() + ' | TCS trip: ' + (await H.page.evaluate(() => AN.unit.tc && AN.unit.tc.trip)) + ' | ' + await H.st()); await H.browser.close(); process.exit(1); };
 await H.run(10); await H.page.evaluate(() => AN.field('lhd', 0));
 // B: four burners, oil valves 50 %, ID fan AUTO above its 14 % force-manual limit
 await H.lightCD();
 /* resume-safe (2026-12-04): a save already on the main valve (LICBR1001A AUTO) keeps it; forcing the start-up valve AUTO as well made
    the two valves fight (level +-145 mm, L.L.) */
 const onA = /AUTO/.test(await H.g('LICBR1001A')); if (!onA) await H.T('auto', 'LICBR1001B', 0); else H.noB = 1; H.vm = parseFloat((await H.g('PICMS1002')).split('/')[2]) || 0;

 H.vm = 0;
 const P = () => H.page.evaluate(() => AN.unit);
 const ditlOpen = (d, re) => H.page.evaluate(([d, re]) => { const sd = S.sheets.concat(WORLD.inst || []).find(z => z.name.endsWith(d)); for (let r = 0; r < 30; r++) { const v = String((DUI.rowInfo(sd, r) || {}).svc || ''); if (/REMOTE( MODE)? SELECTED|REMOTE$/.test(v) && !DUI.rowVal(sd, r)) LS_OP.fieldRow(sd.name, r, true, 'REMOTE'); } for (let r = 0; r < 30; r++) { const v = String((DUI.rowInfo(sd, r) || {}).svc || ''); if (new RegExp(re).test(v)) return r + ' ' + WORLD.dpress(sd.name, r); } return 'none'; }, [d, re]);
 
 const cep = async () => { if (await H.page.evaluate(() => /RUNNING[^|]*=0/.test(''))) return; const o = await H.outs('DITL-61A', 'A RUNNING'); if (/=0$/.test(o) && await H.page.evaluate(() => AN_CYC.levels().hw > -150)) console.log('CEP A start', await H.press('DITL-61A', 1)); };
 const U = () => H.page.evaluate(() => { const U = AN.unit, ts = AN.tcs ? AN.tcs() : {}; return { Pms: U.Pms, Prh: U.Prh, cdP: U.cdP, MW: U.MW, rpm: U.tb.rpm, st: U.tb.st, step: ts.step, cur: ts.cur, hold: ts.hold, Tb: U.Tb, Fc: U.Fc, Qs: U.Qs }; });
 let rb = 85, lpOn = 1, roll = null, exc = null, sync = null, load = null, cl = parseFloat((await H.g('FICCL1061A')).split('/')[2]) || 10, lvA = onA ? 1 : 0;
 /* Warm / Hot (from a 150 MW trip): the turbine trip of that trip is still latched (U.tc.trip) and the ATS AUTO does not stay on; the
    operator presses TURBINE RESET (TCS TA-1 RESET P.B., AN.turbine('tripreset')) once the trip inputs are clear */
 const rst = async () => { const t = await H.page.evaluate(() => (AN.unit.tc || {}).trip || ''); if (!t) return; console.log('turbine trip latched:', t, '-> TURBINE RESET', JSON.stringify(await H.page.evaluate(() => AN.turbine('tripreset')))); await H.run(5); console.log('  after reset:', JSON.stringify(await H.page.evaluate(() => (AN.unit.tc || {}).trip || 'none')), JSON.stringify(await H.page.evaluate(() => (typeof tcsTripState === 'function' ? tcsTripState(AN.unit).held : null)))); };
 for (let m = 1; m <= 900; m++) { if (!(await go(60))) await stop('D' + m); await cep(); if (m <= 3 || m % 10 === 0) await rst();
   const u = await U();
   if (!lpOn && u.cdP < 0.16 || (m === 1)) { await H.T('auto', 'PICHR1003', 7.6); lpOn = 1; console.log('LP bypass AUTO at cdP', u.cdP.toFixed(3), await H.g('PICHR1003')); }
   if (lpOn && rb > 0 && u.Prh < 8.2) { rb = Math.max(0, rb - 5); await H.T('man', 'PICHR1391', rb); }
   if (lpOn && rb < 100 && u.Prh > 8.5) { rb = Math.min(100, rb + (u.Prh > 9 ? 10 : 5)); await H.T('man', 'PICHR1391', rb); }
   /* coal by hand on feeder A: hold MSP 123 (HP bypass SV) */
   if (u.Pms < 118 && cl < 60) cl += 2; else if (u.Pms > 126 && cl > 5) cl -= 2; await H.T('man', 'FICCL1061A', cl);
   /* level: start-up valve hand assist is in drain(); move to the main valve LICBR1001A when the steam passes 60 T/H (OPERATOR_GUIDE 4.2) */
   if (!lvA && u.Qs > 60) { lvA = 1; await H.T('man', 'LICBR1001B', parseFloat((await H.g('LICBR1001B')).split('/')[2]) || 0); await H.T('auto', 'LICBR1001A', 0); H.noB = 1; console.log('level to LICBR1001A', await H.g('LICBR1001A')); }
   if (lvA) { const b = parseFloat((await H.g('LICBR1001B')).split('/')[2]) || 0; if (b > 0) await H.T('man', 'LICBR1001B', Math.max(0, b - 5)); }
   /* main steam stop MOV: the warming bypass MV-MS1392 first, the MOV MV-MS1391 10 min later (DITL-38) */
   if (m === 1) { await H.T('auto', 'TICLO1002', 46); console.log('lube oil temp control', await H.g('TICLO1002')); }
   if (m === 1) console.log('MV-MS1392', await ditlOpen('DITL-38 #MV-MS1392', 'OPEN P\\.?B\\.?$'));
   if (m === 11) console.log('MV-MS1391', await ditlOpen('DITL-38 #MV-MS1391', 'OPEN P\\.?B\\.?$'));
   if (m === 3 || m === 13) console.log('MS MOVs', await H.outs('DITL-38 #MV-MS1392', 'FULL'), '|', await H.outs('DITL-38 #MV-MS1391', 'FULL'), 'Pmsv', await H.page.evaluate(() => AN.unit.Pmsv));
   if (/MAN/.test(await H.g('PICHR1003')) && sync == null) { await H.T('auto', 'PICHR1003', 7.6); if (m % 10 === 0) console.log('LP bypass back to AUTO', await H.g('PICHR1003')); }
   /* ATS: AUTO on, HOLD OFF once the hold condition has cleared; a refused step is logged (TCS 310SC90-775) */
   if (lpOn) { const st = await H.page.evaluate(() => { const c = AN.tcs(); let a = ''; if (!c.auto) a += 'auto ' + JSON.stringify(AN.turbine('auto', 1)) + ' '; if (/press HOLD OFF/.test(c.hold || '')) a += 'holdoff ' + JSON.stringify(AN.turbine('holdoff')) + ' ';
       const nm = ['warm', 'prep', 'rub', 'accel', 'excite', 'sync', 'loadup']; if (c.cur < 0 && c.step < 6) { const k = nm[c.step + 1]; const r = AN.turbine(k, 45); a += k + ' ' + JSON.stringify(r); } return a; });
     if (st && (m % 10 === 0 || /holdoff|auto /.test(st))) console.log('m' + m + ' ATS:', st.slice(0, 200));
     if (roll == null && u.rpm > 50) { roll = m; console.log('ROLLING at', m); }
     if (sync == null && u.MW > 0.5 && u.step >= 5) { sync = m; console.log('SYNC at', m, 'MW', u.MW.toFixed(1)); await H.T('rem', 'PICHR1003'); } }
   if (false) { const r = 0; if (!r) { load = m; console.log('LOADUP 45 at', m); } else if (m % 5 === 0) console.log('loadup refused', r); }
   if (m % 10 === 0) await say('D' + m + 'm rpm ' + u.rpm.toFixed(0) + ' st ' + u.st + ' step ' + u.step + '/' + u.cur + ' hold ' + String(u.hold || '').slice(0, 80) + ' MW ' + u.MW.toFixed(1) + ' Prh ' + u.Prh.toFixed(1) + ' cdP ' + u.cdP.toFixed(3) + ' rb ' + rb + ' cl ' + cl + ' ' + await H.g('PICMS1006') + ' ' + await H.g('PICHR1003'));
   if (m % 30 === 0) await H.save('c-M.json');
   if (u.MW > 44.5) { console.log('45 MW at', m); await H.save('c-45.json'); break; } }
 console.log('DONE', H.errs.slice(0, 2)); await H.browser.close(); })();
