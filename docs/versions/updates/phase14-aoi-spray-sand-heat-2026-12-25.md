# Phase 14 AOI 2026-12-25: spray water in the efficiency, cold sand heated in the bed, bed storage by boundary enthalpy

What changed:
- **Efficiency judge** (`tools/accept/part1.cjs`): the boiler now counts the heat it gives the SH spray water (final feedwater after
  the No.2 HP heater, port `fw.spray_src`) and the RH spray water (feed pump discharge). Before, the spray water was counted nowhere:
  about 6 MW at 150 MW (1.6 points). Definition: ASME PTC 4 input-output; FHI P2S7 Tab 3 prints only 90.9 %, with no method.
- **Bed balance** (`cfb.js` anBedStep, `unit.js`): the sand (silo 770 ~ 777, no heater in the documents read) and the bottom share
  of the coal ash come in at the site ambient and are heated to the bed (`U.qSd`). Before, they joined at the bed temperature for free
  (~1.3 MW at 5 T/H of sand). Limestone was already heated (`qLm`). The fly share of the ash stays out with its backpass heat (~0.09 %).
- **Storage correction** (`part1.cjs`, `tools/model/sweep-judge.cjs`): a filling or draining bed is counted by the enthalpy that its
  mass flows carried across the boundary (`U.bedHx`: sand and ash in cold, ash out hot), not as heat given to the steam.
- `tests/regress/bed_heatup.js`: the energy sum includes the new term.

Judged (settled windows, same saves and test operator, main vs this):
- 150 MW, from the steady-bed continuation save (`cont/M150/m090`): efficiency 90.57 -> 91.68.
- 90 MW (`cont/M90/m090`): 91.14 -> 91.06.
- 45 MW (`nb/c9045M3/m360`, settle 240 min): 90.04 -> 90.01.
- All within FHI ±1. No trip. No other row changes pass / fail (table rows passing, main = this: 150 MW 25, 90 MW 19, 45 MW 20); the finish count is unchanged.
- Not run: `bed_heatup.js` (needs the PC-only S10 save; it SKIPs here).

ACCEPTANCE: efficiency row note; new open item "no single published solids profile closes both the FHI gap and the FHI split"
(Set B1 / B2 on paper, not coded).
