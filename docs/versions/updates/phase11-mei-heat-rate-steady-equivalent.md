# Phase 11 MEI: heat rate on a ramp, the steady equivalent (2026-11-29)

Judge only (tools/model/sweep-judge.cjs, the heat rate row). No plant model change.

## What was wrong
1. The stored heat of the feed heating train (deaerator, LP / HP heaters) was counted as heat put in: HR = (Q - P_st) / MW.
   The heat of a low tap is worth only its own share of work (deaerator 0.28 against 0.40 for the cycle), so a 1.2 MW/min
   load fall read +1.9 % at 45 MW. Now: the vessel that gives (takes) R kW draws R / (h tap - h water) less (more) steam; that
   steam makes (h tap - h exhaust) more (less) work, so HR = Q / (MW - dW). Enthalpies: HB case 1 expansion line (turbine.js
   AN_TB.c1, one copy). The No.2 HP heater taps the cold reheat: its displaced steam is also reheated, that heat comes off Q.
   The reheat storage steam is judged the same way (its work from hot reheat to exhaust off MW).
2. The feedwater the boiler stores was missing. On the 60 -> 43 MW leg the cycle first law (Q - stored - MW - losses - condenser
   duty) swung -6.6 ~ +2.8 MW with FW - MS (slope 449 kJ/kg; physics: h 207 C - h 97 C = 479, the deaerator + HP heaters from
   the No.3 LP heater outlet). FW above MS is water the deaerator and HP heaters heat that the turbine does not get back as steam
   this minute; the HB has FW = MS. That heat is taken as stored in the vessel that gave it.

## Result (re-judge of the psd-9d21bc9 sweep, 303 samples; the m129 -> m176 leg on main b9ed8a3 gives the same numbers)
- Heat rate 253 -> 290 of 293 within 1 %. Worst 2214.9 / 2166.5 at 45 % -> 2142.8 / 2119.8 at 51.8 % (+1.08 %).
- The 3 left are on the fall at 51 ~ 53 %, where MS temperature at the turbine is 546 C (KANA's row, 530.7 design).
- The 30 % hold reads -1.0 ~ -1.1 % with no storage (P_st 0.1 MW): the steady turbine at 30 % (RIN), not a ramp item.
- Pegging steam is 0 in the whole run; HB case 7 has no aux steam to the deaerator (SUZU read 2026-11-28), so none is expected.
- Other rows unchanged (5 / 22).
