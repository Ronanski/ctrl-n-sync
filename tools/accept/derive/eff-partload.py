# Phase 14 (YUI 2026-12-18): part-load boiler efficiency target (LHV) by the loss method from design data only.
# FHI P2S7 Tab 3 at MCR: efficiency 90.9 % LHV, coal 89.0 T/H at 3,662 kcal/kg (Tab 2), air heater gas out 128.4 C WITH the leakage
# mixed in (Tab 3 "Corrected"; 135 "Uncorrected" is the matrix outlet without it, AOI 2026-12-24, aph-partload.py), ambient 35 C.
# Stack (dry gas + water vapour sensible) loss = gas leaving the APH x cp x (gas out - ambient); gas = the design gas of
# aph-partload.py (663.05 T/H at MCR + the Howden L20 leakage 53.0 T/H, same law, same cp hx.js). The rest of the MCR losses
# (unburnt carbon, ash heat, radiation, limestone) = 90.9 % less the stack, split NOT in the documents: two bounds are given,
# (a) all of it in proportion to the fuel (same %), (b) the radiation part fixed in kW (ABMA: about 0.3 % at MCR, textbook) and the
# rest in proportion. 45 MW: DCS air 446 T/H (ABC-002 S1-LN5 floor, rule 6), coal FHI Fig 13 32.3 T/H, APH gas out 101.9 C
# (aph-partload.py on the DCS air; was 107 with 135 taken as the mixed gas). Run: python3 tools/accept/derive/eff-partload.py
cg=lambda T:1.08+0.000213*T
LHV=3662*4.1868/3600  # MWh per t -> MW per T/H
def gas(air,coal): return (air+coal*(1-0.0682))*663.05/(596+89.5*(1-0.0682))
def stack(air,coal,Tx,lk): m=gas(air,coal)+lk; return m/3.6*cg((Tx+35)/2)*(Tx-35)/1000  # MW
F0=89.0*LHV; S0=stack(596,89.0,128.4,53.03); L0=100-90.9; Ls0=100*S0/F0; Lo0=L0-Ls0
print('MCR: fuel %.1f MW, stack %.1f MW = %.2f %%, other losses %.2f %%'%(F0,S0,Ls0,Lo0))
for name,air,coal,Tx,pa,sa in (('45 MW',446,32.3,101.9,285,137),('90 MW',488,56.0,112.6,331,133)):
    F=coal*LHV; lk=53.03*(pa+sa)/572; Ls=100*stack(air,coal,Tx,lk)/F
    ea=100-Ls-Lo0; rad=0.3*F0/F; eb=100-Ls-(Lo0-0.3)-rad
    print('%s: fuel %.1f MW, stack %.2f %%, efficiency (a) %.1f %%, (b) %.1f %%'%(name,F,Ls,ea,eb))
# The limestone (rule 5 / 6, 2026-12-14): at 45 MW the DCS SO2 control (ABC-005 AICFG10571 AUTO, SV 200 ppm) feeds less stone than
# the Ca/S of the design (4.3 T/H): 2.95 T/H in the 3 h settle (tools/accept/results/part1-45mw-2026-12-18.md). The stone not fed takes
# no calcination and no heating: unit.js qLm law, 0.9366 x 1790 kJ/kg (calcination) + 1.0 kJ/kg K x (bed 782.8 - 35 C) per kg; the S
# captured (the sulphation heat) is the same, held by the SO2 set point
dq=(4.3-2.95)/3.6*(0.9366*1790+1.0*(782.8-35))/1000
F=32.3*LHV; Ls=100*stack(446,32.3,101.9,53.03*(285+137)/572)/F
ea=100-Ls-Lo0+100*dq/F; eb=100-Ls-(Lo0-0.3)-0.3*F0/F+100*dq/F
print('45 MW on the DCS limestone 2.95 T/H: %.2f MW less stone heat = +%.2f %%: efficiency (a) %.1f %%, (b) %.1f %%, target the middle %.1f %%'%(dq,100*dq/F,ea,eb,(ea+eb)/2))
