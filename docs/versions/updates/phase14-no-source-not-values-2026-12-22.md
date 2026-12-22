# NO-SOURCE: 5 lines that are not plant values relabelled (2026-12-22)

These lines carried "NO-SOURCE" but no number is used for them; each now says why:
- pkg.js ESP signals not in the documents: NOT MODELLED (no value used).
- pkg.js vibrator run value: the tank cycle times are not in the documents, NOT MODELLED.
- tcs-gen.js KIR reactive compensation: MODEL SCOPE (stiff 1.0 pu grid, no compensation value used).
- tcs-sheets.js relay contacts with no model state: NOT MODELLED.
- unit.js cycle water chemistry at its target at start: START STATE (trainer setting).

NO-SOURCE 148 -> 143. Full sort of the rest: project file phase14/no-source-148-sorted-2026-12-22.md. Comment-only change; no test needed.
