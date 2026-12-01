# Phase 12 RIN: turbine scenarios (2026-11-30)

New test `tests/lanes/model/turbine-scenarios.cjs`. It starts from the 150 MW start and judges each case by the TCS trip logic (IBD) and by physics.

## Turbine trip (TA-1 push button)
- Main steam is cut at 1.0 s: the trip scan, then the MSV in 0.38 s (AN_TBV).
- The CVs and ICVs read shut at 1.5 s.
- No speed rise after the trip, and 52G is open.
- At 60 s the HP bypass passes 232 T/H and the LP bypass passes 235 T/H; both start at 1.5 s.
- Coast-down is 5.8 rpm/s at 20 to 30 s (PR 790).

## Shaft vibration very high (IBD TA-17)
- No.1 X at 0.21 mm alone does not trip. This is correct, because the A gate also needs ANY OTHER shaft HIGH (0.125 mm or more, TA-18).
- With No.2 X at 0.13 mm the turbine trips at 5 s (DI 3 s).
- **Bug, fixed (tcs-trip.js `tcsIbdName`):** the first-out text dropped the bearing number. It showed "NO. TURBINE SHAFT VIBRATION VERY HIGH TRIP" because the name cleaner removed every standalone number. The NO.1 to NO.4 numbers are now kept.

## Condenser vacuum very low (TA-9 input 1, AN_CD.Ptrip 0.26 ata)
- 0.25 ata for 10 s: no trip.
- 0.27 ata: trip at 1.5 s, first out "CONDENSER VACUUM VERY LOW TRIP".

## Full load rejection at 150 MW
- PLU fires.
- Peak speed is 103.0 %, under the overspeed trip (IBD TA-15: 2 out of 3 at 110.5 %). No trip.

## Probe only, not in CI (it needs a 90 MW save point)
- Rejection at 90 MW (from psd-9d21bc9 m096): peak 101.9 % at 1 s, then 3613 rpm at 60 s. The turbine stays latched.

## Not done in this PR
- Governor / stop valve test at load.
- Run-up (ATS, thermal stress) from warm and hot.
- The `cd.air` fault itself: it grows too slowly for a test (0.067 to 0.069 ata in 10 min), so the test holds the condenser pressure.
- Vibration and vacuum are held by the test, because the model has no vibration fault. These two cases test the trip path, not a cause.

## Valve tests at 150 MW (added 2026-12-01, same test file)
- CV(A) partial test refused above 75 MW (TCE222 CPL C007).
- MSV(A) partial test: MSV(A) strokes to 85.0 % and back. MW stays at 151.0 (no loss). No trip.
- CRV(A) test: ICV(A) and RSV(A) go to 0 % and both reopen. The lowest MW is 148.3 while side B carries the IP steam. No trip.
- Logic and physics were correct. Nothing in the model changed.
