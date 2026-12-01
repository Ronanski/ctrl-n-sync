# Phase 12: feedwater / condensate scenarios (NANA, 2026-11-30)

New test `tests/scenarios/phase12-fw.cjs` (own file beside YUI's phase12-trips.cjs). Run: `node tests/scenarios/phase12-fw.cjs [bfp90|cep|hph|step] [--plant]`.

Results on main (headless world, --plant), all PASS:
- bfp90: BFWP A trip at 90 MW (save point m096). BFWP B running at 1 s. FICFW1007 forced MANUAL by ABC-010 M.0228 (AND#113: no BFWP running during the change-over), per drawing; the operator puts it back A + R (OPERATOR_GUIDE 4.6). Drum level -16 .. 9 mm, no MFT.
- cep: CEP A trip at 150 MW. CEP B running at 1 s; DA level 62 .. 65 mm (SV 65); no MFT.
- hph: operator closes both No.2 HPH drain valves. HIGH-HIGH (ABC-036 M.0203) at 85 s, MV-TS1001 closed by DITL-94 at 116 s, final feedwater 245.7 -> 197.2 C, drum level -25 .. 64 mm, no MFT.

Not tested to the end: step (HIC-ULD 150 -> 130 MW, 30 plant min). It was stopped by the user STOP; first 9 min: drum level within +20 mm, DA level rising to 96 mm (PH 200).
No plant or logic code changed: no feedwater bug found.
