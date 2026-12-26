# Hot / Warm maker: the hotwell guard of the operator after the 150 MW trip (KANA, 2026-12-26)

**Question (coordinator):** after the 150 MW trip of the Hot run the hotwell went LOW LOW at minute 6 and tripped condensate pump A, then twice more while the deaerator refilled. Would the real plant do that?

**Answer: yes, as drawn, if nobody acts. It is an operator line-up miss of the maker, not a model fault.**

What the drawings say:
- ABC-031 LICCD1104 (deaerator level, LCV-CD1104) is one PID on the average of LT-CD1104-1/2/3, with no trip limit or override. The MFT on ABC-031 (I.000F, TPS 2 s, M.0166) acts only on the hotwell DUMP LCV-CD1110 (LICCD1110B), not on the deaerator valve.
- DITL-61A: the CEP stops on LSLL-CD1110 AND M.3211 (LT-CD1110 < -300 mm, ABC-031), 2 s.
- ABC-013: on TURBINE TRIP / 52G OPEN / HOUSE OPERATION the MS blow-off PCV-MS1001 set point goes to SI0361 b = 115 kg/cm2 (130 at load). With the drum at 143 kg/cm2 the blow-off vents to the atmosphere.
- Hotwell 61.9 m3 / 0.9 m = 68.8 m2 (condenser O&M, K2MC3A-100). From 0 to -300 mm that is 20.6 m3. Make-up LCV-MU1110 (3 inch) 0.58 T/H per %, so 58 T/H; MV-MU1001 (8 inch, DITL-60, operator only) 70 T/H (MB-016 item 20).

Where the water goes (probe from the 150 MW start, 8 plant minutes after the trip):
- Blow-off 227 -> 0 T/H in 5 min, about 13 t of steam out of the cycle.
- The boiler takes the shrink back: drum -315 -> +145 mm, feedwater 470 ~ 525 T/H.
- LCV-CD1104 at 100 %, condensate 380 ~ 440 T/H; hotwell -294 mm at m5.5, CEP A stopped at m6.
- With the pump stopped the deaerator PID winds up at 100 %. At the restart about 400 T/H empties the hotwell again in 3 min (old run: deaerator -403 -> +212 mm, CEP tripped again).

Fix (tools/startsaves/trip-hold.cjs, the maker only; no physics, logic or limit changed). The same operator rule as the Cold chain (base hwGuard, OPERATOR_GUIDE 9.3), every 10 s:
- Hotwell under -100 mm: LICCD1104 MAN, 5 % down per step, not under 10 %. AUTO again above 0 mm.
- MV-MU1001 OPEN P.B. under the LOW alarm -150 mm; CLOSE P.B. over the HIGH alarm +150 mm (alarm list PD-016 LT-CD1110).
- The maker's MV read falls back to the controller output net when the sheet has no `<tag>.MV` label (LICCD1104 on ABC-031).

Trial (main 492b215, from the 150 MW start, Hot 60 min, phase14/startsaves-2026-12-25/trial-hotwell/hotwell-trial2.log):
- Lowest hotwell -205 mm; the CEP never stopped. Deaerator lowest -367 mm (LL -2147), back to -2 mm at m60.
- Drum level -0.4 mm, HP metal 533.5 C (HOT). Hotwell 153 mm at the save (the MFT keeps the dump shut, ABC-031).
- Before the fix (same start): CEP A stopped at m6 and again after each restart; deaerator overshoot to +711 mm.

Not tested: Warm pieces with the guard (the final Hot / Warm wait for AOI's final st150).
