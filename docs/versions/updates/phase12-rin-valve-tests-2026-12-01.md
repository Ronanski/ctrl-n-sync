# Phase 12 RIN: turbine valve tests at 150 MW (2026-12-01)

Added to `tests/lanes/model/turbine-scenarios.cjs`. Judged by the TCS logic (tcs.js TCE220 / 222 / 224 / 226).
- CV(A) partial test: refused above 75 MW (TCE222 CPL C007).
- MSV(A) partial test: the MSV strokes to 85.0 % and comes back. MW stays at 151.0 (no loss), no trip.
- CRV(A) test: ICV(A) and RSV(A) go to 0 % and both reopen. The lowest MW is 148.3 while side B carries the IP steam. No trip.
- The logic and physics were correct, so the model is unchanged.
