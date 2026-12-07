# Phase 14 prep: ACCEPTANCE Part 1 status (2026-12-07 PHT)

Phase 14 (V&V) is the live run of Part 3, on the user's call. Its pass needs Part 1 at every hold, so Part 1 was measured on main
(`tools/accept/part1.cjs`, 150 -> 90 -> 45 MW, 60 min settle, 30 min window; result `tools/accept/results/part1-2026-12-07-main.md`)
and read together with the Phase 11 sweep (`sweep-latest.json`, 22 / 22).

- 15 of 24 rows pasado. The Part 1 tool still judges the air rows on the FHI numbers; the sweep judges them on the DCS demand and the
  DCS-air rule (ACCEPTANCE rule 6, user 2026-12-05), and the furnace DP on its low ~ 2100 band (the row's own tolerance column).
- 9 rows open, written in the row: SH outlet pressure (DCS SV 126.58 from HB vs FHI Fig 11 129), hot reheat temperature (not read by
  the tool), economizer water and APH gas out at 45 / 90 MW (no target), bed temperature, coal / limestone / efficiency at 45 MW
  (calculated targets), the 8 h steady run.
- Bed temperature 883 / 889 C at 150 / 90 MW vs the 850 ~ 870 hold (SU:10198). 150 MW: furnace air 565 vs 596 T/H (DCS), J&L solids
  share 0.84 (uRel 0.973, inventory 1.13). 90 MW: DCS air is above FHI and the bed is still hot, so the part-load bed is a physics item.
  The PA flow bias HIC-TADBS is 0 in the start (checked headless 40 min: no change).
- Efficiency at 45 MW: 91.2 % raw; the refractory and metal give back 2.98 MW in the window (cfb.js anStoredE), 89.2 % on the steady
  equivalent (the sweep's heat rate rule).
- `tools/accept/part1.cjs` now also logs phi, uRel and bedI (not judged).

## Rule 8: bed temperature band (user 2026-12-07 6:46 PM PHT "Ok ok sige approved")

The 850 ~ 870 C hold written as "SU:10198" (first in 359a45e, 2026-11-23) has no document in the repo or the project files, so it
cannot be pass / fail (ACCEPTANCE rule 2). The band at 90 / 150 MW is the FHI P2S4 p2-4-8 normal 850 ~ 900 C (`part1-targets.json`,
ACCEPTANCE row and the 8 h steady row). YUA will read SU:10198 on the PC when it is connected; if it is a design document the band
goes back. 45 MW (calculated 720 ~ 770) unchanged. Bed row: 90 / 150 MW pasado (889.0 / 882.7), 45 MW still open (776.8).

## Rule 9: main steam pressure at 150 MW (user 2026-12-07 8:13 PM PHT "Kung ano ang makatotohanan")

FHI Fig 11 (129 kg/cm2 g at the SH outlet) and HB (126 ata at the MSV) need a 4.0 kg/cm2 main steam line drop; the line list and BOM
give 1.74 at 474 T/H (unit.js AN_MSLN, an upper bound). The realistic one is the HB pressure plus that drop, which is the PIC-COBM SV
126.58: the 150 MW SH outlet target. FHI Fig 11 is logged beside it. Part 1: 16 / 24 pasado.

## Steady at 150 MW (2026-12-07)

`tools/accept/steady-150.cjs` (headless, ~3x real time): 360 plant min before the 2 h cloud job limit stopped it. Deviation from the
start: MW 0.00, MSP 0.02 kg/cm2, drum level 3.2 mm, MST 0.08 C, bed 881.4 ~ 882.8 C, no MFT (log
`tools/accept/results/phase12-logs/steady-150-6h-2026-12-07.txt`). The last 2 h of the 8 h row are not run.
