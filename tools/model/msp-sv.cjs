/* KANA 2026-12-23: THE main steam pressure set point of the operator (PIC-COBM SV, kg/cm2 gauge at the SH outlet), one place for every
   test operator (Cold / Warm / Hot chain tests/scenarios/phase12-cold/base.cjs, and the acceptance operator tools/accept/part1.cjs).
   Rule 9 (user 2026-12-07): SV = the HB pressure at the MSVs for the load (PPE-14-0725 sliding line, sweep-judge CURVES 'Pms', ata, so
   - 1.0332) + the main steam line drop of this minute (unit.js anMsDrop msv). At 150 MW 126.58, at 90 MW 125.56 (AOI
   phase14/aoi-msp-sv90-2026-12-23.md). The SV moves to it at RATE kg/cm2 a minute, up or down: DERIVED from the FHI 83 C/h drum
   saturation limit (FHI Fig. 1, Sect 8 Tab 9; dTsat/dP ~ 0.66 C per kg/cm2 at 100 ~ 126: 83 / 60 / 0.66 = 2.1); no rising rate is in the
   docs, so the same. Replaces the Cold operator's "SV 123" (OPERATOR_GUIDE 5.8 before 2026-12-23), which had no design source */
'use strict';
const SJ = require('./sweep-judge.cjs');
const PMS = SJ.CURVES.find(c => c[1] === 'Pms')[2];
const RATE = 2.1;
/* AOI 2026-12-24 (found in part1.cjs, moved here 2026-12-24 KANA so every test operator has it): rising, the operator keeps the SV at most
   LEAD above the pressure PIC-COBM reads. A rise of 2.1 a minute with no cap took the coal to the feeder high limit, ABC-004A M.0137
   forced FIC-CM MANUAL, HIC-BM and PIC-COBM followed, the pressure overshot (131 / 129.7) and the load sagged or the drum tripped.
   LEAD is the test operator's step (TRAINER SETTING), not a plant value */
const LEAD = 0.5;
/* the HB pressure at the MSVs, ata, for a load in MW (the sliding line is given by % of 150 MW; below its first point, its first point) */
const hbAta = mw => SJ.at(PMS, Math.max(PMS[0][0], (mw / 150) * 100));
/* the line drop of this minute, evaluated in the page or the headless world */
const DROP_JS = "(typeof anMsDrop === 'function' ? anMsDrop(AN.unit, AN.unit.ms, AN.unit.mhp).msv : (+AN.unit.kln || 0) * AN.unit.ms * AN.unit.ms)";
const goal = (mw, drop) => hbAta(mw) - 1.0332 + (isFinite(drop) ? drop : 0);
/* the next SV after dtMin minutes, rate limited both ways; at most LEAD away from the pressure pv, rising AND falling (pv not given: no
   cap). AOI 2026-12-26 (coordinator, load-down bed dip): falling had no cap, so on the 90 -> 45 MW load-down the SV ran 14 kg/cm2 under
   the pressure (the stored heat holds it), the hand firing read that as an error and cut the coal 16 % under the 45 MW need with the air
   on its floor, and the bed dipped (sweepBS/PAPER-loaddown-bed-dip-2026-12-26.md). One rule both ways */
const next = (sv, g, dtMin, pv) =>
  sv > g
    ? Math.max(g, sv - RATE * dtMin, isFinite(pv) ? Math.min(sv, pv - LEAD) : -Infinity)
    : Math.min(g, sv + RATE * dtMin, isFinite(pv) ? Math.max(sv, pv + LEAD) : Infinity);
module.exports = { RATE, LEAD, hbAta, DROP_JS, goal, next };
