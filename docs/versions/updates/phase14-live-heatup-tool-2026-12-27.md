# Live Cold run, piece 2 (oil heat-up): two test-tool fixes (YUI 2026-12-27)

No app change. Both faults were in the live test operator `tests/scenarios/phase12-cold/w1-warm-hot-light-off.cjs`.

1. **A save start ran the whole line-up again.** Started from the piece 1 save (four oil burners in service), the tool redid fans,
   drum fill and burner light-off, lit the burners a second time and the run tripped on LOSS OF ALL FUEL. New `FROM=heatup`
   goes on from the burners save with the heat-up only.
2. **The heat-up rate was counted per loop pass, not per plant minute.** On the live screen one pass of `R(60)` is 2.5 ~ 5.3 plant
   minutes (the waits end on the plant clock; the drain and draft clicks add more), so the tool read the rise 2.5 ~ 5 times too high
   (up to 240 C/h), cut the oil to its 10 % floor and judged FAIL while the true rise was about 40 ~ 55 C/h. The rate, the 5 minute
   judge and the printed minutes now use the plant clock `AN.unit.t`. Headless runs (one pass = 60 s) read as before.

**Result (live, clicks, 0 steps by JS, save point = piece 1 four-burner save):** light-off to 22 kg/cm2 PASS in 121 plant min, largest
5 min rise 110 C/h (FHI Fig 1 / Sect 8 Tab 9: 110), drum level -86 ~ +158 mm, no trip.
Files: `/mnt/project-files/phase14/live-rehearsal-2026-12-23/cold-to-sync-2026-12-26/p2/` (tries 1 and 2 in `p2-try1-relined/`, `p2-try2-rate-per-pass/`).

## App fix: the faceplate names the reason when a force-manual comes by a link on the sheet

In piece 2 the start-up valve LICBR1001B refused AUTO at 9 kg/cm2 with FICFW1007 and LICBR1001A both MANUAL. The drawing is right:
ABC-010 M.0226 has a third OR input that comes by a LINK on the same sheet from "no BFWP running" (NOT M.3343 BFWP A RUNNING AND
NOT M.3344 BFWP B RUNNING), and BFWP A had stopped. But the Why walk (`src/ui/shell/why.js`) skipped the LINK and ended, so the
faceplate showed "FORCE MANUAL: → OR (digital) = 1". The walk now goes through a same-sheet link to the net it joins.
Test `tests/regress/why.js` check 5: old app FAIL (`["M.0226 = 1 · OR…","→ OR (digital) = 1"]`), new app PASS (walk ends at
M.3343 = 0 and M.3344 = 0). UI only, no MOC record.
