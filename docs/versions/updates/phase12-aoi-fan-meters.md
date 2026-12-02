# Phase 12 AOI: the PA / SA flow meters and the air heater leak against the drawings (2026-12-02)

Ask (coordinator, group 2 of the 13 fails): make the model's flow transmitter locations and air paths match the PC read
/mnt/project-files/phase12/yua-fa-flow-reads-2026-12-03.md.

## Result: the model already matches; no model change
- FE-FA1071 / 1081: venturis on the PAF / SAF suction (K1AU3-A1-0-001 RA PD-052 / PD-053), before the fans and the air heater. The model
  feeds FIFA1071 / 1081 the fan air and takes the Howden leak off after them (boiler.js anAphLeak, unit.js bed balance): same place.
- ABC-006: temperature compensation only, TAF = FIFA1071 + FIFA1081 + FIFA1055 with no leak correction: the logic as drawn (netlist).
- The cold PA branch to the coal feeders (10", between PAF and APH): read by FT-FA1071, enters the furnace through the feeders, so the
  furnace air mass is right. Its size is NOT IN DOCS: it is not split off the air heater PA.
- Citation fixed: the Howden leakage table is OMM Sheet 17 (Technical Data 2.0), not Sheet 16 (motor data). Values unchanged.

## Why the 150 MW furnace air is 567 T/H, not FHI Fig 12 596
- The DCS sets the air: S1-LN5 at boiler master 81 T/H = 616 T/H at the fan side (DCS design base box: coal 81 T/H at 4450 kcal/kg,
  total air 606, PA 380, SA 200, FA 26). Less the 53 T/H seal leak: ~563 into the furnace.
- FHI (coal 89 T/H at 3662 kcal/kg) needs 596 into the furnace = 649 at the fan side (Howden duty 1: 612.7 PA + SA in + FA 26 = 639).
- So two design documents differ by ~5 % at MCR; the logic is never changed to meet a design curve (rule). The 150 MW bed 882 C,
  Fig 8 858 C and spray 16 T/H follow from it (phi 0.85 at u 0.975). No model form error found.

## Open (not changed)
- Howden duty 4 (85 %) leaks 32.6 / 18.1 t/h against 34.0 / 19.0 at duty 1 with 13 % less air: the leak is nearly fixed. The model's
  leak goes with the flow because its PA system pressure is a pure square of the flow (no static bed head). Effect is at part load only.

## Tested
- Comment-only change in boiler.js and sweep-judge.cjs; Rule 0 guards.
