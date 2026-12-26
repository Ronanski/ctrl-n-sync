/* KANA 2026-12-25 (coordinator: a headless maker of the Hot and Warm starts for the furnace of PR 946, repeatable with no clicks): the
   "Hot" and "Warm" starts of the start screen come from a trip at 150 MW that the physics cooled (RULES Q3), never from typed
   temperatures. This tool is the operator of that shutdown, in the one world of the app (tools/trace/world.cjs), from a save point:
     node tools/startsaves/trip-hold.cjs hot  <out.json>            the "At 150 MW" start (src/data/st150.txt): turbine trip at 150 MW (a
                                                                    unit trip: BOILER MFT), bottle-up, fans stopped, MFT held; saved at
                                                                    60 plant minutes after the trip with the HP metal in the HOT band
     node tools/startsaves/trip-hold.cjs cool <in.json> <out.json>  one piece of the hold from a save (at most 115 plant minutes: the 2 h
                                                                    cap of CLAUDE.md, no FULL_RUN), ends early once the metal is in the
                                                                    WARM band; run it again on its own output until it says WARM
   Then tools/startsaves/make.cjs <warm.json> <hot.json> writes src/data/stwarm.txt / sthot.txt.
   The operator does only what the procedures say, by the same writes as the faceplates and the DITL push buttons:
   - PR-OPE-5003 / 5004 (docs/OPERATOR_GUIDE.md 7.11 ~ 7.13, 8.1): with the gas (bed) under 535 C the HP / LP bypass and the MS blow-off
     shut by MAN 0 (the HP bypass stays on the AUTO leg of the drawing while the turbine trip stands, see below); purge 5 min with the air over 150 T/H; then the draft stopped (PAF / SAF / IDF STOP push buttons of
     DITL-26A / 27A / 25A row 8, M.1021 / M.1011 / M.1001); the drum filled near H.H. (+150 ~ +250 mm) on the logic's own level loop,
     "blow down valve must be close"; the running BFWP is kept (the drawing holds the HP bypass at 12 % while the cyclone is over
     535 C, see the level part below) and the drum level held at 0 mm by hand;
   - the furnace pressure by hand while the drawing forces PICFG108 MANUAL after the trip (ABC-008 M.0205): the ID fan output moved
     every 30 s (0.1 % per mmH2O from -15, at most 5 %) to hold -30 ~ 0 mmH2O;
   - the bands are the TCS start modes of tcs.js TCS.modes (TCA500: min(HP first stage metal, RH metal) < 420 C = WARM, else HOT). */
const path = require('path'),
  fs = require('fs');
