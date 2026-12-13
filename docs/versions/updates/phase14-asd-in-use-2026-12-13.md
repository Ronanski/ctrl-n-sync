# ASD1 IN USE ayon sa drawing: naipit ang load sa ~10 MW pagka-sync (2026-12-13, YUI)

## Nakita
- **Test:** Hot start mula sa save point na Hot pre-roll (`hot-preroll-2026-12-12`).
  - Nag-sync ang turbine sa m41.
  - Pero naipit ang load sa ~10.7 MW mula m50 hanggang m71.
- **Bakit hindi natatapos ang step 5 (SYNCH. & INITIAL LOAD) ng TCS sheets:**
  - Ang step 5 OUT condition (TCA511 a032) ay hinarang ng STEP CRITERIA OK (TCA518).
  - Ang humarang ay ang CRI 1.46 ASD IN USE (TCA561 m2). Binabantayan ito habang tumatakbo ang step 5.
  - Ang input nito, TCA902-26 ASD1 IN USE, ay binabasa ng app mula sa 25X1 relay. Bumabagsak sa 0 ang relay na ito pagsara ng 52G.

## Ayos (1:1 sa drawing)
- **Drawing:** SH-G-1B (310SD03-743 sheet 8), sa gate papunta sa "(ASD1 IN USE)" ng ATS:
  - (52G "REMOTE" SELECTED OR 52L "REMOTE" SELECTED) AND 43-25 "AUTO" SELECTED.
  - Selector state ito, hindi ang 25X1.
- **Sa app:** walang local / remote switch ng breaker. Ang close order ng model (`tcs-gen.js`) ay ang REMOTE.
  - Kaya ang TCA902-26 = 43-25 AUTO (`synAuto`), ang parehong signal ng TCE901-9.

## Sinubok (save point: Hot pre-roll)
| | Dati | Ngayon |
|---|---|---|
| Step 5 ng sheets | hindi natatapos | tapos sa m44; step 6 LOAD UP sa m45 |
| Load | naipit sa 10.7 MW | umabot sa 45 MW sa m100 |
| Trip | wala | wala |

- Ginamit ang kopya ng stage 3 script na may log ng step bawat minuto.
