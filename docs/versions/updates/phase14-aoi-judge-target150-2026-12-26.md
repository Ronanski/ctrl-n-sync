# Phase 14 AOI 2026-12-26: the 150 MW judge sets TARGET MW 150 first

What changed (`tools/accept/part1.cjs`, test tool only, no app change):
- The 150 MW start save (`src/data/st150.txt`) carries the unit load demand HIC-ULD TARGET MW at 151.5, so the plant makes 151.0 MW.
  The judge guard (12-25) then stopped the 150 MW window at minute 0 ("MW 151.0 (load 150)"): the window was not the plant at 150 MW.
- From the 150 MW start the test operator now first sets TARGET MW to 150 on the HIC-ULD faceplate (the same press steps it uses for
  90 and 45 MW), then the hold / window runs.

Checked: from the 150 MW start, 3 min windows: no stop, TARGET MW 149.5 after the presses, MW 149.6 in the 150 MW window (rc 0).
Not changed: the guard, any target or tolerance, the save itself.
