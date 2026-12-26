# KANA 2026-12-27: final Hot and Warm starts (remade after the line-temperature fix, PR 995)

What the operator sees: "Hot" and "Warm" on the start screen are now made from the current 150 MW start (st150 of main) on the code with
PR 995 (the main steam and extraction line transmitters read their own pipe wall with no steam flow). The line readings cool from the
trip instead of holding the steam value.

- Hot (src/data/sthot.txt): turbine trip at 150 MW (unit trip, boiler MFT), bottle-up, 5 min purge, fans stopped, held 60 min:
  HP turbine metal 533.9 C, drum 100.8 kg/cm2, drum level -0.4 mm, BFWP-A and condensate pump A running, HP bypass held at 12 % by
  the cyclone-hot logic (ABC-050 M.3103 / BU-CMD M.0705).
- Warm (src/data/stwarm.txt): the same hold continued in 12 pieces (each <= 115 plant minutes, each saved;
  /mnt/project-files/phase14/startsaves-2026-12-26-final2/): HP turbine metal 420.0 C (the TCS Warm band 230 ~ 420 C), RH metal 417.7,
  drum 61 kg/cm2, level 0 mm, BFWP-A and CEP A running all the way (hotwell guard of PR 967 acted; no BFWP stop). The cyclone fell under
  535 C in piece 6: the HP bypass hold released and the operator shut the bypass.
- tools/startsaves/trip-hold.cjs:
  - the Warm band is now the HP turbine metal alone (tcs.js TCS.modes, STIE-14811 Fig. 1.4). It was the lower of HP and RH metal,
    which stopped the hold at RH 420.0 with HP still 422.2 C (Hot by the TCS; warm_hot_start.js failed on it);
  - a checkpoint save every 30 plant minutes of a cool piece (<out>.ck.json); the tool's operator keeps no state a save cannot give back.
- tools/startsaves/warm-runner.sh (new): resumes from the last piece or checkpoint, and starts no piece after 45 min of wall time, so a
  2 h background run is never cut inside a piece (two pieces were lost that way on 12-26).

Tests: warm_hot_start ALL PASS (local, from the new sthot / stwarm). station_warm_hot not run locally (station build needs a full
clone for the app version); CI runs it. Save points: st150 -> Hot -> Warm pieces 1-11.
