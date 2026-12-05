# Phase 11 gate item 3: the 40 ports not written by their part (YUI, 2026-12-05)

Coordinator ask 2026-12-05 7:56 PM PHT: the Phase 11 gate (`tests/lanes/qa/phase11-gate.cjs`) listed 40 ports or stores of
`src/analog/engine/ports.js` that no part wrote (`missingPorts` of the sweep). AOI took the 12 old fits and the 16 values with two
computing functions in a separate PR; this one writes the ports.

## What changed

Each port is written by the part named in its `by`, once a plant step, from the values its own scan already computed. No physics
changed: no law, constant or controller moved.

- AOI (`cfb.js anPortsAoi`, called from the bed balance of `unit.js anUnitStep0`): `coal.feed`, `air.pa`, `air.sa` (P = PIFA1088),
  `air.fa`, `gas.fe`, `q.wall`, `q.panel`, `gas.stack`, `ash.bed`, `ash.fly`, `store.AOI`.
- KANA (`hx.js anPortsKana`, same call site; `plant.js` for `bd.out`): `wall.T`, `panel.T`, `gas.eco_out`, `spray.sh`, `drum`,
  `ms.sh_out`, `ms.vent`, `bd.out`, `hrh.rh_out`, `store.KANA`.
- RIN (`turbine.js anTbPorts`; `unit.js` for `rh.vent`): `spray.rh`, `spray.hpb`, `rh.vent`, `gs.leak`, `store.RIN`.
- NANA (`fw.js`): `fw.eco_in`, `fw.spray_src`, `hph.emerg`, `store.NANA`.
- SUZU (`boiler.js`, `model/cooling.js`, `unit.js anAuxStep`): `lime.feed`, `sand.feed`, `oil.guns`, `ash.out`, `ms.aux`,
  `crh.aux`, `gs.supply`, `ej.steam`, `cw`, `store.SUZU`.
- `cfb.js anStoredE` is now the sum of `anStoredEp(U)` = `{ AOI, KANA, RIN }`, the same terms, so each store E comes from the one
  calculation the sweep judge already uses.
- `plant.js` keeps the drum water it integrates on `AN_CYC.vw` / `AN_CYC.rhoD` (read by `store.KANA`).

## Sources of the numbers used

- `gs.leak` 421 kg/h: HB PPE-14-0725 R1 "Gland and leak flows", every case 1 ~ 9 (`AN_TB.ssr.gsc`), while the seal header is in
  service (PT-GS1001 >= 0.10 kg/cm2 g, IBD TD-3).
- `cw` sp. gr. 1.02: EBARA D1-0-064 p4 (the same factor the water box outlet uses).
- `store.KANA` volumes: drum 31.8 m3 (K1AU3D-101 / -109), SH 75.8 m3 (FHI P2S8 Tab 2), main steam line 16.7 m3 (BOM K1AU3-MM-102,
  unit.js AN_STORE note). `store.RIN`: `AN_RHV` (RIN design volumes). `store.SUZU`: `AN_AS.Va` / `Vg`.

## Findings (not filled, written as they are)

- `air.pa` P: the hot PA after the air heater has no pressure in the model (no transmitter there); null.
- `fw.spray_src` P: the BFWP discharge; the HP heater tube side drop is not in the model.
- `store.NANA`: the deaerator only; the HP heater shell water at the zero of its level is not in the model.
- `ash.out`: the fly ash hoppers and the ESP are not a store of the model, so the fly ash leaves as it comes.
- RIN's ports are written only while the steam path runs (`anTbPorts` returns without `U.tbS.P`).

## Tested

- 150 MW save (`cold-150mw-held-2026-12-04.json`), 60 s: 0 of 62 ports and 7 stores missing.
- `one-path` PASS (16 fields, baseline), `no-fit` 12 (unchanged), `no-snapshot` PASS, `u-const` PASS, `model/ports` PASS, and the
  headless lanes `turbine-hb`, `bypass-valves`, `hp-drains`, `bypass-spray`, `hp-heaters`, `furnace-draft`, `cep-motor`, `jl-law`.
- Sweep result: see `tools/accept/results/sweep-latest.json` of this PR.
