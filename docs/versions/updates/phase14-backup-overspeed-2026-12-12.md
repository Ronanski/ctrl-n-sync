# Phase 14: back-up overspeed trip tested (2026-12-12)

`tests/scenarios/phase14-ibd-trips.cjs` new case `backup-overspeed`: at 150 MW the generator breaker opens (trainer fault gen.52g, the
turbine stays at 3618 rpm), OVERSPEED TEST (BK-UP) ON is accepted in governing mode (tcs.js TCS_OST, TCE177), the pattern runs the
speed up and TA-15 BACK-UP OVERSPEED trips at 3913 rpm (111.75 % = 4023 rpm less the 108 rpm test bias of TCE145) with the first out
TURBINE SPEED (TURBINE BACK-UP OVERSPEED) TRIP. ACCEPTANCE "Turbine trips" 20 -> 21 / 23; thrust bearing front / rear stay not driven
(no rotor position model, NO-SOURCE).
