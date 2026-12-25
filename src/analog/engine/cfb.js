/* PHASE 11 PART 1: COMBUSTION AND THE CFB FURNACE (AOI, 2026-11-27; user 2026-11-27 11:05 AM PHT "Ok sinisimulan naba plant model?
   Gawin nio na"). One file for the physics of the furnace: the fuel heat, the bed and the lower refractory, the circulating solids and
   the upper furnace suspension, the bed inventory and the cyclone / seal pot loop, the gas that leaves the furnace. Called by the unit
   step (unit.js anUnitStep0); the drum, superheater and backpass stay in their own files. Joined right before engine/unit.js
   (order.list). The blocks below were moved here unchanged from unit.js (1.0.0-beta of main ae440be), so the numbers of the plant do
   not change with this move; the dead bed laws (AN_BED / anBedSS, the start-up exponent kBedSU, tauBc and uaW of AN_UNIT: no reader
   since beta.256, rule-0 list 2026-11-24 item 5) are deleted.
   Rule 0 (RULES.md 3.12): physics from first principles and the design data only; the open fits of this file are on
   docs/audit/rule0-fit-list-2026-11-24.md item 2 (bed inventory anchor); item 1 (kKL 9.2) is CLOSED: the Johnsson & Leckner law per size
   class of the equilibrium bed (AN_BB jl, anBedPsd, Phase 11 2026-11-29). */
/* FIFA1079 (hot PA to the grate plenum) over FIFA1071 (the PA fan flow). Phase 11 AOI 2026-11-28: DESIGN-SRC
   the FHI mass balance at 100 % BMCR, PA sheet (YUA read, /mnt/project-files/aoi-design-reads-2026-11-28.md): PAF outlet 388 t/h, of it
   325 to the grate plenum (4 x 81.25), 27 to the coal pipes, 3 cold to the feeder seals, 33 lost in the air heater. The loop seals and
   cyclones are on the FA blowers (not PA). */
const AN_PA_FURN = 325 / 388;
/* 3.2.3 plan b5 (fuel): coal that does not burn stays in the bed (the cyclone sends the fines back) and burns when the bed is hot
   enough (U.cbed, below). 3.2.4-beta.21 tried a char split with a guessed burnout time and dropped it (PIC-COBM swing to an MFT at 75 MW);
   step 4 below puts it back with the burnout time from the design coal size. */
/* Phase 11 AOI step 4 (rank 4b, docs/audit/kkl-bed-storage-derivation.md (A)): THE CHAR IN THE BED. Coal burns in two steps: the
   volatiles leave and burn in seconds, the char (fixed carbon) burns over minutes and is a store of fuel in the bed. U.cbed holds that
   store (t of coal-equivalent: char of the hot bed + coal fed into a bed too cold to burn it). Burnt coal Fb = bf F fV (volatiles, at
   once) + bf U.cbed / tauC (char). At steady Fb = F; the store at MCR is (1 - fV) F tauC / 3600 = 1.9 t of coal-equivalent = 0.9 t of fixed
   carbon (0.5 % of the bed, the low end of the 0.5 ~ 3 % of the CFB textbooks, as a diffusion-only time gives).
   fV 0.39: DESIGN-SRC coal crusher spec K1AU3-D2-0-102 R0 p4, VM 30.56 % / FC 28.67 % as received: the char carries 61 % of the LHV.
   tauC: CALC, diffusion-controlled burnout of a shrinking char particle (Basu, Combustion and Gasification in Fluidized Beds, ch. 4):
   tauC = rhoC d0^2 / (4 Sh D CO2 MC), d0 = the design d50 1.1 mm (DESIGN-SRC K1AU3-D2-0-102 R0 2-4-4, d50 0.7 ~ 1.5 mm; feeder sheet D1
   d50 0.7 ~ 1.5 mm), Sh: see anCharTau (velocity form, was 2 = still gas), D = 2.0e-5 (T / 298)^1.75 m2/s at the bed 850 C, CO2 = p / (R T) x the design exit O2 3.6 %
   (FHI P2S7 Fig 7), MC 0.012 kg/mol, rhoC 800 kg/m3 (textbook char of a 34 % moisture sub-bituminous coal). The kinetic resistance of
   the char is not added: no design char reactivity (NO-SOURCE on that term only; it could only make tauC longer).
   Replaces tau 60 s (NO-SOURCE, bounded by the PR-OPE-5002 6.4 batch firing): a batch fired at 400 ~ 450 C now burns its volatiles at
   once and its char over tauC, inside the "wait 5 min if a batch does not burn" of the procedure. */
const AN_CBED = { fV: 0.39, rhoC: 800, d0: 1.1e-3, emf: 0.45 };
/* the char burnout time at the bed temperature T (C) and the O2 the char sees (dry %, the furnace O2 of the mole balance): the
   diffusion law above, live. More air gives more O2 at the char and a faster burn: the fast answer of the fire to the air of the boiler
   master that a fixed time does not have. 3.6 % exit O2 at 850 C and U0: log-mean 9.8 %, Sh 6.5 = 14 s; floor 0.3 % O2 (a bed short of air keeps a store, it does not stop) */
function anCharTau(T, o2, ur) {
  const K = AN_CBED,
    Tk = (isFinite(T) ? Math.max(500, T) : 850) + 273.15,
    D = 2.0e-5 * Math.pow(Tk / 298, 1.75),
    /* Phase 12 AOI 2026-12-03: THE O2 THE CHAR SEES IS THE FURNACE MEAN, NOT THE EXIT. The char rides the solids up the whole furnace,
       from the air at the grid (20.9 %, dry air) to the exit O2. For a first-order consumption along a plug-flow riser the mean
       concentration is the log-mean of the two ends (Levenspiel, Chemical Reaction Engineering, plug flow; Basu, Combustion and
       Gasification in Fluidized Beds, ch. 4). The exit value alone made the char slow down too much on a small O2 dip (diagnostic
       2026-12-03: 90 MW hold swing grows on the exit O2, stays level on the log-mean). */
    xo = Math.max(0.3, isFinite(o2) ? o2 : 3.6),
    lm = xo < 20.85 ? (20.9 - xo) / Math.log(20.9 / xo) : xo,
    cO2 = (101325 / (8.314 * Tk)) * (lm / 100);
  /* Phase 12 AOI 2026-12-03: THE MASS TRANSFER TO THE CHAR FOLLOWS THE GAS VELOCITY. A 1.1 mm char in a fluidized bed is not a
     particle in still gas (Sh 2): Sh = 2 emf + 0.69 (Re / emf)^0.5 Sc^(1/3) (La Nauze and Jung, as given in Basu, Combustion and
     Gasification in Fluidized Beds, ch. 4), Re = U d0 / nu with the furnace gas velocity U = AN_BB.jl.U0 x uRel (the gas share of
     the bed balance, previous scan). emf 0.45 (textbook sand bed at minimum fluidization), nu = 0.314 kg/m3 and mu 4.4e-5 Pa s at
     860 C (the gas of AN_BB.jl.U0; mu textbook flue gas) = 1.4e-4 m2/s, nu ~ T^1.7 (mu ~ T^0.7, rho ~ 1 / T). More air burns the
     char faster at once: at 90 MW the pressure swing of the hold now dies out (diagnostic 2026-12-03, Pms 124.0 ~ 129.5 at the
     start, 125.9 ~ 127.1 at 50 min; Sh 2 kept the swing level). Before the first scan with a gas share: Sh of U0. */
  const u = AN_BB.jl.U0 * (isFinite(ur) && ur > 0 ? ur : 1),
    nu = 1.4e-4 * Math.pow(Tk / 1133.15, 1.7),
    sh = 2 * K.emf + 0.69 * Math.sqrt((u * K.d0) / nu / K.emf) * Math.cbrt(nu / D);
  return (K.rhoC * K.d0 * K.d0) / (4 * sh * D * cO2 * 0.012);
}
/* live Cold start 2026-11-14 (user: "Code ang gawin ... WALANG DAYAIN"): THE GAS THAT REACHES THE SUPERHEATER / REHEATER (Cold path).
   The furnace exit gas U.tgF comes from the bed heat balance (AN_BB below). It then crosses the refractory of the cyclone inlet ducts,
   the cyclones and their outlet ducts before the backpass (03-boiler; P2S4): inlet ducts 98.8 ~ 118.3 t + cyclones 373.7 ~ 450.2 t +
   outlet ducts 214.4 ~ 303.9 t (13-thermal-masses A6, K1AU3-C-0-007), centre 780 t x 1.0 kJ/kg K (textbook refractory) = 780 MJ/K,
   one lump the gas heats or cools on its way. The gas leaves the cyclones at the lining temperature (exchange effectiveness 1:
   was NO-SOURCE: history, Phase 14 batch 9 replaced it by the lining film of anFgHA). Flue gas cp 1.15 kJ/kg K (textbook), coal ash 6.82 % (T3).
   live Cold start 2026-11-14 (beta.243, MS 439 C and RH 381 C flat from 45 to 70 MW, cyclone outlet 544 C under a furnace of 800 C):
   one 780 t lump with effectiveness 1 made the gas leave at the temperature of the WHOLE lining, so the backpass saw the lining that
   heats in tens of hours. A refractory heats from its hot face and conducts inward (textbook, semi-infinite wall: about 75 mm in 1 h
   at 5e-7 m2/s), and the gas only touches the hot face through its film. Two layers:
   - lining area A 1,200 m2: two cyclones ID 7.89 m x about 24.5 m high (03-boiler, P2S4 p2-4-10: cylinder, cone and roof about 520 m2
     each, CALC) + outlet ducts (about 160 m2, ASSUMED: duct size not in the docs).
   - gas film (YUI 2026-12-19, was a fixed h 0.1 kW/m2 K, hA 120 kW/K, NO-SOURCE): convection + radiation of the gas to the hot face,
     the same law as the upper furnace walls (anBbUag, AN_BB hcUp / fwUp): h = hcUp + fwUp x eps(tg, lCy) x sigma x (Tg^4 - Tf^4) /
     (tg - tf), eps = the WSGG emissivity of the CO2 + H2O gas (hx.js anHxEps) at the beam length of a cyclone lCy = 3.6 V / A =
     0.9 x 7.89 m = 7.1 m (refractory ID 7,890, P2S4). With no radiation term (cold gas) h = hcUp. anFgHA below.
   - hot face layer 50 mm (the depth that follows the gas within about an hour): 1,200 m2 x 0.05 m x 2.3 t/m3 x 1.0 kJ/kg K = 138 MJ/K;
     the back of the lining = the rest of the 780 MJ/K (642 MJ/K).
   - face to back: fireclay k 1.2 W/m K (textbook) over 0.15 m between the layer centres: 1.2 x 1,200 / 0.15 = 9.6 kW/K.
   Lining fully soaked: the gas leaves at the furnace exit temperature.
   KANA 2026-12-25 (coordinator: in the Warm hold the cyclone outlet read 846.9 -> 851.8 C over 9.5 plant hours while the bed fell
   645 -> 284 C with the fans stopped; the lining had no path for its heat once the gas stopped, so the hot face only soaked into the
   back and the 535 C hold of the HP bypass, M.3103 / M.0708, never released). Two paths were missing:
   - casing loss uaCs, back of the lining -> ambient through the layers of the cyclone cylinder (C-0-007 04.01 A5, YUA layer read
     2026-11-29): SDB 60 dense brick + ASTM C155 Group 23 insulating brick + 75 mm calcium silicate = 305 mm (shell ID 8,500, lining
     ID 7,890). The split of the 230 mm of brick is not printed: one standard 114 mm brick each (ASSUMED, the 9 inch series). k:
     dense 60 % alumina brick 1.3 W/m K, Group 23 insulating fire brick 0.17 W/m K at 500 C mean, calcium silicate ASTM C533 Type I
     0.10 W/m K at 260 C mean (PUBLIC: maker data sheets / the ASTM limits); shell to air 10 W/m2 K (TEXTBOOK, natural convection +
     radiation of a casing near 60 C). R = 0.115 / 1.3 + 0.115 / 0.17 + 0.075 / 0.10 + 1 / 10 = 1.61 m2 K/W -> 0.62 W/m2 K x
     1,200 m2 = 0.75 kW/K (DERIVED). At 150 MW about 0.6 MW (0.2 % of the fuel heat), the gas into the backpass about 3 K cooler.
   - exchange with the furnace through the inlet duct when the draft stops: the cyclone gas is lighter than the furnace gas, so a
     two-way buoyant flow runs through the inlet opening (doorway exchange flow, textbook: Q = Cd / 3 x W x sqrt(g' H^3), g' = g x
     drho / rho mean, Cd 0.6; Linden 1999, The fluid mechanics of natural ventilation). The opening: height hIn = 0.5 x D = 3.95 m
     (Stairmand high efficiency proportion, TEXTBOOK) and area at the cyclone inlet velocity 25 m/s (TEXTBOOK, CFB cyclones 20 ~ 30
     m/s, Basu, Circulating Fluidized Bed Boilers) on the design gas about 680 T/H at 880 C (0.31 kg/m3): 307 m3/s each -> 12.3 m2,
     width wIn = 3.1 m (DERIVED; the duct size is not in the docs). The exchange takes the place of the forced gas only when it is the
     larger flow (max of the two capacities), so with the draft on nothing changes (exchange 10 ~ 15 kW/K, purge air 48, 150 MW 200).
     The gas that goes back to the furnace gives its heat to the bed lump (unit.js U.qCx).
   - the outlet thermocouples TT-FG1095 / 1096 read a sheath in the gas inside the lined outlet duct: its own balance of convection
     from the gas and radiation from the lining, Ttc = (hc x gas + hr x lining) / (hc + hr). hc: Whitaker cylinder law (TEXTBOOK)
     for an 8 mm sheath (TEXTBOOK size of a sheathed thermocouple; the well size is not in the docs) in flue gas at 850 C (nu 1.4e-4
     m2/s as AN_BB jl, k 0.075 W/m K, Pr 0.7) at 20 m/s (ASSUMED outlet duct velocity; its size is not in the docs): Re 1,143, Nu 17.4,
     hc 163 W/m2 K, scaled as Re^0.5 with the forced gas against the 150 MW gas capacity 230 kW/K (the app's st150), never under
     10 W/m2 K (natural convection, TEXTBOOK). hr = 4 x eps x sigma x T^3 with an oxidised sheath eps 0.8 (TEXTBOOK) at 1,120 K = 255
     W/m2 K. With the draft stopped the sheath reads the lining it sees (hot face), not the exchange gas. At 150 MW the gas is the
     lining + the coal heat released in the cyclones (AN_PC, about 44 K on the gas only), so the sheath reads about 26 K under the gas.
   The seal pot lining (AN_SP below) has the same no-loss form; it is AOI's and is not on the path of the hold, so it is not changed here. */
