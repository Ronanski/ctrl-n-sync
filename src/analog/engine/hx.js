/* 3.2.3-beta.258 (user 2026-11-15 "isang unit lng naman yan.. isang dcs.. isang planta"): ONE heat transfer model of the boiler for every
   plant state (Cold, Warm, Hot, Start at 150 MW, load up / down, trips). Before, "Start at 150 MW" ran the steam temperatures on design
   curves (natSH / sprayCurve / suCurve) and only the Cold path had a two-lump tube metal model. Now the gas path, the tube metal and the
   steam / water side are one chain, the same equations at every load:

     bed (Tb) --radiation--> in-furnace SH panels P1, P2 (wing walls)
     cyclone outlet gas (U.tgB) -> backpass walls (full stream) -> damper split (HICHR1002A RH pass / HICHR1002B SH pass)
         RH pass: reheater R4 R3 R2 R1 (counterflow) -> No.2 economizer R half
         SH pass: finishing SH F3 F2 F1 (counterflow) -> No.3 economizer -> No.2 economizer S half
       -> mixed -> No.1 economizer -> air heater (boiler.js anAphStep)
     steam: drum -> backpass walls -> P1 -> spray 1 (TICBR1130) -> P2 (TT-BR1140) -> spray 2 (TICBR1150) -> F1 F2 F3 (TT-MS1004)
            cold reheat + RH spray -> R1 .. R4 (TT-HR1002)
     water: No.2 HP heater outlet (U.hpT2) -> No.1 eco -> No.2 eco (two halves) -> No.3 eco -> drum

   Each bank is a metal node: gas film q = Cg (1 - exp(-UA / Cg)) (Tgas - Tm), Cg = gas kg/s x cp(T) of the flue gas, and UA = A x
   (hc + hr) worked out every scan from the as-built tube geometry: hc = Zukauskas in-line tube bank, Nu = 0.27 Re^0.63 Pr^0.36 at the
   gas velocity between the tubes (gas kg/s, IDEAL gas density at the local temperature, free area = width x pass depth x (St - D) / St);
   hr = non-luminous gas radiation (CO2 + H2O, weighted-sum-of-gray-gases, Smith-Shen-Friedman 1982, Pw/Pc = 1) at the mean beam length
   of the bank 3.6 (St Sl - pi D^2 / 4) / (pi D). A panel takes uaP x phi x (Tb - Tm) from the bed (phi = the circulating solids share of
   the bed model, AN_BB); the steam leaves at Tin + eps (Tm - Tin), eps = 1 - exp(-NTU), NTU = 3 x (m / m0)^-0.2 (steam film ~ m^0.8);
   metal M dTm/dt = q gas - q steam. No flow: the stagnant steam is at the metal. A spray mixes by enthalpy (IF97 steam.js).

   SOURCES (design data and first principles only, no fit):
   - Tube banks, as-built FHI drawings: reheater K1AU3-B-0-008 (R-001, R-002 A-A): 4 banks R-3 .. R-6 of 106 elements, OD 57.15 mm
     (2.25 in), 114.3 mm both ways, legs per element counted on R-001 (R-3, R-4, R-5 24, R-6 18), RH pass depth 3,371.9 mm, backpass
     width 12,242.8 mm. Finishing SH K1AU3-B-0-003 (C-001): S-35, S-36, S-37 of 106 elements, OD 50.8 mm, 114.3 x 101.6 mm, legs
     20 / 20 / 24, SH pass depth 3,028.9 mm. Economizer K1AU3-B-0-005 (E-001): No.1 E-2 115 elements OD 50.8 mm, 20 legs, 5,500 mm
     (1,858.4 + 1,783.2 + 1,858.4); No.2 R E-10 106 x OD 57.15, 16 legs (RH pass); No.2 S E-7 106 x OD 50.8, 10 legs; No.3 E-14 + E-15
     106 x OD 50.8, 20 + 20 legs (SH pass). Leg = pass depth - 0.2 m of bends. Gas path order: GA K1AU3A-001.
   - Gas: FHI Tab 2 fuel (C 42.97, H 2.75, O 11.42, N 0.59, S 1.49, ash 6.82, water 33.96 %) at 20 % excess air (Tab 3): 7.45 kg gas
     per kg coal, x CO2 0.140, x H2O 0.128, M 29.2; cp = 1.08 + 0.000213 T kJ/kg K (mass-weighted N2 / CO2 / H2O / O2).
   - Steam-cooled backpass walls (side, front, rear, division, roof): 1,130 m2 from the GA (12.24 m x (3.37 + 3.03) m pass, FL 25,200 to
     43,650), the gas convection along the wall (anHxWallH: Dittus-Boelter in the two-pass duct, Phase 11 KANA, was a fixed 5.5 W/m2K
     with no source) + the same gas radiation.
   - In-furnace SH panels #1 and #2 (7 each, P4S1, equal size): their drawing (C series) is not in the documents, so uaP is CALC from the
     FHI MCR balance (Tab 3: 460 T/H, feedwater 245.4 C, SH out 541 C 129 kg/cm2, RH 401 T/H 370 -> 541 C 36.6 kg/cm2), the whole
     chain of this file at a 875 C bed (middle of FHI 850 - 900 C, P2S4 p2-4-8), both biasing dampers full open (the vendor normal
     split, p8 / p11), no spray: the panel UA that gives SH out 541 C = 59 kW/K each (uaP 55 -> 534.5 C, 65 -> 550.9 C). The same run
     gives RH out 539 C, economizer out 298 C (Tab 3 303), air heater gas in 299 C (Tab 3 322). (The 41.2 of the first pass had the
     backpass gas at the bed temperature, without the backpass walls.)
   - Check of the geometry against FHI Tab 3 at MCR, clean tubes, 875 C gas, damper share for RH 541 C: eco out 298 C (Tab 3 303),
     air heater gas in 286 C (Tab 3 322): the banks take 6 % more than the design. Not adjusted; NOT modelled: steam-side film, tube
     wall and ash deposit resistance (tube wall thickness not read).
   - Pass split: both passes see the same pressure drop (they join under the economizers). Each pass = its tube banks + its biasing
     damper. Banks: Jakob 1938 in-line bank friction, f = (0.044 + 0.08 (Sl/D) / (St/D - 1)^(0.43 + 1.13 D/Sl)) Re^-0.15,
     dP = 4 f N rho Vmax^2 / 2, geometry above. Damper: FHI K1AU3-D1-0-015 R1 (Promax, PO XZ-EPNR63): louver opposed blade, RH pass
     duct 12,185 x 3,343 mm, SH pass 12,185 x 3,000 mm, 624,680 / 648,000 m3/h at 376 C, resistance coefficient 0.4 full open
     (calculation sheet p10), "Pressure loss vs blade position (RH pass)" p15 Normal condition V 4.2 m/s, gamma 0.53: zeta read from
     the curve (15 deg 275 mmAq ... 50 deg 3 mmAq; zeta = dP 2g / (V^2 gamma)); under 15 deg the curve is extended on the same log
     slope (CALC). Blade travel: MV 0 - 100 % (4 - 20 mA positioner, linear) = 15 - 90 deg open (th0 below; beta.336).
     Source of the 15 deg: both vendor curves (p15 RH pass, p16 SH pass) are drawn from 15 deg; their four design cases (Normal, BMCR,
     70 % gas to RH, 60 % gas to SH) give the control range the damper pair was sized for: RH share 40 - 70 %. With 0 - 90 deg the
     chain gave 13 - 88 % at 150 MW (RH 0 % / SH 100 % and back), far past it; with 15 - 90 deg it gives 28 - 73 %.
     Check: both dampers full open -> RH pass 48.6 % of the gas; the vendor design flows give 49.1 % (p8 / p11).
   - Tube metal: GA p6 K1AU3A-201 (SH 353.26 t, RH 243.1 t, steel 0.5 kJ/kg K, x anSteelCp(T) / 0.5 in anHxStep); economizer metal 112.2 MJ/K:
     the economizer of the same GA table (team-files/plant-study/13-thermal-masses: loop 189.00 t + common link 15.83 t + headers
     19.59 t = 224.42 t) x 0.5 kJ/kg K (beta.292, JENNIE, was 120 MJ/K NO-SOURCE; the bank split below kept, each x 112.21 / 120). */
