# Combined boiler corrections parked (AOI 2026-12-24)

Docs only. The app model is not changed.

- ACCEPTANCE Part 1 gains a note: three model errors are proven, but their corrections are not in. They are the bed particle size (FHI TAB 3-7, P2S4 p.2-4-7), the fitted SH panel heat (design heat balance at MCR), and the air nozzle DP (FHI D2-0-003). Combined, these corrections trip at 150 MW (the pressure swing grows), spray 21.9 T/H at 150 MW, put the bed at 755 C at 90 MW, and lose the bed at 45 MW. So the app stays as it is.
- Evidence is in the project files under phase14/:
  - aoi-steady-table-2026-12-24.md, plus the steady finder aoi-steady-finder-2026-12-24.cjs
  - aoi-combined-150mw-2026-12-24.md
  - aoi-combined-90-45-info-2026-12-24.md
  - aoi-loop-rank-2026-12-24.md
  - the patch aoi-combined-version-2026-12-24.patch
- Next step: test one correction at a time to find which one breaks the heat balance.

## Dagdag (2026-12-24, 6:50 AM PHT): naka-park din ang wall law at ang hiwalay na share
- Isa-isang subok: nozzle DP lang ay tumatagal; design anchors lang ang nagbibigay ng 150 MW spray 24.5 T/H; bed v3 lang ang sumisira sa 45 MW.
- Wall law (Blaszczuk 2014, hugis lang) at hiwalay na share (init pataas mula sa solids flux, walls at panels mula sa density) kasama ang bed v3: parehong mas masama (45 MW MFT; 90 MW bed 830 / 793 °C).
- FHI check: ang bed ay dapat 95 ~ 145 °C na mas mainit kaysa sa furnace exit sa 60 % load. Sa app ngayon ay 134 °C; sa bed v3 at sa mga anyo nito ay 27 ~ 51 °C.
- Isang bukas na item sa docs/ACCEPTANCE.md. Walang bagong anyo ng furnace hangga't walang bagong ebidensya. Walang code na binago.

## Dagdag (2026-12-24): ang 3.2 % ng nawawalang init ng coal
- Bagong bukas na item sa docs/ACCEPTANCE.md: ang 3.2 % (cfb.js fUC) ay galing sa takbo ng model, hindi sa dokumento; ang fly ash ay nagbibigay ng 1.81 %; ang 1.43 % ng 9.1 % na loss ng FHI ay walang nakalimbag na hati.
- Sa code, komento lang: ang fUC ay minarkahang "NOT FROM A DOCUMENT". Hindi binago ang value.

## Dagdag (2026-12-24): ang air nozzle DP
- Bagong bukas na item sa docs/ACCEPTANCE.md: ang bed reference ay may kasamang air nozzle DP (FHI D2-0-003 R0 p.2, 550 mmH2O). Ang nozzle lang at ang nozzle + 1.81 % na unburnt ay parehong may mas masamang row sa 150 / 90 MW (nakalista), kaya hindi naipasok. Walang code na binago.
