/* Stage 1 (from the two-burner save at 22 kg/cm2, /mnt/project-files/phase12/cold-two-burners-22ksc-2026-12-01.json): burners C and D ON,
   oil by the Fig 1 saturation rate (<= 100 C/h, slower near 35 kg/cm2), MS blow-off PICMS1002 by hand 2 %/min (OPERATOR_GUIDE 1.4, 2.1),
   start-up valve LICBR1001B AUTO SV 0 with the hand assist below -60 mm, until the coal permit (DITL-19 row 15) and bed > 700 C
   (save c-B.json), then coal feeder A (DITL-20 OPEN, DITL-19 START). */
const OV = require('../../../tools/model/operator-values.cjs'); /* typed numbers: one place, source beside each */
(async () => { const H = await require('./base.cjs')(process.argv[2], process.argv[3]);
 const lv = () => H.page.evaluate(() => +LS_LIVE.pvOf(LS_LIVE.fp('LICBR1001B')));
 const mft = async () => /SER=1/.test(await H.outs('DITL-03A', 'MASTER FUEL TRIP'));
 const fo = async () => ((await H.outs('DITL-06')) + ' | ' + (await H.outs('DITL-05'))).split(' | ').filter(x => /=1$/.test(x) && /FIRST/.test(x)).join(', ');
 const drain = async () => { const l = await lv(), P = await H.page.evaluate(() => AN.unit.Pd), st = P < 20 ? 3 : P < 60 ? 1 : 1; H.op = H.op || 0;
   const o0 = H.op; if (l > 100) H.op = Math.min(40, H.op + st); else if (l < -20) H.op = 0; else if (l < 40 && H.op > 0) H.op = Math.max(0, H.op - st);
   if (H.op !== o0) await H.page.evaluate(o => AN.field('lhd', o), H.op);
   /* OPERATOR_GUIDE 1.x: level falling below -60 mm: start-up valve LICBR1001B MAN +5 %/min (here +1 % per 10 s); back to AUTO SV 0 once it rises */
   const lp = H.lp ?? l; H.lp = l;
   if (l < -60 && l <= lp) { if (!H.fm) { H.fm = 1; H.mv = parseFloat((await H.g('LICBR1001B')).split('/')[2]) || 0; } H.mv = Math.min(100, H.mv + Math.max(1, Math.min(5, (lp - l) / 5))); await H.T('man', 'LICBR1001B', H.mv); }
   else if (H.fm && l > lp) { H.fm = 0; await H.T('auto', 'LICBR1001B', OV.v('DRUM_LVL_SV')); } };
 const go = async s => { for (let k = 0; k < s / 10; k++) { await H.run(10); await drain(); if (k % 3 === 2 && H.vb) console.log('  ', (await lv()).toFixed(0), 'drn', H.op, await H.g('LICBR1001B'), await H.g('FICFW1007'), await H.page.evaluate(() => 'Pd ' + AN.unit.Pd.toFixed(1) + ' Qs ' + AN.unit.Qs.toFixed(0))); if (k % 6 === 5 && await mft()) return false; } return !(await mft()); };
 const say = async w => console.log(w + ' ' + await H.st() + ' | lvl ' + (await lv()).toFixed(0) + ' drn ' + (H.op||0) + ' ' + await H.g('PICFG108') + ' | lv ' + JSON.stringify(await H.page.evaluate(() => { const y = AN_CYC.levels(); for (const k in y) y[k] = Math.round(y[k]); return y; })) + ' fwQp ' + (await H.page.evaluate(() => AN.unit.fwQp.toFixed(0))) + ' | coalOK ' + ((await H.ins('DITL-19')).match(/15:[^|]*=(\d)/) || [])[1]);
 const stop = async w => { console.log('MFT during ' + w + ': ' + await fo()); await H.browser.close(); process.exit(1); };
 await H.run(10); await H.page.evaluate(() => AN.field('lhd', 0));
 // B: four burners, oil valves 50 %, ID fan AUTO above its 14 % force-manual limit
 for (const m of ['#C', '#D']) { await H.press('DITL-09 ' + m, 8); await H.run(90); }
 await H.T('auto', 'LICBR1001B', OV.v('DRUM_LVL_SV')); await H.T('man', 'PICMS1002', OV.v('SHUT')); H.vm = 0; await H.run(10); console.log('vent', await H.g('PICMS1002'));
 let oilv = 25, tsP = await H.page.evaluate(() => AN.tsat(AN.unit.Pd));
 for (const x of 'ABCD') await H.T('man', 'FICDO1043' + x, oilv);
 for (let m = 1; m <= 480; m++) { if (!(await go(60))) await stop('B');
   const ts = await H.page.evaluate(() => AN.tsat(AN.unit.Pd)), r = (ts - tsP) * 60; tsP = ts; const P = await H.page.evaluate(() => AN.unit.Pd);
   /* near the hold pressure the operator slows the rise (target rate falls to 0 at 35) and opens the blow-off by hand, 2 %/min */
   const rmax = P < 30 ? 100 : Math.max(10, 100 * (35 - P) / 5);
   if (r > rmax) oilv = Math.max(10, oilv - 3); else if (r < rmax - 15) oilv = Math.min(60, oilv + 2);
   if (P > 34.5) H.vm = Math.min(100, H.vm + 2); else if (P < 33.5 && H.vm > 0) H.vm = Math.max(0, H.vm - 2);
   await H.T('man', 'PICMS1002', H.vm);
   for (const x of 'ABCD') await H.T('man', 'FICDO1043' + x, oilv);
   if (m % 5 === 0) await say('B' + m + 'm oil ' + oilv + '% rate ' + r.toFixed(0) + ' vent ' + await H.g('PICMS1002'));
   const g = await H.g('PICFG108'); if (/MAN/.test(g) && m % 5 === 0) { await H.T('man', 'PICFG108', OV.v('IDF_COUPLING_ABOVE_FM')); await H.run(20); await H.T('auto', 'PICFG108', OV.v('FURNACE_P_SV')); }
   if (((await H.ins('DITL-19')).match(/15:[^|]*=(\d)/) || [])[1] === '1' && await H.page.evaluate(() => AN.unit.Tb) > 700) break; }
 await H.save('c-B.json');
 // C: coal feeder A
 await H.press('DITL-20', 5); await go(60); console.log('valve', await H.outs('DITL-20', 'OPENED'));
 await H.press('DITL-19', 6); await go(20); console.log('feeder', await H.outs('DITL-19', 'A RUNNING · CRT'));
 await H.T('man', 'FICCL1061A', OV.v('FEEDER_FIRST')); await go(30); console.log(await H.g('FICCL1061A'), await H.g('SICL1060A'));
 for (let m = 0; m < 30; m += 5) { if (!(await go(300))) await stop('C'); await say('C' + (m + 5) + 'm'); }
 await H.save('c-C.json'); console.log('DONE', H.errs.slice(0, 2)); await H.browser.close(); })();
