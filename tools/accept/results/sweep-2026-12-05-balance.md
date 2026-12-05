| Curve | Document | x | Tolerance | Samples in range | Within | Result | Worst (x: app / design) |
|---|---|---|---|---|---|---|---|
| SH outlet temperature, C | FHI Fig 6 | % MCR | 5 | 69 | 69 | PASS | 59.10: 542.5 / 540.4 |
| RH outlet temperature, C | FHI Fig 6; below the S2-LN6 knee the band from the DCS set point TICHR1002A to Fig 6 | % MCR | 5 | 69 | 69 | PASS | 99.91: 538.5 / 538 ~ 541 |
| O2, % | the DCS O2 demand where the logic sets it: the set point AICFG112 controls to (ABC-002 SI0053 = RAMPB / LAG 180 s of SI0318 = S1-LN16 + LN17) with the trim in AUTO and its output inside its MV limits; otherwise (trim in MANUAL, at its 0 / 50 % stop, or the air on the 446 floor) the logic sets the AIR and the row takes the flue gas balance at the furnace air the logic gives (s.O2bal, fan air less the seal leak). FHI Fig 7 logged beside it (AIRLOG) | % MCR | 0.5 | 69 | 69 | PASS | 59.16: 6.77 / 6.74 |
| Furnace flue gas outlet temperature, C | FHI Fig 8 | % MCR | 15 | 69 | 69 | PASS (DCS air) | 59.31: 764.5 / 752.7 |
| Furnace DP (bed inventory), mmH2O | FHI Fig 9 low ~ high limit (2100), ACCEPTANCE row 42 | % MCR | 20 | 69 | 69 | PASS | 99.91: 1839.1 / 1449.3 ~ 2100 |
| SH spray, T/H | FHI Fig 10 (% of MSF x MSF) | % MCR | 3 | 69 | 69 | PASS (DCS air) | 59.10: 2.21 / 0.00 |
| Total air, T/H | the DCS air demand the fans follow: PA SV (FICFA1071) + SA SV (FICFA1081) + the FA blower flow FIFA1055. SA SV = (ABC-002 SI0021 - PA - FA) x the O2 trim ratio LN15 (0.8 ~ 1.0), so SI0021 itself is the demand before the trim. FHI Fig 12 + the L20 seal leak logged beside it (AIRLOG) | % MCR | 3 % | 69 | 69 | PASS | 59.16: 486.7 / 487.8 |
| Primary air, T/H | the DCS PA demand FICFA1071 SV (ABC-002 SI0310 = S1-LN12 of the total coal + LN14 of the HIC-TADBS bias). FHI Fig 12 + the PA seal leak logged beside it (AIRLOG) | % MCR | 3 % | 69 | 69 | PASS | 59.16: 329.5 / 330.2 |
| Secondary air, T/H | the DCS SA demand FICFA1081 SV (ABC-002 SI0317 = SI0021 less PA and FA, x the O2 trim). FHI Fig 12 + the SA seal leak logged beside it (AIRLOG) | % MCR | 3 % | 69 | 69 | PASS | 59.16: 130.2 / 130.5 |
| Coal, T/H | FHI Fig 13 | % MCR | 3 % | 180 | 180 | PASS (DCS air) | 58.28: 55.95 / 54.46 |
| Air heater gas in, C | L20 Howden APH | % MCR | 10 | 69 | 69 | PASS (DCS air) | 99.86: 323.4 / 321.9 |
| Main steam flow, T/H | HB PPE-14-0725 | % load | 3 % | 69 | 69 | PASS | 59.67: 273.1 / 272.0 |
| Main steam temperature at the turbine, C | HB PPE-14-0725 | % load | 5 | 69 | 69 | PASS | 59.72: 541.9 / 537.7 |
| Main steam pressure at the turbine, ata | HB PPE-14-0725 | % load | 1.5 | 69 | 69 | PASS | 59.68: 127.2 / 126.0 |
| Cold reheat pressure, ata | HB PPE-14-0725 | % load | 1 | 69 | 69 | PASS | 59.67: 23.57 / 23.36 |
| Cold reheat flow, T/H | HB PPE-14-0725 | % load | 3 % | 69 | 69 | PASS | 59.67: 265.2 / 264.0 |
| Cold reheat temperature, C | HB PPE-14-0725 | % load | 5 | 69 | 69 | PASS | 59.72: 362.3 / 357.8 |
| Hot reheat flow, T/H | HB PPE-14-0725 | % load | 3 % | 69 | 69 | PASS | 59.67: 243.3 / 241.9 |
| Hot reheat pressure, ata | HB PPE-14-0725 | % load | 1 | 69 | 69 | PASS | 59.67: 21.22 / 21.02 |
| Final feedwater temperature, C | HB PPE-14-0725 | % load | 3 | 69 | 69 | PASS | 59.66: 218.8 / 217.7 |
| Final feedwater flow, T/H | HB PPE-14-0725 + the boiler water storage rate of the minute (s.dMdt: drum + the 147 m3 outside it, R3-0-101); the feedwater of the same minute (s.FWfm) | % load | 3 % | 290 | 290 | PASS | 29.97: 149.8 / 154.0 |
| Turbine heat rate, kcal/kWh | HB PPE-14-0725; the steady equivalent on a ramp: the work of the extraction the stored heat and the boiler-stored feedwater displace, plus the DA pegging heat (MEI) | % load | 1 % | 290 | 290 | PASS | 81.65: 2006.0 / 2021.8 |

DCS air governs (user rule 2026-12-05): minutes outside the design tolerance that the DCS air explains (worst x: app / design):
- Furnace flue gas outlet temperature, C: 35 min; 99.89: 858.5 / 839.8
- SH spray, T/H: 35 min; 99.90: 16.41 / 12.39
- Coal, T/H: 1 min; 57.67: 55.57 / 53.90
- Air heater gas in, C: 34 min; 59.28: 296.4 / 284.5

290 samples (one a plant minute). Curves PASS 22 (of them on the DCS air: 4), FAIL 0, not judged 0.
