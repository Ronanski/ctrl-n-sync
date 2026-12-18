# Phase 14 (YUI 2026-12-12): part-load economizer outlet water target from design (FHI Tab 3 MCR point, HB feedwater, Howden L20 gas in,
# DCS logic air, rule 6; 2026-12-14: 90 MW total air 488 T/H of the DCS, was the FHI 371). Counterflow bank, UA from the MCR LMTD, gas film ~ Re^0.6. Needs: pip install iapws. Run: python3 tools/accept/derive/eco-partload.py
from iapws import IAPWS97 as W
import math
cpg=lambda T:1.08+0.000213*T            # hx.js gas cp, FHI Tab 2 fuel at 20 % EA
def hg(T): return 1.08*T+0.000213*T*T/2  # kJ/kg gas enthalpy from 0 C
def Tg_of(h):                             # inverse
    a=0.000213/2;b=1.08;return (-b+math.sqrt(b*b+4*a*h))/(2*a)
hw=lambda P,T:W(P=P*0.0980665+0.101325,T=T+273.15).h
def gasflow(air,coal): return (air+coal*(1-0.0682))*663.05/(596+89.5*(1-0.0682))
# MCR design point: FHI Tab 3
P0=145+16*0+5; mw0=460; Tw1_0=245.4; Tw2_0=303; Tg2_0=322; mg0=7.45*89
Q0=mw0/3.6*(hw(P0,Tw2_0)-hw(P0,Tw1_0))           # kW
Tg1_0=Tg_of(hg(Tg2_0)+Q0/(mg0/3.6))
d1,d2=Tg1_0-Tw2_0,Tg2_0-Tw1_0; LM=(d1-d2)/math.log(d1/d2); UA0=Q0/LM
print('MCR Q %.0f kW gas in %.1f LMTD %.1f UA %.1f kW/K'%(Q0,Tg1_0,LM,UA0))
# 2026-12-18 (YUI): the water through the economizer at part load = the HB final feedwater + the continuous blowdown 15 T/H
# (MB-019, user 2026-12-11 "Ibalik ang 15 T/H"): the CBD water is fed through the economizer to the drum and leaves at the drum, so the
# economizer heats it too (before: HB feedwater only, 150.3 / 273.7). The MCR UA stays from the FHI Tab 3 design point as printed
CBD=15.0
for name,mw,Tw1,Tg2,air,coal,Psh,ms in (('45 MW',150.3+CBD,188.6,265,446,32.3,98.08,149.95),('90 MW',273.7+CBD,218.0,285,488,56.0,126.5,273.36)):
    mg=gasflow(air,coal); UA=UA0*(mg/mg0)**0.6; P=Psh+16*(ms/458.33)**2+5
    # counterflow, cold end known: march from the cold end, solve Tw2 by bisection on the NTU relation (segments)
    def run(Tw2):
        N=400; Q=mw/3.6*(hw(P,Tw2)-hw(P,Tw1)); dQ=Q/N; Tg=Tg2; Tw=Tw1; hW=hw(P,Tw1); hG=hg(Tg2); A=0
        for i in range(N):
            hW+=dQ/(mw/3.6); hG+=dQ/(mg/3.6)
            Tw_n=Tw+ (dQ/(mw/3.6))/((hw(P,Tw+1)-hw(P,Tw))) ; Tg_n=Tg_of(hG)
            dT=((Tg-Tw)+(Tg_n-Tw_n))/2; A+=dQ/dT; Tw,Tg=Tw_n,Tg_n
        return A,Tg,Q
    lo,hi=Tw1+1,Tg2+150
    for _ in range(60):
        m=(lo+hi)/2; A,Tg1,Q=run(m)
        if A<UA: lo=m
        else: hi=m
        if Tg1-m<1: hi=m
    A,Tg1,Q=run(m)
    print('%s gas %.1f T/H UA %.1f: eco water out %.1f C, gas in %.1f C, duty %.0f kW (water in %.1f, gas out %.1f)'%(name,mg,UA,m,Tg1,Q,Tw1,Tg2))