const AN_HX = {
  /* damper zeta vs blade angle (deg open), K1AU3-D1-0-015 p15 / p10 */
  th0: 15 /* deg open at MV 0 % (see the note above) */,
  /* 2026-12-22 (AOI): re-read from the vector copy of the same Promax chart (LMYP-2 Final Drawing p.10, job 1508: same titles, axes,
     legends, duct, flow and blades as K1AU3-D1-0-015 R1 p.15, which is a scan; points agree by eye), BMCR curve V 4.29 m/s, gamma
     0.53, zeta = dP 2g / (V^2 gamma), reading error ~0.5 mmAq. 15 ~ 60 deg as read (the scan reading before gave 15 - 45 % less at
     30 - 50 deg: 69 / 36 / 19 / 10.5 / 6.3); above 60 deg the dP is under the reading error, so 60 -> 90 deg = log line to the data
     sheet 0.4 (p.10); under 15 deg the 15 - 20 deg log slope as before (CALC) */
  dz: [
    [0, 4528],
    [15, 566],
    [20, 283],
    [25, 132],
    [30, 80],
    [35, 47],
    [40, 27],
    [45, 17.5],
    [50, 11.6],
    [55, 6.9],
    [60, 3.9],
    [90, 0.4]
  ],
  aDR: 12.185 * 3.343 /* RH pass damper duct, m2 */,
  aDS: 12.185 * 3.0 /* SH pass damper duct, m2 */,
  ntu0: 3,
  W: 12.2428 /* backpass width, m */,
  sig: 5.67e-8,
  pC: 0.268 /* atm, CO2 + H2O partial pressure of the design gas (FHI Tab 2 fuel at 20 % excess air: x CO2 0.140 + x H2O 0.128); in a
     scan the live value of the mole balance (I.pC, cfb.js anFgMol via U.fgM) replaces it, this one only where there is none */,
  /* bank geometry: OD m, St m, Sl m, legs, elements, pass depth m */
  /* AOI 2026-12-25 (PC read of the as-built R-001 / C-001 / E-001 p.3 and the section sheets, phase14/pc-reads-2026-12-25/
     aoi-backpass-bank-counts-2026-12-25.md): PRINTED elements 106 (Eco 1 115), tubes per element RH 3 / SH 2 / Eco 1, OD, side pitch
     114.3 (Eco 1 "114 SPS @88.9"). No drawing prints a row count: the legs are the tube rows DRAWN on p.3, counted, with the short rows
     where a pass runs from one bank into the next (the link half-way across the pass) taken at their length over the pass depth (link
     positions printed on R-002 ~ 005, C-002 ~ 004, E-004 / 005 / 007 / 008; 90 elements one way, 16 the other) = equivalent full rows
     [CALC]: R-3 25.25, R-4 24.59, R-5 23.41, R-6 22.75 (was 24 / 24 / 24 / 18); S-35 20.74, S-36 22.00, S-37 25.26 (was 20 / 20 / 24);
     Eco 3 40.00 (E-15 20.62 + E-14 19.38); Eco 2-S 10.69 (was 10); Eco 2-R 17 (was 16); Eco 1 21 (was 20) */
  gR: [
    [0.05715, 0.1143, 0.1143, 25.25, 106, 3.3719],
    [0.05715, 0.1143, 0.1143, 24.59, 106, 3.3719],
    [0.05715, 0.1143, 0.1143, 23.41, 106, 3.3719],
    [0.05715, 0.1143, 0.1143, 22.75, 106, 3.3719]
  ] /* R-3 (steam in), R-4, R-5, R-6 (gas in) */,
  gF: [
    [0.0508, 0.1143, 0.1016, 20.74, 106, 3.0289],
    [0.0508, 0.1143, 0.1016, 22.0, 106, 3.0289],
    [0.0508, 0.1143, 0.1016, 25.26, 106, 3.0289]
  ] /* S-35 (steam in), S-36, S-37 (gas in) */,
  /* Eco 1 (PC read phase14/pc-reads-2026-12-25/aoi-eco1-duct-2026-12-25.md): its own duct below the dampers, 10,380 x 5,500 outside
     plates (K1AU3F-304 Rev 3, F-301 Rev 6, PRINTED), plate 6 mm: inside 10.368 x 5.488 m ("DUCT I.D. SIZE 5488", K1AU3E-311); side
     pitch "114 SPS @88.9" (E-002 Rev 1). Free gas area (10.368 - 115 x 0.0508) x 5.488 = 24.84 m2 [CALC] (was the backpass width:
     35.2 m2). The 7th number is the duct width; the other banks have none and use the backpass width AN_HX.W */
  gE1: [0.0508, 0.0889, 0.1016, 21, 115, 5.488, 10.368],
  gE2r: [0.05715, 0.1143, 0.1143, 17, 106, 3.3719],
  gE2s: [0.0508, 0.1143, 0.1016, 10.69, 106, 3.0289],
  gE3: [0.0508, 0.1143, 0.1016, 40, 106, 3.0289],
  wA: 1130 /* m2, the old one-zone wall; only a call with no zone uses it (AN_HX.wZ below: 1,347 m2 as built) */,
  /* AOI 2026-12-25 (coordinator: the walls see the LOCAL gas): ZONED BACKPASS WALLS on the as-built elevations (PC read
     phase14/pc-reads-2026-12-25/aoi-backpass-ga-read-2026-12-25.md: K1AU3B-E004 / E005 / E006, K1AU3R-001, K1AU3C-001, K1AU3E-001,
     K-307). The steam-cooled walls run from the lower headers FL 26,634.6 to the flat roof FL 48,179 (6,400.8 deep x 12,242.8 wide);
     the banks start at FL 41,950 (R-6 / S-37 top tube), so the walls above them (the inlet cavity) and the roof see the gas as it comes
     in, and each wall strip lower down sees the gas of its height. Before, the whole wall (1,130 m2, the platform levels FL 25,200 ~
     43,650) took its heat from the full stream ahead of every bank. Eco 2-R / 2-S and Eco 1 are below the steam-cooled walls (casing).
     Wall per m of height: RH pass 2 x 12.2428 (front + division face) + 2 x 3.3719 (sides), SH pass 2 x 12.2428 + 2 x 3.0289 (m2/m).
     Inlet cavity FL 41,950 ~ 48,179 = 6.229 m both passes + roof 12.2428 x 6.4008, less the 2 gas inlets 5.770 x 5.385 (K-307).
     Strips (m, top down; bank = beside that bank, cav = the lane under it): RH pass R-6 2.629, cav 0.957, R-5 2.972, cav 0.957, R-4 2.972,
     cav 0.957, R-3 2.972, under R-3 0.900 (to FL 26,634.6); SH pass S-37 2.540, cav 0.814, S-36 2.337, cav 0.814, S-35 2.134,
     cav 0.900, Eco 3 (E-15 2.032 + lane 0.814 + E-14 1.930) 4.776, under E-14 1.000. A bank strip takes half its area on the gas into
     the bank and half on the gas out of it; a lane strip the gas between. One wall metal (M.wl), one film law (anHxWallH, the pass's
     own flow area) */
  wZ: {
    perR: 2 * 12.2428 + 2 * 3.3719,
    perS: 2 * 12.2428 + 2 * 3.0289,
    top: (2 * 12.2428 + 2 * 3.3719 + 2 * 12.2428 + 2 * 3.0289) * 6.229 + 12.2428 * 6.4008 - 2 * 5.77 * 5.385,
    rh: [[2.629, 0.957], [2.972, 0.957], [2.972, 0.957], [2.972, 0.9]] /* [beside, under] R-6, R-5, R-4, R-3 (gas order) */,
    fsh: [[2.54, 0.814], [2.337, 0.814], [2.134, 0.9]] /* S-37, S-36, S-35 (gas order) */,
    e3: [4.776, 1.0] /* Eco 3 E-15 + lane + E-14, under E-14 */
  },
  /* Phase 11 KANA 2026-11-28 (Rule 0, audit item "wall h 5.5 NO-SRC"): the gas runs along the walls as in a duct, so the wall film is
     the turbulent duct law (Dittus-Boelter, Nu = 0.023 Re^0.8 Pr^0.4, gas cooled: n 0.3; Incropera ch. 8) in the hydraulic diameter
     of the two passes together: area W x (RH pass 3.3719 + SH pass 3.0289) = 78.37 m2, wetted perimeter 2 (W + 3.3719) + 2 (W + 3.0289)
     = 61.77 m (GA, the pass depths above): Dh = 4 x 78.37 / 61.77 = 5.075 m (CALC). Gas properties the same as the banks (anHxUA mu, k;
     anHxCp). Hand check at 150 MW (184 kg/s, 800 C): Re 2.7e5, h 7.0 W/m2 K (the 5.5 before); 45 MW (122 kg/s, 588 C) 4.7 */
  wAf: 12.2428 * (3.3719 + 3.0289) /* m2, the two passes (CALC above) */,
  wDh: (4 * 12.2428 * (3.3719 + 3.0289)) / (2 * (12.2428 + 3.3719) + 2 * (12.2428 + 3.0289)) /* m (CALC above) */,
  /* beta.262: the CALC above had NO spray, but the FHI design (02 Fig 10, P4S1) has 2.7 % SH spray at MCR = 12.4 T/H (0 at 60 %,
     1.1 % at 70, 1.95 % at 85): with 59 the 150 MW steady of the model took no spray (541 C only by the outer loop tracking at 0) and
     every load change had no spray margin. CALC in the app at the 150 MW steady of the plant model (bed 830 C from its heat balance,
     460 T/H, both dampers as the logic sets them): uaP 59 -> 0 T/H, 70 -> 7.3, 75 -> 11.5 ~ 12.9 T/H; 75 = the FHI design spray */
  /* 1.0.0-beta.256 (JENNIE): the panels sit in the upper furnace and now see its mean suspension temperature I.Tb = U.Tu (unit.js,
     AN_BB tbA), not the bed. Their heat at the 150 MW state of the model is held (the design spray of the CALC above): there they took
     75 x (856 - 412.7) + 75 x (856 - 465.8) = 62.5 MW from the 856 C bed; at the new anchor Tu 892.3 C the same heat needs
     33.25 MW / (892.3 - 412.7) = 69.3 and 29.27 MW / (892.3 - 465.8) = 68.6 kW/K: 69 (CALC) */
  /* beta.284 (JENNIE): the same rule (hold the design heat of the panels, 62.5 MW at 150 MW) after beta.282 (the suspension heat by
     the square root of its density, cfb.js anBbPhiV): at the 150 MW steady of beta.282 (save 150MW-bed-AUTO-2-coolers, operator
     probe) the two panels took 65.4 MW and the SH sprays 15.2 + 2.2 = 17.4 T/H, FHI Fig 10 12.4 T/H. The 5 T/H more spray carried
     1.39 kg/s x (3150 - 1085) kJ/kg (spray water to the steam at the spray, IF97 near 133 bar 450 C) = 2.9 MW: 65.4 - 2.9 = 62.5 MW,
     the design heat. 69 x 62.5 / 65.4 = 65.9; with 66 the same probe gave 63.2 MW (the panel metal follows): 66 x 62.5 / 63.2 = 65.3:
     65 (CALC) */
  uaP: 76.7 /* kW/K each SH panel (Phase 11 zoned profile anchor, uaP1 / uaP2 below; beta.348 76.1, uaP1 / uaP2 below); was 65, CALC above (the design panel heat 62.5 MW and the FHI Fig 10 spray 12.4 T/H at 150 MW) */,
  /* 1.0.0-beta.346 (JENNIE, user 2026-11-24 "GO DESIGN": the design documents are the only targets). beta.342 had scaled the two panels
     to the plant 150 MW readings (117 / 63 kW/K, spray 1 34.9 T/H); that was a fit to one plant day, not the design (NO-FIT-OK: history). Back to the design
     CALC above for both panels. The two keys stay so a panel can be taken alone (unit.js reads both) */
  /* 1.0.0-beta.348 (JENNIE, D9): the same rule again (hold the design panel heat 62.5 MW at 150 MW) at the design anchor of unit.js
     AN_BB (bed 860, Tu 849.9 C): 33.25 MW / (849.9 - 412.7) = 76.0 and 29.27 MW / (849.9 - 465.8) = 76.2 kW/K: 76.1 each (CALC) */
  /* Phase 11 (AOI 2026-11-29): the panels now see the mean of their own zone (unit.js / cfb.js anBbSus TuP 846.6 C at the anchor):
     the same design panel heat 62.52 MW at 150 MW gives 76.7 each (CALC with the anchor, cfb.js AN_BB uaS) */
  /* Set C (AOI 2026-12-25): the fitted 62.5 MW anchor is out; each panel = half of the as-built 973.9 m2 x the one solids level hS of
     cfb.js AN_BB (design balance at MCR, see there); the gas lane is in anBbPanF */
  get uaP1() { return typeof AN_BB !== 'undefined' ? (AN_BB.aPan / 2) * AN_BB.hS : 48.7; } /* kW/K SH panel #1 at phi 1 (was 76.7) */,
  get uaP2() { return typeof AN_BB !== 'undefined' ? (AN_BB.aPan / 2) * AN_BB.hS : 48.7; } /* kW/K SH panel #2 at phi 1 (was 76.7) */,
  /* [metal kJ/K, design steam / water flow T/H] */
  wl: [17663, 447.6],
  p1: [70652, 447.6],
  p2: [56522, 454.7],
  fsh: [
    [15006, 460],
    [9682, 460],
    [7182, 460]
  ],
  rh: [
    [54434, 401],
    [29843, 401],
    [21009, 401],
    [16264, 401]
  ],
  e1: [34411, 447.6],
  e2r: [24237, 223.8],
  e2s: [8977, 223.8],
  e3: [44585, 447.6],
  /* design metal temperatures (geometry check above), the start of "Start at 150 MW" before the settle below */
  m0: {
    wl: 360,
    p1: 375,
    p2: 410,
    fsh: [420, 465, 515],
    rh: [345, 380, 430, 500],
    e1: 265,
    e2r: 275,
    e2s: 270,
    e3: 290
  }
};
/* flue gas cp (kJ/kg K) at T C */
function anHxCp(T) {
  return 1.08 + 0.000213 * Math.max(0, T);
}
/* WSGG emissivity of the CO2 + H2O gas at T C, path L m */
const AN_HX_WS = [
  [0.4201, 6.508e-1, -5.551e-4, 3.029e-7, -5.353e-11],
  [6.516, -0.2504e-1, 6.112e-4, -3.882e-7, 6.528e-11],
  [131.9, 2.718e-1, -3.118e-4, 1.221e-7, -1.612e-11]
];
/* Phase 11 KANA 2026-11-29 (AOI): the CO2 + H2O partial pressure of this scan, atm. Was the design 0.268 at every load; at 45 MW the
   DCS minimum air dilutes the gas to ~0.13, so the gas radiation was too high */
