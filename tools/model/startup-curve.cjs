'use strict';
/* KANA 2026-12-24 (coordinator: "load rate and main steam pressure at roll and sync from the FHI start-up curves, each start type its own
   printed value, in place of the fixed 123 and 3 MW/min"). DESIGN: FHI CFB boiler design & operation manual Part 2 Sect 7, Fig 2 COLD
   STARTUP, Fig 3 WARM STARTUP (after an 8 ~ 56 h shutdown), Fig 4 HOT STARTUP (after less than 8 h); read off the figures on the PC
   (phase14/pc-reads-2026-12-22/plant-study/02-fhi-curves.md, +-5 kg/cm2, +-2 % load, +-0.1 h).
   The start type is the TCS START-UP MODE of TCA500 (tcs.js tcsMode: AMBIENT COLD / COLD 1 / COLD 2 = Fig 2, WARM = Fig 3, HOT = Fig 4); it
   latches when the turbine starts, so a Cold start stays Cold on load.
   SH_P: SH outlet pressure (kg/cm2 g) against the boiler load (% MCR, main steam / 460 T/H), the points the figures print from the roll
   to 40 % load; below the first point its first point (the roll and sync pressure), above the last its last. Above 40 % load the one
   pressure SV rule of the operator is tools/model/msp-sv.cjs (PIC-COBM AUTO, HB sliding line); this table does not reach there.
     Fig 2 Cold: 6.0 h roll / 7.0 h sync at 15 % and 60; 8.6 h 23 % 80; 9.2 h 30 % 100; 9.8 h 38 % 125; 10.4 h 50 % 126
     Fig 3 Warm: 2.0 h roll / 2.7 h sync at 15 % and 80; 4.2 h 30 % 100; 4.85 h 40 % 125
     Fig 4 Hot:  0.5 h roll / 0.8 h sync at 22 % and 109 (to 1.25 h); 2.0 h 40 % 125
   TCS criteria 1.3 MAIN STEAM PRESS. NOT LOW (tcs.js TCS.cri, 776 page 5): cold 58.12, warm 78.01, hot 107.38: each roll pressure is above
   its own mode's limit, so the turbine logic takes it.
   RATE: the boiler load rate of the figure from 40 % to 100 % MCR, % a minute: Cold (9.8 h 38 % -> 12.5 h 100 %) 62 / 162 min = 0.38;
   Warm (4.85 h 40 % -> 6.75 h 100 %) 60 / 114 = 0.53; Hot (2.0 h 40 % -> 3.75 h 100 %) 60 / 105 = 0.57. HIC-MWRL takes MW a minute:
   x 1.5 (150 MW = 100 %).
   down: Fig 5 BOILER COLD SHUTDOWN, the load-down by the operator: SH pressure 127 at 60 % (0.85 h), 126 at 40 % (2.0 h), 100 at 30 %
   (2.45 h), 60 at 15 % (4.0 h); rate 100 % -> 60 % in 0.85 h = 0.78 % a minute (the steepest printed part, the load-down of the tests
   150 -> 90 -> 45 MW lies on it). */
const MCR = 460;
const SH_P = {
  cold: [[15, 60], [23, 80], [30, 100], [38, 125], [40, 125]],
  warm: [[15, 80], [30, 100], [40, 125]],
  hot: [[22, 109], [40, 125]],
  down: [[15, 60], [30, 100], [40, 126], [60, 127]]
};
const RATE = { cold: 0.38, warm: 0.53, hot: 0.57, down: 0.78 }; /* % MCR a minute */
const kind = m => (m === 'hot' || m === 'warm' || m === 'down' ? m : 'cold'); /* TCS modes amb / c1 / c2 = Fig 2 */
const at = (pts, x) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++)
    if (x <= pts[i][0]) return pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * (x - pts[i - 1][0])) / (pts[i][0] - pts[i - 1][0]);
  return pts[pts.length - 1][1];
};
/* the SH outlet pressure the operator holds for this start type at a main steam flow (T/H) */
const shP = (mode, ms) => at(SH_P[kind(mode)], (100 * Math.max(0, +ms || 0)) / MCR);
/* the same against the boiler load in % MCR (the test operators use the unit load: MW / 150 x 100) */
const shPct = (mode, pct) => at(SH_P[kind(mode)], Math.max(0, +pct || 0));
/* the roll and sync pressure of the start type */
const rollP = mode => SH_P[kind(mode)][0][1];
/* the pressure the curve reaches at 40 % (the end of the table, the PIC-COBM hand-over pressure) */
const topP = mode => { const p = SH_P[kind(mode)]; return p[p.length - 1][1]; };
/* HIC-MWRL load rate, MW a minute */
const rateMW = mode => +(RATE[kind(mode)] * 1.5).toFixed(2);
/* the start type in the page: the TCS START-UP MODE */
const MODE_JS = "(AN.unit.tc && AN.unit.tc.mode) || 'cold'"; /* tcs.js c.mode: amb / c1 / c2 / warm / hot */
/* the load-down rate of Fig 5 by segment (KANA 2026-12-24): the figure prints the time of each point, 100 % at 0 h, 60 % at 0.85 h,
   40 % at 2.0 h, 30 % at 2.45 h, 15 % at 4.0 h, so the operator's rate is the slope of the segment the load is in: 0.78 % a minute above
   60 %, 0.29 from 60 to 40 %, 0.37 from 40 to 30 %, 0.16 below. One rate of 0.78 for 90 -> 45 MW walked the load down 2.7 times
   faster than the figure, the Fig 5 pressure (126 -> 100 from 40 to 30 %) could not follow and the steps waited on the pressure
   (Hot 2026-12-24: 57.5 -> 55.1 MW in 30 min) */
const DOWN_T = [[100, 0], [60, 0.85], [40, 2.0], [30, 2.45], [15, 4.0]];
const rateDownPct = pct => {
  for (let i = 1; i < DOWN_T.length; i++) if (pct > DOWN_T[i][0] + 1e-9 || i === DOWN_T.length - 1) return (DOWN_T[i - 1][0] - DOWN_T[i][0]) / ((DOWN_T[i][1] - DOWN_T[i - 1][1]) * 60);
  return RATE.down;
};
/* MW a minute (150 MW = 100 %) at the unit load pct, % MCR */
const rateMWdownAt = pct => rateDownPct(Math.max(0, +pct || 0)) * 1.5;
module.exports = { MCR, SH_P, RATE, DOWN_T, kind, shP, shPct, rollP, topP, rateMW, rateDownPct, rateMWdownAt, MODE_JS };
