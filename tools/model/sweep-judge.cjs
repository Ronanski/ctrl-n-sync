/* Phase 11 SWEEP GATE (2026-11-27, port / balance thread): the plant model against the DESIGN CURVES at EVERY load it passes through,
   not only at 45 / 90 / 150 MW (RULES.md 3.12, ACCEPTANCE Part 1 "susukatin ulit sa buong kurba").
   Input: samples taken each plant minute while the plant goes 150 -> 90 -> 45 MW (tools/accept/part1.cjs with SWEEP=1 writes them),
   each with the same keys as a Part 1 snap (MSF, MW, MST, RHT, O2, coal, ...).
   Curves: docs/accept/curves/curves.json only (design documents). x of an FHI curve = % MCR = main steam flow / 460 T/H x 100 (FHI Tab 3
   MCR); x of an HB row = % load = MW / 150 x 100 (HB case 1 = 150 MW). Between two printed points a straight line; outside the printed
   range NO target (the sample is not judged). Tolerance and kind: docs/accept/part1-targets.json, the same row key (one source).
   A sample taken while the plant is tripped is not judged.
   Usage: node tools/model/sweep-judge.cjs <samples.json> [out.md]   (or require it: judge(samples) -> { rows, pass, fail }) */
const fs = require('fs'),
  path = require('path');
const root = path.resolve(__dirname, '..', '..');
const C = JSON.parse(fs.readFileSync(path.join(root, 'docs/accept/curves/curves.json'), 'utf8')),
  PT = JSON.parse(fs.readFileSync(path.join(root, 'docs/accept/part1-targets.json'), 'utf8')),
  TOL = {};
for (const r of PT.rows) TOL[r.key] = { tol: r.tol, kind: r.kind };
/* the HB case 1 expansion line (turbine.js AN_TB.c1, kcal/kg as printed), for the stored heat of the heat rate row: [h tap, h of the
   reheat the tap steam would also get] per vessel of part1.cjs s.st (LP heaters 1 ~ 3, deaerator, No.1 / No.2 HP heater), kJ/kg */
const TB = (() => {
  const vm = require('vm'), ctx = {};
  vm.createContext(ctx);
  const src = f => fs.readFileSync(path.join(root, 'src/analog/engine', f), 'utf8');
  vm.runInContext(src('steam.js') + '\n;' + /^const AN_TB = \{[\s\S]*?\n\};/m.exec(src('turbine.js'))[0] + '\n;this.AN_TB = AN_TB; this.hw = T => steamR1(steamPsat(T) * 0.0980665 + 0.101325, T + 273.15).h;', ctx);
  return { c1: ctx.AN_TB.c1, hw: ctx.hw };
})();
const TAP = (() => {
  const c = TB.c1, k = 4.1868, rh = (c.Hhr - c.Hcr) * k;
  const o = [[c.H1 * k, 0], [c.H2 * k, 0], [c.H3 * k, 0], [c.Hda * k, 0], [c.H5 * k, 0], [c.Hcr * k, rh]];
  o.hx = c.Hx * k;
  o.hh = c.Hhr * k;
  return o;
})();
/* the coal heat per T/H that reaches the plant (cfb.js AN_BB lhvC x (1 - fUC), the same numbers the bed balance and anStoredE use) */
const BB = (() => {
  const vm = require('vm'), ctx = {};
  vm.createContext(ctx);
  vm.runInContext(/^const AN_BB = \{[\s\S]*?\n\};/m.exec(fs.readFileSync(path.join(root, 'src/analog/engine/cfb.js'), 'utf8'))[0] + '\n;this.B = AN_BB;', ctx);
  return { qT: ctx.B.lhvC * (1 - ctx.B.fUC) /* kW per T/H of coal */ };
})();
/* STEADY CURVES ON A RAMP (team decision 2026-12-02, AOI root-cause note /mnt/project-files/phase12/aoi-13-fails-root-cause-2026-12-02.md).
   The FHI figures and the HB are STEADY heat balances. On a ramp the plant gives out (load down) or takes up (load up) the heat it holds
   in its water, steam, metal, bed, lining and char (cfb.js anStoredE, recorded as s.sE kJ each plant minute), so a steady curve does not
   describe that minute: on the main f7a729fa sweep every row that fails passes at the holds (coal -0.6 ~ +0.6 T/H at hold, -1 ~ -4 on a
   ramp). So:
   - a HOLD minute is one where the generator moved less than 0.12 MW over the minute (one tenth of the design ramp rate 1.2 MW/min,
     HIC-MWRL, PPE-15-0080) AND the stored heat rate dE/dt, as coal, is inside the coal row's own tolerance (after a ramp the plant goes
     on giving out heat while the MW holds: the sliding pressure). Every row is judged at every hold minute;
   - on a RAMP minute a row is judged only when it has the steady equivalent of that minute from the stored heat (first law):
     . coal: the coal the steady plant would burn = coal fed - dE/dt / (lhvC x (1 - fUC)); dE/dt from s.sE of this and the minute before;
     . heat rate and final feedwater: their own stored-heat terms (below, MEI / NANA);
     the other rows have no steady equivalent on a ramp and are not judged there (the samples count is printed per row).
   A ramp minute of a samples file without s.sE counts the coal row as a miss (no stored heat recorded), never a skip.
   The tolerances are not changed (docs/accept/part1-targets.json). */