const AN_FG = {
  cpG: 1.15,
  ash: 0.0682,
  mCy: 780e3,
  aCy: 1200 /* m2, lining area (above) */,
  lCy: 7.1 /* m, beam length (above) */,
  mF: 138e3,
  mB: 642e3,
  kAB: 9.6,
  uaCs: 0.75 /* kW/K, back of the lining to the ambient (above) */,
  hIn: 3.95 /* m, inlet opening height (above) */,
  wIn: 3.1 /* m, inlet opening width (above) */,
  cdIn: 0.6 /* doorway discharge coefficient (above) */,
  nCy: 2,
  tcHc: 163 /* W/m2 K, thermocouple sheath convection at the design gas (below) */,
  tcHr: 255 /* W/m2 K, thermocouple sheath radiation to the lining (below) */,
  tcHn: 10 /* W/m2 K, natural convection floor (below) */,
  gcp0: 230 /* kW/K, the gas capacity at 150 MW (below) */
};
/* the buoyant exchange through the inlet openings of the two cyclones, kW/K of gas capacity: cyclone gas tc, furnace gas tf (C) */
function anFgExC(tc, tf) {
  const K = AN_FG;
  if (!isFinite(tc) || !isFinite(tf)) return 0;
  const r1 = 352.9 / (tc + 273.15),
    r2 = 352.9 / (tf + 273.15) /* kg/m3, flue gas at 1 atm (M 29: 1.293 x 273.15) */,
    rm = (r1 + r2) / 2,
    q = (K.cdIn / 3) * K.wIn * Math.sqrt((9.81 * Math.abs(r1 - r2) * K.hIn ** 3) / rm); /* m3/s each way, one opening */
  return K.nCy * rm * q * K.cpG;
}
/* the cyclone lining, one scan (unit.js anHxRun): the gas that crosses it, the hot face U.Tcy, the back U.TcyB; returns the gas into
   the backpass. The gas the hot face meets is the forced gas (gcp, kW/K) or, when the draft stops, the buoyant exchange with the
   furnace through the inlet openings, whichever is the larger; the exchange share goes back to the furnace (U.qCx, kW, the bed balance
   takes it the next scan). The back loses heat through the casing (U.qCs, kW). With the draft on (gcp over the exchange) this is the
   law of before plus the casing loss */
function anFgStep(U, dt, tgF, gcp) {
  if (!isFinite(U.Tcy)) U.Tcy = tgF;
  if (!isFinite(U.TcyB)) U.TcyB = U.Tcy;
  const K = AN_FG,
    cG = Math.max(gcp, anFgExC(U.Tcy, tgF)) /* kW/K, gas capacity at the hot face */,
    tAmb = isFinite(U.Tamb) ? U.Tamb : 30;
  const eCy = cG > 0.01 ? 1 - Math.exp(-anFgHA(tgF, U.Tcy) / cG) : 1,
    qCy = cG * eCy * (tgF - U.Tcy) /* kW, gas to the hot face */,
    qCyB = K.kAB * (U.Tcy - U.TcyB) /* kW, hot face to the back */,
    qCs = K.uaCs * (U.TcyB - tAmb); /* kW, back to the ambient through the casing */
  U.Tcy += ((qCy - qCyB) * dt) / K.mF;
  U.TcyB += ((qCyB - qCs) * dt) / K.mB;
  U.qCx = cG > gcp ? ((cG - gcp) * -qCy) / cG : 0;
  U.qCs = qCs;
  /* + the coal heat released in the cyclones (AN_PC, set by the bed balance) */
  const tG = cG > 0.01 ? tgF - qCy / cG + (gcp > 0.01 && U.qPc > 0 ? U.qPc / gcp : 0) : U.Tcy,
    hc = Math.max(K.tcHn, K.tcHc * Math.sqrt(Math.max(0, gcp) / K.gcp0));
  U.tcCy = (hc * tG + K.tcHr * U.Tcy) / (hc + K.tcHr) /* C, the outlet thermocouple sheath: the gas and the lining it sees */;
  return tG;
}
/* gas film conductance kW/K of the cyclone lining: gas tg to the hot face tf (C) */
function anFgHA(tg, tf) {
  const K = AN_FG,
    B = AN_BB,
    K1 = tg + 273.15,
    K2 = tf + 273.15;
  if (!(tg > 200) || !isFinite(tf) || typeof anHxEps !== 'function') return K.aCy * B.hcUp;
  const r = Math.abs(tg - tf) > 1 ? (K1 ** 4 - K2 ** 4) / (tg - tf) : 4 * ((K1 + K2) / 2) ** 3;
  return K.aCy * (B.hcUp + B.fwUp * anHxEps(tg, K.lCy) * 5.67e-11 * r);
}
/* live Cold start 2026-11-14 (user: "WALANG DAYAIN", no curve fits): THE BED HEAT BALANCE of the Cold path. Before, the bed went first NO-FIT-OK: history, the old law is deleted
   order to a law fitted on the plant trend (start-up exponent kBedSU 0.168 and the AN_BED table; NO-FIT-OK: history, deleted), and the water walls took
   min(firing line, uaW x (bed - water)): a patch. Now one lump of the lower furnace (bed solids + the refractory of the lower furnace)
   takes the fuel heat and gives it to the gas that crosses it and to the water walls:
     Cb dTb/dt = fuel heat - air x cp x (Tb - air in) - fuel gas x cp x (Tb - ambient) - wall heat (solids + lower refractory walls)
   - fuel heat: coal burnt x LHV 3,662 kcal/kg (T3) + oil x the diesel LHV 10,221 kcal/kg = 42.79 MJ/kg (burner O&M
     1612 13-4-099 Vol. A, A 1.3 Fuel: light diesel oil; YUI PC read 2026-12-19; was 42.7 textbook). Check: 42.79 / 15.33 = 2.79 t of
     coal per t of oil, against the plant figure 2.55 (PR-OPE-5002).
   - air in: PA / SA at the hot air temperatures of the air heater model (boiler.js anAphStep), FA at the ambient; air cp 1.005
     kJ/kg K (textbook). All the air crosses the bed zone (PA grate, SA nozzles of the lower furnace, FA through the seal pots; P2S4).
   - Cb: bed solids (U.bedI, t, the bed inventory model) x cp of quartz at the bed temperature (anBedCp below; was 0.84 kJ/kg K, the
     room value) + the lower furnace refractory 191.1 ~
     218.2 t, centre 204.65 t x 1.0 kJ/kg K (13-thermal-masses A6, textbook refractory).
   - wall heat by the circulating solids: (ua0 - uag) x phi x (Tb - water). ua0 = the design wall conductance uaW 0.976 T/H per K
     (AN_UNIT, CALC from the design heat balance) x 554 kW per T/H (the unit of Cw / Qs) = 541 kW/K. phi = the solids that the gas
     carries up the furnace relative to full load = bed inventory share x (gas velocity share)^2: the entrainment rises with the
     gas velocity (P2S6, qualitative; P2S4: the solids density falls up the furnace). 3.2.3-beta.269 (Jennie, history: replaced at 1.0.0-beta.282 by anBbPhiV; nU and the old-save migration removed
     Phase 11 gate 2026-12-05): the exponent nU 3.5 was set
     by the plant DCS trend (NO-FIT-OK: history, the value is gone), scenario 1 (14-plant-trends): bed TIFG1090 flat 952 ~ 962 C from 150 to 90 MW with PA + SA 610 -> 505 T/H.
     With 2 (was NO-SOURCE, history) the model bed fell 828 -> 775 C at 90 MW and coal / pressure swung 48 ~ 56.5 T/H, 121.1 ~ 123.4 kg/cm2 every
     ~18 min; with 3.5 the bed is 816 C, coal 53.0 ~ 54.6 T/H (plant 55.4), pressure 122.1 ~ 122.4, O2 9.1 % (plant 9.1). The
     circulation rate itself is not in the documents (03-boiler). The gas
     velocity share = total air / anchor air x (Tb + 273) / (Tb0 + 273) (the gas expands with its temperature).
   - wall heat through the refractory of the lower furnace: 25 mm refractory over the tubes (13-thermal-masses), k 1.5 W/m K
     (textbook castable) = 60 W/m2 K, in series with a dense bed film 300 W/m2 K (textbook) = 50 W/m2 K, over the lower walls 46.38 m
     perimeter x 7.75 m = 359 m2 (T2, P2S4) = 18 kW/K.
   - upper furnace, gas alone: the gas leaves the bed at Tb and gives heat to the bare upper walls (1,199 m2, 46.38 x 25.85 m) with
     uag = WSGG gas radiation + convection 10 W/m2 K (anBbUag, AN_BB; was 27 W/m2 K fixed = 32 kW/K, NO-SOURCE); the gas cools
     exponentially along the walls: q = gas x cp x (Tb - water) x (1 - e^(-uag / (gas x cp))). The circulating solids hold the gas at
     the bed temperature in the share phi (capped 1).
   Steady check at the anchor (coal 87.5 T/H, air 593 T/H, hot air about 285 C, drum 145 kg/cm2): bed about 820 C, steam about
   470 T/H, against the design 850 C (FHI design data) and 476 T/H: not fitted, the result of the balance. */
