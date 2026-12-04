# Phase 12 Warm / Hot restart: from the 150 MW trip saves to 150 MW (2026-12-04)

Follows phase12-cold-full-run-pass.md. One model change (burner S.A. damper flow), the rest are test and operator steps (OPERATOR_GUIDE 9).

## Result (app 3.2.5-beta.10, saves from the 150 MW trip)

- Warm: fans, purge, four burners, coal permit, bypass 123, roll, sync, 45 MW, 150 MW reached at stage 5 minute 153, held 30 min, 90 MW held 30 min. No trip. MSP − SV −2.5 .. +1.6.
- Hot: the same; 150 MW at minute 162, held 30 min, 90 MW held 30 min. No trip. MSP − SV −1.8 .. +1.5.
- Stage 5 judge: FAIL on the drum only: max 227 mm (Warm) and 171 mm (Hot) against ±150, both at the 45 → 60 MW hand coal step (MSP 106 → 125 before the boiler master goes AUTO). At 150 MW and 90 MW the drum stays inside ±50 mm.

## What changed

- **Model (plant.js):** the start-up burner hot S.A. damper FICFA1043A ~ D is a branch of the S.A. header. Its flow line now goes through no air at the closed damper (it was anchored at the save, so a bottled-up save with the fans stopped read 0.1 T/H at the ignition position and BURNER x SEC. AIR FLOW < 18.7 % held every burner out). Flow per opening from the docs (YUA reads, /mnt/project-files/phase12/burner-sa-damper-reads.md): ZS1 16 % = ignition air 14.36 T/H (M&S 1612 13-4-73), 100 % = 65 T/H (FE-FA1043 range); straight between (NO-SOURCE: no damper curve or Cv).
- **tests/regress/idf_cold_start.js:** the SA fan vane goes up 4 % a step until BURNER A SEC. AIR FLOW < 18.7 % clears (the burner air needs the S.A. header near design). Operator step change in the test, not a tolerance.
- **New w1-warm-hot-light-off.cjs:** ID fan with the draft damper AUTO at once and the gas bias dampers back to AUTO, SA / PA fans, BFWP A, condensate pump A with MV-MU1001 open and a hotwell guard, start-up valve AUTO with a stronger hand assist, purge, RESET FIRST OUT, four burners at the ignition damper with the S.A. header ≥ 230 T/H, oil at ≤ 100 °C/h to the coal permit.
- **Stages 2 ~ 5:** burners C / D pressed only when not in service (a second ON press dropped the oil); the blow-off holds the pressure the restart found (Cold stays 40); hotwell guard on RESTART runs; TURBINE RESET when the 150 MW trip is still latched; stage 4 holds 45 MW with the stage 5 coal trim and hands over only when MSP is steady 10 min; stage 5 puts HICHR1002B AUTO with A (B left MANUAL gave RH 500 °C and 145 MW at the valve limit).
- **base.cjs:** H.why() (standing SER / IRP causes, the first-out still shows the old TURBINE TRIP), H.lightCD(), H.hwGuard().

## Not tested / left

- Drum 171 / 227 mm at the 45 → 60 MW step (judge ±150): the hand coal before the boiler master AUTO still overshoots MSP (the coal lag 10 ~ 15 min).
- Cold stage 2 rechecked with the damper change (to 123 kg/cm2, no MFT); Cold stages 3 ~ 5 not rerun with the stage 4 hold change.
- The Hot save turbine still turns ~2000 rpm 9.6 h after the trip (noted, not changed).
- Hotwell sits high (+464 mm) on Hot with MV-MU1001 open; no trip.
- Saves: /mnt/project-files/phase12/warm-150mw-held-, hot-150mw-held-, warm-coal-permit-, hot-coal-permit-2026-12-04.json.
