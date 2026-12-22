# KANA 2026-12-22: water / steam / BOP pages vs the newest P&ID revisions (2015 ~ 2016)

Source: the P&ID set "LMYP-1 P&ID rev0~rev4" (index 2016-11-03) on the user's PC, read by AOI 2026-12-22 (read-only; private
project file phase14/kana-pid-latest-revs-2026-12-22.md, FHI property: only tags and page cites here). Before this, these pages
were checked only against the 2014 set (Rev D / Rev A / Rev C). Drum / SH / RH (PD-011 / 012 / 017 / 019) were done in PR 884;
furnace, air, gas and sootblower sheets are AOI's.

## Fixed (finding a)
- Auxiliary steam (PD-014 Rev 2, 2016-05-20, p.10): safety valve ZV-AS1001 now BEFORE the pegging steam valve PCV-AS1030 on the
  header (was after the users). Page: ZV-AS1001 x 760, PCV-AS1030 x 800, start-up ejector valve x 960, taps moved clear.
- Condensate (PD-016 Rev 3, 2016-10-26, p.12): the dump valve LCV-CD1110 goes to the open drain (page said "storage tank").
- Industrial water (PD-025 Rev 2, 2016-05-20, p.30): tanks T-0714 industrial water and T-0724 fire water (were T-0714A / B; the
  I/O list already names LT-IW0714 / LT-IW0724 so). Page names and tags changed; docs/phase9/equipment.json map entry for T-0714
  removed (the tag is now on the page itself).
- Bottom ash recycle (PD-071 R0, 2015-02-05, p.53): inlet gate valve XV-BH1759 (Rev A printed XV-BH1751; the I/O list is BH1759).
- Extraction (PD-013 Rev 2, 2016-05-20, p.9): MV-TS1400 is now on the drawing (pegging line TS-1-026): "not on PD-013" text fixed.

## Same on the page (finding b)
- PD-016 R3 curtain spray before FCV-CD1121, flash chamber sprays after it: the page already has this order.
- PD-018 R3: LCV order and fail-open unchanged; LS-HD1103 on LPH3 already on the page.
- PD-020 R2 ball injection lines swapped (T-1115 > SW-1-006, T-1116 > SW-1-005): lines not drawn, comment added.
- PD-021 R2 VT-CW1108 removed: never on the page. PD-022 R1 / R2: MCV-FA1043-x, XV-PA1043-x3 already as drawn; PSH-DO1043-x1 is an
  I/O list point with no page box (unchanged).
- PD-044 R1: AT tags, AT-SP1021 already on the Sampling page.
- PD-014 R2 TE-AS1017 and MV-AS1397: already on the page. The drain pot DP-AS01 replaces T-1125 on the drawing, but the I/O list
  and the turbine control logic still call MV-AS1393's vessel "gland steam drain separator": label kept (DCS name).

## Not on the page (no change)
Line sizes and numbers (PD-023, PD-024, PD-027, PD-062), hand valves, traps, vents, drains, purge air valve order of PD-062 2/2 and
PD-063 (no signal on the page), new items without an I/O point (PT-BH1750, SV-BH1060-A ~ D, PDS-FH1700, WT-CL1061, T-1065A ~ C).

## Tested (save point: "Start at 150 MW")
Pictures of Auxiliary steam, Industrial water, Bottom ash recycle, Condensate at 150 MW (labels clear). tests/regress/hx_values.js
ALL PASS (0 FAIL); tests/lanes/qa/phase9-gate.cjs PASS (349 / 349). Not run locally: as_page_values.js (CI). Plant model untouched.
