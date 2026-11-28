# Phase 11 KANA: backpass gas radiation on the live CO2 + H2O of the gas (2026-11-29)

For AOI (phase thread item). `src/analog/engine/hx.js` gas radiation (WSGG, Smith-Shen-Friedman 1982) used a fixed CO2 + H2O partial
pressure, 0.268 atm. That is the design gas at 20 % excess air. At low load the DCS minimum air dilutes the gas, so the radiation
was too high.

- `src/analog/engine/unit.js`: the hx.js inputs get `pC` = (n CO2 + n H2O) / n wet of the furnace mole balance (U.fgM, cfb.js
  anFgMol, FHI P2S7 Tab 2 fuel) x backpass 98.6 kPa abs / 101.325 (anHxRho, damper data sheet -282 mmAq).
- `hx.js`: anHxEps uses the pC of the scan. The design 0.268 is used only where a scan has no mole balance.
- No fit, no per-load value: physics of the live gas.

## Tested (headless, built page, main 5c902ce + this change vs without; 10 min from the save points)
| Hold | pC | tgF | MST | RHT | AH gas in |
|---|---|---|---|---|---|
| 45 MW (sp45), without -> with | 0.12 | 544.7 -> 555.1 | 470.8 -> 478.2 | 477.6 -> 484.0 | 267.6 -> 270.5 |
| 90 MW (sp90), without -> with | 0.22 | 759.0 -> 759.1 | 539.9 -> 541.0 | 533.2 -> 536.2 | 295.3 -> 296.3 |
| 150 MW, 20 min, with | 0.27 | 855.3 | 541.1 | 538.5 | 323.5 (steady, spray 18.4) |

## Rule
This is a model change: remake the save points with one full run with `SAVE_DIR` before the next leg round.
