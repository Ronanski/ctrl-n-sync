# No-source values, batch of 2026-12-26 (YUI)

Count before: 88 open marks (tools/check/no-source.cjs, main after PR 961). After: 85.

Each line below already had its number from a document; only the label was wrong. No number changed.

- `src/analog/engine/turbine.js` AN_TB.mech 1.55 MW: DERIVED. The turbine part of the heat balance lumped mechanical loss
  (2.565 + 3.295e-5 x shaft^2 = 3.34 MW at 100 %, HB) less the generator losses of the type test LM-GEE-2014-0822 R0 p31
  (1.794 MW at 150 MW). Both are documents; no TG manual gives the bearing loss alone.
- `src/analog/engine/unit.js` BFWP lube oil heat 13.65 kW: DATA SHEET, the design duty of the lube oil cooler (KSB LOS data sheet,
  SLPL SL/WO/2142). It is the only figure of the bearing loss; there is no curve by load, so it is held while the pump runs.
- `src/analog/engine/unit.js` BFWP bearing RTD = the oil leaving the bearing: a FORM with no number (the metal rise above the drain
  oil is not in the documents), so it is not counted as a value.
