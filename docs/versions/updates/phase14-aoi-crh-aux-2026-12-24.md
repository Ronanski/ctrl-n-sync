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
- tools/check/port-readers.cjs + baseline: every port a part writes must have a reader. Of the 27 unread on 2026-12-24, 2 were lost flows (fixed below), 25 are harmless, each with its reason in the baseline (MIRROR 17: the same value passed on through a U field and counted once; SIGNAL 4; BOUNDARY 2; ccw declared but never written). Fails on a new unread port or a stale entry. In Checks. On main it fails on exactly ms.aux, crh.aux, gs.supply, ej.steam.
- RH spray (TCV-FW1150) and HP bypass spray (TCV-FW1060) water, ports spray.rh / spray.hpb: both come from the BFWP 3rd stage, but neither the deaerator nor the reheater mass balance had them. Now the deaerator gives them (plant.js anCycFlows rhSp), the reheater takes them (unit.js U.rr) and they reach the hotwell. Both are 0 at the base saves.
- unit.js mRh (the reheater HEAT chain) used its own flow estimate (ms x 0.973 - No.2 HPH + bypass) and still heated the cold reheat steam the aux header took. Now the one steam-path reheater flow (turbine.js tbS.f.rh) plus the HP bypass spray water.
- tools/accept/part1.cjs (the judge) had the same fault: turbine heat rate and boiler efficiency counted reheat on that estimate, so about 0.8 MW of reheat that never happens at 45 MW. Now the hot reheat flow of the turbine (port hrh), as the heat balance defines it: HB PPE-14-0725 TGHR = [MS x (h MS - h FW) + HRH x (h HRH - h CRH)] / kW (case 7: HRH 134,834 kg/h). The estimate stays only where the port is not written.
- tests/lanes/model/balance.cjs:
  - deaerator pegged from the aux header (PCV-AS1030 40 % by hand, about 9.5 T/H), judged from the STEADY 150 MW save (loaded again; a balance test needs a steady start), from the minute the valve opens: each minute |res| <= 1 T/H (the existing limit) and the SIGNED mean over 6 minutes <= 0.5 T/H. A storage lag gives + then - and cancels in a signed mean; a lost flow does not. 0.5 is set from the smallest lost flow the case must catch: the main steam share through PCV-AS1010, 4.2 / 3.4 / 2.2 / 0.9 / 0 / 0 T/H, mean 1.8 over the window.
  - why the start point moved: right after the sootblower case the plant is not steady (with nothing opened the residual wanders -0.5 ~ +0.6 T/H for 8 minutes) and the pegging reads 1.48 / 0.76 / 0.71 / 0.46 T/H. That is the drum / SH store on a pressure fall, a real gap, now an OPEN item in docs/ACCEPTANCE.md and /mnt/project-files/phase14/aoi-drum-sh-store-finding-2026-12-24.md (with a failed attempt; KANA takes it). The test still prints that reading every run (READ, not judged).
  - the case is shown to catch both old faults, put back for one run each and removed: (A) the cold reheat take-off left in the reheater and the hotwell: signed mean -6.89 T/H, minutes -2.6 ~ -9.9: FAIL; (B) the main steam share kept in the drum water: signed mean -1.87 T/H, minutes -3.1 / -3.6 / -2.5 / -1.4: FAIL. With the fix: 0.98 / 0.13 / 0.06 / -0.01 / -0.19 / -0.41, signed mean 0.09: PASS.
  - RH spray into the reheater (TICHR1002 MANUAL 30 %, XV-FW1151 held open, 8.9 T/H): each minute |res| <= 1: -0.74 / -0.31 / -0.41 / -0.27.
  - a window was taken twice at the start of each run() call (one 'last' per call): one 'last' for the whole run now. Same values, no duplicates.

## Judged (part1.cjs, new base saves, same operator; 45 MW with 4 legs)
- Mass balance residual 150 / 90 / 45 MW: 0.04 / 0.02 / -6.4 -> 0.008 / -0.08 / -0.20 T/H. No trip at any load. 45 MW now settles (settle45 minute 85; before, it never did in 3 legs).
- Rows that changed state, against the new base (app now):
  - turbine heat rate 45 MW 2282.8 FAIL -> 2351.6 PASS (+0.88 % vs 2331); 90 MW 2091.5 -> 2093.2, 150 MW 1982.7 -> 1984.2 (both PASS);
  - furnace gas outlet 45 MW 591.5 FAIL -> 597.8 PASS (90 MW 772.5 still FAIL);
  - O2 45 MW 12.22 PASS -> 12.04 FAIL (more coal 31.4 -> 32.1 T/H at the same 446 T/H DCS floor air: the aux steam is no longer free);
  - economizer outlet water 90 MW 290.97 PASS -> 291.03 FAIL (288 +3, over by 0.03);
  - boiler efficiency 45 MW 89.84 -> 90.18 (ACCEPTANCE 89.2 +-1: PASS, 0.02 from the edge; the part1 table still prints the older 89).
- Main steam temperature 45 MW 491.1 -> 495.5 C (FAIL both), bed 786.3 -> 793.5 (FAIL both). 150 MW: no row changed state.
- Finish list: 46 stays 46 (heat rate in, economizer outlet out).
- On the old judge (before the hot reheat flow fix) the same run read 45 MW heat rate 2367.1 and efficiency 90.77: the 0.8 MW of reheat counted on the aux take-off.
- Not changed: the deaerator pegging set point (KANA, SV 1.0 kg/cm2 g, after this merges).

## Not checked

Heat is not yet checked for the whole cycle. This change closes mass at 150, 90 and 45 MW and takes the aux header steam off the reheater heat chain once (one reheater flow). A whole-cycle heat residual (heat ports per bank and per loss, a heat window beside the mass window) is the next item; until then nobody should read this change as proof that heat closes.
