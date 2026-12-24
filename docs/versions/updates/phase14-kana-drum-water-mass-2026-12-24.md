# Drum water keeps its mass when its temperature moves (KANA, 2026-12-24)

AOI finding phase14/aoi-drum-sh-store-finding-2026-12-24.md (project files): the whole-plant water / steam balance does not close on a pressure change, suspected in the drum / SH store.

## What was measured
- The drum / SH balance alone, each plant minute: feedwater in (AN_CYC.fdr) - water and steam out (AN_CYC.dl: main steam net of the SH sprays, drains, blowdown, sootblower, safety valves, leaks) - the change of store.KANA.
- Case: the app's 150 MW save, steady 4 min, sootblower header in service 2 min, N-1011 blown 5 min, 8 min after.
- Before: it closed within 0.26 T/H. The leftover equals, minute by minute, the drum water volume times its density change (0.13 / 0.26 / 0.23 T/H while the pressure fell 0.1 ~ 0.23 kg/cm2 a minute).
- The geometry steam (hx.js anKanaSteam) is not counted twice: plant.js already takes its change out of the drum water.

## The fix (src/analog/engine/plant.js)
- The drum water q.vw is a volume at the density of the scan. When the saturation temperature moves, the same water now takes the new volume (q.vw x old density / new density), so its mass stays. Before, the volume stayed and the mass moved with no flow.
- Not across a load or a level set, where q.vw is taken again.

## Result
- Same case: the drum / SH balance closes within 0.065 T/H in every minute (was 0.26).
- The whole-plant residual left after the sootblower (AOI: 0.4 ~ 0.6 T/H) is therefore mostly outside the drum / SH.
- tests/lanes/model/balance.cjs: PASS. The pegging right after the sootblower (read, not judged) is 1.43 / 0.57 / 0.46 / 0.29 T/H (was 1.48 / 0.76 / 0.71 / 0.46).
