# Phase 11 (MEI): the last two screen tables of hmi-op.js deleted (rule 0, user 2026-11-28)

Rule 0 (user 2026-11-28 5:18 AM PHT): plant snapshots, trends and SOP are not used in the plant model, not even as a check.

## Changed
- src/analog/engine/hmi-op.js: AN_HMI_AI (the transmitter values of the control-room screens) and AN_HMI_DI (the running bits of the
  screens) are deleted. SUZU's PR 750 removed their last reads (unit.js, ditl150.js). The 150 MW start is st150 only (PR 752).
- state.js / sync.js / sheets.js: the AN.hmiDI / AN.hmiComp flag (h) that pointed at those tables is gone. The Cold start still calls
  hmiComp (the drum level on the three transmitters).
- source.js: comment only.
- no-snapshot baseline lowered.

## Tested
- Headless 150 MW start: identical to main at 0 and after 20 plant min (MW, MSP, MST, drum pressure, vacuum, coal, every PID MV / SV).
- no-fit, one-path, u-const, no-snapshot PASS. Lane tests and gates: see the PR.
- Not in Checks: tests/regress/ditl150.js compared the DITL outputs with the screen running bits (AN.hmiDI); it cannot run now and is a
  rule 0 check (a screen as a check), so it is left for the QA owner to delete or rewrite.
