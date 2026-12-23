# KANA no-source batch 1 (2026-12-24 early morning PHT)

The open KANA values were taken in order of their effect at 150 MW if the value is 20 % off. That effect was found from the model, not from a trend. Count: 95 → 94.

## Sourced
- unit.js water chemistry: boiler water phosphate 2 ppm. STANDARD: IAPWS TGD4-11(2015), "Phosphate and NaOH treatments for the steam-water circuits of drum boilers", section 5.2 c). For an HP drum at 14 MPa it gives 0.3 ~ 2.0 mg/kg; this drum runs at about 13.8 MPa. The value stays 2: it is the upper end of that band. It is display only.

## Tried, not sourced (largest effect first)
1. Seawater outlet butterfly valve loss law, 1 / opening^4 (cooling.js). Maker Cv-versus-angle tables were compared (Bray, Keystone / Emerson, PDC, GA Industries, Engineering ToolBox). At 30 ~ 40 degrees they differ by 2 ~ 3 times, and the maker of V-SW1009 / 1010 is not in the docs. Effect of 20 %: about -2 % seawater flow and +0.1 C in the condenser. The line-up opening is computed from the law (swLineup), so the LOW alarm still clears.
2. Drum separator loss 2.0 (plant.js). This needs the FHI drum internals drawing D-117, which is not in the PDFs. Effect of 20 %: the drum pressure moves about 0.4 kg/cm2. The SH pressure drop of 16 has a source.
3. Compressed air use and header pressure drops (unit.js). PD-023 gives capacities and users but no flows. Effect of 20 %: about 0.1 kg/cm2 on the header.
4. Heater bypass split (unit.js). The isometrics give only the line sizes. Effect at 150 MW: none, because the bypass is shut.
5. Pipe heat loss to the deaerator and the LP glands (unit.js). There is no insulation spec or pipe length. Effect: under 0.1 C.
6. Motor bearing / winding / vibration running values (unit.js). The TECO and KSB test reports are not on the PC. These are display only.
7. The water volume of the users' coolers (cooling.js). It is not in the material list. It changes the heat capacity only, with no steady effect.

The remaining KANA values act only at start-up, trip, fault or first fill. Their list is in the private project file phase14/kana-nosource-sensitivity-2026-12-23.md.
