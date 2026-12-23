# NO-SOURCE 130 -> 125: generator settings, lockout reset, oil sulphur (YUI, 2026-12-23)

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

Removed (1): the second reset path of the lockout relays. TURBINE RESET (tcs-trip.js tcsTripReset) reset 86G-A / 86G-B / 86T too
(beta.240, NO-SOURCE). The drawings give 86G no reset input: 310SD03-743 SH-G-5A / 6A have 86G as the output of the protection OR, and
IBD TA-9 takes it as trip inputs 17 / 19. The relay record GEE-2015-0173 R1 resets it by hand. Only the generator panel RESET is left
(station page "Generator", "Reset lockout relays"; gen-panel.js tcsLo86Reset). The test operator of stage 3 presses it before TURBINE
RESET when a lockout is still operated. The Warm, Hot and Cold saves in project files have no lockout operated, so their chains are
not changed.

Relabel only (1 more): boiler.js oil sulphur in the stack SO2 is MODEL SCOPE (not counted). There is no diesel analysis in the FHI or
burner documents. The grade bought (automotive PNS/DOE QS 004 or industrial PNS/DOE QS 013:2017) is not in the docs. The DOE standard
PDFs refused here (legacy.doe.gov.ph CONNECT 502), and the textbook No. 2 table gives only a range, S 0.4 ~ 0.7 %.

Tested, lockout: from save point phase14/hot-45mw-2026-12-20.json, instructor 86T on for 30 s, then off for 60 s.
- Lockouts A, B and T operated, the turbine tripped and MW went to 0.
- TURBINE RESET was refused: "held by ... GEN. LOCKOUT RELAY A / B, BOILER MFT", and the lockouts stayed operated.
- Panel RESET answered "", and all lockouts reset.
- TURBINE RESET was then held by BOILER MFT only.
- Not run: the boiler purge and the re-roll after it.

## Page / Worker sync fix (found by tests/regress/worker_cat.js, lane 5 of PR 895)
src/analog/engine/sync.js anSyncApply: on the page, a writable slot that the page changed after it last sent the slot now wins over
the engine's copy. The page sends its own value with the next patch.

Cause: the page applies a long engine patch in slices (eng.js yieldNow) and draws between them. A switch of page (setCat: AN.cat,
AN.run) made between two slices was not in `skip`. The engine's older flags then overwrote AN.run, and `last` took the page's new JSON
as already sent. So the engine never got the new category: the ABC page stayed stopped, with cat 'dig' in the engine.

Before the fix, worker_cat failed 7 of 16 local runs on this build. After it, it passed 8 of 8, with the test unchanged.
The gland PI state is one key, U.gsY = [feed, unloading], rather than a new key added at run time.
