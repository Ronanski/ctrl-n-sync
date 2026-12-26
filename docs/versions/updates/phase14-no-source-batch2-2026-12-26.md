# No-source values, batch 2 of 2026-12-26 (YUI): two wrong forms fixed from the drawings

Count before: 85 open marks (tools/check/no-source.cjs, main after PR 971). After: 83. Baseline lowered to 83.

## 1. V-PA0013 is the inlet valve of plant air tank A, not a cross-tie to the instrument air

- Drawing: K1AU3-PD-023 sheet 1/6 Rev C zone E-F (flow diagram K1AU3-A1-0-001 RA PDF p.23) and Rev 2 (PC read 2026-12-23,
  project file phase14/pc-reads-2026-12-22/yui-batch-answers-2026-12-23.md item 14): the dryer header PA-0-021 6" feeds
  T-0705A through V-PA0013 (ball valve, drawn open, on PA-0-033-AA1W-6") and T-0705B through V-PA0029; each tank goes out
  through its check valve (V-PA0015 / V-PA0026) and V-PA0014 / V-PA0027 to the header PA-0-022 / 024. No PA -> IA line.
- Why it was read as a tie: sheet 2/6 (instrument air) Rev C prints the same tag V-PA0013 (and ZV-PA0004) on the inlet of IA tank
  T-0706A (line IA-0-030-SA1W-6"), a copy of sheet 1/6. The two lines were joined into one "tie" (unit.js, hmi-ia.js).
- Before: a free-air flow Kx 1500 m3/h per sqrt(kg/cm2) (no document) from the PA tanks into the IA tanks when V-PA0013 was
  opened; V-PA0013 normally closed. This was a wrong connection, not only a missing number.
- Now (unit.js AN_AIR_TKA / anAirStep): V-PA0013 normally open. Shut, tank A (10 m3) cannot fill; its check valve lets it out as
  soon as the header falls to it, so it holds its pressure while the header is higher and falls with the header below it
  (mass balance P x V). PT-PA0705-A shows tank A, PT-PA0705-B the header side. No valve hydraulics: a 6" ball valve.
- HMI: page "Instrument and plant air" button now "Tank A inlet V-PA0013" on the tank A inlet line; temporary page 03 draws the
  valve on that inlet; faceplate text says what it does.
- Test tests/regress/field_valves.js: the old case checked the wrong tie (IA tanks fed by plant air). Corrected to the drawing:
  V-PA0013 shut, PA compressor A trip: tank A falls with the header (4.821 / 4.821), compressor B fills tank B back to 8.158 while
  tank A stays 4.821; V-PA0013 opened: both 8.158. tests/regress/air_model.js unchanged and passing (valve open = same as before).

## 2. TT-AS1017 sees the warm-up orifice steam, on its own pipe

- Drawing: K1AU3-PD-014 Rev 2 (and Rev D, RB PDF p.8): TE-AS1017 on AS-1-013-DB1W-3" stands upstream of the bypass V-GS1032,
  MV-GS1030 and the 1" orifice branch around PV-GS1031 (already written in unit.js AN_AS). The orifice is 5 mm (Hitachi 310PK01-852
  R1, already used as AN_AS cvWu, the flow wWu).
- Before: with PV-GS1031 shut, the pipe of TT-AS1017 was tied to the gland header metal by G17 0.0433 kW/K (no document), and it
  used the gland header metal and loss (Mc17 / UA17) and the gland pressure.
- Now: the orifice flow wWu passes the sensor (with the feed valve flow), at the aux header pressure (upstream of both), on its own
  pipe AS-1-013 3" S40 10.1 m (isometric K1AU3-P3-1-101 R23 p27): 55.9 kJ/K, 4.28 W/K (ASME B36.10 + the TDA-15-046 R2 Att-2 loss
  basis already used for the other lines). Mc17 / UA17 stay with the gland header (TEGS1002).
- At 150 MW (Start at 150 MW, 20 min): orifice 72 kg/h, aux steam 269 C, TT-AS1017 settles toward about 248 C (was held near
  the 362 C header by G17). tests/regress/loop_source.js passes (Cold: no steam, no PV).

## Tests run (save point: Start at 150 MW and Cold of the app)
field_valves.js, air_model.js, loop_source.js: all pass. no-source 83, moc PASS.
