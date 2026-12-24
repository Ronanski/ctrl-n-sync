# Station page list: the 11 approved pages that had no place in it (YUI, 2026-12-24)

## What the operator saw

In the live run rehearsal (load-down 90 -> 45 MW at speed x1, mouse clicks only) the operator could not open the heater drain level
controllers LICHD11011 ~ 11062 (ABC-035 ~ 039): the page "Heater drains" was not in the page list of the app. The same was true for 10
other pages of the 33 approved in Phase 9.

## Cause

`src/station/station.js` lists the pages of the operator station by hand (GROUPS for the plant, TCS_GROUPS for the turbine). The list
was made on 2026-11-25 and never took these pages: wall air dampers, heater drains, industrial and waste water, bottom ash recycle,
control system, turbine control interface, turbine states, turbine readings (DCS views of the turbine words), turbine operation, turbine
oil pumps and motors, turbine valves and excitation (TCS push button pages). No document or note says they were left out on purpose.

## Fix

Each page goes into the group of the station that matches its own group in the app (`hx-page-*.js` `group`):

- Plant · Fuel and air: Furnace wall air dampers (after Combustion air).
- Plant · Steam: Turbine control interface, Turbine states, Turbine readings (after Generator panel).
- Plant · Water: Heater drains (after Condensate), Industrial and waste water (after Make-up and cooling water).
- Plant · Auxiliaries: Bottom ash recycle, Control system.
- Turbine · Operation: Turbine operation (first). Turbine · Auxiliaries: Turbine oil pumps and motors, Turbine valves and excitation.

## Tested

Station build of this branch, save point `phase14/hot-down-90mw-2026-12-21.json`, live driver (`live.cjs`): every new page opens from the
page list (Heater drains, Furnace wall air dampers, Bottom ash recycle, Turbine operation, Turbine valves and excitation), and the
faceplate of LICHD11011 opens from the Heater drains page (PV -5.1 mm, SV -3, AUTO). Not tested: the other six pages one by one (same
code path).

## Guard

`tools/check/station-pages.cjs` (Checks, core): every page of the app (`hx-page-*.js` `page({ id, group, title })`) must be in
`GROUPS` / `TCS_GROUPS` of `station.js`. On the list before this fix it fails with the 11 pages above; now PASS 33 / 33.
