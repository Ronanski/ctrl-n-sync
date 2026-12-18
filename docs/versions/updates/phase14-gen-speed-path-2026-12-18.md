# Generator: isang daan ng bilis bago 52G, grid nominal, 84 relay (2026-12-18)

- Inalis sa `tcs-gen.js` ang kinematic na speed set bago 52G (nrr 3.6 rpm/s at lag tn 1.0 s, NO-SOURCE). Ang 15R / 15L ng synchronizer ay dumadaan na lang sa drawn path: TCE900 ch 22 / 23 -> TCE041 -> TCE178 GOV.RAISE / LOWER -> TCE196 GOV.SET, at ang bilis ay galing sa swing equation (unit.js).
- Grid frequency = rated 60 Hz (GAE-2013-0136 R2; dati NO-SOURCE na drift), grid voltage 1.0 pu = nominal 230 kV (TR 2310).
- 84GI / 84R = 0.95 pu, DERIVED: ang 84 ang permissive ng synchronizing, kaya pumapasok sa voltage window ng check sync relay 25 (dV 5 %, GEE-2015-0141 p.26).
- Sinubok: Hot pre-roll save point (us/preroll.json), sync sa m30 ~ 40, 8.1 MW sa m40, walang trip. NO-SOURCE 238 -> 235.
- Natitira: exciter TE at AVR set rate (walang data sa docs).
