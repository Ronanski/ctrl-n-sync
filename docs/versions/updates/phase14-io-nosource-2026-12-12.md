# Phase 14 Part 2: I/O na nasa sheet pero walang source 13 -> 4, bed inventory, ATS plan (2026-12-12)

- **Trace (tools/trace/trace.cjs)**
  - I.0566 FURNACE-HHH at I.056A ~ D IDF / FAB / SAF / PAF-STOP-CMD: ang DITL-03C / 03D ay ang IRP1 logic mismo (input L = IRP, FROM 03A-72,
    03B-55, 03C-65 / 76, 03E-73) at nakasulat ang DCS input ng bawat relay sa tabi ng output row. Tugma sa IRP relay list IRP-1 (relay.js):
    items 09 ~ 15 (2oo3 ng PSHHH) -> I.0566, item 33 IR01 (IDF stopped) -> I.056B, item 36 IR24 (IR12 HHH / IR16 HH) -> I.056C,
    item 38 = DCS output O.0604 DR-LVL-LL -> I.056D. Binibilang na itong may source. Sa Cold, FAB / SAF / PAF STOP COMMAND = 1 (IDF stopped).
  - DIR-DF1001 / 1002 IN OPERATION: galing sa debris filter panel ng 03b-sim (FD 'DITL-39'), kagaya ng DITL-16 / 17 / 18.
  - PDS_H / PDS_L-BH1750: nakakabit na (plantSw DITL-BA60 rows 17 / 18); hindi lang nabasa ng trace ang tag dahil sa underscore.
  - Natitira 4: DIT-DF1001 / 1002 COMMON FAIL, LT-BH1750 (DITL-BA60 row 21, digital na display row), MOR-L1092 (address sa DITL-BA66 na wala sa row).
- **Baseline** (tools/trace/baseline.json): io.noSource 15 -> 4, io.linked 1,870 -> 1,881, io.value 2,292 -> 2,301, B1 DITL 14 -> 13, valid.tags 642 -> 644.
- **ACCEPTANCE**: row 84 (I/O), row 86 (bed inventory 220 t = steady ng DCS cooler band; Hot chain 150 MW 2 h: 184.9 -> 187.3 t),
  row 78 (5-part plan ng ATS move, gagawin sa huli).
- Hindi binago: app logic at plant model (trace at docs lang).
