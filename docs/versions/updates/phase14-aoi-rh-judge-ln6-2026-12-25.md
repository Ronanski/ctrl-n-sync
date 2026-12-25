# RH outlet and hot reheat judged on the DCS curve (AOI, 2026-12-25)

What changed (judge targets only, no model or logic change):
- RH outlet temperature row: target = DCS ABC-020 S2-LN6 (TICHR1002A SV, input S2 SI0120 unit load demand; points 37.5 MW 480,
  75 MW 520, 112 MW 538, flat above) at all three loads: 488 / 527.3 / 538 (was 488 / 541 / 541). Tolerance unchanged (5 K).
  FHI Fig 6 / Tab 3 541 logged beside it (DCS wins, user 2026-12-05; coordinator 2026-12-25).
- Hot reheat temperature at the turbine: S2-LN6 less the hot reheat line loss from the pipe geometry (class HW6 on the as-built isos
  K1AU3-P3-1-002 R7, insulation K1AU3-P1-0-001 p6: 87 kW at 538 C, scaled by (T - 30) / 508, IF97 at the HB flow and pressure):
  -0.97 / -0.57 / -0.34 K, so 487.0 / 526.7 / 537.7 (was HB 505 / 538 / 538, logged). Tolerance unchanged.
- ACCEPTANCE: both rows pass on Set C as merged (RH 488.8 / 528.3 / 538.4, hot reheat 487.8 / 527.7 / 538.1); count 42 -> 44.
- ACCEPTANCE main steam row: the coal-heat-above-bed form recorded as an OPEN check (parked, not wrong): 45 MW main steam rows pass
  with it, but the 90 -> 45 MW bed falls to 713.5 C (judge operator) / 720 C, ~20 K lower steady bed; revisit with the backpass result.
- phase14-aoi-setC-2026-12-25.md: the st150 remake had 4 plain minutes, not 2 (wording fixed).

Tested: tests/lanes/qa/acceptance.cjs PASS (44). Values from the Set C judge runs of 12-25 (150 MW hold, 90 MW and 45 MW settled legs).
