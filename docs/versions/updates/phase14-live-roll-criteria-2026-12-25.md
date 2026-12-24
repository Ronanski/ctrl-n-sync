# Live roll by clicks: TCS criteria 1.1 / 1.2 on the screen; live tool fixes (2026-12-25, YUI)

- Start-up criteria page (`src/station/station.js`): the two criteria that the TCS sheets monitor themselves (TCA550 CRITERIA MONITOR,
  331DM09788 page 120: CRI 1.1 TSI OK, CRI 1.2 TCS NORMAL) are listed under "TCS criteria monitor" with Met / Not met / Bypassed from
  the block (STPIN or EX = not OK, BYPASS = bypass in progress) and the block's own CRITERIA BYPASS push button
  (`CRT:TCA550.m2.BYPASS`). Before, CRI 1.2 had no place on any screen: the Cold roll needs it bypassed while the generator frequency AI
  reads under its range at low speed (stage 3 operator).
- Live tool (`tests/scenarios/phase12-cold/live.cjs`): the criteria page sits in a shadow root, so the 1.2 row is found with a Playwright
  locator; a row Met or Bypassed is nothing to press. A valve already in AUTO (AUTO greyed, MANUAL offered) counts as done, as START / STOP
  already did.
- Save points for the roll (phase14/live-rehearsal-2026-12-23/first-coal-to-roll-pressure/): `save-at-roll-pressure-60ksc.json` (end of
  the live stage 2) and `save-hp-warming-m180-before-roll.json` (HP warming, 29 plant min before the roll).
