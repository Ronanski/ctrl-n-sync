# Reheater inlet enthalpy at the reheater inlet pressure (AOI, 2026-12-24)

One cause, from the whole-cycle heat residual (PR 921, `tools/model/heat-parts.cjs`).

## What was wrong
`hx.js` took the enthalpy of the cold reheat steam entering the reheater from its temperature (`Tcr`) read at the reheater
OUTLET pressure (`Prh`), not at the inlet pressure (port `crh.rh_in`, P). Superheated steam at the same temperature holds more
enthalpy at the lower pressure: about 8 kJ/kg, about 1.5 MW of heat from nothing at 150 MW. The boiler water/steam side then
showed -1.72 MW in its heat balance at the 150 MW start.

## Change
- `unit.js`: the hx call gets `Pcr` = the `crh.rh_in` port pressure (ata to kg/cm2 g).
- `hx.js`: the reheater inlet enthalpy `hcr` = h(Pcr, Tcr); without a port pressure, as before.
No other term changed.

## Heat residual (boiler part, kW, net of store change)
- 150 MW start: -1,719 -> -202. 90 MW: -328 -> +246 (inside the store proxy noise, see the open item on the boiler store).

## Re-judge (tools/accept/part1.cjs; same operator, same starts; fix vs main 0ae0b94)
Starts: 150 MW from the `st150` save point; 90 MW settle from `q90.json`, then 45 MW from that leg's end (settle 240 min, window 30 min).
No trip at any load. Rows that change state:
- 150 MW economizer outlet water: 300.4 PASS -> 299.7 FAIL (design 303, band 3).
- 90 MW economizer outlet water: 291.0 FAIL -> 290.7 PASS (design 288, band 3).
- 45 MW: no row changes state.
Rows that change value without changing state (fix value first, main in brackets):
- 150 MW: main steam 538.2 (539.5) C, SH outlet 539.0 (540.4), cold reheat 370.2 (371.4), coal 90.03 (89.76) T/H,
  SH spray 13.91 (13.46) T/H, heat rate 1984.9 (1984.2), boiler efficiency 90.46 (90.73) %.
- 90 MW: boiler efficiency 91.55 (91.68), coal 57.12 (57.04).
- 45 MW: main steam pressure 99.35 (98.77) ata, limestone 1.72 (1.79) T/H, boiler efficiency 90.11 (90.18).
Count: 150 MW 25 -> 24, 90 MW 19 -> 20, 45 MW 18 -> 18 (of 54 rows each).
The lower efficiency and higher coal are the expected direction: the reheater no longer gets heat from nothing.

## Not checked
- The boiler store energy is a lumped proxy (cfb.js anStoredEp), not IF97: transients are not judged here (KANA item).
- Heat not yet checked for the whole cycle at 45 MW from a settled save with the boiler master in AUTO.
