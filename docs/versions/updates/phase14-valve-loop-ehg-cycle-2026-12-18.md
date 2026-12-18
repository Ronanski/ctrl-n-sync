# Phase 14: TCS valve loop at the EHG cycle, MSV partial test on the sheets (2026-12-18, YUI)

## Ano ang binago
- `turbine.js tbServo`: the CV / ICV servo (U.vRate 10 %/s toward the sheet demands TCE206 ADD 010, TCE214 MT 003 / 013) is one function. `anTbFlow` runs it only for the time the sheets have not run yet (`tb.svT`); the servo state is `tb.cv`, `anUnitStep0` stays the one writer of `U.gv`.
- `unit.js anTbSub`: between the 30 ms scans of the EHG sheets (`tcs-sheets.js tcsShSlow`, before each TCE064 scan) the servo moves and PT-ST1001 (U.pist) follows the steam flow of the new CV area (`tbMsFlow`, the same law as the step, at the step's inlet state). Only the transmitter the TCS reads moves within the step; U.ms, power and pressures stay the step's. `anTbAv` = the CV area of the step (moved out of the step, one code).
- `tcs.js`: MSV(A) / (B) PARTIAL CLOSE TEST through the sheets: CRT `TCE220.vtA/vtB` CRT AVAILABLE + PARTIAL TEST; the MSV follows TCE210 / TCE211 MT 003 DEMAND while D.TEST; cancel through the CRT CANCEL.

## Bakit
TCE206 PRESS COMPENSATE (LME237, on in any valve test) has a loop gain of about 4 % per kg/cm2 of first stage pressure. With the plant at 0.5 s steps the CV moved 10 %/s x 0.5 s = 5 % per sample and the loop chattered: flow demand 89 <-> 122 %, MW 146 <-> 151 every second. The real EHG controller runs every 30 ms. No made-up lag (the HP volume is not in the docs).

## Sinubok (save point: 150 MW start state st150, headless)
- MSV(A) partial: 100 -> 85.0 % -> 100 % in 72 s, no trip; MW lowest 150.7 from 151.0 (before 145.7). Second by second: first stage 95.4 ~ 95.5, flow demand steady, no swing.
- tests/tce/msv-test-dcs.cjs PASS. Static checks: no-fit, one-path, u-const, no-snapshot, no-source PASS.
- Start-up from the pre-roll save point (roll, sync, load up): see PR.

## Hindi pa
MSV full close, CV, CRV tests still run by tcs.js (next slice).
