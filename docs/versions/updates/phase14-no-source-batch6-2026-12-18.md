# Phase 14: NO-SOURCE batch 6 (YUI 2026-12-18)

217 -> 215.

- cfb.js anBbUag: ang init mula sa gas sa itaas ng furnace papunta sa dingding kapag malamig ang gas (<= 200 C) o hindi mas mainit sa dingding (purge ng mainit na furnace) ay dating fixed 32 kW/K (galing sa 27 W/m2 K, walang source). Ngayon ay ang parehong physics ng mainit na gas: WSGG gas radiation (sa 200 C na halaga, ang pinakamababang temperatura na kinukuha ng model) + convection 10 W/m2 K; kapag halos pantay ang temperatura, ang radiation ay 4 Tm^3. Walang emissivity function = convection lang.
- plant.js: ang lumang tala na "walang source ang hotwell area" ay luma na: 61.9 m3 (condenser O&M P1 Sect 1 p8) / 0.9 m (HHL sa ibabaw ng ilalim, K2MC3A-100) = 68.8 m2, nasa AN_CYC.kgmm.hw na.

Sinubok: phase12-trips mft --plant, bago at pagkatapos: parehong ALL PASS (furnace pressure -115 .. -78 mmH2O, fans tuloy sa post purge, walang NaN). Mula sa 150 MW start ng test. Static checks PASS.

## HMI notes, hiwalay na bilang (team 2026-12-18)

Ang 21 tala sa HMI page files (src/ui) na nagsasabing "hindi ipinapakita ng page ang signal / drawing na ito" ay hindi value (audit 3 #5: "UI note, not a value"). Ang marka nila ay "NOT SHOWN (no signal)" / "NOT SHOWN (no drawing)" na, at binibilang ng `tools/check/no-source.cjs` sa sariling bilang: "HMI notes NOT SHOWN (not values) 21". Values na walang source: 215 -> 194 (walang binago sa model; ang 21 ay nasa hiwalay na bilang, hindi nawala). Dagdag: unit.js tala na "uag stays 32 kW/K" ay luma na (naayos sa batch 6), kasaysayan na: 194 -> 193.
