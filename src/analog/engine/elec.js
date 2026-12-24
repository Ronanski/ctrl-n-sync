/* 3.2.3 plan c4: a simple electrical model of the unit from the Single Line Diagram (as built):
   - K1AU3E1-0003 rev 2 KEY ONE LINE DIAGRAM: generator G1 176.5 MVA 13.8 kV 0.85 pf -> GMCB G1 10000 A (= 52G1) -> main transformer
     TR 2310 180 / 225 MVA (ONAN / ONFA) 13.8 / 230 kV Z 14 % -> GCB 2310 (SYN, 245 kV 4000 A = 52L1) -> 230 kV line. The unit auxiliary
     transformer TR-1A1 13.8 / 6.6 kV 34 / 44 MVA Z 10 % is tapped between the GMCB and the main transformer and feeds 6.6 kV BUS 1AM
     (4000 A) through VCB1AM; TR-1B1 / TR-1B2 6.6 kV / 460 V 2500 kVA feed the 460 V buses.
   - K1AU3E1-0008: the 6.6 kV motors of bus 1A (ACWP, CEP A / B, BFP A / B, IDF, PAF, SAF, FA blower A / B, PA compressor, seawater pump),
     all with soft starters. Their currents are the plant model currents below (the same values the HMI pages show).
   The house load = the 6.6 kV motors (the electrical input of each part's motor model, port q.motor.<part>, AN_EL.parts below) + the 460 V buses.
   1.0.0-beta.330 (JENNIE, Audit 3 #5, was "pf 0.85 NO-SOURCE"): the pf of each motor is its MW / Mvar in the ETAP load flow of
   K1AU3-E1-0-307 RA (voltage dip of large motor starting, 2014-02-20), Bus Input Data p A.3 with Branch Connections p A.12 (cable
   C M-xxxx from Bus 1AM to the motor bus): M-1004 PAF 3.919 / 1.545, M-1115A BFP 3.761 / 1.485, M-1220 IDF 3.498 / 1.385 (pf 0.930);
   M-1005 SAF 1.967 / 0.793, M-1501A / B seawater 1.702 / 0.690 (0.927); M-1007A / B FA blower 0.514 / 0.216, M-0703A plant air
   compressor 0.559 / 0.234 (0.922); M-1108A aux cooling water 0.237 / 0.102, M-1116A condensate 0.269 / 0.115 (0.919). A standby
   motor (B / C, no load in the study) has the pf of its running twin.
   1.0.0-beta.332 (JENNIE, Audit 3 #5, was "460 V loads NOT counted, NO-SOURCE for their sum"): the 460 V load of the unit is the
   load flow through its two 6.6 kV / 460 V transformers in the same ETAP study (LOAD FLOW REPORT p A.14, Bus 1AM): TR-1B1 (Bus21)
   0.413 MW / 0.263 Mvar and TR-1B2 (Bus49) 1.218 MW / 0.257 Mvar. Bus49 carries the precipitator (C EP11-2 to Bus51, 0.910 MW /
   0.024 Mvar, pf 1.00, the T/R sets), counted only while the field state says the ESP is in service (AN_SRC.field.esp); the rest,
   0.721 MW / 0.496 Mvar (MCCs, compressors, lighting, UPS), is counted while the unit is on. The coal yard (CY-M), coal unloading
   (CSU), conveyor (CNVR) and water treatment (WT-M) buses hang on Bus 1AM too (7.9 MW in the study) but are common plant loads
   not modelled here.
   Before 52G1 closes the house load comes back from the 230 kV grid through the main transformer and TR-1A1 (back-feed, 52L1 closed).
   House load operation (52L1 open while 52G1 is closed, the ABC-050 input I.0937 "52L1 OPEN FOR HOUSE OPERATION"): the turbine
   carries the house load only: the sheet governor (TCE182 / 196 / 206, PR 856) moves the valves and the swing equation of the shaft
   (unit.js) gives the speed through the load swing. The relays 78 / 81 open 52L1 in the plant
   (generator protection relay settings, plant study 05); here the instructor opens it. 52L1 closes again from the instructor command:
   the plant synchronizes it with ASD2 (sync check relay 25), the model closes it at once; then the operator raises the load again.
   3.2.4: the unit black-out (BUS 1AM lost, DG1 and EMP-11) is at the end of this file. The 6.6 kV bus transfer HBT12 is at the end of this file. */