const HOLD_DMW = 0.12 /* MW per plant minute: 1/10 of the HIC-MWRL 1.2 MW/min ramp (PPE-15-0080) */;
const RAMP_ROWS = new Set(['coal', 'HR', 'FWf']);
const MCR = 460; /* FHI P2S7 Tab 3: 460 T/H at 100 % MCR (the x basis of the FHI figures, not a model constant) */
const HB = C.hb,
  hbPts = arr => HB.mw.map((mw, i) => [(mw / 150) * 100, arr[i]]),
  hb7 = k => hbPts(HB[k]); /* all 7 HB load cases (30 ~ 100 %), RIN 2026-11-28; was 3 cases with straight lines between 30 and 60 % */
/* LOGGED DIFFERENCE (team decision 2026-11-27, Phase 11; the plant sheet wins, DCS limits are never changed to meet a design curve):
   the DCS keeps a minimum total air of 446 T/H (ABC-006 LN5 air demand floor, ABC-002 LN40 cross limit 446 -> 35 % fuel; OPERATOR_GUIDE
   5.4 and the limits table), which keeps the bed fluidized. Where FHI Fig 12 total air is below 446 T/H, total air is judged against that
   floor; PA and SA against the logic demands (AOI 2026-11-27: PA = S1-LN12 coal -> PA demand + LN14 HIC-TADBS bias, SA = the rest of
   the LN5 air demand; recorded as s.PAsv / s.SAsv, the FICFA1071 / FICFA1081 set points), and O2 against the flue gas balance at the
   air actually given (s.O2bal, AOI's mole balance from FHI Tab 2, recorded by tools/accept/part1.cjs), not against FHI Fig 7. Above
   that point FHI Fig 12 / Fig 7 hold as printed. (Superseded for the four air rows by AIRLOG below, 2026-11-29.) */
/* AIRLOG, LOGGED DIFFERENCE (team decision, phase thread 2026-11-29 1:15 AM PHT; rule: set points = the DCS logic, a logic is never changed
   to meet a design curve): the DCS logic sets the air at every load, so the four air rows are judged against the logic demand of that
   minute, and FHI Fig 12 / Fig 7 are kept in the report beside it (the figure is still the x range of the row: outside 40 ~ 100 % MCR
   the row is not judged). The logic and the figures differ:
   - total air: S1-LN5 (boiler master -> air demand) and S1-LN22 (total fuel -> air), high select, floor 446 T/H (the fluidizing
     minimum). At 81 T/H BM LN5 gives 616 at the fan side, against Fig 12 596 into the furnace (+ the 53 T/H L20 seal leak);
   - PA: S1-LN12 (total coal -> PA demand, floor 285) + LN14 (HIC-TADBS bias, -30 ~ +30). FHI Fig 12 PA 354 at MCR is into the furnace;
   - SA: the rest of the total demand after PA and the FA blower flow (FIFA1055), times the O2 trim;
   - total air: the fans follow PA SV + SA SV + FA; the SA SV is after the O2 trim ratio (ABC-002 SI0043 = SI0042 x LN15), so the
     ABC-002 total demand SI0021 is above the fan demand whenever the trim takes air away (75 % MCR: SI0021 553.7, PA SV + SA SV + FA 531);
   - O2: the trim AICFG112 holds SV = S1-LN16 (BM -> O2 demand: 8.0 % up to 35 T/H, 6.2 at 42.8, 4.6 at 61.9, 3.5 from 81) + LN17
     (HS-O2 bias, -4 ~ +4); FHI Fig 7 is 8.8 / 4.6 / 3.6 / 3.6 at 40 / 50 / 60 / 100 %. With the trim in MANUAL the logic does not set
     O2, and the row takes the flue gas balance at the air the logic gives (s.O2bal).
   The tolerances are not changed (docs/accept/part1-targets.json). Before this, the rows took max(Fig 12, logic) above the minimum air
   and Fig 7 for O2, so a model that gives exactly the logic air failed (the 100 % MCR total: 614 against Fig 12 + leak 648). */
