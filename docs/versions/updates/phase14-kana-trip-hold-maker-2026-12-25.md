# Hot / Warm start maker: trip at 150 MW, held by the drawing (KANA, 2026-12-25)

What it is
- `tools/startsaves/trip-hold.cjs`: the operator of the shutdown that makes the "Hot" and "Warm" starts by physics (RULES Q3), no typed temperatures, no clicks.
  - `hot <out.json>`: from the "At 150 MW" start, turbine trip (unit trip, BOILER MFT), purge, draft stopped, saved 60 plant minutes later with the HP / RH metal in the HOT band (TCS.modes, 420 C).
  - `cool <in.json> <out.json>`: one piece of the hold from a save, at most 115 plant minutes (the 2 h cap, no FULL_RUN); ends early in the WARM band. Run again on its own output.
  - Then `tools/startsaves/make.cjs <warm.json> <hot.json>`.
- The final Hot / Warm saves are NOT in this change: they are made from the new 150 MW start save of the furnace work.

What the drawing does after the trip (found by the proof runs)
- ABC-050: after a turbine trip the HP bypass station is on its AUTO leg (station select M.0704 <- M.0124 turbine trip / 52G open / house operation) with the SV of the logic, 109 kg/cm2 in the proof run. A MAN press and the faceplate SV do not take while the trip stands. So the HP bypass holds the drum pressure at 109; it is not a "bottled-up" boiler.
- ABC-050 M.3103 = cyclone outlet gas > 535 C AND HP / LP bypass travel < 5 % (DITL-03H rows 13 ~ 17 / 23); with the MFT it gives M.0708 and the BU-CMD M.0705 that holds the HP bypass at its 12 % low limit. So M.0708 = 0 does NOT mean "gas under 535": it is also 0 while the bypass is open.
- With the draft stopped the cyclone thermocouples read the hot refractory (cfb.js AN_FG), about 825 C for the whole hour. Steam keeps going out through the HP bypass, so the drum needs feedwater: the running BFWP is kept and the level is held at 0 mm by hand (feedwater stations MANUAL, the rule of src/ui/uat/check.js M5). A run that stopped the BFWP at +180 mm ended at -194 mm.

Proof run (local, start "At 150 MW" st150 of main + furnace Set C, 60 plant minutes)
- m0 trip at 151 MW; m12.5 bed under 535 C, LP bypass and blow-off MAN 0, purge; m17.5 PAF / SAF / IDF stopped.
- m20 ~ m60: drum level -3 ~ +20 mm, drum pressure 107.1 ~ 108.9 kg/cm2 (HP bypass on SV 109, 14.6 ~ 24.5 %), bed 473 ~ 477 C.
- m60: HP metal 533.4 C, RH metal 530.8 C: HOT band. Saved.
- Not tested: a full Warm chain (about 16 h at about 7 C/h); only a short start of one `cool` piece.

Later the same day, on the new 150 MW save (PR 946, bed 152 t)
- Right after the trip the furnace pressure fell to -114 mmH2O: the hand rule on the ID fan output now moves 0.1 % per mmH2O from -15 (at most 5 % per 30 s); it was +-1 % per 30 s.
- The drum shrinks after the trip to -334 mm and the drawing stops the PA fan on DRUM LEVEL L.L. (DITL-26A row 15 M.3430), and the draft with it, at m2.5. The maker takes that as the end of the draft (no purge) and goes on with the hold.
