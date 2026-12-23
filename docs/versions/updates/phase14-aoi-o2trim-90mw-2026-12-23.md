# O2 trim line-up at leg start and the 90 MW rows (AOI, 2026-12-23)

## Finding
The fair 90 MW comparison settled both runs with the same rule. The nozzle trial had the O2 trim AICFG112 (ABC-002) in AUTO / REMOTE. The app-now save from the Cold chain had it in MANUAL at 50 %. The trim is forced MANUAL only below 220 T/H main steam (M.0102 / M.0103), and it stays MANUAL until the operator presses A. The Cold-chain 90 MW saves left it MANUAL, which gave 33 T/H more secondary air.

Settled app now at 90 MW (from the r6 save, same settle rule):
- Trim MANUAL 50 %: exit 769.0 PASS, bed 877.8 PASS, heat rate 2101.8 FAIL.
- Trim AUTO / REMOTE: exit 775.0 FAIL, bed 911.9 FAIL, heat rate 2106.7 FAIL.

Vacuum, final feedwater and pressure are identical in both runs. Details: project file phase14/aoi-fair-90mw-2026-12-23.md.

## Change
1. tools/accept/part1.cjs: at every leg start above 220 T/H, the test operator presses A on AICFG112 when it is MANUAL. The existing R press follows. This is the same line-up as the 150 MW start (st150 and the Cold-chain 150 MW saves are AUTO). At 45 MW the trim stays MANUAL 50 % by the logic.
2. docs/ACCEPTANCE.md: the 90 MW rows now show the settled app with this line-up.
   - Turbine heat rate: reopened at 90 MW.
   - Furnace gas outlet: reopened at 90 MW.
   - Bed: still open, now also at 90 MW.
   - Part 1 goes from 20 / 4 to 18 / 6. The total goes from 49 to 47 pasado and from 8 to 10 natitira.
   - 150 MW rows were judged with the trim AUTO / REMOTE, so there is nothing to rerun. 45 MW is MANUAL by logic, so it is right as it is.

## Tests
- acceptance lane: PASS, 47 passed.
- no-snapshot: PASS, 249.
- Save point used: the r6 90 MW save (app now, from cold-90mw-lineup-after-150-2026-12-22).
