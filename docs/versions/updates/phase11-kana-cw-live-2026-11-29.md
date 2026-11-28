# Phase 11 KANA: drum storage of water and steel is live, steel from the GA rows (2026-11-29)

- `src/analog/engine/unit.js`: the constant AN_UNIT.Cw (984) is now `anCwOf(U)`, written to U.Cw every scan. The energy check in
  cfb.js reads U.Cw unchanged. `Cw` is taken out of the u-const list.
  - Water: rho_f(Tw) x (downcomers 18.7 + risers 69.9 - live riser steam U.vsR + drum below NWL 9.8 m3) x dh_f/dT at Tw (IF97).
    Was 51 t x 6.4 (the secant 320 -> 340 C) of the 150 MW point.
  - Steel, rows of GA K1AU3-B-0-001 AS BUILT p6 (YUA read yua-boiler-steel-drum-2026-11-29.md). The old 437.7 t is on no row:
    - Named rows: DRUM 94.00 + DOWNCOMER 46.62 + RISER 20.84 + EVP 29.78 = 191.24 t.
    - Furnace water walls 219.5 t: DERIVED from "all panels and division walls" 367.50 t by heated area (furnace 1675.6 m2 vs
      backpass 1130 m2).
    - Total 410.7 t x 0.5 kJ/kg K.
    - Finding (c), not counted: LINK PIPE 95.93 t (the sheet does not name its circuit) and the furnace roof.
- `src/analog/engine/plant.js`: anRiserStep writes U.vsR (m3 of steam in the risers).
- Values: 150 MW 1010 (was 984), 45 MW 1023, cold 100 C with no void 1089, 30 C 1110.

## Tested (headless, built page)
- S10 "four burners in service" (PC save), 30 min, old vs new: drum water 52.6 -> 96.5 C (88 C/h) vs 52.6 -> 92.4 C (80 C/h). Both are
  under the FHI saturation temperature rise limit of 110 C/h (2-8-TAB_6-9). The bed is the same, 264 -> 443 C.
- Energy check every 60 s: rise 0.571 / 0.951 / 1.146 C vs heat / Cw 0.575 / 0.957 / 1.155 C (within 1 %).
- 150 MW 20-min hold: steady (MST 541.1, spray 18.4). sp45 / sp90 10 min: MST 477.7 / 541.0 (before 478.2 / 541.0).
- Guards pass: no-snapshot, no-fit, one-path, u-const.

## Not tested
- The FHI Fig 2 SH outlet pressure by the hour (YUA read yua-fhi-fig2-cold-startup-2026-11-29.md). That is a separate item, and it
  needs a multi-hour start-up run with the Fig 2 firing.
- This is a model change, so remake the save points.
