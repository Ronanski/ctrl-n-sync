# LP gland seal steam: its heat goes to the condenser (AOI, 2026-12-24)

One cause, from the whole-cycle heat residual (`tools/model/heat-parts.cjs`, PR 921).

## What was wrong
The steam seal regulator sends the LP gland seal steam (`AN_TB.ssr.lps` 372 kg/h; HB PPE-14-0725 R1 "LP exhaust hood spray or leak
to cond" 372 kg/h in every case 1 ~ 9) into the LP exhaust hood. Its WATER already reached the hotwell, but no port carried it and the
condenser duty (`unit.js anCdDuty`) did not count its heat: about 0.33 MW left the turbine to nowhere at 150 MW.

## Change
- New port `gs.lps` (RIN -> MEI, m and h of the seal header steam), written in `turbine.js` beside `gs.leak`.
- `unit.js anCdDuty` adds its heat to the condenser duty; `ports.js anHeatParts` counts it out of the turbine and into the condenser.

## Heat residual at the 150 MW start (kW net)
Turbine +573 -> +260 (main with PR 922); condenser -8 -> +8. With the IP inlet fix (PR 925) too: turbine +92.

## Re-judge (tools/accept/part1.cjs; same operator and starts; fix vs main 0ae0b94)
Starts: 150 MW from `st150`; 90 MW settle from `q90.json`, then 45 MW from that leg's end.
No trip. 150 MW: no row changes state (coal 89.75 vs 89.76, efficiency 90.74 vs 90.73). 90 MW: no row changes.
45 MW: boiler efficiency 90.18 FAIL -> 89.87 PASS (design 89). The 45 MW settle took longer (minute 177 vs 85, one more leg), so
part of the 45 MW differences is the later window, not only the fix: main steam 496.5 (495.5) C, coal 32.26 (32.07) T/H,
limestone 2.36 (1.79) T/H, heat rate 2352.5 (2351.6), O2 11.98 (12.04) %, pressure 98.97 (98.77) ata. Count 45 MW 18 -> 19 of 54.

## Not checked
- The rest of the turbine residual (+92 kW with both turbine fixes) has no proven cause yet: open finding.
