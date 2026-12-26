# Backpass banks at the FHI design point: three known open errors recorded (KANA, 2026-12-26)

Documentation only. No code or number changed.

- What: `docs/ACCEPTANCE.md` gets a "Kilalang mali" section for the backpass banks: (1) `hx.js` anHxUA uses air conductivity and a fixed
  Pr 0.7 for flue gas (convective film 10-13 % low; gas radiation 12-15 % high, small term); (2) one furnace exit temperature for both
  passes (812 C in the model at the design point vs FHI K1AU3-D2-0-007 RH pass 840 / SH pass 810); (3) the FHI papers leave ~13 MW open
  in the SH pass (D2-0-007 gas 810 -> 540 = 31.7 MW vs MB-019 finishing SH 500 -> 541 = 14.3 MW steam).
- Why: the paper check of the reheater and finishing SH clean UA against VDI (Gnielinski) and Hottel found the tube forms are not 25-30 %
  high (they are ~7 % low); the deposit that closes FHI Tab 3 (0.0086-0.0093 hot, 0.0077-0.0088 eco) stays above the published heavy
  range with every supported correction, so it covers the design-point inputs.
- Source: `/mnt/project-files/phase14/kana-eco45-2026-12-26/HOTBANK-UA-CHECK.md` (scripts film.py, dsn3.py, prof.py beside it).
- Tested: paper only (AOI design chain dsn.py on the trial 150 MW state). Not tested in the app: no fix goes in alone (coordinator 2026-12-26).
