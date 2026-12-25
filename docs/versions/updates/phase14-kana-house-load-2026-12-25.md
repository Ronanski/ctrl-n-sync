# House load test in the running world; elec desk test back (KANA, 2026-12-25)

- `tests/regress/elec_desk.js` (elec.js in Node) crashed: its mock unit had no electrical state `U.el` (the app's unit always has it,
  unit.js AN_UNIT.el / anUnitStart `{ l52: true }`). Given. Two of its house-load checks were from before Phase 14 (2026-12-13): the turbine
  target is now the return of `anElecStep` (the unit step writes U.tcsT, one path), and DCS CONTROL MODE ON (I.0082) is dropped by the TCS
  sheet TCE180 itself, which a desk test cannot run. The first check reads the return now; the second moved to a world test. ALL PASS, into
  the lanes.
- New `tests/lanes/gen/house-load.cjs`: from the "At 150 MW" save the instructor opens 52L1 (GCB 2310); after 30 s: house load, export 0,
  ABC input I.0937 = 1, turbine target = house load (15.25 MW), I.0082 = 0 from TCE180. ALL PASS, 53 s.