const AN_EL = {
  kV: 6.6,
  mt: 180 /* MVA, TR 2310 ONAN */,
  uat: 34 /* MVA, TR-1A1 ONAN */,
  /* Phase 11 (YUI, 2026-11-28): the transformer losses, Shihlin K1AU3-E1-0-113 "Drawing of Transformer" (read by YUA,
     /mnt/project-files/yui-reads-3.md b), the GUARANTEED values at 85 C (the factory test report is not in the docs):
     TR 2310 p14: no-load 100 kW, load loss 512 kW at 180 MVA, exciting current 0.5 %; nameplate p16 / p17 Z 13.9 % / 13.98 % (the
       serial of Unit 1 is not printed: 13.9 % taken);
     TR-1A1 p262 / p264: no-load 25 kW, load loss 180 kW at 34 MVA, exciting current 0.5 %, nameplate Z 10.69 %.
     Load loss = its rated value x (S / S rated)^2 (copper, I^2 R); no-load loss and exciting Mvar while the transformer is energized;
     the leakage Mvar = X x S^2 / S rated, X = sqrt(Z^2 - R^2), R = load loss / S rated */
  tr: { mt: { S: 180, p0: 0.1, pk: 0.512, q0: 0.005, z: 0.139 }, uat: { S: 34, p0: 0.025, pk: 0.18, q0: 0.005, z: 0.1069 } },
  bus: 4000 /* A, BUS 1AM */,
  /* 460 V load of the unit through TR-1B1 + TR-1B2 (K1AU3-E1-0-307 p A.14): MW, Mvar; ESP T/R sets separately */
  lv: [0.721, 0.496],
  esp: [0.91, 0.024],
  /* Phase 11 (YUI, 2026-11-28): the 6.6 kV motors of a part = the electrical input its own motor model gives, port q.motor.<part>
     (P kW, Q kvar, the same numbers as its current): AOI PAF / SAF / IDF / FA blowers (boiler.js anFdEl / anFabEl, TECO curves),
     NANA BFWP A / B (fw.js anFwEl, TECO AEZW-S2), MEI CEP A / B (unit.js anCepI, load schedule point). Before: current x a fixed ETAP
     pf for every motor, which counted the magnetizing current of a part-loaded motor as active power. */
  parts: ['AOI', 'NANA', 'MEI', 'SUZU'] /* a port not written adds nothing (as q.ccw.<part>); SUZU (2026-11-28): SWP / ACWP / PA
     compressors (cooling.js anSuzuMotorPort, TECO motor tables); the last current x ETAP pf rows (AN_EL.mot) deleted with it */
};
/* the losses of a transformer at S MVA through it: [MW, Mvar] (AN_EL.tr) */
function anTrLoss(T, S) {
  const r = T.pk / T.S,
    x = Math.sqrt(Math.max(0, T.z * T.z - r * r)),
    k = S / T.S;
  return [T.p0 + T.pk * k * k, T.q0 * T.S + x * T.S * k * k];
}
function anElec(U) {
  U = U || AN_UNIT;
  if (!U || !U.on) return null;
  /* beta.277: a read only; the panels call it on the page mirror, where it made U.el the Worker does not have (the step makes it) */
  const e0 = U.el || { l52: true },
    /* 86BF2310 trips the NGCP breakers at the far end: with GCB2310 still closed the 230 kV side is dead (elec.js an52lStep) */
    e = e0.ngcp ? Object.assign({}, e0, { l52: false }) : e0,
    tb = U.tb || {},
    g52 = tb.st === 'sync' || tb.st === 'load',
    G = typeof anGenEl === 'function' ? anGenEl() : null,
    /* the 460 V buses are dead with BUS 1AM in a black-out (U.el.bo; EMP-11 on DG1 is not the unit transformer) */
    LV = e.bo ? 0 : 1,
    ESP = LV && typeof AN_SRC !== 'undefined' && AN_SRC.field && AN_SRC.field.esp ? 1 : 0,
    pm = AN_EL.parts.map(k => (typeof anPortGet === 'function' ? anPortGet(U, 'q.motor.' + k) : null) || {}),
    Pm = pm.reduce((a, x) => a + (+x.P || 0), 0) / 1000,
    Qm = pm.reduce((a, x) => a + (+x.Q || 0), 0) / 1000,
    Pa =
      Pm +
      LV * AN_EL.lv[0] +
      ESP * AN_EL.esp[0],
    Qa =
      Qm +
      LV * AN_EL.lv[1] +
      ESP * AN_EL.esp[1],
    Pg = g52 && G ? +U.MW || 0 : 0 /* beta.240: negative = reverse power from the grid */,
    Qg = g52 && G ? G.MVAr || 0 : 0,
    /* the 13.8 kV side of TR-1A1 = the house load + its losses (energized while the generator or the grid feeds it) */
    on = g52 || e.l52,
    /* HBT12 (below): BUS 1AM on the bus tie from unit 2, TR-1A1 carries no house load */
    tie = !!e.hbt,
    Su = tie ? 0 : Math.hypot(Pa, Qa),
    Lu = on ? anTrLoss(AN_EL.tr.uat, Su) : [0, 0],
    /* the main transformer carries the generator minus the house load (export), or the house load from the grid (back-feed), its
       13.8 kV side; the 230 kV export is that less its own losses */
    P13 = e.l52 ? Pg - (tie ? 0 : Pa) - Lu[0] : 0,
    Q13 = e.l52 ? Qg - (tie ? 0 : Qa) - Lu[1] : 0,
    St = Math.hypot(P13, Q13),
    Lm = e.l52 ? anTrLoss(AN_EL.tr.mt, St) : [0, 0],
    Pt = e.l52 ? P13 - Lm[0] : 0;
  return {
    l52: e.l52 ? 1 : 0,
    g52: g52 ? 1 : 0,
    house: !e.l52 && g52 ? 1 : 0,
    /* the bus 1AM current = its whole load S / (sqrt 3 x 6.6 kV) (was the arithmetic sum of the motor currents) */
    busA: (1000 * Su) / (Math.sqrt(3) * AN_EL.kV),
    busPct: (100 * ((1000 * Su) / (Math.sqrt(3) * AN_EL.kV))) / AN_EL.bus,
    aux: Pa,
    auxMVAr: Qa,
    gen: Pg,
    exp: Pt,
    mtLoss: Lm[0],
    uatLoss: Lu[0],
    mtMVA: St,
    mtPct: (100 * St) / AN_EL.mt,
    uatMVA: Su,
    uatPct: (100 * Su) / AN_EL.uat,
    hbt: tie ? 1 : 0,
    src: tie ? 'unit 2 BUS 2AM (AM12-TIE, HBT12)' : g52 ? 'generator' : e.l52 ? 'grid (back-feed)' : 'none'
  };
}
/* the line breaker 52L1 as an ABC input (I.0937) and the turbine target on house load; called by the unit step */
/* Phase 11 (YUI, 2026-11-28): the generator breaker 52G (GMCB G1, K1AU3E1-0003) trips open on its own: the Plant-menu fault 'gen.52g'
   (world.js), a trip of the breaker that is not a turbine trip (the 86G lockouts open 52G AND trip the turbine, gen-panel.js; they are
   not this). The breaker is trip-free: while the trip stands it does not stay closed (IEC 62271-100 trip-free mechanism), so a close
   from the ATS or the panel opens again at the next scan. 52G OPEN goes to the TCS as the open breaker (tcs.js tcsGcb: GCB ON / OFF
   inputs, the same as the shutdown step 52G OPEN of TCA587); the turbine stays latched, its speed is the TCS's (full load rejection:
   TG operator manual tg-2-1-1 p.137, about 106 % in about 1 s). The field breaker 41 stays closed: the AVR holds the no-load voltage. */
