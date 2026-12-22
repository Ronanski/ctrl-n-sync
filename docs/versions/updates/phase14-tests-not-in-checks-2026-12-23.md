# Tests that no check ran (2026-12-23, YUI)

- 130 test files were never run by the Checks. Each was run once on the current app; list and reasons: docs/audit/tests-not-in-checks-2026-12-23.md.
- 34 short passing tests now run in the lanes (tests/lanes/regress.txt, read by tests/lanes/run-all.cjs), including
  tcs_cmd_refused and plant_sw_field_bits, now started from the 150 MW save point (AN.loadStart).
- Harness: AN.st150Ready() (api.js) reads the 150 MW start state without applying it; tests/regress/lib.js and
  tools/engine/node-engine.js call it so a test's AN.plantLoad150() no longer throws.
- Deleted tests/regress/ditl_sim.js (checks the removed ABC+DITL OFF switch).
- No app behaviour changed. No real app bug found in the hour.
