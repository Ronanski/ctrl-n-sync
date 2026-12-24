# Unit trip test: the 4 old failures, the ID fan feed-forward, and the test in Checks (KANA, 2026-12-25)

Save point: every scenario starts at "Start at 150 MW" (`AN.plantLoad150`, the app's own start). No older save is used.

## Why Checks did not show the failures
- `tests/regress/unit_trip.js` was in no lane: `tests/lanes/*.txt` and `checks.yml` did not list it. It had failed the same 4 checks on `main` for a long time.
- Now three lane tests run it, two scenarios each, so the parts of Checks share the time:
  - `tests/lanes/boiler/unit-trip-turbine.cjs` runs tt and mft.
  - `tests/lanes/boiler/unit-trip-feed.cjs` runs bfwp and hh.
  - `tests/lanes/boiler/unit-trip-fans.cjs` runs idf and paf.

## Failure 4 (paf: O2 0 % after the MFT): LOGIC, a bug in the app, fixed
- **Drawing:** ABC-008 (FHI, FURNACE PRESSURE CONTROL) feeds the ID fan forward from the air demands:
  - SI0187 = (FICFA1071.MV x PA FAN RUNNING M.3302 + FICFA1081.MV x SA FAN RUNNING M.3303) / 2;
  - through LN50 / LN51 it reaches the hydraulic coupling and damper loops (A, B).
  - Each loop is drawn as MV = PID + (MV - FF) + FF: a velocity-form PID whose output tracks MV - FF.
- **Bug:** the app read the tracking value MV - FF with the FF of the same scan, so the FF cancelled exactly (MV(n) = MV(n-1) + dPID).
  - When the PAF stopped, SI0187 fell from 39.1 to 18.5, but the ID fan did not move with it.
  - The furnace went to -347 mmH2O, past L.L. -267 (PSLL-FG1085 ~ 1087, plantsw.js).
  - DITL-03D then gave IDF STOP COMMAND (MFT + furnace pressure L.L.), and DITL-25A / 26A / 27A stopped all three fans. With no air, O2 went to 0.
- **Fix:** `plant.js` SUB uses the FF of the last scan for the tracking value, so MV(n) = [MV(n-1) - FF(n-1)] + dPID + FF(n).
  - `compile-step.js` marks the SUB (`velMv`).
  - Four loops use this form: ABC-008 PICFG108 and PICFG108A, ABC-005 AICFG10571, and ABC-034 TICAS1017.
  - At steady load the FF does not change, so nothing moves.
- **Result:** after the PAF stops, the ID fan steps down with the feed-forward (51 -> 14 %). The furnace dips only to -202, with no L.L. and no fan trip. The real DITL MFT (PRIMARY AIR FLOW L.L.) still comes. O2 is 20.9 % after the MFT.

## Failure 1 (tt: M.2001 for 1 s at the turbine trip): PHYSICS right, the check had no source
- The stop valves shut in about 0.4 s. The HP bypass PCV-MS1020 trip-opens on its solenoid in its full stroke time, 2 s (vendor sheet K1AU3-D1-0-043 R0 p11: "< 2 s").
- During that stroke the boiler outlet flow FT-MS1031 dips to 31 T/H. M.2001 (ABC-001C, < 46 T/H, no delay) is 1 for 1.0 s.
- The old check said "never in the first 60 s", which no document gives.
- **New check:** no M.2001 from the end of the vendor stroke (2 s) to 60 s. The time inside the stroke is printed.

## Failures 2 and 3 (mft: pressure 122.4, not below P0 - 10; main steam 558 C, not below 548): DRAWING right, the numbers had no source
- **ABC-050 (FHI sheet 47):**
  - M.0708 = I.000F MFT AND M.3103 CYCLONE OUTLET GAS TEMP. > 535 C (DITL-03H-63). This gives the HP bypass an MV LOW LIMIT PICMS1006.MLD of 12 % (else 0 %).
  - M.0706 = M.0708 AND PICMS1006.MV <= MLD. This gives BU-CMD M.0705 with RB-MV SI0164 = MLD.
  - So the bypass is held at 12 % while the cyclone is hot. This is the least cooling steam through the SH / RH.
- **Flow at 12 %:** at 12 % lift, PCV-MS1020 passes 3.3 % of its Cv 215 (vendor curve), about 8 ~ 11 T/H. The blow-off reseats under its SV.
  - The bed still gives heat, so the pressure falls slowly (133.9 at 60 s, 122.4 at 400 s).
  - With about 10 T/H through the SH and purge air through a bed near 800 C, the steam takes the gas temperature (558 C).
  - The alarm list gives TE-MS1004 H 548 / HH 555 as warnings to the operator. These are not limits the plant keeps by itself. No document gives the main steam temperature after an MFT.
- **New checks:**
  - the 12 % hold, by the drawing (M.3103, M.0708, M.0706, M.0705, MV 12 %);
  - the pressure falls from its peak after the trip;
  - the boiler outlet flow is at least the vendor-curve flow of the bypass at its lift (the 6 % of `tests/lanes/model/bypass-valves.cjs`). Result: 10.6 >= 7.5 T/H.
- Removed: "P0 - 10 in 400 s" and "below H 548". Neither had a source, and both ask the bypass to open past the hold of the drawing.

## Tests run (local, this branch build)
- unit_trip: tt ALL PASS, mft ALL PASS, paf ALL PASS, idf ALL PASS, bfwp ALL PASS, hh ALL PASS.
- furnace-draft.cjs PASS (problems 0), pid-auto.cjs PASS (36 PASS, floor 36), moc PASS (842 items).
- Not run: the full lanes (CI runs them), and load ramps with the ID fan feed-forward (Checks has them in the model lanes).

## Also
- `sched.js`: `AN.vlv` / `AN.vlvW` (the bypass valve data and law) for the test.
