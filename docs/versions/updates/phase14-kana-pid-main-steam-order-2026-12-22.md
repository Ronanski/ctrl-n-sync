# Phase 14 KANA: Drum and superheaters page, main steam line order vs the P&ID (2026-12-22)

Finish-list row "Drum, SH, RH, sprays, drains, vents: pages vs P&ID".

## Checked against K1AU3-PD-011 (rev 0; read 2026-11-28, /mnt/project-files/rin-ms-line-pd011-2026-11-28.md)
Along the main steam line from the finishing SH outlet header: FT-MS1031 -> PT-MS1002 -> TE-MS1004 -> blow-off take-off MS-1-008
(PCV-MS1001) -> ZV-MS1001 -> drain to the blowdown tank -> V-MS1001 -> ... boiler / turbine scope line -> HP bypass take-off.
The two orifice drains to the deaerator (OR-MS1001 / 1002, YUA read 2026-11-27, PD-011 rev D F-5, PD-014 B-6/7) are on the turbine side.

## Found and fixed (finding a)
The page drew PT-MS1002 after the blow-off valve, and the two orifice drains before it (boiler side). Now
(`src/ui/plant/hx/hx-page-boiler-steam.js`): steam flow -> pressure -> blow-off valve -> safety valve -> orifice drains -> to the turbine.
Positions only; same tags, same values.

## Also compared (no change, finding b)
- Reheat steam page, main steam: PT-MS1006 / TT-MS1007 -> HP bypass take-off (V-MS1003, PCV-MS1020) -> MV-MS1391 / MV-MS1392 ->
  two lines to MSV(B) / MSV(A), as PD-011.
- Reheat steam page, cold reheat: PT-CR1003 / TT-CR1004 -> desuperheater (TCV-FW1150 spray) -> TT-CR1005 -> reheater inlet header,
  as PD-012 E-3 (docs/phase9/pid-positions-2026-11-27.md).

## Tested
- Picture of the page at 150 MW, before and after (built app, Operator, start "150 MW").
- tests/regress/ms_page_values.js: ALL PASS (values on the page unchanged).

## Rest of the row (PC read 2026-12-22 of PD-011 / 012 / 017 / 019 Rev D, RB p.5 / 6 / 11 / 13; private project file
/mnt/project-files/phase14/kana-drum-sh-rh-pid-reads-2026-12-22.md)
Same order on the pages (finding b): ECO 1 > 2 > 3 > drum; drum > steam-cooled backpass walls > SH panel 1 (TT-BR1110 / 1120) > spray 1
> TT-BR1130 / PT-BR1130 > panel 2 (TT-BR1140) > spray 2 > TT-BR1150 / PT-BR1150 > finishing SH; spray lines XV > strainer > TCV (SH 1,
SH 2, RH, HP bypass); CBD MV-BD1002 > flash tank T-1050 (ZV-FS1001), MBD MV-BD1001 > blowdown tank T-1051; drum safety valves
ZV-BR1001 / 1002; SH to RH MV-BR1391 off the panel 2 inlet line into the RH inlet after the spray; HP bypass V-MS1003 > PCV-MS1020 >
spray > PT-MS1021 / TT-MS1022 > cold reheat after XV-CR1901; aux steam MV-AS1011 in before XV-CR1901, aux steam and No.2 HP heater out
after it; hot reheat PT-HR1001 > TT-HR1002 > ZV-HR1001 ~ 1003 / vent MV-HR1391 > PT-HR1003 > TT-HR1004 > CRV(A) / (B) and V-HR1001 >
PCV-HR1010 (spray XV-CD1114 > TCV-CD1115).
Fixed (finding a): the label "Lower ring header drains" on V-BD1005 ~ V-BD1021 also covers the two evaporator drains (BD-1-005 / 006,
V-BD1005 ~ 1009): now "Furnace and evaporator bottom drains".
Not on the sheets: safety valve set pressures, Cv, tube and riser sizes (not needed for the order).

## Newer revisions on Rev D (PC read 2026-12-22, same private file, section 6)
PD-012 Rev 2 (2016-05-20): the RH start-up vent branch (V-HR1003 > MV-HR1391, signal from PI-HR1003) now leaves the hot reheat
line before the three RH safety valves ZV-HR1001 ~ 1003. Fixed (finding a): Reheat page reordered (vent at x 560, safety valves
x 705, PT-HR1003 tap x 850). Picture checked at 150 MW; tests/regress/ms_page_values.js ALL PASS.
PD-011 Rev 2, PD-017 Rev 2, PD-019 Rev 1: spray tags and order unchanged; drum drains V-BD1001 ~ 1003 normally closed (valves
not drawn on the page, no change); PT-MS1901-1 / -2 after MV-MS1391 (not on the page, no change).
PD-012 Rev 2 also adds TE / TT / TI-HR1010 on the LP bypass valve outlet (I/O AI0870, alarm list HIGH 220 °C, DITL-83 rows 15 / 20
warming valve): now shown on the Reheat page as "Valve outlet" (plant model value of that point). Picture checked; ms_page_values ALL PASS.
