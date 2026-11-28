# Phase 11: the feedwater row pairs the storage rate with the feedwater of the same minute (NANA, 2026-11-29 PHT)

## Why
The feedwater flow row compares the feedwater against HB steam + s.dMdt, the boiler water storage rate. s.dMdt is the mass change
over the minute BEFORE the sample (backward difference). The row compared it with the feedwater reading at the END of that minute,
which is half a minute late. At the 71 MW hold after the ramp, the drum level loop moves the feed fast (218 -> 206 -> 198 T/H), so
the end reading alone is 5 ~ 6 T/H off the minute. With the minute mean (trapezoid of the two samples, s.FWfm), the mass balance
FW - steam - storage closes within -0.6 ~ +1.8 T/H on every minute of the 90 -> 60 MW leg.
Physics: a mass balance over one interval uses the flows of that interval. Target and tolerance unchanged. Team decision (design source +
physics, user 2026-11-29 1:01 AM rule).

## Tested
Re-judge of the main 57f6332 full run (/mnt/project-files/phase11/sweep-main57f6332-2026-11-29.md samples): feedwater flow 279/282 ->
282/282 PASS; every other row has the same counts. Total 9 -> 10 / 22.
