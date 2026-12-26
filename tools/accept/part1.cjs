/* ACCEPTANCE Part 1 measurement (docs/ACCEPTANCE.md, user GO LIST 2026-11-24 06:06 PHT): steady 150, 90 and 45 MW, every loop as the
   plant leaves it (AUTO), nothing else touched. Start "At 150 MW" (the st150 of the build), measure 30 plant min; then the unit load
   demand HIC-ULD down by its faceplate (the operator's ▼▼ button, -5 MW a press) to 90 MW, settle SETTLE min, measure 30 min; then 45 MW
   the same. Each row: the mean over the window, and the min / max where the band matters. Targets and tolerances: ACCEPTANCE.md
   (design documents only: HB PPE-14-0725 cases 1 / 4 / 7, FHI P2S7 Figs and Tab 3, L20).
   Usage: PLAYWRIGHT_MODULE=... CHROMIUM=... node tools/accept/part1.cjs <station or dist html> [SETTLE=60] [WIN=30] */
const fs = require('fs'),
  path = require('path');
const root = path.resolve(__dirname, '..', '..');
const { open } = require(path.join(root, 'tests/regress/lib.js'));
const html = path.resolve(process.argv[2] || ''),
  SETTLE = +process.argv[3] || 60,
  WIN = +process.argv[4] || 30;
/* [key, label, target 45 / 90 / 150, tol, kind] kind: 'a' absolute, 'p' percent, 'band' [lo, hi]. The targets come from
   docs/accept/part1-targets.json (Phase 2, 2026-11-25): the same numbers as the Part 1 table of docs/ACCEPTANCE.md, held equal by
   tests/lanes/qa/acceptance.cjs. Rows with measured: false have no reading in this tool yet and are listed as not measured. */
