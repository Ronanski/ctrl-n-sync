# Phase 12 RIN: warm / hot restart states, turbine side (2026-12-01)

Added to `tests/lanes/model/turbine-scenarios.cjs`. It loads the start-screen save points src/data/stwarm.txt and sthot.txt.
- **ATS start-up mode follows the metal** (tcs.js TCS.modes, 310SC90-775 Fig. 1 / 2):
  - WARM at 402 C (band 230 ~ 420);
  - HOT at 484 C (above 420).
- **ROLL is refused while tripped:** "press TURBINE RESET first".
- **TURBINE RESET is refused, held by the BOILER MFT.**
  - On warm the hold also names the condenser vacuum and the trip oil.
  - On hot it also names the trip oil.
  - Both save points are bottled-up boilers with no fire.

## Not done (long item, later)
- The full run-up to sync. The boiler must restart first: fans, purge, burners, steam raise. The repo has no headless driver for that.
- Stored steam alone cannot roll the turbine. The main steam falls to saturation (warm: 329 C at 108.5 kg/cm2), below the HP metal, so the ATS steam/metal criteria hold the roll.
- Not checked: whether the trip oil hold clears once the MFT is reset. That needs the boiler restart above.
- Note: the HOT save has the turbine still coasting at 2005 ~ 2025 rpm, because it was made soon after the trip.
