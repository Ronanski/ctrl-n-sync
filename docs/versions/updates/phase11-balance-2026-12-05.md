# Phase 11 gate item 3: the whole-plant water / steam balance closes (YUI, 2026-12-05)

Coordinator ask 2026-12-05 9:22 PM PHT: (1) read the balance twice, a minute apart, and prove it closes; (2) model the three
findings of `phase11-ports-written-2026-12-05.md` from design data.

## The balance, one plant minute at a time

- `ports.js anPortTick` (called by `unit.js anUnitStep` after every part has written) integrates the boundary flows and closes a
  window every 60 plant seconds: in (make-up `mu`), out (`ms.vent`, `rh.vent`, `bd.out`, and the two new ports `ms.sb`
  sootblower steam, `tl.out` tube leaks), dStore = the change of every `store.<part>.mw` over the window. `res = in - out - dStore`.
  The last closed window is `U.ptBal.last`; `anPortBalance(U)` with no earlier read returns it, so the sweep (`part1.cjs`) and the
  Phase 11 gate read a real minute without any change to the sweep tool. A window restarts after a load or a jump of the clock.
- `ms.aux` is now only the aux steam header MV-AS1391 (the sootblowers have their own port `ms.sb`, which leaves the cycle).

## What did not close, and the physics fix

- At 150 MW held the balance closed (0.1 ~ 1.1 T/H). With sootblower N-1011 blowing (4.32 T/H) it was 0.7 ~ 1.3 T/H.
- Cause: the drum water (plant.js) lost only the steam that LEFT the SH outlet. The steam the boiler holds (drum steam space, riser
  steam, superheaters, main steam line) changes with the pressure, and that steam is made from the drum water. So a pressure change
  made or lost mass.
- Fix (KANA drum law, `plant.js`): the drum water gives the change of the held steam, `hx.js anKanaSteam` (IF97 density x the design
  volumes: drum 31.8 m3 K1AU3D-101 / -109, SH 75.8 m3 FHI P2S8 Tab 2, main steam line 16.7 m3 BOM K1AU3-MM-102, riser steam
  `U.vsR`). No change at a steady pressure.
- `store.KANA` = the boiler water + that same held steam. It is null until the drum balance has run once (rule 3).

## The three findings, now modelled

- PA pressure after the air heater (`air.pa` P): the PAF outlet on the D2-003 system curve (`U.fnPaP`) less the duct 30 + air
  heater 100 mmH2O of D2-003 at the fan flow 387.62 T/H (`AN_FD.pa.Lah`), square of the fan flow: the same law as PIFA1088 for SA.
  150 MW: 1.157 kg/cm2 abs.
- HP heater shell water (`store.NANA` x.hph): `fw.js anHpShellW`, the circular segment of the horizontal shell (ID and length of
  AN_HD, K1AU3-D1-0-036 p3 / p6) at the level, times the drain water density. Its rate is the level law of anHdStep, so the store
  moves exactly with the level. The tubes in the water are not taken off (as the level law; the tube layout is NOT IN DOCS).
- Fly ash hoppers: the fly ash process of `pkg.js pkgFaStep` (L5-1: hoppers, 11 blow tanks, 16,100 kg/h conveying) already held the
  ash. Now `ash.out` takes the fly ash the tanks convey to the silo (`U.pkg.fa.conv`) and `store.SUZU` x.flyAsh the ash the hoppers
  and tanks hold (`U.pkg.fa.held`). Before, the fly ash was counted out as soon as it left the cyclones.

## Tested

- New lane `tests/lanes/model/balance.cjs` (headless, "At 150 MW" start): every window has its ports and stores; 150 MW held
  4 minutes: |res| 0.01 ~ 0.05 T/H; sootblower N-1011 blowing 6 minutes: |res| 0.03 ~ 0.21 T/H (limit 1 T/H).
- one-path PASS, model/ports PASS (64 ports).
- Sweep 150 -> 45 MW on main after PR 821 (`tools/accept/results/sweep-2026-12-05-balance.md`): curves 22 / 22 PASS (4 on the DCS air), no trip, 0 ports missing, balance of the last minute res 0.07 T/H.
- The sweep judge (`tools/model/sweep-judge.cjs`): the boiler water storage rate of the Final feedwater flow curve now adds the change of the held steam (`mS`, sampled by `part1.cjs`), the same store the drum law now uses; without it the curve was 155.0 vs 162.9 T/H at 29.6 % on the 45 MW ramp.
