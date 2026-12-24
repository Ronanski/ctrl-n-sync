# Heat ports and the heat of each part (AOI 2026-12-24)

Item after PR 918: the whole-cycle heat residual. This change adds the missing heat ports and a read of each part's heat. **No heat calculation is changed.** It also splits the water / steam balance test, so each Checks lane stays near 21 minutes.

## Added (exports only)
- `q.bank` (KANA, hx.js anPortsKana): the steam / water side duty of each backpass and in-furnace bank, kW. It is the hx.js qS of the same chain, with x per bank.
- `q.loss.KANA`: the drum loss to the room, kW. This is the `qL` of the drum law (unit.js) in kW, exported as `U.qLd`.
- `q.loss.RIN` (turbine.js): the turbine mechanical loss (`AN_TB.mech`, 1.55 MW), plus the heat the main steam and hot reheat lines take from the steam (unit.js anMsT / anHrT, exported as `U.qLms` / `U.qLhr`), kW.
- `q.pump.NANA` (fw.js): the shaft power the running BFWPs put into the water, kW. All of it goes in, as dh = P / m does.
- ports.js `anHeatParts(U)`: kW in and out of the water / steam side of each part (boiler KANA, turbine RIN, condenser MEI, feedwater NANA, aux header SUZU) and of the whole cycle.
  - Each flow uses the same enthalpy on both sides, so the parts add up to the whole.
  - Boundary in: the gas heat (`q.wall`, `q.bank`), make-up water, BFWP power.
  - Boundary out: shaft work, condenser heat to sea water, blowdown, vents, sootblower steam, tube leaks, losses.
- `tools/model/heat-parts.cjs <save> <out>`: the residual at a save. It runs 2 min, then a 3-min mean; net = in - out - dStore.

## Residual found (918 code, kW; net = in - out - dStore)

**150 MW, the app start, steady (151 MW):**
- boiler -1,719
- turbine +573
- condenser -8
- feedwater +41
- aux header +19
- whole -1,094

**90 MW (app-now save):**
- boiler -328
- turbine +433
- condenser +140
- feedwater +166
- whole +420

**45 MW (app-now save):**
- turbine +339; on main before 918 it was -5,503, the aux steam fault of 918 seen in heat.
- The boiler figure, +3,749, is not judged: this save drifts (pressure falling, boiler master MANUAL). Next: a settled 45 MW save with the boiler master in AUTO.

Solver accuracy (IF97 enthalpy, 48-step bisections) is a few kW. So these are terms, not noise.

## Findings (reported before any fix)
1. **Boiler about -1.5 MW at 150 MW: the reheater inlet enthalpy.**
   - hx.js takes the reheater inlet at the cold reheat temperature (`U.xt.T.cr`), but at the reheater OUTLET pressure (`Prh`). The turbine gives that steam at the cold reheat pressure (38.8 ata).
   - At constant temperature, a lower pressure means a higher enthalpy, so the reheater got about 8 kJ/kg of heat from nothing.
   - Trial with the cold reheat pressure: boiler -1,719 -> -202 kW at 150 MW, -328 -> +246 kW at 90 MW.
   - Fixed in its own PR, re-judged at 150 / 90 / 45 MW.
2. **Turbine +0.4 ~ +0.6 MW (in > out):** not yet traced. Open, with its size.
3. **The boiler store energy is a lumped proxy** (cfb.js anStoredEp: Cw x kW x Tw + ...), not IF97 like the flows. It cannot judge a transient. Same part as the drum / SH store mass finding (KANA); one of us changes it, agreed first.

## Balance test split (no case removed)
- `tests/lanes/model/balance.cjs`: 150 MW held, sootblower, and the pegging right after the sootblower (READ, the open finding).
- New `tests/lanes/model/balance-steady.cjs`: pegging from the steady 150 MW save (each minute <= 1 T/H, signed 6-min mean <= 0.5 T/H) and the RH spray, also from the save loaded again.
- PR 918's single file took 75 min in its Checks lane (21 before).

## Checks speed: lane part 3 (2026-12-24, AOI)

- Time per test from the Checks run of PR 918 (lane part 3, 75 min): `gen-electrical.cjs` 4,396 s (73 min; 97 min on main run 51526318619),
  `plant_utilities.js` 1,162 s, `turbine-scenarios.cjs` 766 s. The long one is the 32 reverse power case of `gen-electrical.cjs`: it first
  brings the unit down through CCS at the design 1.2 MW/min (PPE-15-0080 R1) from 150 MW to where the logic holds it (about 73 MW), about
  64 plant minutes. The balance test was 1,933 s in its own part (now split in two in this PR); the Cold roll test `plant_utilities.js` is 19 min.
- Change: that case moves unchanged (same start, steps and limits) to `tests/lanes/gen/gen-motoring.cjs`, which gets its own part
  ("alone" in `tests/lanes/first.txt`); the lane parts go from 6 to 7 (`checks.yml`), so the other tests stay about 30 per part.
  No case removed, no limit changed.
- Left: the motoring part itself stays about one hour (its load-down at the design rate). Shorter only from a low-load start save,
  which the repo does not have (only `src/data/st150.txt`).
