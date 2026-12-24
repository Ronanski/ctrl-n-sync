# IP turbine inlet enthalpy carried from the hot reheat line (AOI, 2026-12-24)

One cause, from the whole-cycle heat residual (`tools/model/heat-parts.cjs`, PR 921).

## What was wrong
`unit.js anHrT` takes the steam from the reheater outlet (enthalpy at the reheater pressure) through the hot reheat line loss and
returns a TEMPERATURE. `turbine.js tbPath` then read the IP inlet enthalpy again from that temperature at its own pressure `P.hrh`.
The two pressures differ, so the IP got 1.3 kJ/kg less than the line delivered: about 0.15 MW lost from the turbine heat balance at 150 MW.

## Change
- `unit.js anHrT`: the line starts at the reheater outlet enthalpy at the reheater pressure (`U.Prh`, as `hx.js` gives it) and
  keeps the enthalpy after its loss as `U.hHrIn`; passed to the turbine as `Hhr`.
- `turbine.js tbPath`: the IP inlet enthalpy is `Hhr` when given; else as before.

## Heat residual at the 150 MW start (turbine part, kW net)
+573 -> +425 (-148, the size traced). Other parts unchanged (within 10 kW).

## Re-judge (tools/accept/part1.cjs; same operator and starts; fix vs main 0ae0b94)
Starts: 150 MW from `st150`; 90 MW settle from `q90.json`, then 45 MW from that leg's end. No trip. No row changes state
(150 MW 25, 90 MW 19, 45 MW 18 of 54). Values that move: heat rate 1983.1 (1984.2) / 2092.6 (2093.2) / 2350.9 (2351.6) kcal/kWh;
hot reheat at the turbine 538.0 (537.4) / 527.2 (526.9) / 488.7 (488.5) C; main steam flow 457.1 (457.4) at 150 MW; coal 89.72 (89.76),
57.02 (57.04), 32.06 (32.07) T/H. All other changes are 0.1 or less.

## Not checked
- The rest of the turbine residual (+92 kW with the LP gland seal fix) is not proven: the N2 packing leak enthalpy is a candidate.
