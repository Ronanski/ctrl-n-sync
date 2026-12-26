/* Stage 2 (from c-B.json, shared as cold-coal-permit-40ksc-2026-12-02.json): coal feeder A, turbine auxiliaries (lube oil, EH, vapour
   extractor, turning gear), aux steam MV-AS1391 + PICAS1004, gland, SJAE, makeup bypass MV-MU1001 (DITL-60), condensate pump A restart
   after a hotwell low-low stop, then HP bypass AUTO (SV = MSP, 1 kg/cm2 a minute to the roll pressure of the start type: FHI Fig 2 / 3 / 4
   Cold 60, Warm 80, Hot 109, tools/model/startup-curve.cjs; was a fixed 123), blow-off SV + 5, LP bypass 7.6, RH blow-off 20 %. Ends at the
   roll pressure (save c-D.json). */
const OV = require('../../../tools/model/operator-values.cjs'); /* typed numbers: one place, source beside each */
const SC = require('../../../tools/model/startup-curve.cjs'); /* FHI start-up curves: roll pressure and load rate by start type */
(async () => { const H = await require('./base.cjs')(process.argv[2], process.argv[3]);
 const MODE = await H.page.evaluate(SC.MODE_JS), ROLL = SC.rollP(MODE); console.log('start type', MODE, '-> roll pressure', ROLL, 'kg/cm2 (FHI Fig ' + { cold: 2, warm: 3, hot: 4 }[SC.kind(MODE)] + ')');
 const lv = () => H.page.evaluate(() => +LS_LIVE.pvOf(LS_LIVE.fp('LICBR1001B')));
 const mft = async () => /SER=1/.test(await H.outs('DITL-03A', 'MASTER FUEL TRIP'));
 const fo = async () => ((await H.outs('DITL-06')) + ' | ' + (await H.outs('DITL-05'))).split(' | ').filter(x => /=1$/.test(x) && /FIRST/.test(x)).join(', ');
 const drain = async () => { const l = await lv(), P = await H.page.evaluate(() => AN.unit.Pd), st = P < 20 ? 3 : P < 60 ? 1 : 1; H.op = H.op || 0;
   const o0 = H.op; if (l > 100) H.op = Math.min(40, H.LV && H.op < 10 ? 10 : H.op + st) /* LIVE: the field drain steps CLOSE / 10 / 25 / 50 %, so +1 % a pass opened 10 % only after ten passes: the bypass-in swell ran to +167 mm (Cold by mouse piece 3, YUI 2026-12-27); the first step at once, as the light-off (w1) */; else if (l < -20) H.op = 0; else if (l < 40 && H.op > 0) H.op = Math.max(0, H.op - st);
   if (H.op !== o0) await H.lhd(H.op);
   await H.hwGuard(); /* hotwell / condensate pump guard (base.cjs): Warm / Hot after the trip and Cold stage 2 (hotwell -281 mm) */
   /* OPERATOR_GUIDE 1.x: level falling below -60 mm: start-up valve LICBR1001B MAN +5 %/min (here +1 % per 10 s); back to AUTO SV 0 once it rises */
   const lp = H.lp ?? l; H.lp = l;
   if (l < -60 && l <= lp) { if (!H.fm) { H.fm = 1; H.mv = parseFloat((await H.g('LICBR1001B')).split('/')[2]) || 0; } H.mv = Math.min(100, H.mv + Math.max(1, Math.min(5, (lp - l) / 5))); await H.T('man', 'LICBR1001B', H.mv); }
   else if (H.fm && l > lp) { H.fm = 0; await H.T('auto', 'LICBR1001B', OV.v('DRUM_LVL_SV')); } };
 const go = async s => { for (let k = 0; k < s / 10; k++) { await H.run(10); await drain(); if (k % 6 === 5) { await H.fwHand(await H.page.evaluate(() => +AN.unit.Qs), 'C'); if (H.LV) console.log('  min', await H.page.evaluate(() => { const U = AN.unit; return 't ' + (U.t / 60).toFixed(1) + ' Tb ' + U.Tb.toFixed(0) + ' Fc ' + (+U.Fc).toFixed(1) + ' Pd ' + U.Pd.toFixed(1) + ' Qs ' + (+U.Qs).toFixed(0) + ' fw ' + (+U.fwQp).toFixed(0) + ' lvl ' + (+LS_LIVE.pvOf(LS_LIVE.fp('LICBR1001B'))).toFixed(0); }), 'mvA', H.fwHand.mvA); } /* feed once a plant minute inside every wait (Hot live 2026-12-25: called only once per loop pass, the HP bypass at 62 % emptied the drum in 5 min) */ if (k % 3 === 2 && H.vb) console.log('  ', (await lv()).toFixed(0), 'drn', H.op, await H.g('LICBR1001B'), await H.g('FICFW1007'), await H.page.evaluate(() => 'Pd ' + AN.unit.Pd.toFixed(1) + ' Qs ' + AN.unit.Qs.toFixed(0))); if (k % 6 === 5 && await mft()) return false; } return !(await mft()); };
 const say = async w => console.log(w + ' ' + await H.st() + ' | lvl ' + (await lv()).toFixed(0) + ' drn ' + (H.op||0) + ' ' + await H.g('PICFG108') + ' | lv ' + JSON.stringify(await H.page.evaluate(() => { const y = AN_CYC.levels(); for (const k in y) y[k] = Math.round(y[k]); return y; })) + ' fwQp ' + (await H.page.evaluate(() => AN.unit.fwQp.toFixed(0))) + ' | coalOK ' + ((await H.ins('DITL-19')).match(/15:[^|]*=(\d)/) || [])[1]);
 const stop = async w => { console.log('MFT during ' + w + ': ' + await fo() + ' | standing: ' + (await H.why()) + ' | ' + (await H.st())); await H.browser.close(); process.exit(1); };
 await H.run(10); await H.lhd(0);
 // B: four burners, oil valves 50 %, ID fan AUTO above its 14 % force-manual limit
 /* Warm / Hot (from w1-warm-hot-light-off.cjs): the four burners are already in service; a second ON press is not needed */
 const P0 = await H.page.evaluate(() => Math.max(40, Math.round(AN.unit.Pd)));
 await H.lightCD();
 await H.T('auto', 'LICBR1001B', OV.v('DRUM_LVL_SV')); H.vm = parseFloat((await H.g('PICMS1002')).split('/')[2]) || 0;

 /* Warm / Hot: the turbine is tripped (DITL-03H row 3) and the hot cyclone gas is above 535 C (03H r13). With the HP bypass shut (< 10 %,
    03H r20) that is CYCLONE OUTLET GAS TEMP. H.H. (NO REHEATER STEAM), an MFT after 5 s (DITL-03A row 16; Warm save 2026-12-20: MFT
    at feeder A). The SOP opens the HP bypass for it (world.js W.IB note): PICMS1006 MAN 15 % with the reheater blow-off PICHR1391 MAN 20 %
    (the same valve the bypass-in step below uses) before the first feeder; the bypass goes to AUTO once the vacuum is in */
 /* the HP bypass desuperheating spray block valve to AUTO (DITL-79 row 0, M.0582; it opens on TICMS1022.MV): without it the bypass steam
    goes to the cold reheat at boiler temperature and TA-20 HP TURBINE EXHAUST STEAM TEMP. VERY HIGH (the model reads the cold reheat
    there, tcs-trip.js) trips the turbine at the roll (Warm 2026-12-20, cold reheat 395 C) */
 const spray = async () => { if (/AUTO MODE SELECTED · CRT=1/.test(await H.outs('DITL-79', 'AUTO MODE'))) return; console.log('HP bypass spray block valve AUTO', await H.press('DITL-79', 0)); };
 { const hh = async () => { const o = await H.outs('DITL-03H', 'TURBINE TRIP · SER|> 535|POS. < 10%'); return [/TURBINE TRIP · SER=1/, /> 535[^|]*=1/, /< 10%=1/].map(r => (r.test(o) ? 1 : 0)); };
   const v = await hh(); console.log('trip/gas>535/hpb<10', JSON.stringify(v));
   if (v[0] && v[2]) { await spray(); await H.T('man', 'PICHR1391', OV.v('BYP_RH_WARM')); await H.T('man', 'PICMS1006', OV.v('BYP_HP_WARM')); await go(30); console.log('HP bypass for the reheater steam', await H.g('PICMS1006'), await H.g('PICHR1391'), '->', JSON.stringify(await hh())); } }
 // C: coal feeder A
 await H.press('DITL-20', 5); await go(60); console.log('valve', await H.outs('DITL-20', 'OPENED'));
 await H.press('DITL-19', 6); await go(20); console.log('feeder', await H.outs('DITL-19', 'A RUNNING · CRT'));
 await H.T('man', 'FICCL1061A', OV.v('FEEDER_FIRST')); await go(30); console.log(await H.g('FICCL1061A'), await H.g('SICL1060A'));

 /* the turbine auxiliaries one at a time (lube oil, EH, vapour extractor, turning gear, aux steam, gland, vacuum, hood). dry (an array,
    LIVE): nothing is pressed, the step goes into dry ({ k: 'tcs', v, b } a TCS machine faceplate button, { sh, r, act } a DITL row) and
    the live run presses it on the screen (coordinator 2026-12-24: JS is read-only in a live test) */
 await H.page.evaluate(() => { window.__aux = dry => { const x = AN.tcs().aux || {}, on = { lop: x.lop, eh: x.eh, vex: x.vex, tg: x.tg, aux: x.asv, gland: x.ssfv && x.gse, vacuum: x.ej, hood: x.hsp };
   const D = (rec, f) => (dry ? (dry.push(rec), 'planned') : f());
   const P = { lop: () => D({ k: 'tcs', v: 'mopA', b: 'START' }, () => AN.turbine('oil', { p: 'mopA', op: 'start' })), eh: () => D({ k: 'tcs', v: 'copA', b: 'START' }, () => AN.turbine('oil', { p: 'copA', op: 'start' })),
     vex: () => D({ k: 'tcs', v: 'vex', b: 'START' }, () => AN.turbine('ibd', { id: 'TB-12', pb: 'START' })), tg: () => D({ k: 'tcs', v: 'tg', b: 'START' }, () => AN.turbine('ibd', { id: 'TB-9', pb: 'START' })),
     gland: () => (!x.ssfv ? D({ k: 'tcs', v: 'gland', b: 'OPEN' }, () => AN.turbine('ibd', { id: 'TC-31', pb: 'OPEN' })) : D({ k: 'tcs', v: 'gse', b: 'START' }, () => AN.turbine('ibd', { id: 'TC-28', pb: 'START' }))),
     hood: () => D({ k: 'tcs', v: 'hood', b: 'AUTO' }, () => AN.turbine('ibd', { id: 'TC-35', pb: 'AUTO' })) };
   const nm = sd => sd.name.replace(/^\(\w+\)\s*/, '');
   const pb = (d, re, rem) => { WORLD.live = true; /* as base.cjs ditl: the idle scan job clears it and a press is refused (YUI 2026-12-25) */ const sd = S.sheets.find(z => z.name.endsWith(d)); if (!sd) return 'no ' + d; if (rem) for (let r = 0; r < 30; r++) { const v = String((DUI.rowInfo(sd, r) || {}).svc || ''); if (/ REMOTE( SELECTED)?$/.test(v) && !DUI.rowVal(sd, r)) D({ sh: nm(sd), r, act: 'REMOTE' }, () => LS_OP.fieldRow(sd.name, r, true, d + ' REMOTE')); } for (let r = 0; r < 30; r++) { const v = String((DUI.rowInfo(sd, r) || {}).svc || ''); if (re.test(v)) return D({ sh: nm(sd), r }, () => WORLD.dpress(sd.name, r)); } return 'no pb ' + d; };
   for (const k of ['lop', 'eh', 'vex', 'tg', 'aux', 'gland', 'vacuum', 'hood']) if (!on[k]) {
     if (k === 'aux') return 'aux ' + pb('DITL-51', /MOV OPEN PB$/, true);
     if (k === 'vacuum') { if (!((AN.tcs() || {}).Pa > 10) || !x.gland) return 'vacuum waits aux steam / gland'; pb('DITL-56', /BREAKER CLOSE PB$/, true); pb('DITL-55', /MOV OPEN PB$/, true); pb('DITL-54', /MOV OPEN PB$/, true); return 'vacuum pressed'; }
     return k + ' ' + JSON.stringify(P[k]()); }
   return 'all on'; }; });
 const aux = async () => { if (!H.LV) return H.page.evaluate(() => window.__aux());
   const [w, plan] = await H.page.evaluate(() => { const d = []; const w = window.__aux(d); return [w, d]; });
   for (const q of plan) q.k === 'tcs' ? await H.LV.machKey(q.v, q.b) : await H.LV.press(q.sh, q.r, q.act); return w; };
 /* the blow-off holds the drum at the start pressure P0 (Cold 40 kg/cm2; Warm / Hot the pressure the restart found) until the bypass is in */
 /* a save with the blow-off already in AUTO (the live Cold heat-up holds 35 kg/cm2 with PICMS1002 AUTO, OPERATOR_GUIDE 2.1) keeps it in
    AUTO with SV P0: by hand it started from the save's 100 %, -2 % a pass, and was still 80 ~ 100 % open when the HP bypass went in, so
    the drum pressure fell 54 -> 46.5 kg/cm2 and the drum swelled to +158 mm (Cold by mouse piece 3 try 2, YUI 2026-12-27) */
 if (/AUTO/.test(await H.g('PICMS1002'))) { H.boAuto = 1; await H.T('auto', 'PICMS1002', P0); console.log('MS blow-off kept in AUTO, SV ' + P0); }
 const vent = async () => { const P = await H.page.evaluate(() => AN.unit.Pd); if (H.byp || H.boAuto) return; if (P > P0 + 0.5) H.vm = Math.min(100, H.vm + 2); else if (P < P0 - 1 && H.vm > 0) H.vm = Math.max(0, H.vm - 2); await H.T('man', 'PICMS1002', H.vm); };
 /* the oil valves as the save left them (YUI 2026-12-27, the mouse run resumes from saves: a fixed 45 % stepped all four burners from
    the 10 ~ 27 % of the heat-up at once); 45 only when the faceplate gives no number */
 let oil = parseFloat((await H.g('FICDO1043A')).split('/')[2]), asDone = 0; if (!isFinite(oil)) oil = 45; console.log('oil valves found at ' + oil + ' %');
 /* makeup bypass MV-MU1001 (DITL-60): the blow-off dumps more than LCV-MU1110 can make up (SUZU 2026-12-02) */
 console.log('MV-MU1001', H.LV ? await H.ditl('DITL-60', 'OPEN PB$') /* REMOTE, then row 2 OPEN P.B. (M.0380), as base.cjs hwGuard */ : await H.page.evaluate(() => { const sd = S.sheets.find(z => z.name.endsWith('DITL-60')); for (let r = 0; r < 30; r++) { const v = String((DUI.rowInfo(sd, r) || {}).svc || ''); if (/ REMOTE( SELECTED)?$/.test(v) && !DUI.rowVal(sd, r)) LS_OP.fieldRow(sd.name, r, true, 'MV-MU1001 REMOTE'); } for (let r = 0; r < 30; r++) { const v = String((DUI.rowInfo(sd, r) || {}).svc || ''); if (/OPEN PB$/.test(v)) return r + ' ' + WORLD.dpress(sd.name, r); } return 'no open pb'; }));
 for (let m = 1; m <= 300; m++) { if (!(await go(60))) await stop('C' + m); await vent(); /* the start-up valve alone cannot feed the Hot HP bypass steam (base.cjs fwHand) */
   { const P = await H.page.evaluate(() => AN.unit.Pd); if (!H.byp) { if (P > P0 + 2) oil = Math.max(10, oil - 5); else if (P < P0 - 2) oil = Math.min(60, oil + 2); } else if (oil > 10) oil = Math.max(10, oil - 5); for (const x of 'ABCD') await H.T('man', 'FICDO1043' + x, oil); }
   /* bed above the coal permit (Cold 2026-12-05: with the oil cut to 10 % after the bypass and the coal held at 10 %, the bed fell to
      648 C, the coal permit (DITL-19 rows 15 / 16, furnace lower layer) dropped and FURNACE TEMP. INADEQUATE FOR COAL FIRING tripped stage 3
      at its minute 7): feeder A +1 % a minute while the bed is under 720 C and not rising, -1 % above 800 C */
   { const tb = await H.page.evaluate(() => AN.unit.Tb), dt = tb - (H.tb0 ?? tb); H.tb0 = tb; H.cl = H.cl ?? 10;
     const c0 = H.cl; if (tb < 720 && dt <= 0 && H.cl < 30) H.cl += 1; else if (tb > 800 && H.cl > 10) H.cl -= 1;
     if (H.cl !== c0) await H.T('man', 'FICCL1061A', H.cl); }
   if (!asDone && await H.page.evaluate(() => AN.tcs().aux.asv)) { asDone = 1; await H.T('man', 'PICAS1004', OV.v('AUX_STEAM_OPEN')); await go(120); await H.T('auto', 'PICAS1004', OV.v('AUX_STEAM_SV'));
     /* the deaerator pegging into service on the aux header: before the extraction exists it is the only steam that heats the feedwater (KANA 2026-12-24, PEG_SV DERIVED) */
     await H.T('auto', 'PICCD1104', OV.v('PEG_SV')); console.log('aux steam', await H.g('PICAS1004'), await H.g('PICCD1104'), await H.page.evaluate(() => (+AN.tcs().Pa).toFixed(1))); }
   /* condensate pump A stops on hotwell low-low: the operator starts it again once the hotwell is back (DITL-61A START) */
   if (await H.page.evaluate(() => { const a = S.sheets.find(z => z.name.endsWith('DITL-61A')); return a && DUI.outVal(a, 5) === 0 && AN_CYC.levels().hw > -150; })) { console.log('CEP A restart', H.LV ? await H.LV.press('DITL-61A', null, 'START') : await H.page.evaluate(() => JSON.stringify(LS_OP.dmotor(S.sheets.find(z => z.name.endsWith('DITL-61A')).name, 1)))); }
   const ax = []; for (let j = 0; j < 3; j++) ax.push(await aux());
   const vac = await H.page.evaluate(() => +AN.unit.vac);
   if (!H.byp && vac > 0.5) { H.byp = 1; const msp = await H.page.evaluate(() => Math.ceil(AN.unit.Pms)); H.hp = Math.max(50, msp);
     /* the HP bypass to AUTO with its SV brought down to the pressure in 5 kg/cm2 steps, 30 s apart (YUI 2026-12-27, Cold by mouse piece 3
        try 2): the save leaves PICMS1006 MANUAL 0 with SV 127; the app's SV is for AUTO only (hmi.js, user rule 2026-10-15), so it cannot
        be set to the PV before A as PR-OPE-5002 7150 / OPERATOR_GUIDE 3.1 ask. A press of A and the arrows straight down to the MSP gave
        the P part kp x 73 kg/cm2: 97 % in one plant minute, pressure 54 -> 47.5, drum +158 mm. In steps the integral (Ti 100 s) takes
        each step back while the SV is still above the PV, and the bypass opens only near the MSP */
     await spray();
     { let sv = parseFloat((await H.g('PICMS1006')).split('/')[1]); if (!isFinite(sv) || sv < H.hp) sv = H.hp;
       while (sv - H.hp > 5) { sv -= 5; await H.T('auto', 'PICMS1006', sv); await go(30); }
       console.log('HP bypass SV down in steps', await H.g('PICMS1006')); }
     await H.T('auto', 'PICMS1006', H.hp); await H.T('auto', 'PICMS1002', H.hp + 5); await H.T('auto', 'PICHR1003', OV.v('LP_BYP_SV')); await H.T('man', 'PICHR1391', OV.v('BYP_RH_WARM')); console.log('BYPASS IN SERVICE at', msp); }
   if (H.byp && m % 1 === 0) { const msp = await H.page.evaluate(() => AN.unit.Pms); const h0 = H.hp; if (msp >= H.hp - 1 && H.hp < ROLL) H.hp = Math.min(ROLL, H.hp + 1); /* above the roll pressure (a Warm / Hot save bottled up at ~123) the HP bypass SV is not lowered: blowing the drum down to the roll
      pressure through the bypass (Warm 2026-12-24, 1 a minute, then held 5 below the pressure) opened it to 46 %, 143 T/H, drum L.L. MFT at
      minute 6 / 9. The Fig 3 / 4 boiler is below its roll pressure at the light-off (Warm 40, Hot 100); a higher one comes down in stage 3
      by the coal against the curve, with the turbine taking the steam */ if (H.hp !== h0) { await H.T('auto', 'PICMS1006', H.hp); await H.T('auto', 'PICMS1002', H.hp + 5); } }
   if (m % 5 === 0) await say('C' + m + 'm ' + ax.join(';') + ' vac ' + vac.toFixed(2) + ' hp ' + (H.hp || '-') + ' ' + await H.g('PICMS1006') + ' ' + await H.g('PICHR1003') + ' vent ' + await H.g('PICMS1002') + ' oil ' + oil + ' ' + await H.g('LICCD1104') + ' Pa ' + await H.page.evaluate(() => (+AN.tcs().Pa).toFixed(1)));
   if (m % 20 === 0) await H.save('c-G.json');
   if (H.hp >= ROLL && await H.page.evaluate(() => AN.unit.Pms) > ROLL - 3) { console.log('AT ' + H.hp + ' (roll pressure ' + ROLL + ')'); break; } }
 await H.save('c-D.json'); console.log('DONE', H.errs.slice(0, 2)); await H.browser.close(); })();