const { load } = require(path.join(__dirname, '..', 'trace', 'world.cjs'));
const [mode, a1, a2] = process.argv.slice(2);
if (!(mode === 'hot' && a1) && !(mode === 'cool' && a1 && a2)) throw new Error('usage: trip-hold.cjs hot <out.json> | cool <in.json> <out.json>');
const CAP = 115 * 60; /* plant seconds of one run: under the 2 h cap of CLAUDE.md */
(async () => {
  const E = load();
  await E.start('150');
  if (mode === 'cool') {
    E.ctx.__sv = JSON.parse(fs.readFileSync(a1, 'utf8'));
    await E.js('DITL150.savePut({ kf: __sv.kf, kd: __sv.kd, ver: __sv.ver || "" })');
  }
  /* the page-side helpers of the operator, in the world */
  E.js(`globalThis.OPK = (() => {
    const ctl = t => { for (const sh of AN.sheets) { if (!sh.S || /^ABC-000/.test(sh.name)) continue; const c = (AN.hmiCtrls(sh.S) || []).find(x => x.tag === t); if (c) return { sh, S: sh.S, c }; } return null; };
    const pv = t => { const k = ctl(t); return k && k.c.q ? +k.S.rt.v[k.c.q.pv] : NaN; };
    const mvOf = t => { const k = ctl(t); if (!k) return NaN; const n = k.S.lab.findIndex(l => l && String(l.t).trim() === t + '.MV'); return n >= 0 ? +k.S.rt.v[n] : k.c.out != null ? +k.S.rt.v[k.c.out] : NaN; }; /* no .MV label on the sheet (LICCD1104, ABC-031): the controller output net */
    const man = (t, x) => { const k = ctl(t); if (!k) return false; const { S, c } = k, st = S.rt.st[c.amt.id]; st.al = c.autoLeg; st.fm = c.autoLeg === 'A' ? 'B' : 'A';
      if (c.manBlk && S.rt.st[c.manBlk.id]) S.rt.st[c.manBlk.id].val = x; else S.rt.ext[c.manNet] = x; for (const [S3, n] of AN.modeNets(t)) S3.rt.ext[n] = 1; return true; };
    const bit = l => { for (const s2 of AN.sheets) { if (!s2.S || /ABC-000/.test(s2.name)) continue; const n = s2.S.lab.findIndex(x => x && String(x.t).trim() === l); if (n >= 0) return +s2.S.rt.v[n]; } return NaN; };
    const bitOn = (nm, l) => { const S = AN.sheets.find(z => z.name === nm).S, n = S.lab.findIndex(x => x && String(x.t).trim() === l); return n >= 0 ? +S.rt.v[n] : NaN; };
    const press = (d, r) => { WORLD.live = true; const s = DITL.S.sheets.find(z => z.name.endsWith(d)); return s ? WORLD.dpress(s.name, r) : false; };
    const band = () => { const c = AN.unit.tc || AN.unit.tco || {}; return { Thp: c.Thp, Trh: c.Trh, mode: c.mode }; };
    const svOf = t => { const k = ctl(t); return k && k.c.q.sv >= 0 ? +k.S.rt.v[k.c.q.sv] : NaN; };
    /* AUTO = the A / M switch back on its auto leg and the mode status addresses to 0 (src/ui/uat/check.js autoSv, no SV typed) */
    const auto = t => { const k = ctl(t); if (!k) return false; const { S, c } = k; if (c.amt && S.rt.st[c.amt.id]) S.rt.st[c.amt.id].fm = c.autoLeg;
      for (const [S3, n] of AN.modeNets(t)) S3.rt.ext[n] = 0; if (AN.latchMode) AN.latchMode(t, 'LOC'); return true; };
    const modeMan = t => { const k = ctl(t); return !!(k && k.c.amt && k.S.rt.st[k.c.amt.id].pk !== k.c.autoLeg); };
    const rowOn = (d, r) => { const s = DITL.S.sheets.find(z => z.name.endsWith(d)); return s ? +DUI.rowVal(s, r) : NaN; };
    return { ctl, pv, mvOf, man, auto, modeMan, rowOn, bit, bitOn, press, band, svOf };
  })()`);
  const C1 = 'AN.sheets.find(s => s.name === "ABC-001C")';
  let tPlant = 0;
  const step = s => {
    E.js(`(()=>{const C=${C1};for(let i=0;i<${s * 2};i++){WORLD.live=true;AN.stepSet(C,0.5);WORLD.tick(0.5)}})()`);
    tPlant += s;
    if (tPlant > CAP + 60) throw new Error('over the 2 h plant cap of CLAUDE.md');
  };
  const rd = () =>
    JSON.parse(
      E.js(`JSON.stringify((()=>{const U=AN.unit,b=OPK.band();return {MW:U.MW,Pd:U.Pd,Tb:U.Tb,lvl:OPK.pv('LICBR1001A'),FP:OPK.pv('PICFG108'),id:OPK.mvOf('PICFG108'),
        air:OPK.pv('FICFA1071')+OPK.pv('FICFA1081'),gas535:OPK.bitOn('ABC-050','M.0708'),hsv:OPK.svOf('PICMS1006'),bu:OPK.bitOn('ABC-050','M.0705'),gcy:Math.max(...(AN.unit.gCy||[NaN])),hpb:OPK.mvOf('PICMS1006'),fw:OPK.mvOf('FICFW1007'),paf:OPK.bit('M.3302'),saf:OPK.bit('M.3303'),idf:OPK.bit('M.3304'),bfpA:OPK.bit('M.3343'),cep:(U.cdRun||[]).reduce((x,y)=>x+y,0),hw:U.cdHw,da:OPK.pv('LICCD1104'),Thp:b.Thp,Trh:b.Trh,mode:b.mode,
        trip:(U.tc||U.tco||{}).trip||''}})())`)
    );
  const f1 = x => (isFinite(x) ? (+x).toFixed(1) : String(x));
  const log = (t, r, w) => console.log(`m${(t / 60).toFixed(1)} MW ${f1(r.MW)} drum ${f1(r.Pd)} kg/cm2 lvl ${f1(r.lvl)} bed ${f1(r.Tb)} FP ${f1(r.FP)} ID ${f1(r.id)} air ${f1(r.air)} fans ${r.paf}${r.saf}${r.idf} BFWP-A ${r.bfpA} CEP ${r.cep} hotwell ${f1(r.hw)} DA ${f1(r.da)} FW ${f1(r.fw)} % HP bypass ${f1(r.hpb)} % SV ${f1(r.hsv)} hold ${r.bu} cyclone ${f1(r.gcy)} HP metal ${f1(r.Thp)} RH metal ${f1(r.Trh)} ${r.mode}${w ? '  <- ' + w : ''}`);
  const o = { bott: null, purge: null, fansOff: null };
  let t = 0;
  if (mode === 'hot') {
    step(10);
    const r0 = rd();
    if (!(r0.MW > 140) || r0.trip) throw new Error('the 150 MW start is not at 150 MW: ' + JSON.stringify(r0));
    log(0, r0, 'at 150 MW, TURBINE MANUAL TRIP');
    E.js("AN.turbine('trip')");
  }
  const lowBand = 420; /* TCS.modes: below 420 C = WARM */
  let fpMv = null;
  /* the hotwell guard of the operator, every 10 s (the same rule as the Cold chain, tests/scenarios/phase12-cold base hwGuard, and
     docs/OPERATOR_GUIDE.md 9.3). After the trip the drawing itself drains the cycle: ABC-013 switches the MS blow-off PCV-MS1001 set
     point to 115 kg/cm2 on TURBINE TRIP / 52G OPEN / HOUSE OPERATION (SI0361 b) and the steam goes to the atmosphere (probe 12-26:
     227 -> 0 T/H in 5 min, about 13 t), while the boiler takes the shrink back (drum -315 -> +145 mm). The deaerator level loop ABC-031
     LICCD1104 is one PID with no trip override, so it opens 100 % and the condensate pump empties the hotwell (68.8 m2, 20.6 m3 from 0
     to the M.3211 -300 mm of the CEP trip, DITL-61A) faster than LCV-MU1110 can make up (3 inch, 58 T/H at 100 %): CEP A tripped at
     m6 with no operator. The operator: LICCD1104 MAN and 5 % down per step while the hotwell is under -100 mm (not under 10 %), AUTO
     again above 0 mm; the 8 inch make-up bypass MV-MU1001 (DITL-60, operator only, 70 T/H MB-016 item 20) OPEN P.B. under the LOW
     alarm -150 mm, CLOSE P.B. over the HIGH alarm +150 mm (alarm list PD-016 LT-CD1110) */
  const hwGuard = () => {
    const g = JSON.parse(E.js(`JSON.stringify({hw:AN.unit.cdHw,mv:OPK.mvOf('LICCD1104'),man:OPK.modeMan('LICCD1104'),op:OPK.rowOn('DITL-60',5),cl:OPK.rowOn('DITL-60',10)})`));
    const a = [];
    if (g.hw < -100 && g.mv > 10) E.js(`OPK.man('LICCD1104', ${Math.max(10, g.mv - 5)})`), a.push('LICCD1104 MAN ' + f1(Math.max(10, g.mv - 5)) + ' %');
    else if (g.hw > 0 && g.man) E.js(`OPK.auto('LICCD1104')`), a.push('LICCD1104 AUTO');
    if (g.hw < -150 && g.cl === 1) { if (E.js(`OPK.press('DITL-60', 2)`) === false) throw new Error('PRESS REFUSED DITL-60 OPEN'); a.push('MV-MU1001 OPEN P.B.'); }
    else if (g.hw > 150 && g.op === 1) { if (E.js(`OPK.press('DITL-60', 11)`) === false) throw new Error('PRESS REFUSED DITL-60 CLOSE'); a.push('MV-MU1001 CLOSE P.B.'); }
    return a.length ? a.join(', ') + ' (hotwell ' + f1(g.hw) + ' mm)' : '';
  };
  for (;;) {
    let gw = '';
    for (let k = 0; k < 3; k++) { step(10); const x = hwGuard(); if (x && !gw.includes(x.split(' (')[0])) gw += (gw ? '; ' : '') + x; }
    t += 30;
    const r = rd();
    let w = gw;
    /* a cool piece starts bottled up with the draft stopped (its input is a save of this tool): only the level and bypass parts act */
    if (mode === 'cool' && o.fansOff == null) o.bott = o.purge = o.fansOff = 0;
    {
      /* furnace pressure by hand while PICFG108 is forced MANUAL (the fans running) */
      if (o.fansOff == null && t % 30 === 0) {
        if (fpMv == null) fpMv = r.id;
        /* outside -30 ~ 0 the ID fan output moves with the error from the middle -15 mmH2O, at most 5 % per 30 s (the new 150 MW save
           fell to -114 mmH2O right after the trip and +-1 % was too slow: the draft tripped the fans at m2.5) */
        if (r.FP < -30 || r.FP > 0) fpMv = Math.max(3, Math.min(80, fpMv + Math.max(-5, Math.min(5, 0.1 * (r.FP + 15)))));
        E.js(`OPK.man('PICFG108', ${fpMv})`);
      }
      if (o.bott == null && r.Tb < 535) {
        /* the LP bypass and the MS blow-off shut by MAN 0. The HP bypass does not take it: after a turbine trip the drawing keeps its
           station on the AUTO leg (ABC-050 station select M.0704 <- M.0124, turbine trip / 52G open / house operation) with the SV of
           the logic (109 kg/cm2 in the proof run; the faceplate SV does not take either), so the HP bypass holds the drum pressure there
           while the trip stands. The MAN press stays in for the record of the operator's action */
        for (const tg of ['PICMS1006', 'PICHR1003', 'PICMS1002']) E.js(`OPK.man('${tg}', 0)`);
        o.bott = o.purge = t;
        w = 'bed < 535 C: HP / LP bypass and MS blow-off shut (bottled up), purge 5 min';
      }
      /* the draft stops after 5 min of purge. The cyclone outlet thermocouples then read the refractory (no gas flow; cfb.js AN_FG: a
         lining of 780 t, insulated back, hours to cool), so the cyclone stays over 535 C. With the bypass shut that is M.3103 (CYCLONE
         OUTLET GAS > 535 C with the HP / LP bypass travel < 5 %, DITL-03H rows 13 ~ 17 / 23) and with the MFT M.0708: the drawing holds
         the HP bypass at its 12 % low limit (ABC-050 PICMS1006.MLD, BU-CMD M.0705) to keep steam through the reheater. The 12 % passes
         about 8 ~ 10 T/H (vendor curve PCV-MS1020), so the drum loses water while the hold is on */
      /* the drawing may stop the draft first: right after the trip the bed heat goes, the drum shrinks, and DRUM LEVEL L.L. stops the
         PA fan (DITL-26A row 15 M.3430) and the draft with it (the 150 MW save of 12-25 evening: -334 mm, fans stopped at m2.5 with
         the feedwater on its AUTO loop). Then there is no purge to run: the hold goes on from there */
      if (o.fansOff == null && t > 60 && r.paf < 0.5 && r.saf < 0.5 && r.idf < 0.5) {
        o.fansOff = t;
        if (o.bott == null) o.bott = o.purge = t;
        w += (w ? '; ' : '') + 'draft stopped by the drawing (drum level ' + f1(r.lvl) + ' mm): no purge';
      }
      if (o.purge != null && o.fansOff == null && t >= o.purge + 300) {
        if (!(r.air > 150)) w += ' purge air ' + f1(r.air) + ' T/H (under 150)';
        for (const [d, row] of [['DITL-26A', 8], ['DITL-27A', 8], ['DITL-25A', 8]]) if (E.js(`OPK.press('${d}', ${row})`) === false) throw new Error('PRESS REFUSED ' + d + ' row ' + (row + 1));
        o.fansOff = t;
        w = 'purge done: PAF / SAF / IDF STOP';
      }
      /* the drum level by hand (feedwater stations MANUAL, the main valve output moved every 30 s by the rule of src/ui/uat/check.js
         M5) toward 0 mm, the running BFWP kept: with the draft stopped the cyclone thermocouples read the hot refractory (over 535 C for
         hours), and with the bypass shut the drawing holds it at 12 % (M.3103 / M.0708 / BU-CMD M.0705): about 8 ~ 10 T/H leave the
         drum for the reheater as long as the cyclone is hot, so the feedwater must go on (run 3: BFWP stopped at +180 mm, -194 mm at m60) */
      if (o.fansOff != null) {
        if (o.fw == null) {
          o.fw = isFinite(r.fw) ? r.fw : 0;
          E.js('AN.blowdown(false)');
        }
        const e = 0 - r.lvl,
          st = Math.max(-10, Math.min(10, 0.03 * e - 0.3 * (o.lvP == null ? 0 : r.lvl - o.lvP))); /* % per 30 s: error and its rise (the draft can stop with the feedwater still near 60 %, 12-25: +820 mm in 7 min with +-4 %) */
        o.lvP = r.lvl;
        o.fw = Math.max(0, Math.min(60, o.fw + st));
        E.js(`OPK.man('FICFW1007', ${o.fw}); OPK.man('LICBR1001A', ${o.fw})`);
      }
    }
      /* the condensate: after the trip the drum shrink takes the deaerator water, its level valve opens fully and the condensate
         pump empties the hotwell: CONDENSER WATER LEVEL L.L. (LSLL-CD1110, DITL-61A row 12) trips it (probe 12-25: hotwell -297 mm at
         m5.8, pump A tripped, B in AUTO is blocked by the same interlock). Nothing then fills the deaerator: in the Warm pieces it ran
         down to DEAERATOR STORAGE TANK LEVEL LOW LOW (LSLL-CD1104-4, -2147 mm), which trips the running BFWP (DITL-23B rows 4 / 26,
         piece 4 of 12-25 at m45). The operator restarts a condensate pump from the DCS (DITL-61A row 2 M.1180 START P.B.) once the
         hotwell make-up has brought the level back to normal (0 mm), and keeps it running for the whole hold */
      if (r.cep === 0 && r.hw > 0 && (o.cepT == null || t - o.cepT >= 120)) {
        if (E.js(`OPK.press('DITL-61A', 1)`) === false) throw new Error('PRESS REFUSED DITL-61A row 2');
        o.cepT = t;
        w += (w ? '; ' : '') + 'condensate pump A START (hotwell ' + f1(r.hw) + ' mm, deaerator ' + f1(r.da) + ' mm)';
      }
      /* a BFWP stop while the drum level is held by hand is a failed run: no save */
      if (o.fansOff != null && r.bfpA === 0) throw new Error('BFWP-A stopped during the hold (deaerator ' + f1(r.da) + ' mm, condensate pumps ' + r.cep + ')');
    if (t % 300 === 0 || w) log(t, r, w);
    /* KANA 2026-12-26 (coordinator: two pieces lost to the 2 h limit): a checkpoint every 30 plant minutes of a cool piece, <out>.ck.json,
       the same full save as at the end (plant + DITL). The operator of this tool keeps no state that a save cannot give back: a cool piece
       re-reads the feedwater output from the station, starts bottled up with the draft stopped, and restarts the condensate pump from the
       hotwell level, so a piece resumed from a checkpoint goes on as the piece that was cut (tools/startsaves/warm-runner.sh) */
    if (mode === 'cool' && t % 1800 === 0) {
      E.ctx.__name = 'COOLING (checkpoint) - held after a turbine trip at 150 MW (MFT, draft stopped), HP metal ' + f1(r.Thp) + ' C';
      const ck = JSON.parse(E.js('JSON.stringify({ kf: AN.engState.capture(), kd: DITL.ditlCapture(), ver: "", name: __name, at: Date.now() })'));
      fs.writeFileSync(a2.replace(/\.json$/, '') + '.ck.json', JSON.stringify(ck));
      log(t, r, 'checkpoint ' + a2.replace(/\.json$/, '') + '.ck.json');
    }
    if (r.trip === '' && mode === 'hot' && t > 60) throw new Error('the turbine trip is gone');
    /* the band of the TCS start-up mode is the HP turbine metal (tcs.js TCS.modes, STIE-14811 p147 Fig. 1.4: Hot above 420 C, Warm
       230 ~ 420 C; tests/regress/warm_hot_start.js). KANA 2026-12-27: was the lower of HP and RH metal, which ended a Warm hold with
       the RH metal at 420.0 and the HP metal still 422.2 C (Hot by the TCS) */
    const metal = r.Thp;
    if (mode === 'hot' && t >= 3600 && o.fansOff != null) {
      if (!(metal >= lowBand)) throw new Error('HP metal ' + f1(metal) + ' C is under the HOT band at 60 min');
      const z = rd();
      if (!(z.paf < 0.5 && z.saf < 0.5 && z.idf < 0.5)) throw new Error('fans still running: ' + JSON.stringify(z));
      if (!(Math.abs(z.lvl) < 150)) throw new Error('drum level ' + f1(z.lvl) + ' mm outside +-150 at the save');
      E.ctx.__name = 'HOT - 60 min after a turbine trip at 150 MW (MFT, draft stopped), HP metal ' + f1(r.Thp) + ' C';
      break;
    }
    if (mode === 'cool' && (metal < lowBand || tPlant >= CAP)) {
      E.ctx.__name = (metal < lowBand ? 'WARM' : 'COOLING') + ' - held after a turbine trip at 150 MW (MFT, draft stopped), HP metal ' + f1(r.Thp) + ' C';
      break;
    }
  }
  const out = mode === 'hot' ? a1 : a2;
  const sv = JSON.parse(E.js('JSON.stringify({ kf: AN.engState.capture(), kd: DITL.ditlCapture(), ver: "", name: __name, at: Date.now() })'));
  fs.writeFileSync(out, JSON.stringify(sv));
  const r = rd();
  log(t, r, 'SAVED ' + out + ' : ' + E.ctx.__name);
  console.log(r.Thp < lowBand ? 'WARM' : 'HOT', 'band at the end');
  process.exit(0);
})();