function anElec52gTrip(U) {
  const W = typeof window !== 'undefined' ? window.WORLD : null,
    tb = U.tb || {};
  if (!(W && W.ft && W.ft.has('gen.52g')) || !(tb.st === 'sync' || tb.st === 'load')) return false;
  if (typeof tcsGcb === 'function') tcsGcb(U, false);
  Object.assign(tb, { st: 'roll', xfer: false, tgt: 0, aim: 0 });
  if (typeof window !== 'undefined' && window.lsEventAdd && !(window.ENG && ENG.mode === 'mirror'))
    lsEventAdd('GEN', 'GEN', 'GENERATOR BREAKER 52G TRIPPED OPEN at ' + Math.round(+U.MW || 0) + ' MW (breaker trip, turbine not tripped)');
  return true;
}
function anElecStep(U, dt) {
  anElec52gTrip(U);
  /* the line breaker GCB2310 = 52L1 and its breaker failure 50BF / 86BF (below), then HBT12 when TR-1A1 has lost both sources */
  if (typeof an52lStep === 'function' && dt > 0) an52lStep(U, dt);
  if (U.el && !U.el.hbt && !U.el.bo && typeof anHbtInit === 'function') {
    const t = U.tb || {};
    if (!(t.st === 'sync' || t.st === 'load') && (U.el.l52 === false || U.el.ngcp) && U.on) anHbtInit(U, 'GCB 2310 and GCB-G1 OPEN');
  }
  let hT;
  const e = U.el,
    tb = U.tb || {},
    g52 = tb.st === 'sync' || tb.st === 'load',
    l = U.di && U.di.l52;
  if (l && l.S.rt.force[l.n] === undefined && l.S.ext.includes(l.n)) l.S.rt.ext[l.n] = e.l52 ? 0 : 1;
  if (!e.l52 && g52) {
    const x = anElec(U);
    if (x) hT = x.hbt ? 0 : x.aux /* the TCS target on house load: anUnitStep0 writes U.tcsT (one path) */;
    /* (Phase 14 2026-12-13: the model's own drop of DCS CONTROL MODE ON I.0082 on house load is deleted: I.0082 is the TCE180 sheet,
       written after this in the same scan (unit.js). On house load the sheet drops it itself through its reset group (52L open at 150 MW:
       FFR011 0 within 0.5 s); the old write was overwritten in the same scan) */
  }
  return hT;
}
/* instructor command: 0 = open 52L1 (house load operation), 1 = close it */
function anElecL52(U, on) {
  const e = U.el,
    tb = U.tb || {},
    g52 = tb.st === 'sync' || tb.st === 'load';
  on = on !== 0 && on !== false && on !== '0';
  if (on === e.l52) return on ? '52L1 is already closed' : '52L1 is already open';
  if (!on && !g52)
    return 'Open 52L1 only with the generator on line (52G1 closed): before it the house load comes from the grid through 52L1';
  e.l52 = on;
  if (on && g52) {
    /* back on the grid: the TCS keeps the house load as its target, the operator raises the load again */
    tb.aim = +U.MW || 0;
  }
  return '';
}
/* 3.2.4: the unit black-out (world.js WORLD.ftrip 'el.1am'). 6.6 kV BUS 1AM dead; the 460 V emergency panel EMP-11 comes back on the
   diesel generator DG1 (750 kW, 460 V) through ATS-11 (K1AU3E1-0040: N-BUS from 1B2-M, E-BUS from DG1). The time from the loss to EMP-11
   live again = the sum of the start sequence (Phase 11 YUI 2026-11-27, read by YUA, /mnt/project-files/yui-reads-2.md 3;
   was 10 s, the NFPA 110 Type 10 class, NO-SOURCE):
     ATS-11 (ASCO 7000 closed transition, Group 5 controller) feature 1C "override momentary Normal source outage" 1 s and 2B "transfer to
       Emergency" 0 s: ASCO 381333-126 p7, the FACTORY DEFAULTS (the ATS-11 settings are not in the docs);
     DG1 controller DSE7320 (LIMAY parameter table, 2016-07-05): Remote Start On Load 5 s, Delay Crank 0.5 s, Warming Up 1 s, Load Delay
       0.7 s (p10; "Mains Failure Detection: No" p16, so the ATS starts it). FLAG: the table is in the Phase 2 EDG folder (100 % = 680 kW);
       the Phase 1 print was not found, same DSE7320;
     the crank until the engine fires (crank disconnect at 21.0 Hz / 600 rpm, DSE p20; at most 15 s per attempt, 3 attempts, 15 s rest,
       DSE p10 / p18): no start test record and no start time in the EDG specification XZ-FEB444 (yui-reads-3.md a). Taken as the 1.8 s
       left of the ASCO Group 5 manual's printed typical, "usually about 10 seconds elapse from dropout of the NR relay to acceptance of
       the emergency source" (381333-126 p21 / p23 / p26, vendor typical text, not a plant test), so the first attempt fires.
   U.el.bo = { t: s since the loss } while the bus is dead */