let anHxPcNow = AN_HX.pC;
function anHxEps(T, L) {
  const K = T + 273.15;
  let e = 0;
  for (const w of AN_HX_WS) e += (w[1] + w[2] * K + w[3] * K * K + w[4] * K * K * K) * (1 - Math.exp(-w[0] * anHxPcNow * L));
  return Math.max(0, e);
}
/* outside tube area (m2) of a bank g */
function anHxA(g) {
  const [D, , , N, n, dep] = g;
  return N * n * Math.PI * D * (dep - 0.2);
}
/* ASH DEPOSITS ON THE BACKPASS BANKS (Phase 11 KANA, Rule 0). Clean banks give the air heater gas in 298 C at 150 MW (headless, 3.2.4);
   the design (FHI P2S7 Tab 3) has 322: the design is a fouled boiler. Every bank carries the design deposit resistance
   rInf (m2K/W) at all loads and in every start state:
   - rInf 0.0042: CALC, the value that takes the air heater gas in from 298 to the design 322 C at 150 MW with every bank at the
     same deposit (headless 2026-11-17: 321.2 C at 0.0042).
   The deposit does not grow or get blown off: no document gives a fouling rate, a blowing interval or a lance effectiveness
   (Diamond Power N11639-SC1 gives 28 blowers, 84 min, 3,882 kg only; PC read kana-sh-tubes-sootblow-2026-11-28.md). The growth
   time and the lance effectiveness that were here had no design source; both are deleted. The soot
   blowers still run in the logic; they do not change the heat transfer until a document gives those numbers. */
/* TRIAL AOI 2026-12-25 (not for merge): rInf by the MCR rule on the as-built backpass: the value that gives the FHI design AH gas in
   322 C at the FHI design point (gas 678.43 t/h, furnace exit 840 C), clean bank UAs from the drawing counts:
   phase14/aoi-backpass-balance-2026-12-25.md addendum 11 (dsn.py) = 0.0083 on paper; FULL MODEL with post-combustion off (AOI 12-26 run DPC66): 0.0066 gives AH gas in 321.8 (0.0083 gave 331.9) */
