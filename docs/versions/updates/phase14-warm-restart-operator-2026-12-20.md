# Warm restart on the TCS sheets: test operator (2026-12-20)

Warm restart chain (Phase 12 stages 2 to 5 with `RESTART=warm`) from `phase12/warm-coal-permit-2026-12-04.json`, re-run after the
ATS moved to the TCS sheets. No logic, tag, alarm or plant-model change: test operator steps only.

| Stage | Before | Cause (drawing) | Test operator now |
|---|---|---|---|
| 2 coal feeder A | MFT, first out "TURBINE TRIP" (stale first out of the save) | DITL-03A row 16 CYCLONE OUTLET GAS TEMP. H.H. (NO REHEATER STEAM): turbine trip AND HP bypass < 10 % AND cyclone gas > 535 C (DITL-03H) | HP bypass spray block valve AUTO (DITL-79 row 0), PICHR1391 MAN 20, PICMS1006 MAN 15 before the first feeder |
| 3 roll | TA-20 HP TURBINE EXHAUST STEAM TEMP. VERY HIGH trip | bypass steam without spray, cold reheat 395 C | spray AUTO (above) |
| 3 before roll | drum H.H. 273 mm | main valve +5 %/min while the level already rose | main valve moves only on a falling level, -3 % on a fast rise |
| 3 after 52G | drum 282 / -288 mm | feedwater by level only, 0 T/H at +109 mm with 127 T/H steam | each 20 s: feedwater toward steam flow - 0.5 x level - 1.5 x rise, +-3 % |

Result (save point warm-coal-permit-2026-12-04): stage 2 PASS, stage 3 45 MW at minute 201, drum -126 .. +113 mm, no trip.
Save: `phase14/warm-45mw-2026-12-20.json`.

Stage 4 (three feeders, oil burners out, 45 MW and MSP held 30 min): PASS, save `phase14/warm-45mw-held-2026-12-20.json`.
Stage 5 from that save, 45 -> 60 MW (minute 120, 60.3 MW): drum level at the 10-minute log points -33 .. +34 mm, no trip (was 227 mm
on 2026-12-04). The run was stopped at 60 MW: the Warm load-up rate of the TCS (about 0.25 MW/min) needs about 6 h of plant time to
150 MW. The full stage 5 to 150 MW is not run.
