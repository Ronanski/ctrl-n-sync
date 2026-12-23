# Test operators: typed numbers audit, main steam pressure SV, furnace draft select finding (KANA, 2026-12-24)

Test operator and check changes only. No plant model, logic sheet or save point changed.

## 1. Furnace draft back to HYDRAULIC CONTROL (Warm / Hot): found, NOT scripted yet

How ABC-008 selects the mode:
- M.0202 is a flip-flop that means HYDRAULIC CONTROL.
- It is set by M.0200 HYDRAULIC CONTROL SELECT (TPS 2 s) AND |damper station − LN13(coupling MV)| < 1 %.
- It is reset by M.0201 DAMPER CONTROL SELECT.
- In DAMPER, M.0205 forces PICFG108 (the coupling) to MANUAL.

The Warm / Hot light-off (w1) selects DAMPER for the ID fan start and never selects HYDRAULIC again. So the Warm / Hot load saves run with the coupling MANUAL 70 % and the furnace on the damper.

Tried from save points on 2026-12-24:
- **At 150 MW** (phase14/hot-150mw-2026-12-20.json): damper MAN and +1 % steps, with the coupling trimming the furnace.
  - The changeover itself works: furnace −48 ~ −1 mmH2O, PICFG108 AUTO at −15, no trip.
  - But once both draft stations are MANUAL, the drawing forces the boiler master to MANUAL (ABC-001C M.2013 = 1) and the O2 trim too (ABC-002 M.0103 = 1).
  - Both stay forced after the change: PIC-COBM A is refused, and MSP goes 123 → 130 in 2 min.
- **At 150 MW with the damper kept AUTO** and the coupling lowered by hand: the damper PID is too slow (+0.8 % in 5 min).
  - With 1 % coupling steps every 20 s the furnace ran to +120 mmH2O. Stopped.
- **At 45 MW** (phase14/hot-45mw-2026-12-20.json), below 220 T/H, where the BU-CMD already holds the masters MANUAL:
  - Coupling trim at most 1 % a step: furnace −79 at the start.
  - Trim at most 2 % a step: −91 ~ +6.
  - Trim at most 3 % a step: steady swing −37 / −1.
  - The 45 MW furnace gain on the coupling is about 6 ~ 12 mmH2O per %, too high for hand steps.

- **In the Warm / Hot line-up, right after the fans start** (no fire, masters MANUAL anyway; w1 from the Hot start screen save):
  - First try (damper MAN, coupling trims): the damper is held at about 4 % open by its AUTO loop, so the coupling has no effect on the furnace, and the trim ran the coupling MV away.
  - Second try (damper AUTO, coupling lowered 0.5 % a step toward LN13 = damper): the coupling station MV did not take the hand value. It sat at 43 % and drifted up to 46.5 % with no operator press, while M.0205 holds it MANUAL in DAMPER mode. Something on the sheet drives the coupling MV in DAMPER mode after the fan start, and that is not found yet.
  - Not scripted.

Next step:
- Find what clears M.2013 / M.0103 after the change (the drawing path behind ABC-001C M.2013), or find the order of presses the drawing expects.
- Then script one changeover.

Until then, the Warm / Hot runs stay on DAMPER control, as before.

## 2. Main steam pressure SV from one shared place

- `tools/model/msp-sv.cjs`: the goal is Hitachi HB pressure + line drop (126.58 at 150 MW, 125.56 at 90 MW), moved at 2.1 kg/cm2/min.
- Cold stage 5 / 6 press PIC-COBM A at the PV (bumpless). After that, base.cjs `mspGuard` moves the SV. Warm / Hot use the same guard.
- The old typed SV 123 had no source.
- OPERATOR_GUIDE 5.8 is corrected.
- tools/accept/part1.cjs (PR 903) should read the same module once 903 merges.

## 3. Typed numbers audit

- One place: `tools/model/operator-values.cjs`, with value, source kind and source.
- The Cold 1 ~ 6 and Warm / Hot w1 operators read every typed set point, valve position and manual output from it: 58 calls and 1 line-up list.
- New check: `tools/check/operator-numbers.cjs`, run in Checks. It fails on:
  - a bare number typed into a station;
  - a value with no source kind or source;
  - more NO-SOURCE values than 6 (that count only goes down).
- On the old scripts the check fails 66 typed numbers; on the new scripts it reports 0.

The table below lists each value with its old value, where it is used and its source kind. The last column says what changed, or what would close it.