const AN_EL_BO = { ats: 1 + 0 /* s, ASCO 1C + 2B defaults */, dse: 5 + 0.5 + 1 + 0.7 /* s, DSE7320 p10 */, crank: 1.8 /* s, the rest of the ASCO typical 10 s (above) */ };
AN_EL_BO.emp = AN_EL_BO.ats + AN_EL_BO.dse + AN_EL_BO.crank;
function anElecBo(U, on) {
  const e = U.el;
  if (on) e.bo = e.bo || { t: 0 };
  else delete e.bo;
}
/* the state for this step: dead = BUS 1AM and the normal 460 V buses dead; emp = EMP-11 live (on DG1 during the black-out) */
function anElecBoStep(U, dt) {
  const b = U.el && U.el.bo;
  if (!b) return { dead: false, emp: true };
  b.t += dt;
  if (b.t >= AN_EL_BO.emp && !b.e) {
    b.e = 1;
    if (typeof window !== 'undefined' && window.WORLD && WORLD.boEmp) WORLD.boEmp();
  }
  return { dead: true, emp: b.t >= AN_EL_BO.emp };
}
/* Phase 11 (YUI, 2026-11-27): THE PICK-UP CONTACTS OF THE GENERATOR PROTECTION RELAYS (A) KKS F02GA055 AND (B) F42GA080, Beckwith M-3425A, panel GPP.
   Settings: GEE-2015-0173 R1 SITE TEST PROCEDURE OF GEN. PROTECTION RELAY PANEL (read by YUA, /mnt/project-files/yui-doc-reads.md 4),
   base 1 pu = 115.0 V secondary, 60 Hz. The model gives the quantity each element measures; the relay compares it with its pick-up and
   the contact closes. The TIMES, the 52G / 60FL gating and the OR to the lockout relay 86G-A are the logic of the TCS sheets SH-G-5A /
   SH-G-5B (310SD03-743 sheets 13 / 14, src/digital/tce/G-5A.js / G-5B.js, their `set`): not here. Port relay.gen (ports.js), fed to the
   PLANT: contacts of those sheets by tcs-sheets.js TCS_SH_IN.
     terminal voltage V = U.gen.V (pu of 13.8 kV, tcs-gen.js), x 115 V on the secondary;
     frequency f = the shaft speed / 60 (2 pole, GAE-2013-0136 R2; on line the grid holds it);
     24 V/Hz  M = 100 V / (f / 60) %: 1st step (DT #2 alarm) >= 105 %, 2nd step (inverse trip, curve #1 TD 2, the TINV of d24b takes
              M itself) >= 107 %, 3rd step (DT #1 trip) >= 115 % (PDF p.14);
     59       1st step (#1 alarm) >= 120 V, 2nd step (#2 trip) >= 123 V (p.26);
     27       <= 86 V (p.22);
     81U      1st step <= 57.40 Hz, 2nd step <= 57.20 Hz; 81O 1st step >= 62.60 Hz, 2nd step >= 62.80 Hz (p.34).
   The relay's own alarm delays are in the relay test record GEE-2015-0173 R1 (24 1st step "Time Delay 120 cycles (2.0 s)", PDF p.14;
   Phase 14 YUI 2026-12-19 PC read) but the drawing does not draw them (the 81 / 59 / 27 times are the sheet's timers), so the
   contact here is the pick-up (sheet 1:1). MODEL SCOPE: it drops out at the same value (no hysteresis): the M-3425A dropout ratio is
   written nowhere (AOI PC read 12-23, yui-gen-reads-2026-12-23.md 4: not in the instruction book LM2-DBE-17-0201, pick-up accuracy 1 %
   only; "reset rate 30 s" is the decay of the inverse timer, not a dropout). Not fed (no state in the model): 87G, 59GN, 40 zones 1 / 2,
   46, 51V, 50, 78, 60FL.
     32 reverse power P = the generator MW with 52G closed / 176.5 MVA (1 pu = 115 V x 3.69 A secondary, taken as the rating, AN_GEN.S):
              1st step (#1 alarm) <= -0.008 pu (-1.4 MW), 2nd step (#2 trip) <= -0.013 pu (-2.3 MW) (p.16); its 10 s of the 2nd step is
              the timer d32 of SH-G-5A / 6A, into 86G-A / 86G-B (before: turbine.js anRp32 timed and latched it beside the sheet). Relay (B)
   (SH-G-6A / 6B, KKS F42GA080, p.41 ~ 65) has the same settings (YUA read /mnt/project-files/yui-relay-b-2026-11-27.md); its trips
   go to 86G-B: the same contacts feed both sheets. */
