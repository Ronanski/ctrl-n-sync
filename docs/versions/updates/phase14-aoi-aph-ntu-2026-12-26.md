# Phase 14 AOI 2026-12-26: air heater effectiveness with the flow (no-source item from YUI's list)

What the operator sees: at part load the hot PA / SA leave the air heater a little hotter and the gas leaves a little colder, as the
Howden air heater duties print (about +2 C air at 90 MW, +1.5 C at 45 MW; nil at 150 MW).

- `src/analog/engine/boiler.js` AN_GAS / anAphEps / anAphStep: ePA and eSA (Tab 3, MCR) were held at every load ("the change with flow is
  NO-SOURCE"). Now both are scaled by the air-side effectiveness of the rotor at the flows of the minute over its MCR value: counterflow
  eps-NTU, UA = UA0 x mean of (gas / gas0)^0.6 and (air / air0)^0.6, UA0 757.5 kW/K from Howden L20 OMM sheet 17 duty 1A alone.
- Check, not a fit: the same law gives the other three printed Howden duties (85 / 60 / 40 %) gas out 130.7 / 121.2 / 112.1 C against
  129.9 / 121.3 / 112.6 (project files `phase14/aoi-backpass-2026-12-25/aph-howden-zero-test.py`); the part1 APH outlet targets
  (100.3 / 111.6 / 126.5, PR 960) already come from this law, so the model and the judge now use one law.
- Effect at the DCS air (`aph-eps-by-load.py`): x 0.999 / 1.011 / 1.007 at 150 / 90 / 45 MW. Headless check from st150, 60 s: x 0.996.
- Judged in the combined main run after the solids (PR 979) and KANA's PR 970 are decided; auto-merge off until then.
