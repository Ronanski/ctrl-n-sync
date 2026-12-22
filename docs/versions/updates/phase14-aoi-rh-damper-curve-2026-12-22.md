# Phase 14 AOI: RH / SH gas biasing damper curve from the clearer copy (2026-12-22)

## Ano ang binago
- `src/analog/engine/hx.js` AN_HX.dz (zeta ng RH / SH biasing damper laban sa anggulo ng blade) ay binasa ulit mula sa
  malinaw na vector copy ng parehong Promax chart (K1AU3-D1-0-015 R1 p.15 ay scan; ang vector copy ay ang Final Drawing
  ng parehong vendor, parehong title, axes, legend, duct, flow at blades; walang drawing number sa curve pages).
  BMCR curve V 4.29 m/s, gamma 0.53, zeta = dP 2g / (V^2 gamma).
- 15 ~ 60 deg = basa mismo; 60 -> 90 deg = log line papunta sa data sheet 0.4 (p.10); sa ilalim ng 15 deg = log slope 15 ~ 20 deg (CALC).
- Luma -> bago: 30 deg 69 -> 80, 35 deg 36 -> 47, 40 deg 19 -> 27, 45 deg 10.5 -> 17.5, 50 deg 6.3 -> 11.6.

## Sinubok (save points)
- 45 MW line-up save (Cold, bed line-up), SV ng TICHR1002A sa REMOTE (LN6 488), walang operator:
  RHT luma / bago: m0 492.4 / 492.4, m10 492.8 / 492.5 (damper 20 %, TICHR1002A sa MV floor 50, kaso ng rows 36 / 37),
  m15 494.9 / 494.4, m20 499.3 / 498.7. Bumababa ang load 45 -> 29.5 MW dahil walang operator (hindi hold test).
- st150 (150 MW start save), 10 min: RHT 538 hawak sa pareho; HICHR1002A 58.4 -> 55.9 %, HICHR1002B 46.2 -> 49.0 %,
  TICBR1130 MV 32.6 -> 35.6 %, MST 541 sa pareho.
- Guards: no-fit 0, one-path PASS, u-const PASS, no-snapshot 249 (baseline 249).

## Hindi sinubok
- Buong load sweep (walang FULL_RUN). Hindi sarado ang RH outlet sa 45 MW (DCS SV 488 / PID floor 50 ang dahilan).
