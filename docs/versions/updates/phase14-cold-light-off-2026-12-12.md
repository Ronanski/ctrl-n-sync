# Phase 14: Cold light-off to 22 kg/cm2 test (YUI 2026-12-12)

**Target:** FHI Fig 1 / Sect 8 Tab 9: the drum saturation temperature rises at most 110 C/h.

**Run:**
```
LIGHTOFF_TO=22 node tests/scenarios/phase12-cold/w1-warm-hot-light-off.cjs <html> cold <out.json>
```
`base.cjs` now accepts `cold`, which presses the app's Cold start (AN.loadStart('cold', true)) instead of loading a save file.

**Operator steps added for Cold (LIGHTOFF_TO only; the Warm and Hot runs are unchanged):**
1. Instrument air: IA compressor A at its local panel (DITL-113 row 6), as in idf_cold_start.js. Without air, the start-up valve
   LICBR1001B holds its last position (unit.js anAv), so the drum never filled (151 T/H was the pump minimum flow only).
2. PAF drum level L.L. bypass (DITL-03E row 25, furnace < 150 C).
3. Drum fill: MV-FW1001 OPEN, start-up valve MAN 30 % until L.L. clears (3 min).
4. First boil: the water near 100 C at 0 kg/cm2 swells the drum about 350 mm. Two runs tripped on DRUM LEVEL H.H. (97 -> 340 mm and
   -29 -> 318 mm). The operator now drains to about -150 mm once the water passes 80 C, and the start-up valve assist works only below
   -200 mm during that time.
5. The rate is judged on the saturation temperature tsat(drum pressure), which stays at 100 C below 0 kg/cm2 g. The water warming is
   printed as Tw.

**Result:**

| | Target | Result |
|---|---|---|
| Light-off to 22 kg/cm2 | ≤ 110 C/h | PASS in 125 min |
| Saturation rise, per 5 min | ≤ 110 C/h | 85 ~ 99 C/h (largest 99) |
| Water 30 -> 100 C at 0 kg/cm2 | | 45 min |
| Drum level | inside ±254 mm | -154 ~ +88 mm |

**Not changed:**
- The LICBR1001B MAN 5.6 % stayed MAN through the run; the AUTO press did not take. The level stayed inside the alarm band.
- There is no app change.
