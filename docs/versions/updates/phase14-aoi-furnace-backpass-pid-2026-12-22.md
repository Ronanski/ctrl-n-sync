# Furnace / back pass pages against the latest P&ID (AOI, 2026-12-22)

Finish list row 67 (furnace, bed, cyclone, back pass): the pages were drawn from the 2014 "For Approval" flow diagrams (Rev A). The
latest set is on the user's PC (LMYP-1 P&ID rev0~rev4, index 2016-11-03); it was read there, read-only, on 2026-12-22:
PD-051 Rev 1 (2015-08-24, PDF p.42), PD-052 Rev 2 and PD-053 Rev 2 (2016-05-20, p.43 / 44), PD-054 Rev 0 (index; read from Rev A).

What the operator sees:
- Furnace and flue gas page: the gas path and the order of the banks match Rev 1. Reheater pass TT-FG1100 > RH bank 1 > TT-FG1102 >
  ... > TT-FG1108 > economizer 2R > damper TCV-FG1116 > TT-FG1110; superheater pass TT-FG1101 > finishing SH 1 > ... > TT-FG1111 >
  economizer 2S > damper TCV-FG1117 > TT-FG1113; then economizer 1, air heater, precipitator, ID fan, stack. Rev 1 additions
  (DPT-FG1183 / 1184, coupling tags LO1756, two precipitator outlet pressures) were already on the page.
- Bug, fixed: "Reheater 1 inlet" TT-FG1100 (I/O list STN104 AI0448, gas above reheater bank 1) had a value in the plant model
  (boiler.js field rows, hx.js gBank.wl) but was not on the page. It is now the first row of BACK PASS, REHEATER SIDE (825 C at 150 MW).
- Combustion air page: matches PD-052 / PD-053 Rev 2 and PD-054 (same trains and order; only duct sizes and the silencer numbers
  S-1053 / S-1054 changed, which the page already used). Page source notes now name the revisions.

Tested: page built and opened at the 150 MW start (pictures before / after in the project files). Not tested: no logic or plant model
change. Left for row 67: the sootblower page against PD-015.
