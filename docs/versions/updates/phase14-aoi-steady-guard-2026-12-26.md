# Phase 14 AOI 2026-12-26: the judge's "steady" rule also needs the plant at its load and pressure

What changes for the operator: nothing in the plant. The test judge no longer calls a settle "steady" while the plant is still off its
load or its pressure set point.

- `tools/accept/part1.cjs` steady() (SETTLE_CRIT=1): besides the SH / RH / bed / MSP / bed-weight spreads, a settle now ends only with
  MW within 1 of the stage load and the PIC-COBM PV within 2 kg/cm2 of its SV: the guard's own limits, not looser ones. The 120 min cap
  stays.
- Why (coordinator): sweep B at 45 MW settled at minute 57 with the PV 100.6 against the SV 98.0, and the guard then stopped the window;
  at 90 MW the old rule settled at MW 104.2 while the load still ramped.
- Sweep S (PR 979) met both limits at its 45 MW settle end (minute 97, the guard passed), so its result stands under this rule.
