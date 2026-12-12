# Save point first (user rule 2026-12-12)

Every local test starts from the nearest save point. `tools/trace/world.cjs` (headless world) and `tests/scenarios/phase12-cold/base.cjs`
(browser harness) now stop with an error on a full Cold start or on more than 2 h of plant time, unless `FULL_RUN=1` is set (only when the
user asks for it). The CI has `CI=true`, so the Checks run as before. The rule is at the top of `CLAUDE.md`.

Tested: headless Cold start stops with the message; the 150 MW save point runs; a 2 h+ step stops.
