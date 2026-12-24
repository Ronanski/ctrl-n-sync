# Load-up test operator: the pressure brake on the rate error, and the sourced set points first (YUI, 2026-12-25)

## What was wrong
The Cold load-up (stage 5) went from 45 to 65 MW in about 4 plant hours. The FHI Cold curve asks 0.38 % MCR a minute
(tools/model/startup-curve.cjs RATE, 0.57 MW a minute). The plant was not the limit. The test operator held each TCS target step until:
- MSP >= the curve - 2. MSP sat at 122.9 ~ 123.0 on the flat top of the curve (125 above 40 %), right at that gate.
- The pressure had not fallen this minute (dq >= 0). A pressure noise of 0.01 stopped the step.

HIC-BM was raised only by 0.05 x (curve - MSP) - 1.0 x dP, so it barely moved. This is the same brake KANA found going down (PR 939).

## Change (tests/scenarios/phase12-cold/5-load-to-150mw.cjs)
- The target step waits on the rate error eR = dP - dPT. dPT is the rise the curve plans at its own load rate (slope of SH_P x RATE,
  0 on the flat top). The step goes while eR > -0.5 and MSP >= the curve - MSP_HAND_BAND (3, operator-values.cjs).
- HIC-BM uses the same rate error in place of dP.
- Before the hand-over, every station in AUTO is typed onto its sourced SV of tools/model/station-sv.cjs (AOI, PR 938). This is the
  operator typing the SV on the faceplate (a click in LIVE). The step is skipped while that file is not on main.

No app code, logic, tag or link changed.

## Result (save point: /mnt/project-files/phase14/cold-45mw-lineup-after-loaddown-2026-12-22.json, headless, same start as before)

| | Before | After |
|---|---|---|
| m60 | 51.7 MW, MSP 113 | 53.2 MW, MSP 123 |
| m90 | 54.1 MW | 67.7 MW |
| 65 MW reached | m240 | ~m85 |

Between m60 and m90 the load rose 0.48 MW a minute, against the curve's 0.57. Drum -48 ~ +24 mm, no trip. MSP peaked once at 128.2,
inside the curve + 3 band. The run was stopped at 67.7 MW, so the rest of the load-up is not judged here.

## Also: live roll, criteria 1.2 bypassed again when the page shows it (stage 3)
In the first live roll by clicks (x5, from save-hp-warming-m180-before-roll), the operator bypassed 1.2 TCS NORMAL once, before the roll.
The bypass of a criterion lasts only while a step asks it (CRI MONT.MD, 310SC90-795 sheet 11). Between step 1 and step 2 nothing
asked 1.2, so the bypass dropped. In the rub check the generator frequency AI is under its range (< 55 Hz), so 1.2 was not met again.
The ATS waited at step 2 while the turbine coasted to 13 rpm. The test operator now presses the 1.2 Bypass whenever the page shows it,
not only before the roll. This is the logic as drawn, so the operator does it again.
