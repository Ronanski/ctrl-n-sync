# Phase 14 · AOI: ID fan speed from the fluid coupling, not a screen point (2026-12-26 gabi PHT)

- Dati: ang speed ng ID fan sa MV ng PICFG108 ay linya 0 % 350 / 46.1 % 872 / 100 % 1140 rpm; ang 46.1 % -> 872 ay isang punto mula sa plant screen (bawal).
- Ngayon: `anIdfN(MV, gas, T)` = kung saan nagtatagpo ang torque ng Voith scoop (linya bawat 10 % scoop, input 1180 rpm,
  slip 1.84 %; Voith 1150 SVNL 22-32, dwg 215001177-0060) at ang torque ng fan sa gas ng ID inlet (Cheng Chen p157 curve, `anIdFan` kW / omega).
  Iisang design set para sa lahat ng load; walang per-load na numero.
- Trial (save points st150 -> 90 -> 45 MW, sweep chain sa project files `phase14/aoi-diag-2026-12-25/O2-45/IF/`): lahat ng row sa 150 / 90 / 45 MW
  ay pareho sa main (ang furnace pressure loop ang nag-aayos ng MV; ang speed ay kung saan kailangan ng draft). Ang MV ay tumaas nang
  2.4 ~ 3.3 points sa part load (90 MW 30.9 -> 33.3 %, 45 MW 23.2 -> 26.6 %), malayo sa 14 % na force-manual. Load-down bed min 731.8 C (same).
- `tests/lanes/boiler/furnace-draft.cjs` PASS, `tools/accept/fans.cjs` PASS; no-snapshot baseline bumaba.
