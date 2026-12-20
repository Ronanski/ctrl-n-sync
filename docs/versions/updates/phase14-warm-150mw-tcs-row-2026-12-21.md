# Warm restart to 150 MW on the sheet ATS; TCS acceptance row note (2026-12-21)

Docs only. ACCEPTANCE row "TCS logic" gets the 2026-12-21 evidence: Warm stage 5 from
`phase14/warm-45mw-held-2026-12-20.json` reached 150 MW at plant minute 203, held 30 min, went back to 90 MW and held 30 min
(drum max 44 mm, main steam pressure -2.5 .. +2.6 from SV, no trip). With the Hot chain (2026-12-20) this leaves one open part:
a Cold run on the sheet step program, which needs a fresh Cold chain from coal (old Cold saves predate the ATS move).

Part 1 design curve check (150 MW start, settle 60 min, window 30 min) gave the same values as 2026-12-11 / 12-18; open only at
45 MW: hot reheat / RH outlet 496 C (DCS SV 488, HB 505) and bed 780 C (720 ~ 770).
