# NO-SOURCE 130 -> 127: generator settings (YUI, 2026-12-23)

PC read: project file phase14/pc-reads-2026-12-22/yui-gen-reads-2026-12-23.md (AOI).

Real source (1 line):
- tcs-gen.js ASD speed pulses 15R / 15L: one pulse per slip cycle, 1 / dF s (MAKER MANUAL: ASY-96-S7 manual ASY-209-280 sect 7.6.2
  item 4, LM2-DBE-17-0201 R0 p.584, same model). Before this change they came every 2.0 s with the voltage pulse, which was NO-SOURCE.
  The voltage pulse is unchanged at 0.2 s every 2.0 s (Unit 1 LM-GEE-2015-0059 R1 p.82 / 85).
Still NO-SOURCE: the AVR set point rate vrr 0.01 pu/s. Its rate is the UNITROL RUNTIME1 / 2 setting, which has no value for any unit,
and the G sheets only carry the RAISE / LOWER contacts. A Unit 4 site test (~0.25 %/s) exists, but it is a plant reading and not design
data, so it is not used.

Relabel only (2 lines):
- elec.js relay 24: drops out at its pick-up (MODEL SCOPE). The M-3425A dropout ratio is written nowhere, and "reset rate 30 s" is the
  inverse timer decay.
- turbine.js bypass valve strokes: VENDOR LIMIT of the D1-0-043 sheets. No commissioning result is in the docs.

Tested: stage 3 from save point phase14/hot-presync-2026-12-19.json. Sync at m7 (7 MW initial load), 45 MW at m26, no trip.
tests/regress/tcs_gen_desk.js gives the same result before and after: 2 checks already failed before this change, and that test is not in Checks.

Kept, with the reason: TURBINE RESET also resets the 86G lockouts (gen-panel.js). Taking it out needs the hand reset on every page,
and the test operators restart after trips with it.
