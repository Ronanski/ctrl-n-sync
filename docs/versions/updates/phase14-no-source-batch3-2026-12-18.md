# Phase 14 · NO-SOURCE batch 3 (YUI, 2026-12-18)

Open NO-SOURCE marks in src: 235 -> 227 (`tools/check/no-source.cjs`, baseline updated).

| Where | Was | Now (source / derivation) |
|---|---|---|
| unit.js limestone heat | stone cp 1.0 kJ/kg K flat | sensible enthalpy of calcite, Perry's Handbook Table 2-151: cp = 19.68 + 0.01189 T - 307,600 / T^2 cal/mol K (273 ~ 1033 K, +-3 %), integrated (anLmH); mean 25 -> 850 C = 1.14 kJ/kg K. At 150 MW (4.9 T/H) about +0.15 MW taken from the bed, < 0.05 % of the fuel heat |
| ditl150.js BFWP duty | duty count NO-SOURCE | one pump: KSB HGC 5/1+6 rated 491.04 T/H (fw.js) covers HB case 1 main steam 458.7 + CBD 15 = 473.7 T/H; B is the standby of the DITL-22 / 23A auto start (M.3210) |
| tcs-gen.js bus voltage | 1.0 pu NO-SOURCE | nominal 230 kV bus, GAE-2013-0136 R2 / TR 2310 K1AU3E1-0003 (as the grid frequency) |
| shellc-pages.js grid | 13.8 kV 1.0 pu NO-SOURCE | rated generator voltage GAE-2013-0136 R2 |
| tcs-gen.js AVR limit | anti-windup NO-SOURCE form | non-windup limit of a lead-lag with limits, IEEE Std 421.5 Annex E |
| elec.js house load | load swing NO-SOURCE | sheet governor TCE182 / 196 / 206 (PR 856) + swing equation of the shaft |
| tcs-gen.js / unit.js | 2 notes of deleted values | marked as history (the values are gone) |

Test: headless 150 MW start (src/data/st150.txt save point), 10 min, limestone heat finite and the plant steady.
