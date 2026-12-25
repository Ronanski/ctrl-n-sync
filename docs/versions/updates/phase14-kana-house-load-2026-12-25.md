# House load test in the running world; elec desk test back (KANA, 2026-12-25)

- `tests/regress/elec_desk.js` (elec.js in Node) crashed: its mock unit had no electrical state `U.el` (the app's unit always has it,
  unit.js AN_UNIT.el / anUnitStart `{ l52: true }`). Given. Two of its house-load checks were from before Phase 14 (2026-12-13): the turbine
  target is now the return of `anElecStep` (the unit step writes U.tcsT, one path), and DCS CONTROL MODE ON (I.0082) is dropped by the TCS
  sheet TCE180 itself, which a desk test cannot run. The first check reads the return now; the second moved to a world test. ALL PASS, into
  the lanes.
- New `tests/lanes/gen/house-load.cjs`: from the "At 150 MW" save the instructor opens 52L1 (GCB 2310); after 30 s: house load, export 0,
  ABC input I.0937 = 1, turbine target = house load (15.25 MW), I.0082 = 0 from TCE180. ALL PASS, 53 s.
- `tests/regress/tcs_gen_desk.js` (tcs-gen.js in Node, 310SD03-743 G-4 / G-1B): the auto and manual synchronizing sat at exactly 3600 rpm.
  The model closes 52G at the advance-angle crossing (since PR 607), which needs a slip; at 0 slip the phase never turns. The desk has no
  turbine for the ASD's raise / lower pulses to move, so it now runs at 3601.2 rpm (0.02 Hz, inside the ASD window 0.1 Hz and the 25 window
  0.15 Hz). ALL PASS, into the lanes.
- `tests/regress/tcs_ibd_b3_desk.js`: loads the CV lift of turbine.js (tbCvLift, AN_CV, tbFg, AN_TBV) that tcs-trip.js now reads. ALL PASS,
  into the lanes. `tcs_ibd_desk.js` stays listed: tcs-sheets.js alone needs more and more of the engine; to be rebuilt on world.cjs.
- Guard `tests/lanes/qa/test-orphans.cjs` tightened: a file name without its extension counts only as a path (`./lib`, `regress/why`), not
  as a bare quoted word. Before, the word "why" in a comment counted `tests/regress/why.js` as run. 8 more files found: feedwater.js PASS (into
  the lanes); infocard.js and why.js fail (causes on the list); tests.js runs in sim-tests.yml; the scenario runner and the Cold stage helpers
  are listed with their reason.
- Drum level L.L. "Why?" (`tests/regress/why.js`, ALL PASS, into the lanes):
  - the trip's first-out is made in the engine Worker, where the ABC "Why?" walk (src/ui/shell/why.js) was not loaded, so the MFT event
    named the drum level channels only as "M.0172 = 1" and not "FORCED by you". `tools/build/engine-bundle.js` worldBundle now carries
    why.js (read only, no page) into the Worker: the event says "from ABC ABC-010: M.0172 = 1 · FORCED by you".
  - the test opened the app with a skip button the start screen no longer has: it now picks START STATE 150 MW and the Engineer card.
- New `tests/lanes/integrator/tcs-ibd-trips.cjs` (whole engine, 150 MW, about 2 min): the old desk `tcs_ibd_desk.js` rebuilt with real causes:
  COP-A stopped with COP-B in MANUAL -> CONTROL OIL PRESS. VERY LOW TRIP after 24 s; TRIP RESET after COP-A runs again is refused
  ("held by TURBINE TRIP OIL PRESS. VERY LOW, BOILER MFT": at 150 MW the turbine trip is a unit trip; the desk reset at once because it had
  no boiler); TURBINE MANUAL TRIP; TCS MAJOR TROUBLE trips and starts MOP-B. ALL PASS. The desk test stays listed for its 3 cases not moved yet.
- `tcs-ibd-trips.cjs` also: main steam temperature transmitter (TICMS1004 PV) held at 400 C at 150 MW -> MAIN STEAM TEMP. VERY LOW TRIP
  (IBD TA-11 TRIP line 427 ~ 432 C at load); Cold start (AN.plantCold after the 150 MW load) -> TA-1 = 0 and no trip event. ALL PASS
  (about 3 min). Left only in the old desk test: ATS reset latches TA-1 (reached only by the roll scenario from a pre-roll save).
- `audit230.js` into regress (~30 s, ALL PASS): its turbine trip broadcast check (I.0400 S2 -> M.3200, unit.js U.bcast) needs the unit
  model in the Worker; moved to `tcs-ibd-trips.cjs` (real turbine trip at 150 MW: I.0400, M.3200 on ABC-001C / 010 / 013, ABC-013 house
  operation OR, all 1).