/* Phase 11 AOI 2026-11-28 (user "FULL FORCE", the backpass gas of KANA's hx check): POST-COMBUSTION IN THE CYCLONES. Part of the coal
   leaves the furnace still burning (fine char carried up past the dense bed, the CO and volatiles that meet the secondary air at the top)
   and gives its heat in the cyclones (refractory lined, no tubes) to the gas on its way to the backpass (Basu, Circulating Fluidized Bed
   Boilers, the cyclone temperature rise). Its size is DERIVED from the FHI Tab 3 heat balance at MCR (first principles, no plant data):
   the backpass absorbs SH 110.8 + RH 43.0 + eco 36.2 MW less the furnace share = 127.5 MW from the design gas 188.45 kg/s cooled to
   the air heater inlet 322 C (Tab 3), which needs the gas at 882 C into the backpass; the gas leaves the furnace at the design 840 C
   (FHI Fig 8 furnace at 100 % MCR, the exit tgF of the bed balance), so 188.45 x (hFg(882) - hFg(840)) = 188.45 x 53.0 kJ/kg = 9.99 MW
   must be released after the furnace exit: 9.99 / (89 T/H x lhvC 4,259 kW per T/H x (1 - fUC) = 366.9 MW) = 2.72 % of the coal
   heat released. Phase 11 AOI 2026-11-29: the gas was 184.2 kg/s, an app CALC (Tab 2 fuel at 20 % excess air, hx.js), which gave
   894 C and 3.43 %; the printed design gas is DESIGN-SRC K1AU3-D2-0-003 Rev A p.5/7 (ID fan sheet 1-3-3-6, MCR): gas leaving GAH
   678,430 kg/h = 188.45 kg/s, before the air leak to the gas (MEI mei-fig12-air-gas-2026-11-29.md; furnace air 354.5 PA + 216.86 SA
   + 22.8 FA = 594.2 t/h, Fig 12 596). hFg = 1.08 T + 0.0001065 T^2 kJ/kg (unit.js bed balance). First CALC: KANA
   /mnt/project-files/phase11/kana-sh-rh-outlet-2026-11-28.md. ASSUMPTION: the same share at every load (one design point, no
   document gives the cyclone heat release, YUA 2026-11-28); judged only by the full 45 - 150 MW sweep, and a part-load miss is fixed
   in the physics form (char burnout against residence time / temperature), never by a share per load. It is the same coal: this share leaves the bed balance and goes to the cyclone gas (anHxRun). */
const AN_PC = { f: 0.0272 /* DERIVED: FHI P2S7 Tab 3 heat balance at MCR on the D2-003 design gas, see above */ };
/* Phase 11 AOI 2026-11-29 (phase thread, MEI mei-refractory-mass-geometry item 3): THE SEAL POTS, STANDPIPES AND RETURN LEGS. Their
   lining holds the circulating solids on the way from the cyclones back to the bed; the model had no lump for them. A slow store in
   parallel with the bed (unit.js bed balance), two layers like the cyclone lining (AN_FG); the casing loss of the back is below the
   derivation (KANA 2026-12-25; before, no loss term).
   - Volumes (READ, K1AU3-C-0-007 as-built, YUA yua-refractory-layers-c0007-2026-11-29.md): sheet 06.01 one seal pot with standpipe
     CAST 50 A 10.760 + CAST XL 110 T 17.690 + FLOW LF 50 A 1.760 m3; sheet 07.01 one return leg CAST 50 A 2.990 + CAST XL 110 T
     8.900 m3 + SDB 60 bricks + mortar 60 S 0.250 MT; two of each = 84.20 m3 castable; 13-thermal-masses A6 total 86.82 m3 (the
     bricks 2.62 m3). Lining 150 CAST 50 A hot face + 200 CAST XL 110 T = 350 mm (06.01 / 07.01 Detail E).
   - Hot-face area A = 84.20 / 0.35 = 241 m2 (CALC; geometry check: standpipe ID 1.45 x 5.075 m, seal pot box about 3.78 x 1.45 m
     obround x 7.225 m, return leg ID 1.015 x 7.33 m, two loops about 246 m2).
   - Hot face mF: CAST 50 A 27.50 m3 x 2.30 t/m3 (DESIGN-SRC: FHI training L05 Refractory p50-51, Calderys TDS CAST 50 A 2.35 dried /
     2.30 / 2.27) = 63.3 t + FLOW LF 50 A 3.52 m3 and the bricks 2.62 m3 at the same 2.30 (ASSUMED: their density is NOT IN DOCS,
     dense alumina class like CAST 50 A) = 14.1 t + mortar 0.5 t (printed MT) = 77.9 t.
   - Back mB: CAST XL 110 T 53.18 m3, density NOT IN DOCS. Bracket from the A6 total 107.9 ~ 173.6 t less the hot face 77.9 t =
     30.0 ~ 95.7 t (0.56 ~ 1.80 t/m3); the centre 62.9 t is used (as mCy uses the A6 centre).
   - cp, hot face: 1.21 kJ/kg K at 850 C (DERIVED 12-23 YUI: no cp in any refractory doc, so it is the oxide sum (Neumann-Kopp) of the
     CAST 50 A composition, Calderys TDS in FHI training L05 Refractory p50 (AOI PC read, project file phase14/pc-reads-2026-12-22/
     yui-batch-answers-2026-12-23.md 22): Al2O3 51.2, SiO2 44.5, CaO 1.5 % (Fe2O3 0.90 and the rest left out, the three normalised to
     100), each with its NIST Chemistry WebBook SRD 69 Shomate equation (Chase 1998, NIST-JANAF): corundum alpha 298-2327 K, quartz
     (alpha / beta at 847 K, as anBedCp), CaO 298-3200 K. It gives 0.76 at 25 C, 1.13 at 400, 1.16 at 600, 1.21 at 850, 1.23 at
     1000 C: the hot face runs near the solids (bed ~850 ~ 900 C at load), so 1.21 is taken as one constant (CALC). FLOW LF 50 A and the
     bricks take the same, as for their density. Was 1.0 (textbook room refractory).
     Back: 1.0 kJ/kg K (NO-SOURCE: no composition or cp of CAST XL 110 T in the docs, only CAST 50 A is in L05).
   - Solids to the hot-face centre: dense solids film 300 W/m2 K (textbook, the bed film of uaBR) in series with 75 mm of castable at
     k 1.5 W/m K (13-thermal-masses, the castable of uaBR): 1 / (1/300 + 0.075/1.5) = 18.75 W/m2 K x 241 = 4.52 kW/K; it acts only
     while the solids circulate (x min(1, phi), the share of the bed balance).
   - Hot-face centre to back centre: 175 mm at k 1.5 (NO-SOURCE: the k of CAST XL 110 T is NOT IN DOCS; an insulating castable conducts
     less, so this is the fastest the back can follow) = 8.57 W/m2 K x 241 = 2.07 kW/K.
   Time constants: hot face 77.9 t x 1.21 = 94.3 MJ/K / 4.52 = 5.8 h, back 62.9 / 2.07 = 8.4 h. Solids temperature = the bed U.Tb (the loop is closed
   through the bed: the heat the lining takes from the solids leaves the bed) */
/* KANA 2026-12-25 (AOI agreed, same form as AN_FG): the back had no loss, so after a trip the seal pot lining kept 878.7 C for 9 plant
   hours (Warm hold). Casing loss uaCs, back centre -> shell -> ambient: the outer 100 mm of the 200 mm CAST XL 110 T (06.01 / 07.01
   Detail E) at k 0.35 W/m K (TEXTBOOK insulating castable of its density class, 1.18 t/m3 from the bracket above; its TDS is not in the
   docs) = 0.286 m2 K/W, + shell to air 10 W/m2 K (TEXTBOOK, as AN_FG) = 0.386 m2 K/W -> 2.6 W/m2 K x 241 m2 = 0.62 kW/K (DERIVED).
   The CA-SI block of the 06.01 bill is 2 m2 per seal pot only and is left out. At 150 MW about 0.53 MW. */
