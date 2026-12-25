# KANA 2026-12-25: condensate line No.3 LP heater -> deaerator, heat loss source

What changed: one NO-SOURCE mark closed in `src/analog/engine/unit.js` (AN_LP comment). No behaviour change: the app keeps no heat loss on this line, now with a source.

Source (DESIGN-SRC + DERIVED):
- Heat balance PPE-14-0725 R1 case 1, deaerator: condensate in at the No.3 LP heater outlet 115.2 kcal/kg x 362.594 t/h, extraction 26.786 t/h x 739, HP heater drains 69.347 t/h x 168.1. In 73,223 Mcal/h, out 458.684 t/h x 159.7 = 73,252 Mcal/h. The design balance has no line loss (residual +0.08 kcal/kg on the condensate).
- Physics bound: main 10" (PD-016 Rev 3), rock wool ASTM C547, thinnest class HW2 50 mm (FHI K1AU3-P1-0-001), the same TDA-15-046 R2 / JIS A9501 law used for the hot reheat pipe: 138 W/m at 115 / 30 C, 0.003 C per 10 m at 362.6 t/h and 0.01 C at 120 t/h. That is under the transmitter resolution for any plant pipe length.

Tested: `node tools/check/no-source.cjs` PASS, 90 open marks (was 91), baseline lowered.
Not tested: no plant run needed (value unchanged).
Still open in the same line of the parked list: the LP gland line loss (gland steam flow is small, so length and line size matter; the gland steam isometric line numbers are not mapped to that line yet).