const AN_GPR = { vb: 115, vhz: [105, 107, 115], ov: [120, 123], uv: 86, uf: [57.4, 57.2], of: [62.6, 62.8], rp: [-0.008, -0.013] };
function anGenRelay(U) {
  const K = AN_GPR,
    g = U.gen || {},
    f = ((U.tb && U.tb.rpm) || 0) / 60,
    V = isFinite(g.V) ? Math.max(0, +g.V) : 0,
    v = V * K.vb,
    M = f > 0 ? (100 * V) / (f / 60) : 0,
    g52 = !!U.tb && (U.tb.st === 'sync' || U.tb.st === 'load'),
    p = g52 && isFinite(+U.MW) ? +U.MW / AN_GEN.S : 0,
    b = c => (c ? 1 : 0);
  return {
    r24a: b(M >= K.vhz[0]),
    r24b: b(M >= K.vhz[1]),
    r24c: b(M >= K.vhz[2]),
    vhz: M,
    r59a: b(v >= K.ov[0]),
    r59b: b(v >= K.ov[1]),
    r27: b(v <= K.uv),
    r81l1: b(f <= K.uf[0]),
    r81l2: b(f <= K.uf[1]),
    r81h1: b(f >= K.of[0]),
    r81h2: b(f >= K.of[1]),
    r32a: b(p <= K.rp[0]),
    r32b: b(p <= K.rp[1])
  };
}
/* ===== the generator breaker 52G as its own device (Phase 14 KANA 2026-12-25, coordinator: "a real breaker") =====
   Before, a turbine trip set the machine off and 52G open in the same scan. Now a trip of 52G is a COMMAND (the trip coils 1 / 2 from the
   GPP, the open commands from the SYN and the ATS: GMCB control terminal list, K1AU3-E1-0-115 p71) and the contacts part after the rated
   interrupting time of the breaker; the generator current stops only then. Until then the machine stays on the line: after a turbine trip
   with the valves shut the shaft power falls below the losses and the generator MOTORS (unit.js anGenW: MW = shaft power - losses < 0),
   which the reverse power relay 32 sees (anGenRelay, GEE-2015-0173 p.16: 2nd step -0.013 pu, 10 s on SH-G-5A / 6A) -> 86G-A / 86G-B -> the trip coils again.
   - Rated interrupting time 75 ms: DESIGN-SRC nameplate of the GMCB, ALSTOM FKG1N (K1AU3-E1-0-115 p5, VS173629NPD01D sheet 2, serial
     173629 0200 XX, 2014): trip command to the end of the arcing, i.e. to zero current.
   - "52G fails to open" (world.js 'gen.52gbf', the instructor): the coils are energized, the contacts stay closed, the machine motors
     from the grid. NO breaker failure relay of 52G is in the papers read: the 50BF / 86BF of K1AU3-E1-0-105 (RCP 2310, schematic (2)
     A07 / (4) A09) is the one of GCB2310 = 52L1 (initiated "FOR 87T" and "FOR 50/51, 50N/51N 50BF LOGIC", X31-5 / 7); the GPP of MHPS
     (7X7SKB1104) is not on file. So the stuck 52G is cleared by the operator: 52L1 open (Plant menu, Trips). Then the machine has no
     source (the field breaker 41 is opened by 86G-A / B, GEE-2015-0173): its current stops with the contacts still closed; the model
     then takes the normal open path (st 'roll' -> 'off'), so the 52G indication reads open from there (not modelled: closed contacts
     with no current) */
