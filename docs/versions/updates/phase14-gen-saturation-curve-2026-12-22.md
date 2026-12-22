# Generator open-circuit voltage on the no-load saturation curve (2026-12-22)

Source: MHPS 310SD23-268 R1 "Estimated generator saturation and synchronous impedance curves" (As Built 2019-01-07), curve B, read at
300 dpi from the PC copy (team-files/gen-docs). Field current at 1.0 pu = 462 A (air gap line 436 A); 1.05 = 492, 1.10 = 527,
1.13 = 555, 1.17 = 594, 1.18 = 606 A; 0.9 = 410, 0.8 = 362, 0.7 = 315, 0.5 = 221 A.

- `src/analog/engine/tcs-gen.js`: `TCS_GEN_OCC` + `tcsGenOcc()`; the off-line terminal voltage (52G open: roll, sync, load rejection)
  is speed x the curve of the field flux, not field x speed (linear, was NO-SOURCE). 1 pu field = the no-load field 462 A = exciter
  4.5 A (GAE-2015-0004 R1 exciter curve ~103 A/A, GEE-2015-0152 p6): unchanged at 1.0 pu, lower above it (field 1.2 pu -> 1.13 pu
  voltage, was 1.2). On line (52G closed) nothing changes.
- NO-SOURCE 149 -> 148.
- Still NO-SOURCE, searched: exciter time constant te (GAE-2015-0004 gives resistances only, no inductance), AVR set rate vrr
  (ABB DBE-15-0021 R1 Parameter Table 2-5 lists only "default values", the parameter set is not on the PC; GEE-2015-0152 site pages blank).

Tested: `phase12-trips.cjs gen` (52G trip at 150 MW, house load) ALL PASS from st150. Not tested locally: gen-electrical lane (CI).
