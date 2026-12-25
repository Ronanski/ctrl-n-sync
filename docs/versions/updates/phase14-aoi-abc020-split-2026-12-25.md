# Phase 14 AOI 2026-12-25: ABC-020 RH / SH flue gas damper split fixed to the drawing

What changed:
- **HICHR1002A station range** (`face-defaults.js`, `compile-step.js`): range 0.0 ~ 100.0 % (STN102_LOOP,USERTAG.xls LOOP_AX, S2-MDL031).
  The 10 % in the table is its SV / MV low LIMIT, not its range. A MAN entry can now carry its range apart from its limits (RL / RH).
- **MAN output range for a curve input** (`ranges-fx.js` anNetRange): from the station range, not from its MV limits. ABC-020 sheet 32
  Rev 1 (As built 2017-10-03) wires HICHR1002A.MV straight into F(X) S2-LN5 (X 0 ~ 100 %), no scaling block. Before, the MV limit
  10 ~ 100 was read as the range and the MV was rescaled before LN5: at RH damper 75 % the SH damper stood at 27.8 % instead of 25 %.
- What the operator sees: the SH gas damper (HICHR1002B demand) is now exactly 100 minus the RH damper, down to 10 % at 90 % and over
  (S2-LN5); the RH damper faceplate shows range 0 ~ 100 %, still limited 10 ~ 100 %.

Checked against the drawing, no change needed: S2-LN3 axis is MW (MWD from ABC-001B before the rate limiter, 100 s lag); TICHR1002A MV
limit 50 ~ 100 plus the drawn MV LOW LIMIT 60 % - LN3; demand = LN7(TIC MV) + LN3; LN7 / LN8 / LN6 points.

Other stations: the same scan finds 20 more curve inputs scaled by a MAN range. All are bias stations with an engineering range
(-10 ~ 10 T/H, 0.8 ~ 1.2, -25 ~ 25 rpm, 8000 ~ 12000 kcal/kg, -4 ~ 4 %, -50 ~ 50 T/H, ABC-057 -10 ~ 10 %) whose MV limits equal the range;
they are unchanged (the new test counts them).

Test: `tests/lanes/boiler/rh-sh-damper-split.cjs` (150 MW start): range 0 ~ 100, MV limit 10 ~ 100, S2-LN5 takes the plain MV and gives
the curve value (58.8 % -> 41.2 %), 20 bias stations still scaled. Fails on main (range 10 ~ 100, input rescaled, 21 scaled).

MOC: the station parameter table (`face-defaults.js`) is not one of the MOC controlled items (`tools/moc/moc.cjs --record` reports
"nothing differs"); this file is the change record. Sources: (32)ABC-020.pdf sheet 32 Rev 1; STN102_LOOP,USERTAG.xls LOOP_AX;
linear-curves-fx.xls S2-LN3 / 5 / 6 / 7 / 8; PID / MAN parameter summary PID row 48, MAN rows 36-37. (The (31)ABC-020 Model (1).pdf on D:
is another plant and is not used.)

Not run here: the 150 MW plant judge with the corrected split (a separate diagnostic; RH temperature effect not claimed).