const AN_SP = { mF: 77.9e3 * 1.21 /* kJ/K, cp CAST 50 A at 850 C, DERIVED above */, mB: 62.9e3, hA: 4.52, kAB: 2.07, uaCs: 0.62 /* kW/K, above */ };
const AN_BB = {
  lhvC: (3662 * 4.1868) / 3.6,
  /* 3.2.3-beta.271 (Jennie, physics audit 2026-11-15 MISSING item): the coal heat that never reaches the bed, gas or water: carbon
     left unburnt in the fly and bottom ash, ash heat, CO. FHI Tab 3: efficiency 90.9 % LHV at MCR. The model at 150 MW without it:
     input 83.5 T/H x 4,259 kW = 355.4 MW, stack 194.2 kg/s from 125 to 30 C = 20.3 MW (5.7 %), room loss kamb 0.6 MW (0.2 %):
     94.1 %, so these losses are 3.2 % of the LHV (CALC, the split between them is not in the documents). Coal per MW was 4 % under
     the plant (snapshot FIC-CM 87.0 T/H at 150 MW, model 83.5) */
  fUC: 0.032 /* NOT FROM A DOCUMENT (AOI 2026-12-24): a model-run CALC (the gap of the app's own balance to 90.9 %, beta.271 above), not a
    sourced loss. The documented unburnt carbon is 1.81 % (fly ash 14,950 kg/h x 4.66 % C, K1AU3-D2-0-017 RA 2.06 / D2-0-016 A6, at
    8,056 kcal/kg + fly ash heat); 1.43 % of FHI's 9.1 % losses has no printed breakdown. 1.81 % alone was judged and failed (efficiency
    about 1.4 points above FHI at every load): open item in docs/ACCEPTANCE.md, phase14/aoi-150mw-loss-list-2026-12-24.md */,
  lhvO: (10221 * 4.1868) / 3.6 /* burner O&M Vol. A, A 1.3 */,
  cpA: 1.005,
  cpS: 0.84 /* the room value of sand / ash, kJ/kg K: now only the base of the solids anchor cSol below (a duty CALC); the bed
               heat capacity of the balance is anBedCp(T) (Phase 11 AOI 2026-11-29) */,
  mRef: 204650,
  /* 1.0.0-beta.256 (JENNIE): the first CALC of the upper furnace suspension (was ua0w 289.3 kW/K, bed and exit both at 850 C) took its
     bed from a plant screen. Replaced by the design anchor of beta.348 below, with the same sinks (git history has the old working) */
  /* 1.0.0-beta.348 (JENNIE, D9 of user 2026-11-24 "GO DESIGN"): THE ANCHOR IS THE DESIGN, NOT THE PLANT. The design bed: P2S4 p2-4-8 850 ~ 900 C normal (above 900 C call FHI), the
     procedure holds 850 ~ 870 C (SU:10198); FHI P2S7 Fig 8 furnace average 840 C at 100 %. tbA = 860 C (the middle of the held band),
     furnace exit 840 C (Fig 8 at 100 %, was 850 FHI design data). Same CALC as beta.256, same sinks (upper walls 146.45 MW, SH panels
     62.5 MW, drum 338.5 C, flue gas 237 kW/K):
     - Cs = (146.45 + 62.5) MW / (860 - 840) K = 10,448 kW/K, less the gas 237: cSol 10,211 kW/K (12,156 kg/s of solids at 0.84 kJ/kg K =
       102 kg/m2 s over the 119 m2 grate: the top of the CFB range 10 ~ 100 kg/m2 s, Basu ch. 2; an isothermal furnace at MCR is what
       the design curve says, bed 860 and exit 840);
     - the profile (anBbSus) at these: Tu 849.9 C, Uw = 146.45 MW / (849.9 - 338.5) = 286.4 kW/K, gas radiation uag(849.9) 100.6 (WSGG):
       uaS 185.8 kW/K. Checked by anBbSus itself: tgF 840.0, walls 146.47, panels 62.51 MW (scratchpad d3solve.cjs, the app's laws).
     Phase 11 (AOI 2026-11-29): the same CALC on the zoned profile (anBbSus: no wall below xW, the panels from xP): same Cs 10,448 kW/K,
     same duties (walls 146.45, panels 62.52 MW), drum 338.5 C, panel metals 412.7 / 465.8 C: wall zone mean TuW 851.4 C, uag(851.4)
     100.8, uaS 184.7 kW/K; panel zone mean TuP 846.6 C (tuA below), uaP 76.7 each (AN_HX); tgF 840.0 (CALC, AOI container
     /tmp/claude-0/sol/anc.cjs, the app's laws in a vm; energy check Cs (Tb - tgF) - walls - panels = 0) */
  tbA: 860,
  /* Phase 14 AOI 2026-12-25 (Set C, coordinator): THE FITTED PANEL ANCHOR IS OUT. cSol / uaS above and AN_HX uaP were set so that the
     SH panels take 62.5 MW at 150 MW, a number fitted (beta.262) to the FHI Fig 10 spray, and the walls took the whole evaporating duty
     although the furnace holds 6 evaporator panels (K1AU3E-201, K1AU3-B-0-005 p.11 as built; AOI PC read phase14/pc-reads-2026-12-25/
     aoi-evaporator-panel-read-2026-12-25.md): 6 panels x 2 faces x 2.4638 m x 14.318 m mean exposed = 423 m2 projected, the same counting
     rule as the SH panels 973.9 m2 (aPan). Now ONE solids level for all three furnace surfaces:
     - hS (kW/m2 K at phi 1): the solids part of h ~ rho^0.5 (Basu & Nag h = 40 rho^0.5, published scatter ~2x), the same per m2 on the
       upper walls 1,199 m2, the evaporator panels 423 m2 and the SH panels 973.9 m2, each on the mean density of its own height
       (anBbMeanH). DESIGN-BALANCE LEVEL on a published law: walls + evaporator panels + SH panels = the FHI design balance at MCR
       149.1 + 72.8 = 221.9 MW (evaporating 158.4 less the refractory 9.3; SH panels 72.8 from Tab 3-1 with HB reheat 400,944 and the
       damper / AH gas flows, phase14/pc-reads-2026-12-22/aoi-fhi-mcr-duties-temps-read-2026-12-24.md) at the design bed 860 C and exit
       840 C (Fig 8), drum 338.5 C, panel metals 412.7 / 465.8 C (the sinks of the old anchor). The split between the three surfaces is
       NOT pinned: only the total is. CALC (anBbSus and anBbPanF themselves in a vm, phase14/aoi-setC-hs-check-2026-12-25.cjs): hS 0.0998 kW/m2 K at phi 1
       (= 40 rho^0.5 at rho 6.2 kg/m3, inside Basu's range); the model then gives SH panels 69.0 MW at MCR (tgF 840.0) against the design 72.8
       (-5 %, an open miss, not a pass) and walls + evaporator panels 152.9.
     - cSol: the solids heat flow of the same balance, Cs = 221.9 MW / (860 - 840) K = 11,095 kW/K less the gas 237: 10,858 kW/K. */
  cSol: 221.9e3 / (860 - 840) - 237,
  hS: 0.0998 /* kW/m2 K at phi 1, see above */,
  aEv: 423 /* m2, the 6 evaporator panels, see above */,
  get uaS() { return this.hS * this.aUp; } /* kW/K, the walls' solids part at phi 1 (was 184.7, the fitted anchor) */,
  uaL: 18,
  uaBR: 30.8 /* kW/K, bed -> refractory centre (beta.263, see the bed balance) */,
  uaRW: 43.1 /* kW/K, refractory centre -> water */,
  /* 1.0.0-beta (JENNIE, heat balance study 2026-11-21): the upper furnace gas to the bare upper walls is gas radiation + convection,
     no longer the fixed 32 kW/K (was NO-SOURCE). Radiation: WSGG emissivity of the CO2 + H2O gas (hx.js anHxEps, the same model as the
     backpass) at the beam length 3.6 V / A of the upper furnace (T2: 15.507 x 7.684 m grate, 25.85 m upper walls) = 7.7 m, gray wall
     factor (1 + 0.8) / 2 = 0.9 (Hottel, oxidised steel 0.8, textbook), area 46.38 x 25.85 = 1,199 m2 (T2), convection 10 W/m2 K
     (textbook). At bed 830 C, drum 322 C: eps 0.51, h 70 + 10 W/m2 K = 96 kW/K. Phase 14 (YUI 2026-12-18): the cold gas too (was the fixed
     uag 32 kW/K below 200 C, from the 27 W/m2 K of the head): anBbUag below */
  aUp: 1199 /* m2, upper furnace walls (T2) */,
  lUp: 7.7 /* m, beam length 3.6 V / A */,
  fwUp: 0.9 /* gray wall factor */,
  hcUp: 0.01 /* kW/m2 K, convection (textbook) */,
  kW: 554,
  /* History (Rule 0 list 2026-11-24 item 1, CLOSED 2026-11-29): from beta.282 to 2026-11-29 the solids share was e^(-kKL (1 / uRel - 1)),
     kKL 9.2, a fitted value with no design source that contradicted FHI Fig 9. The design single-size J&L
     law left the 150 MW pressure loop growing; the per-class bed below holds it steady, so kKL and its settle blend are deleted. The
     suspension coefficient still grows with the square root of its density (Basu & Nag, h = 40 rho^0.5; walls uaS, panels uaP x
     phi^0.5, solids cSol x phi; at phi 1 nothing changes) */
  /* Phase 11 2026-11-29 (phase thread; AOI / KANA law, /mnt/project-files/phase11/blocker-a-bed-law-2026-11-29.md): THE SOLIDS LAW IS
     JOHNSSON & LECKNER (1995, Chem. Eng. Sci. 50, the transport zone of large CFB boilers), PER SIZE CLASS of the equilibrium bed.
     The solids density of class i above the bed falls as e^(-K h / (U - ut_i)); the share at the top against MCR is
     phi = f(U) / f(U0), f(V) = sum x_i e^(-K H / (V - ut_i)), x_i the mass share of class i in the loop (anBedPsd below).
     Why per class: one size (sand d50 0.20 mm) gives d ln phi / d ln U = 2.69 at MCR and the 150 MW pressure loop (PIC-COBM as drawn)
     swings and grows (15 min); the bed of the design feed (coal ash + limestone, below) gives 10.9 and the 150 MW hold is steady
     (headless 80 min, Pd 142.88 ~ 142.90). Constants: */
  jl: {
    K: 0.23 /* 1/m x m/s, Johnsson & Leckner 1995 (textbook correlation) */,
    H: 34.9 /* m, bed surface FL 7.6 (grate FL 6.4 + the FHI P2S7 Fig 9 bed DP 1630 mmH2O at ~1300 kg/m3) to the furnace top FL 42.527 (K1AU3C-201) */,
    U0: 4.92 /* m/s, MCR gas 184.2 kg/s (FHI P2S7 Tab 3) at 860 C (rho 0.314, M 29.2) over 15.5067 x 7.6835 = 119.1 m2 (FHI Tab 2): CALC */
  },
  /* 1.0.0-beta.286 (JENNIE, F3 of report 282: start-up save points S10 / S12 / S29): beta.282 gave the SH panels only the solids part
     (uaP x phi^0.5), so at the low air of a start-up (phi ~ 1e-4) they took no heat at all (S12: 0.0 ~ 0.4 MW, was 1.3 ~ 2.0; the panel
     outlet steam 156 C after 30 min, was 176) and the bed rose 40 C faster. The gas in the upper furnace radiates to the panels as it
     does to the walls (Uw = gas uag + solids uaS x phi^0.5 above). The panels take the same split: at the 150 MW anchor the walls have
     gas 106.9 of 264.5 kW/K (CALC above, Tu 892.3 C) = fgP 0.404. Panel factor = fgP x uag(Tu, metal) / uag(892.3, metal) +
     (1 - fgP) x phi^0.5 (anBbPanF): 1 at the anchor, the gas part follows the WSGG radiation of the gas temperature. Why the same split:
     the panels hang in the same suspension at the same temperatures as the upper walls, so they take the same coefficient per m2; their
     area is read from the anchor: 2 x uaP 65 = 130 kW/K / (264.5 / 1,199 m2) = 589 m2
     of wall-equivalent surface, of it gas 589 x 106.9 / 1,199 = 52.5 kW/K = 40.4 % (CALC). Check at start-up air (save S12, bed 500 C):
     WSGG gas at Tu 434 ~ 499 C to metal ~200 C gives 6.3 ~ 7.2 MW, a gray-gas hand check 0.3 x 5.67e-8 x (773^4 - 473^4) x 589 m2 = 3 MW, the same order (eps 0.3 assumed for the check only).
     Check against the drawing (FHI K1AU3C-201 "Vert. superheater arrangement", in K1AU3-B-0-003 as built): 14 rows across the furnace
     at 622.3 mm pitch, each row one #1 and one #2 panel, 609.6 mm deep, straight from FL 27,774 to FL 42,527 (14.75 m) = 28 x 2 sides
     x 0.6096 x 14.75 = 503 m2, plus the lower bent legs: the 589 m2 of the anchor (CALC). The lanes between the panels (gap 622.3 -
     50.8 = 571 mm, 1.8 x gap = 1.03 m beam, Hottel) take the gas share down by the same 0.83 at 700 ~ 892 C (view factor to the next
     panel 0.43, WSGG 0.31 vs 0.50 at 7.7 m), so the shading changes the size of fgP, already set by the anchor, not its part-load slope */
  /* 1.0.0-beta.290 (JENNIE, report 288 F1: at 90 MW MST 543 / RHT 540 held with sprays 6.6 + 6.5 T/H, plant 522 / 521 with the 2nd
     spray at 0; backpass deposits clean or full give MST 544 both: the extra heat is in these panels, upstream of the 1st spray).
     The gas share of the panels is no longer the wall split above. The gas between two panels is a lane, not the furnace: the lane
     beam is 1.8 x gap 571 mm = 1.03 m (Hottel, K1AU3C-201: 622.3 mm pitch, 50.8 mm tubes), and the WSGG emissivity there is 0.305
     against 0.504 at the furnace beam 7.7 m (hx.js anHxEps, 892 C). Panel faces from the drawing: 28 panels x 2 sides x 0.6096 m x
     (14.75 m straight + 3.126 m lower legs) = 610 m2 (CALC). Gas to the panels at the anchor (Tu 892.3 C, panel metal ~440 C, save
     "150 MW bed AUTO 2 coolers"): 610 m2 x (WSGG lane radiation 54.5 W/m2 K, gray wall factor 0.9 in it, + convection 10) = 39.4
     kW/K, of the anchor panel conductance 2 x uaP 65 = 130 kW/K: fgP 0.303 (CALC). beta.348 (D9): at the design anchor Tu 849.9 C the
     lane radiation is 51.4 W/m2 K and the panels 2 x 76.1 kW/K (hx.js uaP): fgP = 610 x (0.0514 + 0.01) / 152.2 = 0.246 (CALC). The solids take the rest (0.697 x phi^0.5), so the
     panels lose heat faster at part load than the walls do; at the anchor (phi 1) the panel heat is the same as before. Hand check at
     90 MW (Tu 850, phi 0.2): panel factor 0.65 -> 0.60, about 3 MW less to the SH. Was fgP 106.9 / 264.5 = 0.404 (beta.286, the wall
     split; the 17:35 note of report 286 said the lane changes only the size of fgP, not its part-load slope: wrong, the size IS the
     slope, because the solids part falls with phi^0.5 and the gas part does not) */
  /* Phase 14 AOI 2026-12-24 (as-built panel geometry, K1AU3-B-0-003 p.7 = K1AU3C-201 AS BUILT, K1AU3-B-0-001 p.16, AOI PC read
     phase14/aoi-sh-panel-layout-2026-12-24.md): 28 panels x 2 faces x 1.1907 m outside width (20 tubes 44.45 OD, pitch 60.3) x mean
     exposed height 14.605 m (front FL 27,874 ~ 41,596, rear FL 26,262 ~ 41,750) = 973.9 m2 projected (CALC; was 610 from a 609.6 mm
     width). Lane between rows 622.3 - 44.45 = 577.9 mm, panel depth 1.19 m: crossed strings, the share of a face that sees the two open
     lane ends (the furnace core, beam lUp) fOp = 2 (L + W - sqrt(L^2 + W^2)) / (2 L) = 0.374 (CALC); the rest sees the lane (beam lPan
     1.04 m = 1.8 x the 577.9 mm gap, the slab mean beam, CALC). fgP = the lane gas share at the design anchor: 973.9 x (0.0514 x 1.243 + 0.01) / 152.2, where
     1.243 = (0.374 eps(lUp) + 0.626 eps(1.04)) / eps(1.03), the old lane beam, at tuA 846.6 C (CALC, anHxEps). The anchor duty uaP (hx.js) is
     NOT changed here: the panel level at 150 MW stays the beta.262 anchor (open item, ACCEPTANCE) */
  fgP: (973.9 * (0.0514 * 1.243 + 0.01)) / 152.2,
  fOp: 0.374,
  aPan: 973.9 /* m2, see above */,
  lPan: 1.04 /* m, see above */,
  tuA: 846.6 /* the panel zone mean at the design anchor (Phase 11 zoned profile CALC, AN_BB uaS above; was 849.9 the whole-height mean, beta.348 D9) */,
  /* 1.0.0-beta.334 (JENNIE, whole boiler balance 2026-11-23, plant-study/15-boiler-balance-2026-11-23.md): THE SOLIDS DENSITY ALONG
     THE HEIGHT. The law of beta.282 (Kunii & Levenspiel) makes the density fall with the height as e^(-a h), a = c / U, and phi is its
     share at the furnace top. The walls and the panels gave both phi (the top), but they do not sit at the top: the upper walls run
     from the refractory top to the roof and the SH panels hang in the upper part only. Each now takes the mean density over its own
     height (anBbMeanH): at the anchor (phi 1) every mean is 1, nothing changes at 150 MW; at part load the walls keep more solids
     than the panels. Heights (sourced): grate FL +6,400 and refractory top FL +14,264.6 (thermal masses 01.01), SH panels FL 27,774 to
     42,527 = the furnace top (K1AU3C-201): H = 36.13 m, upper walls from x = 7.865 / 36.13 = 0.218, panels from 21.374 / 36.13 =
     0.592 (CALC). The solids that carry the heat up (Cs = gas + phi x cSol) stay the top flux. */
  xW: 0.218 /* upper walls start, share of the furnace height (CALC above) */,
  xP: 0.592 /* SH panels start (CALC above) */
};
/* 1.0.0-beta.334: the mean of the solids density share between the heights a and b (shares of H), phi = the share at the top:
   the density at x is phi^x of the anchor (e^(-k x), k = -ln phi) */
