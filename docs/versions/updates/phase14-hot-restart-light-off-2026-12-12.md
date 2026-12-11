# Phase 14: Hot restart light-off reaches the coal permit (2026-12-12)

Hot restart (save hot-815, a 150 MW trip cooled by the physics) stopped at bed 651 C on oil 8 T/H for 100 min and never reached
the 700 C coal permit (M.3339). Not a plant model bug: two test operator steps were wrong.

- `tests/scenarios/phase12-cold/base.cjs` air guard: it held the PA flow at 230 T/H while only oil was in. PRIMARY AIR FLOW L.L.
  (M.3131) trips the boiler only when the oil goes out, and OPERATOR_GUIDE 1.3 says "bawasan ang hangin sa minimum" after the
  light-off. The PA part now acts only once coal is in (U.Fc > 0.1 T/H); the SA part (burner ignition air) is unchanged.
- `tests/scenarios/phase12-cold/w1-warm-hot-light-off.cjs`: the Hot save holds LICBR1001A / FICFW1007 MAN 18.3 % from the trip, so
  ~215 T/H of feedwater went in against 60 ~ 80 T/H of steam; stage 2 then ran to DRUM LEVEL H.H. in 60 s. The operator now puts
  LICBR1001A and FICFW1007 MAN 0 (FICFW1007 MAN follows the LICBR1001A MV), the start-up valve LICBR1001B AUTO feeds the drum
  (OPERATOR_GUIDE step 1 drum level, 4.2).

Bisect note: the earlier "first bad commit 20a4393" was the merge point of the air guard branch (ebc5890); reverting the 20a4393
world.js change on main changes nothing (same 651 C).

Results (current main build, hot-815 save):

| Step | Before | Now |
|---|---|---|
| w1 bed at 20 min | 599 C, plateau 651 C | 705 C, coal permit at 19 min |
| Stage 2 (coal, vacuum, HP bypass to 123) | DRUM LEVEL H.H. MFT | PASS (AT 123) |
| Stage 3 (roll, sync, 45 MW) | not reached | PASS, 45 MW at 60 min |
| Stage 4 (three feeders, burners out) | not reached | MFT at D12 (open, next item) |

Cold stage 2 (cold-coal-permit-40ksc save) with the new air guard: PASS (AT 123).
