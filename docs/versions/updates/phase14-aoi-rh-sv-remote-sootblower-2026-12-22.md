# RH set point REMOTE in the Cold test operator; sootblower page vs PD-015 Rev 0 (AOI, 2026-12-22)

## RH outlet set point at 45 MW (coordinator lead)
At the Cold-chain save `phase14/cold-45mw-lineup-after-loaddown-2026-12-22.json` TICHR1002A showed SV 538 C at 45 MW, but ABC-020
S2-LN6 gives 488 C there. Traced on the sheet: the SV switch of TICHR1002A (AMT, inputs: HICHR1002A.MAN select, SI0206 = LN6 488.0,
operator SV 538) stood on its LOCAL leg. The logic is right: a force manual (HICHR1002A.MAN, 1:B) puts the switch on LOCAL and it stays
there until the operator selects REMOTE ("SV: LOGIC" on the faceplate; plant.js "force manual cancels REMOTE"). The Cold test operator
(stages 5 and 6, `rhAuto`) set AUTO with SV 538 and never selected REMOTE, so the SV stayed 538 at every load.
Fix (test operator only): `rhAuto` now selects REMOTE after AUTO. Check from the save: REMOTE -> SV 488.0 at once, 484.8 after 5 min
(load falling to 40.6 MW, LN6), TICHR1002A MV 100 -> 58.5, RH damper HICHR1002A 75 -> 31.5 %.
This does NOT explain the open 45 MW reheat row of the finish list (rows 36 / 37): that run (Part 1, START=press45 from the 150 MW
start) already had the switch on REMOTE (SV 488); there RHT 497 sits above the SV with TICHR1002A at its MV low limit 50.
Not tested: the full stage 5 / 6 runs (over 2 h plant time); CI does not run them.

## Sootblower page vs PD-015 Rev 0
Latest PD-015 is Rev 0 (2015-01-15), read on the user's PC. Header order and the 14 levels match the page. Bug, fixed: the lowest level
N-1035 ~ 1038 was drawn under the No. 1 economizer; Diamond Power K1AU3-D1-0-007 type table p.11 puts it "above #1 ECO" (FL+20982).
The drain letters stay as the DCS I/O list names them (TT-SB1056 "(A)"); on PD-015 that thermocouple is on the header B drain.
