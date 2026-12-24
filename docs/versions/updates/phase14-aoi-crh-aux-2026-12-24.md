# Aux steam header take-offs: steam made from nothing (AOI, 2026-12-24)

## Found
- At 45 MW (new app-now base, phase14/app-now-45mw-lineup-fixed-2026-12-24.json) the turbine heat rate was 2282.8 vs HB case 7 2331 (-2.1 %) with main steam 14 C colder. The turbine steam path itself gives case 7 within 0.4 MW (tests/lanes/model/turbine-hb.cjs).
- The deaerator drew no turbine steam (HB 5.8 T/H): it was pegged (PICCD1104 SV 1.5 kg/cm2 g, PCV-AS1030) with 6.3 T/H from the aux header, which took 6.8 T/H from the cold reheat (PCV-AS1020, port crh.aux).
- crh.aux named the turbine as its reader, but nothing read it: the take-off never left the reheater nor the hotwell (plant.js anCycFlows counted all CV steam back as water, and the pegging put the same steam in the deaerator). Whole-plant mass balance residual -6.4 T/H at 45 MW.
- The same fault elsewhere (tools/check/port-readers.cjs, new): ms.aux (main steam to the header, PCV-AS1010, start-up / low load) not taken off the SH outlet; ej.steam and gs.supply (ejector motive steam, gland seal supply, 0.46 T/H) left the header and never came back to the cycle.

## Changed (form only, nothing fitted)
- turbine.js tbDraws / tbPath: the cold reheat take-off leaves the reheater inlet, as the No.6 extraction (mass and its enthalpy at the HP exhaust: once, on the reheater side; the header balance of unit.js anAuxStep takes it in at the same steam).
- plant.js anCycFlows: hotwell in = CV steam - turbine steam to the deaerator - (cold reheat take-off - ejector steam - gland seal supply). The ejector drains to the condenser (HB "SJAE drain"), the gland supply ends in the GSC / LP glands.
- unit.js anMsAux + plant.js lhdQ: the main steam take-off leaves the SH outlet node (mOut, anShNode) AND the drum water (as the sootblower steam). Found by the new balance case: opening the pegging at 150 MW, the header first draws 4.5 T/H of main steam (PCV-AS1010) until PCV-AS1020 takes over; with only the heat side fixed the residual read -3.1 ~ -3.7 T/H for 4 minutes, now 0.93 / 0.07 / 0.05 / -0.03 T/H from the minute the valve opens.
- tools/check/port-readers.cjs + baseline (27 ports unread on 2026-12-24, still to be judged; fails on a new one). In Checks. On main it fails on exactly ms.aux, crh.aux, gs.supply, ej.steam.
- tests/lanes/model/balance.cjs: new case at 150 MW, the deaerator pegged from the cold reheat (PCV-AS1030 40 % by hand, about 9.5 T/H): |res| <= 1 T/H (the existing limit), judged from the minute the valve opens.

## Judged (part1.cjs on the new base saves, same operator)
- Mass balance residual 150 / 90 / 45 MW: 0.04 / 0.02 / -6.4 -> 0.008 / -0.08 / -0.20 T/H.
- 150 MW and 90 MW: no row changed state (changes 0.1 ~ 0.3 C, heat rate +1.7 / +2.7).
- 45 MW (110 min window; the chain did not reach its window stage in 3 legs, so the samples of the settle leg are used, steady: HR 2366 ~ 2372): heat rate 2282.8 -> 2368.7 (still FAIL, now +1.6 %), main steam flow 148.7 -> 153.3 (PASS), main steam 490.8 -> 494.9 C, furnace gas outlet 591.5 FAIL -> 600.0 PASS, O2 12.18 PASS -> 11.90 FAIL (more coal 31.5 -> 32.6 T/H at the 446 T/H floor air), economizer outlet 294.0 -> 292.3 (PASS), cold reheat 316.4 -> 314.9 C (FAIL both).
- Not changed: the deaerator pegging set point. PICCD1104 SV 1.5 kg/cm2 g in the saves has no design source (a screen value; docs/hmi/OPERATING_POINTS.md); HB case 7 runs the deaerator on extraction at 2.064 ata (1.03 kg/cm2 g). Separate item.
