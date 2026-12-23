# Part 1 sa 45 MW, iisang estado (2026-12-23, AOI)

Save point: Cold-chain save 12-22 sa 90 MW (walang FULL_RUN). Mga leg, bawat isa ≤ 2 h plant time (`tools/accept/part1.cjs` FROM_STAGE / STOP_STAGE / SAVE_END / SETTLE_CRIT=1):

1. L90: 90 MW save → settle90 → win90 → ramp45 → slide45 (PIC-COBM SV sa sliding pressure HB 98.9 ata - 1.0332 + line drop = 98.08).
2. L45: mula sa dulo ng L90 → settle45 90 min. HINDI umabot sa settle criterion sa loob ng 90 min (furnace DP 1497 at tumataas pa; ang bed ash coolers ay nasa CYCLE SEQUENCE MODE ng DITL-21C / D habang DP < 1600, kaya tinatanggihan ng DPICFG108 ang AUTO ayon sa disenyo).
3. L45b: tuloy mula sa dulo ng L45 (stage settle45). Settle criterion (≥ 15 min, saka sa huling 10 min: SH / RH outlet span < 1 °C, bed < 2 °C, MSP < 0.5) naabot sa minuto 15; saka 30 min window. Ang furnace DP ay gumagapang pa (1497 → 1532 sa ~45 min), nasa band ng row (low ~ 2100).

Line-up: sliding pressure 98.08, DPICFG108 AUTO (pinindot; hawak ng cycle mode sa ilalim ng 1600), SO2 AICFG10571 AUTO, TICHR1002A REMOTE (SV 488 mula S2-LN6), MW 45.00 ~ 45.01, walang trip.

## Hatol ng apat na row (window ng L45b)

| Row | Model | Target | Hatol |
|---|---|---|---|
| SH outlet temperature | 491.6 | 507 (FHI) | BUKAS, -15.4 (binuksan ulit) |
| Hot reheat sa turbine | 488.1 · 137.6 T/H · 11.70 ata | DCS SV 488 (HB 505) | pasado, rule 6 |
| RH outlet | 489.2 | DCS SV 488 | pasado |
| Bed temperature | 797.3 (794.4 ~ 800.4) | 720 ~ 770 | BUKAS, walang design basis |

Parehong window, iba pang row na bagsak sa 45 MW: main steam sa turbine 490.9 vs 505; cold reheat 316.5 vs 328.8. Pasado: MSP sa turbine 98.59 / 98.9 ata, SH outlet pressure 97.77 / 98.08, furnace gas out 597.8 / 610.

Main steam SV ng DCS sa 45 MW: wala. TICMS1004 (ABC-012) PID: PV deviation input lang (SI0280 mula AI0612 / AI0644), SV = operator SV 541, walang FX ng load. Kaya FHI 507 ang hukom ng SH outlet.

## D3: init na kinukuha ng furnace sa mababang load (form check)

Tanong: sinusunod ba ng solids flux at suspension density ang gas velocity at inventory, at ang wall heat ang suspension density? Oo, nasa model na:

- Solids sa itaas: Johnsson & Leckner 1995 bawat size class (`cfb.js` anBbPhiV, anBedPsd; K 0.23), kaya sumusunod sa gas velocity.
- Inventory: phi × bedI / t0 (`unit.js` sa tawag ng anBbPhiV).
- Density sa taas: e^(-a h), a = c / U (Kunii & Levenspiel, `cfb.js` anBbMeanH).
- Wall heat: suspension h ∝ ρ^0.5 (Basu & Nag, h = 40 ρ^0.5; `cfb.js` uaS, panels uaP × phi^0.5 + gas part fgP).

Tama ang form; walang binago at walang constant na inayos sa 45 MW. Ang natitira (hugis ng FHI Fig 8 sa mababang load) ay kailangan ng circulation rate bawat load, na wala sa docs (team study 16: sa 40 % at 60 % pareho ang hangin at inventory pero ibang phi ang kailangan ng Fig 8).
