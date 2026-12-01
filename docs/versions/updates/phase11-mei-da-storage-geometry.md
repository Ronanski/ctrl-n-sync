# Phase 11 MEI: deaerator storage tank level rate from its geometry (2026-12-01)

NANA's finding: on the 150 -> 130 MW step (tests/scenarios/phase12-fw.cjs step --plant) LICCD1104 rose to 197 mm (PH 200).

## Checked
- Condensate flow law (plant.js anDaQ): pump curve KSB Q43495D + line + LCV-CD1104 Copes-Vulcan sheet E2-0-123 item 14
  (Cv vs lift, ISA liquid sizing); it closes both sheet conditions (COND 1 364.9 / 362.6 T/H, COND 2 36.1 / 36.0). Right, no change.
- Deaerator water storage (AN_CYC.kgmm.da): WRONG FORM. It was 3.3 x 13.14 x 0.909 = 39.4 kg/mm at every level, the full
  diameter as if the normal level were the tank centre line, no heads.

## Changed (physics form only; no tuning, no alarm)
- kgmm.da(L): the water surface of the horizontal tank at the level, as the drum: K2MC2G-001 Rev 3 ID 3.30 m, shell 13.04 m,
  2:1 semi-elliptical heads (cylinder 111.5 + heads 9.41 = 120.9 m3 = the printed volume), NWL = CL + 924 mm (as-built
  GL+33224 / CL GL+32300). Surface 38.6 m2 at NWL, 33.9 at +197 mm, 45.6 at -500 mm; density at the deaerator temperature.
- The level integrator passes its level (AN_CYC.rate('da', q.y)).

## Result (same scenario, before / after)
- Before: DA 52 .. 197 mm, hotwell to -34 mm.
- After: DA 50 .. 204 mm (peak at about 21 min, above PH 200 for about 3 min), hotwell to -26 mm.
- The scenario's PLANT check now FAILS by 4 mm. Per its own rule that is a finding of the plant, not a reason to change the
  check: with the as-built tank the level loop as drawn (P 60, I 165 s, span 3430 mm) lets the level pass PH on this step.
  Tuning and the alarm are not touched.
