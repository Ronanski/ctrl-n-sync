# Phase 14 AOI 2026-12-26: the 150 MW start save re-settled on the combined physics

- `src/data/st150.txt`: re-settled 90 plant min (`tools/steady150/settle.cjs 90`) on main + PR 970 (cyclone / seal pot casing loss),
  PR 980 (air heater eps-NTU law), PR 988 (IDF inlet damper qd 30.0), with PR 981 / 983 / 986 / 987 test tools. Same file as the
  combined run C3 used (project files phase14/aoi-diag-2026-12-25/sweepBS/st150-C.txt).
- Judged run C3 from it (150 -> 90 -> 45 MW, fixed operator, HB-goal guard): no row passing on the base lost at any load; load-down bed
  minimum 731.8 C (rule: at least 730). Extra 45 MW leg C3x (pressure steady on goal) gives the 45 MW rows.
- Physics files on main equal the C3 tree (src/analog diff empty); main only adds UI / controls-audit / Hot-Warm maker changes (PR 984, 985).
