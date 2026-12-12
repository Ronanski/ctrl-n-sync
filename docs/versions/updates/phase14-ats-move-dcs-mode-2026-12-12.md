# Phase 14 row 78: ATS move, part 2 = DCS CONTROL MODE from the TCS sheet TCE180 (2026-12-12)

What the operator sees: the DCS CONTROL MODE (CCS on the turbine) and its permissive come from the TCS logic sheet TCE180 itself.
GOV or LLM manual on the TCS CRT drops the mode; back in AUTO the DCS sends its ON command (O.0178) and the TCS takes the mode again.

Changed:
- `unit.js`: DCS CONTROL MODE PERMISSIVE I.0081 = TCE180 NOT 021, DCS MODE ON FEEDBACK I.0082 = TCE180 FFR 011. The model's own copy of
  the TCE180 reset group is deleted.
- `tce-io.js`: TCE900-17 / 18 (DCS CONTROL MODE ON / OFF COMMAND) now read the ABC-001C outputs O.0178 / O.0179. Before they had no read,
  so the sheet input stayed 0 and the sheet could not take the DCS command (bug found by this move).

Tested from the 150 MW save point S81 (headless): mode ON; GOV manual -> permissive 0, mode OFF; GOV auto -> permissive 1, DCS pulse
O.0178 -> TCS input 1 for 2 s -> TW 1 s -> FFR 011 = 1 -> I.0082 = 1. Static checks and TCE tests PASS.
`tests/regress/unit_load.js` (not in Checks) fails 10 checks: it still expects the old screen rate 3 MW/min (HIC-MWRL is the design 1.2
MW/min since 2026-11-28); MW followed the DCS demand SI0236 at every sample. Not run on main for comparison.