function anBbMeanH(phi, a, b) {
  const k = -Math.log(Math.max(1e-12, phi));
  return Math.abs(k) < 1e-6 ? 1 : (Math.exp(-k * a) - Math.exp(-k * b)) / (k * (b - a));
}
/* Phase 11 AOI 2026-11-29 (phase thread; MEI mei-storage-time-constants-2026-11-29.md): THE BED HEAT CAPACITY AT ITS TEMPERATURE.
   The bed is the FHI P2S7 Tab 3 silica sand + ash (the ash has no design cp, NO-SOURCE: quartz is taken for the whole bed). The cp was
   0.84 kJ/kg K, quartz near 100 C; at the 150 MW bed (~870 C) quartz is ~1.17, so the bed heat capacity of the balance was 28 % low.
   DESIGN-SRC (material property): NIST Chemistry WebBook SRD 69, silicon dioxide (quartz), Shomate equation (Chase 1998, NIST-JANAF 4th
   ed.), cp = A + B t + C t^2 + D t^3 + E / t^2 J/mol K, t = T(K) / 1000, M 60.0843 g/mol:
     alpha quartz 298 ~ 847 K: A -6.076591, B 251.6755, C -324.7964, D 168.5604, E 0.002548;
     beta quartz 847 ~ 1996 K: A 58.75, B 10.279, C -0.131384, D 0.025210, E 0.025601.
   CALC: 25 C 0.742, 500 C 1.203, 860 C 1.170 kJ/kg K. Below 298 K the 298 K value. The scan integrates m cp(T) dT, so the stored heat of
   anStoredE uses the same integral (anBedH, no latent heat at the alpha / beta change: the scan has none either). Steady states do not
   change (Cb is only in dTb/dt). */
const AN_QZ = { M: 60.0843, Tt: 847, a: [-6.076591, 251.6755, -324.7964, 168.5604, 0.002548], b: [58.75, 10.279, -0.131384, 0.02521, 0.025601] };
function anBedCp(T) {
  const K = Math.max(298, Math.min(1996, (isFinite(T) ? T : 25) + 273.15)),
    c = K < AN_QZ.Tt ? AN_QZ.a : AN_QZ.b,
    t = K / 1000;
  return (c[0] + c[1] * t + c[2] * t * t + c[3] * t * t * t + c[4] / (t * t)) / AN_QZ.M;
}
/* kJ/kg from 25 C: the integral of anBedCp (Shomate H: A t + B t^2 / 2 + C t^3 / 3 + D t^4 / 4 - E / t, kJ/mol) */
function anBedH(T) {
  const h = (c, K) => {
      const t = K / 1000;
      return c[0] * t + (c[1] * t * t) / 2 + (c[2] * t ** 3) / 3 + (c[3] * t ** 4) / 4 - c[4] / t;
    },
    K = Math.max(298, Math.min(1996, (isFinite(T) ? T : 25) + 273.15)),
    Q = AN_QZ;
  const kj = K < Q.Tt ? h(Q.a, K) - h(Q.a, 298.15) : h(Q.a, Q.Tt) - h(Q.a, 298.15) + h(Q.b, K) - h(Q.b, Q.Tt);
  return (kj * 1000) / Q.M;
}
/* gas radiation (WSGG) + convection of the upper furnace gas at tg to the walls at tw, kW/K (AN_BB above) */
function anBbUag(tg, tw) {
  const B = AN_BB;
  const K1 = tg + 273.15, K2 = tw + 273.15;
  if (!isFinite(K1) || !isFinite(K2)) return B.aUp * B.hcUp;
  if (tg > 200 && tg - tw > 1 && typeof anHxEps === 'function')
    return B.aUp * (B.hcUp + (B.fwUp * anHxEps(tg, B.lUp) * 5.67e-11 * (K1 ** 4 - K2 ** 4)) / (tg - tw));
  /* cold gas (200 C and below: the WSGG at its 200 C value, the lowest temperature this model takes it at) or a gas no hotter than the
     walls (purge of a hot furnace): the same radiation + convection, the radiation (T1^4 - T2^4) / (T1 - T2) taken as 4 Tm^3 when the
     two are within 1 C; no gas emissivity function = convection only */
  const e = typeof anHxEps === 'function' ? anHxEps(Math.max(200, tg), B.lUp) : 0,
    r = Math.abs(tg - tw) > 1 ? (K1 ** 4 - K2 ** 4) / (tg - tw) : 4 * ((K1 + K2) / 2) ** 3;
  return B.aUp * (B.hcUp + B.fwUp * e * 5.67e-11 * r);
}
/* THE EQUILIBRIUM BED BY SIZE (Phase 11 2026-11-29, phase thread; coordinator: "mass balance per size class -> equilibrium PSD -> J&L
   per class"). Kunii & Levenspiel (Fluidization Engineering 2nd ed., ch. 17) population balance at steady state, 160 log classes
   5 um ~ 12 mm, from the coarsest down: feed_i + shrink-in_i = (cyclone loss_i + bottom ash_i + shrink-out_i) x W_i.
   - Feed (DESIGN-SRC): coal ash 6.82 % x 89 T/H = 6.07 T/H (K1AU3-D2-0-017 RA 2.04) at the crushed coal size, d50 1.1 mm (0.7 ~ 1.5),
     99 % under 7.5 mm (6 ~ 9) (K1AU3-D2-0-102 p2, FHI P2S7 Tab 3) as Rosin-Rammler; limestone 12 T/H (FHI Tab 2 mole balance) x 0.59
     solids left after calcination (CaCO3 -> CaO / CaSO4, KANA kana-furnace-dp) at d50 0.4 mm (0.3 ~ 0.5, FHI Tab 3), the same spread.
     NOT IN DOCS: the coal ash size after burnout (taken = the coal size), the limestone spread, sand make-up (0).
   - Cyclone loss_i = (1 - eta_i) x the J&L top flux of class i per kg of it: c (U0 - ut_i) e^(-K H / (U0 - ut_i)), c = A rhoP (1 - eps)
     / W (dense bed voidage eps 0.55, textbook); eta_i = 1 / (1 + (d50c / d_i)^2), Lapple cut d50c = sqrt(9 mu Wi / (2 pi Ne vi rhoP)):
     inlet 1.985 x 6.392 m, cylinder 8.437, cone 9.748 (K1AU3-C-0-007 04.01 / 03.01, C-0-002), vi = MCR gas / 2 / rho / inlet -> 31.6 um.
   - Bottom ash: 20 % of the ash (L5-1 Sect 1), the same rate on every class (the coolers draw the mixed bed).
   - Shrink (attrition): one rate R m/s for all sizes, solved so that the loop holds W = 194.2 t (FHI P2S7 Fig 9 at MCR): 10.5 um/h.
   - Terminal velocity: Haider & Levenspiel 1989, gas 4.47e-5 Pa s, 0.314 kg/m3 at 860 C; particle 2650 kg/m3 (quartz, NOT IN DOCS).
   Result: x_i and ut_i of the classes that the gas can lift (ut < 1.25 U0). d ln phi / d ln U at MCR = 10.9 (10.5 ~ 13.6 over every
   doc band and NOT IN DOCS choice). Open (c): the bed is coarse (d50 1.45 mm) against FHI P2S4 p9 "bed 100-300 um"; a finer coal ash
   keeps 11.9 ~ 13.6. One calculation at load, no fitted number */
