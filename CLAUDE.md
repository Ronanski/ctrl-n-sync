# CLAUDE.md

**SAVE POINT MUNA (user 2026-12-12, tipid sa usage):** lahat ng test ay nagsisimula sa pinakamalapit na save point. Bawal ang buong Cold run o mahabang settle (lampas 2 h na plant time) maliban kung sabihin ng user. Ang `tools/trace/world.cjs` at `tests/scenarios/phase12-cold/base.cjs` ay nag-e-error kapag Cold start o lampas 2 h nang walang `FULL_RUN=1` (ang CI ay may `CI=true`, kaya tuloy ang Checks). Sa bawat ulat, isulat kung aling save point ang ginamit. Walang buong lanes sa local: CI ang bahala; sa local ang 1 ~ 3 test lang na tinatamaan ng binago.

Basahin ang `RULES.md` (ang iisang listahan ng rules ng user), saka ang `HANDOFF.md` (estado). Ang lumang CLAUDE.md, PROJECT_RULES, COMMANDMENTS at SPEC ay nasa `docs/archive/rules-2026-11-22/` (reference lang).
