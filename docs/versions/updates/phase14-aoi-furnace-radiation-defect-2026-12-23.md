# Furnace upper radiation: known open defect (AOI, 2026-12-23)

- Finding: cfb.js anBbUag / anBbPanF give the upper walls and SH panels the WSGG emissivity of particle-free CO2 + H2O gas. The upper furnace holds solids: FHI P2S7 Fig 9 split (A 604 mmH2O over 34.9 m) = 17.3 kg/m3 at MCR; geometric optical thickness 1.5 rho L / (rhoP d32) is 30 or more at every load the model runs (Baskakov & Leckner 1997: suspension radiation dominates the upper furnace).
- Trial (not merged; patch /mnt/project-files/phase14/aoi-cloud-radiation-trial-2026-12-23.patch): cloud emissivity eps_c (1 - e^-tau) in series with the gas, d32 311 um (Sauter mean of the J&L top flux of anBedPsd), the MCR anchor totals unchanged (Uw 285.5 kW/K, panels 152.2 kW/K, cSol: these come from the FHI duty and Fig 8 alone, the radiation only changes the radiation / convection split, re-derived at the anchor).
- Runs from save points (45: L45b-from; 90: cold-90mw-lineup-after-150-2026-12-22; 150: cold-150mw-lineup-held-2026-12-22), eps_c 0.85 / 0.5 / app now:
  - 45 MW SH outlet 468.8 / 475.0 / 491.6 (FHI 507); furnace exit 561.8 / 577.1 / 597.8 (Fig 8 610)
  - 90 MW SH 524.7 / 531.4 / 541.3; RH 527.8 / 527.9 / 533.7; exit 725.3 / 742.2 / 768.2 (Fig 8 755)
  - 150 MW SH 537.3 / 538.3 / 539.3; RH 538.7 / 539.3 / 540.2; exit 855.0 / 858.8 / 863.7
- Not adopted: 90 MW does not hold. App unchanged.
- Second gap found with it: the J&L per-class solids share at part load (0.012 at 60 %) gives furnace DP 1165 / 1256 / 1371 at 60 / 80 / 90 % against Fig 9 1380 / 1510 / 1578 if the dense bed is load-independent (the split of phase11 aoi-kkl-from-fig9: share 0.29 at 60 %). Fig 9 is total DP only, so that split rests on the constant-dense-bed assumption. J&L per class was chosen 2026-11-29 for the 150 MW pressure-loop stability (the Fig 9 law kKL 1.7 ~ 3 swings).
