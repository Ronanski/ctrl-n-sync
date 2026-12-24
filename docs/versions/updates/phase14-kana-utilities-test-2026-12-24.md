# Cold roll test: the start-up steam is a saturated drum (KANA, 2026-12-24)

- tests/regress/plant_utilities.js failed its Cold case. The refusal text named "1.10 GLAND STEAM" first only because nothing was started yet; the real failure came after the line-up: vacuum 0.26 ata against the 0.14 the roll needs (criterion 1.11), with the aux header at 7.3 kg/cm2 and main steam at 5.9.
- Cause: the test wrote 20 kg/cm2 into the drum pressure over cold water. The drum is a stored energy model (the pressure is the water's saturation), so the pressure fell back. The plant was right; the test shortcut was stale.
- Fix (fixture only, no check or expected value changed): the drum water is set to its saturation temperature at 20 kg/cm2, as the model's own start state does.
- Result: aux header 10.6, main steam 15.6 after the line-up, vacuum 94 % (0.102 ata), roll accepted, ATS step 0. The 150 MW low vacuum trip case passes too.
- The test is now in Checks (tests/lanes/regress.txt, started first: it runs about 20 min).
- The gland steam controllers and the TCS criterion 1.10 behave as the sheet says: the gland came in service in the run and was not the blocker.
- Effect on the live roll: none. A real start fires the boiler, so the drum holds its pressure.
