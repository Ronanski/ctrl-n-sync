# Phase 11 AOI + KANA: cyclone post-combustion and the default gas on the D2-003 design gas (2026-11-29)

- What: `cfb.js` AN_PC.f 0.0343 -> 0.0272. `hx.js` default gas at MCR 184.2 -> 188.45 kg/s (KANA's patch; used only when no live gas mass is given).
- Why: both were closed on 184.2 kg/s, an app CALC (FHI Tab 2 fuel at 20 % excess air). The printed design gas is K1AU3-D2-0-003 Rev A p.5/7, ID fan sheet 1-3-3-6, MCR: gas leaving GAH 678,430 kg/h = 188.45 kg/s, before the air leak to the gas. The furnace air it goes with is 354.5 PA + 216.86 SA + 22.8 FA = 594.2 t/h (MEI mei-fig12-air-gas-2026-11-29.md; Fig 12 596).
- The closure (DERIVED, FHI P2S7 Tab 3 at MCR): the backpass takes 127.5 MW from 188.45 kg/s down to the air heater inlet 322 C. That needs 882 C into the backpass (was 894). From the Fig 8 furnace exit 840 C, 188.45 x (hFg(882) - hFg(840)) = 9.99 MW = 2.72 % of the coal heat 366.9 MW. hFg is the unit.js flue gas enthalpy. The same share applies at every load (ASSUMPTION, as before).
- Tested, headless, 20 plant min from the 150 MW start, this branch against main side by side:
  - MW 151.00 on both.
  - Pms 126.57 ~ 126.60 (main 126.58).
  - Coal 89.06 (main 88.89).
  - Bed +2 C (881.0).
  - Furnace exit 857.5 (main 855.2).
  - Gas into the backpass 900.6 C (main 910.1).
  - SH spray stage 2 1.40 T/H and falling (main 2.97); stage 1 15.4 (main 15.5).
  - The start moves a little toward the design spray (KANA kana-sh-spray-high-load-2026-11-29.md). st150 is not re-settled here (phase thread).
- Not tested: the sweep legs.
