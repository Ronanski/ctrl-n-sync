# Cold chain test operator: bed solids line-up (2026-12-22)

Test operator only (tests/scenarios/phase12-cold/base.cjs `solids()`, called from `hwGuard()`); no app code or value changed.

Finding: at 150 MW after the fresh Cold chain the bed stood at 913 C (FHI band 850~900). Cause (physics form): the bed inventory was
109 t against the design 194 t (FHI P2S7 Fig 9, overall furnace DP 1630 mmH2O); a Cold start begins at the 100 t initial charge
(cfb.js AN_BI tCold, T9 p3), and with fewer solids the bed gives less heat to the walls (cfb.js bedK). The chain never lined up the
solids systems: ash conveyors EMG.STOP, screw coolers LOCAL, limestone valves shut with AICFG10571 MAN 0 (no limestone), no sand.

Line-up now done once on load (> 40 MW, coal in): ash removal line (DITL-BA61), screw coolers REMOTE + AUTO SEQUENCE (DITL-21C row 7),
limestone isolating valves (DITL-LS212), rotofeeder + fill cycle (DITL-LS110 / LS10, retried until the oil burners are out: M.1829),
AICFG10571 AUTO, sand system (DITL-774 / 776 / 771) run while DPICFG108 PV < 1630. Toggle switches are pressed only when not yet made.

Tests (save points): from phase14/cold-150mw-fresh, line-up then 5.5 h of sand: bed 913 -> 899.7 C, inventory 109 -> 152 t, 149.3 MW,
no trip (save phase14/cold-150mw-bed-900-2026-12-22.json). Stage 4 from phase14/cold-45mw-fresh-2026-12-22: PASS at m84 (MSP 120.9,
coal 36.4), limestone RUNNING after the last burner out; guard re-run from its end save: nothing toggled off.
