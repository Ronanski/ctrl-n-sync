# Phase 14 Part 2 batch (YUI 2026-12-12)

| Row | Before | Now | Still open |
|---|---|---|---|
| 67 Furnace page vs P&ID | KULANG | MAY: all 113 devices of the furnace / air / flue gas / drum / sootblower / sand I/O list are on a page (trace `hmi`; 4 are written MV- / XV- on the page) | the line order of each page against the drawing (the drawings are on the PC) |
| 78 TCS ATS on the sheets | MAY | measured with the new `tools/accept/ats-parity.cjs`: the ATS sheets run. The NaN nets are line marks (X / FTR / BTR, 4,940, read by no block) and pins the drawing does not give (STEP S, VERYHOT, FAIL / USE); only 14 NaN nets are read. Of 72 criterion blocks, 21 are also in tcs.js: 20 the same, 1 differs (2.6 IP TO HP TRANSFER COMPLETE: the TCE184 latch FFR 028 is 0 in the 150 MW start, tcs.js xfer is 1). An earlier reading "TCA536 CPL 003 = 0 because of NaN" was wrong: CPL is a low comparator, 0 is right at 126.5 > 105.3 | fix 2.6, then move tcsCrit and the step program onto the sheet nets |
| 86 Alarms, 9 standing from model / list | MAY | each checked against design: PT-BR1130 / 1150 match design (the alarm set point is below the design pressure); DPT-FG1083 / 1183: the FHI Fig 9 split itself is 604 > 250; DPT-FG1084 / 1184 come from the model bed inventory; TE-BR1110 has no design value in the repo docs; LT-BH1750 is an operating level; PT-SW1110-B1 is a typo in the list | |
| 87 NO-SOURCE | 284 (grep, history lines included) | 251 open marks, by the new `tools/check/no-source.cjs` in Checks (the count only goes down; 33 "was NO-SOURCE" history lines are not counted) | 251 |

The stale condenser note "Ts follows with tau 30 s (NO-SOURCE)" now describes the PR 842 law: the tube transit, and the shell storage
when there is no seawater flow.

## Part 1: economizer outlet water and air heater gas out at 45 / 90 MW (calculated from design)

The targets are derived from design data. No PC read was needed.

- **Economizer** (`tools/accept/derive/eco-partload.py`):
  - MCR point from FHI Tab 3: water 245.4 -> 303 C at 460 T/H, gas out 322 C. The gas is 7.45 kg per kg coal x 89 T/H, with the hx.js
    gas cp. This gives gas in 494.7 C, LMTD 125.5 and UA 296 kW/K.
  - Part load: UA x (gas flow / MCR)^0.6, with the gas film controlling. Water in = HB final feedwater, gas out = Howden 265 / 285, gas
    flow = DCS logic total air + coal (rule 6).
  - Result: 45 MW 299 C, 90 MW 290 C.
- **Air heater** (`tools/accept/derive/aph-partload.py`):
  - MCR: 322 -> 135 C with the Howden leakage of 53 T/H. The air side is PA 354 + SA 218 T/H at 45 / 39 C. This gives UA 705 kW/K, and
    air out 298 C against the read hot PA leaving the APH, 287 C.
  - Part load: UA x flow^0.6, gas in = Howden 265 / 285 C.
  - Result: 45 MW 130 C, 90 MW 122 C.

**Model vs derived target (3 h settle run, 2026-12-11):**

| Value | 45 MW model / target | 90 MW model / target | Tolerance |
|---|---|---|---|
| Economizer outlet water | 293.9 / 299 | 290.3 / 290 | ±3 C |
| Air heater gas out | 112.1 / 130 | 118.4 / 122 | ±10 C |

At 90 MW both are inside the tolerance. At 45 MW both are outside. The status is left BUKAS for the judge.
