'use strict';
/* ONE PLACE FOR THE NUMBERS THE TEST OPERATORS TYPE (coordinator 2026-12-24, KANA audit: "every number the Cold, Warm and Hot test
   operators type in, one shared place per value, its source beside it"). The Cold (1 ~ 6) and Warm / Hot (w1) operators in
   tests/scenarios/phase12-cold read their typed set points, valve positions and manual outputs from here; tools/check/operator-numbers.cjs
   fails when an operator script types a bare number into a station. Full table with the old value, where used and what it should be:
   docs/versions/updates/phase14-kana-typed-numbers-audit-2026-12-24.md.
   Source kinds:
   DESIGN    a design document (FHI manual / test procedure, Hitachi heat balance, alarm list), page cited
   LOGIC     the DCS / TCS sheet itself (a curve, a limit, a neutral point)
   TEST      the load point the test is defined at (ACCEPTANCE 150 / 90 / 45 MW)
   OPERATION a valve fully open / shut, or the first position of a step the operator's own loop then moves (no plant value)
   DERIVED   no document prints the value; it is computed from design data, the calculation beside it
   NO-SOURCE no design source found yet; "should" says what would give it */
/* the main steam pressure the operator holds before the boiler master AUTO (was MSP_HOLD 123, NO-SOURCE) and the load rate (was LOAD_RATE
   3 MW/min, NO-SOURCE) are the FHI start-up / shutdown curves of the start type: tools/model/startup-curve.cjs (DESIGN, P2S7 Fig 2 ~ 5) */
