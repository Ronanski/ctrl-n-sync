# Phase 12 AOI: steady design curves are judged at steady minutes; on a ramp only rows with a stored-heat term (2026-12-02)

Ask (team decision, coordinator 2026-12-02): the 13 failing curves of the main sweep were read minute by minute
(/mnt/project-files/phase12/aoi-13-fails-root-cause-2026-12-02.md). Every row that fails passes at the holds: coal -0.6 ~ +0.6 T/H at a
hold, -1 ~ -4 T/H on a ramp; main steam pressure, air, O2, steam temperatures the same. The FHI figures and the HB are STEADY heat
balances; on a ramp the plant gives out (load down) or takes up (load up) the heat it holds, so a steady curve does not describe that minute.

## What changed
- `tools/accept/part1.cjs`: each sweep sample records `sE`, the heat the plant holds (kJ, cfb.js `anStoredE`, already in the app).
- `tools/model/sweep-judge.cjs`:
  - a HOLD minute: the generator moved less than 0.12 MW over the minute (1/10 of the design ramp 1.2 MW/min, HIC-MWRL, PPE-15-0080)
    AND the stored heat rate dE/dt, as coal, is inside the coal row's own tolerance (after a ramp the plant still gives out heat while the
    MW holds: the sliding pressure);
  - every row is judged at every hold minute;
  - on a ramp minute only the rows with the steady equivalent of that minute from the stored heat (first law): coal = coal fed -
    dE/dt / (lhvC x (1 - fUC)) (new), heat rate and final feedwater (their own stored-heat terms, MEI / NANA, unchanged);
  - a ramp minute without `sE` (an old samples file) counts the coal row as a miss, never a skip.
- No tolerance changed (`docs/accept/part1-targets.json` untouched). No model change.

## Tested
- Judge only, on the main f7a729fa samples (no `sE`): 13 PASS / 9 FAIL (was 9 / 13); the coal row fails there because its ramp minutes
  have no stored heat recorded (as designed).
- Full make sweep on main caeaa4ca with this tool (records sE): 13 PASS / 9 FAIL, no trip. Coal with the stored heat on ramps 178 / 187 minutes within (was 96 / 187); 48 hold minutes judged for the steady rows.

## Not changed / open
- Group 2 (150 MW bed 882, Fig 8 858, spray 16): the furnace air at MCR is 567 T/H against Fig 12 596 (DCS demand 618 at the fan less
  the 51 T/H seal leak). Needs a PC read of where FICFA1071 / 1081 measure.
- Group 3 (air heater gas in +11 ~ +17 C at 40 ~ 60 % MCR): over the hold minutes the miss follows the air above Fig 12 + leak
  (correlation 0.98, 0.42 C per % of extra air; the DCS air at part load is 20 ~ 24 % above Fig 12, judged PASS against the logic). More gas
  through the same backpass leaves it hotter: physics, not a form error. A cyclone burn tied to the char carried by the solids was tried
  (cyclone outlet -25 C at 90 MW) and moved the air heater inlet only 1 ~ 3 C: not kept.
