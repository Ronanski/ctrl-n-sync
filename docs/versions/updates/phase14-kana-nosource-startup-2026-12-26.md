# No-source values, KANA half (pipes, volumes, vessels, pumps, heat exchangers), start-up first: batch 1 (2026-12-26)

Split with YUI (YUI: valves / actuators / strokes, motors, switches, electrical / TCS, Cv rows, IDF damper). Count by
`node tools/check/no-source.cjs` on main: 82 -> 80.

1. `unit.js` AN_AS.cdaGl (air into the condenser through the LP glands before the gland steam is in service, start-up vacuum pulling):
   0.00072 -> 0.000623 m2, DERIVED from a real source. The glands are the same labyrinth that passes the seal steam to the condenser in
   Hitachi HB PPE-14-0725 R1 case 1: No.3 PKG 372 kg/h from the header at 1.353 ata (HP leak enthalpy 767.5 kcal/kg = 369 C, IAPWS)
   to 0.0714 ata. Labyrinth law m = K sqrt((P1^2 - P2^2) / (R T1)): air at 1.0332 ata and 30 C into full vacuum = 525 kg/h (was 610,
   no source). CdA by the model's own anAirOr at 30 C. Effect: 14 % less gland in-leak while the glands are unsealed.
2. `model/cooling.js` closed loop with no pump: the room temperature 30 C now cites the plant design ambient (insulation design
   K1AU3-P1-0-001 "(6) Insulation class": cladding 60 C at 30 C ambient). Real source, number unchanged.

Searched, still open: cfb.js CAST XL 110 T cp / k (Calderys public brochures 2025-10 / 2026-08 list CAST XL 140 only, no k; no
data sheet for XL 110 T found).
Tested: tools/check/no-source.cjs PASS (80). The start-up vacuum run is in the Cold scenario lane (CI). Not tested locally: a start-up run.
