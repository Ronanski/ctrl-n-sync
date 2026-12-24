# Test operator: sand stop at the bed DP set point, coal typed in small steps (AOI 2026-12-25)

Coordinator decisions (rule 0):
- The sand stopped at 1630 mmH2O, the MCR value, at every load. Now it stops at the DPICFG108 set point. That is one rule for every load: the judge holds the set point on FHI Fig 9, within the ABC-009A SV limits 1450 ~ 2100. Changed in the judge (tools/accept/part1.cjs) and in the shared operator (tests/scenarios/phase12-cold/base.cjs).
- The 45 MW coal cycled 30.6 <-> 34.8 T/H every ~20 min. The boiler master is MANUAL below 220 T/H (M.2013), and the judge pressed whole 1 % HIC-BM steps (about 1.3 T/H each), so the coal could never settle between two steps. The operator now types the HIC-BM output by the amount its rule asks (0.1 % resolution, at most 5 %), with the same 3 min wait and dead band.
- ACCEPTANCE bed inventory row and part1-targets: 45 / 90 MW target 1450 (DCS ABC-009A SV floor wins over FHI 1380), tolerance unchanged.

Tested: 45 MW from the Set C 45 MW judge save (build main + 935 + 938 + Set C).
- Coal held at 31.77 T/H. Bed 766.8 ~ 768.4 C. Steady crit met at minute 41 (was never met). Bed row PASS.
- No trip. Main steam 495.7.
- Furnace DP stays at 1632: sand off, ash cooler CYCLE drains what comes in (bed weight flat at 159.2 t). Below 1900 the DCS does not pull the bed back to the set point.

Not tested: 90 / 150 MW with the new coal step (the 150 / 90 MW boiler master is in AUTO, where this rule does not act). The Cold / Warm / Hot chains keep their own DPICFG108 set point from the save.
