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
- First out reset (DITL-05 row 2 M.0517 RESET FIRST OUT, also DITL-06): no page had it. Added a screen push button cubicle on the page
  Purge and trip (`hx-sys-pb.js` FORST, state DITL-05 out 28 NO TRIP PRESENT); its RESET is always offered in RUN.
- Drum level low-low interlock bypass (DITL-03E row 26 M.0550 BYPASS P.B., row 28 M.0551 BYPASS RESET P.B., state out 27): added
  beside it on Purge and trip (LLBYP). Probe: BYPASS and BYPASS RESET pressed.
- Ash cooler AUTO / MANUAL SEQUENCE (DITL-21C row 8 M.2120, row 16 M.2121, state out 4 USED AUTO SEQUENCE): added on the page Ash and
  precipitator (`hx-sys-ea.js` BSQ). The cooler REMOTE rows of DITL-21C (I.0253 / I.0533 / I.0643 / I.0683) are the same addresses as the
  cooler faceplates' REMOTE (DITL-21A / 21B), so they are made there.
- Bottom ash reset (M.0906 B.A RESET, DITL-BA61 row 17 and BA62 / 63 / 65 ~ 69): a cubicle on Ash and precipitator. Probe: pressed.
- Condenser sea water outlet valves V-SW1009 / 1010 to their normal line-up (`AN.swV0`, cooling.js swLineup): the field faceplate of
  the hand valve gets a "NORMAL n %" button when the normal opening is not one of its fixed buttons (`fp-pop.js` fieldPct). The tool
  finds the hand valve by `data-hp="fv:<tag>"` (hx-core.js HX.HV). Probe: set by the faceplate.
- DAMPER CONTROL select (ABC-008 M.0201) on Furnace and flue gas: was found from a clean page only; the tool closes the open faceplate,
  opens the page again and retries once.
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

## Tested
- Station build of this branch, save point from the live Cold line-up (`w1-burners`, four burners on), mouse clicks: compressors,
  low-low bypass and reset, ash cooler sequence, ash reset, sea water outlet valve, MV-MU1001 REMOTE then OPEN, sand isolating valves.
  Before the last two fixes: first out reset NO HMI PATH (button locked with no trip present) and DAMPER CONTROL NOT FOUND after
  another faceplate; both fixed after the probe, not probed again.
- 150 MW start, sand: START alone refused (SYSTEM READY 0); isolating valves OPEN by faceplate then START: SYSTEM ON, vent fan on.
- Screenshots of Purge and trip and Ash and precipitator with the new cubicles (no overlap).
- `tests/regress/hx_ash_press.js`, `hx_unknown.js`, `plant_click.js` pass; no-source 91 (baseline 91), one-path, station-pages,
  operator-numbers, no-snapshot pass; MOC no controlled item changed.

## Not tested
- A whole live stretch with `LIVE_ALLOW_JS` unset (next rehearsals run that way and report "clicks, with N steps by JS").
