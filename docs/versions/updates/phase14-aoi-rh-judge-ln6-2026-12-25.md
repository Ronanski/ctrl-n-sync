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

## Second part (same PR): air rows on one basis, O2 at the DCS air, gas mass closed, pair parked (AOI 12-25 evening)
- Total air / PA / SA: target = the DCS ABC-002 demand on the FAN-air basis (FE-FA1071 / 1081 venturis on the fan suction, PD-052 /
  053, so the measured air includes the APH seal leak): 446 / 486.8 / 616.0, PA 285 / 330 / 380, SA 137 / 132.8 / 212 (S1-LN54 ->
  BM -> S1-LN5 / LN12, other air FIFA1055 24, O2 trim on SA only and only above 220 T/H main steam, M.0101). FHI Fig 12 (furnace air)
  logged with its fan-air value. Tolerance unchanged. Set C passes as before.
- O2: 11.8 / 6.5 / 2.7 at the DCS furnace air (FHI Tab 2 stoichiometry, Fig 13 coal), with the method's zero test against FHI Fig 7 at
  the FHI air taken off (+0.2 / +0.18 / +0.27). The old 45 MW 12.7 used the fan air 446 as furnace air. Row now PASSES (Set C 12.12 /
  6.37 / 2.87): count 44 -> 45.
- Gas mass closed in the total air row: app backpass gas 3.6 % under FHI at 150 MW = the DCS furnace air (31.3 t/h less); nothing in the
  mole balance to fix.
- Main steam row: the pair (post-combustion out + coal heat above bed) parked with its numbers (45 MW MS / SH / CRH worse than Set C;
  load-down bed minimum 713.4 vs 725.5).
Derivation script and table: /mnt/project-files/phase14/aoi-dcs-air-targets-2026-12-25.md, aoi-backpass-2026-12-25/dcs-air-targets.py.
APH gas out and efficiency NOT changed (method basis under review).

## Third part (AOI 2026-12-25 evening): one leak source for the air rows, air heater gas out at the DCS air
- Air heater gas out target is now at the DCS air, gas WITH the seal leak mixed in (what the app gives): 100.3 / 111.6 / 126.5 C (45 / 90 / 150 MW). The method is a counterflow law calibrated only at Howden case 1A. It reproduces the four printed Howden per-load cases within +0.4 / 0.0 / -0.8 / -1.1 C. The leak is the printed Howden leak of the matching case, which is nearly constant with load. FHI 128.4 is logged. Row state unchanged: Set C 108.2 / 115.9 / 123.7 PASS.
- O2 target now uses the same printed leak: 11.5 / 6.3 / 2.6 (was 11.8 / 6.5 / 2.7 on a proportional leak law). Row state CHANGED by the target basis, not the model: 45 MW Set C 12.12 is 0.62 over, so the row is open again. Count 45 -> 44.
- Efficiency at the DCS air (89.3 / 91.0 / 91.3) is logged but not adopted. The efficiency script is calibrated at the MCR point, so its MCR value is not an independent check, and FHI prints no part-load efficiency. The target stays as before.
- Source files: phase14/aoi-dcs-air-targets-2026-12-25.md (CORRECTION) and phase14/aoi-backpass-2026-12-25/aph-howden-zero-test.py / aph-dcs-air.py.
