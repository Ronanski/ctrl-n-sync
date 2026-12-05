# Plant model: transmitter write keeps a real chain gain (2026-12-05)

App change in `src/analog/engine/plant.js`, in the transmitter write (the raw AI that the model writes so that the logic chain gives the model PV). Found in the Phase 12 Cold stage 3 run.

## What the operator saw

In the Cold start, during HP warming, the feedwater main valve LICBR1001A was opened from 0 to 22 %. About 22 s later the burner air of all four oil burners (FICFA1043A ~ D) read 13.6 → 10.0 T/H for one step. Nothing in the air had changed. This crossed BURNER x SEC. AIR FLOW < 18.7 % (12.155 T/H, DITL-14 row 21), and the burner SHUTDOWN COMMAND closed the oil. With PA under 200 T/H this was an MFT (PRIMARY AIR FLOW L.L.).

## Why

- The model drives the raw AI toward its value with `w = u + 0.7 (y − PV) / g`, where `g` is the gain of the chain raw AI → PV, taken from the last two scans.
- When the PV also moves for another reason (here the compensation of the chain drifting while the AI moved the other way), or answers one scan late (logic scan 1 s, model 0.5 s), that estimate comes out far too small: `g` = 0.032 against a real 2.3.
- A 0.07 T/H mismatch then moved AI0290 by 1.55 T/H a step.

## The change (form, no per-load number)

A transmitter chain is a linear scaling or a square-root extraction of the raw range onto the PV range. Its local gain is never below half the ratio of the two spans: the square root at the top of its range, d(S √(x/R))/dx = S/2R at x = R. The gain used for the write is held at that floor, with its sign kept. An estimate above the floor is used as it is.

## Tested

- Repro, same save and same valve step: the burner air reads 13.6 → 13.5 T/H (before: 10.0). The four oil burners stay in (oil 1.70 T/H).
- Cold stage 3 from the stage 2 save, run 140 min: the oil stays 1.70 T/H, with no burner shutdown and no MFT. Before the fix the burners were lost at minutes 6 and 106. The LP bypass PICHR1003 now opens in AUTO (MV 43 ~ 49 %); before it stayed at 0 % with PV over SV.
- 45-150 MW design-curve sweep (one full run, 290 plant minutes): 17 / 22 PASS, the same 5 FAIL as before (furnace gas out, SH spray, coal, AH gas in, final feedwater flow), no trip at 45 / 90 / 150 MW.
- `tests/regress/tests.js`: the same 4 FAIL as on main without the change (T2, T4, S1, S4). They are not caused by this change.
- no-fit and one-path checks: PASS.

## Not done / left

- Cold stage 3 → 5 with the new test-operator rules (hotwell / condensate pump guard, air guard, bed and steam temperature coal rules, main valve by hand before the roll) is still running. It goes in its own PR when it passes.
