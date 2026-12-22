# Closed cooling loop heat capacity from the isometrics (2026-12-22, YUI)

- `cooling.js` loop node 180,000 kJ/K (about 43 m3, NO-SOURCE) -> **248,000 kJ/K, DERIVED** (`AN_ACW_M`, kept outside AN_ACW so a save cannot bring back the old number).
- Pipe: Unit #1 Cooling Water Piping Material List K1AU3-L1-1-115 (BOM in K1AU3-P3-1-101 R25, items 303 ~ 318) x ASME B36.10 bore = 51.64 m3 water, 59.7 t steel.
- CCWHE: Hisaka A446382 R3 (K1AU3-D1-0-041 p4) holding volume 815 L (aux. cooling water side) x 2 in service.
- Water 53.27 m3 x 992.2 x 4.18 = 220,950 + steel 59.7 t x 0.46 = 27,470 kJ/K. Users' cooler water side still NO-SOURCE (lower bound).
- Test: `tests/regress/mu_ccw_model.js` (its warm-up check reads the loop constant; was 180,000) ALL PASS from the 150 MW start state; SWBP-off warm-up 33.7 -> 45.7 C in 10 min.
- `unit.js` TT-AS1017 note: location from E2-0-102 TG Area p17 (GL.+18650, AS-1-013 3") and PD-014 Rev 2 order (AOI PC read). With PV-GS1031 shut the sensor is fed through the 1" orifice branch RO, so G17 stays NO-SOURCE on the orifice bore (not printed). Comment only.
- L27 / L28 manuals (AOI read): no level switch dead band, no limit switch end points, no ash cooler inlet valve travel, no PSL-PA1043 dead band (E2-0-135 lists PA1705 / IA1706 only). Those 4 marks stay.
