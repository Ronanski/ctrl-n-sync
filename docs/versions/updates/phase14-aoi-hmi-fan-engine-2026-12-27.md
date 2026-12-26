# Phase 14 · AOI: Air & Flue Gas page fan values from the engine laws, not the screen (2026-12-27 madaling-araw PHT)
- HMI air page (hmi2.js): PAF outlet / PA after air heater, FA header, FA blower outlet temperature, PAF / SAF / IDF / FA motor currents,
  ID fan speed: galing na sa engine (U.fnPaP, U.tt PT-FA1078, U.fnFaP, U.fnFaDT, anFdEl, anIdfN). Kapag wala pang value ang plant model,
  ang parehong batas sa flow ng page (bagong `AN.fanAt`, boiler.js anFanAt). Tinanggal: 1551 / 1444 / 3257 / 3315 mmH2O, 253.6 / 134 /
  199.6 / 37.3 A, +51 / +46 C, at ang linyang 350 / 872 / 1140 rpm (mga numero mula sa 150 MW screen). Tinanggal ang `AN.fanI` / AN_FN.I0 / fI.
- Engine: ang FA blower outlet (TT-FA1055-A / B) = inlet + kW / (m cp) ng blower chart (anFabDT); dati ang start-state na 81 / 76 C ng
  screen na pinarami sa FA flow. Sa 150 MW: +62 C sa 23.3 T/H (isentropic 39 K sa pressure ratio 1.53 -> ~62 % na efficiency, makatwiran).
- 150 MW check (st150): engine PAF 2014 mmH2O / 257 A, SAF 122 A, IDF 235 A, FA 5440 mmH2O / 43.7 A; page fallback sa parehong flow
  1858 / 247 / 116 / 265 / 5445 / 42.8 (ang fallback ay design bed at design gas temperature, kaya ~5 ~ 12 % ang layo; ginagamit lang ito
  bago tumakbo ang plant model).
- Natitira sa page na ito (hindi sakop): mga gas temperature / pressure estimate (TIFG..., PIFG...), APH motor 4.7 A, stack CEMS (7.PNG).
- `tools/accept/fans.cjs` PASS. `tests/regress/fans.js`: 2 row ang bagsak sa main at sa branch na ito nang pareho (inaasahan ang 7.PNG
  na 253.6 / 1551 A / mmH2O); hindi ginalaw ang test. no-snapshot 237 -> 230.
