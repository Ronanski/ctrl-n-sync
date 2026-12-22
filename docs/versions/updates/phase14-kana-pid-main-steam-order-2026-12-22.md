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

## Not done yet
- Hot reheat line, drum vents and drains, SH / RH safety valves against PD-012 / PD-019 rev D: the sheet reads are being made on the PC.
