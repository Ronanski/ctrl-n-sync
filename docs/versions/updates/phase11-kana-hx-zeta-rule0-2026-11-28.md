# Phase 11 KANA: hx.js damper note without the plant check (2026-11-28)

- `src/analog/engine/hx.js` header (damper zeta note): removed the sentence "Check against the plant at 150 MW (scenario 1:
  RH 11 % / SH 89 %) ... heat balance CALC of the plant: 40 %". Rule 0 (user 2026-11-28 5:18 AM PHT): plant cases are not a check.
  The design checks stay (vendor K1AU3-D1-0-015 control range RH share 40 - 70 %, both full open 48.6 % vs vendor flows 49.1 %).
- Comment only: no code change, so there was no model run.
