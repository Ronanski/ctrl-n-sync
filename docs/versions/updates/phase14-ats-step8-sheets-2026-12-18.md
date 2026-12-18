# Phase 14 · ATS step 8 SHUT-DOWN on the TCS sheets (YUI, 2026-12-18)

ACCEPTANCE row "TCS logic" (ATS move, slice step 8).

- Step in: `TCS_STEP_IN[8] = TCA517:not002` (STEP IN CRITERIA OK, connector A to TCA528; 331DM09788 p.86 / p.97). Before: step 8 had no criteria.
- Commands: TCA587 SHUT DOWN (p.146): TW A003 GEN.CB OPEN (to TCE250 / 52G open command from the ATS), TW A007 FIELD SWITCH OPEN
  (to TCA831, on CRI 1.49 GCB OPENED), TW A011 TURBINE SHUT-DOWN COMMAND (to TCE114 / IBD TA-9, on CRI 1.50 FIELD SW OPENED), each 3 s,
  in ATS AUTO. tcs.js case 8 only acts the plant side of each command. Deleted: the model's copy (load < 20 % check, two 3 s timers).
- The SHUT-DOWN button puts the ATS in AUTO (TCT090 DO3), as ROLL and SYNC do: TCA587 commands only in ATS AUTO.

Test (save point: Hot pre-roll, /tmp us/preroll.json from phase14/hot-preroll-2026-12-12.json): roll, sync m43 (9.6 MW), step 6 m44,
step 7 m45 (15 MW), SHUT-DOWN: turbine trip with first out TURBINE SHUTDOWN COMMAND at m46, 0 MW (the trip command of TCA587 is the
AND of GCB OPENED and FIELD SW OPENED, so the breaker and the field opened first). The boiler MFT after it is the turbine trip first out
of DITL-03A (r27), the same as before this change. `tests/regress/tcs_cmd_refused.js` path (SHUT-DOWN refused at step 6) unchanged.
