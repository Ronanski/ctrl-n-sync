# Phase 14 KANA: seawater line heights and siphon; no-source 118 -> 113 (2026-12-23)

## Seawater (model/cooling.js AN_SW_GEO, swPaths, swCal)
PLANT DOCUMENTS (PC reads of 2026-12-23, private project files kana-nosource-pc-reads(-2)-2026-12-23.md; numbers and page cites only):
- K1AU3-P2-0-001: 96" supply and outlet header GL +5.4; condenser nozzle flanges GL +10.995; water box inside top GL +14.3
  (K2MC3A-130, D1-0-039 R0 p.16); taps PT-SW1110-A1 / B1 GL +9.70, A2 / B2 GL +8.18 (M0-371 p.24, M0-370 p.23).
- Outlet line: 66" (ID 1,638) 8.035 m per path, 96" (ID 2,388) 211.2 / 213.8 m to the siphon pit, 3 elbows (M0-361 / 363 / 364 R5,
  PD-020 Rev 2, P1-0-002 R0 p.60); siphon pit weir crest GL +6.65 (R6 M0-372 p.8).
STANDARD / TEXTBOOK: Crane TP-410 losses (pipe fT L / D, elbow 14 fT, exit 1); IAPWS vapour pressure at 35.6 C.
Physics: all network pressures referred to the SWP gauge GL +1.8; the water leaves at the pit weir; the two condenser paths share the
96" line; the siphon top must stay above the vapour pressure (else the path separates and only its inlet side sets the flow). At rest
the column stands (7.65 m < 9.55 m): a pump stop does not break the siphon. The outlet valve design opening is DERIVED again: 39 %
(was 30 % with the outlet to the reference level). The 150 MW start was re-settled 15 min with tools/steady150/init/sw-outlet.js
(the valves moved 30 -> 39 % at 2 %/min). The transmitters read at their tap heights; tests/regress/cw_model.js expected readings
moved to the taps by the same derivation (inlet - 0.806, inlet - outlet - 0.155 kg/cm2), nothing widened.
FINDING (b, design data disagree): at the design flow the outlet taps read 0.19 kg/cm2, under the alarm list LOW 0.3 of
PT-SW1110-A2 / B2. With the vendor pump curve (EBARA 28 m at 18,900 m3/h) and the vendor tube loss there is not enough head for 0.3 at
GL +8.18 (needs 1 m more); the same disagreement as the MB-020 pressures (UNUSUAL, already in the report). The transmitter mounting
height itself is not in the docs (a transmitter below its tap reads higher, 0.1 kg/cm2 per metre). Not fitted.
Nothing moves during the hold: the first reading 0.40 was the old-reference value of the save, the 2 s transmitter lag takes it to
0.19 in seconds; valve 39.1 %, flow and the pit weir stay. The outlet valves are field (manual) valves with no DCS signal, so no logic
holds that pressure. If the field operator throttles them (Crane model above): 37 % = 0.26 kg/cm2 at 37,262 m3/h, 35 % = 0.33 at
36,611 m3/h (-3 % seawater). DECIDED (coordinator 2026-12-23, project rule "DCS wins over FHI": the alarm limit is the plant's own, an operator does not leave a
standing alarm): the NORMAL LINE-UP of the outlet valves is cooling.js swLineup = the largest whole-% opening that keeps the outlet taps
at or above the LOW 0.3 with 2 SWP + 2 SWBP and S-1502 at its backwash DP = 35 % (AN_SW_V0; the 150 MW start re-settled 10 min more,
39 -> 35 % at 2 %/min). At 150 MW: seawater 36,428 m3/h = 3.6 % below the 37,800 design (written down here), condenser 34,347 m3/h,
SWBP 2,081 m3/h, outlet 0.32 kg/cm2 (no alarm), vacuum 0.0677 ata (PT-CD1110 HIGH 0.1), outlet water 35.0 C (TE-SW1110 HIGH 46),
closed cooling water 30.7 C (TE-CW1153 HIGH 40); steady over a 5 min hold. The physics is the same at any opening.
Tested: tests/regress/cw_model.js ALL PASS (150 MW start: 2 SWP 18,801 m3/h each, PG 1.86, condenser in 0.672 / out 0.192 kg/cm2,
outlet 40 -> 22 % = inlet up / flow down, all SWP stopped = no flow, inlet -0.311 (the standing siphon column at the tap), SWP B soft
start 1,040 A, discharge valve 10 % / 100 %). Headless world from the 150 MW save point, 10 min hold: 151 MW, seawater 37,595 m3/h,
vacuum 0.067 ata, steady; all SWP stopped: no flow, siphon top 2.48 m absolute (above the 0.58 m vapour limit: the column stands).

## Other values of the KANA half
- Removed: the made-up spread between the elements of one bearing / winding / vibration pick-up (unit.js AN_MT, +0 ~ 2.5 C /
  +0 ~ 0.3 mm/s): one metal, one value (first principles). Deleted: AN_UNIT.vacDn (read by nothing since 3.2.3).
- DERIVED: fan motor winding time constants from the TECO time-current curves (200 % point) through the IEC 60255-8 cold form:
  IDF 1,356, PAF 1,078, SAF 1,043 s (was 900 s). Closed cooling water share rule: parallel users with fixed losses (first principles).
- Count: no-source 118 -> 113.
The Warm / Hot starts (src/data/stwarm.txt / sthot.txt, made by real clicks, tools/startsaves) carry 40 % from their own runs and
are not changed here: at 40 % the outlet reads below 0.3 at full seawater flow, so the field operator sets 35 % on the way to load.
tests/regress/cw_model.js at 35 %: ALL PASS (2 SWP 18,214 m3/h each, PG 1.92, in 0.759 / out 0.321 kg/cm2).
