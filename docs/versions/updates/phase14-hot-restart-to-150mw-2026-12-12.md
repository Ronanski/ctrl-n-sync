# Phase 14: Hot restart runs to 150 MW and back to 90 MW (2026-12-12)

After PR 840 (Hot light-off reaches the coal permit) the Hot chain stopped in stage 4. Three test operator steps were wrong (no plant
model change):

- `3-roll-sync-load.cjs`: the coal rule of the roll window used the cold metal numbers (MS 420 C, RH 395 / 425 C). It now reads the
  window the ATS shows (tcs.js criteria 1.71 / 1.72, Fig. 2 / 3). Cold: the same 380 ~ 420 / 395 ~ 425 C. Hot (HP metal 480 C):
  431 ~ 538 / 447 ~ 538 C. Before, the Hot coal was held at 5 T/H, the bed fell 596 -> 508 C and the MSP 124 -> 47 kg/cm2.
- `4-three-feeders-45mw.cjs`: synchronized at 45 MW the LP bypass PICHR1003 stays in REMOTE and the RH blow-off goes shut
  (OPERATOR_GUIDE 4.3, 3.3). Before, it was put back to AUTO SV 7.6 and the RH blow-off opened to 95 %, the cold reheat fell and
  TA-21 HP TURBINE INLET/EXHAUST STEAM DIFF. PRESS. VERY HIGH tripped the turbine at minute 7.
- `4-three-feeders-45mw.cjs`: the stage 3 coal is shared over the three feeders (before 20 % each at once: 16 -> 63 T/H in 2 min,
  MSP 137, DRUM LEVEL L.L. at minute 15). The MFT printout now names the standing causes and the last TCS trip events.

Hot chain (save hot-815, current main build):

| Stage | Before | Now |
|---|---|---|
| 3 roll, sync, 45 MW | 45 MW at 60 min, MSP 85 | 45 MW at 86 min, MSP 123 |
| 4 three feeders, burners out | turbine trip / MFT | 45 MW, MSP 125 held 30 min, coal 30 T/H |
| 5 to 150 MW, back to 90 MW | not reached | PASS: 150 MW 30 min, 90 MW 30 min, MSP -2.5 ~ +1.6, drum max 53 mm |

Open: Cold stage 3 from the Cold stage 2 save of this main (window same as before) rolled only at minute 271 (MS 486 C over the
420 C window, coal held 5 ~ 6 T/H, bed ~ 490 C) and tripped on DRUM LEVEL L.L. at minute 498. Not yet run on the code before PR 840,
so not known if it is older.
