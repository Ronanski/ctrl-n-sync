# NO-SOURCE PC read list (YUI 2026-12-18)

The 193 open NO-SOURCE marks of src (tools/check/no-source.cjs on 2026-12-18 after batch 6; the 21 HMI page notes are counted apart as NOT SHOWN), grouped by the document that would give the value, so YUA can read them in one go when the PC is on. Line numbers are of branch claude/project-thread-a5852b commit c9bf9f1 and move with edits: search the quoted text. Groups J, K and M are not document reads.

Update (batch 8, 2026-12-19): the LP heater normal water level was in the project files (D1-037, mei-lph-flash-reads): group C 7 -> 4, open values 166. The seal pot (B, unit.js:1974) has its box elevations in C-0-002 but not the tap heights: still open. Every other group was searched in the project-file reads (tcs-backup, tcs-design-values, KANA / AOI / SUZU / RIN / NANA / MEI / YUI / YUA): they say NOT IN DOCS, so A ~ I need the PC.

Update (batch 7, same day): groups J (line-up), K (trainer settings) and M (definitions) are decided by the team and no longer counted; open values 169. The doc-read groups A ~ I are unchanged.


## A. Valve data sheets and MOV / actuator sheets (Cv, characteristic curve, stroke time, limit switches) (28)

Document(s) to read: Valve sheets E2-0-123 (all control valves), Limitorque MOV sheets, damper data in the HMT / Cheng Chen manuals, SMC airlock sheets