const AN_52G = { tInt: 0.075 /* s, rated interrupting time, ALSTOM FKG1N nameplate (above) */ };
const an52gOn = U => !!U.tb && (U.tb.st === 'sync' || U.tb.st === 'load');
/* a trip / open command to 52G (why: the source, for the event list); it stands until the contacts part */
function an52gTrip(U, why) {
  const b = U.g52b || (U.g52b = { cmd: '', t: 0, stuck: false });
  if (!an52gOn(U) || b.cmd) return;
  b.cmd = why || 'TRIP';
  b.t = 0;
}
/* the breaker over a step: true when the contacts parted (or the stuck machine lost its last source) in this step */
function an52gStep(U, dt) {
  const b = U.g52b;
  if (!b || !b.cmd) return false;
  if (!an52gOn(U)) {
    b.cmd = '';
    b.stuck = false;
    return false;
  }
  const W = typeof window !== 'undefined' ? window.WORLD : null,
    stuck = !!(W && W.ft && W.ft.has('gen.52gbf')),
    ev = m => {
      if (typeof window !== 'undefined' && window.lsEventAdd && !(window.ENG && ENG.mode === 'mirror')) lsEventAdd('GEN', 'GEN', m);
    };
  b.t += dt;
  if (b.t < AN_52G.tInt) return false;
  if (stuck && !(U.el && U.el.l52 === false)) {
    if (!b.stuck) ev('52G FAILED TO OPEN: trip command "' + b.cmd + '" standing, 52G still closed after ' + (AN_52G.tInt * 1000).toFixed(0) + ' ms');
    b.stuck = true;
    return false;
  }
  if (typeof tcsGcb === 'function') tcsGcb(U, false);
  Object.assign(U.tb, { st: 'roll', xfer: false, tgt: 0, aim: 0 });
  ev(stuck ? '52G STILL CLOSED, NO SOURCE: 52L1 open, generator current zero' : '52G OPENED (' + b.cmd + '), ' + (b.t * 1000).toFixed(0) + ' ms after the command');
  b.cmd = '';
  b.stuck = false;
  return true;
}
/* ===== HBT12: the high speed bus transfer of 6.6 kV BUS 1AM (Phase 14 KANA 2026-12-25, coordinator item 2) =====
   K1AU3-E1-0-109 (FHI / Nan Ya, as built 2017-07-07), 6.6 kV HBT 12, ABB SUE3000:
   - sheet 003 POWER SYSTEM: BUS 1AM is fed by TR-1A1 (34 / 44 MVA 13.8 / 6.6 kV) through VCB 1AM (N.C., 4000 A 40 kA); its stand-by is
     BUS 2AM of unit 2 (TR-2A1) through the bus tie VCB AM12-TIE (N.O.). HBT-B is the half that moves 1AM to the tie.
   - sheet 028 HBT-B LOGIC: AUTO mode "with break": permissive 1AM CB closed AND in service AND AM12-TIE open AND in service; initiation
     OR of (27I) 1AM-PT U < 0.7 Un for t < 0.15 s AND 1AM 37 start, GCB 2310 and GCB-G1 open, GCB 2310 86T1 trip and GCB-G1 open,
     1AM 86AT1 TRIP; BLOCK (NOT) on a CB status undefined, 2AM-PT U < 0.15 Un, 1AM 51/51N start, 1AM 86 trip, AM12-TIE 86 trip. Action:
     "OPEN 1AM THEN DELAY dt CLOSE AM12-TIE", fast transfer / transfer at first phase coincidence / residual voltage transfer (long-time
     transfer disabled). MANUAL mode (sheet 028, CASE 1 / 2): synchro check, make before break, from the push button or SCADA.
   - K1AU3-E1-0-106 sheet 1: the RET670 86 of the 6.9 kV incomer "initiate HBT".
   Release of the FAST transfer, MAKER-DEFAULT (the HBT12 settings are not printed in E1-0-109): ABB SUE 3000 Product Description
   1HDK400075 EN F p13 "Changeable functional parameters" (default): frequency difference 1 Hz, angle between the networks 20 deg, busbar
   voltage 0.7 Un, stand-by feeder voltage 0.8 Un ("ready"), residual voltage transfer at 0.4 Un. The current-free (dead) time of a fast
   transfer: about 20 ms (p10, Figure 5-2 oscillogram, MAKER-TYPICAL; it depends on the breaker times, VD4/P 12.40.40, E1-0-106
   equipment list). The model: unit 2 is not modelled, its BUS 2AM is live (world fault 'el.2am' takes it away). A transfer initiated by
   a protection trip (86AT1) finds BUS 1AM still at its voltage and in phase with 2AM (the same 230 kV grid behind both units): the
   release holds, the FAST transfer is made, 20 ms dead time. That is far under one 0.5 s scan, so the 6.6 kV motors ride through in the
   model: OPEN, the undervoltage (27) settings of the REM615_B motor relays are not printed in E1-0-106. With BUS 2AM dead the transfer
   is blocked (2AM-PT U < 0.15 Un) and BUS 1AM is lost: the unit black-out (world.js 'el.1am', its undervoltage relays). The way back,
   1AM on TR-1A1 again, is the operator's MANUAL transfer (make before break, synchro check): AN.turbine('hbt', 'back') */