const AN_PSD = {
  coal: { F: 6.07, d50: 1.1e-3, d99: 7.5e-3 },
  lime: { F: 12 * 0.59, d50: 0.4e-3 },
  bot: 0.2, Wt: ((1092 + 15) * 15.507 * 7.684) / 1000 /* t, AN_BI t0 (Phase 14 AOI 2026-12-23, was 194.2 from Fig 9 with the nozzles in) */, rhoP: 2650, eps: 0.55, mu: 4.47e-5, rhoG: 0.314, gMcr: 184.2,
  cyc: { w: 1.985, h: 6.392, lb: 8.437, lc: 9.748 }, A: 15.5067 * 7.6835
};
function anBedPsd() {
  if (AN_PSD.out) return AN_PSD.out;
  const P = AN_PSD, J = AN_BB.jl, g = 9.81, N = 160,
    ut = d => {
      const ds = d * Math.cbrt((P.rhoG * (P.rhoP - P.rhoG) * g) / P.mu ** 2),
        us = 1 / (18 / ds ** 2 + 0.591 / Math.sqrt(ds));
      return us * Math.cbrt((P.mu * (P.rhoP - P.rhoG) * g) / P.rhoG ** 2);
    },
    n = Math.log(Math.log(100) / Math.log(2)) / Math.log(P.coal.d99 / P.coal.d50) /* Rosin-Rammler spread from d50 and d99 */,
    cdf = (d, d50) => 1 - Math.exp(-((d / (d50 / Math.log(2) ** (1 / n))) ** n)),
    e = Array.from({ length: N + 1 }, (_, i) => 5e-6 * (12e-3 / 5e-6) ** (i / N)),
    d = e.slice(1).map((x, i) => Math.sqrt(x * e[i])),
    C = P.cyc, Ne = (C.lb + C.lc / 2) / C.h, vi = P.gMcr / 2 / P.rhoG / (C.w * C.h),
    d50c = Math.sqrt((9 * P.mu * C.w) / (2 * Math.PI * Ne * vi * (P.rhoP - P.rhoG))),
    F = d.map((_, i) => ((P.coal.F * (cdf(e[i + 1], P.coal.d50) - cdf(e[i], P.coal.d50)) + P.lime.F * (cdf(e[i + 1], P.lime.d50) - cdf(e[i], P.lime.d50))) / 3.6)),
    U = d.map(ut), c = (P.A * P.rhoP * (1 - P.eps)) / (P.Wt * 1000),
    el = d.map((x, i) => (1 - 1 / (1 + (d50c / x) ** 2)) * c * Math.max(0, J.U0 - U[i]) * Math.exp((-J.K * J.H) / Math.max(J.U0 - U[i], 0.05))),
    dr = (P.bot * F.reduce((a, x) => a + x, 0)) / (P.Wt * 1000),
    solve = R => {
      const W = new Array(N).fill(0);
      let inflow = 0;
      for (let i = N - 1; i >= 0; i--) {
        const k = R / (e[i + 1] - e[i]);
        W[i] = (F[i] + inflow) / (el[i] + dr + k);
        inflow = W[i] * k * (e[i] / e[i + 1]) ** 3 /* the mass that shrinks into the next finer class; the rest leaves as fines */;
      }
      return W;
    };
  let lo = 1e-14, hi = 1e-6;
  for (let k = 0; k < 200; k++) {
    const R = Math.sqrt(lo * hi);
    solve(R).reduce((a, x) => a + x, 0) > P.Wt * 1000 ? (lo = R) : (hi = R);
  }
  const W = solve(Math.sqrt(lo * hi)), sw = W.reduce((a, x) => a + x, 0), ut_ = [], x_ = [];
  W.forEach((w, i) => { if (U[i] < 1.25 * J.U0) { ut_.push(U[i]); x_.push(w / sw); } });
  return (AN_PSD.out = { ut: ut_, x: x_, d50c, R: Math.sqrt(lo * hi) });
}
/* the circulating solids share phi at the top at the gas velocity share u (Johnsson & Leckner per size class, AN_BB jl and anBedPsd above;
   u capped 1.2 as before; a class slower than its terminal velocity stays in the bed) */
function anBbPhiV(u) {
  if (!(u > 0.05)) return 0;
  const J = AN_BB.jl, S = anBedPsd(), us = Math.min(1.2, u),
    f = V => S.ut.reduce((a, t, i) => a + S.x[i] * Math.exp((-J.K * J.H) / Math.max(V - t, 0.05)), 0),
    pj = f(J.U0 * us) / f(J.U0);
  return Math.max(0, pj);
}
/* beta.286: the share of the anchor conductance of an SH panel at the suspension tu, panel metal tm, solids share phi (AN_BB fgP) */
function anBbPanF(tu, tm, phi) {
  const B = AN_BB,
    /* beta.290: the gas of the lane between two panels (beam lPan), per m2 of panel face, kW/m2 K */
    hL = tg => {
      if (!(tg > 200) || !(tg - tm > 1) || typeof anHxEps !== 'function') return 0;
      const K1 = tg + 273.15, K2 = tm + 273.15;
      return B.hcUp + (B.fwUp * ((B.fOp || 0) * anHxEps(tg, B.lUp) + (1 - (B.fOp || 0)) * anHxEps(tg, B.lPan)) * 5.67e-11 * (K1 ** 4 - K2 ** 4)) / (tg - tm);
    },
    hs = B.hS;
  /* Set C (AOI 2026-12-25): the conductance of a panel is aPan / 2 x (lane gas hL + hS x the solids of its height); AN_HX uaP1 / uaP2 =
     aPan / 2 x hS, so this factor is hL / hS + the solids share (was the fgP split of the fitted 62.5 MW anchor) */
  return (isFinite(tu) ? hL(tu) / hs : 0) + Math.sqrt(anBbMeanH(phi, B.xP, 1));
}
/* the upper furnace suspension of the bed balance (unit step): exit tgF and mean Tu of the gas + circulating solids that leave the bed
   at Tb, with the walls (Uw, sink Tw) and the SH panels (Up, sink Tp); uag at the wall zone mean of the last scan (tu0).
   Phase 11 (AOI 2026-11-29, KANA's part-load spray excess): THE SINKS SIT AT THEIR OWN HEIGHTS. Before, the walls and the panels were
   spread over the whole height (one exponential, the panels on the whole-height mean Tu). The drawing puts them higher (AN_BB xW / xP,
   K1AU3C-201 and thermal masses 01.01): no upper wall below xW 0.218 (the refractory lower furnace is its own term, uaBR / uaRW),
   the walls from xW to the roof (Uw spread evenly over 1 - xW), the panels from xP 0.592 to the roof. So the profile has three zones
   (each exact, T -> its sink exponentially):
     0 ~ xW: no sink, T = Tb;  xW ~ xP: the walls only;  xP ~ 1: the walls + the panels;
   and the panels take the mean of THEIR zone (TuP), the gas radiation of the walls the mean of the wall zone (TuW). Cs (Tb - tgF) =
   walls + panels stays exact. At MCR the profile is nearly flat (phi 1: Cs is large), so nothing moves there (the anchor CALC on the
   same design duties, AN_BB uaS / AN_HX uaP); at part load phi is small, the gas cools along the height and the panel zone is colder
   than the whole-height mean (CALC at the 90 MW save point: 783 against 826 C), which is where the panel heat was too high. */
