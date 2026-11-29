# Phase 11: kKL 9.2 deleted (Rule 0 list item 1 closed)

2026-11-29 PHT, phase thread.

## Binago
- `src/analog/engine/cfb.js`:
  - `AN_BB.kKL`, its history notes and the settle blend `AN.jlW` are deleted;
  - `anBbPhiV` returns the J&L per-class share f(U) / f(U0) of PR 787 directly.
- `tools/steady150/init/jl-blend.js` deleted. st150 was already settled on the J&L law in PR 787, so no blend is needed.
- `tests/lanes/model/jl-law.cjs` now checks three things:
  - no file in src names kKL or jlW;
  - phi is 1 at MCR and falls with the gas;
  - the sensitivity at MCR is > 4.5 (it is 10.87).
- Guard baselines lowered:
  - no-fit: 14 -> 12 lines;
  - no-snapshot: 256 -> 254 lines; RULE 0 VIOLATION tags 4 -> 3.
- `docs/audit/rule0-fit-list-2026-11-24.md` item 1 is marked CLOSED.

## Sinubok
- jl-law, no-fit, no-snapshot, one-path and u-const pass.
- The law is the same as in PR 787 (w = 1). The only change is that exp(ln x) is now x.

## Sweep (PR 787 code, main)
- 45-150 MW: 5 / 22, no trip. Report: `/mnt/project-files/phase11/sweep-main-psd-9d21bc9-2026-11-29.md`.
- Owners of the fails: `/mnt/project-files/phase11/fail-owners-psd-2026-11-29.md`.
