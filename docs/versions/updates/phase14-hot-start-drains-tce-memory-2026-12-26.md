# Hot start by mouse: turbine drain valves and the TCS memory of a live save (YUI, 2026-12-26)

Found by the live Hot start (clicks, from KANA's Hot save, startsaves-2026-12-25/final/hot.json). Save points used: the Hot stage 2 live save save-hot-bypass-at-roll-pressure.json and Start at 150 MW (tests).

## App fix: the turbine drain valves never moved and had no button (tcs-trip.js, HX page Turbine oil pumps and motors)

Hot start by mouse, after the TURBINE RESET fix: the automatic start-up stayed in TURBINE PREPARATION for good (no hold text, no
missing criterion on the screen). The step ends on STEP 1 OUT CONDITION OK (TCA511 A016), which needs CRI 1.25 DRAIN VALVE OPEN
(TCA543 A001 = the six seat drains full open: MSV A / B and CV A / B above seat, CRV A / B below seat). After a trip from load all six
stood closed.

- The wire: on IBD TC-1 (310SC90-794 sheet 64) the open / close command leaves the 3 s pulse (PO 21 / 22) as one wire through the box
  OPEN / CLOSE to the MCC output (typed drawing IBD-TC-1.js: s21 1329 -> 1664 into the box, s23 1838 -> 1988 out of it, y 327; the
  CLOSE box at y 371). The reader cut the wire at the box, so the MCC nets that move the valve (tcs-dev.js TCS_DEV: TC-1 23 / 25 ...)
  had no source and no drain valve ever moved, in AUTO or MANUAL. TCS_IBD_PATCH joins them again on TC-1, 2, 7, 8, 12, 13 and the
  inching TC-5 (pulse or OR net -> MCC net, read from each sheet's wires).
- The buttons: the sheets draw PB OPEN / AUTO / MANUAL / CLOSE (the typical TORQUE SEAT, sheet 16); none was on a screen. They are in
  TCS_IBD_PBN (nets read from the gates: AUTO = S of the mode FF, MANUAL = its R, OPEN / CLOSE = the PB ANDed with NOT AUTO) and on
  the page Turbine oil pumps and motors, a card per valve: Open, Close, Auto, Manual, lamps Opened, Closed (limit switches), Auto.
- Nothing changes by itself: the mode memory of the sheets starts in MANUAL as before, so Start at 150 MW and Cold keep their drains.
  In AUTO the sheet opens them on the 52G OPEN pulse and closes them at ICV TO CV TRANSFER COMPLETED.
- Test operator (3-roll-sync-load.cjs): after the reset, a closed seat drain is opened by hand (MANUAL, OPEN); after the 52G closes the
  six go to AUTO. The live tool presses the buttons of the page (H.tcs('ibd', { id, pb })).
- Also: 3-roll-sync-load.cjs read the ATS AUTO at AN.tcs().auto, which is under aux (it pressed nothing, the button already showed ON);
  the ten-minute line now shows what the step waits for when the TCS shows no hold.

Test tests/regress/tcs_drain_valves.js (regress lane): from Start at 150 MW the six drains closed and CRI 1.25 not made; MANUAL then
OPEN on each opens all six full and makes CRI 1.25; CLOSE on TC-1 closes it and CRI 1.25 drops (3 checks FAILED on the app before).

## App fix: a save made on the live page lost the TCS memory at load (state.js)

Hot start by mouse, after the drain fix: the automatic start-up went on to the RUB CHECK and stayed there in SPEED HOLD (TCE164 /
TCA768). The hold came from TCA767 SPEED LOAD HOLD (STRESS): the HP surface thermal stress read -1400 N/mm2 against a Hot limit of
208. The rotor temperatures of the stress calculation (TCA751 THSC T1 .. T5, TCA752 / 753 DISTRIBUTION) were 0 C, one second after
the save was loaded, while the save file held 520 C. KANA's Hot save and the other saves load with them kept.
On the live page the engine runs in the Worker and the page is a mirror: the save of stage 2 (save-hot-bypass-at-roll-pressure) held
the plant at sm.n 153360 and the TCS memory at n 153359, one scan apart. tcsShBind took that memory for another plant's and wiped
every block memory at the first step. On load, a memory one scan from the plant is now kept as the plant's.
Test tests/regress/tce_memory_one_scan.js (regress lane): from Start at 150 MW, a keyframe with the TCS memory one scan behind loads
with the rotor temperature kept (541 C; it fell to 0 C on the app before), and an exact keyframe too.

## 3. The auto synchronizer could not lower the speed (52G never closed)

- Seen (live Hot start by mouse, try 5, x5): at 3600 rpm the ATS stood at SYNCH. & INITIAL LOAD for 30 min. The turbine held 3608.6 rpm
  (slip 0.14 Hz, ASD window 0.1 Hz), the synchronizer sent SPEED LOWER pulses every few seconds and timed out every 5 min.
- Cause: TCE196 004 CRT OPE INC/DEC (macro LME025) was typed with ASW 013 and ASW 011 both switched by pin LSS. The pulses come in at
  INC / DEC (TCE178 GOV.RAISE / GOV.LOWER), so they never moved GOV.SET (TCE196 I 005 stayed 10.86 %).
- Source: the macro export of the HIACS backup, LME025 table (project file phase5-tcs-macros-17-2026-11-26.md): ASW 013 = MLT 014 /
  pin X, SW:pin INC; ASW 011 = SC 010 / ASW 013, SW:pin DEC. The same wiring as LME026 (TCE205 006).
- Fix: `src/digital/tce-run.js` LME025, the two switch pins as the export. Test `tests/tce/crt-inc-dec.cjs` (fails on the old code: 2).
- Check from the minute-30 save of try 5: GOV.SET 10.86 -> 9.60 %, 3608.6 -> 3605.7 rpm in 15 s, 52G closed within 30 s, initial load
  8 MW, ATS goes on with step 5.
- `tests/lanes/qa/tcs-macro-backup.cjs` had one case typed with the same error (LSS gives OUT -0.3). It is now read from the export:
  DEC gives -0.3, INC gives +0.3, LSS alone leaves OUT = X (LSS goes only to the screen, BTR 021).

## 4. The lamps of the page Turbine oil pumps and motors were hidden

- The station hides condition boxes on a picture (they go to the Conditions popup, station.css), so every lamp of this page (pump
  Running / Stopped / Fault / Auto, drain Opened / Closed / Auto) was hidden; only the push buttons showed. The lamps are the subject
  of this page, so they carry `show` (as the Purge and trip inputs). Picture from the live 45 MW save: all lamps show with their state.

## 5. Every other use of the macro, and every macro against the export

- CRT OPE INC/DEC is used at TCE196 004 and TCE194 001 (LME025, one definition, both fixed by item 3) and, as LME026, at TCE205 006
  (already INC / DEC).
- All 21 macro types of tce-run.js that the exports list were compared block by block with the five export files (notation such as
  SYS OFF(0) = const 0 and JOINT = the joined page left aside). One more difference: LME025 BTR 019 read pin LSS; the export gives
  pin HSS (it feeds the screen lamp IXH "HSS"). Fixed; screen only, no logic change.
- Why the error came: the first export (tcs-macros-2026-11-26-20261126T021104-917e.md) printed pin LSS for all four switch / lamp
  inputs of LME025; the 3 PM re-read (phase5-tcs-macros-17) gives INC, DEC, HSS, LSS. No other macro differs between the two.
- Input pins no block uses, in all exports: LME025 INC / DEC / HSS (first export only, the error above), LME237 R-MP and LME301 GM
  (the same in every read of those macros: spare pins of the library, nothing to fix).
- Live run note: drum level reached +137 mm at minute 20 of the Hot stage 3 run, 8 minutes after the 52G close, while the load went
  8 -> 30 MW and the HP bypass closed (swell on the load step); single-element AUTO and the field bottom drain (10 %) took it back to
  -10 mm by minute 30.