/* DESIGN-VS-DESIGN, LOGGED (team decision 2026-12-03, AOI docs/versions/updates/phase12-aoi-fan-meters.md): at MCR the DCS air
   schedule and FHI differ by ~5 %. The DCS design base box (ABC-002 / ABC-006: coal 81 T/H at 4450 kcal/kg, total air 606, PA 380,
   SA 200, FA 26 T/H) and S1-LN5 (616 T/H at BM 81, LMYP-1 #1-LINEAR.xls) set the FAN-SIDE air (FE-FA1071 / 1081 venturis on the fan
   suction, K1AU3-A1-0-001 RA PD-052 / 053), so ~563 T/H reaches the furnace after the Howden seal leak (OMM Sheet 17). FHI P2S7 Fig 12
   (coal 89 T/H at 3662 kcal/kg, Tab 3) needs 596 into the furnace. The logic is the set point source (rule), so the model runs on it;
   the 150 MW bed 882 C, Fig 8 exit gas 858 C and SH spray 16 T/H follow from that air (J&L phi 0.85). No tolerance changed. */
/* DCS GOVERNS THE AIR (user rule 2026-12-05 7:12 PM PHT: "Sundin nio DCS. kung hnd tugma FHI DESIGN, DCS pa rin ... tuned na yan in
   actual by vendors, lalo n ung linear"). The air the furnace gets is the DCS air: ABC-002 SI0021 = high select of S1-LN5 (boiler master)
   and S1-LN22, the 446 T/H floor (MINAIR), the O2 trim ratio LN15 0.8 ~ 1.0 (MV high 50 %). FHI Fig 8 / Fig 10 / Fig 13 and the Howden
   APH gas inlet are printed at the FHI Fig 12 air. Where the DCS air differs, these four rows read the miss against what the DCS air
   gives: a sample outside the tolerance counts "within (DCS)" when (1) the fans follow the DCS demand (the Total air row, inside its own
   3 %), and (2) the miss has the sign the air gap gives by first principles, dA = fan air - (Fig 12 + the L20 seal leak):
   - furnace gas out (Fig 8) and SH spray (Fig 10): -sign(dA). Less air, less gas velocity, fewer solids up the furnace (J&L), less wall
     heat: the gas leaves hotter and the panels need more spray (AOI what-if 2026-12-03: 150 MW at the Fig 12 air gives 846 C, inside);
   - coal (Fig 13): +sign(dA). More air carries more heat up the stack: more coal for the same steam (first law);
   - air heater gas in (L20): +sign(dA). More gas through the same backpass leaves it hotter (lower NTU).
   The tolerances are not changed and the gap is printed (worst DCS sample). The gap table and the logic references:
   docs/versions/updates/phase12-aoi-dcs-air-governs.md. */
const DCS_AIR = { tgF: -1, sp: -1, coal: 1, ahGi: 1 };
const MINAIR = { total: 446 };
/* AOI 2026-11-29: the O2 trim sets O2 only while it can move: AUTO and its output inside the MV limits (1 % margin). At a stop the air is
   the LN5 / LN22 demand x the end of LN15 (or the 446 floor), and O2 is what that air gives. Old samples without O2mv: AUTO only */
/* DCS_AIR above: the fans follow the DCS demand and the miss has the sign of the air gap */
const dcsAir = (s, key, v, y) => {
  const dem = s.PAsv + s.SAsv + (s.air - s.PA - s.SA),
    fig = at(C.fhi.fig12_air_TH.total, (s.MSF / MCR) * 100);
  if (!isFinite(dem) || !isFinite(s.air) || fig == null || !isFinite(v) || !isFinite(y)) return false;
  if (Math.abs(s.air / dem - 1) * 100 > ((TOL.air && TOL.air.tol) || 0)) return false;
  const dA = s.air - (fig + leakAt(s));
  return dA !== 0 && Math.sign(v - y) === DCS_AIR[key] * Math.sign(dA);
};
const o2Trim = s => /AUT/.test(s.O2md || '') && isFinite(s.O2sv) && (!s.O2mv || (s.O2mv.v > s.O2mv.lo + 0.5 && s.O2mv.v < s.O2mv.hi - 0.5));
/* LOGGED DIFFERENCE (AOI 2026-11-28, same rule): the ABC-002 total air demand is the high select of S1-LN5 (boiler master) and S1-LN22
   (total fuel -> air), trimmed by the O2 ratio LN16; at part load both logic curves give more air than FHI Fig 12 (60 %: Fig 12 371,
   LN22 about 519 T/H at 57.8 T/H coal). Where the logic demand (FICFA1071 SV + FICFA1081 SV + the fluidizing air FIFA1055 = air - PA - SA, part of the ABC-006 total air and of its 446 floor) is above Fig 12, total air is judged against
   it: the model must give the air the logic asks for; above it Fig 12 holds as printed */
