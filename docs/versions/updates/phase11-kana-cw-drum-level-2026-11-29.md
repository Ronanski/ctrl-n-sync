# Phase 11 KANA: the drum storage counts the drum water at the level read (2026-11-29)

- Bug (a), found on the S10 cold start run after PR 770: at the first boil (about 100 C, 45 min) the live storage U.Cw fell
  1094 -> 923 (-16 %). anCwOf took the riser steam volume U.vsR out of the riser water, but the drum water was the fixed 9.8 m3 of
  NWL. The water that the riser steam pushes out of the risers does not leave the boiler: it goes up into the drum (that is the swell
  the level transmitter reads, plant.js q.sw) and stays at saturation until the level control or the blowdown drains it.
- `src/analog/engine/plant.js`: new `anDrumWaterV(L)`, the water volume in the drum at the level L (mm from NWL):
  9.8 m3 below NWL (30.7 % of 31.8 m3, K1AU3D-101 / -109) + the volume between NWL and L from the same drum geometry as
  AN_CYC.kgmm.dr (K1AU3D-101 R 824.2 mm, shell 12,481 mm, hemispherical heads; K1AU3D-109 NWL 254 mm below the centreline). CALC:
  circular segment x shell + one spherical cap for the two heads. The drum block writes `AN_UNIT.vDr` at the level read
  (q.y - q.sw, swell included). Values: -500 mm 1.38 m3, NWL 9.80, +100 mm 11.99, +500 mm 20.96.
- `src/analog/engine/unit.js` anCwOf: drum water = U.vDr (9.8 m3 when the drum block has not run yet).

## Tested (headless, built page)
- S10 "four burners in service" (PC save), 2 h, main (PR 770) vs this change, Cw:
  - 0 min 1104 vs 1092 (the cold fill level reads below NWL);
  - 30 min 1095 vs 1102 (the water swells as it heats, the level rises);
  - 45 min, first boil: 923 vs 979 (the swell above the drum top is not counted: water above the drum is carry-over, not drum water);
  - 60 min 949 vs 1088; 120 min 1040 vs 1126.
- 150 MW 20-min hold: Cw 1024.7 both, drum 142.88 kg/cm2, MST 541.1, spray 18.4, level read about NWL (vDr 9.8). No change at load.
- Guards pass: no-snapshot, no-fit, one-path, u-const. tests/lanes/qa/tcs-curves.cjs pass.

## Found on the same run (not changed here)
- S10 with no operator: the start-up burner oil goes to 0 at about 45 ~ 47 min (bed 453 -> 226 C at 60 min) at the first boil.
  The cause read on the run is in the KANA project file (kana-fig2-cold-start-2026-11-29.md). With the oil off, a 6 h run from S10
  cannot be put against FHI Fig 2 (the firing of Fig 2 rises to 15 % load by 6 h). That comparison needs the start-up scenario with
  the operator steps (Phase 12), not the plant model alone.

## Not tested
- FHI Fig 2 SH outlet pressure by the hour (reason above).
- This is a model change, so remake the save points.