- `src/analog/engine/model/cooling.js:38` : / (opening)^4, flow area = opening^2 (NO-SOURCE: no valve data in the repository); closed = no flow.
- `src/analog/engine/model/cooling.js:170` : little area at a small opening; NO-SOURCE: no valve curve in the repository) */
- `src/analog/engine/model/cooling.js:514` : no flow on the drawings); the flow follows the travel (NO-SOURCE: the shape of the MOV) */
- `src/analog/engine/plant.js:71` : point fell. Feedwater flow loops (FICFW) take at most 5 s (NO-SOURCE for the exact time: the valve stroke is not in the docs) */
- `src/analog/engine/plant.js:301` : physics-settled start (src 'settled start'), their gain by the range rule below (NO-SOURCE: no valve Cv / damper curve in docs). */
- `src/analog/engine/plant.js:898` : instrument list; the generic range rule). Straight between the points (NO-SOURCE: no damper curve or Cv in the HMT manual).
- `src/analog/engine/plant.js:923` : /* the gain of an anchored loop is limited so that MV 0 ... 100 % keeps the PV inside the range of the instrument (NO-SOURCE:
- `src/analog/engine/source.js:146` : header PISB1052 0.4 kg/cm2 at 150 MW): MV-SB1001 shut = no steam to the reducing station. The stroke curve of the MOV is NO-SOURCE:
- `src/analog/engine/unit.js:1338` : The split between the tubes and the bypass by opening: bypass hydraulics NO-SOURCE */
- `src/analog/engine/unit.js:1773` : The split by opening is that of the heaters (anHtrPath, bypass hydraulics NO-SOURCE); the polisher and the bypass both shut = no
- `src/analog/engine/unit.js:2294` : header and the gland desuperheater spray (MV of TICAS1017). The TCV-CD1124 spray capacity is NO-SOURCE (no valve data in the repo).
- `src/analog/engine/unit.js:2311` : sprA: 1000 /* kg/h TCV-CD1124 full open, NO-SOURCE */,
- `src/analog/engine/unit.js:2437` : 1500 for a 6-inch gate, NO-SOURCE: it only matters near its closed seat) */
- `src/analog/engine/unit.js:3590` : starts it (the lances start retracted). NO-SOURCE: the header pressure drop under the flow (PCV-SB1053 has no Cv in the docs);
- `src/analog/engine/unit.js:5099` : (bypass 10 %, NO-SOURCE: the MV-MS1392 line size on PD-011 gives no flow; its closing time 6 s is Limitorque 1/21 ~ 21/21), and the pressure at the MSV inlet that the ATS reads (tcs.js tcsSteam): it f
- `src/analog/engine/boiler.js:320` : Each blower gives flow by its inlet damper (FCV-FA1055-A1 / B1, ABC-014 FICFA1055A / B MV; linear, NO-SOURCE), 26.3 T/H at 42.8 %.
- `src/analog/engine/boiler.js:1044` : open = seal deflated (< 5 bar). Stroke 2 s, seal inflation 1 s: NO-SOURCE (O&M 2.8 only gives the 5 s fault timer:
- `src/analog/engine/boiler.js:1048` : O.0259 -> I.0200 ~ I.020F), stroke 3 s NO-SOURCE.
- `src/analog/engine/boiler.js:1199` : 4.2.1). NO-SOURCE: valve stroke 2 s, seal 1 s, vessel pressure while conveying 2.0 kg/cm2 (L5-2 gives only the end of conveying,
- `src/analog/engine/boiler.js:1364` : switch (the I/O list gives these two inputs no Logic column): they go to the CRT only. Travel time NO-SOURCE (no data sheet of the
- `src/analog/engine/turbine.js:661` : (Equipment List p2): kept as that flow x opening x hot reheat pressure / 150 MW reheat pressure, NO-SOURCE (was U.rhb 0.42 x m0) */
- `src/analog/engine/turbine.js:688` : valve here takes the full limit (the slowest the sheet allows), NO-SOURCE for the actual commissioning time */
- `src/analog/engine/compile-step.js:450` : stroke in seconds (NO-SOURCE unit; a time constant per the curve title: close fast when the pressure is at or under the set
- `src/digital/parts/03b-sim.js:693` : 13 s. MV-AS1397 and MV-TS1400 are not in the valve list of the drawing (PDF p 3, 33 items): they keep 10 s (NO-SOURCE) */
- `src/world/plantsw.js:127` : points are NO-SOURCE: no limit switch setting in the docs searched; the names say fully closed / fully opened) */
- `src/analog/engine/unit.js:2898` : airlock RK 2-8 (the adjustable range) without the set point, and the SMC IL-201 sheet none: 3.5 is used for them too (NO-SOURCE
- `src/analog/engine/unit.js:2905` : XV-FW1111-1 / XV-FW1121-1 have an airlock (SMC VSA 3-way): they stay in place (3.5, NO-SOURCE set point).
- `src/analog/engine/unit.js:3109` : "SPRING RETURN PNEUMATIC ACTUATOR SR200 ON VP LUG DN450". Spring pressures NO-SOURCE (as spr above) */

## B. Piping isometrics / line list (volumes, lengths, elevations, duct sizes) (21)

Document(s) to read: Piping isometrics K1AU3-MM-23xx, line list, P&ID line sizes, duct drawings, CW isometrics

- `src/analog/engine/model/cooling.js:200` : after the water box (the discharge line to the siphon pit: NO-SOURCE). Its opening at the design point is DERIVED: the opening
- `src/analog/engine/model/cooling.js:205` : c.kup = (Ph - dpF - PN) / (Qt * Qt); /* header -> node N (pipes, NO-SOURCE elevation lumped in) */
- `src/analog/engine/model/cooling.js:419` : is left out (NO-SOURCE line loss). This gives about 7.9 kg/cm2 with 2 MWP on recirculation;
- `src/analog/engine/model/cooling.js:427` : the static head of the tank (AN_MU_ETP 2.0 kg/cm2, CW isometrics) at 0.003 m/s (NO-SOURCE), primes the closed loop at the first opening of V-CW1001 (NO-SOURCE volume).
- `src/analog/engine/model/cooling.js:469` : etPrime: 0.4 /* m of tank level that the priming of the closed loop takes (NO-SOURCE) */,
- `src/analog/engine/model/cooling.js:470` : etPrimeT: 120 /* s (NO-SOURCE) */,
- `src/analog/engine/model/cooling.js:475` : tauH: 1 /* s, the header pressure: a full water line answers at once (NO-SOURCE number). DITL-112 gives the first pump only TR25 3 s to clear M.2506 before the AUTO pumps start (Mina F21) */,
- `src/analog/engine/model/cooling.js:546` : from the tank (K.etPrime m of tank level over K.etPrimeT s, NO-SOURCE: the loop volume is not in the repository); then the level stays */
- `src/analog/engine/model/cooling.js:584` : temperature  one node for the water of the loop, 180,000 kJ/K (about 43 m3, NO-SOURCE: the loop volume is not in the repository;
- `src/analog/engine/unit.js:1974` : the dense bed, the loop seal chamber head is left out: both NO-SOURCE (no seal pot elevations in the documents).
- `src/analog/engine/unit.js:2029` : /* tap (1) = the furnace pressure PT-FG1085 (AI0132), see the tag list above; the head between the return point and that tap is NO-SOURCE */
- `src/analog/engine/unit.js:2307` : shut) is NO-SOURCE: pipe wall conduction k A / L (8" S40) gives ~0.02 W/K per 10 m, so the coupling depends on where TT-AS1017
- `src/analog/engine/unit.js:2320` : G17: 0.0433 /* kW/K, NO-SOURCE (see above) */,
- `src/analog/engine/unit.js:2554` : constant enthalpy, HB case 1 mix of main steam and cold reheat), out the same flow; metal and loss of the header as the gland pipe (Mc17 / UA17, NO-SOURCE). TEGS1003 (LP inlet) is
- `src/analog/engine/unit.js:2555` : the header steam: the loss of the line to the LP glands is not in the docs (NO-SOURCE), none. */
- `src/analog/engine/unit.js:4865` : AN_BI.dp0 1,630. The taps are taken at the top of the dense bed and at the furnace roof: their heights are NO-SOURCE (P&ID gives
- `src/analog/engine/fw.js:1140` : The loss of the line between the pump and the valve is not modelled (NO-SOURCE; at start-up flows it is small). */
- `src/world/plantsw.js:573` : The suction line loss is not modelled (its size and routing are NO-SOURCE; the KSB rated suction 6.00 kg/cm2 g, 997274702 p2, is
- `src/analog/engine/turbine.js:870` : NO-SOURCE: the warming line size (its flow), the warm-up lag tauH 300 s and the cooling lag tauC 1800 s, the rest-value scaling */
- `src/analog/engine/boiler.js:539` : velocity pressure at the damper at the MCR gas qd = 17.5 mmH2O (NO-SOURCE: 20 m/s duct at 0.86 kg/m3; damper and duct size not
- `src/analog/engine/unit.js:2560` : (the spray only with the feed valve open: TICAS1017); no steam: the line cools to the room (300 s, NO-SOURCE) */

## C. Heater and exchanger data sheets (tube layout, normal water level, plate gap, strainer) (4)

Document(s) to read: LP heater data sheets (MEI; the normal water level below the shell CL, as K1AU3-D1-0-036 gives for the HP heaters), plate heat exchanger sheet, strainer sheet, FHI heater O&M L15

- `src/analog/engine/fw.js:647` : are not taken off (NO-SOURCE: the tube layout was not read) */
- `src/analog/engine/unit.js:1380` : stainless -> 0.088 m3 x 7,900 kg/m3 x 0.5 kJ/kg K = 348 kJ/K; gap and plate thickness NO-SOURCE, the usual values of a
- `src/analog/engine/unit.js:1444` : area   screen open area / pipe area 3 (NO-SOURCE: the usual minimum of a basket / Y strainer), so on the pipe velocity
- `src/analog/engine/unit.js:1711` : lag 120 s on the tube outlet (NO-SOURCE, as AN_HP: the tube metal and water box). NO-SOURCE: no pipe heat loss to the deaerator. DESIGN-SRC: FHI heater O&M L15-5 ~ 7,

## D. Turbine and generator (MHPS TG manuals, ABB exciter commissioning record, generator protection settings) (26)

Document(s) to read: MHPS TG operation / maintenance manuals (casing expansion, LP hood windage, bearing loss, gland PI and clearances, oil pump coast-down), ABB UNITROL 6080 commissioning record (te, set point rate), generator saturation curve, protection relay setting sheets

- `src/analog/engine/tcs.js:660` : /* shell expansion (HP side), mm: 3 mm at about 180 C (page 20 question 2 > 3 mm after the 1800 rpm soak; IBD TD-4 3 mm ON / 2.5 OFF; the linear law is NO-SOURCE) */
- `src/analog/engine/tcs.js:727` : (NO-SOURCE law, limits 80 / 52 C sourced, ambient 30 C: with the spray about 56 C at 3600 rpm with no load, about 49 C at the initial load 4.5 MW, about 58 C on load: under the 80 C of 1.12) */
- `src/analog/engine/tcs.js:731` : /* 3.2.0-beta.38: the hood spray FVCD1904 in AUTO sprays below 15 % load (22.5 MW, IBD TC-35) and takes 70 % of the windage heat (NO-SOURCE share; the spray itself is sourced: FV-CD1904 full open belo
- `src/analog/engine/tcs.js:739` : is wet steam at the condenser pressure). NO-SOURCE blend: from the windage value at 7.5 MW to the saturation at 22.5 MW (15 % load,
- `src/analog/engine/tcs.js:982` : pressures follow with a lag of 1.5 s (NO-SOURCE), so a stopped running pump lets the header fall and the standby in AUTO start. */
- `src/analog/engine/tcs.js:1194` : 0.125 (IBD TA-18). (Was a bell of 0.03 mm x 250 r/min.) Without oil + 60 C (NO-SOURCE) x speed / 3600 (no
- `src/analog/engine/turbine.js:438` : friction goes with the speed, not the load). NO-SOURCE: the MHPS turbine bearing loss itself (not in the TG manuals, YUA) */
- `src/analog/engine/unit.js:366` : lost in vacDn s when they stop (1 min, NO-SOURCE: no vacuum decay curve in the docs). The turbine cannot be rolled below 90 %; a
- `src/analog/engine/unit.js:2213` : point is not on a DCS / TCS sheet read yet); PI gains NO-SOURCE; the glands take K sqrt(P^2 - Pc^2) (labyrinth), K from the NOR case
- `src/analog/engine/unit.js:2218` : atmosphere (orifice CdA 0.00072 m2, NO-SOURCE: 610 kg/h into full vacuum, the gland clearances are not in the docs),
- `src/analog/engine/unit.js:2219` : the vacuum breaker MV-AV1391 (DITL-56, CdA 0.0195 m2 = an 8-inch valve, NO-SOURCE size); out: the ejectors as
- `src/analog/engine/unit.js:2246` : gKp: 60 /* % per kg/cm2, NO-SOURCE */,
- `src/analog/engine/unit.js:2247` : gTi: 15 /* s, NO-SOURCE */,
- `src/analog/engine/unit.js:3387` : At rest all go to the ambient. Lag 600 s (NO-SOURCE: the thermal time of the winding is not in the docs).
- `src/analog/engine/unit.js:3399` : friction and windage 875 kW x (speed / 3600)^3 (the split of bearing friction and windage is not in the docs: NO-SOURCE form).
- `src/analog/engine/unit.js:3448` : Before: the turbine side lumped all the losses (AN_TB lo + kq, the HB loss) and tripped P lagged 10 s behind it (tauMW, NO-SOURCE).
- `src/analog/engine/tcs-gen.js:12` : curve is not in the docs: NO-SOURCE, linear). Brushless exciter fed by the UNITROL 6080 (GEE-2015-0152 p.7): exciter field no load
- `src/analog/engine/tcs-gen.js:16` : as-set values are NO-SOURCE unless a commissioning record confirms them (the E33 site pages are blank, LM-GEE-2015-0152 R0 is the
- `src/analog/engine/tcs-gen.js:25` : (reactive compensation, the grid is a stiff 1.0 pu bus here, NO-SOURCE), the PSS2B (proposed PSSEnable 0), the limiters.
- `src/analog/engine/tcs-gen.js:26` : NO-SOURCE: the exciter time constant (te: "Project related, N.A." in the same report), the AVR set point rate during a raise /
- `src/analog/engine/tcs-gen.js:32` : The grid: rated 60 Hz and the 230 kV bus at 1.0 pu (nominal, GAE-2013-0136 R2 / TR 2310 K1AU3E1-0003). NO-SOURCE: the speed pulse
- `src/analog/engine/tcs-gen.js:40` : te: 0.4 /* s, NO-SOURCE */,
- `src/analog/engine/tcs-gen.js:44` : vrr: 0.01 /* pu/s, NO-SOURCE */,
- `src/analog/engine/tcs-sheets.js:59` : model state (r87, r59g, r40a / b, r46a / b, r51, r50, r78, r60) are not fed: NO-SOURCE */
- `src/analog/engine/elec.js:210` : sheet's timers) are NO-SOURCE / not drawn: the contact here is the pick-up. Not fed (no state in the model): 87G, 59GN, 40 zones 1 / 2,
- `src/analog/engine/gen-panel.js:18` : The TURBINE RESET also resets them, as before (NO-SOURCE, kept: the panel reset is not on every page yet).

## E. Motor, pump and blower data sheets (running temperatures, time constants, blower curves) (24)

Document(s) to read: Motor test reports / data sheets (IDF, BFWP, CWP, ACWP), KSB pump sheets, FA blower curve and silencer data, bearing loss curves

- `src/analog/engine/unit.js:1467` : NO-SOURCE: 0.30 pu is the usual value of a 6.6 kV 4-pole motor of 300 kW (the range 0.25 ~ 0.35 of the PC read, general motor
- `src/analog/engine/unit.js:1470` : motor of this class (0.75^2 = 0.5625 = fixed / copper -> fixed = 0.5625 / 1.5625 = 0.36); NO-SOURCE: the 75 % maximum, the usual
- `src/analog/engine/unit.js:2657` : running      bearing to 55 C (NO-SOURCE) with a 30 min time constant, winding to 85 C (NO-SOURCE) with 15 min; vibration 1.8 mm/s (pumps)
- `src/analog/engine/unit.js:2658` : / 2.2 mm/s (IDF) (NO-SOURCE; the alarm list gives limits only) at once;
- `src/analog/engine/unit.js:2660` : each element +0 ~ 2.5 C / +0 ~ 0.3 mm/s of its own (NO-SOURCE) so that two elements are not one number.
- `src/analog/engine/unit.js:2673` : motor and fan bearings 1 ~ 4, windings U / V / W, vibration 1 ~ 4; the same NO-SOURCE running values as the IDF (no design or
- `src/analog/engine/unit.js:2681` : (forced oil, KSB LOS: the running value Tb stays NO-SOURCE; KSB "List of measuring points" PR73686-00D: pump bearing alarm
- `src/analog/engine/unit.js:2682` : >= 90 C, DITL-23B > 100 C), winding U / V / W from the closed cooling water (AN_MT.cw below), vibration x1 / x2 (NO-SOURCE 1.8 mm/s;
- `src/analog/engine/unit.js:2704` : fnIdfI); time constant tauW (NO-SOURCE).
- `src/analog/engine/unit.js:2709` : NO-SOURCE. */
- `src/analog/engine/unit.js:2727` : 450 L/min x ACW flow / 1500 m3/h (the same share rule as the turbine oil cooler, NO-SOURCE: the branch flow is not
- `src/analog/engine/unit.js:2728` : measured), at least 2 % (a closed loop still moves a little by convection, NO-SOURCE) and at most 250 C;
- `src/analog/engine/unit.js:2729` : I = the BFWP current of the model (U.fwI0 / fwI1); time constant tauW (NO-SOURCE).
- `src/analog/engine/unit.js:2743` : heat      13.65 kW while the pump runs (the design duty, NO-SOURCE: no curve of the bearing loss);
- `src/analog/engine/unit.js:2748` : bearings  the RTD = the oil leaving the bearing = the return (NO-SOURCE: the metal above the drain oil is not in the docs), +0.5 C
- `src/analog/engine/unit.js:2749` : per element so that two elements are not one number; time constant tauB (the reservoir, NO-SOURCE);
- `src/analog/engine/model/cooling.js:106` : bRamp: 5 /* s, NO-SOURCE: Y / delta change-over of the SWBP */,
- `src/analog/engine/model/cooling.js:390` : : 0; /* floor 40 % of the rated 50.87 kW at low flow: NO-SOURCE */
- `src/analog/engine/model/cooling.js:844` : stopped (NO-SOURCE: the metal mass is not in the spec).
- `src/analog/engine/model/cooling.js:847` : temperature for both (NO-SOURCE: the shell / shaft split of the 3 kg/s is not in the spec); the inlet is TT-CW1156. LT-BH1750 bottom ash silo T-1090: Phase 11 (SUZU 2026-11-27, was a fixed 15.8 %, NO-
- `src/analog/engine/boiler.js:236` : ); /* screw pump: up to speed in about 1 s (NO-SOURCE) */
- `src/analog/engine/boiler.js:776` : SOVs open is NO-SOURCE: the open vent takes it all (the header is at about 3300 mmH2O, the silencer at the atmosphere) */
- `src/analog/engine/boiler.js:781` : that share through, the silencer vents that share (linear, NO-SOURCE) */
- `src/analog/engine/boiler.js:812` : atmosphere is NO-SOURCE; a centrifugal blower takes more flow there, not less, so no current drop is made up) */

## F. Compressed air (compressor / dryer data, consumption list) (9)

Document(s) to read: Air compressor and dryer O&M (TRE60-600kW), plant air consumption list

- `src/analog/engine/unit.js:2833` : use          the consumption at the set pressure (NO-SOURCE: IA 1200, PA 1500 m3/h, as 3.2.0-beta.68) through fixed openings: proportional to the
- `src/analog/engine/unit.js:2837` : flow 176 kW = 1500 m3/h at the PA ratio 600 kW / 85 m3/min (NO-SOURCE ratio, the IA compressor power is not in the docs);
- `src/analog/engine/unit.js:2839` : capacity (NO-SOURCE); 100 % = PA 600 kW (TRE60-600kW), IA 176 kW (above);
- `src/analog/engine/unit.js:2841` : 3 x 69.9 A for 10 s (NO-SOURCE: the current limit of the soft starter), IA 532 % x 286 A for 3 s (NO-SOURCE: the time);
- `src/analog/engine/unit.js:2843` : unit header  the tank pressure less 0.2 kg/cm2 at the design use (NO-SOURCE), with the use squared;
- `src/analog/engine/unit.js:2844` : dryer outlet the tank pressure plus 0.15 kg/cm2 at the design use (NO-SOURCE), with the flow squared; flow over the dryers in
- `src/analog/engine/unit.js:2853` : fU: 0.5 /* NO-SOURCE: the share of unit 1 in the use (unit 1, unit 2, utility area; no consumption list in the docs) */,
- `src/analog/engine/unit.js:2854` : Kx: 1500 /* free air m3/h at 1 kg/cm2 difference, V-PA0013 6" fully open (NO-SOURCE) */,
- `src/analog/engine/unit.js:3261` : /* the unit 1 header: through its isolation valve (V-IA1101 / V-PA1087); closed = the unit users bleed it down (NO-SOURCE: 60 s) */

## G. FHI boiler / CFB design (refractory, circulation, desuperheater) (17)

Document(s) to read: FHI design manual parts 2 ~ 5 (refractory k and cp, cyclone lining area, circulation rate, seal pot elevations, DSH data sheet), FHI study files

- `src/analog/engine/cfb.js:29` : the char is not added: no design char reactivity (NO-SOURCE on that term only; it could only make tauC longer).
- `src/analog/engine/cfb.js:65` : NO-SOURCE, the lining area and film coefficient are not in the documents). Flue gas cp 1.15 kJ/kg K (textbook), coal ash 6.82 % (T3).
- `src/analog/engine/cfb.js:72` : - gas film h 0.1 kW/m2 K (NO-SOURCE, textbook dusty gas at 800 C, convection + radiation 50 ~ 200 W/m2 K): hA 120 kW/K.
- `src/analog/engine/cfb.js:96` : With 2 (NO-SOURCE) the model bed fell 828 -> 775 C at 90 MW and coal / pressure swung 48 ~ 56.5 T/H, 121.1 ~ 123.4 kg/cm2 every
- `src/analog/engine/cfb.js:140` : - cp 1.0 kJ/kg K (NO-SOURCE, textbook refractory; cp NOT IN DOCS for any product, the same as mRef / mCy).
- `src/analog/engine/cfb.js:144` : - Hot-face centre to back centre: 175 mm at k 1.5 (NO-SOURCE: the k of CAST XL 110 T is NOT IN DOCS; an insulating castable conducts
- `src/analog/engine/cfb.js:261` : The bed is the FHI P2S7 Tab 3 silica sand + ash (the ash has no design cp, NO-SOURCE: quartz is taken for the whole bed). The cp was
- `src/analog/engine/cfb.js:430` : Out: the four screw coolers, 2 T/H at normal, 4 T/H at 5 rpm (BAC E130122B): 0.8 T/H per rpm. The fan flow that fluidizes: NO-SOURCE, full
- `src/analog/engine/cfb.js:434` : NO-SOURCE: the circulation rate is not in the documents. */
- `src/analog/engine/unit.js:26` : 387.62). The FA blower path and the casing inleakage are left out (NO-SOURCE). The furnace pressure is where the ID fan flow
- `src/analog/engine/unit.js:98` : NO-SOURCE: the desuperheater nozzle DP (no DSH data sheet in the docs) is taken as 0, so the steam pressure at each spray point is
- `src/analog/engine/unit.js:355` : coal-dependent, set at commissioning). 350 and the straight line between are NO-SOURCE inside that bound. */
- `src/analog/engine/unit.js:4585` : source (NO-SOURCE); before, each kept its own value of the old screen table. In Cold the bed is at the ambient, so ABC-027 SI0122
- `src/analog/engine/plant.js:633` : replacing the lag term ks 10 mm per kg/cm2 / tauS 60 s (NO-SOURCE). The water walls and the evaporator panels carry a mixture of water
- `src/analog/engine/plant.js:647` : 0.0125 / 0.0135 (Moody chart at Re about 1e6), entrance 0.5 and bends 1.2 of the downcomers (Crane TP-410). NO-SOURCE: the riser
- `src/analog/engine/boiler.js:891` : all loads: the change with flow is NO-SOURCE.
- `src/analog/engine/hx.js:384` : no fit. The bank where the tube breaks is not known (NO-SOURCE): the gas mixed ahead of the No.1 economizer is used */

## H. Packages: limestone, sand, ash, ESP, sootblowers (vendor O&M and PLC programs) (24)

Document(s) to read: Limestone / sand / bottom ash / fly ash O&M (L5, L6, L13, L19, JAT 130225-OMM-01), PLC program backups, switch data sheets

- `src/analog/engine/boiler.js:218` : anLmStart(U); /* limestone: at rest, the vessels keep the start content (NO-SOURCE) */
- `src/analog/engine/boiler.js:1051` : OUT3 = enabled AND I.0169) at 30 % of the dispensing vessel: NO-SOURCE (the probe heights are not in the O&M).
- `src/analog/engine/boiler.js:1062` : 0.05 per T/H of limestone: NO-SOURCE (between the DITL-LS230 LOW 0.5 and the O&M 2.5 blockage 1.5 bar; design
- `src/analog/engine/boiler.js:1063` : back pressure 1020 mmAq at the boiler). Time constants 1 s (vent), 4 s (equalising), 3 s (conveying): NO-SOURCE.
- `src/analog/engine/boiler.js:1093` : 0.6; /* NO-SOURCE: the dispensing vessel above its LSL at the 150 MW start (19.PNG: feeding STOP, no filling) */
- `src/analog/engine/boiler.js:1293` : NO-SOURCE (O&M L6 JAT 130225-OMM-01 p 4 ~ 10 searched 2026-11-11: charging ends at the high level or the charging time, not printed;
- `src/analog/engine/boiler.js:1298` : supply pressure, not at the unit header under full plant use (U.paPU 6.8, whose 0.2 drop is NO-SOURCE); decided by SEULGI 2026-11-04
- `src/analog/engine/pkg.js:10` : (NO-SOURCE): one exchange per engine scan here. */
- `src/analog/engine/pkg.js:149` : TRs, screen ranges only). Not in the documents (NO-SOURCE, no value): the fan / heater REMOTE and AUTO, DCS CONTROL, the vibrator
- `src/analog/engine/pkg.js:326` : time, the pressurized / transported fail times and the delay t, which are not in the documents read (NO-SOURCE), and the silo level
- `src/analog/engine/pkg.js:483` : hopper is open (ED p82 ~ 86, the interlock contact ED p27): the tank cycle has no times (NO-SOURCE), so no run value */
- `src/world/plantsw.js:11` : (NO-SOURCE: no switch data sheet in the docs searched). */
- `src/world/plantsw.js:40` : the burner's regulator. Dead band 0.2 kg/cm2 (NO-SOURCE) */
- `src/world/plantsw.js:59` : 2 C / 0.5 mm/s (NO-SOURCE) */
- `src/world/plantsw.js:67` : NO-SOURCE). DITL-21B rows 27 / 28 (machine instances #B ~ #D for coolers B ~ D) FS-CW1060-x1 / x2 "BOTTOM ASH SCREW COOLER ...
- `src/world/plantsw.js:68` : COOLING WATER FLOW LOW" = the flow of the closed cooling loop below 150 m3/h (10 % of the 1,500 m3/h design: NO-SOURCE, the
- `src/world/plantsw.js:274` : command is on (DITL-BA63 outputs VIBRATING SCREEN-A / -B ON COMMAND); the delay of the motor contact is NO-SOURCE (none) */
- `src/analog/engine/model/cooling.js:586` : room temperature 30 C (NO-SOURCE) in 30 min; the bottom ash cooler outlets TT-CW1060 = the supply + 1 C while an
- `src/analog/engine/model/cooling.js:587` : ACWP runs (NO-SOURCE, the ash heat is not modelled).
- `src/analog/engine/model/cooling.js:853` : NO-SOURCE (no bulk density of the bottom ash in L6 / L13 / the DITL logic). The level of the start state is the state */
- `src/analog/engine/unit.js:3604` : PT-SB1042 (I/O list STN102 AI0549 / AI0550, 0 ~ 16) is the header pressure (at most 16). NO-SOURCE: the steps of the lance (one
- `src/analog/engine/unit.js:3622` : (IAPWS-IF97 region 2). With steam in the header (above Pon 0.5 kg/cm2, NO-SOURCE: the transmitter zero band) the drains go to that
- `src/analog/engine/unit.js:3625` : temperature). NO-SOURCE: tauH, tauC (the warm-up and the cooling of the drain
- `src/analog/engine/unit.js:3211` : /* the control location of the local panel is not a DCS signal (D1-0-059 Modbus flag "Control Location", NO-SOURCE): in

## I. Fuel and water chemistry (6)

Document(s) to read: Diesel supply specification (C / H analysis), chemical dosing / water chemistry manual (operating PO4)

- `src/analog/engine/cfb.js:467` : Diesel oil: C 86.5, H 13.5 % (NO-SOURCE in the plant documents: the diesel analysis is not in them; textbook light fuel oil).
- `src/analog/engine/cfb.js:477` : o = { C: 0.865, H: 0.135 } /* diesel, textbook (NO-SOURCE in the plant documents) */,
- `src/analog/engine/boiler.js:1455` : NO-SOURCE, the diesel analysis is not in the docs). */
- `src/analog/engine/unit.js:1101` : /* 3.2.3 SOHEE: the dosing pumps A in service, B standby, agitator stopped (one pump each, NO-SOURCE: the duty count); the chemistry at its target */
- `src/analog/engine/unit.js:3505` : pH 9.08, 7.6 uS/cm (NO-SOURCE: the operating PO4 is not in the design documents).
- `src/analog/engine/unit.js:3758` : if (!isFinite(U.chC)) U.chC = 1; /* the start state: the water of the cycle at its target (NO-SOURCE: a start state) */

## J. Duty choices of the 150 MW line-up (which pump runs, which stands by): an operations line-up, not a design value (9)

Document(s) to read: Plant operations line-up (shift log or operator); no design document

- `src/world/ditl150.js:7` : released (a duty without a design document says NO-SOURCE; the line-up only makes the start state, src/data/st150.txt keeps it);
- `src/world/ditl150.js:22` : [/\bPAF\s*LUB\.?\s*OIL PUMP\s*A\b|\bLOP-?A\b.*PAF/, 0, 1, 'LOP-A (PAF) spare on standby, R A (NO-SOURCE: which pump is the duty)'],
- `src/world/ditl150.js:23` : [/\bPAF\s*LUB\.?\s*OIL PUMP\s*B\b|\bLOP-?B\b.*PAF/, 1, 0, 'LOP-B (PAF) running, R M (NO-SOURCE: which pump is the duty)'],
- `src/world/ditl150.js:43` : [/\bMWP\s*[AC]\b/, 1, 0, 'MWP-A / C running (NO-SOURCE: the duty of the make-up pumps)'],
- `src/world/ditl150.js:61` : and dryer A in service, B and C standby (NO-SOURCE: the duty count of the compressors and dryers) */
- `src/world/ditl150.js:62` : [/(INSTRUMENT|PLANT) AIR COMPRESSOR\s*-?\s*A\b/, 1, 0, 'compressor A running (NO-SOURCE: duty)'],
- `src/world/ditl150.js:63` : [/(INSTRUMENT|PLANT) AIR DRYER\s*-?\s*A\b/, 1, 0, 'dryer A running (NO-SOURCE: duty)'],
- `src/world/ditl150.js:92` : [/POLISHER.*(INLET|OUTLET).*MOV/, 0, 'MVCD1007 / MVCD1008 shut: condensate polisher bypassed (FCVCD1121 open) (NO-SOURCE: polisher in or out at load)'],
- `src/analog/engine/unit.js:1285` : 2 x 750 T/H; C standby = closed, NO-SOURCE which one stands by);

## K. Trainer settings (fault rates and sizes of the instructor faults, not plant values): no document will give these (11)

Document(s) to read: none: scenario settings of the instructor faults

- `src/analog/engine/boiler.js:695` : The plugging adds to that loss: +1 x dp every 30 min (NO-SOURCE trainer rate), up to +3 x. The same gas then needs a deeper ID
- `src/analog/engine/boiler.js:703` : 126.2 C diluted with the air in at 46 C: (132.8 + 0.0782 x 46) / 1.0782 = 126.5 C (CALC). The fault adds +1 x the design leak every 30 min (NO-SOURCE trainer
- `src/analog/engine/unit.js:2474` : vacuum. The in-leakage orifice (25.5 kg/h design, ED 066 p6) opens: x2 every 10 min (NO-SOURCE trainer rate) up to x64
- `src/analog/engine/unit.js:2475` : (about 1,600 kg/h, NO-SOURCE). The ejectors take more air only at a higher condenser pressure (their curves), so the back
- `src/analog/engine/unit.js:2914` : The hole: one opening of 10 mm (NO-SOURCE, a trainer setting: a small leak, about 11 T/H at 150 MW, that the plant can run with).
- `src/analog/engine/unit.js:2922` : const AN_TL = { d: 0.01 /* m, NO-SOURCE */, dpE: 3.5 /* kg/cm2 at MCR, FHI T3 */, mcr: 460, t2: 600 /* s, NO-SOURCE */, tw: 0.006 /* m, NO-SOURCE */, odW: 0.0635, odE: 0.0572 };
- `src/analog/engine/unit.js:2925` : (NO-SOURCE, a trainer setting: headless 150 MW, the leak 11 T/H, 22 after 10 min, 44 after 20 min, 78 at 28 min when the feedwater, 627 T/H against a transmitter span of 550, overfills the drum to +27
- `src/analog/engine/unit.js:2927` : C-12), economizer 57.2 mm OD (Eco 2, E-7 / E-10); wall thickness 6 mm (NO-SOURCE): water wall bore 51.5 mm, 2 ends = 53 x the 10 mm
- `src/analog/engine/unit.js:2934` : 9 H r + m, LHV = HHV - 589.3 x water. At 40 % (NO-SOURCE, a trainer setting: at 42 % the 150 MW coal is 100 T/H, the feeder MV high limit 83.3 % of ABC-004A, and the logic puts the masters to MANUAL):
- `src/analog/engine/unit.js:3297` : 59.5 Hz, reached at 0.1 Hz/s (a unit lost elsewhere; NO-SOURCE trainer setting, the Philippine Grid Code normal band is 59.7 ~ 60.3 Hz),
- `src/world/world.js:1646` : performance coal, FHI P2S7 Tab 2, rises to 40 %, NO-SOURCE trainer setting: rain on the coal yard). No DITL contact: the DCS has no

## L. Others (read at fix time: a model choice, a start state or a gate) (7)

Document(s) to read: see each line

- `src/analog/engine/plant.js:329` : linear up to the CEP capacity 520 T/H, NO-SOURCE above the valve sheet point, see 3.2.3-beta.25 below), make-up 14 % = the 25 T/H that leaves the drum (1.8 T/H per %), the deaerator
- `src/analog/engine/plant.js:1312` : its flow through the valve as it stands with the start-up time of the machine, 5 s (NO-SOURCE), not with the lag of the loop
- `src/analog/engine/source.js:121` : pressure, NO-SOURCE for its slope: the real limit is a little higher, never above the design capacity 281 / 460 T/H at 40 C).
- `src/analog/engine/source.js:138` : /* loop 11, bypass desuperheaters: the outlet temperature needs steam through the bypass (full from 3 % of the MCR flow, NO-SOURCE; the L21 sheets give the minimum cases of the valves, 62 T/H HP / 27 
- `src/analog/engine/unit.js:2953` : The spreads (Phase 11 AOI 2026-11-28, Rule 0): both 0, NO-SOURCE (the old values had no design source and are
- `src/analog/engine/unit.js:2957` : and the speed loop time are NO-SOURCE */
- `src/analog/engine/unit.js:3084` : (NO-SOURCE) */