const minAir = s => {
  const y = at(C.fhi.fig12_air_TH.total, (s.MSF / MCR) * 100);
  return y != null && y < MINAIR.total;
};
/* LOGGED DIFFERENCE (AOI 2026-11-28): FHI Fig 12 PA / SA are the air INTO the furnace (FHI mass balance MB-052: PAF outlet 388 T/H =
   furnace PA 354 + air heater seal leak 34); the DCS flows FICFA1071 / FICFA1081 (s.PA / s.SA) are measured at the fan side, before the
   leak. Design leak at MCR: PA 34.0, SA 19.0 T/H (Howden L20 OMM sheet 17 (Technical Data 2.0)), taken in proportion to the flow (the same law as the model's
   leak). So the fan-side target is Fig 12 x (354 + 34) / 354 for PA, x (218 + 19) / 218 for SA, and the total adds both leaks */
const LEAK = { pa: 34.0 / 354, sa: 19.0 / 218 };
const leakAt = s => {
  const x = (s.MSF / MCR) * 100, p = at(C.fhi.fig12_air_TH.pa, x), q = at(C.fhi.fig12_air_TH.sa, x);
  return (p == null ? 0 : p * LEAK.pa) + (q == null ? 0 : q * LEAK.sa);
};
/* [label, sample key, curve points, x basis, document]. x: 'mcr' or 'load'. f = a function of the sample when the key is derived */
const CURVES = [
  ['SH outlet temperature, C', 'MST', C.fhi.fig6_sh_rh_temp_C.pts, 'mcr', 'FHI Fig 6'],
  /* RH BAND (team decision 2026-11-29 2:10 AM PHT, rule: set points = the DCS logic; KANA kana-rh-bias-damper-2026-11-28.md): below the
     S2-LN6 knee the ABC-020 TICHR1002A set point (520 at 75 MW, 527 at ~90 MW) is under FHI Fig 6 (536 ~ 541), so the PID sits at its
     low limit and the dampers at the LN3 bias: the logic holds the RH between its own SV and the design curve. The row passes inside
     [min(SV, Fig 6), Fig 6], read to the same 5 C; where the SV is at or above Fig 6 it is the Fig 6 line as printed. A sample without
     s.RHsv is judged on Fig 6 */
  ['RH outlet temperature, C', 'RHT', C.fhi.fig6_sh_rh_temp_C.pts, 'mcr', 'FHI Fig 6; below the S2-LN6 knee the band from the DCS set point TICHR1002A to Fig 6', (s, y) => (isFinite(s.RHsv) && s.RHsv < y ? [s.RHsv, y] : y)],
  ['O2, %', 'O2', C.fhi.fig7_o2_pct.pts, 'mcr', 'the DCS O2 demand where the logic sets it: the set point AICFG112 controls to (ABC-002 SI0053 = RAMPB / LAG 180 s of SI0318 = S1-LN16 + LN17) with the trim in AUTO and its output inside its MV limits; otherwise (trim in MANUAL, at its 0 / 50 % stop, or the air on the 446 floor) the logic sets the AIR and the row takes the flue gas balance at the furnace air the logic gives (s.O2bal, fan air less the seal leak). FHI Fig 7 logged beside it (AIRLOG)', (s, y) => (o2Trim(s) ? s.O2sv : s.O2bal)],
  /* FHI P2S7 Fig 8: the y axis is printed "FURNACE FLUE GAS OUTLET TEMPERATURE, C" (YUA read, /mnt/project-files/aoi-cfb-heat-transfer-2026-11-28.md
     section 2), so the row reads the gas leaving the furnace top U.tgF (the cfb.js anchor: tgF 840 at MCR), not the height mean U.Tu (user
     2026-11-29 1:01 AM PHT: the team's recommendation) */
  ['Furnace flue gas outlet temperature, C', 'tgF', C.fhi.fig8_furnace_avg_C.pts, 'mcr', 'FHI Fig 8'],
  /* the bed DP is judged as a BAND, not a line (team decision 2026-11-29 1:12 AM PHT, user rule: a check change with a design source is
     the team's; ACCEPTANCE Part 1 row 'Bed inventory': "low ~ 2100, basa ±20"): within the FHI Fig 9 low limit (1150 at 40 ~ 60 %, 1450
     at 100 %) and the Fig 9 high limit 2100 mmH2O, read to ±20. The DCS runs the bed DP inside its own band (DPICFG108 SV, ash cooler
     speed logic), so a fixed line is not what the design asks */
  ['Furnace DP (bed inventory), mmH2O', 'dp', C.fhi.fig9_furnace_dp_mmH2O.low, 'mcr', 'FHI Fig 9 low ~ high limit (2100), ACCEPTANCE row 42', null, { hi: C.fhi.fig9_furnace_dp_mmH2O.high }],
  ['SH spray, T/H', 'sp', C.fhi.fig10_sh_spray_pct_of_MSF.pts, 'mcr', 'FHI Fig 10 (% of MSF x MSF)', (s, y) => (y * s.MSF) / 100],
  ['Total air, T/H', 'air', C.fhi.fig12_air_TH.total, 'mcr', 'the DCS air demand the fans follow: PA SV (FICFA1071) + SA SV (FICFA1081) + the FA blower flow FIFA1055. SA SV = (ABC-002 SI0021 - PA - FA) x the O2 trim ratio LN15 (0.8 ~ 1.0), so SI0021 itself is the demand before the trim. FHI Fig 12 + the L20 seal leak logged beside it (AIRLOG)', s => s.PAsv + s.SAsv + (s.air - s.PA - s.SA)],
  ['Primary air, T/H', 'PA', C.fhi.fig12_air_TH.pa, 'mcr', 'the DCS PA demand FICFA1071 SV (ABC-002 SI0310 = S1-LN12 of the total coal + LN14 of the HIC-TADBS bias). FHI Fig 12 + the PA seal leak logged beside it (AIRLOG)', s => s.PAsv],
  ['Secondary air, T/H', 'SA', C.fhi.fig12_air_TH.sa, 'mcr', 'the DCS SA demand FICFA1081 SV (ABC-002 SI0317 = SI0021 less PA and FA, x the O2 trim). FHI Fig 12 + the SA seal leak logged beside it (AIRLOG)', s => s.SAsv],
  ['Coal, T/H', 'coal', C.fhi.fig13_coal_TH.pts, 'mcr', 'FHI Fig 13'],
  ['Air heater gas in, C', 'ahGi', C.fhi.l20_aph_gas_in_C.pts, 'mcr', 'L20 Howden APH'],
  ['Main steam flow, T/H', 'MSF', hbPts(HB.ms_TH), 'load', 'HB PPE-14-0725'],
  ['Main steam temperature at the turbine, C', 'MSTt', hbPts(HB.mst_rht_C), 'load', 'HB PPE-14-0725'],
  ['Main steam pressure at the turbine, ata', 'Pms', HB.ms_press_ata.pts, 'load', 'HB PPE-14-0725'],
  ['Cold reheat pressure, ata', 'Pcr', hbPts(HB.crh_ata_x6), 'load', 'HB PPE-14-0725'],
  ['Cold reheat flow, T/H', 'CRHf', hb7('crh_TH'), 'load', 'HB PPE-14-0725'],
  ['Cold reheat temperature, C', 'Tcr', hb7('crh_C'), 'load', 'HB PPE-14-0725'],
  ['Hot reheat flow, T/H', 'HRHf', hb7('hrh_TH'), 'load', 'HB PPE-14-0725'],
  ['Hot reheat pressure, ata', 'Prh', hb7('hrh_ata'), 'load', 'HB PPE-14-0725'],
  ['Final feedwater temperature, C', 'Tfw', hb7('fw_C'), 'load', 'HB PPE-14-0725'],
  ['Final feedwater flow, T/H', 'FWf', hb7('fw_TH'), 'load', 'HB PPE-14-0725 + the boiler water storage rate of the minute (s.dMdt: drum + the 147 m3 outside it, R3-0-101); the feedwater of the same minute (s.FWfm)', (s, y) => y + (isFinite(s.dMdt) ? s.dMdt : 0), null, 'FWfm'],
  ['Turbine heat rate, kcal/kWh', 'HR', hb7('heat_rate_kcal_kWh'), 'load', 'HB PPE-14-0725; the steady equivalent on a ramp: the work of the extraction the stored heat and the boiler-stored feedwater displace, plus the DA pegging heat (MEI)']
];
const at = (pts, x) => {
  if (!pts || !pts.length) return null;
  /* a point within 2 % of the curve's end is judged at the end value (phase thread 2026-11-28: the 150 MW hold runs at 101.3 % MCR,
     466 T/H, and fell out of every % MCR row); further out it is not judged (no extrapolation) */
  const a = pts[0][0],
    e = pts[pts.length - 1][0];
  if (x > e && x <= e * 1.02) x = e;
  if (x < a && x >= a * 0.98) x = a;
  if (x < a || x > e) return null;
  for (let i = 1; i < pts.length; i++)
    if (x <= pts[i][0]) {
      const [x0, y0] = pts[i - 1],
        [x1, y1] = pts[i];
      return x1 === x0 ? y1 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  return pts[pts.length - 1][1];
};
function judge(S) {
  /* the drum water storage rate, T/H, of each sample from the minute before (KANA 2026-11-28: q.y is the boiler water mass integrator as
     drum level, mm; x kg per mm AN_CYC.kgmm.dr): the feedwater above the steam on a ramp is the water the drum stores. At a hold it is 0,
     so the row is the HB value as printed (team decision 2026-11-28, the gate stays continuous) */
  for (let i = 1; i < S.length; i++) {
    const a = S[i - 1].drum, b = S[i].drum;
    /* AOI 2026-12-05: the drum WATER mass, q.vw x rho (plant.js: the volume the feed, steam and blowdown flows integrate). The level q.y
       also carries the riser swell (q.vd = q.vw + Vs - q.vr0, plant.js shrink / swell): on a pressure fall the bubbles grow, the level
       rises with no water coming in, and the level x kg/mm counted that as stored feedwater (44 MW after the ramp: +1.6 T/H stored while
       FW - steam was -2.2). Old samples without vw keep the level form */
    if (a && b && isFinite(a.vw) && isFinite(b.vw) && isFinite(a.rho) && isFinite(b.rho)) S[i].dMdt = (b.vw * b.rho - a.vw * a.rho) * 60;
    else if (a && b && isFinite(a.y) && isFinite(b.y)) S[i].dMdt = (((b.y - a.y) * (a.kgmm + b.kgmm)) / 2 / 1000) * 60;
    /* + the water outside the drum (plant.js anThermMass, FHI Tab 2: the loop at the drum saturation, the economizer at its own water) */
    if (isFinite(S[i].dMdt) && a && b && isFinite(a.mo) && isFinite(b.mo)) S[i].dMdt += ((b.mo - a.mo) / 1000) * 60;
    /* + the steam the boiler holds (YUI 2026-12-05, Phase 11 balance: plant.js now makes that steam out of the drum water, hx.js
       anKanaSteam): the feedwater above the steam out on a ramp is the change of the water AND of the held steam (a falling pressure
       gives steam back, so the drum takes less feed). Old samples without mS keep the water only */
    if (isFinite(S[i].dMdt) && a && b && isFinite(a.mS) && isFinite(b.mS)) S[i].dMdt += (b.mS - a.mS) * 60;
    /* the feedwater of the SAME minute (NANA 2026-11-29, item (b)): s.dMdt is the mass change over the minute before the sample, so the
       feedwater it pairs with is the mean of that minute (trapezoid of the two samples), not the reading at its end. When the drum level
       loop moves the feedwater fast (71 MW hold after the ramp: 218 -> 206 -> 198 T/H in two minutes) the end reading alone is 5 ~ 6 T/H
       off the minute; with the minute mean, FW - steam - storage closes within 1.8 T/H on every minute of the 90 -> 60 MW leg */
    if (isFinite(S[i].FWf) && isFinite(S[i - 1].FWf)) S[i].FWfm = (S[i].FWf + S[i - 1].FWf) / 2;
  }
  /* LOGGED DIFFERENCE (MEI 2026-11-28, team decision 2026-11-29 "FULL FORCE"; /mnt/project-files/phase11/mei-heat-rate-stored-heat-proposal-2026-11-28.md):
     the HB heat rate is a steady heat balance. On a ramp the feed heating train gives back (load down) or takes up the heat stored in
     its water and metal (LP heater shells, deaerator, HP heaters), so the turbine draws less (more) extraction per MW. That heat is
     taken out of the cycle heat: P_st kW = sum over the vessels of C (T now - T a minute before) / 60 s (s.st, part1.cjs: the C the
     model integrates). The deaerator pegging steam (s.Qp, kW) comes from the aux header, not the turbine, so it is put in: HR = (Q +
     Qp - P_st) / MW, Q = the cycle heat of part1.cjs (s.HR x MW). At a hold P_st is 0 and with pegging closed Qp is 0: the row is the
     raw heat rate. s.HRraw keeps the value before. The tolerance is unchanged */
  for (let i = 0; i < S.length; i++) {
    const s = S[i], a = i > 0 ? S[i - 1].st : null, b = s.st;
    if (isFinite(s.HRraw)) s.HR = s.HRraw; /* a samples file judged before (before 2026-11-29 part1.cjs wrote the judged samples): start from the raw heat rate, so the correction is applied once */
    if (!isFinite(s.HR) || !(s.MW > 1)) continue;
    const Q = (s.HR * s.MW * 1000 * 4.1868) / 3600;
    s.HRraw = s.HR;
    /* MEI 2026-11-29 (the ramp rows 128 ~ 154 of the psd-9d21bc9 sweep): THE STEADY CYCLE THE HB PRINTS, not the heat put in. A vessel
       that gives out (takes up) stored heat R kW takes R / (h tap - h water) less (more) steam from its extraction; that steam then
       expands to the condenser and makes (h tap - h exhaust) more (less) work. The HB case at the same boiler heat has the steam
       extracted, so the steady equivalent is HR = Q / (MW - dW), dW = the work of the displaced steam (first law of the cycle; the
       heat of a low tap is worth only its own share of work: 0.28 at the deaerator against 0.40 for the cycle). Counting R as heat
       (Q - P_st) / MW (2026-11-28, deleted) over-corrected a 1.2 MW / min ramp by +1.9 % at 45 MW. The No.2 HP heater taps the cold
       reheat: its displaced steam is also reheated, so the boiler heat it took (h hot - h cold reheat) comes off Q. Enthalpies: the
       HB case 1 expansion line, turbine.js AN_TB.c1 (one copy), kcal/kg x 4.1868 */
    /* the feedwater the boiler stores (MEI 2026-11-29, the same leg: the cycle first law Q - P_st - MW - losses - condenser duty
       swung -6.6 ~ +2.8 MW with FW - steam, slope 449 kJ/kg, against 479 = h 207 C - h 97 C): above the steam (FW - MS, the minute
       mean s.FWfm, NANA) the deaerator and the HP heaters heat water that the turbine does not get back as steam this minute; the
       HB has FW = MS. That heat is taken as stored in the vessel that gave it: the deaerator from the No.3 LP heater outlet to its own
       water, each HP heater from the vessel before it (the LP heaters see the condensate, which the deaerator level buffers) */
    const xf = isFinite(s.FWfm) && isFinite(s.MSF) && b ? (s.FWfm - s.MSF) / 3.6 : 0,
      tO = k => (k === 5 && isFinite(s.Tfw) ? s.Tfw : b[k][1]),
      fwx = k => (k >= 3 && xf ? xf * (TB.hw(tO(k)) - TB.hw(b[k - 1][1])) : 0) /* kW */;
    let pst = 0,
      dW = 0,
      dQ = 0;
    if (a && b && a.length === b.length)
      for (let k = 0; k < b.length; k++) {
        const d = (((a[k][0] + b[k][0]) / 2) * (b[k][1] - a[k][1])) / 60 /* kW the vessel stored over the minute */ + fwx(k),
          [ht, hr] = TAP[k],
          hf = TB.hw((a[k][1] + b[k][1]) / 2),
          w = isFinite(d) ? d / Math.max(100, ht - hf) : NaN /* kg/s more steam the vessel takes from its tap */;
        pst += d;
        dW += w * (ht - TAP.hx + hr);
        dQ += w * hr;
      }
    s.Pst = pst;
    /* the steam the reheat system gives out, -C dPrh/dt T/H (s.rhS, part1.cjs: tbCrh design volumes): it works in the IP / LP turbine
       from the hot reheat to the exhaust, with no boiler heat in qT; the steady equivalent takes that work off MW */
    const ra = i > 0 ? S[i - 1].rhS : null, rb = s.rhS,
      wr = ra && rb ? (-((ra[0] + rb[0]) / 2) * (rb[1] - ra[1])) / 60 / 3.6 : 0 /* kg/s */;
    s.Qrh = wr * (TAP.hh - TAP.hx);
    s.dW = dW;
    s.HR = ((Q + (isFinite(s.Qp) ? s.Qp : NaN) + dQ) * 3600) / 4.1868 / ((s.MW * 1000) + dW - s.Qrh);
  }
  for (let i = 0; i < S.length; i++) {
    const s = S[i], p = i > 0 ? S[i - 1] : null;
    const dEdt = p && isFinite(s.sE) && isFinite(p.sE) ? (s.sE - p.sE - (isFinite(s.bHx) && isFinite(p.bHx) ? s.bHx - p.bHx : 0)) / 60 : NaN /* kW the plant stored over the minute, less the enthalpy the bed's mass flows carried (AOI 2026-12-25) */,
      yC = at(C.fhi.fig13_coal_TH.pts, (s.MSF / MCR) * 100),
      tC = TOL.coal && TOL.coal.tol != null ? (TOL.coal.kind === 'p' ? (TOL.coal.tol / 100) * (yC || 0) : TOL.coal.tol) : NaN;
    s.hold =
      (!p || !(isFinite(s.MW) && isFinite(p.MW)) || Math.abs(s.MW - p.MW) < HOLD_DMW) &&
      /* and the plant is not still giving out / taking up heat after the ramp: the stored heat rate inside the coal row's own tolerance */
      !(isFinite(dEdt) && isFinite(tC) && Math.abs(dEdt) / BB.qT > tC);
    s.coalSt = isFinite(s.coal) ? (s.hold && !isFinite(dEdt) ? s.coal : s.coal - dEdt / BB.qT) : NaN;
  }
  const rows = [];
  let pass = 0,
    fail = 0;
  for (const [label, key, pts, xb, doc, f, band, vk] of CURVES) {
    const t = TOL[key] || { tol: null, kind: 'a' };
    let n = 0,
      ok = 0,
      nD = 0,
      wD = null,
      worst = null;
    for (const s of S) {
      if (s.trip) continue;
      if (!s.hold && !RAMP_ROWS.has(key)) continue;
      const x = xb === 'mcr' ? (s.MSF / MCR) * 100 : (s.MW / 150) * 100,
        y0 = at(pts, x);
      const v = key === 'coal' ? (s.hold || isFinite(s.coalSt) ? s.coalSt : Infinity) : vk && isFinite(s[vk]) ? s[vk] : s[key];
      if (y0 == null || !(isFinite(v) || v === Infinity) || t.tol == null) continue;
      /* a derived target the sample cannot give (e.g. no s.O2bal recorded yet) counts as a miss, never as a skip */
      const y = f ? f(s, y0) : y0,
        d = Array.isArray(y) ? Math.max(0, y[0] - v, v - y[1]) : !isFinite(y) ? Infinity : band ? Math.max(0, y - v, v - band.hi) : t.kind === 'p' ? Math.abs(v / y - 1) * 100 : Math.abs(v - y);
      n++;
      if (d <= t.tol) ok++;
      else if (DCS_AIR[key] && dcsAir(s, key, v, y)) {
        ok++;
        nD++;
        if (!wD || d > wD.d) wD = { d, x, v, y };
        continue;
      }
      if (!worst || d > worst.d) worst = { d, x, v, y: Array.isArray(y) ? y[0] + ' ~ ' + y[1] : band ? y + ' ~ ' + band.hi : y };
    }
    const res = n === 0 ? 'NOT JUDGED' : ok === n ? (nD ? 'PASS (DCS air)' : 'PASS') : 'FAIL';
    if (res === 'PASS' || res === 'PASS (DCS air)') pass++;
    else if (res === 'FAIL') fail++;
    rows.push({ label, key, doc, basis: xb === 'mcr' ? '% MCR' : '% load', tol: t.tol + (t.kind === 'p' ? ' %' : ''), n, ok, res, worst, dcs: nD ? { n: nD, w: wD } : null });
  }
  return { rows, pass, fail, samples: S.length };
}
function md(J) {
  const f = x => (x == null || !isFinite(x) ? '-' : Math.abs(x) >= 100 ? x.toFixed(1) : x.toFixed(2));
  const o = ['| Curve | Document | x | Tolerance | Samples in range | Within | Result | Worst (x: app / design) |', '|---|---|---|---|---|---|---|---|'];
  for (const r of J.rows)
    o.push(`| ${r.label} | ${r.doc} | ${r.basis} | ${r.tol} | ${r.n} | ${r.ok} | ${r.res} | ${r.worst ? f(r.worst.x) + ': ' + f(r.worst.v) + ' / ' + (typeof r.worst.y === 'string' ? r.worst.y.replace(/(\d+\.\d)\d+/g, '$1') : f(r.worst.y)) : '-'} |`);
  const D = J.rows.filter(r => r.dcs);
  if (D.length) {
    o.push('', 'DCS air governs (user rule 2026-12-05): minutes outside the design tolerance that the DCS air explains (worst x: app / design):');
    for (const r of D) o.push(`- ${r.label}: ${r.dcs.n} min; ${f(r.dcs.w.x)}: ${f(r.dcs.w.v)} / ${f(r.dcs.w.y)}`);
  }
  o.push('', `${J.samples} samples (one a plant minute). Curves PASS ${J.pass} (of them on the DCS air: ${D.length}), FAIL ${J.fail}, not judged ${J.rows.length - J.pass - J.fail}.`);
  return o.join('\n');
}
module.exports = { judge, md, CURVES, at };
if (require.main === module) {
  const S = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')),
    J = judge(Array.isArray(S) ? S : S.SW || []),
    out = md(J);
  console.log(out);
  if (process.argv[3]) fs.writeFileSync(process.argv[3], out + '\n');
  process.exit(J.fail ? 1 : 0);
}
