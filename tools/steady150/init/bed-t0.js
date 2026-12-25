/* AOI 2026-12-25 (PR 946, Set C): the bed reference moved from 194.2 t (dp0 1630: the air nozzles counted as bed) to AN_BI.t0 131.9 t
   (dp0 1107 over the grate, D2-0-003, cfb.js AN_BI). The saved bed was settled by the DCS ash cooler band (DPICFG108, furnace DP) under
   the old reference, so the same furnace DP now means a bed lighter by the ratio of the two references (131.9 / 194.2, both cfb.js).
   Unscaled, the start reads the bed 1.6 x design: furnace DP above the SPEED CONTROL limit, all four coolers at speed, and a drain of
   ~3 t/h that needs ~20 h of plant time to reach the band. The heat side reads the bed as U.bedI / t0, so it keeps its ratio.
   Run it as the FIRST minute on the old save, before any minute of the new code: once the DP has passed the SPEED CONTROL limit
   (> 1900) the DCS holds all four coolers at speed until the DP is back under 1600 (DITL-21C / 21D band), so a carry made later
   leaves that latch set (seen 2026-12-25: all four coolers running at the start, the ash cooler inlet test found no idle one). */
(() => { const U = AN.unit, t0 = ((1092 + 15) * 15.507 * 7.684) / 1000 /* cfb.js AN_BI.t0 (not on the page scope) */;
  if (isFinite(U.bedI) && U.bedI > t0 * 1.3) U.bedI *= t0 / 194.2; })();