function anBbSus(Tb, Tw, gcp, phi, up, tu0) {
  const B = AN_BB,
    Uw = anBbUag(isFinite(tu0) ? tu0 : Tb, Tw) + Math.sqrt(anBbMeanH(phi, B.xW, 1)) * B.uaS /* beta.282: h ~ rho^0.5 (AN_BB); beta.334: over the walls' height */,
    Cs = gcp + phi * B.cSol,
    Ut = Uw + up.U + (B.aEv ? B.aEv * B.hS : 0);
  if (!(Cs > 0.01) || !(Ut > 0)) return { tgF: Tb, Tu: Tb, TuW: Tb, TuP: Tb, Uw, qW: 0, qP: 0 };
  const zone = (Tin, U, Ts) => {
      /* one zone: conductance U spread over it, sink Ts: its outlet and its mean */
      const N = U / Cs,
        e = Math.exp(-N);
      return N > 1e-9 ? { out: Ts + (Tin - Ts) * e, mean: Ts + ((Tin - Ts) * (1 - e)) / N } : { out: Tin, mean: Tin };
    },
    uw = Uw / (1 - B.xW) /* wall conductance per share of height */,
    zB = zone(Tb, uw * (B.xP - B.xW), Tw),
    /* Set C (AOI 2026-12-25): the 6 evaporator panels hang in the panel zone (bottom FL 27,332.5 = x 0.597, the SH panels' zone xP);
       gas as the walls per m2 (widely spaced panels see the furnace beam) + the solids level hS on their height; their heat goes to
       the drum circulation with the walls (qW) */
    Ue = B.aEv ? (B.aEv / B.aUp) * anBbUag(isFinite(tu0) ? tu0 : Tb, Tw) + B.aEv * B.hS * Math.sqrt(anBbMeanH(phi, B.xP, 1)) : 0,
    Uc = uw * (1 - B.xP) + Ue + up.U,
    Tsc = ((uw * (1 - B.xP) + Ue) * Tw + up.U * up.T) / Uc,
    zC = zone(zB.out, Uc, Tsc),
    qW = uw * (B.xP - B.xW) * (zB.mean - Tw) + (uw * (1 - B.xP) + Ue) * (zC.mean - Tw),
    qP = up.U * (zC.mean - up.T);
  return {
    tgF: zC.out,
    Tu: B.xW * Tb + (B.xP - B.xW) * zB.mean + (1 - B.xP) * zC.mean /* the whole-height mean */,
    TuW: ((B.xP - B.xW) * zB.mean + (1 - B.xP) * zC.mean) / (1 - B.xW) /* the wall zone mean */,
    TuP: zC.mean /* the panel zone mean */,
    Uw,
    qW,
    qP
  };
}
/* bed inventory (t of solids in the furnace). The overall furnace pressure drop is its weight on the grate: 15.51 x 7.68 m = 119 m2 (T2), so
   1 mmH2O = 1 kg/m2 = 0.119 t. Phase 11 (AOI, 2026-11-27, rule-0 list item 2 / D29): the full load inventory t0 is the DESIGN, FHI P2S7
   Fig 9 normal overall furnace DP 1630 mmH2O at 100 % MCR x 119.1 m2 = 194.2 t (DESIGN-SRC: FHI P2S7 Fig 9). It is also the set point the
   plant logic holds (DPICFG108 SV 1630, ABC-009A / B, bottom ash coolers in AUTO): the steady 150 MW of the model already sat at 194.5 t
   by that controller, so the old anchor (a plant reading 1465 mmH2O = 174.3 t, beta.265) put the solids share phi at 1.14 at full load,
   off the design anchor of the bed balance (AN_BB cSol / uaS, CALC at phi 1). Now phi = 1 at the design inventory. In: ash of the coal 6.82 % (T3), limestone less its CO2 (93.66 % CaCO3,
   T3: 0.59 stays), sand. Of the ash and limestone 20 % stays as bottom ash (ASH L5-1, scanned page, read with care), the rest leaves as fly ash.
   Out: the four screw coolers, 2 T/H at normal, 4 T/H at 5 rpm (BAC E130122B): 0.8 T/H per rpm. The fan flow that fluidizes: NO-SOURCE, full
   reading above 30 % of the anchor primary air. Initial charge at Cold 100 t (T9 p3). */
/* The loop: the cyclones catch the solids and the seal pots give them back while the fluidizing air blows. Below the FA blower flow low low of ABC-006
   (20 T/H) the seal pots stop passing: the solids stay in the cyclone legs and the bed empties, and they come back with the air. The rate is
   NO-SOURCE: the circulation rate is not in the documents. */
/* Phase 14 AOI 2026-12-23 (coordinator: like for like with Fig 9): THE DESIGN BED IS THE WEIGHT OVER THE GRATE, NOT THE WINDBOX DP. The
   overall DP taps (DPT-FG1081 / 1082) read from the windbox (GL+12600, under the grate GL+15600, E2-0-102 p.42), so Fig 9 (1630 at MCR)
   is nozzles + bed. The FHI fan specification D2-0-003 Rev A Ch. 1-3 gives both at MCR: furnace at the PA entry 1,092 mmH2O and the
   nozzles 550 (boiler.js AN_FD.pa); the furnace top is -15 (ID fan system, same doc), so the bed weighs 1,092 + 15 = 1,107 mmH2O and the
   windbox to the top reads 1,107 + 550 = 1,657 (Fig 9: 1630). Check over Fig 9, not an input: one bed weight + the nozzle law at the
   FHI Fig 12 PA (40 / 60 / 100 %: 245 / 236 / 354 T/H, linear between): with the 550 taken at the Fig 12 PA 354 at MCR, 1370 / 1351 /
   1416 / 1489 / 1528 / 1569 / 1657; at the D2-003 fan flow 387.62, 1327 / 1311 / 1365 / 1426 / 1458 / 1492 / 1566; Fig 9 1380 / 1380 /
   1440 / 1510 / 1550 / 1578 / 1630 at 40 / 60 / 70 / 80 / 85 / 90 / 100 % lies between the two, with the same shape (the flat 40 ~ 60 %
   is the PA held at minimum). Was dp0 1630 = t0 194.2 t: the nozzles were counted as bed */
const AN_BI = { dp0: 1092 + 15 /* mmH2O, the bed over the grate at MCR (D2-0-003, above) */, t0: ((1092 + 15) * 15.507 * 7.684) / 1000 /* t, 131.9: the bed x grate (T2) */, tCold: 100, kA: 0.0682, kL: 0.59, kB: 0.2, q: 0.8, faLL: 20, loop: 60 };
function anBedStep(U, dt, rpm, pa, fa) {
  const K = AN_BI;
  if (!isFinite(U.bedI)) U.bedI = U.cold ? K.tCold : K.t0;
  const sol = K.kA * (U.coalR || 1) * (isFinite(U.cbn) ? U.cbn : (U.Fc || 0) * (U.burn || 0)) + K.kL * (U.lmQ || 0);
  U.bedIn = K.kB * sol + (U.sdQ || 0);
  /* Phase 14 AOI 2026-12-25 (coordinator item 3: cold sand joined the bed at the bed temperature, heat from nothing): the solids that
     enter the bed COLD and stay in it: the sand (sand silo 770 ~ 777, no heater on the sand system in the documents read, so at the site
     ambient U.Tamb) and the bottom share kB of the coal ash (the ash comes with the coal at the ambient; the coal heating value is a
     25 C basis, FHI P2S7 Tab 2). The unit.js bed balance heats them to the bed (qSd, quartz enthalpy anBedH, the bed's own cp: the ash
     has no design cp). The limestone residue kB x kL x lmQ is not cold here: unit.js qLm already heats all the stone to the bed.
     The fly share of the coal ash (1 - kB) is not heated in the bed: it leaves with the gas and gives its heat back in the backpass;
     the gas side carries no solids, so that pair (heat taken, heat given) stays out together (fly ash sensible at the air heater
     outlet ~0.09 % of the fuel, FHI loss list, phase14/aoi-150mw-loss-list-2026-12-24.md). */
  U.bedInC = K.kB * K.kA * (U.coalR || 1) * (isFinite(U.cbn) ? U.cbn : (U.Fc || 0) * (U.burn || 0)) + (U.sdQ || 0);
  U.bedInL = K.kB * K.kL * (U.lmQ || 0);
  /* beta.21: the rest of the solids leaves the cyclones as fly ash (T/H), to the air heater hoppers and the ESP (boiler.js anAphStep) */
  U.flyA = (1 - K.kB) * sol;
  U.bedOut = K.q * rpm;
  U.bedI = Math.max(0, U.bedI + ((U.bedIn - U.bedOut) * dt) / 3600);
  /* the enthalpy the bed's mass flows carry across its boundary, kJ, summed (numbers only): cold solids in at the ambient, the
     limestone residue in at the bed (heated by qLm), the ash coolers out at the bed. A judge that corrects the efficiency with the
     change of the stored heat (anStoredE, which counts bedI x anBedH(Tb)) takes this off, so a filling or draining bed counts only the
     heat that really crossed the boundary (coordinator item 4, 2026-12-25) */
  if (typeof anBedH === 'function' && isFinite(U.Tb))
    U.bedHx = (U.bedHx || 0) + (((U.bedInC || 0) * anBedH(U.Tamb) + (U.bedInL || 0) * anBedH(U.Tb) - U.bedOut * anBedH(U.Tb)) / 3.6) * dt;
  /* the solids held in the cyclone legs (t) */
  U.bedLeg = U.bedLeg || 0;
  const mv = (K.loop * (pa > 106 ? 1 : 0) * dt) / 3600,
    seal = fa == null || fa >= K.faLL;
  U.bedSeal = seal ? 1 : 0;
  if (!seal) {
    const d = Math.min(mv, U.bedI);
    U.bedI -= d;
    U.bedLeg += d;
  } else {
    const d = Math.min(mv * 4, U.bedLeg);
    U.bedI += d;
    U.bedLeg -= d;
  }
  U.bedK = Math.max(0, Math.min(1, pa / 106)) * (U.bedI / K.t0);
  return U.bedK;
}
/* Phase 11 rank 3 (AOI, 2026-11-27, user "Go fix 11"): THE FLUE GAS MOLE BALANCE. The gas the furnace makes, mole by mole, from the
   fuel analysis, in place of the law O2 = 21 x (1 - air needed / air) (which takes the gas moles = the air moles) and the oil counted
   as 2.55 t of coal for its air (PR-OPE-5002 4.3.x is a HEAT ratio, not an air ratio).
   Coal as fired (DESIGN-SRC: FHI P2S7 Tab 2, performance coal): C 42.97, H 2.75, O 11.42, N 0.59, S 1.49, ash 6.82, moisture 33.96 %
   (sum 100.00). A wetter coal (anCoalWet: U.coalR holds r) keeps the dry analysis: combustibles x r, moisture 1 - r (1 - 0.3396).
   Diesel oil: C 86.4, H 12.7 % (TEXTBOOK TYPICAL, not a plant analysis: the diesel analysis is not in the plant documents. Penn State
   FSC 430 "Typical Analyses and Properties of Fuel Oils", No. 2 distillate column: C 86.4, H 12.7, S 0.4-0.7, O + N 0.2 %, sp. gr.
   0.8654, 141,000 Btu/US gal; https://personal.ems.psu.edu/~pisupati/fsc430/Combustion/FuelOil.html, read 2026-12-23. S and O + N are
   not carried (the oil burns only at start-up). Check, not a fit: the table's HHV 141,000 / 7.206 lb = 19,567 Btu/lb = 10,870 kcal/kg,
   less 9 x 0.127 kg water x 583 kcal/kg = LHV 10,204 kcal/kg against the plant burner O&M 1612 13-4-099 Vol. A A 1.3 LHV 10,221.)
   (Was C 86.5, H 13.5, an unsourced textbook pair.)
   Dry air: O2 20.95 %, M 28.965 (textbook). Limestone: CaCO3 93.66 % (DESIGN-SRC: FHI P2S7 Tab 3 p2) calcines to CaO + CO2; the S taken
   up (CaO + SO2 + 1/2 O2 -> CaSO4, share cap = 1 - U.soxF of anSoxStep) leaves the gas and takes its O2. A water wall leak (KANA, T/H)
   is steam in the gas.
   O2 of the analyzers: DRY basis. The design is self-consistent only on the dry basis: FHI P2S7 Fig 7 O2 against the Fig 12 air and
   Fig 13 coal gives, dry / wet: 40 % MCR 8.97 / 8.15 (Fig 7 8.8), 50 % 4.82 / 4.24 (4.6), 60 % 3.73 / 3.26 (3.6), 100 % 3.82 / 3.34
   (3.6); and Tab 3 "excess air 20 %" is dry 3.54 / wet 3.09 against Fig 7 3.6 (CALC, scratchpad fg.js). The data sheet of AT-FG1122 /
   1123 (in situ or extractive) is a PC read; until it is read the design basis is used. Short of air the O2 is 0 and airR > 1 (CO). */
