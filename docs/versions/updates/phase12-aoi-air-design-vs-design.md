# Phase 12 AOI: 150 MW air gap logged as design-vs-design; seal leak by pressure tried, not kept (2026-12-03)

## Logged in the sweep judge (team decision 2026-12-03)
tools/model/sweep-judge.cjs, comment beside MINAIR: at MCR the DCS air schedule (design base box coal 81 T/H at 4450 kcal/kg, total air
606; S1-LN5 616 T/H fan side, meters on the fan suction PD-052 / 053) gives ~563 T/H into the furnace after the Howden seal leak (OMM
Sheet 17); FHI Fig 12 (coal 89 T/H at 3662 kcal/kg) needs 596. The logic is the set point source. No tolerance changed.

## Tried, not kept: the seal leak by the pressure across the seals
- Form: leak = design leak x sqrt(P(q) / P(design q)), P = the fan outlet on its system curve (anFdSys: bed static head + duct loss).
  Howden Sheet 17 check: duty 4 PA 32.2 / SA 18.3 t/h (Howden 32.6 / 18.1; flow law 29.6 / 16.7), duty 3 PA 34.4 (34.6). The form
  matches the vendor table better.
- Full 45-150 MW sweep, side by side on main 7914ad63: both 13 PASS / 9 FAIL, no trip, but the bed runs hotter (45 / 90 / 150 MW:
  778 -> 793, 888 -> 901, 882 -> 885 C; design 720-770 / 850-870) and fewer hold minutes are within on O2 (46/48 -> 37/42), main steam
  pressure (42/48 -> 34/42), Fig 8 (12/48 -> 9/42). More leak at part load = less furnace air = fewer solids at the top = hotter bed.
- Not kept (regress). Diff: /mnt/project-files/phase12/aoi-aph-leak-pressure-2026-12-03.diff. It becomes right only together with
  whatever makes the part-load bed too hot today (the DCS air above Fig 12 at part load, and the J&L phi at low velocity).