const AN_HBT = { df: 1 /* Hz */, dphi: 20 /* deg */, ubus: 0.7, ustb: 0.8 /* x Un, SUE3000 defaults */, dead: 0.02 /* s, SUE3000 p10 typical */ };
function anHbtInit(U, why) {
  const e = U.el || (U.el = { l52: true });
  if (e.hbt || e.bo) return '';
  const W = typeof window !== 'undefined' ? window.WORLD : null,
    ev = m => {
      if (typeof window !== 'undefined' && window.lsEventAdd && !(window.ENG && ENG.mode === 'mirror')) lsEventAdd('ELEC', 'ELEC', m);
    };
  if (W && W.ft && W.ft.has('el.2am')) {
    ev('HBT12 BLOCKED (' + why + '): BUS 2AM voltage < 0.15 Un, no stand-by; VCB 1AM OPEN, BUS 1AM LOST');
    if (W.ftrip) W.ftrip('el.1am', true);
    return 'blocked';
  }
  e.hbt = { why, t: 0 };
  ev('HBT12 FAST TRANSFER (' + why + '): VCB 1AM OPEN, AM12-TIE CLOSED, dead time ' + Math.round(AN_HBT.dead * 1000) + ' ms; BUS 1AM on unit 2 BUS 2AM');
  return 'fast';
}
/* the MANUAL transfer back (sheet 028 CASE 2: 1AM-PT and the unit 1 bus GPT live and in step, close 1AM then open AM12-TIE) */
function anHbtBack(U) {
  const e = U.el || {};
  if (!e.hbt) return 'BUS 1AM is already on TR-1A1';
  const tb = U.tb || {},
    live = tb.st === 'sync' || tb.st === 'load' || e.l52;
  if (U.lo86 && U.lo86.at) return 'MANUAL transfer refused: 86AT stands (1AM 86 trip)';
  if (!live) return 'MANUAL transfer refused: TR-1A1 is dead (52L1 and 52G open), no 1AM-PT voltage';
  delete e.hbt;
  if (typeof window !== 'undefined' && window.lsEventAdd) lsEventAdd('ELEC', 'ELEC', 'HBT12 MANUAL TRANSFER: VCB 1AM CLOSED, AM12-TIE OPEN; BUS 1AM back on TR-1A1');
  return '';
}
/* ===== GCB2310 = 52L1 as a device, and its breaker failure 50BF -> 86BF2310 (Phase 14 KANA 2026-12-25, coordinator item 1) =====
   K1AU3-E1-0-105 RCP 2310 (as built 2017-06-22):
   - schematic (2) A07: the GCB2310 trip circuits: 87T/51N TRIP, 86T TRIP, 86BF TRIP, OPEN COMMAND, 50/51 50N/51N TRIP. K1AU3-E1-0-106
     sheet 1: the 86 of the unit transformer (86AT) trips GCB2310 too. In the model the trip commands are 86T and 86AT (gen-panel.js).
   - the 50BF of GCB2310 (REC670 "50BF/62") is started "FOR 87T 50BF LOGIC" and "FOR 50/51, 50N/51N 50BF LOGIC" (X31-5 / 7).
   - schematic (4) A09: the contacts of 86BF2310 go to the GPP "50BF-86BF OPERATED" (X09-1/2, 7/8: gen. protection A and B ->
     86G-A / 86G-B, GEE-2015-0173 rows 30 / 65), the GCP, the NGCP TRIP CB COIL 1&2 (the far end breakers of the 230 kV line), the
     HBT12 trip circuit (1AM) and TCS-5 MTR&ATR PROTECTION OPERATED 3 / 6.
   Rated interrupting time 50 ms = 3 cycles at 60 Hz: STANDARD (IEEE C37.06 preferred ratings, 3 cycles for the 242 kV class; the
   GCB2310 nameplate is not in the documents read). OPEN, not printed: the 50BF current pickup and the 62 timer of the REC670. The
   model calls the failure on the first scan after the interrupting time with the contacts still closed.
   Fault 'gen.52lbf' (world.js): GCB2310 fails to open. 86BF2310 then: 86G-A / B (unit trip, 52G trip command), the NGCP far end
   breakers open (U.el.ngcp: the 230 kV side dead, GCB2310 still closed), HBT12 moves BUS 1AM to unit 2, TCPn054 B5 / B6 (tcs-tpc.js).
   86BF is reset on the panel once the fault is cleared: the repaired breaker opens on the command still standing and NGCP closes its
   end again (the line is back); the operator closes 52L1 (Plant menu) and transfers 1AM back (HBT12 MANUAL). Not modelled: TCS-5
   MTR&ATR PROTECTION OPERATED 3 / 6 (no TCS-5 input in the model) */
