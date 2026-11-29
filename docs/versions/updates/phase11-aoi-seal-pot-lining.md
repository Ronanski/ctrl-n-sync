# Phase 11 AOI: the seal pot, standpipe and return leg lining as a slow store (2026-11-29)

- What: `src/analog/engine/cfb.js` has a new `AN_SP` lump: the refractory lining of the two seal pots with their standpipes and the two return legs. It has two layers, like the cyclone lining (`AN_FG`): a hot face `U.Tsp` (77.9 MJ/K) and a back `U.TspB` (62.9 MJ/K). The `unit.js` bed balance pays `qSP = 4.52 kW/K x min(1, phi) x (Tb - Tsp)`, and the hot face conducts to the back at 2.07 kW/K. There is no loss term because the back is insulated (the same choice as AN_FG), so steady states do not change. `anStoredE` counts both layers. `U.bbQ.br` is now all heat from the bed to the linings (lower furnace + seal pot), and `U.bbQ.sp` is the seal pot part.
- Why: the model had no lump for these linings (MEI mei-refractory-mass-geometry-2026-11-29.md item 3). They hold the circulating solids on the way back to the bed.
- Source:
  - Volumes READ from the K1AU3-C-0-007 as-built bills (YUA yua-refractory-layers-c0007-2026-11-29.md): sheet 06.01, one seal pot + standpipe (CAST 50 A 10.760, CAST XL 110 T 17.690, FLOW LF 50 A 1.760 m3), and sheet 07.01, one return leg (CAST 50 A 2.990, CAST XL 110 T 8.900 m3, SDB 60 bricks, mortar 0.250 MT). With two of each, the castables come to 84.20 m3; the 13-thermal-masses A6 total is 86.82 m3.
  - The lining is 150 mm CAST 50 A + 200 mm CAST XL 110 T = 350 mm. Hot-face area = 84.20 / 0.35 = 241 m2 (CALC; the geometry check gives about 246 m2).
  - Densities: CAST 50 A is 2.30 t/m3, from FHI training L05 Refractory p50-51 (Calderys TDS). FLOW LF 50 A and SDB 60 have no density in the docs (NOT IN DOCS), so they are taken at 2.30 (ASSUMED).
  - CAST XL 110 T density is NOT IN DOCS. The back mass is bracketed by the A6 total, 107.9 ~ 173.6 t, less the hot face 77.9 t: 30.0 ~ 95.7 t. The centre, 62.9 t, is used.
  - cp 1.0 kJ/kg K (NO-SOURCE, textbook, as mRef / mCy).
  - The solids film of 300 W/m2 K and the castable k of 1.5 W/m K are the same values as uaBR. The k of CAST XL 110 T is NOT IN DOCS, so 1.5 is used; this is the upper bound.
  - Time constants: hot face 4.8 h, back 8.4 h.
- Effect: none at steady state (the lump settles at the bed temperature). It adds storage only on a bed temperature change, and mostly in a Cold start, when about 141 t of lining has to be heated by the solids once they circulate.
- Tested (headless, this change vs its base d34e54c7 side by side):
  - 150 MW hold for 20 min: MW 151.00 / 151.00, Pms 126.60 / 126.60, bed 881.00 / 881.01 C, furnace exit 857.49 / 857.50 C.
  - Sweep leg D (60 -> 45 MW from sp60 of main 57f6332): 12 PASS / 9 FAIL / 1 not judged on both sides; the two judge tables are the same line for line.
- Not tested: legs A ~ C, the Cold start.
