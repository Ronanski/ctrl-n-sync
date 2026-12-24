# Economizer banks exchange as counterflow (KANA, 2026-12-24)

Row: economizer outlet water (docs/ACCEPTANCE.md). Targets: 303 at 150 MW (FHI Tab 3), 288 at 90 MW, 295 at 45 MW (derived, tools/accept/derive/eco-partload.py), each ±3 °C.

## Trace, term by term (app-now 150 / 90 MW saves)
- Water in: 245.2 / 219.3 °C (HB 245.4 / 218.0).
- Water through the economizer: 444 / 278 T/H. The saves have no continuous blowdown (AN_CYC.dl has none). FHI MCR is 460; the target adds 15 T/H blowdown at part load.
- Gas: 647 / 501 T/H (DCS air logic; FHI 663 at MCR).
- Gas leaving the economizer: 322.7 / 294.6 °C (FHI 322 at MCR; the target takes Howden 285 at 90 MW).
- Gas into the economizer (R-pass after the RH mixed with the S-pass after the finishing SH): 488.5 / 463.9 °C. The target implies 494.7 / 444.8.
- Water-side transfer number: 3 → 11 moves the 90 MW outlet by only +0.15 °C. Not the cause.
- Bank form: proven wrong (below).

## The form error
- Each bank had ONE metal temperature that the gas and the water both exchange with.
- The economizer banks are counterflow (FHI K1AU3-B-0-005 E-001: water up, gas down).
- With the same gas and water conductances, counterflow e-NTU takes 2 ~ 6 % more per bank. On the saves: 34.6 → 35.9 MW at 150, 27.2 → 28.6 MW at 90.
- The FHI MCR counterflow form, given the app's own gas into the economizer, gives 302.3 / 294.3 °C. The app gave 300.4 / 291.0.

## The fix (src/analog/engine/hx.js anHxCfA)
- A counterflow factor a = R(one metal) / R(counterflow), always >= 1, multiplies both effectivenesses of each economizer bank.
- The steady exchange is now the counterflow one. M stays the bank's mean metal for its heat store.
- The SH / RH banks keep the one-metal form: the in-furnace panel UA (uaP) is a CALC through this chain, so changing them is its own item.

## Result (30 min from each save, same build base, fix vs no fix)
Builds: main ce079b05 (with PR 922) against main + this fix. Saves: phase14/app-now-150mw / 90mw / 45mw-lineup-fixed-2026-12-24. 150 MW is held by HIC-ULD MAN 150. The 45 MW save is run bare, so its pressure drifts as on the old saves. These are not the judge's legs.
- 150 MW:
  - Economizer outlet: 299.8 → 300.8 °C. Target 303 ±3, so the row goes from FAIL by 0.2 to pass.
  - Gas to the air heater: 322.7 → 318.7. SH outlet: 539.2 → 538.8. RH outlet: no change.
- 90 MW:
  - Economizer outlet: 290.9 → 292.3 °C. Target 288 ±3, so the row goes from pass to FAIL by 1.3.
  - Gas to the air heater: 294.4 → 288.4. SH outlet: 535.7 → 533.7 (already failing).
  - Cause: the gas reaches the economizer 19 °C hotter than the target implies (464 vs 445), from the furnace exit at 90 MW (AOI's open row, 773 vs 756). It is not the economizer.
- 45 MW, bare save: economizer outlet 287.9 → 292.0 °C (target 295 ±3).
- Agreed with AOI 2026-12-24: judged on main, the 90 MW row reported as worse with this reason, and the counterflow fix kept as one cause.
