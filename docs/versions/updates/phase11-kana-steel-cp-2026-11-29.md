# Phase 11 KANA: steel cp at the metal temperature, tube banks and drum steel (2026-11-29)

Source of the item: MEI, /mnt/project-files/phase11/mei-storage-time-constants-2026-11-29.md. The tube metal and the drum steel used
0.5 kJ/kg K, the steel cp near 150 C. At the operating temperatures steel is 0.54 ~ 0.69.

- `src/analog/engine/hx.js` anHxStep, the metal update: each bank's kJ/K (GA K1AU3A-201 masses x 0.5) is now x anSteelCp(T) / 0.5
  at the metal temperature T. anSteelCp is the fw.js function: Incropera & DeWitt Table A.1, plain carbon steel, 0.434 at 27 C,
  0.487 at 127, 0.559 at 327, 0.685 at 527 C. DESIGN-SRC material property, and the same law as the heater shells (one path).
  SH and RH metal at 400 ~ 545 C now holds +20 ~ +37 %.
- `src/analog/engine/unit.js` anCwOf: the steel at saturation (410.7 t, GA rows) takes anSteelCp(Tw). The unused AN_CW.cSt is
  deleted. Steel part, CALC: 150 MW +47.8, 45 MW +40.3, 100 C -20.2, 30 C -47.7 (0.554 MW units).

## Tested (headless, built page)
- 150 MW 20-min hold: steady. MST 541.0, RHT 538.3 ~ 538.4, SH spray 18.4 T/H, drum 142.9 kg/cm2, panels 61.8 MW; no drift.
  The cp change only moves transients: steady heat flows do not depend on cp.
- Sweep leg D (sp60 of main 57f6332 -> 45 MW), main bda3a25 vs this change: curves PASS 13 -> 14.
  - Cold reheat flow FAIL -> PASS (102/109 -> 114/114 minutes).
  - Main steam pressure at the turbine is still FAIL (passed minutes 21/109 -> 3/114). Its worst point is the same (119.9 -> 120.3
    vs 99), the sliding pressure not reached at low load (SUZU, row (b)).
  - The two runs are 109 and 114 minutes long, so the minute counts are not one to one.
- Guards pass: no-snapshot, no-fit, one-path, u-const. tests/regress/hx_values.js pass.

## Not tested
- Legs A ~ C. This is a model change, so the save points must be remade (phase thread, next re-settle).
- The bed cp (0.84 vs about 1.15 at 879 C, the same MEI file) is cfb.js / unit.js bed, AOI. Not in this PR.