## M. Definitions of the word NO-SOURCE (not values) (4)

Document(s) to read: none

- `src/analog/engine/boiler.js:3` : anUnitStep: one line each). Every number has its source here and in docs/versions/v3.2.1/DIESEL_OIL_PLANT_MODEL.md; NO-SOURCE =
- `src/analog/engine/model/cooling.js:7` : Every number has its source; the ones with none are NO-SOURCE (docs/versions/v3.2.1/CW_PLANT_MODEL.md lists them).
- `src/analog/engine/source.js:14` : Numbers marked NO-SOURCE are not in the documents searched (user 2026-11-11: no ASSUMED). */
- `src/analog/engine/pkg.js:5` : section 4, ESP O&M L19-1. No program backup of a package was opened; a step the documents do not give is NO-SOURCE and not made up.

## Physics check (YUI 2026-12-19, team ask: derive what first principles can)

Each open mark of groups A, B and E was checked against the three physics routes the team named. None can be closed without a number that is not in the repo or the project files:

- **Valve Cv from design flow and dP (group A, 28):** a Cv needs the design flow, the dP across the valve at that flow AND the opening at that point (or the valve size and type for the Crane TP-410 K of a fully open valve, the method of cooling.js 90 / 199 / 614). The open marks lack the size or the type (e.g. MV-AS1391 "6-inch gate" and V-PA0013 6" have no P&ID read of size and type in the repo), or they are stroke times and characteristic curves, which are vendor data, not physics.
- **Pipe dP from geometry and flow (group B, 21):** Darcy with the Moody f is already used where a line is drawn (plant.js 647, cooling.js 90). The open marks lack the line length, size or elevation (isometrics and the line list are on the PC).
- **Pump / motor power from flow x head / efficiency (group E, 24):** the shaft power is already rho g Q H / eta from the pump curves where the curve is in the repo (cooling.js SWP / SWBP, fw.js BFWP). The open marks are running temperatures, thermal time constants, low-flow power floors and current limits: they need the machine's thermal mass, its curve below the minimum flow, or a setting, none of which follows from a balance.
- Done by physics on 2026-12-19: the LP heater water surface (shell chord, D1-037) and the cyclone lining gas film (convection + WSGG radiation, the law of the upper furnace).
