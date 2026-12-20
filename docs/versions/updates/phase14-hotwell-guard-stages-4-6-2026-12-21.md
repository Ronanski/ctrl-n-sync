# Hotwell guard in stages 4 to 6 (2026-12-21)

The live load down from `phase14/hot-150mw-2026-12-20.json` (stage 6) showed the hotwell at up to 464 mm (HIGH-HIGH 300): stages 4, 5 and 6
did not call the base.cjs hotwell / make-up bypass guard (only stages 2 and 3 did). They now call it each step. Test harness only.
Result of that run otherwise: 150, 90 and 45 MW each held 30 min, drum max 47 mm, no trip.
