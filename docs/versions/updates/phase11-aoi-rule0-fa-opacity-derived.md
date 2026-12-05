# Phase 11 AOI: FA blower flow and stack opacity are now DERIVED (2026-12-06)

The coordinator's ask (2026-12-05): the last two RULE 0 VIOLATION lines get a derived value, because a derived value beats a screen value.
YUA searched the PC on 2026-12-05 and found no TECOFI Kv curve and no CEMS/RATA report or particle size data (/mnt/project-files/aoi-cems-tecofi-reads.md).
After this change, `tools/check/no-snapshot.cjs` allows 0 RULE 0 tags (the ceiling went from 2 to 0), so CI blocks any new screen value.

## FA blower flow at its inlet damper (boiler.js AN_FAV, anFavSolve, anFav, anFavHdr)
- Before: 26.3 T/H at a 42.8 % damper, linear in the opening, with header pressures of 3,257 and 3,315 mmH2O. All three numbers came from a plant screen.
- Now: three laws are solved together.
  - Blower: Continental 500.04 chart (AN_FAB, DESIGN-SRC). Inlet throttling uses the same form as anFabKw.
  - Header nozzles: p2 = 5,230 x (m / 22.8 T/H)^2. DESIGN-SRC: FHI MB K1AU4-MB-054.
  - Inlet butterfly, DN500: the standard inherent Kv/Kvs curve and Kvs 23,900 m3/h. Both are TEXTBOOK values, because the TECOFI curve is NOT IN DOCS.
- Results for one blower:

  | Damper | Flow |
  |---|---|
  | 25 % | 20.0 T/H |
  | 30 % | 21.7 T/H |
  | about 35 % | 22.8 T/H (the design flow) |
  | fully open | 24.1 T/H |

- The DCS start-up line-up band (23 ~ 27 %) gives 18.9 ~ 20.8 T/H. That is above the old screen law, which gave 15.4 T/H at 25 %.
- PIFA1055A and B read the same header, so both now show the same pressure. Before, they showed two different screen values.
- Finding: the DCS design base on ABC-014 is 26 T/H at 100 % load, and the 150 MW start SV is 27.04. One blower on the FHI header law tops out at 24.1 T/H. At 150 MW the FICFA1055A damper therefore opens wide and the flow stays about 3 T/H under the SV.
  - FHI MB (22.8 T/H at 5,230 mmH2O) and the DCS base (26 T/H) disagree. The header law is the FHI one.
  - The seal pot back pressure would settle this, but it is NOT IN DOCS.
  - The total air demand still holds, because the SA demand is SI0021 less PA less FA (ABC-002).

## Opacity AT-FG1057-6 (boiler.js AN_STK.km)
- Before: b = ln(1 - 0.125) / 2.9, from a plant screen.
- Now: Beer-Lambert across the stack.
  - Formula: opacity = 1 - exp(-km x C x L).
  - L = 3.9 m. DESIGN-SRC: CEMS SH-01.
  - C = model dust x 273 / T, i.e. at the stack state.
  - km = 3 Qext / (2 rho_p d), which comes to 1.3 m2/g. The inputs are TEXTBOOK values: Qext 2, rho_p 2,300 kg/m3, d 1 um (the most-penetrating band of an ESP).
- At the ESP guarantee (50 mg/Nm3, 148 C) the opacity is about 15 %. The screen b gave 77 % at the same dust.
- This value is display only (U.tt). No logic sheet and no design curve reads it.

## Checks
- no-snapshot: PASS, 0 RULE 0 tags (ceiling 0). no-fit: 0. one-path: PASS. u-const: PASS.
- 150 MW headless, 2 min: no trip. FA damper 44 -> 58 % rising (see the finding), flow 23.2 T/H, header 5,400 mmH2O, blower current 43.5 A, opacity 2.9 %, stack 18.3 m/s.
- Full make sweep (main with PR 820 + this change, 2026-12-06 1:36 to 2:45 AM PHT): 22 / 22 PASS (3 on the DCS air), no trip, 0 ports missing (tools/accept/results/sweep-2026-12-06-rule0.md).
