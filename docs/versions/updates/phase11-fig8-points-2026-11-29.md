# Phase 11: FHI Fig 8 with all six printed points (2026-11-29, phase thread)

- `docs/accept/curves/curves.json` fig8: the points are now 40 660, 50 722, 60 755, 70 778, 85 808, 100 840 (was 40 / 60 / 100 only).
  - Source: the YUA read in /mnt/project-files/aoi-cfb-heat-transfer-2026-11-28.md, section 2. The printed diamonds are read to ±3 C.
  - The straight line used before missed the printed 722 at 50 % by 14.5 C (AOI 2026-11-29).
- Tolerance unchanged (15 C). This is a design-source curve fix, so it is a team decision (user rule 2026-11-29 1:01 AM PHT).
- Tested:
  - tests/lanes/qa/acceptance.cjs PASS.
  - Re-judged on the after-760 all-fields samples: the Fig 8 row moves from 57 to 55 of 182 within, and the sweep stays at 5/22.
