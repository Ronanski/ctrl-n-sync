# Generator: AVR set point rate from the ASY-96 manual; generator row closed (2026-12-23, YUI)

- `tcs-gen.js` vrr (the AVR set point change per second during a RAISE / LOWER pulse, from the ASD or the operator): 0.01 pu/s
  NO-SOURCE -> 200 / 6600 / 6 = 0.00505 pu/s, MAKER DEFAULT / MANUAL, no Unit 1 record. Source: Daiichi ASY-209-280 sect 7.6.2
  (LM2-DBE-17-0201 R0 p.584), "Voltage control resolution (voltage change per pulse) will be 200V x 0.5s/6s=16.7V/pulse, when advance
  time is 6s/200V" on its 6600 V example, i.e. the AVR advance rate the ASD maker assumes when setting the pulse width. The unit's own
  value (UNITROL RUNTIME1 / 2) is named with no number in DBE-15-0021 R1 p.22 / p.43; the UN6080 parameter list is not on the PC.
- NO-SOURCE 98 -> 96 (the header line and the value line).
- Tested: stage 3 from save point phase14/hot-presync-2026-12-19.json: sync at m7 (as before), 45 MW reached, no trip.
- ACCEPTANCE generator / excitation row: TAMA against its own criterion (NO-SOURCE of the row = 0). Count 49 passed, 8 left.
- tests/regress/gen_panel.js: VOLTAGE RAISE in MANUAL now 30 presses of 1 s (was 15). With the documented rate, 15 presses raised the field +0.015 only, under the test's own 0.02 bar. The bar is unchanged; only the number of presses is.