const AN_FOUL = { rInf: 0.0066 /* m2K/W, CALC (see above) */ },
  AN_FOUL_R = { r0: AN_FOUL.rInf, r1: AN_FOUL.rInf, r2: AN_FOUL.rInf, r3: AN_FOUL.rInf, f0: AN_FOUL.rInf, f1: AN_FOUL.rInf, f2: AN_FOUL.rInf, e1: AN_FOUL.rInf, e2r: AN_FOUL.rInf, e2s: AN_FOUL.rInf, e3: AN_FOUL.rInf };
/* UA (kW/K) of a bank g = [D, St, Sl, legs, elements, depth] at gas m kg/s, gas T, metal Tm */
/* free gas area of a bank, m2: the duct width less the tubes across it, x the depth (a bank with no own width is in the backpass,
   width AN_HX.W, where n x St fills it: W (St - D) / St) */
function anHxFree(g) {
  const [D, St, , , n, dep, wd] = g;
  return wd > 0 ? (wd - n * D) * dep : (AN_HX.W * dep * (St - D)) / St;
}
function anHxUA(g, m, T, Tm) {
  const [D, St, Sl, N, n, dep] = g,
    A = N * n * Math.PI * D * (dep - 0.2),
    K = T + 273.15,
    mu = (1.716e-5 * Math.pow(K / 273.15, 1.5) * 384.15) / (K + 111),
    k = 0.0253 * Math.pow(K / 273.15, 0.81),
    Re = (Math.max(0, m) / anHxFree(g)) * D / mu,
    hc = Re > 1 ? (0.27 * Math.pow(Re, 0.63) * 0.879 * (N < 16 ? 0.95 : 1) * k) / D : 0,
    Lb = (3.6 * (St * Sl - (Math.PI * D * D) / 4)) / (Math.PI * D),
    dT = T - Tm,
    hr = Math.abs(dT) > 1 ? (AN_HX.sig * anHxEps(T, Lb) * (Math.pow(K, 4) - Math.pow(Tm + 273.15, 4))) / dT : 4 * AN_HX.sig * anHxEps(T, Lb) * K * K * K;
  return (A * (hc + Math.max(0, hr))) / 1e3;
}
/* the gas film along the steam-cooled backpass walls, W/m2 K, at gas m kg/s and T C (AN_HX wDh: Dittus-Boelter in the duct) */
function anHxWallH(m, T, af, dh) {
  if (!(m > 0)) return 0;
  const K = T + 273.15,
    mu = (1.716e-5 * Math.pow(K / 273.15, 1.5) * 384.15) / (K + 111),
    k = 0.0253 * Math.pow(K / 273.15, 0.81),
    D = dh > 0 ? dh : AN_HX.wDh,
    Re = ((m / (af > 0 ? af : AN_HX.wAf)) * D) / mu,
    Pr = (anHxCp(T) * 1000 * mu) / k;
  return (0.023 * Math.pow(Re, 0.8) * Math.pow(Pr, 0.3) * k) / D;
}
/* flue gas density, kg/m3 (M 29.2, backpass ~ 98.6 kPa abs: damper data sheet -282 mmAq) */
function anHxRho(T) {
  return (98600 * 29.2) / (8314 * (Math.max(0, T) + 273.15));
}
/* pressure drop of one in-line bank, Pa (Jakob 1938) */
function anHxDp(g, m, T) {
  if (!(m > 0)) return 0;
  const [D, St, Sl, N, , dep] = g,
    K = T + 273.15,
    mu = (1.716e-5 * Math.pow(K / 273.15, 1.5) * 384.15) / (K + 111),
    r = anHxRho(T),
    V = m / (r * anHxFree(g)),
    Re = Math.max(10, (r * V * D) / mu),
    f = (0.044 + (0.08 * (Sl / D)) / Math.pow(St / D - 1, 0.43 + (1.13 * D) / Sl)) * Math.pow(Re, -0.15);
  return 4 * f * N * r * V * V / 2;
}
/* damper zeta at an opening x (0 - 1): log interpolation of the vendor curve */
function anHxZeta(x) {
  const L = AN_HX.dz,
    a = AN_HX.th0 + (90 - AN_HX.th0) * Math.max(0, Math.min(1, isFinite(x) ? x : 1));
  for (let i = 1; i < L.length; i++)
    if (a <= L[i][0]) return Math.exp(Math.log(L[i - 1][1]) + ((Math.log(L[i][1]) - Math.log(L[i - 1][1])) * (a - L[i - 1][0])) / (L[i][0] - L[i - 1][0]));
  return L[L.length - 1][1];
}
/* saturated liquid enthalpy, kJ/kg, at T C: IF97 region 1 at the saturation pressure (steam.js steamR1 / steamPsat). Phase 11
   (KANA 2026-11-27): in place of the 19-point table AN_HX_HF (one water property source). Region 1 holds to 350 C (IF97 Table 1) */
function anHxHw(T) {
  if (!(T > 0)) return 0;
  const Tc = Math.min(350, T);
  return steamR1(Math.max(0.006117, (steamPsat(Tc) + 1.0332) * 0.0980665), Tc + 273.15).h;
}
/* its inverse, T C of a saturated liquid enthalpy: secant on anHxHw, from h / 4.2 and h / 4.6 (about 4 evaluations to 0.01 kJ/kg) */
function anHxTw(h) {
  if (!(h > 0)) return 0;
  let T0 = Math.min(350, h / 4.6),
    f0 = anHxHw(T0) - h,
    T1 = Math.min(350, h / 4.2),
    f1 = anHxHw(T1) - h;
  for (let k = 0; k < 8 && Math.abs(f1) > 0.01 && f1 !== f0; k++) {
    const T2 = Math.min(350, Math.max(0.01, T1 - (f1 * (T1 - T0)) / (f1 - f0)));
    (T0 = T1), (f0 = f1), (T1 = T2), (f1 = anHxHw(T1) - h);
  }
  return T1;
}
/* steam enthalpy at P (kg/cm2 g) and T, never under saturated vapour */
function anHxHs(P, T) {
  const ts = steamTsat(Math.max(0, P));
  return steamH(Math.max(0, P), Math.max(ts + 0.01, T));
}
/* temperature of steam of enthalpy h at P: under the saturated vapour it is wet steam at saturation */
function anHxTs(P, h) {
  const p = Math.max(0, P),
    ts = steamTsat(p),
    hg = steamH(p, ts + 0.01);
  return h <= hg ? ts : steamTph(p, h);
}
/* TRIAL AOI 2026-12-25 (not for merge): THE SH PANELS' STEAM SIDE FROM THE TUBES (replaces the fixed ntu0 form for P1 / P2).
   Per panel group 140 parallel tubes, 29.2 m (K1AU3 SH panel drawings, as built): ID 36.05 mm (P1, OD 44.5 x 4.2 T12) and 34.8 mm (P2,
   4.57 / 5.08 T12 / T22). Steam film Gnielinski at 150 MW 5274 / 4163 W/m2K, ~ m^0.8; wall k 35 / 34 W/mK. Per projected m2 (973.9 / 2
   per group): film 2.02e-4 / 2.65e-4, wall 1.15e-4 / 1.38e-4 m2K/W (CALC, phase14/aoi-backpass-balance-2026-12-25.md addendum 9).
   q = (Tm - Tin) / (Ri + 1 / (2C)): metal node Tm, steam in Tin, C = m cp */
