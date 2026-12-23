# Combined boiler corrections parked (AOI 2026-12-24)

Docs only. The app model is not changed.

- ACCEPTANCE Part 1 gains a note: three model errors are proven, but their corrections are not in. They are the bed particle size (FHI TAB 3-7, P2S4 p.2-4-7), the fitted SH panel heat (design heat balance at MCR), and the air nozzle DP (FHI D2-0-003). Combined, these corrections trip at 150 MW (the pressure swing grows), spray 21.9 T/H at 150 MW, put the bed at 755 C at 90 MW, and lose the bed at 45 MW. So the app stays as it is.
- Evidence is in the project files under phase14/:
  - aoi-steady-table-2026-12-24.md, plus the steady finder aoi-steady-finder-2026-12-24.cjs
  - aoi-combined-150mw-2026-12-24.md
  - aoi-combined-90-45-info-2026-12-24.md
  - aoi-loop-rank-2026-12-24.md
  - the patch aoi-combined-version-2026-12-24.patch
- Next step: test one correction at a time to find which one breaks the heat balance.
