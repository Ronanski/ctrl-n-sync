# Part 1, 150 → 90 → 45 MW, 3 h settle bawat hakbang, 30 min na sukat (2026-12-11; user: "Sukat matapos ang 3 h, HRH sa DCS")

`node tools/accept/part1.cjs <app.html> 180 30` sa main na may blowdown 15 T/H (PR 836). Ang hangin, O2, SH spray, furnace gas out at APH gas in ay hinuhusgahan sa ACCEPTANCE sa hangin ng DCS (rule 6), hindi sa column ng tool na ito.

| Item | 45 MW app / design | 90 MW app / design | 150 MW app / design |
|---|---|---|---|
| Main steam flow T/H | 150.9 / 149.95 PASS | 275.1 / 273.36 PASS | 461.8 / 458.33 PASS |
| Main steam pressure at the turbine ata (HB) | 99.31 / 98.9 PASS | 127.0 / 126 PASS | 126.0 / 126 PASS |
| Main steam temperature at the turbine C (HB) | 506.5 / 505 PASS | 540.4 / 538 PASS | 540.1 / 538 PASS |
| SH outlet pressure kg/cm2g | 98.49 / 100 FAIL | 126.6 / 126.5 PASS | 126.6 / 126.58 PASS |
| SH outlet temperature C | 507.2 / 507 PASS | 540.9 / 541 PASS | 541.0 / 541 PASS |
| Cold reheat flow T/H | 146.3 / 145 PASS | 267.2 / 265.4 PASS | 449.5 / 446.1 PASS |
| Cold reheat pressure ata | 12.86 / 12.79 PASS | 23.60 / 23.48 PASS | 38.82 / 38.64 PASS |
| Cold reheat temperature C | 329.9 / 328.8 PASS | 360.1 / 358.1 PASS | 371.8 / 370.2 PASS |
| Hot reheat flow T/H | 135.4 / 134.8 PASS | 243.8 / 243.1 PASS | 402.7 / 400.9 PASS |
| Hot reheat pressure ata | 11.56 / 11.51 PASS | 21.24 / 21.13 PASS | 34.93 / 34.77 PASS |
| Hot reheat temperature at the turbine C | 496.6 / 505 FAIL | 535.0 / 538 PASS | 538.4 / 538 PASS |
| RH outlet temperature C | 496.6 / 488 FAIL | 535.0 / 541 FAIL | 538.4 / 541 PASS |
| Economizer outlet water C | 293.9 / - n/a | 290.3 / - n/a | 299.4 / 303 FAIL |
| Final feedwater C | 189.5 / 188.6 PASS | 218.8 / 218 PASS | 245.6 / 245.4 PASS |
| Final feedwater T/H | 150.6 / 150.3 PASS | 274.8 / 273.7 PASS | 461.1 / 458.7 PASS |
| SH spray T/H | 0.00 / 0 PASS | 1.71 / 0 PASS | 17.23 / 12.4 FAIL |
| RH spray T/H (about 0) | 0.00 / 0 PASS | 0.00 / 0 PASS | 0.00 / 0 PASS |
| Generator MW | 45.00 / 45 PASS | 89.50 / 90 PASS | 151.0 / 150 FAIL |
| Turbine heat rate kcal/kWh | 2336.1 / 2331 PASS | 2099.8 / 2079 FAIL | 1989.2 / 1989 PASS |
| Bed temperature C | 782.8 (780.1-784.0) / 720-770 FAIL | 892.2 (892.1-892.2) / 850-900 PASS | 882.0 (881.9-882.1) / 850-900 PASS |
| Furnace flue gas outlet temperature C | 597.5 / 610 PASS | 770.0 / 755 PASS | 858.8 / 840 FAIL |
| Furnace DP mmH2O | 1884.7 / 1380 FAIL | 1875.6 / 1380 FAIL | 1852.0 / 1630 FAIL |
| Air heater gas in C | 277.2 / 265 FAIL | 294.8 / 285 PASS | 322.9 / 322 PASS |
| Air heater gas out C | 112.1 / - n/a | 118.4 / - n/a | 126.0 / 135 PASS |
| Coal T/H | 31.87 / 32.3 PASS | 56.54 / 56 PASS | 89.48 / 89.5 PASS |
| Limestone T/H | 1.95 / 4.3 FAIL | 4.90 / 4.9 PASS | 4.90 / 4.9 PASS |
| Total air T/H | 446.0 / 446 PASS | 488.3 / 371 FAIL | 620.5 / 596 FAIL |
| PA T/H | 285.0 / 245 FAIL | 330.9 / 236 FAIL | 385.0 / 354 FAIL |
| SA T/H | 136.9 / 96 FAIL | 133.3 / 111 FAIL | 211.3 / 218 FAIL |
| O2 % | 12.10 / 12.7 FAIL | 6.53 / 3.6 FAIL | 2.94 / 3.6 FAIL |
| Boiler efficiency LHV % | 91.37 / 88.5 FAIL | 91.02 / 91 PASS | 89.99 / 90.9 PASS |

Window 30 min each, settle 180 min after each load step. MW range 45 / 90 / 150: 44.99-45.02 / 89.48-89.52 / 151.0-151.0. Trip: false / false / false. Target MW set by the presses: 89.50 / 45.50. Operator by hand below 220 T/H: 1 ELEMENT at MSF 229, TCS LOAD UP 45 MW at 0.4 %/min at MSF 221, O2 trim AICFG112 MAN 50.0 % to 50 % at MSF 221. Limestone and FW from the model fields U.lm.q and U.fwMain less the blowdown. PASS 62, FAIL 27. Page errors: 0
