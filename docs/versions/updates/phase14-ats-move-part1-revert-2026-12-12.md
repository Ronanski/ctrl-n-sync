# Phase 14 row 78: ATS move part 1 taken back (2026-12-12)

What the operator saw: from a Hot start-up the turbine rolled to 3600 rpm, but at the 52G close the ICVs went shut, the generator
motored (-2.9 MW) and the reverse power relay tripped the unit (86G, then MFT). Cause: part 1 (PR 851) gave the valves to the TCS sheets
on the grid, but the roll and the ATS step program still run in the model, so the sheets had no governor memory at the 52G close (flow
demand 0) and no load-up target after it (stuck at the 7.5 MW initial load). The 150 MW checks did not cover a start-up.

This puts the model load loop back (PR 851 reverted) and the model's DCS CONTROL MODE back (PR 852 reverted: the TCE180 permissive needs the sheet governor of part 1, so at the 150 MW start the mode stayed OFF and the CCS could not move the load, gen-electrical lane). Kept from PR 852: the DCS ON / OFF commands O.0178 / O.0179 now reach the TCS sheet input TCE900-17 / 18 (`tce-io.js`; before, no read). The move of the load, the
roll and the step program to the sheets comes back as ONE change, tested from the save points before roll and before sync
(/mnt/project-files/phase14/hot-preroll-2026-12-12.json, hot-presync-2026-12-12.json).

Tested from hot-presync (browser): 52G closes with no dip below 0 MW, ICV 13 -> 33 %, 4.2 MW at 72 s, no relay. Static checks PASS.
