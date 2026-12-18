# Phase 14 row 79: turbine thrust bearing failure trip (2026-12-18, YUI)

## Ano ang binago
- `tcs.js`: the turbine rotor position `U.loRp` (mm, ZE-STn003-1 / -2 / -3): 0 in service (the TSI zero is set with the rotor on its active thrust face, API 670 practice; the thrust pad oil film 0.01 ~ 0.05 mm, Khonsari & Booser, Applied Tribology, is far under the 0.6 mm alarm). The trainer faults 'tb.thrF' / 'tb.thrR' wipe the front / rear pads: the rotor moves 0.02 mm/s (trainer scenario rate, not plant data) and that thrust bearing metal runs hot (+60 C x speed / 3600 x wear / 1 mm, the no-film rise already used for the bearings).
- `tcs-trip.js`: IBD TA-12 inputs ZE-STn003-1 / 2 / 3 TURBINE ROTOR POSITION read U.loRp.
- `tce-io.js`: Modbus 30088 ~ 30090 ZE-ST1003-1 / 2 / 3 are model rows (were "needs"); `tests/regress/hx_values.js` NOVAL drops them (they show a value now).
- `world.js`: the two faults in the Plant menu.
- `tests/scenarios/phase14-ibd-trips.cjs`: thrust-plus / thrust-minus cases.

## Sinubok (save point st150, headless)
- thrust-plus: 0 mm, no trip 10 s; fault -> trip at 41 s at +0.82 mm, first out THRUST BEARING FAILURE (FRONT) ABNORMAL TRIP.
- thrust-minus: trip at 60 s at -1.20 mm, first out THRUST BEARING FAILURE (REAR) ABNORMAL TRIP.
- Static checks PASS, build --check SAME. hx_values runs in CI.
