# Phase 12 AOI: the gas the ID fan draws comes from the furnace mole balance (2026-11-29)

Ask (coordinator, from YUI's Phase 12 trip test PR 788): after an MFT or a 52G trip, PICFG108 is in AUTO, yet the furnace pressure drifts -16 -> -78 / -131 mmH2O, PSLL-FG1085 ~ 87 L.L. opens and the ID fan stops (M.3432), so there is no post purge.

## What the trace found (headless, `tools/trace/world.cjs`, main 0dda1c4)
1. **The first thing that stops is the PA fan, not the draft.**
   - At 169.5 s, DITL-26A input row 16 (M.3430 DRUM LEVEL L.L.) goes to 1. That row trips the PAF: output 66 MIT-F1053, PAF STOPPED.
   - The PA air goes 327 -> 0 T/H in 2 s. Only then does the furnace pressure fall from -78 to -267 (PSLL), which sends IDF STOP M.3432 and stops the ID and SA fans.
   - So the fan stop after the MFT is YUI's finding 2 (the drum level falls to L.L. while the start-up vent and the HP bypass are open: KANA / NANA / RIN), not the draft.
2. **The gas of the draft had no fuel in it.**
   - `anIdDraft` took the gas at the ID fan as the fan air x 732.73 / 596 (D2-003 ID inlet gas over the FHI Fig 12 furnace air). That has two errors:
     - the fuel never moved the gas: after an MFT the gas stayed 1.229 x air;
     - the fan air already holds the air heater seal leak (about 51 T/H), and the ratio counted it a second time.
   - At 150 MW the draft gas was 760 T/H.
   - The drift itself (before the PAF trip) is the air change after the MFT (PA 382 -> 327 T/H) on the fan curve at constant speed. PICFG108 (ABC-008: Kp 0.612, TI 65.6 s, span 1200 mmH2O, as the sheet) follows it slowly. That is the logic as drawn.

## What changed
- `unit.js` bed balance sets `U.mIdG`, the gas the ID fan draws, as the sum of:
  - the furnace gas of the mole balance (`anFgMol`, fgm.m: air into the furnace, coal burnt, oil, limestone CO2, the wall leak steam);
  - the air heater seal leak air that joins the gas after the furnace;
  - the economizer leak.
- `anIdDraft(taf, mG, ...)`: the gas is `mG` plus the air the draft itself draws in beyond the fans (the SA / PA path law of the cold draft, unchanged). The furnace pressure law `anIdPf` (D2-003 losses, D1-003 p157 fan curve, damper) is unchanged.
- No new number. With no fuel the gas is the air, so the cold draft is unchanged in form.
- Design check of the form, not a fit:
  - D2-003 fan air 647 T/H + Fig 13 coal 89 T/H less ash 6.82 % (Tab 3) + limestone CO2 about 4.6 T/H = about 734 T/H, against the D2-003 ID inlet 732.73 T/H.
  - The model at 150 MW: fan air 618 + 82.8 = 701 T/H.
- `tests/lanes/boiler/furnace-draft.cjs`: the call passes the gas, the same three checks with the same limits (cold vane closed -1.4, vane 100 % -237.4 above L.L. -267, SAF running identity).

## Tested (headless)
- 150 MW hold for 20 min: MW 151.00, Pms 126.58, the ID fan MV settles 66 -> 51 % at -16 mmH2O (the lower gas needs less speed).
- MFT from 20 min settled at 150 MW: -16 -> -44 at 10 s (the gas falls with the fuel), then -101 mmH2O at 170 s, MV 51 -> 40 %. Before: -78, then -267. The PAF still trips at 170 s on DRUM LEVEL L.L. (finding 2).
- 52G trip, same start: -101 at 190 s. The fans stop at about 240 s, after the MFT of the drum level L.L.
- Sweep leg D (from save point m216 of main-9130eb5, 45 MW), this change and main 0dda1c4 side by side: 5 PASS / 6 FAIL / 11 not judged on both sides, the judge tables the same line for line.

## Not tested
- The post purge itself, which needs the drum level fix (finding 2) first.
- Legs A ~ C. st150 is not re-settled here (PICFG108 moves the MV 66 -> 51 % in the first minutes); the phase thread does that in the batch.
