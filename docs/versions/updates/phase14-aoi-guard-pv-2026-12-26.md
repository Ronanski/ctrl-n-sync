# Phase 14 AOI 2026-12-26: the judge guard reads the PIC-COBM PV

What changed (`tools/accept/part1.cjs`, test tool only, no app change):
- The pressure part of the judge guard (12-25) compared the turbine-inlet main steam pressure in ata (`AN.unit.Pms`) with the
  PIC-COBM set point in kg/cm2g: about 1.03 + the line drop apart (~0.8 at 45 MW). It now reads the PIC-COBM PV (kg/cm2g), the
  pressure the set point is for. The 2 kg/cm2 limit is unchanged.

Checked: app now, 45 MW leg from the J3 save point (settle up to 120 min, steady rule): the guard reads PV 100.6 vs SV 98.0 and stops
the window (the hand-fired pressure, masters MANUAL below 220 T/H by ABC-001C, was still coming down). Same stop as before, with the
right units in the message.
Listed, not changed: the hand-firing test operator also reads Pms (ata) against the SV.
