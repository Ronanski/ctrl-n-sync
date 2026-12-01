# Phase 12 KANA: the drum level did not fall with the drains open at the coal permit (2026-12-01)

Item from the coordinator, from YUI's Cold start (save point /mnt/project-files/phase12/cold-coal-permit-oil50-2026-12-01.json, 132
kg/cm2, oil 50 %): the level read stayed +150 ~ +216 mm with the lower header drains open 10 min, then DRUM LEVEL H.H. MFT.

## Root cause (finding a)
- The drain flow is right (finding b): 0.61 x 0.00912 m2 (PD-019 lines 4 x 2" + 2 x 1") x opening x the choked flux of flashing
  water (HEM, IF97, about 40,900 kg/m2 s at 133 bar): 80 T/H at 10 %, 240 T/H at 30 % at 132 kg/cm2. The "about 50 T/H at 30 %"
  estimate is not what the valve law gives at this pressure.
- The drum water was a LEVEL q.y held inside the transmitter span (-422 mm), and the riser swell q.sw (mm at the water surface of
  q.y) was taken off it for the reading. From a Cold start the riser steam reference is 0, so at 132 kg/cm2 the 7.8 m3 of riser
  steam gave q.sw = -630 mm; the reading +207 mm put q.y at -422, the bottom of the span, and there it stopped. With the save
  point loaded: steam 166 T/H + drains 80 T/H out, feed 0, and the level read ROSE 0.3 mm a minute. The drum made water.

## Changed: `src/analog/engine/plant.js`
- The drum water is a VOLUME (q.vw, m3 at the drum water density). The drum holds q.vd = q.vw + (riser steam - its reference):
  the riser steam pushes its own volume of water into the drum. The level is the height of q.vd in the as-built drum (K1AU3D-101
  inside R 824.2 mm, shell 12,481 mm, hemispherical heads; K1AU3D-109 NWL 254 mm below the centre line; anDrumWaterV and its
  inverse anDrumLevelOf), held only by the drum itself: empty -570.2, full +1078.2 mm from NWL (CALC). Same mass balance as before
  (AN_CYC.rate = 1 / drum area x density).
- The transmitters read that level inside their span. Below or above the span they stay at the end of their range (as in the
  plant), and the chain no longer falls to its fallback mode there.
- The drains and the MBD run while the drum has water (q.vd > 0), not while q.y is above the transmitter bottom.
- Old save points: q.vw starts from the level they read.

## Tested (built page)
- Save point, lower header drains 10 %, no operator action: the level read +58 -> -95 -> -254 mm in 90 s (steam 152 T/H + drains 80
  T/H, the start-up valve feed 5 ~ 24 T/H), then the transmitters sit at -422 (range bottom) while the drum keeps draining.
  30 %: -36 -> -308 mm in 60 s. Before: +207 mm and rising.
- Guards pass: no-snapshot, no-fit, one-path, u-const; tests/lanes/model/ports.cjs pass.
- 150 MW 20-min hold: steady. MW 150.98 ~ 151.02, Pd 142.83 ~ 143.04, Pms 126.5 ~ 126.7, MST 540.4 ~ 541.4, RHT 538.0 ~ 538.8, SH
  spray 15.1 ~ 17.0 T/H, bed 882 C.
- S10 Cold start, first boil (no operator action): +152 -> +337 mm over 3 min, the same peak as PR 797; after it the level holds
  +315 ~ +352 mm (no drain, no blowdown; the water keeps expanding as it heats).

## Not tested
- YUI's full Cold to sync with the operator drains and feed on this change.
