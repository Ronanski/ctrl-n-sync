# Phase 12: the bypass spray block valves see their spray demand (YUI, 2026-12-06)

## The bug

`src/world/world.js` (ABC "TO DITL" wire links) linked an analog ABC wire into a DITL row as a bit (`k: 'a'`, value > 0.5), even when the
row is an analog row of the drawing (the input of a comparator, `nl.an`). The comparator then read nothing.

Three rows were affected, all of them the spray demand into the AUTO logic of a desuperheater spray block valve:

- DITL-66 row 6 <- ABC-052 TICHR1012.MV (LP bypass, XV-CD1114)
- DITL-67 row 6 <- ABC-033 TICAS1001.MV
- DITL-68 row 6 <- ABC-034 TICAS1017.MV

In AUTO, XV-CD1114 never opened. No spray reached the LP bypass outlet, which stayed at 300 C, and PICHR1003 fell to MANUAL 0 %.
In Cold stage 3 this held the ATS at criteria 1.8 (B3 / B5 holds of 40 ~ 70 min).

## The fix

The TO wire into an analog row is now the value (`k: 'v'` with the row key), as the tag path of the same file already did. One source per
row, no second path. A wire into a limit row still goes through its comparator output (`digFix`), unchanged.

## Not changed

- M.0517 RESET FIRST OUT (DITL-05 / 06 row 2) is already one signal: both rows read DITL-02 output 58.
- Memories read by two drawings with no writer (M.1000, M.1020, ...) belong to different stations, so they are not one signal.
- No MOC item changed (`moc.cjs --diff` is empty): the link is made in code, not in a link file.

## Test operator

Stage 3 puts XV-CD1114 in AUTO (DITL-66 row 5, M.0522 maintained selection) in place of the OPEN push button.

## Tested

- Headless, 3600 rpm before sync save:
  - DITL-66 row 6 reads 91 ~ 100 %.
  - AUTO opens XV-CD1114 in 30 s.
- Checks: build --check, one-path, no-fit, u-const, no-snapshot, moc PASS.
- Lanes: seal-row, sootblower-pb, copy-tags, field-state PASS.
- Sweep: see the PR.
