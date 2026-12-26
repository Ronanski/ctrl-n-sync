# Phase 14 · AOI: fans regress test sa design, hindi sa screen (2026-12-27 PHT)
- `tests/regress/fans.js`: tinanggal ang inaasahang 7.PNG / 9.png (253.6 / 134 / 199.6 / 37.3 A, 1551 / 3257 / -442 / -7). Ngayon:
  (1) DESIGN ZERO: ang engine laws sa D2-0-003 / MB-054 MCR flows = PA 1862, SA 1537, ID inlet -610, FA header 5230 mmH2O (PASS);
  (2) 150 MW: plant laban sa parehong design laws sa sariling flow ng plant na may DESIGN bed (`AN.fanAt`, may saP / gi na), +-5 %.
- Resulta (hindi pinilit pumasa): PAF current 256.9 vs 246.7 (+4.1 %), SAF 122.2 vs 115.7 (+5.6 % BAGSAK), IDF 234.8 vs 265.1 (-11.4 % BAGSAK),
  FA 43.8 vs 42.9; PAF outlet 2013.5 vs 1857.7 (+8.4 % BAGSAK), ID inlet -662.6 = -662.6, FA header 5485.5 vs 5490.6.
  Dahilan ng PAF / SAF: ang bed ng 150 MW start (153.7 t vs 131.9 t, kilalang mali) ang nagpapataas ng presyon at current.
  IDF: tingnan ang ulat (gas temperature 126 vs design 150 C at ang speed ng coupling sa MV).
- Hindi pa nilagay sa CI (`tests/lanes/regress.txt`) dahil may 2 bagsak; ilalagay kapag naayos ang mga sanhi.
