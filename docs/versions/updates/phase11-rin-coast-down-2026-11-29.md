# Phase 11 RIN: turbine generator coast-down from physics (2026-11-29)

Item from the Phase 12 trip test (YUI): after a trip the shaft fell 3600 -> 0 rpm in 600 s on a straight line (6 rpm/s, NO-SOURCE).

## What changed
- `src/analog/engine/unit.js` new `anTbCoast` replaces both straight lines (with and without the TCS):
  - The swing equation with no steam and no grid: 2 H S w dw/dt = -P_loss(w), w = rpm / 3600.
  - 2 H S = 2 x 4.01 x 176.5 = 1,416 MJ. Source: Hgen from the generator data sheet GAE-2013-0136 R2; GD2 23,700 + 16,200 kgm2 gives 709 MJ at 3600 rpm.
  - P_loss is made of two parts:
    - The generator losses U.genT.L from anGenTemp (YUI). Friction and windage are 875 kW x w^3 (type test LM-GEE-2014-0822 R0 p31). Field and core losses count only while the machine is excited.
    - The turbine bearing / mechanical loss AN_TB.mech 1.55 MW x w^2 (journal bearing friction, Petroff; DERIVED form).
  - The post-trip steam expansion block now adds only the steam work. The losses are taken once, in anTbCoast. Before, they were taken twice while the steam was still expanding.

## Tested (headless, trip from 150 MW, main 0dda1c4 + this change)
- Start of the coast: 6.1 rpm/s (CALC 6.2 at 2.42 MW = 1.55 + 0.87, excitation off); it slows as the losses fall with the speed. The probe stepped 0.5 s; the times below are plant seconds.
- Time to each speed:
  - 3000 rpm at 111 s;
  - 1800 rpm at 452 s (CALC 440 s);
  - 900 rpm at 979 s;
  - 300 rpm at 1903 s;
  - 122 rpm at 45 min.
  - Before the change: 1800 rpm at 300 s and 0 rpm at 600 s.
- Guards pass: no-fit, no-snapshot, one-path, u-const.
- tests/lanes/model/turbine-rejection.cjs: PASS.

## NOT IN DOCS
- The measured coast-down time of this unit.
- The turbine blade windage with no steam. With the vacuum held it is small; it is not modelled. With the vacuum broken the coast would be shorter.
- The split of the 875 kW between bearings and windage.
- The mixed-film bearing torque at a few rpm. Below 4 rpm the turning gear takes the shaft (tcs.js).
