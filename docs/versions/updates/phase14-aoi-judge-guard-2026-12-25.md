# Phase 14 AOI 2026-12-25: the 150 / 90 / 45 MW judge stops when the plant is not at its load

What changed (`tools/accept/part1.cjs`, test tool only, no app change):
- Every minute of the 150 MW hold and of each judged window (150 / 90 / 45 MW) the judge reads the boiler master and turbine
  master modes, the MW and the main steam pressure. It stops with a plain "STOPPED: ... nothing was judged" message when the MW is
  more than 1 MW off the load, the pressure more than 2 kg/cm2 off the PIC-COBM set point, or a master is MANUAL while the test
  operator is not working the boiler master.
- Why: on 12-25 a diagnostic run put the PA / SA flow stations on LOCAL; the DCS logic dropped both masters to MANUAL in the next
  minute, the plant sagged to 145 MW at 118.7 kg/cm2, and the window was taken anyway. A test-tool rule, not a plant value.

Checked (same code, on a scratch copy):
- From the 150 MW judge save (both masters AUTO), 3 min windows: all three windows ran, no stop, MW 150.0 (rc 0).
- From the sagged diagnostic save: stopped at minute 0 with "MW 145.1 (load 150); main steam pressure 118.7 (set point 126.5);
  boiler master MAN, turbine master MAN with no operator working them" (rc 1).
- Judged windows of the 12-25 runs Z150 / R150 / T150 / Set C: masters AUTO, MW 150.0, MSP 126.0 every minute (would not stop).
- `tests/lanes/qa/acceptance.cjs` passes.
Not run: a full 90 / 45 MW leg with the guard.