const AN_PAN_SIDE = { A: 973.9 / 2, mRef: 455.1, p1: { rf: 2.02e-4, rw: 1.15e-4 }, p2: { rf: 2.65e-4, rw: 1.38e-4 } };
function anHxPanSide(Tm, m, P, hin, k) {
  if (!(m > 0.5) || !isFinite(hin)) return { q: 0, h: NaN, T: Tm };
  const S = AN_PAN_SIDE,
    Tin = anHxTs(P, hin),
    Ri = ((k.rf * Math.pow(S.mRef / m, 0.8) + k.rw) / S.A) * 1000;
  const one = cp => {
    const C = (m / 3.6) * cp;
    return Tin + (Tm - Tin) / (Ri + 1 / (2 * C)) / C;
  };
  let To = one(2.6);
  for (let i = 0; i < 2; i++) {
    const hT = anHxHs(P, To),
      cp = Math.abs(To - Tin) > 0.5 ? (hT - hin) / (To - Tin) : 2.6;
    To = one(Math.max(1.5, Math.min(20, cp)));
  }
  const ho = anHxHs(P, To);
  return { q: (m / 3.6) * (ho - hin), h: ho, T: anHxTs(P, ho) };
}
/* one metal node, steam / water side: m T/H, m0 design T/H, hin kJ/kg, water = economizer. Returns the heat to the medium (kW) and hout */
function anHxSide(Tm, m, m0, P, hin, water, a) {
  if (!(m > 0.5) || !isFinite(hin)) return { q: 0, h: NaN, T: Tm };
  const Tin = water ? anHxTw(hin) : anHxTs(P, hin),
    eps = (a > 1 ? a : 1) * (1 - Math.exp(-AN_HX.ntu0 * Math.pow(m / m0, -0.2))) /* a: the counterflow factor of an economizer bank (anHxCfA) */;
  let To = Tin + eps * (Tm - Tin);
  const tsat = steamTsat(Math.max(0, P));
  if (water) To = Math.min(To, tsat - 0.1);
  const ho = water ? anHxHw(To) : anHxHs(P, To);
  return { q: (m / 3.6) * (ho - hin), h: ho, T: water ? To : anHxTs(P, ho) };
}
/* gas side of a bank g (geometry) or of the walls (g = null): gas m kg/s at Tg; the heat the gas gives (kW) and the gas out. The UA
   and the cp are taken at the mean gas temperature (one correction pass) */
function anHxGas(Tm, g, m, Tg, rf, a) {
  if (!(m > 0.01) || !isFinite(Tg)) return { q: 0, Tg };
  /* 3.2.4: the ash deposit (rf m2K/W on the bank's outside area) in series with the clean gas film: 1 / UA = 1 / UA0 + rf / A */
  const rA = g && !(g.wall >= 0) && rf > 0 ? (1000 * rf) / anHxA(g) : 0;
  let Tgm = Tg,
    q = 0,
    Cg = 0;
  for (let i = 0; i < 2; i++) {
    Cg = m * anHxCp(Tgm);
    const UA = g && !(g.wall >= 0)
      ? 1 / (1 / Math.max(1e-6, anHxUA(g, m, Tgm, Tm)) + rA)
      : ((g && g.wall >= 0 ? g.wall : AN_HX.wA) * (anHxWallH(m, Tgm, g && g.af, g && g.dh) + (Math.abs(Tgm - Tm) > 1 ? (AN_HX.sig * anHxEps(Tgm, 0.21) * (Math.pow(Tgm + 273.15, 4) - Math.pow(Tm + 273.15, 4))) / (Tgm - Tm) : 0))) / 1e3;
    q = Cg * Math.min(0.999, (a > 1 ? a : 1) * (1 - Math.exp(-Math.max(0, UA) / Cg))) * (Tg - Tm);
    Tgm = Tg - q / Cg / 2;
  }
  return { q, Tg: Tg - q / Cg };
}
/* Phase 14 KANA 2026-12-24 (economizer outlet row): THE COUNTERFLOW FACTOR OF AN ECONOMIZER BANK. A bank here has one metal temperature
   M that the gas and the water both exchange with: q = (Tg in - Tw in) / (1 / (Cg eg) + 1 / (Cw ew)). The economizer banks are
   counterflow (water up, gas down, FHI K1AU3-B-0-005 E-001), where the metal runs from the water outlet at the gas inlet end to the
   water inlet at the gas outlet end: with the SAME gas and water conductances (UAg of anHxUA, UAw = NTU x Cw) the exchange is the
   counterflow e-NTU, q = e Cmin (Tg in - Tw in), UA = 1 / (1 / UAg + 1 / UAw) (Incropera Table 11.3). The one-metal form takes 2 ~ 6 %
   less per bank (app 150 / 90 MW saves: 34.6 vs 35.9 MW, 27.2 vs 28.6 MW, the outlet 1.9 / 3.7 C low; the FHI MCR counterflow form on the
   app's own gas gives 302.3 / 294.3 C where the app gave 300.4 / 291.0). The factor a = R one-metal / R counterflow (>= 1) multiplies
   both effectivenesses, so the steady exchange is the counterflow one and M stays the bank's MEAN metal for its heat store. The SH /
   RH banks keep the one-metal form (their panel UA uaP is a CALC through this chain; a change there is its own item). Returns a */
function anHxCfA(g, mg, Tg, Tm, rf, mw, m0, Ps) {
  if (!(mg > 0.01) || !(mw > 0.5) || !isFinite(Tg) || !isFinite(Tm) || Tg <= Tm) return 1;
  const rA = rf > 0 ? (1000 * rf) / anHxA(g) : 0,
    UAg = 1 / (1 / Math.max(1e-6, anHxUA(g, mg, Tg, Tm)) + rA),
    Cg = mg * anHxCp(Tg),
    nW = AN_HX.ntu0 * Math.pow(mw / m0, -0.2),
    Cw = (mw / 3.6) * (Ps > 0 /* steam section: cp at its pressure */ ? Math.max(1.8, anHxHs(Ps, Tm - 5) - anHxHs(Ps, Tm - 6)) : Math.max(4, anHxHw(Tm + 0.5) - anHxHw(Tm - 0.5))),
    eg = 1 - Math.exp(-UAg / Cg),
    ew = 1 - Math.exp(-nW),
    UA = 1 / (1 / UAg + 1 / (nW * Cw)),
    Cmin = Math.min(Cg, Cw),
    Cr = Cmin / Math.max(Cg, Cw),
    N = UA / Cmin,
    e = Cr < 0.999 ? (1 - Math.exp(-N * (1 - Cr))) / (1 - Cr * Math.exp(-N * (1 - Cr))) : N / (1 + N);
  return Math.max(1, (1 / (Cg * eg) + 1 / (Cw * ew)) * e * Cmin);
}
/* the whole chain, one scan. I = inputs (numbers), U.hxM = the metal temperatures (numbers only: SAVE keeps U as JSON) */
/* KANA 2026-12-24: the finishing SH F3..F1 (K1AU3-B-0-003 C-001) and the reheater R4..R1 (K1AU3-B-0-008 R-001) are counterflow sections
   too: each section with one metal temperature took 4 ~ 15 % less heat than its counterflow e-NTU (anHxCfA with the steam cp at the
   section pressure). CFV keeps the factors of the last scan (fin SH f, RH r) and the reheater flow / pressure of the last scan (the gas
   side runs before the steam side in one scan); numbers only, read by the screen tools as window.CFV */
