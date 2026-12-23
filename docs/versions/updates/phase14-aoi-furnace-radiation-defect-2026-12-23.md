# Furnace upper radiation: known open defect (AOI, 2026-12-23)

- Finding: cfb.js anBbUag / anBbPanF give the upper walls and SH panels the WSGG emissivity of particle-free CO2 + H2O gas. The upper furnace holds solids: FHI P2S7 Fig 9 split (A 604 mmH2O over 34.9 m) = 17.3 kg/m3 at MCR; geometric optical thickness 1.5 rho L / (rhoP d32) is 30 or more at every load the model runs (Baskakov & Leckner 1997: suspension radiation dominates the upper furnace).
- Trial (not merged; patch /mnt/project-files/phase14/aoi-cloud-radiation-trial-2026-12-23.patch): cloud emissivity eps_c (1 - e^-tau) in series with the gas, d32 311 um (Sauter mean of the J&L top flux of anBedPsd), the MCR anchor totals unchanged (Uw 285.5 kW/K, panels 152.2 kW/K, cSol: these come from the FHI duty and Fig 8 alone, the radiation only changes the radiation / convection split, re-derived at the anchor).
- Runs from save points (45: L45b-from; 90: cold-90mw-lineup-after-150-2026-12-22; 150: cold-150mw-lineup-held-2026-12-22), eps_c 0.85 / 0.5 / app now:
  - 45 MW SH outlet 468.8 / 475.0 / 491.6 (FHI 507); furnace exit 561.8 / 577.1 / 597.8 (Fig 8 610)
  - 90 MW SH 524.7 / 531.4 / 541.3; RH 527.8 / 527.9 / 533.7; exit 725.3 / 742.2 / 768.2 (Fig 8 755)
  - 150 MW SH 537.3 / 538.3 / 539.3; RH 538.7 / 539.3 / 540.2; exit 855.0 / 858.8 / 863.7
- Not adopted: 90 MW does not hold. App unchanged.
- Second gap found with it: the J&L per-class solids share at part load (0.012 at 60 %) gives furnace DP 1165 / 1256 / 1371 at 60 / 80 / 90 % against Fig 9 1380 / 1510 / 1578 if the dense bed is load-independent (the split of phase11 aoi-kkl-from-fig9: share 0.29 at 60 %). Fig 9 is total DP only, so that split rests on the constant-dense-bed assumption. J&L per class was chosen 2026-11-29 for the 150 MW pressure-loop stability (the Fig 9 law kKL 1.7 ~ 3 swings).

## Like-for-like check of Fig 9 (second pass, coordinator 23:44Z)
- The model's furnace DP (AI0134 / AI0262, unit.js U.bedDp) = AN_BI.dp0 x the inventory share: the weight of all the solids in the furnace. The solids law only moves solids between the dense bed and the suspension, so it cannot change this total. The 1165 / 1256 / 1371 above came from a paper calculation under the 11-28 constant-dense-bed split, not from the model.
- Taps: DPT-FG1081 / 1082 overall at GL+12600 / GL+50000 (K1AU3-E2-0-102 p.42, KANA PC read 2026-12-23). The grate is at FL+6400 = GL+15600 (FL+0 = GL+9200), so the lower tap is in the windbox and the reading includes the air nozzle (distributor) DP.
- Fig 9 fits one inventory plus a nozzle DP that follows air squared (FHI Fig 12 air: 365 / 371 / 596 T/H at 40 / 60 / 100 %, linear between 60 and 100 %). Least squares gives solids 1228 + 418 x (air / 596)^2 mmH2O, rms 10.5 over 40 ~ 100 %. That includes the flat 40 ~ 60 % part, where the air hardly changes. The constant-dense-bed suspension split (rms 4) fits as well, so Fig 9 does not separate the two readings and does not test the solids law.
- Result: no design-curve miss in the solids law; cfb.js is not changed. New open defect: the model's furnace DP has no nozzle DP. The nozzle DP is not in the documents; the 418 depends on the one-inventory reading. If the nozzle DP is in the plant DP, the design inventory behind Fig 9 is lower than t0 194 t.

## Air nozzle DP trial (2026-12-23, third pass) — not adopted

- Source: FHI fan specification K1AU3-D2-0-003 R0 p.2 (PA system at MCR): air nozzle 550 mmH2O at 354,500 kg/h air to the boiler; furnace at the PA entry 1092; furnace top -15. Grate 796 nozzles, 8 holes per cap; hole diameter not in the documents, so the design DP is the source, not an orifice calculation from geometry.
- Lower tap DPT-FG1081/1082 at GL+12600 is in the windbox (grate GL+15600, E2-0-102 p.42), so the transmitters read bed + nozzles.
- Trial: nozzle DP = 550 x (PA to furnace / 354.5)^2, one law on the PA fan path and on the DP transmitters; inventory re-derived from the 100 % design data without the nozzles: 1092 + 15 = 1107 mmH2O = 131.9 t (was 194.2 t). Check vs FHI Fig 9 (40 ~ 100 %): 1370 / 1351 / 1416 / 1489 / 1528 / 1569 / 1657 vs 1380 / 1380 / 1440 / 1510 / 1550 / 1578 / 1630.
- Runs from save points (cold-150mw-lineup-held-2026-12-22, cold-90mw-lineup-after-150-2026-12-22, legs L45b):
  - 90 MW holds: SH, RH, SH spray, furnace DP pass; furnace exit 63/66 points (was 37/38).
  - 150 MW does NOT hold: SH outlet 57/73 points (was 54/57), 535.5 at 100 % vs 541; furnace exit 34/73 (was 46/57); furnace DP 73/73 (was 27/57).
  - Cause: the save inventory (145 t) is 1.10 x the new design inventory; the saves must be re-settled under the DCS ash drain loop (DPICFG108, SV 1475) before a judge, which is a long run.
- Not adopted (rule: adopt only if 150 and 90 MW hold). Patch kept in project files (aoi-nozzle-dp-trial-2026-12-23.patch).
