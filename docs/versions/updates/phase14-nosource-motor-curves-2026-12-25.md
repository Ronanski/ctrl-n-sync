# Phase 14: pump motor winding values from the TECO motor documents (2026-12-25, YUI)

Source type: maker document (TECO motor data sheets and "TIME - CURRENT AND THERMAL LIMIT CURVES"), read from the PC 2026-12-25. Only numbers and page citations are in the code; the documents stay on the PC.

## What changed (src/analog/engine/unit.js, AN_MT)

Winding time constant `tauWm` (was the general 900 s, NO-SOURCE), the same method as the fans: the cold thermal limit curve at 200 % current, tau = t / ln(4/3) (IEC 60255-8, k = 2).

- BFWP motors (TECO AEZW 3500 kW 2 P, "Boiler Feed Water Pump MOTOR DATA SHEET" p.10): about 240 s at 200 %, tau 834 s.
- CEP motors (TECO AEJG 325 kW 4 P, K1AU3-D1-0-044 R0 p.30): about 255 s, tau 886 s.
- Seawater pump motors (TECO AEHC 2050 kW 14 P, FE14A721T1 ..., K1AU3-D1-0-064 R0 p.31): about 448 s, tau 1,557 s.
- Aux. cooling water pump motors (TECO AFJH 300 kW 4 P, FC143631B1 ..., K1AU3-D1-0-033 R1 p.21): about 247 s, tau 859 s.

Running winding temperature of the seawater and aux. cooling water pump motors (was a flat 85 C, NO-SOURCE): the CEP form T = ambient + rise x (I / I rated)^2 with the model current.

- Seawater pumps: 260 A at 100 % load, stator rise 80 C at S.F. 1.0 (spec table 3A057H238-05900 REV.04, K1AU3-D1-0-064 R0 p.26).
- Aux. cooling water pumps: FLC 32.1 A, stator rise 80 C at S.F. 1.0 (3A057H186-73455 REV.01, K1AU3-D1-0-033 R1 p.10).

Curve readings are pixel reads of the log scale (about +-5 %).

## Count

Open NO-SOURCE marks 91 -> 90 (the BFWP tauW mark). The flat 85 C winding mark stays for the FA blowers only; bearing 55 C and vibration 1.8 / 2.2 mm/s stay open (the data sheets give vibration only as a no-load limit, below 2.5 mm/s 0-P).

## Not tested

No live run; the change moves only motor winding temperatures (no logic, tag, alarm or link change).
