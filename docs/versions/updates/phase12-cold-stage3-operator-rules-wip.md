# Phase 12 Cold stage 2 → 3: test-operator rules (work in progress, on hold 2026-12-05)

These are test changes only (tests/scenarios/phase12-cold). They are on hold because the user said the phases go in order and Phase 11 must reach 22 / 22 first. **Cold stage 3 does not pass yet.**

## Rules added

- `base.cjs` hwGuard now runs in every stage, Cold included. It throttles the deaerator level valve LICCD1104 while the hotwell is under −100 mm, and restarts condensate pump A once the hotwell is above 0 mm.
  - Why: Cold stage 2 let the hotwell fall to −281 mm, both condensate pumps stopped, the deaerator emptied to −2041 mm, and the BFWP was lost.
- `base.cjs` airGuard: while any oil burner is in, the SA header FICFA1081 and the PA FICFA1071 are kept above 230 T/H when in MAN (+2 % a step).
  - Sources: burner ignition air, M&S 1612 13-4-73; the PA LOW alarm M.3130; the MFT M.3131.
- Stage 2: a bed coal rule, +1 T/H a minute under 720 °C while the bed is not rising, −1 over 800 °C.
- Stage 3:
  - The same bed rule.
  - Before the roll, OPERATOR_GUIDE 7.4 is followed: main valve LICBR1001A by hand under the start-up valve in AUTO. At the roll, LICBR1001A goes to AUTO (4.2).
  - Before the roll, the coal comes down (−1 T/H a minute to 5 T/H) while MS is over 420 °C and all four oil burners are in. This is for the ATS RUB CHECK window: MS 380 ~ 420 °C.

## Tried and dropped

- Start-up valve alone until the roll: L.L. at minute 7.
- FW three element during HP warming: FIQMS1031 does not see the HP bypass steam, so the SV was 59 T/H at 100 T/H of steam and the drum went L.L. at minute 7.

## Last run (app after PR 817)

- The turbine rolled at minute 38 from the minute-90 save and held at 1800 rpm for about 70 min. The hold was CRITERIA B3 HP / LP BYPASS CONTROL IN AUTO, with the LP bypass MV at 0 % while PV > SV.
- It reached 3600 rpm and waited there with no sync, then tripped at minute 198: HP TURBINE EXHAUST STEAM TEMP. VERY HIGH.

## Next (when Phase 12 resumes)

1. Find why the LP bypass PICHR1003 stays at MV 0 in AUTO with PV over SV (B1 / B3 holds).
2. Find why sync did not follow at 3600 rpm.

Saves:
- `/mnt/project-files/phase12/cold-stage2-out-hwguard-2026-12-05.json` (stage 2 output)
- `/mnt/project-files/phase12/cold-stage3-1800rpm-hold-2026-12-05.json` (stage 3 during the hold)
