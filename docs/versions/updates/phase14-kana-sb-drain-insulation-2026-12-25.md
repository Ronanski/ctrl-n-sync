# Sootblower drain lines: cool-down from the insulation (KANA, 2026-12-25)

What changed
- `src/analog/engine/unit.js` AN_SB.dr.tauC: 1,800 s (NO-SOURCE) -> 14,000 s (DERIVED).
  - The drains SB-1-041 / 044 / 046 (TT-SB1056 / 1057) are 2" Sch 80 with "Insulation : HW4" (iso K1AU3-P3-1-101 R3, 1-ISO-SB-234 / 237 / 239; O.T. 305 C, D.T. 360 C).
  - The insulation design of the plant (K1AU3-P1-0-001 "(6) Insulation class": ASTM C547 Type II mineral fibre, cladding 60 C at 30 C ambient) needs about 41 mm at 305 C, so at least 50 mm (the HW2 thickness, the least of the table).
  - Per metre: steel 3.67 kJ/K (ASME B36.10M 7.48 kg/m) + half the wool 0.93 kJ/K; loss 0.325 W/K. tau = 4.6 kJ/K / 0.325 W/K, about 14,000 s. A thicker HW4 only makes it longer. A bare pipe would be about 1,080 s.
  - tauH (warm-up) stays NO-SOURCE: thermowell and trap data are not in the docs.
- `tests/lanes/model/sootblower-steam.cjs`: the cool-down check "50 C in 30 min" had no source and fits a bare pipe only. Now: in 10 min with MV-SB1001 shut the drains cool, slower than a bare 2" pipe would, and no blowing permissive.

Not tested locally
- The whole sootblower lane runs over an hour on the shared local machine; Checks runs it (lane "alone").
