# ATS holds from the TCS sheets (2026-12-14)

**Ano ang binago:** ang HOLD ng ATS (pagpigil ng bilis o load habang start-up) ay galing na sa TCS sheets mismo:
TCA768 SPEED LOAD HOLD (331DM09788 p.195: CRI 1.28 / 1.12 / 1.11 / 1.15 / 1.24 o thermal stress, sa ATS AUTO) ->
TCE164 TARGET SPEED HOLD FFR006. Ang model ay nagpapakita na lang nito at pumipindot ng CRT HOLD kapag ang operator ang nag-HOLD ON.

**Binura (sariling kopya ng model):** ang hold mula sa C['1.11'] / 1.12 / 1.15, ang latch c.holdL, ang TCS_B criteria table,
at ang TCS.crit (critical speed zone 1372 ~ 1723 rpm; nasa TCE164 MR A023 / A025 na sa sheet).

**Sinubok:** stage 3 mula sa Hot pre-roll save point (phase14/hot-preroll-2026-12-12.json): roll, sync m40,
model at sheet steps sabay (step 2 m25, step 5 FINISH m44), 45 MW sa m101, walang trip (pareho sa bago ang pagbabago).
Hindi sinubok sa local: buong lanes (CI).

## Hakbang 6 (LOAD UP) tapos ayon sa sheet

**Binago:** ang hakbang 6 ay tapos kapag FINISH ang sheet TCA526: OUT CR TCA511 a024 = STEP CRITERIA OK (TCA518) AT
TCE184 FFR028 (tapos ang paglipat ICV -> CV, ATS page 26 ~ 27). Tuloy ang load sa TARGET LOAD ng TCE194 pagkatapos.
Dati: sariling dulo ng model (transfer at load >= 44 MW), 40 min na huli sa sheet.

**Sinubok:** stage 3 mula sa Hot pre-roll save point: hakbang 6 tapos sa m60 kasabay ng sheet (dati m100),
tuloy ang load 30 -> 45 MW sa m101, walang trip.