const AN_FUEL = (() => {
  const c = { C: 0.4297, H: 0.0275, O: 0.1142, N: 0.0059, S: 0.0149, A: 0.0682, M: 0.3396 } /* DESIGN-SRC: FHI P2S7 Tab 2 */,
    o = { C: 0.864, H: 0.127 } /* diesel, TEXTBOOK TYPICAL No. 2 distillate (Penn State FSC 430 fuel oil table, see above) */,
    W = { C: 12.011, H2: 2.016, O2: 31.998, N2: 28.013, S: 32.06, H2O: 18.015, CO2: 44.009, SO2: 64.064, air: 28.965, CaCO3: 100.086, N2a: (28.965 - 0.2095 * 31.998) / 0.7905 /* atmospheric N2 with its argon, 28.16 */ },
    xO2 = 0.2095;
  /* O2 needed, kmol per kg of fuel */
  const nCoal = r => ({ C: (c.C * r) / W.C, H2: (c.H * r) / W.H2, S: (c.S * r) / W.S, O2: (c.O * r) / W.O2, N2: (c.N * r) / W.N2, W: (1 - r * (1 - c.M)) / W.H2O }),
    need = n => n.C + n.H2 / 2 + n.S - (n.O2 || 0),
    c1 = nCoal(1),
    o1 = { C: o.C / W.C, H2: o.H / W.H2, S: 0, O2: 0, N2: 0, W: 0 };
  return { c, o, W, xO2, nCoal, need, o1, afs: (need(c1) / xO2) * W.air /* 5.46 kg air per kg coal (CALC, Tab 2) */, afo: (need(o1) / xO2) * W.air /* 14.3 */ };
})();
/* the gas of the furnace, per hour: cb coal burnt T/H, r coal dry share (U.coalR), oil T/H, air T/H into the furnace (dry), lm limestone
   T/H, cap S taken up (share), stm steam of a wall leak T/H. Out: kmol/h of each gas, wet / dry total, O2 % wet and dry, mass T/H, the
   air needed T/H and airR = air needed / air given */
function anFgMol(cb, r, oil, air, lm, cap, stm) {
  const F = AN_FUEL,
    W = F.W,
    k = Math.max(0, cb) * 1000,
    q = Math.max(0, oil) * 1000,
    nc = F.nCoal(isFinite(r) && r > 0 ? r : 1),
    nS = k * nc.S,
    cp = Math.max(0, Math.min(1, cap || 0)),
    o2n = k * F.need(nc) + q * F.need(F.o1) + (cp * nS) / 2 /* kmol/h of O2 the fuel and the sulphation take */,
    nA = (Math.max(0, air) * 1000) / W.air,
    n = {
      CO2: k * nc.C + q * F.o1.C + (Math.max(0, lm) * 1000 * 0.9366) / W.CaCO3 /* calcination, DESIGN-SRC: FHI P2S7 Tab 3 p2 */,
      H2O: k * (nc.H2 + nc.W) + q * F.o1.H2 + (Math.max(0, stm) * 1000) / W.H2O,
      SO2: nS * (1 - cp),
      N2: nA * (1 - F.xO2) + k * nc.N2 /* the air part at N2a (argon in it) */,
      O2: Math.max(0, nA * F.xO2 - o2n)
    },
    wet = n.CO2 + n.H2O + n.SO2 + n.N2 + n.O2,
    dry = wet - n.H2O,
    m = (n.CO2 * W.CO2 + n.H2O * W.H2O + n.SO2 * W.SO2 + nA * (1 - F.xO2) * W.N2a + k * nc.N2 * W.N2 + n.O2 * W.O2) / 1000;
  return {
    n,
    wet,
    dry,
    o2w: wet > 0 ? (100 * n.O2) / wet : 20.95,
    o2d: dry > 0 ? (100 * n.O2) / dry : 20.95,
    m,
    airN: (o2n / F.xO2) * W.air / 1000,
    airR: nA > 0 ? o2n / (nA * F.xO2) : 0
  };
}
/* the design gas of the furnace at 100 % MCR, the base of the gas velocity share uRel (DESIGN-SRC: FHI P2S7 Fig 13 coal 89.5 T/H and
   limestone 12 T/H, Fig 12 total air 596 T/H, design coal r 1, the S taken up at the design 200 ppm of 1822: 0.89) */
const AN_FG0 = anFgMol(89.5, 1, 0, 596, 12, 1 - 200 / 1822, 0);

/* Phase 11 AOI 2026-11-28 (phase thread ask, the coal row of the sweep judge): the heat the plant holds, kJ, from the engine's own
   stores, so a judge of a steady design curve on a ramp minute can take out the stored heat that leaves or enters (dE/dt). Read only,
   changes no plant state. Only dE/dt has a meaning (absolute temperatures, no reference state). The terms are the same capacities the
   scan integrates, nothing new:
   - bed: inventory U.bedI t x anBedH(U.Tb) (the integral of the cp of the unit.js bed balance Cb);
   - lining: AN_BB.mRef kJ/K x U.Trf; seal pot / return leg lining AN_SP.mF x U.Tsp + AN_SP.mB x U.TspB;
   - cyclone and duct lining (AOI 2026-12-03, was missing: 780 MJ/K, the largest lining of the boiler): AN_FG.mF x U.Tcy (hot face) +
     AN_FG.mB x U.TcyB (back), the two lumps unit.js anHxRun integrates; on a load ramp the gas cools it and it gives its heat to the backpass;
   - drum water and evaporative steel: U.Cw (T/H s per K) x AN_BB.kW x U.Tw (unit.js drum law, r = B.kW / kWe);
   - drum steam space and flash: AN_STORE.cs (T/H s per kg/cm2) x U.kWe x U.Pd (the same drum law);
   - reheat pipe: AN_RHPIPE.M kJ/K (unit.js, BOM K1AU3-MM-102 R3) x U.TpR;
   - tube metal of every bank: AN_HX [metal kJ/K] x U.hxM (hx.js; U.shM / U.rhM are not used by the scan and are not counted);
   - coal held in the bed (char store): U.cbed t x AN_BB.lhvC x 3600 x (1 - AN_BB.fUC), the heat it gives when it burns. */
function anStoredEp(U) {
  const B = AN_BB,
    n = x => (isFinite(x) ? x : 0),
    M = U.hxM,
    K = AN_HX;
  let hx = 0;
  if (M)
    for (const k of Object.keys(K.m0)) {
      const m = M[k];
      if (Array.isArray(m)) m.forEach((t, i) => (hx += n(K[k][i][0]) * n(t)));
      else hx += n(K[k][0]) * n(m);
    }
  /* Phase 11 ports (YUI 2026-12-05): the same terms, split by the part that holds them (ports.js rule 4, store.<part>.E) */
  return {
    AOI:
      n(U.bedI) * 1000 * anBedH(n(U.Tb)) +
      B.mRef * n(U.Trf) +
      AN_SP.mF * n(U.Tsp) +
      AN_SP.mB * n(U.TspB) +
      AN_FG.mF * n(U.Tcy) +
      AN_FG.mB * n(U.TcyB) +
      n(U.cbed) * B.lhvC * 3600 * (1 - B.fUC),
    KANA:
      n(U.Cw) * B.kW * n(U.Tw) +
      AN_STORE.cs * n(U.kWe) * n(U.Pd) +
      (AN_STORE.csh || 0) * n(U.kWe) * n(U.Psn) /* Phase 11 KANA 2026-11-29: the SH + main steam line node (unit.js anShNode) */ +
      hx,
    RIN: AN_RHPIPE.M * n(U.TpR)
  };
}
function anStoredE(U) {
  if (!U) return NaN;
  const p = anStoredEp(U);
  return p.AOI + p.KANA + p.RIN;
}
/* Phase 11 ports, AOI (YUI 2026-12-05, docs/PHASES.md gate item 3: every port of ports.js written by its part). Called once a plant
   step from the bed balance of unit.js anUnitStep0 with the values that scan used (o), so a port is the plant of this scan, never a
   second calculation. Units of ports.js: T/H, C, kJ/kg K, kW. Gas shares x = the mole (volume) shares of the anFgMol balance, wet */
function anFgX(g) {
  const w = g && g.wet > 0 ? g.wet : 0,
    f = k => (w ? g.n[k] / w : null);
  return { O2: f('O2'), CO2: f('CO2'), H2O: f('H2O'), SO2: f('SO2'), N2: f('N2') };
}
function anPortsAoi(U, o) {
  const x = anFgX(o.fgm),
    cp = T => (isFinite(T) ? anHxCp(T) : null),
    gCy = isFinite(U.tgB) ? U.tgB : Array.isArray(U.gCy) && isFinite(U.gCy[0]) ? U.gCy[0] : null; /* the gas, not the thermocouple */
  anPortSet(U, 'coal.feed', { m: o.F, x: { burnt: o.Fb } } /* fed by the running feeders; x.burnt = volatiles + char burning now */);
  /* the furnace air: the fan inlet flows less the air heater seal leak (anAphLeak), at the air heater outlet temperature (anAphStep).
     P (kg/cm2 abs): SA = PIFA1088, written with that transmitter in anUnitStep0. PA (no transmitter after the air heater): the PAF
     outlet on the D2-003 system curve (boiler.js U.fnPaP, mmH2O g) less the duct 30 + air heater 100 mmH2O of D2-003 at the fan
     flow 387.62 T/H (AN_FD.pa.Lah), square of the fan flow: the same law as PIFA1088 for SA */
  const rPa = Math.max(0, o.av0 ? +o.av0[0] || 0 : 0) / AN_FD.pa.Q;
  anPortSet(U, 'air.pa', { m: o.av[0], T: o.tPa, P: isFinite(U.fnPaP) ? Math.max(0, U.fnPaP - AN_FD.pa.Lah * rPa * rPa) / 1e4 + 1.0332 : null });
  anPortSet(U, 'air.sa', { m: o.av[1], T: o.tSa });
  anPortSet(U, 'air.fa', { m: o.av[2], T: U.Tamb } /* the FA blowers take room air, no heater on PD-021 */);
  /* the gas leaving the cyclones into the backpass (anHxRun U.tgB of the last scan; the mole balance gas incl. a wall leak steam) */
  anPortSet(U, 'gas.fe', { m: o.fgm.m, T: gCy, cp: cp(gCy), x });
  anPortSet(U, 'q.wall', { Q: o.qSol } /* kW to the furnace walls: upper walls + through the lower refractory */);
  anPortSet(U, 'q.panel', { Q: o.qPan, T: U.Tu } /* kW to the in-furnace SH panels (hx.js, from the upper furnace mean Tu) */);
  /* after the air heater: the ID fan gas (U.mIdG = furnace gas + APH seal leak air + economizer leak steam) at the APH gas outlet */
  anPortSet(U, 'gas.stack', { m: isFinite(U.mIdG) ? U.mIdG : null, T: isFinite(U.aphGo) ? U.aphGo : null, cp: cp(U.aphGo), x });
  anPortSet(U, 'ash.bed', { m: isFinite(U.bedOut) ? U.bedOut : 0, T: U.Tb } /* the screw coolers take bed solids at the bed temperature */);
  anPortSet(U, 'ash.fly', { m: isFinite(U.flyA) ? U.flyA : 0 });
  /* the store: no cycle water or steam in this part; E = bed, linings, cyclone, char (anStoredEp), MJ */
  anPortSet(U, 'store.AOI', { mw: 0, E: anStoredEp(U).AOI / 1000 });
}
