# Phase 12 KANA: 52G trip to house load, the MFT at 200 s and the drum level (2026-11-29)

Item from the coordinator, from YUI's trip test (tests/scenarios/phase12-trips.cjs gen --plant, PR 788): after the 52G trip the drum
level fell 0 -> -190 mm and the unit tripped (MFT) at 200 s.

## What the run showed (headless, main 0dda1c4, values from 40 s to 200 s after the trip)
- Steam out: the HP bypass PCV-MS1020 218 ~ 234 T/H (PICMS1006 MV 89 ~ 99 %) plus the blow-off PCV-MS1001 about 228 T/H fully open
  (PICMS1002 SV 115). Both are right against the vendor Cv law (turbine.js AN_VLV, rin-valve-reads.md: MS1020 case 1 141.7 t/h at
  62 % Cv gives 228 T/H full; MS1001 case 1 184 t/h at 83 % Cv gives 226). Finding (b).
- The MFT at 200 s was NOT the drum level. TCS TA-20 tripped the turbine at 198 s (HP TURBINE EXHAUST STEAM TEMP. VERY HIGH, 2/3 of
  TE-ST1003 >= 420 C), and the TURBINE TRIP gave the MFT. With the CVs shut at house load (ms 0) the HP exhaust is the HP bypass
  outlet: it went 372 -> 420 C because the bypass spray was 0 (U.whps 0) while TICMS1022 was in AUTO at MV 37 ~ 83 %.
- The spray was 0 because the spray block valve XV-FW1061 (DITL-79) was in MANUAL and shut on the 150 MW start (AUTO MODE SELECTED
  0, FULLY CLOSED 1). XV-CD1114 (DITL-66, LP bypass) was the same.

## Changed
1. `tools/steady150/init/bypass-spray-auto.js` (new, for the next re-settle of st150 by the phase thread): XV-FW1061 and XV-CD1114 in
   AUTO. P&ID R5 PD-017 / PD-016 draw both NORMAL OPEN (SUZU lineup read 2026-11-28) and their DITL opens them in AUTO on the spray
   demand (row 6, TIC MV > 2 %). At 150 MW the TIC is held at MV 0, so the block valve stays shut (checked: 20 s after the init,
   FULLY CLOSED 1, spray 0, 151 MW). st150 is not committed here (phase thread rule).
2. `src/analog/engine/plant.js` AN_THERM / anThermMass: the water outside the drum by its own temperature. Before, one volume of
   147 m3 (hydro test) took the density of the drum saturation water. That counted the economizer (subcooled) and the riser steam
   (already the swell q.sw) as saturated water, so an 11 kg/cm2 pressure fall shrank the level by 208 mm. Now (FHI P2S8 Tab 2 water
   weights, DOC):
   - loop: furnace 74,477 + evaporator 13,994 kg, saturated at U.Tw, less the riser steam of the level state (q.vr0);
   - economizer 55,379 kg, at the metal-weighted mean of its four bank metal temperatures (hx.js U.hxM, AN_HX kJ/K; DERIVED).
   AN_THERM.mo (kg) is read by tools/accept/part1.cjs (drum.mo) and tools/model/sweep-judge.cjs (the storage rate).

## Tested
- 52G trip, the init applied (headless): the turbine no longer trips. The CRH stays 378 C, the HP bypass spray is 17 ~ 33 T/H.
- But the drum level now reaches the -254 mm L.L. at 150 s (MFT, first out DRUM LEVEL L.L.). At house load the turbine takes no
  extraction, so the feedwater after the HP heaters falls 245 -> 174 C in 150 s. NANA checked this: it fits the heater law. The
  economizer then holds 3.4 t more water. FICFW1007 PV lags SV by 30 ~ 80 T/H. NANA (phase11/fw/nana-fwf-psd-and-52g-2026-11-29.md):
  the pump is not the limit (BFWP-A 557 m3/h, PT-FW1011 163 kg/cm2 > 155 M.3210, so BFWP-B correctly stays on standby). The lag is
  FICFW1007 as drawn (ABC-010 face: P 200 %, I 75 s, span 550: about 2.2 % MV a minute at a 30 T/H error). Finding (b): with the coal
  runback to 24 T/H (riser steam shrink), the colder feed (economizer shrink) and the loop as drawn, the level reaches L.L.
- Guards pass: no-snapshot, no-fit, one-path, u-const. tests/lanes/model/ports.cjs pass.
- 150 MW 20-min hold (built page, main b9ed8a3 + this change): steady. MW 151, Pd 142.89, Pms 126.58, MST 541.1, RHT 538.4 ~ 538.5, SH
  spray 15.9 T/H, bed 882 C, no drift. Steady flows do not depend on the water outside the drum.
- Sweep (4 legs from the psd-9d21bc9 save points): running; the result goes on the PR.

## Not tested
- st150 with the init (phase thread re-settles). The save points must be remade (model change).
