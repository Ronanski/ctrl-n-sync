# Phase 14 · AOI: fans regress test sa design, hindi sa screen (2026-12-27 PHT)
- `tests/regress/fans.js`: tinanggal ang inaasahang 7.PNG / 9.png (253.6 / 134 / 199.6 / 37.3 A, 1551 / 3257 / -442 / -7). Ngayon:
  (1) DESIGN ZERO: ang engine laws sa D2-0-003 / MB-054 MCR flows = PA 1862, SA 1537, ID inlet -610, FA header 5230 mmH2O (PASS);
  (2) 150 MW: plant laban sa parehong design laws sa sariling flow ng plant na may DESIGN bed (`AN.fanAt`, may saP / gi na), +-5 %.
- Resulta (hindi pinilit pumasa): PAF current 256.9 vs 246.7 (+4.1 %), SAF 122.2 vs 115.7 (+5.6 % BAGSAK), IDF 234.8 vs 265.1 (-11.4 % BAGSAK),
  FA 43.8 vs 42.9; PAF outlet 2013.5 vs 1857.7 (+8.4 % BAGSAK), ID inlet -662.6 = -662.6, FA header 5485.5 vs 5490.6.
  Dahilan ng PAF / SAF: ang bed ng 150 MW start (153.7 t vs 131.9 t, kilalang mali) ang nagpapataas ng presyon at current.
  IDF: tingnan ang ulat (gas temperature 126 vs design 150 C at ang speed ng coupling sa MV).
- Hindi pa nilagay sa CI (`tests/lanes/regress.txt`) dahil may 2 bagsak; ilalagay kapag naayos ang mga sanhi.
- Hati (coordinator): `tests/regress/fans_design.js` = design zero, nasa CI (`tests/lanes/regress.txt`); `fans.js` = 150 MW laban sa design, wala sa CI, bagsak nakalista sa ACCEPTANCE.
- IDF trace (bawat termino, 150 MW, gas 124.5 C): ang -11.4 % ay HINDI galing sa coupling o density. Ang reference at ang draft display (PT-FG1121 / 1134 /
  1141 / 1151) ay gumamit ng gas = fan air x 732.73 / 596 = 764 T/H (kasama ang seal leak sa fan air, pero ang 596 ay furnace air), samantalang ang draft
  balance at ang coupling speed ay ang mole-balance gas 705 T/H. Sa 764: design rise 690 mmH2O -> 265 A; sa 705: 590 -> 231.7 A (sa 124.5 C; 235.6 sa 150 C).
  Density 124.5 vs 150 C: -1.6 % lang. Coupling loss 497 kW at pf 0.81 pareho sa dalawa. Bago ang PR 1003 (lumang speed line 899.5 rpm): 233.6 A, halos pareho.
  Ayos: `anFanStep` at `anFanAt` gumagamit na ng U.mIdG (mole balance) para sa ID gas; ID inlet sa 150 MW -662 -> -566 mmH2O. IDF 234.8 vs 231.7 = PASS.
- Item 2 (natitirang screen estimate ng air / gas page): ang mga page na nakikita ng operator (HX "Furnace and flue gas" at "Combustion air";
  ang lumang 007 AIR & FLUE GAS at 038 AIR PREHEATER ay inililipat sa mga ito, hx-app.js GONE) ay bumabasa na ng engine para sa lahat ng
  gas temperature, draft, seal pot, O2 at stack CEMS (hx-sys-fg.js unit map). Ang lumang `hmi2.js` EST ay ginawang engine-first din
  (U.tgF, U.gCy, U.gSp, U.aphGi / aphGo, U.idfGo, U.tt PT-FG1121 / 1134 / DPT-FG1052-5 / PT-FG1009-A2 / B2 / AT-FG1131 / AT-FG1057-x /
  FT-FG1057-7, U.fnGi / fnGo); ang lumang numero ay natitira lang kapag plant model OFF. Bukas: APH main drive motor current IT-FA1052M1
  (walang motor sheet; hindi ipinapakita ng HX page, ang lumang 038 page ay 4.7 A off screen).
