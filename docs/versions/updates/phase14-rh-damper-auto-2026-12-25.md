# Manual station in AUTO follows its AUTO-MV leg (RH 497 C at 150 MW) (2026-12-25, YUI)

## What the operator saw
Live 100 -> 150 MW by clicks (KANA save hot-loadup-100mw-2026-12-24): the RH outlet stayed at ~497 C at 150 MW (design 541 C), while
the same stage headless (KANA's Hot start) held ~539 C.

## Cause
- The live test operator put the RH gas bias damper HICHR1002A in AUTO "at 0" (stage 5 / 6 rhAuto passed OV.v('SHUT')). Headless,
  TOP.auto ignores a value for a manual station; the live driver pressed ▼▼ on the faceplate while the station was in AUTO.
- The app kept that pressed value as the operator's value s.op (api.js stVal) because the AUTO leg of the station is not an input of
  the sheet, and the scan (plant.js MAN) then held it in AUTO for good: HICHR1002A stayed at 10 % while TICHR1002A asked 100 %
  (save c5-reach of the live run: HICHR1002A out 10, op 10; TICHR1002A out 100). Less flue gas over the reheater: RH 497 C.
- s.op was made for a station whose AUTO leg is its OWN output (ABC-001B HIC-MWRL, Mina beta.112 ~ 116). HICHR1002A's AUTO leg is
  ABC-020 SI0130 = TICHR1002A through FX / SUM (and ABC-001C HIC-BM's is SI0225 = PIC-COBM.MV + feedforward): those follow another
  controller in AUTO (textbook MAN station; ABC-020 "A/M", "AUTO-MV").

## Change
- api.js stVal: s.op only for a station whose AUTO leg is its own output.
- plant.js MAN: s.op is cleared (and not used) when the AUTO leg is not the station's own output, so a save that carries one heals.
- Stage 5 / 6 test operator: HICHR1002A AUTO with no value.
- No logic, tag, alarm or link change (no MOC record).

## Tested
- tests/regress/man_auto_follows_leg.js (new, lane regress): HICHR1002A in AUTO, value 10 written as the faceplate does: before the
  fix it stays 10.0 (FAIL), after it follows its leg (53.9 %); HIC-MWRL in AUTO keeps the operator's value 2.5 (PASS both).
- From the live save c5-reach (150 MW, damper held 10 %): HICHR1002A back to 75 % at once, the RH deviation 39.7 -> 19.4 C in 15 min.
- Live 100 -> 150 MW by clicks on a station build of this branch: result in the PR.