const AN_52L = { tInt: 0.05 /* s, 3 cycles, IEEE C37.06 (above) */ };
function an52lTrip(U, why) {
  const e = U.el;
  if (!e || e.l52 === false) return;
  const b = e.b52l || (e.b52l = { cmd: '', t: 0 });
  if (b.cmd) return;
  b.cmd = why || 'TRIP';
  b.t = 0;
}
function an52lStep(U, dt) {
  const e = U.el,
    b = e && e.b52l;
  if (!b || !b.cmd) return;
  if (e.l52 === false) {
    b.cmd = '';
    return;
  }
  const W = typeof window !== 'undefined' ? window.WORLD : null,
    stuck = !!(W && W.ft && W.ft.has('gen.52lbf')),
    ev = m => {
      if (typeof window !== 'undefined' && window.lsEventAdd && !(window.ENG && ENG.mode === 'mirror')) lsEventAdd('ELEC', 'ELEC', m);
    };
  b.t += dt;
  if (b.t < AN_52L.tInt) return;
  if (stuck) {
    if (!e.bf86) {
      e.bf86 = true;
      e.ngcp = true;
      ev('GCB2310 (52L1) FAILED TO OPEN on "' + b.cmd + '": 50BF2310 -> LOCKOUT RELAY 86BF2310 OPERATED');
      ev('86BF2310: NGCP far end breakers TRIPPED, 230 kV line dead (GCB2310 still closed)');
      if (typeof anHbtInit === 'function') anHbtInit(U, '86BF2310 (HBT12 trip circuit)');
    }
    return;
  }
  e.l52 = false;
  ev('GCB2310 (52L1) OPENED (' + b.cmd + '), ' + Math.round(b.t * 1000) + ' ms after the command');
  b.cmd = '';
}
/* the reset of 86BF2310 (gen-panel.js reset): refused while the breaker fault stands */
function an52lBfReset(U) {
  const e = U.el,
    W = typeof window !== 'undefined' ? window.WORLD : null;
  if (!e || !e.bf86) return '';
  if (W && W.ft && W.ft.has('gen.52lbf')) return 'RESET refused: 86BF2310 stands, GCB2310 has not been repaired (breaker failure)';
  e.bf86 = false;
  e.ngcp = false;
  if (typeof window !== 'undefined' && window.lsEventAdd) lsEventAdd('ELEC', 'ELEC', '86BF2310 reset; NGCP far end breakers closed again, the 230 kV line is back');
  return '';
}