const CFV = { r: [1, 1, 1, 1], f: [1, 1, 1], mR: 0, Prh: 1 };
if (typeof window !== 'undefined') window.CFV = CFV;
function anHxStep(U, I, dt) {
  const K = AN_HX;
  anHxPcNow = isFinite(I.pC) && I.pC > 0 ? I.pC : K.pC;
  let M = U.hxM;
  if (!M || !isFinite(M.wl)) {
    /* a cold boiler: every bank at the water (or the room); a loaded boiler: the design metal, then settled on the inputs */
    const c = isFinite(I.Tm0) ? I.Tm0 : null,
      d = x => (c == null ? x : Array.isArray(x) ? x.map(() => c) : c);
    M = U.hxM = {};
    for (const k of Object.keys(K.m0)) M[k] = d(K.m0[k]);
    /* settled on the design flows where a first scan has not got them yet */
    const J = Object.assign({}, I, {
      settle: 1 /* no ash deposit in the settle */,
      w1: isFinite(I.w1) ? I.w1 : 7.1,
      w2: isFinite(I.w2) ? I.w2 : 5.3,
      mEco: isFinite(I.mEco) && I.mEco > 0 ? I.mEco : Math.max(0, (I.mOut || 0) - 12.4),
      phi: I.phi > 0 ? I.phi : 1,
      /* the design gas at MCR 460 T/H, pro rata on the steam: K1AU3-D2-0-003 Rev A ID fan sheet 1-3-3-6 (MCR) "Gas leaving GAH
         678,430 kg/h" (before the air heater leak 54,300 kg/h) = 188.45 kg/s, DOC (MEI 2026-11-29, mei-fig12-air-gas). Was 184.2, a CALC
         of the app (FHI Tab 2 fuel at 20 % excess air, 7.45 kg / kg coal x 89 T/H). Used only when no live gas mass is given */
      mG: I.mG > 0 ? I.mG : (188.45 * Math.max(0, I.mOut || 0)) / 460 /* DESIGN-SRC: K1AU3-D2-0-003 Rev A ID fan sheet, gas leaving GAH */
    });
    /* one hour of plant at 5 s steps: the slowest banks (RH R-3 54 MJ/K on ~100 kW/K, economizer 48 MJ/K) settle in ~10 min */
    if (c == null) for (let i = 0; i < 720; i++) anHxStep(U, J, 5);
  }
  const mG = Math.max(0, I.mG || 0) /* flue gas kg/s */,
    /* the pass split: the same pressure drop over both passes, banks at last scan's gas temperatures (numbers on U.hxM) */
    tg = M.tg && M.tg.length === 12 ? M.tg : null,
    tgi = (i, d) => (tg && isFinite(tg[i]) ? tg[i] : d),
    zR = anHxZeta(I.dR),
    zS = anHxZeta(I.dS),
    dpR = m => {
      let p = 0;
      for (let i = 0; i < 4; i++) p += anHxDp(K.gR[i], m, tgi(i, I.Tg));
      const r = anHxRho(tgi(10, 376)),
        v = m / (r * K.aDR);
      return p + anHxDp(K.gE2r, m, tgi(4, 400)) + (zR * r * v * v) / 2;
    },
    dpS = m => {
      let p = 0;
      for (let i = 0; i < 3; i++) p += anHxDp(K.gF[i], m, tgi(5 + i, I.Tg));
      const r = anHxRho(tgi(11, 376)),
        v = m / (r * K.aDS);
      return p + anHxDp(K.gE3, m, tgi(8, 450)) + anHxDp(K.gE2s, m, tgi(9, 390)) + (zS * r * v * v) / 2;
    };
  let lo = 0,
    hi = mG;
  if (mG > 0.01)
    for (let i = 0; i < 24; i++) {
      const c = (lo + hi) / 2;
      if (dpR(c) > dpS(mG - c)) hi = c;
      else lo = c;
    }
  const mGR = (lo + hi) / 2,
    mGS = mG - mGR;
  /* ---- gas side ---- */
  const Rf = AN_FOUL_R;
  /* zoned walls (AN_HX.wZ): the inlet cavity and roof on the full inlet gas, then each pass's strips on that pass's local gas */
  const Z = AN_HX.wZ,
    W = AN_HX.W,
    pR = { af: W * 3.3719, dh: (4 * W * 3.3719) / (2 * (W + 3.3719)) },
    pS = { af: W * 3.0289, dh: (4 * W * 3.0289) / (2 * (W + 3.0289)) };
  let qWl = 0;
  const wz = (m, T, A, p) => {
    const r = anHxGas(M.wl, { wall: A, af: p.af, dh: p.dh }, m, T);
    qWl += r.q;
    return r.Tg;
  };
  const gWl = anHxGas(M.wl, { wall: Z.top }, mG, I.Tg);
  qWl += gWl.q;
  const gR4 = [];
  let tR = gWl.Tg;
  for (let i = 3; i >= 0; i--) {
    const z = Z.rh[3 - i];
    tR = wz(mGR, tR, (Z.perR * z[0]) / 2, pR);
    CFV.r[i] = anHxCfA(K.gR[i], mGR, tR, M.rh[i], Rf['r' + i], isFinite(M.cfMR) ? M.cfMR : 0, K.rh[i][1], isFinite(M.cfPrh) ? M.cfPrh : 1) /* last scan's reheater flow / pressure live on U.hxM, so SAVE / LOAD keeps them */;
    gR4[i] = anHxGas(M.rh[i], K.gR[i], mGR, tR, Rf['r' + i], CFV.r[i]);
    tR = wz(mGR, gR4[i].Tg, Z.perR * (z[0] / 2 + z[1]), pR);
  }
  const mWe = Math.max(0, I.mEco || 0),
    cfA = {
      e2r: anHxCfA(K.gE2r, mGR, tR, M.e2r, Rf.e2r, mWe / 2, K.e2r[1])
    };
  const gE2r = anHxGas(M.e2r, K.gE2r, mGR, tR, Rf.e2r, cfA.e2r);
  const gF = [];
  let tS = gWl.Tg;
  for (let i = 2; i >= 0; i--) {
    const z = Z.fsh[2 - i];
    tS = wz(mGS, tS, (Z.perS * z[0]) / 2, pS);
    CFV.f[i] = anHxCfA(K.gF[i], mGS, tS, M.fsh[i], Rf['f' + i], Math.max(0, I.mOut || 0), K.fsh[i][1], Math.max(1, I.Pms || I.Pd || 1));
    gF[i] = anHxGas(M.fsh[i], K.gF[i], mGS, tS, Rf['f' + i], CFV.f[i]);
    tS = wz(mGS, gF[i].Tg, Z.perS * (z[0] / 2 + z[1]), pS);
  }
  tS = wz(mGS, tS, (Z.perS * Z.e3[0]) / 2, pS);
  cfA.e3 = anHxCfA(K.gE3, mGS, tS, M.e3, Rf.e3, mWe, K.e3[1]);
  const gE3x = anHxGas(M.e3, K.gE3, mGS, tS, Rf.e3, cfA.e3),
    gE3 = { q: gE3x.q, Tg: wz(mGS, gE3x.Tg, Z.perS * (Z.e3[0] / 2 + Z.e3[1]), pS) };
  cfA.e2s = anHxCfA(K.gE2s, mGS, gE3.Tg, M.e2s, Rf.e2s, mWe / 2, K.e2s[1]);
  const gE2s = anHxGas(M.e2s, K.gE2s, mGS, gE3.Tg, Rf.e2s, cfA.e2s),
    tMix = mG > 0.01 ? (mGR * anHxCp(gE2r.Tg) * gE2r.Tg + mGS * anHxCp(gE2s.Tg) * gE2s.Tg) / (mGR * anHxCp(gE2r.Tg) + mGS * anHxCp(gE2s.Tg)) : I.Tg,
    /* 3.2.4 (JENNIE): an economizer tube leak (unit.js anTubeLeak, U.tlE) sprays the feedwater into the gas ahead of the No.1
       economizer: the water (liquid at the No.2 HP heater outlet temperature) flashes and is heated to steam at the gas temperature
       (IF97 steamH at the backpass, about 0 kg/cm2 G), and the gas gives that heat: mG cp dT = mL (h steam - h water). Energy balance,
       no fit. The bank where the tube breaks is a TRAINER SETTING (the instructor's economizer leak fault, AN_TL): the gas mixed ahead of the
       No.1 economizer is used */
    mL = Math.max(0, +I.mL || 0),
    tE1 = mL > 0 && mG > 0.01 ? Math.max(+I.Tfw > 0 ? +I.Tfw : 0, tMix - (mL * Math.max(0, steamH(0, tMix) - anHxHw(+I.Tfw || 0))) / (mG * anHxCp(tMix))) : tMix,
    /* 1.0.0-beta.14: the flashed leak water is gas from here on: the No.1 economizer carries the flue gas plus the leak */
    gE1 = anHxGas(M.e1, K.gE1, mG + mL, tE1, Rf.e1, (cfA.e1 = anHxCfA(K.gE1, mG + mL, tE1, M.e1, Rf.e1, mWe, K.e1[1])));
  /* each bank's mean gas temperature, for the next scan's pass split */
  {
    const mean = (a, b) => (a + b) / 2;
    let tIn = gWl.Tg;
    const t = [];
    for (let i = 3; i >= 0; i--) {
      t[i] = mean(tIn, gR4[i].Tg);
      tIn = gR4[i].Tg;
    }
    t[4] = mean(tIn, gE2r.Tg);
    tIn = gWl.Tg;
    for (let i = 2; i >= 0; i--) {
      t[5 + i] = mean(tIn, gF[i].Tg);
      tIn = gF[i].Tg;
    }
    t[8] = mean(tIn, gE3.Tg);
    t[9] = mean(gE3.Tg, gE2s.Tg);
    t[10] = gE2r.Tg;
    t[11] = gE2s.Tg;
    M.tg = t.map(x => (isFinite(x) ? x : I.Tg));
  }
  /* panels in the furnace: radiation / solids from the bed */
  /* beta.282 (JENNIE): the suspension coefficient grows with the square root of its density (Basu & Nag, cfb.js anBbPhiV) */
  /* beta.286: plus the gas radiation (unit.js AN_BB fgP, anBbPanF; beta.290: the gas of the lane between the panels) */
  const pf = Tm => (typeof anBbPanF === 'function' ? anBbPanF(I.Tb, Tm, I.phi || 0) : Math.sqrt(Math.max(0, I.phi || 0))),
    qP1 = K.uaP1 * pf(M.p1) * (I.Tb - M.p1),
    qP2 = K.uaP2 * pf(M.p2) * (I.Tb - M.p2);
  /* ---- steam side ---- */
  const Pd = Math.max(0, I.Pd),
    Pm = Math.max(0, isFinite(I.Pms) ? I.Pms : Pd),
    ts = steamTsat(Pd),
    hg = anHxHs(Pd, ts),
    w1 = Math.max(0, I.w1 || 0),
    w2 = Math.max(0, I.w2 || 0),
    mOut = Math.max(0, I.mOut || 0) /* steam leaving the boiler (FT-MS1031) */,
    mDr = Math.max(0, mOut - w1 - w2),
    hsp = anHxHw(isFinite(I.Tsp) ? I.Tsp : 170),
    hsr = anHxHw(isFinite(I.Tsr) ? I.Tsr : isFinite(I.Tsp) ? I.Tsp : 170) /* beta.374: RH spray, BFWP discharge (PD-017 FW-1-016) */;
  const sWl = anHxSide(M.wl, mDr, K.wl[1], Pd, hg, false),
    sP1 = anHxPanSide(M.p1, mDr, Pd, sWl.h, AN_PAN_SIDE.p1);
  const mix = (m, h, w) => (m + w > 0.5 && isFinite(h) ? (m * h + w * hsp) / (m + w) : h);
  const hD1 = mix(mDr, sP1.h, w1),
    m2 = mDr + w1,
    sP2 = anHxPanSide(M.p2, m2, Pd, hD1, AN_PAN_SIDE.p2),
    hD2 = mix(m2, sP2.h, w2),
    sF = [];
  let hF = hD2;
  for (let i = 0; i < 3; i++) {
    sF[i] = anHxSide(M.fsh[i], mOut, K.fsh[i][1], Pm + ((2 - i) * (Pd - Pm)) / 3, hF, false, CFV.f[i]);
    if (isFinite(sF[i].h)) hF = sF[i].h;
  }
  /* reheater: cold reheat + RH spray at its inlet */
  const Prh = Math.max(0, I.Prh || 0),
    wrh = Math.max(0, I.wrh || 0),
    mcr = Math.max(0, I.mRh || 0),
    /* AOI 2026-12-24 (whole-cycle heat residual, tools/model/heat-parts.cjs): the steam into the reheater is the HP exhaust at ITS state, the
       cold reheat temperature Tcr at the cold reheat pressure Pcr; the line to the reheater is adiabatic, the pressure it loses is a
       throttle at constant enthalpy. Before, Tcr was read at the reheater OUTLET pressure Prh: at the same temperature a lower pressure is
       a higher enthalpy, about 8 kJ/kg x 403 T/H = 1.5 MW of heat from nothing at 150 MW (boiler heat residual -1.72 -> -0.20 MW) */
    hcr = anHxHs(isFinite(I.Pcr) && I.Pcr > 0 ? I.Pcr : Prh, isFinite(I.Tcr) ? I.Tcr : steamTsat(Prh)),
    mR = mcr + wrh,
    _cfv = ((CFV.mR = M.cfMR = mcr + wrh), (CFV.Prh = M.cfPrh = Math.max(1, Prh))),
    sR = [];
  let hR = mR > 0.5 ? (mcr * hcr + wrh * hsr) / mR : hcr;
  for (let i = 0; i < 4; i++) {
    sR[i] = anHxSide(M.rh[i], mR, K.rh[i][1], Prh, hR, false, CFV.r[i]);
    if (isFinite(sR[i].h)) hR = sR[i].h;
  }
  /* economizer water */
  const mW = Math.max(0, I.mEco || 0),
    hW0 = anHxHw(isFinite(I.Tfw) ? I.Tfw : I.Tamb),
    Pe = Pd + 10,
    sE1 = anHxSide(M.e1, mW, K.e1[1], Pe, hW0, true, cfA.e1),
    h1 = isFinite(sE1.h) ? sE1.h : hW0,
    sE2r = anHxSide(M.e2r, mW / 2, K.e2r[1], Pe, h1, true, cfA.e2r),
    sE2s = anHxSide(M.e2s, mW / 2, K.e2s[1], Pe, h1, true, cfA.e2s),
    h2 = mW > 0.5 ? ((isFinite(sE2r.h) ? sE2r.h : h1) + (isFinite(sE2s.h) ? sE2s.h : h1)) / 2 : h1,
    sE3 = anHxSide(M.e3, mW, K.e3[1], Pe, h2, true, cfA.e3),
    hEco = isFinite(sE3.h) ? sE3.h : anHxHw(M.e3);
  /* ---- metal ---- */
  /* Phase 11 KANA 2026-11-29 (MEI, phase11/mei-storage-time-constants-2026-11-29.md): the metal kJ/K above are the GA masses x
     0.5 kJ/kg K, the steel cp near 150 C; at the metal temperature T the steel takes anSteelCp(T) (fw.js, Incropera Table A.1 plain
     carbon steel, 0.434 at 27 C ... 0.685 at 527 C; DESIGN-SRC material property, the same law as the heater shells: one path).
     Mk x cp(T) / 0.5: the SH and RH metal at 400 ~ 545 C holds +20 ~ +37 % */
  const up = (T, qg, qs, Mk) => Math.max(I.Tamb, T + ((qg - qs) * dt) / ((Mk * anSteelCp(T)) / 0.5));
  M.wl = up(M.wl, qWl, sWl.q, K.wl[0]);
  M.p1 = up(M.p1, qP1, sP1.q, K.p1[0]);
  M.p2 = up(M.p2, qP2, sP2.q, K.p2[0]);
  for (let i = 0; i < 3; i++) M.fsh[i] = up(M.fsh[i], gF[i].q, sF[i].q, K.fsh[i][0]);
  for (let i = 0; i < 4; i++) M.rh[i] = up(M.rh[i], gR4[i].q, sR[i].q, K.rh[i][0]);
  M.e1 = up(M.e1, gE1.q, sE1.q, K.e1[0]);
  M.e2r = up(M.e2r, gE2r.q, sE2r.q, K.e2r[0]);
  M.e2s = up(M.e2s, gE2s.q, sE2s.q, K.e2s[0]);
  M.e3 = up(M.e3, gE3.q, sE3.q, K.e3[0]);
  /* ---- outputs (numbers) ---- */
  const T = h => (isFinite(h) ? h : NaN);
  return {
    qP: qP1 + qP2 /* kW out of the bed */,
    d1: mDr + w1 > 0.5 ? anHxTs(Pd, hD1) : sP1.T /* spray 1 outlet, TICBR1130 */,
    s2: sP2.T /* SH no.2 outlet, TT-BR1140 */,
    d2: m2 + w2 > 0.5 ? anHxTs(Pd, hD2) : sP2.T /* spray 2 outlet, TICBR1150 */,
    ms: sF[2].T /* finishing SH outlet, TT-MS1004 */,
    rh: sR[3].T /* reheater outlet */,
    wl: sWl.T,
    hEco: T(hEco),
    tEco: mW > 0.5 ? anHxTw(hEco) : M.e3 /* water into the drum */,
    p1o: sP1.T /* S/H No.1 (panel 1) outlet header, TT-BR1120-1 / -2 (audit 2026-11-21 B1) */,
    e1o: sE1.T /* water leaving the No.1 economizer, TT-BR1020 (audit 2026-11-21 B1) */,
    e2o: mW > 0.5 && isFinite(sE2r.T) && isFinite(sE2s.T) ? (sE2r.T + sE2s.T) / 2 : (M.e2r + M.e2s) / 2 /* No.2 R + S, TT-BR1030 */,
    gWl: gWl.Tg,
    gRo: gE2r.Tg /* gas leaving the No.2 eco R side (TT-FG1110) */,
    gSo: gE2s.Tg /* S side (TT-FG1113) */,
    gEo: gE1.Tg /* gas to the air heater */,
    /* beta.490 (lane 3 KIRARA, P&ID PD-051 TT-FG1100 ~ 1111 at the bank boundaries): the gas leaving each backpass bank, an export of
       the same chain (no change to the run). Gas path: furnace -> wall (cyclone outlet / roof) -> R pass: RH bank 3, 2, 1, 0 -> No.2 eco
       R; S pass: finishing SH bank 2, 1, 0 -> No.3 eco -> No.2 eco S; the two passes mix (mix; e1In = after an economizer tube leak, if
       any) -> No.1 eco (e1) -> air heater. On U as U.hxO.gBank. The gas
       into a bank is the gas leaving the bank before it (into RH 3 and FSH 2: wl). */
    gBank: {
      wl: gWl.Tg,
      rh: gR4.map(g => g.Tg),
      e2r: gE2r.Tg,
      fsh: gF.map(g => g.Tg),
      e3: gE3.Tg,
      /* TT-FG1109, No.3 eco lower inlet (between its upper and lower half): the gas of the same bank solution at half the surface. One
         metal temperature M.e3 per bank, so the gas falls as (Tg - Tm) = (Tin - Tm) e^-n and the half point is the geometric mean of the
         two ends above the metal. Two halves of equal surface (the split is not in the documents found so far) */
      e3m: (tS - M.e3) * (gE3.Tg - M.e3) > 0 ? M.e3 + Math.sign(tS - M.e3) * Math.sqrt((tS - M.e3) * (gE3.Tg - M.e3)) : (tS + gE3.Tg) / 2,
      e2s: gE2s.Tg,
      mix: tMix,
      e1In: tE1,
      e1: gE1.Tg
    },
    /* the steam / water side heat of each bank, kW (an export of the same chain, no change to the run) */
    qS: {
      wl: sWl.q,
      p1: sP1.q,
      p2: sP2.q,
      fsh: sF.map(x => x.q),
      rh: sR.map(x => x.q),
      e1: sE1.q,
      e2: sE2r.q + sE2s.q,
      e3: sE3.q
    },
    gRh: tR,
    gFs: tS,
    mGR,
    mGS
  };
}
/* Phase 11 ports, KANA (YUI 2026-12-05, docs/PHASES.md gate item 3). Called once a plant step from unit.js anUnitStep0 after the drum
   law of the scan (o.svS = the SH safety valve flow of the scan, o.Tp = the in-furnace SH panel metal the bed balance used). Units of
   ports.js: T/H, kg/cm2 abs, C, kJ/kg, mm.
   store.KANA mw (t): the boiler water the drum balance integrates (plant.js: the water outside the drum AN_THERM.mo + the drum water
   AN_CYC.vw at its density) + the steam held at IF97 density: the drum steam space (31.8 m3 drum, K1AU3D-101 / -109, less its water
   U.vDr), the superheaters 75.8 m3 (FHI P2S8 Tab 2) at the mean of saturation and the SH outlet, the main steam line 16.7 m3 (unit.js
   AN_STORE note, BOM K1AU3-MM-102) at the SH outlet. E (MJ): the KANA terms of cfb.js anStoredEp (water, steel, steam, tube metal) */
