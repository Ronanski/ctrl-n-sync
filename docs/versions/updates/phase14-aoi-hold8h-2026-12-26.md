# Phase 14 · 8 oras na hold sa 150 MW (AOI, 2026-12-26 gabi PHT)

Ano: hinusgahan ang row "Galaw sa 8 oras na walang ginagalaw" (Part 1) sa model ngayon (main, kasama ang C3).

Save point: st150 ng PR 992 (150 MW). Walang Cold run. Takbo: 480 plant min, 8 legs (55 min bawat isa, may save sa dulo ng bawat leg), basa bawat 10 min, judge `tools/accept/part1.cjs` hold bands. Files: project files `phase14/aoi-diag-2026-12-25/hold8h-C3/` (leg1 ~ leg8.log, state.json).

Resulta (min ~ max sa buong 480 min):
- MW 151.00 ~ 151.02 (limit ±2)
- MSP 126.57 ~ 126.59 kg/cm2 (limit ±2)
- Drum level -0.6 ~ +0.8 mm (limit ±60)
- MST 540.94 ~ 541.05 °C (limit ±6)
- Bed 868.3 ~ 869.6 °C (band 850 ~ 900, FHI P2S4)
- O2 2.89 ~ 2.90 %, coal 89.9 ~ 90.0 T/H (ipinapakita lang)
- Walang MFT

Bilang: Part 1 15 -> 16 pasado; kabuuan 44 -> 45 / 57.

Walang binago sa model, logic, test o tolerance. Docs lang (`docs/ACCEPTANCE.md`).