const PT = JSON.parse(fs.readFileSync(path.join(root, 'docs/accept/part1-targets.json'), 'utf8'));
const T = PT.rows.filter(r => r.measured !== false).map(r => [r.key, r.label, r.t, r.tol, r.kind]);
const NOT_MEASURED = PT.rows.filter(r => r.measured === false).map(r => r.label);
const MSPG = require(path.join(root, 'tools/model/msp-sv.cjs')) /* the HB pressure goal of a load (guard) */;
/* the DCS boiler demand feed-forward S1-LN54 (ABC-001C, src/data/aln.json), unit load demand MW -> fuel flow demand T/H, straight lines between its points */
const LN54 = (() => {
  const P = JSON.parse(fs.readFileSync(path.join(root, 'src/data/aln.json'), 'utf8')).find(x => x.key === 'S1-LN54').pts.filter((q, i, a) => i === 0 || q[0] > a[i - 1][0]);
  return x => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return P[i - 1][1] + ((P[i][1] - P[i - 1][1]) * (x - P[i - 1][0])) / (P[i][0] - P[i - 1][0]); return P[P.length - 1][1]; };
})();
if (NOT_MEASURED.length) console.log('not measured by this tool yet: ' + NOT_MEASURED.join(', '));
const judge = (v, tg, tol, kind) => {
  if (tg == null || !isFinite(v)) return tg == null ? 'n/a' : 'FAIL';
  if (kind === 'band') return v >= tg[0] && v <= tg[1] ? 'PASS' : 'FAIL';
  const d = kind === 'p' ? (Math.abs(v / tg - 1) * 100) : Math.abs(v - tg);
  return d <= tol ? 'PASS' : 'FAIL';
};
(async () => {
  const { browser, page, errs } = await open(html);
  try {
    await page.setViewportSize({ width: 1400, height: 900 });
    const SRC = fs.readFileSync(path.join(root, 'src/analog/engine/steam.js'), 'utf8') + '\n' + fs.readFileSync(path.join(root, 'src/analog/engine/hx.js'), 'utf8');
    await page.waitForFunction(() => AN.sheets && AN.sheets.length >= 54 && window.WORLD && WORLD.idx, null, { timeout: 180000 });
    await page.waitForTimeout(1500);
    /* MEI 2026-11-28: the C of the feed heating train vessels for the stored heat of the heat rate row (snap st), taken from the engine
       sources as they are (one copy: unit.js AN_LPF, fw.js AN_HP / AN_DA.Mm / anSteelCp, plant.js anWaterRho); the engine runs in its
       Worker, so the page has none of them */
    const take = (f, name) => {
      const t = fs.readFileSync(path.join(root, 'src/analog/engine', f), 'utf8'), i = t.search(new RegExp('^(const|function) ' + name + '\\b', 'm'));
      if (i < 0) throw new Error('no ' + name + ' in ' + f);
      let j = t.indexOf('{', i), d = 0;
      for (; j < t.length; j++) if (t[j] === '{') d++; else if (t[j] === '}' && --d === 0) break;
      return t.slice(i, j + 1) + ';';
    };
    const daMm = +(/^const AN_DA = \{[\s\S]*?\bMm: ([\d.]+)/m.exec(fs.readFileSync(path.join(root, 'src/analog/engine/fw.js'), 'utf8')) || [])[1];
    if (!(daMm > 0)) throw new Error('no AN_DA.Mm in fw.js');
    const STC = take('unit.js', 'AN_LPF') + take('fw.js', 'AN_HP') + take('fw.js', 'anSteelCp') + take('plant.js', 'anWaterRho') + take('turbine.js', 'AN_RHV') + take('turbine.js', 'tbCrh');
    await page.addScriptTag({ content: '(function(){' + SRC + ';' + STC + ';window.BAL={hs:anHxHs,hw:anHxHw,tsat:steamTsat,ST:{AN_LPF,AN_HP,daMm:' + daMm + ',anSteelCp,anWaterRho,tbCrh}}})()' });
    await page.evaluate(async () => {
      await AN.ades();
      WORLD.set(true);
      document.getElementById('load150').click();
      await AN._startP;
    });
    const run1 = m => page.evaluate(async mins => {
      const C = AN.sheets.find(s => s.name === 'ABC-001C');
      for (let j = 0; j < mins * 120; j++) {
        WORLD.live = true;
        AN.stepSet(C, 0.5);
        WORLD.tick(0.5);
        if (j % 200 === 199) await new Promise(r => setTimeout(r, 0));
      }
    }, m);
    /* Phase 11 SWEEP=1 (2026-11-27): one snap each plant minute the whole way 150 -> 90 -> 45 MW (ramps and settles included); the
       samples go to OUT_SWEEP and are judged against the design curves at every load by tools/model/sweep-judge.cjs */
    const SWEEP = !!process.env.SWEEP, SW = [];
    let swAcc = 0;
    let gm = 0; /* plant minutes from the 150 MW start (the leg state keeps it, so a leg from a save point counts on) */
    /* the bed inventory by hand along FHI P2S7 Fig 9 (furnace DP versus % MCR; AOI 2026-11-28). Fig 9 is a design curve
       that the DCS bed DP controller DPICFG108 (ABC-009A, an operator SV) can hold, so the sweep operator holds it with DPICFG108:
       once a plant minute it puts the SV on Fig 9 at the main steam flow of that minute (x = MSF / 460 T/H, FHI Tab 3 MCR; held at the
       end points outside 40 ~ 100 %), within the ABC-009A SV limits 1450 ~ 2100 (the DCS limit is never changed for a design curve:
       below about 45 % MCR the SV stays 1450, sweep-judge.cjs DPMIN). In MANUAL with the MV under 14 % the station is forced MANUAL
       (CLAUDE.md: PICFG108 MV < 14 % = force manual, raise the MV first), so the operator first puts the MV at 14 %, then A at the SV */
    const FIG9 = JSON.parse(fs.readFileSync(path.join(root, 'docs/accept/curves/curves.json'), 'utf8')).fhi.fig9_furnace_dp_mmH2O.pts;
    let dpAcc = 0;
    const bedDp = async () => {
      const s = await page.evaluate(() => { const L = window.LS_LIVE, f = L.fp('DPICFG108'); return { md: L.modeOf(f), sv: +L.svOf(f), mv: +L.mvOf(f), msf: AN.unit.ms }; });
      const x = Math.min(FIG9[FIG9.length - 1][0], Math.max(FIG9[0][0], (s.msf / 460) * 100));
      let y = FIG9[FIG9.length - 1][1];
      for (let i = 1; i < FIG9.length; i++) if (x <= FIG9[i][0]) { const [x0, y0] = FIG9[i - 1], [x1, y1] = FIG9[i]; y = x1 === x0 ? y1 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0); break; }
      y = Math.round(Math.min(2100, Math.max(1450, y)));
      if (s.md !== 'AUTO') {
        if (!(s.mv >= 14)) { await page.evaluate(() => TOP.man('DPICFG108', 14)); return; }
        await page.evaluate(v => TOP.auto('DPICFG108', v), y); return;
      }
      if (Math.abs(y - s.sv) >= 1) await page.evaluate(v => TOP.auto('DPICFG108', v), y);
    };
    /* the sand make-up (Phase 14 AOI 2026-12-23): the same operator rule as the Cold chain (tests/scenarios/phase12-cold/base.cjs
       solids): sand runs while the overall furnace DP (DPICFG108 PV) is under its set point and is stopped above it
       (DITL-771 row 2 START / row 3 STOP). A leg from a save point carries the sand state of the save, so the first minute sets it */
    let sandOn = null;
    const sandOp = async () => {
      const dp = await page.evaluate(() => { const L = window.LS_LIVE; return +L.pvOf(L.fp('DPICFG108')); });
      if (!isFinite(dp)) return;
      /* AOI 2026-12-25 (coordinator, rule 0): the sand stops at the DPICFG108 set point the operator holds (bedDp above: FHI Fig 9 within
         the ABC-009A SV limits 1450 ~ 2100), one rule for every load; before, 1630 (the MCR value) was used at every load and filled the
         45 / 90 MW bed to the MCR DP */
      const sv = await page.evaluate(() => { const L = window.LS_LIVE; return +L.svOf(L.fp('DPICFG108')); });
      if (!isFinite(sv)) return;
      const want = dp < sv;
      if (sandOn === want) return;
      sandOn = want;
      const sp = (sh, r) => page.evaluate(([sh, r]) => { WORLD.live = true; const a = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith(sh)); return WORLD.dpress(a.name, r); }, [sh, r]);
      /* a STOP leaves the vent filter and the isolating valves down (DITL-771 -M.0881 SYSTEM READY = 0, DITL-776 ROUTE OK = 0): before a
         START the operator puts them on again, the same line-up as the Cold chain (base.cjs: DITL-774 rows 5 / 6, DITL-776 rows 3 / 2) */
      if (want && (await page.evaluate(() => { const a = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith('DITL-771')); return DUI.rowVal(a, 1); })) !== 1)
        for (const [sh, r] of [['DITL-774', 5], ['DITL-774', 6], ['DITL-776', 3], ['DITL-776', 2]]) { await sp(sh, r); await run(20 / 60); }
      await sp('DITL-771', want ? 2 : 3);
      console.log('sand ' + (want ? 'START' : 'STOP') + ' at furnace DP ' + dp.toFixed(0) + ' (plant minute ' + gm.toFixed(0) + ')');
    };
    /* one plant minute at a time, so the sweep has a sample every minute also inside run(SETTLE) (before 2026-11-28 a run(60) gave ONE
       sample after 60 min: the 150 -> 90 MW ramp was not sampled and read as a one-minute load drop) */
    const run = async m => {
      for (let left = m; left > 1e-9; left -= 1) {
        const d = Math.min(1, left);
        await run1(d);
        gm += d;
        dpAcc += d;
        if (dpAcc >= 1) { dpAcc = 0; await bedDp(); await sandOp(); }
        if (!SWEEP) continue;
        swAcc += d;
        if (swAcc >= 1) {
          swAcc = 0;
          SW.push(await snap());
        }
      }
    };
    const snap = () => page.evaluate(() => {
      const U = AN.unit, H = U.hxO || {}, hs = BAL.hs, hw = BAL.hw, L = window.LS_LIVE;
      const pv = t => { try { const f = L.fp(t); return +f.S.rt.v[f.c.q.pv]; } catch (e) { return NaN; } };
      const sv = t => { try { return +L.svOf(L.fp(t)); } catch (e) { return NaN; } };
      const nv = n => (U.tafS && U.tafS.rt && n >= 0 ? +U.tafS.rt.v[n] : NaN);
      const air = (U.taf || []).map(nv);
      const w1 = U.w1s || 0, w2 = U.w2s || 0;
      /* cold reheat = the HP turbine exhaust (HB 446.1 T/H at 150 MW, before the No.2 HP heater extraction); hot reheat = that less the
         extraction U.hpF2 plus the HP bypass (unit.js mRh, HB 400.9 T/H) */
      const crh = Math.max(0, U.ms * 0.973 + (U.mhp || 0));
      const hrh = Math.max(0, (U.mhp || 0) + U.ms * 0.973 - (isFinite(U.hpF2) ? U.hpF2 : 0));
      /* AOI 2026-12-24: the heat the reheater gives = the steam that really goes through it (port hrh, turbine.js tbPath: the HP exhaust
         less the No.6 draw and the cold reheat the aux header takes, PCV-AS1020 port crh.aux). The estimate above counts the aux take-off
         as reheated steam: at 45 MW with 6.8 T/H to the aux header that is about 0.8 MW of reheat that never happens, in the heat rate and
         the efficiency (the same fault unit.js mRh had). HB TGHR is on the hot reheat flow (case 7: 134,834 kg/h). The estimate stays only
         where the port is not written */
      const hrP = U.pt && U.pt['hrh'], hrhQ = hrP && isFinite(+hrP.m) && isFinite(+hrP.P) ? +hrP.m : hrh;
      /* the HB final feedwater is the turbine side flow; the boiler feedwater of the model also carries the drum blowdown (CBD + MBD) */
      const bd = typeof AN_CYC !== 'undefined' ? Math.max(0, (+AN_CYC.cbd || 0) + (+AN_CYC.mbd || 0)) : 0;
      const tcr = U.xt && U.xt.T && isFinite(U.xt.T.cr) ? U.xt.T.cr : NaN;
      const tfw = U.tt && isFinite(U.tt['TT-FW1160']) ? U.tt['TT-FW1160'] : U.hpT2;
      /* turbine heat rate: heat to the cycle (main steam over the final feedwater + reheat) per kWh, kcal/kWh */
      const qT = (U.ms / 3.6) * (hs(U.Pms, H.ms) - hw(tfw)) + (hrhQ / 3.6) * (hs(U.Prh, H.rh) - hs(U.Prh + 1.5, tcr));
      const fuel = U.Fc * 3662 * 4.1868 / 3600 + (U.oilF || 0) * 42700 / 3.6 / 1000; /* MW, LHV Tab 2 */
      const mOut = U.ms + (U.mb || 0) + (U.msb || 0) + (U.msv || 0), mDr = mOut - w1 - w2, ts = BAL.tsat(U.Pd), hg = hs(U.Pd, ts + 0.01);
      const MWq = (m, dh) => m / 3.6 * dh / 1000;
      /* AOI 2026-12-25 (coordinator item 2): THE SPRAY WATER IS STEAM HEAT TOO. The SH spray is the final feedwater after the No.2 HP
         heater (fw.js beta.374, PD-017, port fw.spray_src h): it bypasses the economizer and the drum, enters the SH at its own enthalpy
         and leaves as main steam, so the boiler heats it from h_spray to hg (the rest, hg -> h_ms, is in the SH term mOut). The RH spray
         (feed pump discharge, x.hbp) joins the reheater inlet: the RH term counts it from the cold reheat, so it is heated from h_bp to
         h_cr too. Was counted nowhere: at 150 MW 13.6 T/H x (2650 - 1062) = 6.0 MW, 1.6 points of efficiency. Definition: ASME PTC 4
         input-output, output = every steam flow leaving x its enthalpy - every water flow entering x its own enthalpy (each spray at its
         entry). FHI prints only the result (P2S7 Tab 3, 90.9 % LHV) and no method or loss breakdown; a heat-loss figure does not
         depend on the spray at all, so both methods count the spray water's heating */
      const spP = U.pt && U.pt['fw.spray_src'], hSp = spP && isFinite(+spP.h) ? +spP.h : hw(tfw), hBp = spP && spP.x && isFinite(+spP.x.hbp) ? +spP.x.hbp : hw(isFinite(U.tSr) ? U.tSr : tfw);
      const steam = MWq(U.mEco || 0, (H.hEco || 0) - hw(tfw)) + MWq(mDr, hg - (H.hEco || 0)) + MWq(mOut, hs(U.Pms, H.ms) - hg) + MWq(hrhQ, hs(U.Prh, H.rh) - hs(U.Prh + 1.5, tcr)) +
        MWq(w1 + w2, hg - hSp) + MWq(U.wrhs || 0, hs(U.Prh + 1.5, tcr) - hBp);
      return {
        /* RIN 2026-11-27: the HB rows are ATA (U.Pms / U.Prh are gauge kg/cm2: + 1.0332), and the reheat rows read the turbine's own
           ports (src/analog/engine/ports.js crh.rh_in, hrh; written by RIN since PR 669). Before 669 the ports are empty: the old
           estimate is used, marked by pt: 0 in the sample */
        ...(() => {
          const pt = U.pt || {}, cr = pt['crh.rh_in'], hr = pt['hrh'], ok = x => x && isFinite(x.m) && isFinite(x.P);
          return {
            pt: ok(cr) && ok(hr) ? 1 : 0,
            /* HB 'cold reheat' 446.1 T/H is the HP exhaust BEFORE the No.6 extraction; crh.rh_in is the steam into the reheater (400.9):
               + the No.2 HP heater draw (ext.w_hp x.hp2 by NANA; until it is written, the model draw U.hpF2) */
            CRHf: ok(cr) ? cr.m + (pt['ext.w_hp'] && pt['ext.w_hp'].x && isFinite(pt['ext.w_hp'].x.hp2) ? pt['ext.w_hp'].x.hp2 : isFinite(U.hpF2) ? U.hpF2 : 0) : crh, Pcr: ok(cr) ? cr.P : U.Prh + 1.5 + 1.0332, Tcr: ok(cr) && isFinite(cr.T) ? cr.T : tcr,
            HRHf: ok(hr) ? hr.m : hrh, Prh: ok(hr) ? hr.P : U.Prh + 1.0332
          };
        })(),
        MSF: U.ms, Pms: U.Pms - (typeof anMsDrop === 'function' ? anMsDrop(U, U.ms, U.mhp).msv : (+U.kln || 0) * U.ms * U.ms) + 1.0332 /* HB is at the MSVs: PT-MS1002 (SH outlet) less the main steam line drop (RIN 721), ata */, MSTt: isFinite(U.Tt) ? U.Tt : H.ms /* the turbine inlet (anMsT, RIN 721) */, Psh: U.Pms, MST: H.ms, RHT: H.rh, Thr: U.pt && U.pt.hrh && isFinite(U.pt.hrh.T) ? U.pt.hrh.T : H.rh /* AOI 2026-12-23: the hrh port temperature (unit.js anHrT, the reheater outlet after the hot reheat line heat loss); before: the IP turbine inlet: turbine.js takes the reheater outlet steam (hx.js U.hxO.rh) as the IP inlet; the hot reheat line heat loss is 0.35 C at MCR (RIN /mnt/project-files/rin-hrh-ms-insulation-reads-2026-11-28.md: 87 kW over the HRH BOM K1AU3-MM-102), under the 1 C of the reading, so not modelled */,
        tEco: H.tEco, Tfw: tfw, FWf: U.fwMain + w1 + w2 - bd /* FE-FW1007 is before the SH spray tap (PD-017, beta.374) */, sp: w1 + w2, rsp: U.rhSp || 0, MW: U.MW, HR: U.MW > 1 ? (qT * 3600) / 4.1868 / (U.MW * 1000) * 1000 / 1000 : NaN,
        /* ACCEPTANCE Part 2 "Extraction" (HB PPE-14-0725 extraction pressures, ±3 %): the stage pressures of the steam path (turbine.js
           U.tbS.P, ata): No.6 = cold reheat, No.5, deaerator, No.3 / 2 / 1 LP heaters; logged, judged in the Part 2 report */
        Px6: U.tbS && U.tbS.P ? U.tbS.P.crh : NaN, Px5: U.tbS && U.tbS.P ? U.tbS.P.x5 : NaN, Pxd: U.tbS && U.tbS.P ? U.tbS.P.da : NaN,
        Px3: U.tbS && U.tbS.P ? U.tbS.P.l3 : NaN, Px2: U.tbS && U.tbS.P ? U.tbS.P.l2 : NaN, Px1: U.tbS && U.tbS.P ? U.tbS.P.l1 : NaN,
        bed: U.Tb, Tu: U.Tu, tgF: U.tgF /* the furnace outlet gas, FHI Fig 8 */, phi: U.phi, uRel: U.uRelC, sdQ: U.sdQ, bOut: U.bedOut /* sand in and ash coolers out, T/H (AOI 2026-12-23, logged) */, bedI: U.bedI /* the bed balance terms (cfb.js J&L solids share, gas velocity over MCR, inventory t): logged, not judged */, dp: pv('DPICFG108'), ahGi: U.aphGi, ahGo: U.aphGo, coal: U.Fc, lime: U.lm ? U.lm.q : NaN, air: air.reduce((a, b) => a + (b || 0), 0), PA: air[0], SA: air[1],
        Psv: sv('PIC-COBM') + 1.0332 /* the main steam pressure SV, ata */, dpSv: sv('DPICFG108'), drum: (() => { let q = null; for (const sh of AN.sheets) for (const b of (sh.S && sh.S.procs) || []) if ((b.txt || [])[1] === 'LICBR1001' && sh.S.rt.pm && sh.S.rt.pm[b.id]) q = sh.S.rt.pm[b.id]; return q && typeof AN_CYC !== 'undefined' ? { y: +q.y, kgmm: +AN_CYC.kgmm.dr(q.y), vw: +q.vw /* m3 of drum WATER, the mass integrator (plant.js; q.y also carries the riser swell) */, mS: +q.mS /* t of steam the boiler holds (hx.js anKanaSteam): plant.js takes its change out of the drum water (Phase 11 balance, YUI 2026-12-05) */, rho: typeof anWaterRho === 'function' && isFinite(U.Tw) ? anWaterRho(U.Tw) / 1000 : NaN /* t/m3 at the drum water */, mo: typeof AN_THERM !== 'undefined' && isFinite(AN_THERM.mo) ? AN_THERM.mo : NaN /* KANA: the water outside the drum (plant.js anThermMass: loop at the drum saturation, economizer at its own water, FHI Tab 2), kg */ } : null; })() /* KANA: the boiler water inventory as drum level q.y (mm, the mass integrator; the swell q.sw moves no mass) and kg per mm */, dpMd: (() => { try { return L.modeOf(L.fp('DPICFG108')); } catch (e) { return null; } })(), cdP: U.cdP /* condenser pressure, kg/cm2 abs (RIN: the heat rate split) */, st: (() => {
          /* MEI 2026-11-28 (stored heat of the feed heating train, for the heat rate row of sweep-judge.cjs): [C kJ/K, T C] of each vessel,
             the same C the model integrates: LP heater shell water V rho cp (unit.js AN_LPF V, D1-037; T = U.lpSh), deaerator water
             and metal M cw + Mm anSteelCp (fw.js AN_DA, the C of its energy balance; T = U.da.T), HP heater metal and water Mm anSteelCp
             + Mw cw (fw.js AN_HP, D1-036; T = U.hpT1 / U.hpT2). cw from the IF97 water enthalpy over 1 C. Sensible heat only: water that
             moves between vessels is carried by the drum / feedwater rows */
          const { AN_LPF, AN_HP, daMm, anSteelCp, anWaterRho } = BAL.ST, cw = T => hw(T + 0.5) - hw(T - 0.5), o = [], sh = U.lpSh || {}, da = U.da || {};
          for (const k of ['H1', 'H2', 'H3']) o.push([AN_LPF[k].V * anWaterRho(sh[k]) * cw(sh[k]), sh[k]]);
          o.push([da.M * 1000 * cw(da.T) + daMm * 1000 * anSteelCp(da.T), da.T]);
          [U.hpT1, U.hpT2].forEach((T, i) => o.push([AN_HP.h[i].Mm * anSteelCp(T) + AN_HP.h[i].Mw * cw(T), T]));
          return o;
        })(), rhS: (() => {
          /* MEI 2026-11-29 (RIN PR 775): the steam stored in the reheat system, for the heat rate row: [C (T/H) s per kg/cm2 of hot reheat
             pressure (turbine.js tbCrh, the design volumes AN_RHV at the IF97 density), hot reheat kg/cm2 g, h hot reheat - h final FW
             kJ/kg]. Steam the reheater gives out on a ramp works in the IP / LP turbine without new boiler heat; qT counts the reheat on
             the HP exhaust flow (hrh above), so the judge adds that steam at h hot reheat - h FW, the heat it took from the boiler */
          const tfw = U.tt && isFinite(U.tt['TT-FW1160']) ? U.tt['TT-FW1160'] : U.hpT2;
          return [BAL.ST.tbCrh(U, U.Prh), U.Prh, hs(U.Prh, H.rh) - hw(tfw)];
        })(), bbQ: U.bbQ ? JSON.parse(JSON.stringify(U.bbQ)) : null, tcsT: U.tcsT, tbAim: U.tb && U.tb.aim, rateUp: U.rateUp, dcsOn: U.dcs < 0 ? -1 : +(U.S && U.S.rt && U.S.rt.v[U.dcs]), bmMv: +L.mvOf(L.fp("HIC-BM")), bmMd: L.modeOf(L.fp("HIC-BM")), tmMv: +L.mvOf(L.fp("EIC-TM")), tmMd: L.modeOf(L.fp("EIC-TM")), cDem: (() => { try { return +L.mvOf(L.fp("FICCL1061A")); } catch (e) { return null; } })(), Qp: (() => {
          /* the pegging steam into the deaerator from the aux steam header (port aux.peg, SUZU; fw.js reads the same port), kW = m (h - hf(T)),
             only the share the header takes from the main steam (PCV-AS1010, U.asF.w1010): that steam is outside U.ms (the turbine CV
             flow, RIN 2026-11-29), so its heat is not in qT. The share from the cold reheat (PCV-AS1020, w1020) is HP exhaust, already in
             U.ms: counting it would count its heat twice */
          const p = U.pt && U.pt['aux.peg'], T = U.da && U.da.T, F = U.asF || {}, wa = +F.w1010 || 0, wr = +F.w1020 || 0;
          return p && isFinite(+p.m) && +p.m > 0 ? (wa + wr > 0 ? wa / (wa + wr) : 0) * (+p.m / 3.6) * (+p.h - hw(T)) : 0;
        })(), hr: { W: U.pt && U.pt.shaft ? U.pt.shaft.W : NaN, Pm: U.Pm, xhp: U.pt && U.pt['ext.w_hp'] ? U.pt['ext.w_hp'].x : null, xlp: U.pt && U.pt['ext.w_lp'] ? U.pt['ext.w_lp'].x : null, Qgen: U.pt && U.pt['q.ccw.YUI'] ? U.pt['q.ccw.YUI'].Q : NaN, pH: U.tb && U.tb.pH, pI: U.tb && U.tb.pI } /* RIN: the steam path to U.MW split */, PAsv: sv('FICFA1071'), SAsv: sv('FICFA1081'),
        /* AOI 2026-11-29 (air rows on the logic demand, team decision): the ABC-002 total air demand SI0021 (HS of S1-LN5 and S1-LN22,
           x the O2 trim; = PA SV + SA SV + the FA blower flow), the O2 trim AICFG112 set point (SI0318 = S1-LN16 of the boiler master +
           LN17 of the HS-O2 bias) and its mode */
        TAFsv: (() => { const sh = AN.sheets.find(x => x.name === 'ABC-002'), T = sh && sh.S; if (!T) return NaN; for (const n in T.lab) if (T.lab[n] && T.lab[n].t === 'SI0021') return +T.rt.v[n]; return NaN; })(),
        O2sv: (() => { const sh = AN.sheets.find(x => x.name === 'ABC-002'), T = sh && sh.S, b = T && T.blk.find(q => q.k === 'PID' && q.tag === 'AICFG112'), d = b && b._pins && b._pins.dev; return d && d.i ? +T.rt.v[d.i[0]] : NaN; })() /* AOI 2026-11-29, corrected MARIA 2026-11-29: the O2 set point the trim really controls to = the DEV input of AICFG112 = the output of the SV switch AMT #11 (REMOTE: SI0053 (RAMPB of SI0052 = LAG 180 s of SI0318 = S1-LN16 + LN17), through AMT M.0103; LOCAL: the faceplate COS) */,
        O2mv: (() => { const sh = AN.sheets.find(x => x.name === 'ABC-002'), T = sh && sh.S, b = T && T.blk.find(q => q.k === 'PID' && q.tag === 'AICFG112'); return b ? { v: +T.rt.v[b.o[b.o.length - 1]], lo: b.p.lo, hi: b.p.hi } : null; })() /* the trim output and its MV limits (S1-MDL010 ML 0 / MH 50 -> LN15 0.8 ~ 1.0) */, RHsv: sv('TICHR1002A') /* the RH outlet set point of ABC-020 (S2-LN6 of the lagged load) */, SO2: pv('AICFG10571'), SO2sv: sv('AICFG10571'), SO2md: (() => { try { return L.modeOf(L.fp('AICFG10571')); } catch (e) { return null; } })() /* AOI 2026-12-26 (coordinator): the stack SO2 control of ABC-005 (AI0466, ppm), its set point and mode: the 45 MW limestone row is judged by SO2 at its SV (ACCEPTANCE), so the log always holds it */, O2md: (() => { try { return L.modeOf(L.fp('AICFG112')); } catch (e) { return null; } })() /* the DCS air demands: PA = S1-LN12 + LN14, SA = the rest of LN5 (AOI 2026-11-27; FICFA1071 / FICFA1081 both REMOTE on the ABC-006 LN5 air demand, OPERATOR_GUIDE 1.2 and 5.4) */, O2: U.o2v, O2bal: window.LS_FG && typeof LS_FG.o2dry === 'function' ? LS_FG.o2dry(U.Fc, air.reduce((a, b) => a + (b || 0), 0) - (U.aphLkT || 0)) : NaN /* AOI: the dry O2 the FHI Tab 2 mole balance gives at this coal and the FURNACE air (fan air less the APH seal leak U.aphLkT, which joins the gas after the analyzers; 2026-11-29) (the judge below the DCS minimum air) */, eff: fuel > 0 ? (100 * steam) / fuel : NaN, sE: window.LS_FG && typeof LS_FG.storedE === 'function' ? LS_FG.storedE() : NaN /* kJ, the heat the plant holds (cfb.js anStoredE): the sweep judge takes dE/dt off the coal on a ramp */, bHx: isFinite(U.bedHx) ? U.bedHx : NaN /* kJ, the enthalpy the bed's mass flows carried across its boundary (cfb.js anBedStep) */, trip: !!(AN.soeTrip && AN.soeTrip().mft.on)
      };
    });
    /* AOI 2026-12-25 (coordinator: three runs lost to test set-up): a hold or a judged window must be the plant at its load. Every minute
       it reads both masters, the MW and the main steam pressure, and stops with a plain message when the MW is more than 1 MW off the
       load, the pressure more than 2 kg/cm2 off the PIC-COBM set point, or a master is MANUAL while the test operator is not working
       the boiler master (OP.aim unset). A test-tool rule, not a plant value */
    const guard = async (load, where) => {
      const g = await st(), why = [];
      if (Math.abs(g.MW - load) > 1) why.push('MW ' + g.MW.toFixed(1) + ' (load ' + load + ')');
      /* AOI 2026-12-26: the PIC-COBM PV (SH outlet, kg/cm2g) against its SV; before, the turbine-inlet Pms (ata) was read against the
         kg/cm2g SV, 1.03 + the line drop apart */
      if (isFinite(g.sv) && isFinite(g.pv) && Math.abs(g.pv - g.sv) > 2) why.push('main steam pressure at PIC-COBM ' + g.pv.toFixed(1) + ' kg/cm2g (set point ' + g.sv.toFixed(1) + ')');
      /* AOI 2026-12-26 (coordinator): the SV itself must be at the HB goal of the load (the HB pressure at the MSVs + the line drop of this
         minute, tools/model/msp-sv.cjs goal, the one the operator slides to), within the same 2 kg/cm2. A slide that froze short of it
         (the falling SV cap of PR 983: SV and PV both at 120 against 98 at 45 MW) passed the PV-SV check above and was judged */
      {
        const drop = await page.evaluate(MSPG.DROP_JS), gl = MSPG.goal(load, drop);
        if (isFinite(g.sv) && isFinite(gl) && Math.abs(g.sv - gl) > 2) why.push('pressure set point ' + g.sv.toFixed(1) + ' kg/cm2g not at the HB goal ' + gl.toFixed(1) + ' for ' + load + ' MW');
      }
      if (OP.aim == null && (g.bm !== 'AUTO' || g.tm !== 'AUTO')) why.push('boiler master ' + g.bm + ', turbine master ' + g.tm + ' with no operator working them');
      if (why.length) throw new Error('STOPPED: the ' + where + ' is not the plant at ' + load + ' MW: ' + why.join('; ') + '. Fix the run set-up; nothing was judged.');
    };
    const win = async load => {
      const S = [];
      for (let m = 0; m < WIN; m++) { await run(1); await operate(); if (load) await guard(load, load + ' MW window, minute ' + m); S.push(await snap()); }
      const o = {};
      for (const k of Object.keys(S[0])) {
        const v = S.map(x => x[k]).filter(x => typeof x === 'number' && isFinite(x));
        o[k] = v.length ? { m: v.reduce((a, b) => a + b, 0) / v.length, lo: Math.min(...v), hi: Math.max(...v) } : { m: NaN, lo: NaN, hi: NaN };
      }
      o.trip = S.some(x => x.trip);
      o.SO2md = S[S.length - 1].SO2md;
      /* YUI 2026-12-18: the efficiency of a steady plant. After a load step the lining and metal keep giving back stored heat for hours
         (cfb.js AN_SP: lining back 8.4 h), which reaches the steam as if it were fuel: at 45 MW after a 3 h settle the stored heat
         (anStoredE, the sweep judge's ramp term) still falls 1.76 MW. The judged efficiency = steam / (fuel + the stored heat released
         over the window); the raw ratio stays as effRaw */
      /* AOI 2026-12-25 (coordinator item 4): a filling or draining bed changes the store by its mass (bedI x h at the bed), not by heat:
         the stored heat released = - (change of the store - the enthalpy its mass flows carried in and out), so sand in cold and ash
         out hot count as what crossed the boundary (bHx), not as heat given to the steam */
      const dX = n => (isFinite(S[n - 1].bHx) && isFinite(S[0].bHx) ? S[n - 1].bHx - S[0].bHx : 0);
      const n = S.length, rel = n > 1 && isFinite(S[0].sE) && isFinite(S[n - 1].sE) ? -(S[n - 1].sE - S[0].sE - dX(n)) / ((n - 1) * 60) / 1000 : 0 /* MW */;
      const fuelMW = isFinite(o.coal.m) ? o.coal.m * 3662 * 4.1868 / 3600 : NaN;
      o.effRaw = o.eff;
      if (isFinite(fuelMW) && fuelMW > 0 && isFinite(rel)) o.eff = { m: (o.eff.m * fuelMW) / (fuelMW + rel), lo: (o.eff.lo * fuelMW) / (fuelMW + rel), hi: (o.eff.hi * fuelMW) / (fuelMW + rel) };
      o.relMW = { m: rel, lo: rel, hi: rel };
      return o;
    };
    await page.evaluate(() => {
      AN.viewSet(false);
      AN.go(AN.sheets.findIndex(s => s.name === 'ABC-001A'));
      [...document.querySelectorAll('button')].filter(b => b.textContent.trim() === 'Faceplate').forEach(b => b.click());
    });
    await page.waitForSelector('#opp .fpman', { timeout: 20000 });
    /* the operator presses ▼▼ (-5 MW) / ▼ / ▲ while watching the TARGET MW (COS SI0243 of ABC-001A) until it reads the aim */
    const tgt = () => page.evaluate(() => {
      const S = LS_LIVE.fp('HIC-ULD').S;
      for (let i = 0; i < S.rt.v.length; i++) if ((AN.nm(S, i) || '') === 'COS manual ▸ SI0243') return +S.rt.v[i];
      return NaN;
    });
    const press = async aim => {
      for (let k = 0; k < 80; k++) {
        const t = await tgt(), d = t - aim;
        if (!isFinite(t) || Math.abs(d) < 0.5) return t;
        const lab = d >= 5 ? '▼▼' : d > 0 ? '▼' : '▲';
        /* a leg from a save point (FROM): the save load re-draws the page and the faceplates opened above are gone, so open them again */
        if (!(await page.evaluate(() => !![...document.querySelectorAll('#opp .fpman')].find(x => x.dataset.tag === 'HIC-ULD')))) { await fpOpen('ABC-001A'); await page.waitForTimeout(400); }
        await page.evaluate(lab => {
          const f = [...document.querySelectorAll('#opp .fpman')].find(x => x.dataset.tag === 'HIC-ULD');
          const b = [...f.querySelectorAll('button')].find(e => e.textContent === lab);
          b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
          b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
          b.click();
        }, lab);
        await page.waitForTimeout(150);
        await run(2 / 120); /* two scans: the station takes the press on its scan */
      }
      return tgt();
    };
    /* Below 220 T/H main steam flow the drawing forces HIC-BM and EIC-TM to MANUAL (ABC-001C BU-CMD M.2013 / M.2016, PR-OPE-5002
       "At 230 T/H MSF put Boiler Master to Auto"; OPERATOR_GUIDE 7.2). From there the operator does the load by hand, on the faceplates:
       EIC-TM ▼ toward the aim at no more than 3 MW a minute (guide 7.1), HIC-BM ▲ / ▼ 1 % a minute while the main steam pressure is
       off the PIC-COBM SV by more than 1 kg/cm2 (guide 7.2), and at 230 T/H the 1 ELEMENT push button of the Feedwater page (ABC-010
       M.054F, pressed for 2.5 s plant time like the page button; PR-OPE-5003 "put level control to 1 element", guide 7.3). */
    const fpOpen = sheet => page.evaluate(sh => {
      AN.go(AN.sheets.findIndex(s => s.name === sh));
      [...document.querySelectorAll('button')].filter(b => b.textContent.trim() === 'Faceplate').forEach(b => b.click());
    }, sheet);
    const fpBtn = async (sheet, tag, lab) => {
      const has = () => page.evaluate(t => !![...document.querySelectorAll('#opp .fpman')].find(x => x.dataset.tag === t), tag);
      if (!(await has())) { await fpOpen(sheet); await page.waitForTimeout(400); }
      const ok = await page.evaluate(([t, lab]) => {
        const f = [...document.querySelectorAll('#opp .fpman')].find(x => x.dataset.tag === t);
        const b = f && [...f.querySelectorAll('button')].find(e => e.textContent === lab);
        if (!b) return false;
        b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
        b.click();
        return true;
      }, [tag, lab]);
      await page.waitForTimeout(150);
      await run(2 / 120);
      return ok;
    };
    const st = () => page.evaluate(() => {
      const L = window.LS_LIVE, f = t => L.fp(t);
      return { bm: L.modeOf(f('HIC-BM')), tm: L.modeOf(f('EIC-TM')), bmMv: +L.mvOf(f('HIC-BM')), tmMv: +L.mvOf(f('EIC-TM')),
        P: AN.unit.Pms, sv: +L.svOf(f('PIC-COBM')), pv: +L.pvOf(f('PIC-COBM')), msf: AN.unit.ms, MW: AN.unit.MW };
    });
    const OP = { aim: null, e1: false, log: [] };
    const operate = async () => {
      if (OP.aim == null) return;
      let s = await st();
      if (!OP.e1 && s.msf <= 230) {
        await page.evaluate(x => { const T = AN.sheets.find(q => q.name === 'ABC-010').S; for (const n of T.ext) { const t = T.lab[n] && String(T.lab[n].t).trim(); if (t === 'M.054F' && T.rt.force[n] === undefined) T.rt.ext[n] = x; } AN.settle(); }, 1);
        await run(2.5 / 60);
        await page.evaluate(x => { const T = AN.sheets.find(q => q.name === 'ABC-010').S; for (const n of T.ext) { const t = T.lab[n] && String(T.lab[n].t).trim(); if (t === 'M.054F' && T.rt.force[n] === undefined) T.rt.ext[n] = x; } AN.settle(); }, 0);
        OP.e1 = true; OP.log.push('1 ELEMENT at MSF ' + s.msf.toFixed(0));
      }
      /* DCS CONTROL MODE OFF with the BU-CMD (ABC-001C M.0101 = 0, I.0082): EIC-TM in MANUAL tracks the TCS target (AMT T of M.2017,
         AI0420), so the load is set on the TCS panel: LOAD UP, target MW and rate (Turbine page, AN.turbine loadup { mw, rate }, the
         call of the page button). Rate 0.4 %/min = 0.6 MW/min, PR-OPE-5003 load down 90 to 45 MW (uat check M5). */
      /* AOI 2026-12-23: the rate is the operator's, by the TARGET LOAD steps. On the drawing the TCS has no CRT load rate setting: the
         TARGET LOAD of TCE194 is the CRT INC/DEC integrator and TCE195 ramps the load to it at the LOAD DWON RATE of TCE185 (= the ATS
         rate of TCA768A / TCA769, NORMAL 2.0 %/min, about 2 MW/min seen); the { rate } of AN.turbine only sets the panel read-back
         U.rateUp, which no sheet reads. One LOAD UP to 45 MW (before) so ran the load down at about 2 MW/min, not the 0.6 MW/min of
         operator rate above, and the MSP rose to 130 while the SV slid. The operator now lowers the TARGET LOAD 0.6 MW a minute to the aim */
      if (s.tm === 'MAN' && (!OP.tcs || OP.tgt > OP.aim)) {
        const nx = Math.max(OP.aim, (OP.tcs ? OP.tgt : Math.min(s.MW, OP.tgt || s.MW)) - 0.6);
        const r = await page.evaluate(a => AN.turbine('loadup', { mw: a, rate: 0.4 }), nx);
        /* refused while DCS CONTROL MODE is still ON (I.0082 drops 2 ~ 3 s after M.2016): press again next minute */
        if (!r) OP.tgt = nx;
        if (!OP.tcs) OP.log.push('TCS LOAD UP by target steps of 0.6 MW/min to ' + OP.aim + ' MW from MSF ' + s.msf.toFixed(0) + (r ? ' (' + r + ')' : ''));
        OP.tcs = !r;
      }
      /* the firing by hand (guide 7.2): one HIC-BM press of 1 %, then 3 min watching the 3-min MSP trend before the next (the bed
         answers a firing change in ~10 min; a press every minute overshoots and swings the coal 23 <-> 41 T/H, D15 study 2026-11-24).
         KANA 2026-11-27: with 0.3 x error - 1.0 x the 3-min trend the operator limit-cycled against the bed lag at 45 MW (MSP 94 <-> 106
         ata, ~57 min period, coal 26.6 <-> 38.7 T/H); 3.0 x the trend (looks ~9 min ahead, the bed lag) stops the swing. 0.5 x the error with 3.0 x the trend
         swung again at 45 MW in the main sweep (MSP 91 <-> 130 ata, phase thread 2026-11-27), so the error gain stays 0.3.
         Phase thread 2026-11-27: the 3-min trend of the ERROR (SV - MSP) followed the slide better (107 ata at the end of the ramp, was
         119) but undershot to 93 ata at 45 MW and held fewer samples in band (24 of 121, was 36 of 112): the trend of the MSP stays */
      if (s.bm === 'MAN') {
        /* AOI 2026-12-26: the operator watches the pressure the PIC-COBM set point is for, its PV (SH outlet, kg/cm2g); before, the
           turbine-inlet Pms in ata was read against the kg/cm2g SV (about 0.8 apart at 45 MW, the firing aimed that much high) */
        const pP = isFinite(s.pv) ? s.pv : s.P;
        OP.h = OP.h || []; OP.h.push(pP); OP.n = (OP.n || 0) + 1;
        const dP3 = OP.h.length > 3 ? pP - OP.h[OP.h.length - 4] : 0, d = 0.3 * (s.sv - pP) - 3.0 * dP3;
        /* 2026-11-28 (minute-sample sweep): one 1 % press per 3 min could not follow a large error (MSP 127 -> 39 ata while the
           SV slid to 99, then 39 -> 131 at 45 MW, a ~1 h cycle): the operator presses as many 1 % steps as the size of d asks
           (one per 3 units of d, at most 5), still once per 3 min, so the small-error behaviour above is the same */
        /* 2026-11-28 (RIN sweep on 6aefec0: on the TCS ramp down the MSP stayed 13 ~ 14 kg/cm2 above the sliding SV, the firing by the
           pressure error alone lags the load): the operator also moves the firing with the load the TCS has taken off since the last
           press, in proportion (first principles: the steam, so the fuel, scales with the load; no curve, so the coal row is not fed
           its own target): ff = MV x dMW / MW, in 1 % presses. The pressure part (d / 3 presses) is as before */
        if (OP.mwRef == null) OP.mwRef = s.MW;
        /* AOI 2026-12-26 (coordinator, load-down bed dip): the feed-forward is the DCS's own boiler demand line, not MW x MV / MW. ABC-001C:
           SI0201 = S1-LN54 (unit load demand -> fuel flow demand T/H: 60 / 75 / 90 / 150 MW = 35 / 42.8 / 50.5 / 81 T/H) + BIR, and the
           boiler master demand SI0213 = 1.2 x HIC-BM MV (MUL#33), so in AUTO the MV moves LN54 / 1.2 per MW of demand; by hand the
           operator moves it the same: ff = (LN54(MW) - LN54(MW at the last press)) / 1.2 % MV. Before, the MV was scaled with MW, which
           assumes the fuel per MW is the same at every load (it is not: the air floor and the fixed losses) */
        const ff = s.MW > 1 && OP.mwRef != null ? (LN54(s.MW) - LN54(OP.mwRef)) / 1.2 : 0,
          q = d / 3 + ff;
        if (OP.n - (OP.last || -9) >= 3 && (Math.abs(d) >= 0.5 || Math.abs(ff) >= 0.5) && (OP.last = OP.n)) {
          OP.mwRef = s.MW;
          /* AOI 2026-12-25 (coordinator: the 45 MW coal cycled 30.6 <-> 34.8 T/H every ~20 min): whole 1 % presses (1 % = ~1.3 T/H
             at 45 MW) cannot hold a coal between two steps, so the error walked to the dead band and back (a quantisation limit
             cycle). The operator now types the HIC-BM output by the amount d / 3 + ff asks (0.1 % resolution, at most 5 % a time,
             same 3 min wait and dead band): at a steady load it sets the coal and leaves it */
          const mv0 = await page.evaluate(() => +LS_LIVE.mvOf(LS_LIVE.fp('HIC-BM'))), dq = Math.max(-5, Math.min(5, Math.round(q * 10) / 10));
          if (isFinite(mv0) && dq) await page.evaluate(v => TOP.man('HIC-BM', v), Math.max(0, Math.min(100, mv0 + dq)));
        }
      }
      /* the O2 trim AICFG112 (ABC-002) is forced MANUAL below 220 T/H (M.0102 / M.0103); the operator puts it at 50 % = neutral
         (OPERATOR_GUIDE 5.4 / 7.7, uat check M5). Left at its last MV the trim holds the air off its demand, and the total air cross
         limit of the coal demand (ABC-002 LN40: 414 T/H air = 0 coal, 446 T/H = 35 T/H) cuts the coal. */
      const o2 = await page.evaluate(() => { const L = window.LS_LIVE, g = L.fp('AICFG112'); return { m: L.modeOf(g), mv: +L.mvOf(g) }; });
      if (o2.m === 'MAN') {
        if (!OP.o2) { OP.o2 = true; OP.log.push('O2 trim AICFG112 MAN ' + o2.mv.toFixed(1) + ' % to 50 % at MSF ' + s.msf.toFixed(0)); }
        /* the PID faceplate of the trim is not a station (.fpman) of the page: TOP.man = the MANUAL MV entry of its faceplate */
        if (Math.abs(o2.mv - 50) >= 0.5) await page.evaluate(() => TOP.man('AICFG112', 50));
      }
      /* the PA flow bias HIC-TADBS (ABC-002) at 0 near the minimum air (OPERATOR_GUIDE 5.3 / "Kung may mali": the -26.7 T/H trim of the
         150 MW line-up takes the total air of the fuel cross limit LN40 from 446 to ~420 T/H, and LN40 cuts the coal demand). Its
         faceplate ▲▲ +5 T/H, ▲ +1 T/H */
      if (s.bm === 'MAN') {
        let b = await page.evaluate(() => +LS_LIVE.mvOf(LS_LIVE.fp('HIC-TADBS')));
        if (b < -0.5 && !OP.tad) { OP.tad = true; OP.log.push('HIC-TADBS ' + b.toFixed(1) + ' to 0 T/H at MSF ' + s.msf.toFixed(0)); }
        for (let k = 0; k < 20 && b < -0.5; k++) {
          await fpBtn('ABC-002', 'HIC-TADBS', b <= -5 ? '▲▲' : '▲');
          b = await page.evaluate(() => +LS_LIVE.mvOf(LS_LIVE.fp('HIC-TADBS')));
        }
      }
      OP.pP = s.P;
    };
    const runOp = async mins => { for (let m = 0; m < mins; m++) { await run(1); await operate(); } };
    const R = {};
    /* SAVE POINTS AND LEGS (user 2026-11-28 8:47 PM PHT: use the app's save points and run the legs in parallel). SAVE_DIR=<dir> (one
       full run) writes a save point every SAVE_EVERY plant minutes (default 6) with the app's own save (AN.engState.capture +
       ditlCapture, loaded by DITL150.savePut) plus the leg state of this tool (stage, minutes done in the stage, plant minute gm, the
       scripted operator OP, the windows R), and at the end index.json (gm and wall time of each point, total). A save is taken only on
       the minute hook, so never inside a 30 min window (a window is one block). FROM=<mNNN.json> starts there; STOP_GM=<plant minute>
       ends the leg at the first minute hook at or past it (the next leg's save point, so the legs meet with no gap and no overlap).
       tools/accept/sweep-legs.cjs picks the cut points from index.json so the legs take the same WALL time (before 2026-11-29 the cuts
       were fixed at 120 / 90 / 60 MW: legs 16 / 16 / 11 / 27 min, the 60 -> 45 leg was the whole round). Remake the save points after
       any model change (make): a stale point tests the old plant */
    const FROM = process.env.FROM ? JSON.parse(fs.readFileSync(process.env.FROM, 'utf8')) : null, STOP = +process.env.STOP_GM || 0;
    /* AOI 2026-12-23 (coordinator: legs from the Cold-chain save points, each inside the 2 h save-point limit): a save point of the app
       (no leg state) starts at the stage FROM_STAGE, plant minute 0 of that leg */
    if (FROM && !FROM.leg && process.env.FROM_STAGE) FROM.leg = { stage: process.env.FROM_STAGE, done: 0, gm: 0, OP: {}, R: {} };
    if (FROM && !(FROM.leg && isFinite(FROM.leg.gm))) throw new Error(process.env.FROM + ': a save point without the plant minute (made before 2026-11-29); remake it with sweep-legs.cjs make');
    const ORDER = ['hold150', 'win150', 'settle90', 'win90', 'press45', 'ramp45', 'slide45', 'settle45', 'win45'];
    /* START=<stage> (no FROM): from the 150 MW start of the build go straight to that stage (START=press45 = the 150 -> 45 MW load-down and
       the 45 MW settle only, for a 45 MW judge without the 150 / 90 MW windows) */
    let stage = FROM ? FROM.leg.stage : ORDER.includes(process.env.START) ? process.env.START : 'win150', done = FROM ? FROM.leg.done : 0;
    if (FROM) gm = FROM.leg.gm;
    const LEGEND = {}, EVERY = +process.env.SAVE_EVERY || 6, T0 = Date.now(), IDX = [];
    let nextSave = EVERY;
    const SSV = require(path.join(root, 'tools/model/station-sv.cjs'));
    const savePt = async () => {
      { const d = await SSV.diff(page); if (d.length) throw new Error('judge save with a set point off the sourced list (tools/model/station-sv.cjs): ' + d.join('; ')); }
      const o = await page.evaluate(() => ({ kf: AN.engState.capture(), kd: (typeof ditlCapture === 'function' ? ditlCapture : window.DITL.ditlCapture)(), ver: 'sweep save ' + Math.round(AN.unit.MW) + ' MW' }));
      o.leg = { stage, done, gm, OP, R };
      const nm = 'm' + String(Math.round(gm)).padStart(3, '0');
      fs.writeFileSync(path.join(process.env.SAVE_DIR, nm + '.json'), JSON.stringify(o));
      IDX.push({ file: nm + '.json', gm, wall: Date.now() - T0, stage, done, mw: o.ver });
    };
    /* the minute hook: counts the minutes of the stage, saves every EVERY plant minutes (SAVE_DIR), ends the leg at STOP_GM */
    const onMinute = async () => {
      done++;
      if (STOP && gm >= STOP - 1e-6) throw LEGEND;
      if (process.env.SAVE_DIR && gm >= nextSave - 1e-6) { await savePt(); while (nextSave <= gm + 1e-6) nextSave += EVERY; }
    };
    /* STOP_STAGE=<stage>: the leg ends where that stage would begin; SAVE_END=<file> keeps that point (with the leg state) for the next leg */
    const at = nm => { const go = ORDER.indexOf(nm) >= ORDER.indexOf(stage); if (go && nm !== stage) { if (process.env.STOP_STAGE === nm) { stage = nm; done = 0; throw LEGEND; } stage = nm; done = 0; } return go; };
    /* SETTLE_CRIT=1: a settle ends once the plant is steady (at least 15 min, then over the last 10 plant min the SH and RH outlet
       spread under 1 C, the bed under 2 C, the main steam pressure under 0.5 kg/cm2 and the bed weight under 1 t), at most SETTLE min. A test-tool rule, not a
       plant value: a quarter of the +-5 C / +-2 kg/cm2 bands of the rows the windows judge (ACCEPTANCE rows 34 / 37, row 56) */
    const STEADY = [];
    const steady = async () => {
      if (!process.env.SETTLE_CRIT) return false;
      STEADY.push(await page.evaluate(() => { const U = AN.unit, o = U.hxO || {}; return [o.ms, o.rh, U.Tb, U.Pms, U.bedI]; }));
      if (STEADY.length < 15) return false;
      const L = STEADY.slice(-10), sp = i => Math.max(...L.map(x => x[i])) - Math.min(...L.map(x => x[i]));
      /* AOI 2026-12-26 (coordinator): and the plant is AT the load: steady also needs the guard's own limits (guard below: MW within 1 of
         the load, the PIC-COBM PV within 2 of its SV), not looser ones. Without them the rule called a slow drift steady off the set point
         (B 45 MW: settled at minute 57 with PV 100.6 against SV 98.0, then the guard stopped the window) or a load still ramping
         (90 MW: settled at MW 104.2). The cap (SETTLE min) stays */
      const load = +String(stage).replace(/\D/g, ''), g = await st();
      if (load > 0 && !(Math.abs(g.MW - load) <= 1)) return false;
      if (isFinite(g.sv) && isFinite(g.pv) && !(Math.abs(g.pv - g.sv) <= 2)) return false;
      return sp(0) < 1 && sp(1) < 1 && sp(2) < 2 && sp(3) < 0.5 && !(sp(4) >= 1) /* AOI 2026-12-23: and the bed weight, under 1 t (the sand / ash cooler cycles of the DCS move it) */;
    };
    if (FROM) {
      await page.evaluate(async o => { await DITL150.savePut(o); }, FROM);
      Object.assign(OP, FROM.leg.OP); Object.assign(R, FROM.leg.R);
    }
    /* AOI 2026-12-22: the RH outlet set point is ABC-020 S2-LN6 through the SV switch of TICHR1002A on its REMOTE leg; a force manual
       leaves it LOCAL until the operator selects REMOTE (plant.js), so the operator selects R at the start of every leg too */
    await page.evaluate(() => { if (LS_LIVE.modeOf(LS_LIVE.fp('TICHR1002A')) === 'AUTO') TOP.rem('TICHR1002A'); });
    /* AOI 2026-12-23 (coordinator, fair 90 MW comparison): the O2 trim AICFG112 (ABC-002) is forced MANUAL only below 220 T/H main
       steam (M.0102 / M.0103) and does not return to AUTO by itself (.MAN holds, CLAUDE.md 2). A save made after a start-up (the Cold chain
       90 MW saves) keeps it MANUAL at 50 % above 220 T/H, which held 33 T/H more SA than the trim in AUTO and moved the 90 MW bed and exit.
       So at every leg start above 220 T/H the operator puts the trim back to A (then R below), the same line-up as the 150 MW start */
    await page.evaluate(() => { if (LS_LIVE.modeOf(LS_LIVE.fp('AICFG112')) === 'MAN' && +AN.unit.ms > 220) TOP.auto('AICFG112'); });
    await page.evaluate(() => { if (LS_LIVE.modeOf(LS_LIVE.fp('AICFG112')) === 'AUTO') TOP.rem('AICFG112'); }) /* MARIA 2026-11-29: ABC-002 AMT #11 is the SV switch of AICFG112: REMOTE = SI0053 (RAMPB of SI0052 = LAG 180 s of SI0318 =
       S1-LN16 BM -> O2 demand + LN17 HS-O2 bias), LOCAL = the faceplate COS. In LOCAL the drawn O2 curve LN16 reaches nothing, so with the
       trim in AUTO the operator selects R once at the start of every leg (also the 150 MW start), before the first scan */;
    /* AOI 2026-12-25 (coordinator): every station on its LOCAL set point gets its sourced value at the start of every leg, the operator
       typing it on the faceplate (tools/model/station-sv.cjs; the saves and the 150 MW start carried screen values: TICBR1140 462, the
       blow-off 128, the heater levels -3 / -6, ...). Every save point of the judge is checked against the same list */
    { const d = await SSV.apply(page); if (d.length) console.log('station SVs to the sourced list: ' + d.join(', ')); }
    const runL = async n => { STEADY.length = 0; for (let m = done; m < n; m++) { await run(1); await onMinute(); if (await steady()) { console.log('settled at', stage, 'minute', done); break; } } };
    const runOpL = async n => { STEADY.length = 0; for (let m = done; m < n; m++) { await run(1); await operate(); await onMinute(); if (await steady()) { console.log('settled at', stage, 'minute', done); break; } } };
    try {
      /* HOLD150=<plant min> (AOI 2026-12-23, bed inventory settle): the plant held at 150 MW with the operator before the window, so the
         bed ash coolers' DCS band (DITL-21C / 21D: STOP < 1400, CYCLE > 1500, SPEED CONTROL > 1900 back < 1600 mmH2O) moves the inventory
         by itself; legs of at most 2 h chained by SAVE_DIR / STOP_GM / FROM (save point rule) */
      /* DRAIN_TO=<mmH2O> (AOI 2026-12-23, coordinator step A): the operator drains the bed from the CRT with the controls the sheets
         give him: each screw cooler to MANUAL (DITL-21B row 4 "MANUAL SELECTED", CRT), START (DITL-21A row 3 "FORWARD / START P.B.", CRT)
         and the speed station SICL1060A ~ D in MANUAL at 4 rpm (ABC-009A, 0 ~ 5 rpm, its own manual ramp); at the DP DRAIN_TO the coolers
         go back to the auto sequence (DITL-21B row 2 "AUTO SELECTED") and the speed MV back to the 0.6 rpm of the line-up */
      const CL = ['', ' #B', ' #C', ' #D'], SC = ['SICL1060A', 'SICL1060B', 'SICL1060C', 'SICL1060D'];
      const dpNow = () => page.evaluate(() => { const L = window.LS_LIVE; return +L.pvOf(L.fp('DPICFG108')); });
      const dpress = (sh, r) => page.evaluate(([sh, r]) => { WORLD.live = true; const a = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith(sh)); return WORLD.dpress(a.name, r); }, [sh, r]);
      const drainOp = async () => {
        const to = +process.env.DRAIN_TO || 0;
        if (!to || OP.drain === 'done') return;
        const dp = await dpNow();
        if (!OP.drain && dp > to + 5) {
          for (const x of CL) { await dpress('DITL-21B' + x, 3); await run(10 / 60); }
          for (const x of CL) { await dpress('DITL-21A' + x, 2); await run(10 / 60); }
          for (const t of SC) await page.evaluate(t => TOP.man(t, 4), t);
          OP.drain = 'on';
          console.log('drain START (coolers MANUAL 4 rpm) at furnace DP ' + dp.toFixed(0) + ', plant minute ' + gm.toFixed(0));
        } else if (OP.drain === 'on' && dp <= to) {
          for (const x of CL) { await dpress('DITL-21B' + x, 1); await run(10 / 60); }
          for (const t of SC) await page.evaluate(t => TOP.man(t, 0.6), t);
          OP.drain = 'done';
          OP.drainGm = gm;
          console.log('drain END (coolers back to AUTO sequence) at furnace DP ' + dp.toFixed(0) + ', plant minute ' + gm.toFixed(0));
        }
      };
      /* the operator slides the PIC-COBM SV with the load on the HB sliding pressure line (PPE-14-0725: 126 ata from 60 % load down to
         98.9 ata at 30 %), during the ramp too (the sweep judges every minute). HB is ATA, the SV is gauge (- 1.0332); before 2026-11-27
         the SV went to 98.9 gauge after the ramp. Rate limit: no design pressure-rate or load-rate spec exists (FHI P2 Sect 7 / Sect 8
         searched, YUA read /mnt/project-files/phase-msp-fhi-reads-2026-11-28.md); the only printed rule is the drum saturation
         temperature limit 83 C/h falling (FHI Fig. 1, Sect 8 Tab 9). DERIVED: at 100 ~ 126 kg/cm2G dTsat/dP ~ 0.66 C per kg/cm2, so
         83 / 60 / 0.66 = 2.1 kg/cm2 a minute falling (was 0.5, NO-SOURCE). FHI Fig. 11 (SH outlet 125.6 ~ 129 kg/cm2G from 40 to 100 %,
         100.0 at 30 %) agrees with the HB line the goal follows */
      const SJ0 = require(path.join(root, 'tools/model/sweep-judge.cjs')), PMS = SJ0.CURVES.find(c => c[1] === 'Pms')[2];
      const MSPV = require(path.join(root, 'tools/model/msp-sv.cjs')) /* the one SV step rule of every test operator: RATE 2.1 a minute both ways
        (DERIVED above from the FHI 83 C/h saturation limit), rising at most LEAD 0.5 above the pressure */;
      const PMS_FALL = MSPV.RATE;
      /* SUZU 2026-11-29 (item b): after the ramp (slide45) the goal is the HB pressure of the AIM load, not of the MW of that minute: the
         ramp ends within 1 MW of the aim, and at 46 MW the HB line gives 100.3 ata, so the SV stopped 1.2 kg/cm2 above the 30 % point
         (98.9 ata) and the hold read 99.2 ~ 104 against 98.9 +- 1.5 (leg D from main-57f6332 sp60) */
      const slide = async aim => {
        const s = await st(), y = SJ0.at(PMS, Math.max(PMS[0][0], ((aim == null ? s.MW : aim) / 150) * 100));
        if (y == null || !isFinite(s.sv)) return true;
        /* rule 9 (2026-12-07, 45 MW too 2026-12-18): the SV that PIC-COBM holds at the SH outlet = the HB pressure at the MSVs + the main
           steam line drop of this minute (unit.js anMsDrop, msv), as at 150 MW (126.58); before 2026-12-18 the SV was the HB pressure alone */
        const drop = await page.evaluate(() => (typeof anMsDrop === 'function' ? anMsDrop(AN.unit, AN.unit.ms, AN.unit.mhp).msv : (+AN.unit.kln || 0) * AN.unit.ms * AN.unit.ms));
        /* AOI 2026-12-23 (coordinator: trace the 90 MW pressure SV): the SV goes to the goal from BELOW too. The Cold-chain saves carry
           the PIC-COBM SV 123.0 of the Cold test operator (an SV with no design source), so a leg from them held 90 MW and 150 MW at
           123.0 against the HB + line drop 125.6 / 126.6. Rising: no design rate in the docs (FHI P2 Sect 7 / 8), so the same derived
           2.1 kg/cm2 a minute as falling */
        /* AOI 2026-12-24: rising, the operator keeps the SV at most LEAD (msp-sv.cjs) above the pressure PIC-COBM reads. A rise of 2.1 a minute
           (3.5 in two minutes from 123) took the coal to the feeder high limit; ABC-004A M.0137 (TON 30 s of M.014F / 015F / 016F
           AND M.3405) then forced FIC-CM MANUAL, HIC-BM (ABC-001C: FIC-CM.REM = 0) and EIC-TM followed, the pressure overshot to 131
           and the drum went LOW LOW: MFT in 9 min, both builds. LEAD is the test operator's step, not a plant value */
        const pv = await page.evaluate(() => +LS_LIVE.pvOf(LS_LIVE.fp('PIC-COBM'))),
          goal = y - 1.0332 + (isFinite(drop) ? drop : 0),
          sv = MSPV.next(s.sv, goal, 1, isFinite(pv) ? pv : s.sv);
        if (Math.abs(sv - s.sv) > 1e-3) await page.evaluate(v => TOP.auto('PIC-COBM', v), sv);
        return Math.abs(sv - goal) <= 1e-6;
      };
      /* AOI 2026-12-26: the 150 MW start save (st150) carries the unit load demand HIC-ULD TARGET MW at 151.5 (the plant then makes 151.0 MW),
         so a hold or window from it was not the plant at 150 MW (the guard stopped minute 0). From the 150 MW start the operator first sets
         the TARGET MW to 150 on the HIC-ULD faceplate, as for every other load */
      if (!FROM && (stage === 'hold150' || stage === 'win150')) R.t150 = await press(150);
      if (at('hold150')) for (let m = done; m < (+process.env.HOLD150 || 0); m++) { await slide(150); await run(1); await operate(); await guard(150, '150 MW hold, minute ' + m); await drainOp(); await onMinute(); }
      if (at('win150')) { if (!FROM) await run(5); R[150] = await win(150); R.t90 = await press(90); }
      if (at('settle90')) { while (!(await slide(90))) { await run(1); await onMinute(); } await runL(SETTLE); }
      if (at('win90')) { R[90] = await win(90); at('press45'); }
      if (at('press45')) R.t45 = await press(45);
      OP.aim = 45;
      /* the TCS ramp to the aim first (0.6 MW/min below 220 T/H), then the settle time */
      if (at('ramp45')) for (let m = done; m < 120 && Math.abs((await st()).MW - OP.aim) > 1; m++) { await slide(); await run(1); await operate(); await onMinute(); }
      /* 1.0.0-beta.356 (D15, user 2026-11-24 "Ang design ang masusunod"): the design main steam pressure of the 45 MW point is the HB
         case 7 sliding pressure (PPE-14-0725, 98.9, the Pms target of this column). The operator slides
         the PIC-COBM SV down at most PMS_FALL kg/cm2 a minute on its faceplate (no step: a step to 98.9 cut the coal to 17 T/H and tripped on
         FURNACE TEMP. INADEQUATE FOR COAL FIRING) */
      if (at('slide45')) for (let m = done; m < 80 && !(await slide(OP.aim)); m++) { await run(1); await operate(); await onMinute(); }
      if (at('settle45')) await runOpL(SETTLE);
      if (at('win45')) R[45] = await win(45);
    } catch (e) { if (e !== LEGEND) throw e; }
    if (process.env.SAVE_END) {
      { const d = await SSV.diff(page); if (d.length) throw new Error('judge end save with a set point off the sourced list (tools/model/station-sv.cjs): ' + d.join('; ')); }
      const o = await page.evaluate(() => ({ kf: AN.engState.capture(), kd: (typeof ditlCapture === 'function' ? ditlCapture : window.DITL.ditlCapture)(), ver: 'leg end ' + Math.round(AN.unit.MW) + ' MW' }));
      o.leg = { stage, done, gm, OP, R };
      fs.writeFileSync(process.env.SAVE_END, JSON.stringify(o));
    }
    if (process.env.SAVE_DIR) fs.writeFileSync(path.join(process.env.SAVE_DIR, 'index.json'), JSON.stringify({ total: { gm, wall: Date.now() - T0 }, saves: IDX }, null, 1));
    const LEG = !!(FROM || STOP); /* one leg: the three-load table below needs all three windows; a leg fills the missing ones from those it has */
    /* a hold-only leg (HOLD150, no window): only the minute samples, no table */
    if (!R[150] && !R[90] && !R[45]) {
      fs.writeFileSync(process.env.OUT_SWEEP || 'sweep.json', JSON.stringify({ date: new Date().toISOString().slice(0, 10), SW }));
      console.log('hold leg: ' + SW.length + ' minute samples, no window');
      await browser.close();
      process.exit(0);
    }
    for (const L of [150, 90, 45]) if (!R[L]) R[L] = R[45] || R[90] || R[150];
    if (LEG) console.log('leg', FROM ? 'from ' + process.env.FROM : '150 MW start', '->', STOP || 45, ': the table below is not a judge (use the joined sweep)');
    const f = x => (isFinite(x) ? (Math.abs(x) >= 100 ? x.toFixed(1) : x.toFixed(2)) : '-');
    const out = ['| Item | 45 MW app / design | 90 MW app / design | 150 MW app / design |', '|---|---|---|---|'];
    let pass = 0, fail = 0;
    for (const [k, lab, tg, tol, kind] of T) {
      const cells = [45, 90, 150].map((L, i) => {
        const r = R[L][k], t = tg[i], j = judge(kind === 'band' ? r.m : r.m, t, tol, kind);
        const jj = kind === 'band' && j === 'PASS' && (r.lo < t[0] || r.hi > t[1]) ? 'FAIL' : j;
        if (jj === 'PASS') pass++; else if (jj === 'FAIL') fail++;
        const ts = t == null ? '-' : Array.isArray(t) ? t.join('-') : t;
        return `${f(r.m)}${kind === 'band' ? ` (${f(r.lo)}-${f(r.hi)})` : ''} / ${ts} ${jj}`;
      });
      out.push(`| ${lab} | ${cells.join(' | ')} |`);
    }
    out.push('', `Window ${WIN} min each, settle ${SETTLE} min after each load step. MW range 45 / 90 / 150: ${[45, 90, 150].map(L => f(R[L].MW.lo) + '-' + f(R[L].MW.hi)).join(' / ')}. Trip: ${[45, 90, 150].map(L => R[L].trip).join(' / ')}. Target MW set by the presses: ${f(R.t90)} / ${f(R.t45)}. Operator by hand below 220 T/H: ${OP.log.join(", ") || "-"}. Limestone and FW from the model fields U.lm.q and U.fwMain less the blowdown. SO2 at AICFG10571 (ppm, mean lo-hi / SV / mode) 45 / 90 / 150 MW: ${[45, 90, 150].map(L => R[L].SO2 ? f(R[L].SO2.m) + ' ' + f(R[L].SO2.lo) + '-' + f(R[L].SO2.hi) + ' / ' + f(R[L].SO2sv.m) + ' / ' + R[L].SO2md : '-').join(' ; ')}. PASS ${pass}, FAIL ${fail}. Page errors: ${errs.length}`);
    console.log(out.join('\n'));
    fs.writeFileSync(process.env.OUT || 'part1.json', JSON.stringify(R));
    if (SWEEP) {
      const SJ = require(path.join(root, 'tools/model/sweep-judge.cjs')), J = SJ.judge(JSON.parse(JSON.stringify(SW))) /* a copy: judge() adds the derived rates and corrects HR in place; OUT_SWEEP keeps the raw samples, so the joined legs (sweep-legs.cjs) are judged once (before 2026-11-29 the heat-rate correction was applied twice and each leg's first minute had no rate) */;
      /* the ports of src/analog/engine/ports.js that no part writes yet, and the whole-plant water / steam balance (Phase 11 gate) */
      const PB = await page.evaluate(() => {
        const P = window.LS_PORTS, U = AN.unit;
        if (!P) return { missingPorts: null, balance: null };
        const ids = Object.keys(P.AN_PORTS.list).concat(P.AN_PORTS.stores);
        return { missingPorts: ids.filter(id => !P.anPortGet(U, id)), balance: P.anPortBalance(U) };
      });
      console.log('\nSWEEP (every plant minute, 150 -> 45 MW, design curves):\n' + SJ.md(J));
      console.log('ports not written: ' + (PB.missingPorts ? PB.missingPorts.length : 'n/a') + '; balance ' + JSON.stringify(PB.balance));
      fs.writeFileSync(process.env.OUT_SWEEP || 'sweep.json', JSON.stringify({ date: new Date().toISOString().slice(0, 10), SW, J, missingPorts: PB.missingPorts, balance: PB.balance }));
    }
  } finally {
    await browser.close();
  }
})();