const AN_KANA_V = { dr: 31.8, sh: 75.8, msl: 16.7 };
/* the steam the boiler holds, t (Phase 11 balance, YUI 2026-12-05), IF97 density: the drum steam space (the drum less its water U.vDr),
   the riser steam U.vsR (plant.js anRiserStep) at the drum pressure, the superheaters at the mean of saturation and the SH outlet, the
   main steam line at the SH outlet (U.Psn). Below saturation (a cold boiler) the vapour of the drum and risers at the water temperature.
   plant.js takes its change out of the drum water, so the boiler water + this steam moves only with the flows in and out */
function anKanaSteam(U) {
  const Pd = isFinite(U.Pd) ? Math.max(0, U.Pd) : 0,
    Psn = isFinite(U.Psn) ? Math.max(0, U.Psn) : Pd,
    ts = steamTsat(Pd),
    Tsh = U.hxO && isFinite(U.hxO.ms) ? U.hxO.ms : ts,
    vd = isFinite(U.vDr) ? Math.max(0, Math.min(AN_KANA_V.dr, U.vDr)) : 0,
    vs = isFinite(U.vsR) ? Math.max(0, U.vsR) : 0,
    rg = steamRho(Pd, ts);
  return ((AN_KANA_V.dr - vd + vs) * rg + AN_KANA_V.sh * steamRho(Psn, (ts + Tsh) / 2) + AN_KANA_V.msl * steamRho(Psn, Tsh)) / 1000;
}
function anPortsKana(U, o) {
  const A = 1.0332,
    Pd = isFinite(U.Pd) ? U.Pd : 0,
    Psn = isFinite(U.Psn) ? U.Psn : Pd,
    ts = steamTsat(Pd),
    Tsh = U.hxO && isFinite(U.hxO.ms) ? U.hxO.ms : null,
    Trh = U.hxO && isFinite(U.hxO.rh) ? U.hxO.rh : null,
    Prh = isFinite(U.Prh) ? U.Prh : 0,
    hsh = Tsh != null ? steamH(Psn, Tsh) : null,
    hg = anHxHs(Pd, ts),
    cyc = typeof AN_CYC !== 'undefined' ? AN_CYC : {},
    gx = anFgX(U.fgM);
  anPortSet(U, 'wall.T', { T: U.Tw });
  anPortSet(U, 'panel.T', { T: isFinite(o.Tp) ? o.Tp : null });
  /* the gas leaving the No.1 economizer = the air heater gas inlet (boiler.js anAphStep U.aphGi): the backpass gas + the economizer leak steam */
  anPortSet(U, 'gas.eco_out', { m: (isFinite(U.mG) ? U.mG * 3.6 : 0) + (U.tlE || 0), T: isFinite(U.aphGi) ? U.aphGi : null, cp: isFinite(U.aphGi) ? anHxCp(U.aphGi) : null, x: gx });
  anPortSet(U, 'spray.sh', { m: (U.w1s || 0) + (U.w2s || 0), x: { sh1: U.w1s || 0, sh2: U.w2s || 0 } });
  anPortSet(U, 'drum', { P: Pd + A, T: U.Tw, L: cyc.y && isFinite(cyc.y.dr) ? cyc.y.dr : null });
  anPortSet(U, 'ms.sh_out', { P: Psn + A, T: Tsh, h: hsh });
  /* the main steam that leaves the cycle: blow-off PCV-MS1001 (U.mb less the HP bypass U.mhp) and the SH safety valve at the SH outlet
     steam, the drum safety valves (U.msv less the SH one) at saturated steam */
  const mBo = Math.max(0, (U.mb || 0) - (U.mhp || 0)),
    mSs = Math.max(0, o.svS || 0),
    mDs = Math.max(0, (U.msv || 0) - mSs),
    mv = mBo + mSs + mDs;
  anPortSet(U, 'ms.vent', { m: mv, h: mv > 0 ? ((mBo + mSs) * (hsh != null ? hsh : hg) + mDs * hg) / mv : hg, x: { blowoff: mBo, svSh: mSs, svDrum: mDs } });
  anPortSet(U, 'tl.out', { m: (U.tlW || 0) + (U.tlE || 0) } /* a tube leak: its water leaves the drum balance (plant.js tlQ) into the gas */);
  anPortSet(U, 'hrh.rh_out', { T: Trh, h: Trh != null ? steamH(Prh, Trh) : null });
  /* heat ports (AOI 2026-12-24, an export of the same chain): the steam / water side heat of each backpass and in-furnace bank (hx.js qS,
     kW) and the drum loss to the room (unit.js U.qLd, kW). The water walls are q.wall (cfb.js) */
  const qS = U.hxO && U.hxO.qS;
  if (qS) {
    const sm = v => (Array.isArray(v) ? v.reduce((a, b) => a + (+b || 0), 0) : +v || 0);
    anPortSet(U, 'q.bank', { Q: Object.keys(qS).reduce((a, k) => a + sm(qS[k]), 0), x: Object.fromEntries(Object.keys(qS).map(k => [k, sm(qS[k])])) });
  }
  anPortSet(U, 'q.loss.KANA', { Q: +U.qLd || 0, x: { drum: +U.qLd || 0 } });
  /* the store */
  const rhoD = isFinite(cyc.rhoD) ? cyc.rhoD : anWaterRho(U.Tw) / 1000,
    mWat = (isFinite(AN_THERM.mo) ? AN_THERM.mo / 1000 : 0) + (isFinite(cyc.vw) ? cyc.vw * rhoD : 0),
    mStm = anKanaSteam(U);
  /* the water outside the drum and the drum water exist only once the drum balance of plant.js has run (rule 3: not written = null) */
  const wOk = isFinite(AN_THERM.mo) && isFinite(cyc.vw);
  anPortSet(U, 'store.KANA', { mw: wOk ? mWat + mStm : null, E: anStoredEp(U).KANA / 1000, x: { water: mWat, steam: mStm } });
}
