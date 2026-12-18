# Phase 14: MSV full close test and CV partial test on the TCS sheets (2026-12-18, YUI)

## Ano ang binago
- `tcs.js`: the MSV FULL TEST (TCE220 LME252 FULL TEST) and the CV PARTIAL TEST (TCE222 LME253) are pressed on the CRT of the sheets (CRT AVAILABLE + PB). Each CV side follows its own position demand TCE212 MT 004 (A) / MT 012 (B) while it is in test (D.TEST), at the servo rate, until it meets the lift of the common demand again (`vt.lA` / `vt.lB`, `tcsCvLift`). The CV position read back by the TCS (`tcsVtCv`, tce-io) is that lift, so the sheet sees its CV close and goes on to the MSV.
- The load permissives are the sheets' own (TCE220 A004 CPL C003 <= 75 MW for the MSV full test; TCE222 A003 = NOT008 of CPL C007 76 / 75 MW: the CV partial test only ABOVE 76 MW, 331DM09784 page 149). The model check "CV test only <= 75 MW" was a misread and is gone. A test the sheet does not take ends after 10 s with an event log line.
- `tests/lanes/model/turbine-scenarios.cjs` section 5: the CV(A) partial test at 150 MW now runs (drawing evidence above) instead of being refused.

## Sinubok
- Save point phase14/cold-45mw-2026-12-13.json (browser): MSV(A) FULL TEST: CV(A) 26.7 -> 0 % at 0.56 %/s, MSV(A) to 0, then MSV and CV(A) back; MW 44.6 -> 34.0 -> 45.3, no trip, 120 s.
- st150 headless: CV(A) partial 73.8 -> 63.7 % and back in 32 s, MW lowest 150.7; MSV FULL TEST at 150 MW not taken by the sheet (C003) and ended with the log line.
- turbine-scenarios lane PASS (CV, MSV, CRV tests).

## Hindi pa
CRV test (TCE226) still run by tcs.js.
