# KANA 2026-12-25: condensate line No.3 LP heater -> deaerator, heat loss source

What changed: one NO-SOURCE mark closed in `src/analog/engine/unit.js` (AN_LP comment). No behaviour change: the app keeps no heat loss on this line, now with a source.

Source (DESIGN-SRC + DERIVED):
- Heat balance PPE-14-0725 R1 case 1, deaerator: condensate in at the No.3 LP heater outlet 115.2 kcal/kg x 362.594 t/h, extraction 26.786 t/h x 739, HP heater drains 69.347 t/h x 168.1. In 73,223 Mcal/h, out 458.684 t/h x 159.7 = 73,252 Mcal/h. The design balance has no line loss (residual +0.08 kcal/kg on the condensate).
- Physics bound: main 10" (PD-016 Rev 3), rock wool ASTM C547, thinnest class HW2 50 mm (FHI K1AU3-P1-0-001), the same TDA-15-046 R2 / JIS A9501 law used for the hot reheat pipe: 138 W/m at 115 / 30 C, 0.003 C per 10 m at 362.6 t/h and 0.01 C at 120 t/h. That is under the transmitter resolution for any plant pipe length.

Second mark, same PR: the line from the gland seal header to the LP glands (unit.js, aux steam comment). No loss, DERIVED:
- That steam (HB 372 kg/h, port gs.lps) ends in the condenser, so a line loss only moves heat from the condenser to the room. The header temperature is upstream and not changed by it.
- Upper bound: a branch no larger than the 200A header (MHPS 852), rock wool 50 mm (HW2), JIS A9501 law at the 400 C header design: 500 W/m, 5 kW per 10 m = 0.003 % of the HB case 1 condenser duty (195 MW), 0.007 % in case 7 (75 MW).
- The LP gland lines are turbine-maker piping: they are not in the gland steam isometric K1AU3-P3-1-101 R7 (GS-1-901 ~ 923 are the BOP lines).

Tested: `node tools/check/no-source.cjs` PASS, 89 open marks (was 91), baseline lowered.
Not tested: no plant run needed (values unchanged).
