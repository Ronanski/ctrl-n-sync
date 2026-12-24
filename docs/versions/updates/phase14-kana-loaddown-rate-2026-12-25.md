# Load-down below 60 MW: test operator aims for the pressure fall that Fig 5 plans (KANA, 2026-12-25)

## Problem
From 60 to 45 MW, the load-down ran at 0.1 ~ 0.2 MW a minute. FHI P2S7 Fig 5 asks for 0.43 ~ 0.56 MW a minute.

## Parts of the 10 ~ 15 min answer to a coal cut
Measured with a step test at 54 MW: HIC-BM -2 % (coal -2.65 T/H, -7.5 %), against the same save run with no step, read every 30 s.
- **Char in the bed: not slow.** Coal burnt follows coal fed within 1 min. The char store is 0.066 t, a burn time of about 11 s.
  - That is below the 0.5 ~ 3 % of the bed that CFB textbooks give (the cfb.js header cites it), so the char store is if anything too fast. For AOI, information only.
- **Bed solids and lower refractory: about 7 ~ 8 min to 63 %.** The bed falls 13.7 °C of about 21 °C in 10 min. Cb is 236 MJ/K.
- **Heat to the water walls: about 6 min to 63 %.**
- **Water and steel storage:** with the MW held by the turbine, the pressure keeps falling. It reaches 0.9 kg/cm2 a minute after 20 min.
- **The test operator: this was the limit.**
  - Below 60 MW, on the governor reference, the MW follows the pressure.
  - Fig 5 drops the pressure 26 kg/cm2 between 40 % and 30 % load, about 1 kg/cm2 a minute at its own rate.
  - The operator's HIC-BM rule braked every pressure fall (-1.0 dP a minute), so the pressure fell only about 0.3 kg/cm2 a minute. The TCS step then waited on it.

## Change (stage 6 operator only)
- The brake now works on the rate error: dP minus the pressure fall that the curve plans at its own load rate. That planned fall is the slope of SH_P.down times SC.rateDownPct.
- The TCS step waits on the same rate error. No number per load.
- Two other forms were tried first and gave no gain (0.14 ~ 0.16 MW a minute): braking toward the fall of the target steps, and cutting HIC-BM with each load step.

## Result (from the 60 MW save phase14/hot-loaddown-60mw-2026-12-24.json, build main + 929 + 930)
- 60 → 45 MW in 40 min (about 0.38 MW a minute, was 0.15). No trip. Drum -23 ~ +24 mm.
- 45 MW 30 min hold: PASS, no station out of its mode. MSP 94.6 ~ 105.6 against the curve's 100: wider than the old 101 ~ 105, because the operator now stops a faster fall.
