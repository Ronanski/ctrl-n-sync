# Phase 14 AOI 2026-12-26: ACCEPTANCE recount on the merged physics (C3); SO2 in the judge log

- `docs/ACCEPTANCE.md`: every Part 1 row and the count now carry the C3 recount (150 / 90 MW from run C3, 45 MW from C3x with the
  pressure steady on its goal), main = 970 + 980 + IDF damper 988, st150 of PR 992. Full list: project files
  phase14/aoi-recount-57-C3-2026-12-26.md.
- Count stays 44 with other rows: gained main steam at the turbine, SH outlet temperature, cold reheat, efficiency (45 MW); lost hot
  reheat and RH outlet at 45 MW, SH spray at 90 / 150 MW, heat rate at 90 MW (all four also on the morning base B, so not from
  970 / 980 / damper; cause being traced). 8 h hold running.
- `tools/accept/part1.cjs`: each minute sample and the window summary now hold the stack SO2 control AICFG10571 (ppm, SV, mode); the
  45 MW limestone row is judged by SO2 at its SV. Read on the C3 tree from the C3x end save: 196.6 ppm (194.8 ~ 201.0) at SV 200, AUTO.
