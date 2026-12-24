# Air heater gas out target: 128.4 °C sa MCR (AOI 2026-12-24)

Ano ang mali: ang FHI P2S7 Tab 3 ay may dalawang temperatura ng gas na lumalabas sa air heater: "Uncorrected 135" at "Corrected 128.4". Ang row ay humuhusga sa 135, pero ang ibinibigay ng app (boiler.js anAphStep) ay ang gas na MAY halong leakage air.

Patunay: ang gas na 678,430 kg/h (D2-0-014) sa 135 °C, hinaluan ng Howden L20 leakage 53,029 kg/h (sheet 17, duty 1) sa 42.7 °C (PA 45 / SA 39 ayon sa flow), ay 128.4 °C. Kaya ang 135 ay ang gas sa matrix na walang leakage, at ang 128.4 ay ang may halong leakage. Ang air side (Tab 3 PA / SA out 285.8 / 301.6) ay hindi makapagpasya dahil sa cp ng gas, kaya ang halo ang batayan.

Binago (walang code ng planta, walang tolerance na binago):
- Air heater gas out: 45 / 90 / 150 MW = 101.9 / 112.6 / 128.4 °C (dati 107 / 118 / 135), ±10 pa rin. Ang 45 / 90 ay mula sa parehong `tools/accept/derive/aph-partload.py` na ang 135 ay nasa matrix na ngayon (UA 965 kW/K, dati 705).
- Boiler efficiency 45 MW: 89.2 % (dati 89.0), dahil ang `eff-partload.py` ay gumagamit ng parehong APH gas out (stack sa MCR 5.38 %, dati 5.76 %). 90 / 150 MW hindi nagbago (90.6 sa kuwenta, 91 sa table; 90.9).

Row bago / pagkatapos (app ngayon, settled saves 2026-12-24, AOI s5 b45N / b90N / z150N):
- Air heater gas out: 45 MW 111.3 (vs 107 PASS -> vs 101.9 PASS); 90 MW 118.4 (vs 118 PASS -> vs 112.6 PASS); 150 MW 126.1 (vs 135 PASS -> vs 128.4 PASS).
- Boiler efficiency 45 MW: 90.22 (vs 89.0 FAIL -> vs 89.2 FAIL), sa settled 45 MW na ito; ang pasadong 89.7 ng 2026-12-18 ay pasado pa rin (vs 89.2).
- Bilang ng finish list: hindi nagbago (47).

Hindi sinubok: walang bagong takbo; ang mga value ay mula sa mga naunang settled na takbo.
