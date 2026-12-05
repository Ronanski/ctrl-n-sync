# Phase 11 AOI: the three screen values left in boiler.js (2026-12-05)

Coordinator 2026-12-05: replace the last three RULE 0 VIOLATION lines (FA flow anchor, opacity, stack size) with design data or physics.

## Done: stack gas velocity FT-FG1057-7
- Before: 21.5 m/s at 509,000 Nm3/h and 148 C, taken from a plant screen (Rule 0).
- Now: v = qN / 3600 x (T / 273.15) / A, where A is the stack area at the CEMS level, with inner diameter 3,900 mm.
  - DESIGN-SRC: CEMS drawing SH-01 (aoi-design-reads-2026-11-28.md, section 3). Constant `AN_STK` in boiler.js.
  - The gas is taken at atmospheric pressure, because the stack top is open.
- Result: 21.6 m/s at the ESP design gas (602,000 Nm3/h, 148 C), and 18.2 m/s at 509,000 Nm3/h.
- Scope: only the display transmitter (`U.tt`) uses this value. No logic sheet and no design curve reads it, so the sweep does not change.
- Guard: the no-snapshot RULE 0 ceiling goes from 3 to 2. Checks block any new screen value: the snapshot-line ratchet already fails on any new line, and the RULE 0 tag count can only go down.

## Still open: no design data for these two
- **Opacity AT-FG1057-6.**
  - The form is Beer-Lambert: opacity = 1 - exp(-sigma x C x L), with sigma = 3 Qext / (2 rho d).
  - The path L is the stack diameter, 3.9 m (SH-01).
  - The particle size d of the fly ash after the ESP is not in the docs. These were searched: D2-0-016, D2-0-017, D1-0-017, the ESP Design Basis and the CEMS drawings (aoi-fa-valve-nox-flyash-reads-2026-11-28.md, section 3).
  - The size cannot be worked out from the model either. The bed model (cfb.js anBedPsd) gives a fly ash d50 of about 200 um and 5.6 T/H, against the design 16.1 T/H. This is the known coarse-bed gap (PHASES row 11, open c), so it cannot set the fine fraction that passes the ESP.
  - Needed: the CEMS commissioning or RATA correlation report, or a fly ash PSD at the ESP outlet.
- **FA blower flow against its inlet damper.**
  - The FA header design point is printed: 22.8 T/H at 5,230 mmH2O g (FHI MB K1AU4-MB-054).
  - The blower curve is printed too (Continental 500.04).
  - The inlet valve characteristic (TECOFI VP4608 DN500, Kv against opening) is not in the docs and not published online.
  - The DCS logic (ABC-014) has no F(X) for the damper.
  - Without the valve curve, the flow at a given damper position cannot be computed. That includes the start-up line-up at 25 %, which the current low-low trip (DITL-28A) depends on.
  - Needed: the TECOFI Kv table, or the Continental inlet-throttling performance sheet.

## Checks
- no-fit 0, one-path PASS, u-const PASS, and no-snapshot PASS with the RULE 0 ceiling at 2.