const V = {
  DRUM_LVL_SV: [0, 'DESIGN', 'drum normal water level = 0 mm of the drum level scale; alarm list LSH-BR1001 H 127 mm / LSL-BR1001 L -100 mm around it (Alarm List 2016-09-12 sheet LS, PD-019)'],
  FURNACE_P_SV: [-15, 'DESIGN', 'upper furnace -15 mmH2O at the test load (Performance Test Procedure K1AU3-R3-0-001 Tab 2.2 p.8); PICFG108 reads PT-FG1085 ~ 1087 at GL+50000, the furnace top (Instrument Location Plan K1AU3-E2-0-102 p.40). Was -16 (no source)'],
  IDF_COUPLING_ABOVE_FM: [25, 'LOGIC', 'any coupling MV above the ABC-008 M.0205 force-manual limit MV < 14 % (S1-LN-13 break point 14 %); the PICFG108 loop moves it once in AUTO'],
  IDF_COUPLING_START: [13, 'OPERATION', 'PICFG108 hydraulic coupling start position for the ID fan start (DAMPER CONTROL selected, the furnace on PICFG108A); the draft hand-over moves it'],
  COAL_CAL_CORR: [50, 'LOGIC', 'HS-COAL MV 50 % = ABC-004A S1-LN-03 COAL CALORIE CORRECTION 1.0 (0 % -> 0.8, 50 % -> 1.0, 100 % -> 1.2): the model burns the design coal (LHV 3,662 kcal/kg, cfb.js lhvC). Was 33.1 % = a control room screen value (Rule 0)'],
  O2_TRIM_NEUTRAL: [50, 'LOGIC', 'AICFG112 MV 50 % = ABC-002 S1-LN-15 O2 Corr. Constant 1.0 (0.8 ~ 1.2): no trim while it is force-manual below 220 T/H'],
  RH_OUT_SV: [541, 'DESIGN', 'TICHR1002 RH outlet 541 C at MCR (FHI MAN P2S7 Tab 3, RH 370 -> 541 C)'],
  SH_OUT_SV: [541, 'DESIGN', 'TICMS1004 SH outlet 541 C at MCR (FHI MAN P2S7 Tab 3, SH 129 kg/cm2 / 541 C)'],
  SH_PANEL2_OUT_SV: [489, 'DESIGN', 'TICBR1140 SH panel #2 outlet LOCAL SV (ABC-011 has no SV curve or REMOTE leg for it). CALC from the design heat balance at MCR (AOI 2026-12-24, phase14/aoi-1140-sv-derivation): backpass gas 840 -> 376 C (FHI Fig 8, D2-0-015 678,994 kg/h) minus RH 44.0 MW (HB PPE-14-0725) and economizer No.2/3 = walls + finishing SH 37.4 MW; walls 14.9 MW from the hx.js gas law anHxGas at the design gas (no fit); finishing SH 22.5 MW; 2nd spray 5.52 T/H (Fig 10 2.70 %, split by the valve normal flows 12.5 : 10.0, E2-0-004) -> 487.8 ~ 489.7 C at 133 ~ 137 kg/cm2g. Was 462, a control room screen value. FHI prints no stage temperature (P2S7 Tab 3-1)'],
  LP_BYP_SV: [7.6, 'NO-SOURCE', 'PICHR1003 LP bypass LOCAL SV before the sync (after the sync the drawing gives REMOTE = S2-LN12(first stage) + 5.1, ABC-052; LN12 is 0 at 0). FLOOR (LOGIC): the roll needs TCS criterion 1.5 REHEAT STEAM PRESS. NOT LOW, TCA532 CPL A003 HL / LL 7.0 barg = 7.14 kg/cm2 g for every start type (tcs.js TCS.cri), so the SV sits above 7.14; PV PT-HR1003-1 / -2 span 0 ~ 50 kg/cm2 (I/O list STN102 AI0421 / AI0513). The margin above 7.14 (0.46) has no source. Should: the Hitachi start-up reheat pressure (cold start curve), PC read'],
  LUBE_OIL_SV: [46, 'DESIGN', 'TICLO1002 lube oil cooler outlet SV (PV TE-LO1002-1 / -2, ABC-053): MHPS operation manual L2 TG 2-1-1 (STIE-14747 Turbine Cold Start) lube oil temperature set point 46 C at rated speed; lube oil cooler L2 TG 2-3 R2 p.21 oil outlet 46 C average, plate data QA444922 p.35 oil outlet 46.00 C'],
  AUX_STEAM_SV: [10, 'NO-SOURCE', 'PICAS1004 aux steam header SV, main steam supply PCV-AS1010. Found: line list K1AU3-L1-0-011 AS-1-005 header operating 11 kg/cm2g (design 13); MHPS operation manual minimum 7.0 kg/cm2g for HP prewarming and gland seal. BAND: 7.0 (MHPS minimum) <= SV < 11 (the cold reheat supply PICAS1005, line list header operating). PCV-AS1010 sizing sheet (Copes-Vulcan DSCV-SA, serial 1000002929340, KANA PC read 2026-12-24): the main steam supply holds the header at 11.0 (4,550 kg/h from 109 kg/cm2 g) ~ 11.4 (45,500 kg/h from 60.2 or 126) kg/cm2 g, the same header pressure as the cold reheat supply, so the documents size both supplies for 11 and print no split. Missing: the split between the two supplies (the cold reheat supply PICAS1005, 11 in st150, must sit above the main steam one so the cold reheat feeds at load); PCV-AS1010 sizing sheet (E2-0-123) P2 not read'],
  PEG_SV: [1.0, 'DERIVED', 'PICCD1104 deaerator pegging SV (ABC-056, PCV-AS1030), kg/cm2 g. ABC-056 takes the SV from the operator (COS) and prints no number; the only printed SV is 3.5 on M.0124 (turbine trip / 52G1 open / house operation, with the T switch to 100 %), left as drawn. The FHI deaerator O&M names the aux steam a backup for a sudden depressurization (its 1.5 bar abs is the lay-up value of a shutdown under 8 days, not an operating value). Hitachi HB PPE-14-0725 R1 case 7 (45 MW, minimum continuous load) runs the deaerator on extraction alone at 2.064 ata = 1.03 kg/cm2 g, no aux steam; cases 1 ~ 6 higher. So the SV sits below 1.03: 1.0, pegging shut from 30 to 100 % load, the only heating steam before the extraction exists. Reads: phase14 SUZU 2026-11-28 (ABC-056 sheet 53, PD-014 R2, line list L1-0-011, HB case 7, DA O&M). Was 1.5 in the saves (a screen value)'],
  AUX_STEAM_OPEN: [20, 'OPERATION', 'PICAS1004 first opening to warm the aux steam header, 2 min, then AUTO'],
  RH_BLOWOFF_SV: [35.5, 'NO-SOURCE', 'PICHR1391 RH blow-off SV in AUTO at load (ABC-054 has no REMOTE leg). PV = hot reheat pressure SI0180 (ABC-052, ABC-054 drawing). FLOOR: above the highest normal hot reheat pressure, FHI RH outlet 35.1 kg/cm2 at MCR (MAN P2S7 Tab 3; the app holds 33.9 at 150 MW), so it stays shut at every load. CEILING: the reheater safety valve set pressure, not in the docs (plant-study 03-boiler: set pressures not printed; MV-HR1391 has no valve sheet, rin-valve-reads). Should: the blow-off set pressure on the RH P&ID / valve data sheet, PC read'],
  MSP_HAND_BAND: [3, 'OPERATION', 'the hand-over window around the start-up curve pressure (+-3 kg/cm2, tools/model/startup-curve.cjs) the operator waits for before the next master goes AUTO'],
  LOAD_150: [150, 'TEST', 'ACCEPTANCE load point 150 MW (MCR)'],
  LOAD_90: [90, 'TEST', 'ACCEPTANCE load point 90 MW'],
  LOAD_45: [45, 'TEST', 'ACCEPTANCE load point 45 MW'],
  BYP_HP_WARM: [15, 'OPERATION', 'PICMS1006 HP bypass first opening for the reheater steam before the vacuum; the pressure loop takes it after'],
  BYP_RH_WARM: [20, 'OPERATION', 'PICHR1391 RH blow-off first opening for the RH warming flow; closed by hand at load'],
  FEEDER_FIRST: [10, 'OPERATION', 'FICCL1061A first speed at the feeder start; the bed temperature loop of the operator moves it (+-1 % a minute, 720 / 800 C)'],
  IDF_DAMP_START: [0, 'OPERATION', 'PICFG108A inlet damper shut for the ID fan start'],
  GAS_BIAS_START: [100, 'OPERATION', 'HICHR1002A / B gas bias dampers fully open for the ID fan start, AUTO once it runs'],
  AIR_FULL: [100, 'OPERATION', 'FICFA1071 / FICFA1081 fully open for the ID fan start (air path open for the purge)'],
  FAN_VANE_START: [0, 'OPERATION', 'PAF / SAF inlet vane shut for the fan start'],
  FA_BLOWER_START: [25, 'OPERATION', 'FICFA1055A first opening for the FA blower start; AUTO once the flow is in (lineup150.cjs)'],
  SAF_IGNITION: [16, 'OPERATION', 'FICFA1081 SAF vane for the burner light-off; the operator raises it until FICFA1081 >= 230 T/H (OPERATOR_GUIDE 9.6)'],
  OIL_PRESS_VALVE: [50, 'OPERATION', 'HICDO1012 oil supply FCV half open for the burner light-off; PICDO1008 AUTO holds the pressure'],
  STARTUP_VALVE_FILL: [30, 'OPERATION', 'LICBR1001B start-up valve for the drum fill until DRUM LEVEL L.L. clears (DITL-03A row 10)'],
  /* station set points the judge (tools/accept/part1.cjs) and the 150 MW start carry (AOI 2026-12-25, coordinator: no screen value in
     the judge; tools/model/station-sv.cjs maps each station to its value). Sources read by YUA from design documents only
     (/mnt/project-files/mei-sv-design-reads-2026-11-28.md, tools/steady150/init/sv-design.js and blowoff-sv.js, never applied before) */
  BLOWOFF_SV: [130, 'LOGIC', 'PICMS1002 main steam blow-off (ABC-013, PCV-MS1001) at-load preset: ABC-013 as-built R3 SI0361 a = 130 kg/cm2 (b = 115 on turbine trip / 52G / house load). The saves carried 128.0, a control-room screen value'],
  FA_FLOW_SV: [26, 'LOGIC', 'FICFA1055A / B FA blower flow: ABC-014 design base box, FA 26 t/h at 100 % load. The saves carried 27.04'],
  AUX_CRH_SV: [11, 'DESIGN', 'PICAS1005 aux steam header from cold reheat (PCV-AS10201 / 10202): line list K1AU3-L1-0-011 AS-1-005 operating pressure 11 kg/cm2 g. The saves carried 10.2, a control-room screen value'],
  AUX_TEMP_SV: [350, 'LOGIC', 'TICAS1001 aux steam desuperheater (ABC-033) preset 350 C; line list AS header 350 C operating'],
  CEP_RECIRC_SV: [99, 'DERIVED', 'FICCD1120 condensate pump minimum recirculation: KSB WKTB 6/1+2 data sheet row 15, 100 m3/h x 0.99 t/m3 at 45 C = 99 T/H'],
  VESSEL_NWL_SV: [0, 'DERIVED', 'LICCD1104 deaerator and LICHD11011 ~ 11062 heater drain levels: design normal water level = 0 mm of each level scale (D1-037 vessel data). The saves carried 65.33 / -3 / -6 / -0.5, screen values'],
  HOTWELL_SV: [0, 'DESIGN', 'LICCD1110A hotwell make-up: O&M K2MC3A normal level FL+1814 = 0 mm of the scale. The judge saves carried 3'],
  SHUT: [0, 'OPERATION', 'valve shut / output 0 (blow-off PICMS1002, feed FICFW1007 with LICBR1001A, LP bypass and RH blow-off at the end of their steps, HICHR1002A AUTO from 0)']
};
const v = k => {
  if (!(k in V)) throw new Error('operator-values: no value ' + k);
  return V[k][0];
};
module.exports = { V, v };
