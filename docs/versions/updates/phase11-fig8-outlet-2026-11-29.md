# Phase 11: the Fig 8 row reads the furnace outlet gas (2026-11-29, phase thread)

The user decided this at 1:01 AM PHT, following the team's recommendation.

## Why
- The y axis of FHI P2S7 Fig 8 is printed "FURNACE FLUE GAS OUTLET TEMPERATURE, C". Source: the YUA read in /mnt/project-files/aoi-cfb-heat-transfer-2026-11-28.md, section 2.
- The judge read U.Tu, the mean over the furnace height. The cfb.js design anchor is built on the outlet (U.tgF 840 at MCR).

## Changes
- `tools/model/sweep-judge.cjs`: the row is "Furnace flue gas outlet temperature, C" and reads `tgF`. The tolerance is unchanged (15 C).
- `tools/accept/part1.cjs`: the snap writes `tgF: U.tgF`.
- `docs/ACCEPTANCE.md` and `docs/accept/part1-targets.json`: the same row, key `tgF`. The targets are unchanged (610 / 755 / 840).
- `docs/accept/curves/curves.json`: the Fig 8 source note now gives the axis label.

## Tested
- tests/lanes/qa/acceptance.cjs PASS.
- tests/lanes/model/ports.cjs PASS.
- On the old samples (no tgF field), the judge marks the row NOT JUDGED with tol 15, as expected.

## Not tested
- The sweep count with tgF. It comes from the next save point round.
