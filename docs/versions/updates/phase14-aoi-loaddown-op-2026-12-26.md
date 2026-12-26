# Phase 14 AOI 2026-12-26: the test operator's load-down (no coal undershoot from the operator)

What the operator sees: on a load-down below 220 T/H (masters MANUAL by the drawing) the hand firing no longer cuts the coal far under
what the lower load needs, so the bed does not dip from the operator's own steps.

- `tools/model/msp-sv.cjs` next(): the PIC-COBM SV stays at most LEAD (0.5) away from the pressure it reads, rising AND falling. Before,
  only rising was capped: falling, the SV ran 14 kg/cm2 under the pressure on the 90 -> 45 MW load-down and the hand firing cut the coal.
  Used by every test operator (part1, the Cold / Warm / Hot chains).
- `tools/accept/part1.cjs` hand firing: the feed-forward is the DCS's own boiler demand line S1-LN54 (ABC-001C, ULD -> fuel flow demand;
  boiler master demand SI0213 = 1.2 x HIC-BM MV), ff = (LN54(MW) - LN54(MW at the last press)) / 1.2 % MV, in place of MV x dMW / MW.
- Why: sweep B / S load-down (project files phase14/aoi-diag-2026-12-25/sweepBS/PAPER-loaddown-bed-dip-2026-12-26.md): coal 26.4 ~ 27.7
  T/H for ~15 min at 45 ~ 50 MW against 31.7 steady, air on the 446 T/H floor, bed 855 -> 733 / 724.
- Load-down rule (coordinator, fixed before the run): on this operator the lowest bed stays at least 730 C (30 C over the 700 C trip).
