# Phase 12 KANA: the drum level jump at the first boil of a Cold start (2026-12-01)

Item from the coordinator, from YUI's Cold to sync test: from save point S10 (4 burners, bed 264 C, water 53 C, 0 kg/cm2 g) the level
rose about 7 mm a minute, then at 100 C it jumped +123 -> +819 mm in one minute (Qs 0 -> 30 T/H, Pd 0.01) and tripped DRUM LEVEL H.H.,
even with 25 T/H blowdown. The logic is right; the question was the swell physics.

## Root cause
The riser steam model (`src/analog/engine/plant.js` anRiserStep, Astrom and Bell 2000) took two short cuts that are fine at 140 kg/cm2
and wrong near the atmosphere:
1. One pressure for the whole riser. The risers are 40.25 m high (drum centre FL+45,262 to the lower headers FL+5,008). At 0 kg/cm2 g
   the foot of the riser is at about 4 kg/cm2 g (Tsat 151 C), so the 100 C water that leaves the drum is subcooled there and boils only
   near the top, and the steam at the foot is 5 times denser than at the drum. With one pressure, 30 T/H of steam at 1 ata filled
   41 m3 of the 69 m3 riser (CALC).
2. The riser energy balance had the riser water but not the riser METAL. In Astrom and Bell the metal is in it: the heat that warms
   the walls while the saturation temperature rises makes no steam (and comes back as steam on a pressure fall).

## Changed
`src/analog/engine/plant.js` AN_RISER / anRiserStep:
- the riser is cut in 12 slices of equal height; each slice has its own pressure (drum + the mixture above it), the mixture enthalpy
  rises linearly with height (uniform heat flux, the linear quality of Astrom and Bell), local quality (h - hf(p)) / hfg(p), local
  homogeneous void. At one pressure this is the closed form used before (anRiserVoid, removed);
- the steam made in the risers less the heat that the riser water AND the riser walls store: walls = FHI K1AU3-B-0-001 AS BUILT p6
  rows (as in unit.js AN_CW): furnace water walls 219.5 t (DERIVED there by heated area), RISER 20.84, EVP. tube 23.06, headers
  3.00 + 3.72 t; steel cp anSteelCp (Incropera A.1).
No new number: geometry AN_RISER (FHI P2S7 Tab 1, K1AU3-B-0-006), steel rows as built, IF97. nz = 12 is the numerical cut.

## Values (CALC, the step alone)
| case | riser steam before | now |
|---|---|---|
| 150 MW, 142.9 kg/cm2, 460 T/H | 15.2 m3 | 14.4 m3 |
| 60 kg/cm2, 150 T/H | 13.9 | 11.3 |
| 0 kg/cm2 g, 30 T/H steady | 41.3 | 9.5 |
| first boil, Tsat +1 C/min, 30 T/H | 39 m3 in 60 s | 4.7 m3 over 3 min |

## Tested
- Guards pass: no-snapshot, no-fit, one-path, u-const; tests/lanes/model/ports.cjs pass.
