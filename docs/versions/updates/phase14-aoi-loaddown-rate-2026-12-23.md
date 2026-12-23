# Phase 14 AOI 2026-12-23: 90 -> 45 MW load-down rate (test operator)

## Finding
The 90 -> 45 MW load-down of `tools/accept/part1.cjs` tripped the boiler (MFT, DITL-05 row 14 FURNACE TEMP. INADQUATE FOR COAL FIRING). It did so both on the app now (origin/main 75947c44, from its 90 MW save, bed 865 C) and with the air nozzle DP trial.

Root cause:
- Below 220 T/H the operator pressed LOAD UP 45 MW once, with `{ rate: 0.4 }` (PR-OPE-5003, 0.6 MW/min).
- On the drawing the TCS has no CRT load rate setting. TCE194 TARGET LOAD is the CRT INC/DEC integrator, and TCE195 ramps the load to it at the LOAD DWON RATE of TCE185, which is the ATS rate of TCA768A / TCA769.
- The `{ rate }` argument only sets the panel read-back `U.rateUp`, and no sheet reads it.
- So the target went to 45.0 at once and the load fell at about 2 MW/min.
- Main steam pressure then rose to 130 while the SV slid down 2.1 kg/cm2 a minute. The firing by hand (pressure error and load feed-forward) cut HIC-BM to 9.8 % and the coal to 13 ~ 14 T/H.
- The steady coal at 45 MW is 32.4 T/H (L45b, last 30 min).

Bed heat balance at 45 MW at that point (U.bbQ): fuel 57 MW, air heated to the bed at the 446 T/H DCS floor 68 ~ 75 MW, solids to the walls and panels 17 ~ 21 MW, lining 5 ~ 7 MW. Net -33 to -46 MW, so the bed fell 12 ~ 14 C/min.

## Change
The operator lowers the TCS TARGET LOAD 0.6 MW a minute, by target steps on the CRT, down to the aim, as the drawing allows. The sweep samples also carry the bed heat terms (`bbQ`), the TCS target and rate, and the HIC-BM / EIC-TM mode and MV.

## Result (90 -> 45 MW segment, 45 MW held about 25 min)
- App now (bN = origin/main, from r6 B-end, bed 865 C at 90 MW): no trip. Pressure peak 123.6, coal low point 22.6 T/H, bed low point 745 C, then 801 ~ 808 C.
- Nozzle DP trial (from nozzle-90mw-settled-dp1630, bed 897 C): no trip. Pressure peak 123.2, coal low point 25.0 T/H, bed low point 743 C, then 773 ~ 792 C.
- Before the change both tripped at 688 ~ 700 C, with the coal at 13 ~ 14 T/H and the pressure at 128 ~ 130.

Not tested: the full 240 min settle and the 30 min window at 45 MW (next item), and the Cold / Warm / Hot lanes.
