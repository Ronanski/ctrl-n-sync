# Phase 14: NO-SOURCE batch 4, langis ng turbine at vibration (YUI 2026-12-18)

227 -> 222 na value na walang source. Lahat sa `src/analog/engine/tcs.js`.

- EOP discharge 1.6 (walang source) -> 2.5 kg/cm2 = rated point ng EOP, 1,900 L/min at 2.5, 22 kW DC125 (Operation Manual p.31 / lube oil unit; project file tcs-design-values-2026-11-28.md 5b).
- Bearing oil sa EOP lang 1.6 (walang source) -> 0.90 kg/cm2, DERIVED: orifice ang bearings (P ~ Q^2). Daloy ng bearing sa MOP = duty ng cooler: m cp 76.5 kW/K, turbine oil VG32 sa 55 C cp 2.02 kJ/kg K, 838 kg/m3 (Cragoe) -> 2,713 L/min = rating ng MOP 2,700 L/min. 1.84 x (1900 / 2713)^2 = 0.90: lampas sa VERY LOW trip 0.7 (TA-13), kulang sa 1.05 reset, kaya hindi mare-reset ang turbine sa EOP lang.
- COP discharge LOW alarm: ang pangalan sa I/O list ("FOR COP (A) AUTO START") ang nagsasabi na ito ang auto start contact (TCE305 CPL A005).
- Vibration sa critical speed: dating bell 0.03 mm (walang source) -> unbalance response ng isang mode, X = e r^2 / sqrt((1 - r^2)^2 + (2 z r)^2), AF = 1/(2z) = 2.5 (hangganan ng API 612 / 684), e para 0.04 mm sa 3600. Turbine rotor 1550 (bearing 1 / 2), generator 1510 (bearing 3 / 4). Pinakamataas 0.08 mm, ilalim ng HIGH 0.125.

Sinubok: tcs-motors lane OK (EOP tumatakbo kapag patay ang 2 MOP), tcs_ibd_devices, tcs_faceplates PASS, static checks PASS. Hindi sinubok: buong roll (preroll start-up), dahil walang trip na binago sa ilalim ng 0.125.
