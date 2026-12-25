# Phase 14 AOI 2026-12-26: furnace DP row at 45 / 90 MW judged on the DCS ash cooler band

What changed (`docs/accept/part1-targets.json` row dp, `docs/ACCEPTANCE.md` row "Bed inventory"; coordinator decision 2026-12-26):
- 45 / 90 MW: 1450 (the DPICFG108 SV floor) -> the DCS ash cooler band 1500 ~ 1900. Source: DITL-21D as built 2017-10-03 (PC read
  projects/aoi-circulation-carbon-read-2026-12-26.md): rows 3 / 4 CYCLE above 1500, row 11 SPEED CONTROL above 1900, row 16 out below
  1600; DITL-21C row 22 STOP below 1400. DPICFG108 drives the coolers only in SPEED CONTROL, so the drawn logic cannot hold 1450:
  DCS wins. FHI Fig 9 1380 is logged beside it.
- 150 MW: unchanged, FHI 1630 +-20 (written as the band 1610 ~ 1650; the 1630 is inside the DCS band, no conflict).
- The tolerance field stays 20 (the sweep judge reads it for its Fig 9 curve row, unchanged).
The row stays open (150 MW 1810 fails); the count does not move. `tests/lanes/qa/acceptance.cjs`, `tests/lanes/model/ports.cjs` pass.
