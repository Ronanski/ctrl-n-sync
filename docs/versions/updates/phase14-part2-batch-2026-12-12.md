# Phase 14 Part 2 batch (YUI 2026-12-12)

| Row | Before | Now | Still open |
|---|---|---|---|
| 67 Furnace page vs P&ID | KULANG | MAY: all 113 devices of the furnace / air / flue gas / drum / sootblower / sand I/O list are on a page (trace `hmi`; 4 are written MV- / XV- on the page) | the line order of each page against the drawing (the drawings are on the PC) |
| 78 TCS ATS on the sheets | MAY | measured: 65 of the 67 ATS sheets (TCA500 ~ 587) hold NaN nets at 150 MW. In TCA536 the MSP compare is 0 although TCE101 gives 126.5 kg/cm2, because the transfer nets (btr / ftr) between sheets are NaN | feed the sheet inputs, then move tcsCrit and the step program onto the sheet nets (more than 1 h) |
| 86 Alarms, 9 standing from model / list | MAY | each checked against design: PT-BR1130 / 1150 match design (the alarm set point is below the design pressure); DPT-FG1083 / 1183: the FHI Fig 9 split itself is 604 > 250; DPT-FG1084 / 1184 come from the model bed inventory; TE-BR1110 has no design value in the repo docs; LT-BH1750 is an operating level; PT-SW1110-B1 is a typo in the list | |
| 87 NO-SOURCE | 284 (grep, history lines included) | 251 open marks, by the new `tools/check/no-source.cjs` in Checks (the count only goes down; 33 "was NO-SOURCE" history lines are not counted) | 251 |

The stale condenser note "Ts follows with tau 30 s (NO-SOURCE)" now describes the PR 842 law: the tube transit, and the shell storage
when there is no seawater flow.
