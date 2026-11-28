# Phase 11 AOI: each furnace heat sink takes the gas temperature of its own height (KANA's part-load SH spray excess)

What changed (cfb.js anBbSus, unit.js, hx.js):
- Before: the upper walls and the SH panels were spread over the whole furnace height, in one exponential profile, and the panels took the whole-height mean U.Tu.
- Now the profile has three zones at the drawing heights, AN_BB xW 0.218 / xP 0.592 (K1AU3C-201 and thermal masses 01.01, already in cfb.js):
  1. Below xW: no upper wall. The refractory lower furnace keeps its own term.
  2. xW ~ xP: the walls only.
  3. xP ~ roof: the walls plus the panels.
- Each zone is exact (exponential toward its sink), so Cs (Tb - tgF) = walls + panels still closes.
- New outputs: U.TuP, the panel zone mean, which the panels now see (anHxStep Tb, anBbPanF). U.TuW, the wall zone mean, feeds the WSGG gas radiation of the walls.
- U.Tu is still the whole-height mean.
- The anchor is re-CALC'd on the same design duties (walls 146.45 MW, panels 62.52 MW, Cs 10,448 kW/K, tgF 840):
  - uaS 185.8 -> 184.7
  - uaP1 / uaP2 76.1 -> 76.7
  - tuA 849.9 -> 846.6 (the panel zone mean at the anchor)
  - No new constant.
- A plant-trend comparison in the beta.334 comment is deleted (Rule 0).

Why: at MCR the profile is nearly flat (bed 860, exit 840), so nothing moves. At part load the solids share is small and the gas cools along the height, so the panel zone is colder than the whole-height mean. At the 90 MW save point the panel zone is 797 C against a whole-height mean of 826 C.

Results (headless, 16 ~ 20 min holds from the sweep save points, before -> after; the save points are older than PR 755 / 758):
- 150 MW behaviour gate (20 min): ALL PASS (MW 0.04, Pms 0.53, MST 0.36).
- 90 MW (59 % MCR):
  - Panel heat 29.8 -> 27.6 MW.
  - SH spray 3.2 -> 0 T/H. FHI Fig 10 is 0 at 60 %.
  - MST 540.6 -> 539.4.
  - Furnace outlet tgF 758 -> 754 (Fig 8: 755).
  - Coal 55.1 / 54.4 (Fig 13: 55.6).
- 45 MW save point (33 % MCR): panel heat 11.6 -> 9.4 MW and MST 483 -> 473 (HB 505).
  - This save point was already below the design at this load (tgF 542, Fig 8 ~660 at 40 %).
  - The cause is the solids share at low gas speed, 0.004 with kKL 9.2 (the RULE 0 item), not this change.

Not tested:
- A full sweep. The save points have to be remade after this model change.
- The bed heat-up test: it SKIPs here, because its save S10 is on the PC.

st150 is not changed.
