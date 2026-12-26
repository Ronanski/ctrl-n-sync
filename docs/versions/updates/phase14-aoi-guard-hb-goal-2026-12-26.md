# Phase 14 AOI 2026-12-26: the judge guard checks the pressure set point against the HB goal

- `tools/accept/part1.cjs` guard: every minute of a hold or a judged window, the PIC-COBM set point must be within 2 kg/cm2 of the HB
  goal of that load (`tools/model/msp-sv.cjs` goal: the HB pressure at the MSVs + the main steam line drop of the minute), on top of the
  PV-to-SV check. A test-tool rule, not a plant value.
- Why: in the combined run the falling SV cap of PR 983 froze the pressure slide; SV and PV both sat at 120 at 45 MW against the HB 98,
  so the PV-to-SV check passed and the window was judged.
- Proof (project files phase14/aoi-diag-2026-12-25/sweepBS/Gproof/L4.log): the same leg (from C/L3-end.json, main with the cap) now
  stops at 45 MW window minute 0: "pressure set point 118.6 kg/cm2g not at the HB goal 98.0 for 45 MW". No row of that leg counts.
