# Phase 11: sweep in four parallel legs + 150 MW re-settle (2026-11-28, phase thread)

## 1. Four legs from save points
- `tools/accept/part1.cjs` now has four legs:
  - A: 150 -> 120 MW, cut on the ramp
  - B: 120 MW -> the 90 MW hold
  - C: 90 -> 60 MW, cut on the ramp
  - D: 60 MW -> the 45 MW hold
- Each save point is the app's own save plus the tool's leg state: stage, minutes done, the scripted operator.
- `tools/accept/sweep-legs.cjs <html> <save dir> <out dir> [make]`:
  - With `make`: one full run that writes sp120 / sp90 / sp60 / sp45. Do this after any model change.
  - Without it: runs the four legs in parallel, then joins and judges them.
- Check on main 1b21225: the four legs joined gave the same count on every curve as the one full run (4/22, 288 samples).
  - The full run takes 70 min.
  - The legs take 16 / 16 / 11 / 27 min, so a parallel round takes about 27 min.

## 2. st150 re-settle on main 6140527
- It carries SUZU 750, RIN 751, NANA 752, KANA 753 (SH tap shares) and AOI 755.
- Settled 30 min with no init. Result: MW 151.0, Pms 126.6 kg/cm2, MSF 459 T/H, flat over the last 10 min, no trip.

## Not tested
- The new save points on this start are being made now. The sweep count comes in the phase thread's next report.
