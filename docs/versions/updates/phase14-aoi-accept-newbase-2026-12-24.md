# ACCEPTANCE Part 1: row text on the new app-now base (AOI, 2026-12-24)

- What: the Part 1 rows that still cited the Part 1 run of 2026-12-07 now cite the new app-now base of 2026-12-24 (KANA line-up of PR 908: No.1 LP heater in service; 45 MW reached from 90 MW on main's own load-down with sliding pressure 99 ata). Values from the settled windows of part1.cjs at 45 / 90 / 150 MW, file `/mnt/project-files/phase14/aoi-newbase-judge-2026-12-24.md`.
- Rows refreshed: main steam flow, final feedwater, SH spray, RH spray, generator output, furnace DP, air heater gas in, total air / PA / SA, O2; the count line; turbine heat rate (open now at 45 MW, not 90) and furnace gas outlet (fails at 90 and 45 MW).
- Count unchanged: Part 1 18 pass / 6 open, finish list 47 / 57.
- Furnace DP at 150 MW: 1262 -> 1343 over the 90 min window, rising with the ash coolers stopped by the DCS band (STOP < 1400); not steady, kept as pass under the DCS band.
- Docs only. No code, no test, no target changed.
