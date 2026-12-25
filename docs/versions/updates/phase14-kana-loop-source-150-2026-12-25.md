# Loop source test: 150 MW block from the logic (KANA, 2026-12-25)

What changed
- `tests/regress/loop_source.js`, block "At 150 MW": the old check held five loops to screen values (380 T/H, 357.5 C, 12.9 kg/cm2). Rule 0 does not allow screen values, not even as a check.
- Now the block checks what the logic says at the steady 150 MW start:
  - PICAS1005 (ABC-030), TICLO1002 (ABC-053), PICDO0005 (ABC-028): in AUTO, PV within 1 % of the SV (integral action).
  - FICCD1120 (ABC-032) condensate minimum-flow recirculation: in AUTO, condensate flow over the SV, the valve shut (MV < 0.5 %).
  - TICMS1022 (ABC-051, HP bypass spray) is not judged at 150 MW: no design value there (MANUAL, bypass shut).
- The test moves from the not-in-lanes list into `tests/lanes/regress.txt`.

Tested
- Local, start 150 MW save (st150) and the Cold start: ALL PASS (PICAS1005 10.2 / 10.2, TICLO1002 46 / 46, PICDO0005 12.8 / 12.8, FICCD1120 373.9 T/H, MV 0 %).
