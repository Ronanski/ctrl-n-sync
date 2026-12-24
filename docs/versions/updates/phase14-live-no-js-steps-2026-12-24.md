# Live run: every operator action by the screen, a JS step stops the run (2026-12-24, YUI)

Coordinator order 2026-12-24: JS is read-only in a live test. Every action that the live Cold line-up still did by JS was checked
against the logic sheet and the page where the plant has it, then given a screen path (tool, page or faceplate) or dropped.

## The live tool now stops on a JS step
- `base.cjs` `js(what, f)`: in LIVE a step with no screen path throws (`LIVE_ALLOW_JS=1` runs on and counts it); at the end the run
  prints `LIVE SUMMARY: clicks, with N steps by JS or without an on-screen path`. `live.cjs` `log()` counts every NO HMI PATH line the
  same way. Without LIVE nothing changes.
- The dry plan: the on-load line-up (`lineup150.cjs`), the turbine auxiliaries of stage 2 and the heater reinstate are first listed
  (`dry`), then done one by one by the live tool (faceplate push buttons, the field faceplates of the local equipment, the TCS buttons).

## Each former JS step, the source and what was done
- Air compressors (IA C-0704A, PA C-0703A; DITL-113 / 114 row 6 RUNNING, a local panel start): the page Instrument and plant air has
  them, and their FIELD faceplate has START (hmi-mock.js `sti`). The tool did not find them (their binding is `sti` and the sheet name
  carries a note). Fixed in `live.cjs` itemOf. Probe: both started by the faceplate.
- First out reset (DITL-05 / DITL-06 row 2 M.0517 RESET FIRST OUT): both rows read DITL-02 output row 8 "RESET FIRST OUT" (FROM
  "02-58"), an output of the furnace purge. It has no push button of its own: the old JS press wrote over a linked row. The press is
  dropped (W1 logs the first out only); a button first added for it was removed after the address check.
- Drum level low-low interlock bypass (DITL-03E row 26 M.0550 BYPASS P.B., row 28 M.0551 BYPASS RESET P.B., state out 27): added
  beside it on Purge and trip (LLBYP). Probe: BYPASS and BYPASS RESET pressed.
- Ash cooler AUTO / MANUAL SEQUENCE (DITL-21C row 8 M.2120, row 16 M.2121, state out 4 USED AUTO SEQUENCE): added on the page Ash and
  precipitator (`hx-sys-ea.js` BSQ). The cooler REMOTE rows of DITL-21C (I.0253 / I.0533 / I.0643 / I.0683) are the same addresses as the
  cooler faceplates' REMOTE (DITL-21A / 21B), so they are made there.
- Bottom ash reset (M.0906 B.A RESET, DITL-BA61 row 17 and BA62 / 63 / 65 ~ 69): a cubicle on Ash and precipitator. Probe: pressed.
- Condenser sea water outlet valves V-SW1009 / 1010 to their normal line-up (`AN.swV0`, cooling.js swLineup, 35 %): no preset (the plant
  has none, coordinator review): the field faceplate of every hand valve gets a POSITION % entry and SET %, the field operator turning
  the hand wheel to a position, beside its fixed SOP openings (`fp-pop.js` fieldPct). The tool takes a fixed opening when the faceplate
  has it, else types the position. It finds the hand valve by `data-hp="fv:<tag>"` (hx-core.js HX.HV). Probe: 35 % typed, 40 % button,
  35 % typed, each read back.
- DAMPER CONTROL select (ABC-008 M.0201) on Furnace and flue gas: after the Ash page the page list was scrolled and the page name was out
  of view; the tool now brings the page name into view first (as the mouse wheel). Probe: pressed after the Ash page.
- Make-up bypass MV-MU1001 (DITL-60 row 3 M.0380 OPEN P.B.): its faceplate offers OPEN only in REMOTE; the hotwell guard and stage 2
  now press REMOTE first (`ditl`).
- Debris filters S-1502 / S-1504 AUTO START (DITL-39 rows 8 / 19): blocked without a sea water pump running (DITL-39 out 1); W1 presses
  them only then (the Cold save had no pump running, the old JS press went nowhere).
- Sand: the silo toggle switches (DITL-774 rows 6 / 7 vent fan ON command and SYSTEM, DITL-776 row 4 SYSTEM ON) have no address and no
  screen. Probe at 150 MW: the isolating valves OPEN on their faceplate (DITL-776 row 3 M.0870) gives ROUTE OK and SYSTEM READY, and
  the sand START (DITL-771 row 3) then runs the system with its vent fan. The silo presses are dropped (sand supply is unlimited in
  the model, coordinator 2026-12-24).
- Turbine automatic start-up in stage 4 (Automatic start-up, Hold off, the next step): read the TCS state, then press by `H.tcs` (the
  Start-up criteria buttons in LIVE). Without LIVE the same AN.turbine calls as before.

## Addresses of the new screen push buttons (probe on the station build: the button's address = the logic row's address)
- Drum level low-low bypass: DITL-03E row 26 S4 M.0550 and row 28 S4 M.0551 (state out 27). The source rows are DITL-72 rows 3 / 8 (station 4).
- Ash cooler sequence: DITL-21C row 8 M.2120, row 16 M.2121 (state out 4).
- Bottom ash conveyors reset: DITL-BA61 row 17 M.0906 B.A RESET_HMI (and EMERGENCY STOP row 18 M.0921). Seen at 1 on BA61, BA62, BA63,
  BA65, BA66, BA67, BA68, BA69 (every row with M.0906).
- The drum level low-low bypass S4 M.0550 is a station 104 memory read only by DITL-03E (DITL-72 M.0550 is another station's memory
  of the same number, the deaerator emergency drain): one reader, no link missing. The check of every shared address of the app (QA
  trace) is its own change.

## Tested
- Station build of this branch, save point from the live Cold line-up (`w1-burners`, four burners on), mouse clicks: compressors,
  low-low bypass and reset, ash cooler sequence, ash reset, sea water outlet valve, MV-MU1001 REMOTE then OPEN, sand isolating valves.
  DAMPER CONTROL after the Ash page (fixed: page list scroll) probed again on the next build: pressed.
- Live Cold line-up from the real Cold start to four burners on, LIVE_ALLOW_JS unset (x1, 65 plant min): no trip, purge 280 s,
  four burners in service, drum level -9 ~ +45 mm. LIVE SUMMARY: clicks, with 0 steps by JS. Two loops asked for AUTO have no AUTO
  button (HICHR1002A / B, hand stations): left in MANUAL, as on the screen.
- Live first coal to the roll pressure (save cold-coal-permit-40ksc-2026-12-02, x1, before this change): roll pressure 60 reached, no
  trip, 0 NOT FOUND; its only screen gap was MV-MU1001 OPEN without REMOTE (fixed here).
- 150 MW start, sand: START alone refused (SYSTEM READY 0); isolating valves OPEN by faceplate then START: SYSTEM ON, vent fan on.
- Screenshots of Purge and trip and Ash and precipitator with the new cubicles (no overlap).
- `tests/regress/hx_ash_press.js`, `hx_unknown.js`, `plant_click.js` pass; no-source 91 (baseline 91), one-path, station-pages,
  operator-numbers, no-snapshot pass; MOC no controlled item changed.

## Not tested
- The later stretches with `LIVE_ALLOW_JS` unset (next rehearsals run that way).
