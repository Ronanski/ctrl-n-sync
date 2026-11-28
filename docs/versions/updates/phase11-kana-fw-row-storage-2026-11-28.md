# Phase 11 KANA: final feedwater flow row, storage of the water outside the drum (2026-11-28)

Approved by the user on 2026-11-29 at 1:01 AM PHT: "alam nio naman pala ang sagot", i.e. follow the recommendation. The tolerance does not change.
- The HB final feedwater row is judged as HB + s.dMdt. Before this change, s.dMdt was the drum water only (q.y x kgmm). The boiler
  also holds 147 m3 of water outside the drum: economizer, water walls and downcomers. Source: hydro test K1AU3-R3-0-101 p5 / p6,
  252 m3 less drum 29 m3 less SH 75.8 m3 (plant.js AN_THERM.vEvap). Its density follows the drum water temperature, so a pressure
  swing moves water into and out of the drum with no feedwater flow.
- part1.cjs snap: `drum.mo` = AN_THERM.vEvap x anWaterRho(U.Tw), kg.
- sweep-judge.cjs: s.dMdt += (mo(i) - mo(i-1)) / 1000 x 60 T/H. The row label is updated to match.
- Check on the design-rate sweep (sweep-design-rate-samples-2026-11-28.json, with Tw estimated from the drum pressure): the residual
  FW - MSF - storage goes from rms 6.55 to 1.49 T/H, and from max 22.3 to 11.8 T/H. The row goes from 176 to 273 / 276 within
  (worst 208.9 / 217.8 at 47 %).
- Not tested yet: a sweep with the new snap field. It comes with the next sweep on main. A sample file with no `mo` falls back to
  the drum only.
