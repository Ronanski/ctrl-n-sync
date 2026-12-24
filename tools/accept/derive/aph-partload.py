# Phase 14 (YUI 2026-12-12): part-load air heater gas outlet target from design (FHI Tab 3 MCR 322 -> 135 C, Howden L20 leakage 53 T/H and
# gas in 285 / 272, FHI Fig 12 PA / SA, DCS logic total air). One counterflow exchanger, UA from MCR, flow^0.6. Run: python3 tools/accept/derive/aph-partload.py
import math
cg=lambda T:1.08+0.000213*T; ca=1.012   # gas cp hx.js (FHI Tab 2 fuel), dry air cp
def gasflow(air,coal): return (air+coal*(1-0.0682))*663.05/(596+89.5*(1-0.0682))
# MCR (FHI P2S7 Tab 3, page 2-7-TAB_3-1): "Gas Temperature Leaving Air Heater, Uncorrected 135" and "Corrected 128.4". AOI 2026-12-24:
# 135 is the gas leaving the matrix WITHOUT the leakage, 128.4 the gas WITH the leakage mixed in (the numbers decide, not the words:
# the gas at 135 mixed with the Howden leakage 53.0 T/H at the air inlet 42.7 C gives 128.7 here (663.05 T/H) / 128.4 on the D2-0-014
# gas 678.43 T/H). Not settled by the air side: the air out comes to 309 C here (298 when 135 was taken as the mixed value) against
# the Tab 3 PA / SA out 285.8 / 301.6 = 291.8 by flow; both miss, by the gas cp of hx.js (1.13 at the mean) and the gas flow basis, so
# the air side cannot tell the pairing. The app (boiler.js anAphStep) gives the MIXED gas, so its MCR target is the printed 128.4 (was 135).
# Air to the APH PA 354 + SA 218 = 572 T/H at the fan outlets (PA 45, SA 39 C -> mixed 42.7); leakage to gas 33.993 + 19.036 = 53.0 T/H
# (Howden L20 sheet 17 duty 1)
mg0=663.05; lk0=53.03; ma0=572-lk0; Tai0=(354*45+218*39)/572
Tnl=135; Tx=(mg0*cg(Tnl)*Tnl+lk0*ca*Tai0)/((mg0+lk0)*cg(Tnl))   # Tab 3 Uncorrected = the matrix outlet; Tx = mixed (check: Tab 3 Corrected 128.4)
Q0=mg0/3.6*cg((322+Tnl)/2)*(322-Tnl); Tao0=Tai0+Q0/(ma0/3.6*ca)
d1,d2=322-Tao0,Tnl-Tai0; UA0=Q0/((d1-d2)/math.log(d1/d2))
print('MCR: gas leaves matrix %.1f, mixed %.1f (Tab 3 corrected 128.4), Q %.0f kW, air out %.1f C (Tab 3 PA / SA out by flow 291.8), UA %.0f kW/K'%(Tnl,Tx,Q0,Tao0,UA0))
# 2026-12-14 (rule 5 / 6 of docs/ACCEPTANCE.md): the air through the APH is the DCS air, as the rows of the air judge it (total / PA / SA
# 446 / 285 / 137 at 45 MW and 488 / 331 / 133 at 90 MW, ABC-002, Part 1 'pasado (DCS demand, rule 6)'); before, the FHI Fig 12 PA / SA
# (245 / 96, 236 / 111) and the FHI total air 371 at 90 MW, which the plant does not run at
for name,Tg1,air,coal,pa,sa in (('45 MW',265,446,32.3,285,137),('90 MW',285,488,56.0,331,133)):
    mg=gasflow(air,coal); k=(pa+sa)/572; lk=lk0*k; ma=(pa+sa)-lk
    UA=UA0*((mg/mg0)**0.6+(ma/ma0)**0.6)/2
    Cg=mg/3.6*cg(Tg1-60); Ca=ma/3.6*ca; Cmin,Cmax=min(Cg,Ca),max(Cg,Ca); C=Cmin/Cmax; N=UA/Cmin
    e=(1-math.exp(-N*(1-C)))/(1-C*math.exp(-N*(1-C)))
    Q=e*Cmin*(Tg1-Tai0); Tnl=Tg1-Q/Cg; Tx=(mg*cg(Tnl)*Tnl+lk*ca*Tai0)/((mg+lk)*cg(Tnl))
    print('%s: gas %.0f T/H, air through %.0f T/H, UA %.0f: APH gas out %.1f C (matrix %.1f), air out %.1f C'%(name,mg,ma,UA,Tx,Tnl,Tai0+Q/Ca))