| Value | Old | Where used | Source | Change / what it should be |
|---|---|---|---|---|
| Drum level SV LICBR1001 / A / B | 0 | 1, 2, 3, 4, 5, w1 | DESIGN: NWL 0 mm, alarm list H 127 / L −100 (PD-019) | same |
| Furnace pressure SV PICFG108 | −16 | 1 | DESIGN: upper furnace −15 mmH2O, Performance Test Procedure K1AU3-R3-0-001 Tab 2.2 p.8; tap PT-FG1085 ~ 1087 at the furnace top | **−15** |
| Coupling MV above force manual | 25 | 1 | LOGIC: above M.0205 MV < 14 % | same |
| Coal calorie correction HS-COAL | 33.1 % | 5 | LOGIC: S1-LN-03 50 % = 1.0 (the model burns the design coal) | **50 %**. The old value was read off a control room screen (Rule 0). |
| O2 trim AICFG112 MAN | 50 % | 5 | LOGIC: S1-LN-15 50 % = 1.0 | same |
| RH outlet SV TICHR1002 | 541 | 5, 6 | DESIGN: FHI MCR RH outlet 541 °C | same |
| RH outlet SV TICHR1002A | 538 | 5, 6 | LOGIC: the REMOTE SV is S2-LN6 | **A at its PV, then R** |
| SH outlet SV TICMS1004 | 541 | 5 | DESIGN: FHI MCR SH outlet 541 °C | same |
| 1st stage spray TICBR1130 | 394 | 5 | LOGIC: inner loop, REMOTE SV = outer | **A at its PV, then R** (no valve bump, Hot 150 save) |
| 2nd stage spray TICBR1150 | 418 | 5 | LOGIC: inner loop | **A at its PV, then R** |
| SH panel #2 outlet TICBR1140 | 462 | 5 | DESIGN (CALC): design heat balance at MCR (AOI): backpass 840 → 376 °C less RH and economizer = 37.4 MW; walls 14.9 MW (hx.js gas law at the design gas); finishing SH 22.5 MW; 2nd spray 5.52 T/H (Fig 10 split 12.5 : 10) → 488 ~ 490 °C | **489**. Cold / Warm / Hot 150 MW saves, 20 min: no trip, SH outlet 541 ~ 543, panel #2 outlet 481 ~ 484 with the 1st spray shut (the app's panel heat is below the design; AOI's panel work) |
| Main steam pressure hold | 123 | 2, 3, 5, 6 | NO-SOURCE | Hitachi cold start roll / initial load pressure. At load the SV is `msp-sv.cjs`. |
| LP bypass SV PICHR1003 | 7.6 | 2, 3, 4, 5 | NO-SOURCE | Hitachi start-up reheat pressure (before the sync; after it, the drawing's REMOTE) |
| Lube oil SV TICLO1002 | 46 | 3, 4 | NO-SOURCE | Hitachi lube oil supply temperature |
| Aux steam SV PICAS1004 | 10 | 2 | NO-SOURCE | aux steam header design pressure |
| RH blow-off SV PICHR1391 | 35.5 | 5 | NO-SOURCE | blow-off set pressure on the RH P&ID / valve sheet |
| Load rate HIC-MWRL | 3 MW/min | 5, 6 | NO-SOURCE | FHI boiler or Hitachi turbine load rate |
| Load targets HIC-ULD | 150 / 90 / 45 | 5, 6 | TEST: ACCEPTANCE load points | same |
| Start positions (fan vanes 0, gas bias 100, air 100, damper 0, coupling 13, FA blower 25, SAF 16, oil FCV 50, start-up valve fill 30, feeder 10, HP bypass 15, RH blow-off 20, aux steam 20, shut 0) | — | 1, 2, 3, 4, 5, 6, w1 | OPERATION: a fully open or shut position, or the first position of a step that the operator's own loop then moves | same |

Not typed into a station, so the check does not cover them. These are the operator's own loop rules:
- hand-over band ±3 kg/cm2;
- pressure bands 118 / 125 / 126 (built from the 123 hold);
- coal steps ±1 ~ 2 %/min;
- bed limits 720 / 800 °C;
- draft steps 1 % / 2 %.

They are tuning of the scripted operator, not plant values.

## 4. Tests (save points)

- Furnace draft: see section 1 (Hot 150 and Hot 45 MW saves).
- Main steam pressure SV: Cold 90 MW save (phase14/cold-90mw-lineup-after-150-2026-12-22.json), 6 min. PIC-COBM SV 123 → 125.5 in about 2 min, AUTO held, no MFT.
- Stage 5 (HS-COAL 50, sprays at the PV, TICHR1002A at the PV, pressure SV): from the Cold 45 MW save (phase14/cold-45mw-hold-rem-2026-12-23.json), up to the 2 h plant time limit. Result: 45 → 71 MW in 120 min, no trip, drum level −33 ~ +21 mm, HS-COAL MAN 50, TICBR1130 / 1150 REMOTE and TICBR1140 AUTO, coal / air masters REMOTE. Not reached in 2 h: the PIC-COBM hand-over (steam > 230 T/H; 223 at the end), 150 MW and the RH temperature step (MW > 90). The pressure SV slide itself was tested from the Cold 90 MW save.
- The other stages type the same numbers as before through the shared file, so they were not re-run.
