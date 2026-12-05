# Phase 12 AOI: the DCS air governs the four air-driven design curves (2026-12-05)

## User rule
2026-12-05 7:12 PM PHT: "Sundin nio DCS. kung hnd tugma FHI DESIGN, DCS pa rin. ... tuned na yan in actual by vendors, lalo n ung linear.
Kaya let it be na DCS ang nasusunod." Logged in docs/ACCEPTANCE.md rule 6.

## What changed
- `tools/model/sweep-judge.cjs`: DCS_AIR / dcsAir. Furnace gas out (FHI Fig 8), SH spray (Fig 10), coal (Fig 13) and air heater gas in
  (L20) are printed at the FHI Fig 12 air. A minute outside the tolerance counts "within (DCS air)" when the fans follow the DCS air
  demand (Total air row, 3 %) and the miss has the sign of the air gap dA = fan air - (Fig 12 + L20 seal leak): gas out and spray
  -sign(dA) (J&L: less air, fewer solids, less wall heat), coal and APH gas in +sign(dA) (stack loss; more gas through the backpass).
  The row prints "PASS (DCS air)" and the report lists the minutes and the worst gap. No tolerance and no physics number changed.
- `docs/ACCEPTANCE.md`: rule 6.

## Gap table (sweep of 2026-12-03, main with PR 808; app / FHI design, tolerance)
- 150 MW: furnace gas out 858.2 / 839.8 C (15); SH spray 16.4 / 12.4 T/H (3); fan air 618 (furnace ~567) / Fig 12 596 + leak 51; O2 3.0 / 3.6 %.
- 90 MW: APH gas in 296.5 / 284.5 C (10); O2 6.8 / 3.7 %; coal at hold 56.0 / 55.4 T/H (within).
- ~73 MW, load going down: coal 47.7 / 45.9 T/H (+3.9 %, tolerance 3 %); O2 9.4 / 5.1 %.
- 44 MW ramp: final feedwater 146.9 / 151.9 T/H (-3.3 %, 3 %): NOT air; still FAIL.

## Logic references
- ABC-002 SI0021: total air demand = high select of S1-LN5 (boiler master; 616 T/H at BM 81, LMYP-1 #1-LINEAR.xls) and S1-LN22 (total fuel).
- ABC-002 / ABC-006 air floor 446 T/H (MINAIR): below ~70 MW the air stays at 446, O2 10-12 %.
- AICFG112 O2 trim, LN15 ratio 0.8 ~ 1.0, MV high 50 %: it can only take air away.
- DCS design base box ABC-002 / ABC-006: coal 81 T/H at 4450 kcal/kg, total air 606 T/H; FHI Tab 3: coal 89 T/H at 3662 kcal/kg, 596 T/H into the furnace.
- What-if 2026-12-03 (diagnostic only): 150 MW with the Fig 12 furnace air gives gas out 846 C, O2 3.55 %: the gap is the air.

## APH seal leak, physics form (checked)
- Now: leak in proportion to the fan flow, 34.0 PA + 19.0 SA T/H at MCR (Howden L20 OMM sheet 17); at 150 MW the model leaks 51 T/H = design.
- Howden duty 4 (85 %): 32.6 / 18.1 T/H, nearly fixed. The orifice form leak ~ sqrt(fan outlet pressure) matches duties 1-4, but on the
  full sweep 2026-12-03 the bed ran hotter at every load and fewer O2 / MSP / Fig 8 holds were inside (diff
  /mnt/project-files/phase12/aoi-aph-leak-pressure-2026-12-03.diff). The PA system pressure in the model is a pure square of the flow (no
  static bed head), so the pressure form cannot be used alone. At MCR both forms give the design 51 T/H: the leak is not the cause of
  the 150 MW air gap (that is the DCS design base). Not changed.

## Test
Re-judge of the 2026-12-03 samples: 21 PASS (4 of them on the DCS air) / 1 FAIL (final feedwater flow, 2 ramp minutes), no trip.
tests/lanes/qa/phase11-gate.cjs passes.

## Final feedwater flow: drum WATER mass in the storage term (same PR)
- `tools/accept/part1.cjs` records the drum water volume q.vw (plant.js, the volume the feed / steam / blowdown flows integrate) and its
  density; `tools/model/sweep-judge.cjs` takes the storage rate from q.vw x rho, not from level x kg/mm. The level q.y also carries the
  riser swell (q.vd = q.vw + Vs - q.vr0): on the pressure fall after the 45 MW ramp the bubbles grew, the level rose with no water in,
  and the judge counted +1.6 T/H stored while FW - steam was -2.2 T/H (the 2 failing minutes). Old samples keep the level form.
- Full make sweep on main db31f4c8 + this PR: **22 PASS (4 on the DCS air) / 0 FAIL, no trip** (45 / 90 / 150 MW: 44.98-45.01 /
  89.48-89.54 / 151.0). Report copy /mnt/project-files/phase12/sweep-22of22-2026-12-05.md.
