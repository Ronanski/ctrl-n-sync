# Cyclone and seal pot lining: casing loss, and gas exchange with the furnace after the draft stops (KANA, 2026-12-25)

## What was wrong
In the Warm hold after a trip at 150 MW the cyclone outlet thermocouples read 846.9 C at the end of Hot and then 849.3 ~ 851.8 C over about 9.5 plant hours, while the bed fell from 645 to 284 C with the fans stopped.

- The model of the cyclone lining (two layers, 780 MJ/K) took heat only from the gas that crosses it. Once the draft stopped it had no path out. The hot face soaked into the back and the reading rose. A probe on the Warm save showed: hot face 851.8 C, back 852.8 C, furnace gas 237 C.
- The HP bypass 12 % hold (CYCLONE OUTLET GAS > 535 C, M.3103 / M.0708, BU-CMD M.0705) therefore never released, and the drum bled from 109 to 31 kg/cm2.

## Change (the 535 C logic and every limit unchanged)
- Casing loss: the back of the lining loses heat to the ambient through the drawn layers of the cyclone cylinder (C-0-007 04.01: dense brick + Group 23 insulating brick + 75 mm calcium silicate, 305 mm). The value is 0.75 kW/K (DERIVED from public maker k values and a textbook outer film). At 150 MW it is about 0.6 MW, so the gas into the backpass is about 3 K cooler.
- Exchange with the furnace: with the draft stopped, a two-way buoyant flow runs through the cyclone inlet opening (the textbook doorway exchange flow). The opening size is DERIVED from the textbook cyclone proportion and the textbook inlet velocity on the design gas; the duct size is not in the docs. It acts only when it is larger than the forced gas, so with the fans running nothing changes. The heat it carries back goes to the furnace (the bed balance).
- Outlet thermocouple TT-FG1095 / 1096: the sheath balances convection from the gas against radiation from the lined duct (textbook Whitaker law, 8 mm sheath, emissivity 0.8). With the draft stopped it reads the lining hot face. Before the fix, the 633 C at minute 5 of the trial was the exchange gas; the hot face itself was 840 C, falling about 1 K a minute.
  - At 150 MW the gas carries the coal heat released in the cyclones (AN_PC, +44 K over the lining), so the reading falls from 890.6 to 864 C. If AOI's AN_PC 0 is adopted, gas and lining agree and the reading is unchanged.
  - The gas port to the backpass reads the gas (U.tgB), not the thermocouple.
- New function `anFgStep` (cfb.js) holds the lining law; `anHxRun` calls it.
- New lane test (boiler/cyclone-cooldown.cjs):
  - at 150 MW the forced gas is larger than the exchange, no heat goes back, and the casing loses heat;
  - with the draft stopped for 3 h the lining only cools, and the heat it loses equals the exchange plus the casing loss (exact);
  - the hot face stays between the furnace gas and the back;
  - the thermocouple reads between the gas and the lining at 150 MW, and nearer the lining with the draft stopped.

## Seal pot lining (AOI agreed, same form)
The seal pot / standpipe / return leg lining (AN_SP) also had no loss: 878.7 C after 9 plant hours in the Warm save. Its back now loses heat through the outer 100 mm of CAST XL 110 T (k 0.35 W/m K, textbook insulating castable of its density class) and the shell film: 0.62 kW/K, about 0.53 MW at 150 MW.

## Not merged alone
This is an on-load change: the backpass gas is about 3 K cooler, and the cyclone thermocouple reading at 150 MW changes. It is judged app-now against this PR at 150 / 90 / 45 MW, from the 150 MW start remade on this code (settle 90 min). The rule: no row that passes now may fail.
- fUC (3.2 %) is the unburnt carbon loss and is not touched.
- The app has had no radiation loss term. These casing losses (about 1.1 MW, 0.3 % at MCR) are new, and they come out of the 1.43 % that FHI's loss list leaves without a printed split.
- No judge row reads the thermocouple as the gas. The furnace exit row reads U.tgF; the gas port now reads U.tgB.

## Effect on the saves
- The Hot save is touched: the draft stops at minute 2.5 after the trip. Hot and Warm are remade from the 150 MW save with this fix. The results are in the project files.
- The 150 MW start save is not remade. Its lining is soaked, and the casing loss moves it by under 0.1 K per hour.
