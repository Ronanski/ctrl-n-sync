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

# Second commit: the bed DP row is judged as the Fig 9 band (team decision 2026-11-29 1:12 AM PHT)
- Rule (user 1:12 AM PHT): a check change that has a design source is the team's call.
- Source: ACCEPTANCE Part 1 row "Bed inventory", "low ~ 2100, basa ±20"; FHI P2S7 Fig 9 low limit (1150 at 40 ~ 60 %, 1450 at 100 %) and high limit 2100 mmH2O (`curves.json` fig9 `low` / `high`).
- `sweep-judge.cjs`: the row passes when the bed DP is between the Fig 9 low limit and 2100, read to ±20 (tolerance unchanged). The old 1450 floor (DPMIN) is deleted.
- On the design-rate samples of 2026-11-28 the row reads 166 / 166 (was 0 / 166 against the normal line). Worst: 1793 at 99.8 % MCR, which is inside 1449 ~ 2100.
