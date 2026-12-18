# Phase 14: CRV test on the TCS sheets (2026-12-18, YUI)

## Ano ang binago
- `tcs.js`: the CRV TEST is pressed on the CRT of TCE226 (LME250 TEST with CRT AVAILABLE). While it runs (`tcsVtCrv` phase 'sheet'): the ICV of the side follows its own position demand TCE214 MT 003 (A) / MT 013 (B) at the servo rate, dumped at the fast-acting rate by ICV FAST ACTING (TEST) (TCE227 / TCE228 A006); its RSV closes on the macro TEST command (the RSV test solenoid, LME250 TP 5 s: at once) and reopens at the reset speed (10 s) when TEST goes off at RSV FULL CLOSE (REST.C). The ICV TEST SIGNAL holds (TCE227 OR005) until the RSV is full open, then the ICV reopens.
- `turbine.js`: the common ICV opening takes the demand of the side NOT in test (before: the mean of both, so one ICV in test cut the other).

## Sinubok (save point st150, headless)
- CRV(A): RSV(A) 0 at 2 s, back full open at 16 s; ICV(A) 100 -> 0 -> 100 %, complete at 26.5 s; MW lowest 145.4 ~ 146.0 from 151, no trip.
- turbine-scenarios lane PASS; keyframe lane PASS; static checks PASS.

## Hindi pa
CV full close test: TCE222 has only PARTIAL TEST; the model one stays until its sheet is found.
