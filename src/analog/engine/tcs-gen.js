/* 3.2.1 plan c4: the generator side of the ATS steps 4 and 5: field switch 41 and AVR (G-4), automatic synchronizing and the close order of 52G (G-1B). The 230 kV side
   is in elec.js (plan c4): 52L1 is closed unless the instructor opens it (house load); 52G1 closes only with 52L1 closed. No relay is modelled either, so no protection operates by itself; a protection held on TA-9 trips the turbine through the IBD logic. */
/* 3.2.3-beta.236 (live Cold start, user 2026-11-14: "model dapat, physics, hindi patch"): the excitation and the automatic synchronizing are
   physics (was: a 30 s voltage ramp and a 60 s ASD timer). Sources (local notes document-references/_notes/gen-sync-llm-2026-11-14.txt):
   - main field: T'do 8.6 s (Phase 11 YUI 2026-11-27, MARIA OK): Hitachi reply to the FHI-SMC generator data request, signed 2013-04-08,
     Annex A p1 item 15a (read by YUA, /mnt/project-files/yui-reads-2.md 2). REPLACED: 7.69 s of the GAE-2013-0136 R2 generator data
     sheet p.2. Both are manufacturer documents and they disagree (logged in docs/versions/updates/phase11-gen-batch2.md). The choice
     between the two is the machine's own sudden short-circuit test, LM-GEE-2014-0822 R0 p27, Td' 0.92 s measured: at the terminals
     Td' = T'do x X'd / Xd with this model's Xd 1.92 / X'd 0.21 gives 0.84 s with 7.69 and 0.94 s with 8.6. A choice of source, not a
     fitted value. (The on-line lag below adds Xt; that is not the test value.) T'qo 1.0 s: the same Hitachi reply, Annex A
     p1-2 (yui-reads-2.md 2), for the E'd of the round rotor after a 52G opening (below). The open circuit voltage = speed x the no-load
     saturation curve of the field flux (TCS_GEN_OCC below, MHPS 310SD23-268 R1 As Built curve B; was linear, NO-SOURCE, until 2026-12-22). Brushless exciter fed by the UNITROL 6080 (GEE-2015-0152 p.7): exciter field no load
     4.5 A / 28 V, ceiling 17.6 A / 109.8 V, so the field forcing ceiling is 17.6 / 4.5 = 3.9 times the no-load field.
     AVR (Phase 11 YUI 2026-11-28): the UNITROL 6000 voltage regulator of ABB 3BHS823069 E62 "Computer Models Excitation System"
     (407_DBE-15-0115 R1, 2015-12-17, printed p8 1.2; read by YUA, /mnt/project-files/yui-reads-3.md c): ABB PROPOSED settings (PROPOSED
     SETTING, the design basis of the AVR model; no Unit 1 as-set record exists on the PC, AOI read 12-23 yui-gen-reads-2026-12-23.md 5,
     so the as-set values are not confirmed; the E33 site pages are blank, LM-GEE-2015-0152 R0 is the
     procedure only, yui-reads-2.md 2; MARIA review 2026-11-28). The
     transfer function of its default structure: VA = KR1 (1 + s TC11) / (1 + s TB11) x (1 + s TC21) / (1 + s TB21) x (Vref - Vm),
     KR1 200 (steady-state gain), TC11 1 s / TB11 5 s, TC21 = TB21 = 0.1 s (that stage is flat: left out), the measuring filter TR 0.01 s
     (shorter than the 0.05 s sub-step: Vm = V). Was: a PI kp 6 / ki 0.6, NO-SOURCE. The finite gain 200 is a real droop: the terminal
     voltage sits efd / 200 pu under the set point (1 % at 2 pu field), the operator's 90R makes it up. FLAGS: the report is in the
     Phase 2 set and proposes a static exciter (SES = 1); Unit 1 has the UNITROL 6080 on a brushless AC exciter (E33), so the output
     limit stays the exciter field forcing of E33 (ceiling 17.6 / no load 4.5 A = 3.9 pu, not VAmax 6) and the lower limit is 0
     (the rotating diodes pass no negative field current): the static-exciter limits VAmax 6 / VAmin -5.1 do not apply here. Not modelled: KIR +0.05
     (reactive compensation; MODEL SCOPE: the grid is a stiff 1.0 pu bus here, so no compensation value is used), the PSS2B (proposed PSSEnable 0), the limiters.
     The exciter time constant te 0.94 s: SISTER UNIT SETTING, not this unit's record: Unit 3 site report DBE-19-0168 R1 p.34 table 1.1
     Generator, Settings column, "Exciter time constant (UN6080)" (AOI PC read 12-23, project file phase14/pc-reads-2026-12-22/
     yui-batch-answers-2026-12-23.md 18 / Y1); Units 1 and 3 have the same UNITROL 6080 cubicle A6T-O/D1N3-F30 and Unit 1 a brushless
     exciter (2-5 GENERATOR_R0 p.48 Sect 9); "Project related, N.A." in 3BHS823069 E62, and this unit's own value is not on the PC.
     Was 0.4 s, NO-SOURCE. The AVR set point rate during a raise / lower pulse vrr = (200 / 6600) / 6 s = 0.00505 pu/s: MAKER DEFAULT /
     MANUAL, no Unit 1 record. Daiichi ASY-209-280 sect 7.6.2 (LM2-DBE-17-0201 R0 p.584): "Voltage control resolution (voltage change
     per pulse) will be 200V x 0.5s/6s=16.7V/pulse, when advance time is 6s/200V" on its 6600 V example, i.e. the AVR advance rate the
     ASD maker assumes when it sets the pulse width (AOI PC read 12-23, yui-gen-reads-2-2026-12-23.md). This unit's own rate is the
     UNITROL RUNTIME1 / 2 setting ("time from MIN to MAX"), named with no value in DBE-15-0021 R1 p.22 / p.43 and in no Unit 1 / 3
     record on the PC (its UN6080 parameter list is not there); the generator sheets G-1B / G-3 carry only the RAISE / LOWER contacts.
   - synchronizing: ASD1 Daiichi ASY-96-S7 for 52G (GEE-2015-0141 p.20): dV 2 %, dF 0.1 Hz, dTheta 15 deg, advance 130 ms, voltage pulse
     0.2 s every 2.0 s, speed pulse 0.5 s; check synchronizing relay 25 CSY-96-S2 (p.26): dV 5 %, dF 0.15 Hz, dTheta 10 deg; 52G closes
     only while 25 is operated (Generator Logic.pdf p.4); GCB closing time 85 ~ 100 ms (Alstom FKG1N manual p.175), 0.1 s here.
     The ASD 15R / 15L pulses go to the TCS speed set, 60R / 60L to the AVR (GEE-2015-0141 p.8, Generator Logic.pdf p.11).
     The grid: rated 60 Hz and the 230 kV bus at 1.0 pu (nominal, GAE-2013-0136 R2 / TR 2310 K1AU3E1-0003). The speed pulse interval is
     not a setting: one 15R / 15L pulse per slip cycle, 1 / dF seconds (MAKER MANUAL: ASY-96-S7 manual ASY-209-280 sect 7.6.2 item 4, in
     LM2-DBE-17-0201 R0 p.584, same model; AOI PC read 12-23, project file phase14/pc-reads-2026-12-22/yui-gen-reads-2026-12-23.md 1;
     Unit 1 settings LM-GEE-2015-0059 R1 p.82 / 85 = the values above). Was 2.0 s as the voltage pulse, NO-SOURCE. The 84 level: TCS_GEN.v84 below. */
const TCS_GEN = {
  x3: 3 /* G-1B */,
  to: 300 /* G-1B 5 min */,
  tqo: 1.0 /* s, T'qo (Hitachi GDR Annex A p1-2) */,
  tdo: 8.6 /* s, Hitachi GDR Annex A p1 item 15a (was 7.69, GAE-2013-0136 R2 p2), header */,
  ceil: 17.6 / 4.5,
  te: 0.94 /* s, SISTER UNIT SETTING: Unit 3 DBE-19-0168 R1 p.34 (header) */,
  kr: 200 /* AVR steady-state gain KR1 (ABB 3BHS823069 E62 p8, proposed) */,
  tc: 1 /* s, lead TC11 (same) */,
  tb: 5 /* s, lag TB11 (same) */,
  vrr: 200 / 6600 / 6 /* pu/s, MAKER DEFAULT / MANUAL (ASY-209-280 7.6.2 advance time 6 s / 200 V of 6600 V), no Unit 1 record */,
  dV: 0.02,
  dF: 0.1,
  dTh: 15,
  adv: 0.13,
  vpw: 0.2,
  vpi: 2.0,
  fpw: 0.5,
  r25: { dV: 0.05, dF: 0.15, dTh: 10 },
  tcb: 0.1,
  v84: 0.95 /* 84GI / 84R voltage established (SH-G-1B): DERIVED (YUI 2026-12-18), the 84 relay is the permissive of the synchronizing, so it
     picks up where the check synchronizing relay 25 (CSY-96-S2, GEE-2015-0141 p.26) can accept the voltage: within its dV 5 % of the 1.0 pu bus */,
  /* the generator control panel (GEE-2015-0141 PDF p.7 manual sync: SYN 7-90R voltage RAISE / LOWER to the AVR, 7-65 speed RAISE / LOWER
     to the TCS): the switches act on the same AVR 90R and TCS 65 inputs as the ASD pulses 60R / 15R (GEE-2015-0141 p.8 / p.20), so one
     press is one pulse of the ASD's own width: the voltage pulse vpw (0.2 s) and the speed pulse fpw (0.5 s); the change per press then
     follows from the AVR / TCS set rates. AVR MANUAL (Generator Logic.pdf SH-G-4 AVR signal AUTO / MANUAL): the field set point moves at
     the rate that changes the no-load voltage as much as the AUTO set rate vrr does: at rated speed 1 pu of field = 1 pu of voltage
     (the no-load field, TCS_GEN_OCC; near it the curve gives 0.8 ~ 0.9 pu of voltage per pu of field), frr = vrr (it follows vrr, no number of its own) */
  get frr() {
    return this.vrr;
  },
  /* Phase 8 (2026-11-26): on line, one EMF behind Xd, stiff 230 kV bus behind the main transformer (paper lanes/tcs-io/gen-reactive-model.md,
     TSUBASA; checked against the V curves 310SD23-270 R1 within 1.5 %, no fitting). Xd = Xq 1.92 pu: the AVR setting (GEE-2015-0152 R1 p6);
     Xd' 0.21 (GAE-2013-0136 R2); TR 2310 180 MVA Z 14 % -> Xt = 0.14 x 176.5 / 180 (K1AU3E1-0003 rev 2); base 176.5 MVA, 7384 A
     (GAE-2013-0136 R2); exciter field 4.5 A at 1 pu field (no load, GEE-2015-0152 p6), its resistance 6.14 ohm at 100 C (GAE-2015-0004 R1).
     The bus voltage 1.0 pu: the nominal 230 kV of the bus (GAE-2013-0136 R2 / TR 2310 K1AU3E1-0003, as tcsGridHz above) */
  xd: 1.92,
  xdp: 0.21,
  xt: (0.14 * 176.5) / 180,
  sb: 176.5,
  ib: 7.384 /* kA */,
  ifo: 4.5 /* A exciter field per pu */,
  rf: 6.14 /* ohm */
};
/* YUI 2026-12-22: the no-load saturation curve (open circuit characteristic) of the generator, MHPS 310SD23-268 R1 "Estimated generator
   saturation and synchronous impedance curves" (As Built 2019-01-07), curve B read from the drawing at 300 dpi: field 462 A at 1.0 pu
   (its arrow), 492 A at 1.05, 527 A at 1.10, 555 A at 1.13, 594 A at 1.17, 606 A at 1.18 (end of the drawn curve); below 1.0: 410 A at
   0.9, 362 A at 0.8, 315 A at 0.7, 221 A at 0.5. The air gap line (curve A) is 436 A at 1.0 pu. Cross-check: 462 A of main field is
   4.5 A of exciter field on the exciter load curve (GAE-2015-0004 R1 SAE01590-B, ~103 A per A), the 4.5 A no-load of GEE-2015-0152 p6.
   The model's field unit is the no-load field (1 pu = 462 A, as ifo above), so the pairs are [field / 462, pu voltage]; above 1.18 the
   last slope goes on. */
const TCS_GEN_OCC = [
  [0, 0],
  [221 / 462, 0.5],
  [315 / 462, 0.7],
  [362 / 462, 0.8],
  [410 / 462, 0.9],
  [1, 1.0],
  [492 / 462, 1.05],
  [527 / 462, 1.1],
  [555 / 462, 1.13],
  [594 / 462, 1.17],
  [606 / 462, 1.18]
];
/* open circuit voltage at rated speed of the field flux e (pu of the no-load field) */
function tcsGenOcc(e) {
  const t = TCS_GEN_OCC;
  if (!(e > 0)) return 0;
  let i = 1;
  while (i < t.length - 1 && e > t[i][0]) i++;
  const [x0, y0] = t[i - 1],
    [x1, y1] = t[i];
  return y0 + ((e - x0) * (y1 - y0)) / (x1 - x0);
}
/* the on-line phasors from the field flux eq and the turbine load P (pu of 176.5 MVA): load angle from P = Eq Vs sin(d) / X (clamped below
   90 deg: beyond it the machine is out of step, left to protection), stator current I = (Eq<d - Vs) / jX, terminal Vt = Vs + j Xt I,
   S = Vt conj(I) */
function tcsGenPh(eq, P) {
  const K = TCS_GEN,
    X = K.xd + K.xt,
    E = Math.max(1e-6, eq),
    sd = Math.max(-0.999, Math.min(0.999, (P * X) / E)),
    d = Math.asin(sd),
    er = E * Math.cos(d) - 1,
    ei = E * sd,
    /* I = (er + j ei) / (j X) = ei / X - j er / X */
    ir = ei / X,
    ii = -er / X,
    vr = 1 - K.xt * ii,
    vi = K.xt * ir,
    p = vr * ir + vi * ii,
    q = vi * ir - vr * ii,
    /* the transient EMF E' = Vt + j Xd' I, its part on the q axis (the angle d of E): the field flux linkage the rotor carries */
    epr = vr - K.xdp * ii,
    epi = vi + K.xdp * ir,
    eqp = epr * Math.cos(d) + epi * Math.sin(d),
    edp = epi * Math.cos(d) - epr * Math.sin(d);
  return { d, I: Math.hypot(ir, ii), V: Math.hypot(vr, vi), P: p, Q: q, eqp, edp };
}
/* the flux that holds the terminal voltage v at load P (steady state of the AVR: error 0), by bisection on |Vt| (it rises with eq) */
function tcsGenEqFor(v, P) {
  let lo = 0.3,
    hi = TCS_GEN.ceil;
  for (let i = 0; i < 50; i++) {
    const m = (lo + hi) / 2;
    if (tcsGenPh(m, P).V < v) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}
const tcsGenP = U => Math.max(0, isFinite(U.MW) ? U.MW : 0) / TCS_GEN.sb;
/* the grid frequency, Hz: the rated 60 Hz of the machine and the 230 kV system (GAE-2013-0136 R2; the Philippine Grid Code nominal).
   YUI 2026-12-18: was a NO-SOURCE drift of about +-0.04 Hz; the slip of the synchronizing is now the turbine's own (the sheet governor
   and the ASD 15R / 15L pulses), the grid stays at its nominal unless the trainer fault grid.lo (unit.js anGridHz) */
function tcsGridHz(t) {
  return 60;
}
function tcsWrap(a) {
  return ((((a + 180) % 360) + 360) % 360) - 180;
}
/* the generator quantities that follow from the unit as it stands (the field state, the speed, the grid): a state made between two
   scans (the panel read while the plant is paused, a save point of before 3.2.3-beta.236) shows what the next scan starts from, not "--".
   The same lines the scan runs (tcsGenStep): the flux is the voltage it has, the field holds that flux (steady state: efd = eq), the
   shaft frequency is the speed / 60 */
function tcsGenFill(U, g) {
  if (!isFinite(g.eq)) g.eq = g.f41 ? g.V || 0 : 0;
  if (!isFinite(g.efd)) g.efd = g.eq;
  if (!isFinite(g.vr)) g.vr = 1;
  if (!isFinite(g.th)) g.th = 120;
  const g52 = !!U.tb && (U.tb.st === 'sync' || U.tb.st === 'load');
  if (!isFinite(g.fgr)) g.fgr = isFinite(U.gridHz) ? U.gridHz : tcsGridHz(isFinite(U.t) ? U.t : g.t || 0);
  if (!isFinite(g.fg)) g.fg = ((U.tb && U.tb.rpm) || 0) / 60;
  if (!isFinite(g.slip)) g.slip = g.fg - g.fgr;
  if (!isFinite(g.dv)) g.dv = (g52 ? 1 : g.V || 0) - 1;
  /* a state made before the on-line phasors (no g.Q): on the line its flux is the one that holds the AVR set at this load */
  if (g52 && g.f41 && !isFinite(g.Q) && g.avr !== 'MAN') {
    g.zl = null;
    g.eq = g.efd = tcsGenEqFor(isFinite(g.vr) ? g.vr : 1, tcsGenP(U));
  }
  return g;
}
function tcsGen(U) {
  if (U.gen) return tcsGenFill(U, U.gen);
  const on = !!U.tb && (U.tb.st === 'sync' || U.tb.st === 'load');
  return tcsGenFill(U, (U.gen = {
    f41: on,
    V: on ? 1 : 0,
    rated: on,
    ex: false,
    start: false,
    x25: false,
    tx: 0,
    ty: 0,
    on25: false,
    close: false,
    last: '',
    syn: 'AUTO' /* SYN selector of the panel: AUTO (ASD1) or MANUAL */,
    avr: 'AUTO' /* AVR AUTO (voltage regulator) or MANUAL (field set point) */
  }));
}
function tcsGenStep(U, dt) {
  const g = tcsGen(U),
    K = TCS_GEN,
    tb = U.tb,
    g52 = tb.st === 'sync' || tb.st === 'load',
    c = U.tc;
  /* a save point of before 3.2.3-beta.236 has no field state: tcsGen filled it (tcsGenFill) */
  g.t = (g.t || 0) + dt;
  /* the grid frequency of the model (unit.js anGridHz: this drift plus a grid fault), the one the shaft turns with on the line */
  const fgr = isFinite(U.gridHz) ? U.gridHz : tcsGridHz(isFinite(U.t) ? U.t : g.t);
  /* turbine speed before 52G: the swing equation of unit.js under the sheet governor (PR 855). The ASD 15R / 15L pulses reach the governor
     on the drawn path only: TCE900 ch 22 / 23 (tce-io.js, SPEED RAISE / LOWER) -> TCE041 -> TCE178 GOV.RAISE / LOWER (in governing mode
     with the auto synchronizer started) -> TCE196 GOV.SET. YUI 2026-12-18: the second path here (a speed set nref moved at nrr 3.6 rpm/s
     and the rpm pulled to it with a lag tn 1.0 s, both were NO-SOURCE) is deleted */
  const rpm = tb.rpm || 0,
    n = Math.max(0, Math.min(1.2, rpm / 3600));
  /* TURBINE RATED SPEED: ON >= 3550, OFF <= 3540 (IBD TD-1) */
  if (rpm >= 3550) g.rated = true;
  else if (rpm <= 3540) g.rated = false;
  /* G-4: 41_CLOSE_CMD = ES_AND_52G_OPEN AND TURBINE_RATED_SPEED AND NOT 41_TRIP AND 41_CLOSE_REQ; EXCITATION AUTO START is a pulse of ATS step 4 */
  if (g.ex && !g52 && g.rated) g.f41 = true;
  g.ex = false;
  /* field and AVR in sub-steps of 0.05 s: AVR (PI on the terminal voltage, output 0 ~ ceiling) -> exciter (lag te) -> main field (T'do)
     -> open circuit terminal voltage = speed x saturation curve of the flux (TCS_GEN_OCC). With 52G closed the grid holds the terminal voltage */
  /* the operator's RAISE / LOWER of the panel (7-90R): the AVR voltage set (AUTO) or the field set point (MANUAL) */
  if (!g.syn) g.syn = 'AUTO';
  if (!g.avr) g.avr = 'AUTO';
  const man = g.avr === 'MAN';
  /* MANUAL from the start (no field yet): the field that gives the rated voltage at rated speed, 1 pu (1 pu of field = 1 pu of open circuit
     voltage at rated speed, TCS_GEN_OCC: the no-load field; GEE-2015-0152 exciter no-load field 4.5 A is this 1 pu) */
  if (man && !isFinite(g.fr)) g.fr = g.f41 && g.efd > 0.05 ? g.efd : 1;
  if (g.oV > 0) {
    if (man) g.fr = Math.max(0, Math.min(K.ceil, g.fr + g.oVs * K.frr * Math.min(dt, g.oV)));
    else g.vr = Math.max(0.9, Math.min(1.1, g.vr + g.oVs * K.vrr * Math.min(dt, g.oV)));
    g.oV = Math.max(0, g.oV - dt);
  }
  /* Phase 11 (YUI, 2026-11-28): 52G opens with the field on (load rejection, 52G trip): the field flux linkage does not jump (the
     constant flux linkage of the rotor, Kundur ch. 3 / 5.1), so the open circuit voltage starts at the transient EMF E'q of the last
     on-line scan, not at the EMF behind Xd (which gave 1.9 pu at 150 MW); then it moves with T'do and the AVR. Before: eq kept the
     on-line EMF behind Xd. The d-axis part E'd (the rotor body currents of the round rotor) is there too at the opening and dies with
     T'qo 1.0 s (Hitachi GDR Annex A p1-2, yui-reads-2.md 2): the open circuit voltage = |E'q, E'd| x speed. */
  if (g.on52 && !g52 && g.f41 && Number.isFinite(g.eqp)) {
    g.eq = Math.max(0, g.eqp);
    g.ed = Number.isFinite(g.edp) ? g.edp : 0;
  }
  g.ed = g52 || !Number.isFinite(g.ed) ? 0 : g.ed * Math.exp(-dt / K.tqo);
  g.on52 = g52;
  if (g.f41) {
    const m = Math.max(1, Math.ceil(dt / 0.05)),
      h = dt / m;
    const P = tcsGenP(U),
      /* on line the flux lags with the short circuit transient time T'd = T'do (Xd' + Xt) / (Xd + Xt) */
      td = g52 ? (K.tdo * (K.xdp + K.xt)) / (K.xd + K.xt) : K.tdo;
    /* on line in AUTO with no regulator state (the start on the grid, a save point of before the ABB regulator): the steady state of
       the finite gain, the set point the operator holds for the voltage the machine has = V + efd / KR1, z = efd / KR1 */
    if (g52 && !man && !Number.isFinite(g.zl)) {
      g.vr = Math.max(0.9, Math.min(1.1, tcsGenPh(g.eq, P).V + g.efd / K.kr));
      g.zl = g.efd / K.kr;
    }
    for (let i = 0; i < m; i++) {
      const e = g.vr - (g52 ? tcsGenPh(g.eq, P).V : tcsGenOcc(Math.hypot(g.eq, g.ed || 0)) * n);
      /* the lead-lag KR1 (1 + s TC) / (1 + s TB): VA = KR1 (a e + (1 - a) z), z' = (e - z) / TB, a = TC / TB. A state without z (start,
         save point, MANUAL): z is set so the output is the field it has, so the AVR takes over without a bump */
      const a = K.tc / K.tb,
        zf = v => (v / K.kr - a * e) / (1 - a);
      if (!Number.isFinite(g.zl)) g.zl = zf(g.efd);
      const y = K.kr * (a * e + (1 - a) * g.zl),
        u = man ? Math.max(0, Math.min(K.ceil, g.fr)) : Math.max(0, Math.min(K.ceil, y));
      /* at a limit the state follows the limited output: the non-windup limit form of a lead-lag block with limits, IEEE Std 421.5
         Annex E (the standard of the excitation system models of the ABB report); else the lag */
      g.zl = man || u !== y ? zf(u) : g.zl + ((e - g.zl) * h) / K.tb;
      g.efd += ((u - g.efd) * h) / K.te;
      g.eq += ((g.efd - g.eq) * h) / td;
    }
  } else {
    g.zl = null;
    g.efd = 0;
    g.eq = Math.max(0, g.eq - (g.eq * dt) / K.tdo);
    if (g.eq < 1e-3) g.eq = 0;
    g.vr = 1;
  }
  /* on line: the terminal quantities of the phasors; off line no stator current */
  if (g52 && g.f41) {
    const ph = tcsGenPh(g.eq, tcsGenP(U));
    g.V = ph.V;
    g.I = ph.I;
    g.Q = ph.Q;
    g.dl = (ph.d * 180) / Math.PI;
    g.eqp = ph.eqp;
    g.edp = ph.edp;
    const sm = Math.hypot(ph.P, ph.Q);
    g.pf = sm > 1e-3 ? ph.P / sm : 1;
  } else {
    g.V = g52 ? 1 : tcsGenOcc(Math.hypot(g.eq, g.ed || 0)) * n;
    g.I = 0;
    g.Q = 0;
    g.dl = 0;
    g.pf = 1;
  }
  /* the synchronizing quantities: slip, phase angle (the integral of the slip), voltage difference */
  g.fgr = fgr;
  g.fg = rpm / 60;
  g.slip = g.fg - fgr;
  g.dv = g.V - 1;
  const th0 = g.th;
  g.th = g52 ? 0 : tcsWrap(g.th + 360 * g.slip * dt);
  /* G-1B: the automatic synchronizing, 52L closed. 84GI = generator voltage on; the 5 min timer takes 25X1 away */
  const gv = g.V >= K.v84,
    can = g.f41 && !g52 && gv;
  /* c2 gap 4 (310SC90-773 rev 2 DO 79 TCS-DO1006 AUTO SYN START PB ON, pulse, SH-G-3): the DCS output O.0492 = DITL-115 "AUTO SYNCHRONIZE
     START COMMAND" starts the synchronizing too (25X1 seal-in, same conditions). The ATS step 5 path (g.start) stays as it is */
  const pb = typeof tcsDitlOut === 'function' && tcsDitlOut('DITL-115', /^AUTO SYNCHRONIZE START COMMAND/);
  if (can && g.syn !== 'MAN' && (g.start || pb) && !g.x25 && g.ty < K.to) g.x25 = true;
  if (!can || g.syn === 'MAN') g.x25 = false;
  g.tx = g.x25 ? g.tx + dt : 0;
  const y1 = g.x25 && g.tx >= K.x3;
  g.ty = y1 ? g.ty + dt : 0;
  if (g.ty >= K.to) {
    g.x25 = false;
    g.start = false;
    g.last = 'Auto synchronizing timed out (5 min): start it again';
  }
  /* ASD matching pulses: voltage 60R / 60L (0.2 s every 2 s) to the AVR set, speed 15R / 15L (0.5 s once per slip cycle, 1 / dF s) to
     the TCS speed set (header) */
  g.pV = Math.max(0, (g.pV || 0) - dt);
  g.pR = Math.max(0, (g.pR || 0) - dt);
  g.pL = Math.max(0, (g.pL || 0) - dt);
  g.pT = Math.max(0, (g.pT || 0) - dt);
  g.pS = Math.max(0, (g.pS || 0) - dt);
  if (y1 && g.pT <= 0 && Math.abs(g.dv) > K.dV) {
    g.pV = K.vpw;
    g.vs = g.dv > 0 ? -1 : 1;
    g.pT = K.vpi;
  }
  if (y1 && g.pS <= 0 && Math.abs(g.slip) > K.dF) {
    if (g.slip > 0) g.pL = K.fpw;
    else g.pR = K.fpw;
    g.pS = 1 / Math.abs(g.slip);
  }
  if (g.pV > 0) g.vr = Math.max(0.9, Math.min(1.1, g.vr + g.vs * K.vrr * dt));
  /* the close command at the advance angle (the phase angle 130 ms before 0) with dV and dF inside the ASD and the 25 relay windows; the
     crossing is found inside the step (a step can be up to 1 s at x10) */
  const ok = Math.abs(g.dv) <= Math.min(K.dV, K.r25.dV) && Math.abs(g.slip) <= Math.min(K.dF, K.r25.dF);
  if (y1 && !g52 && !g.cmd && ok && Math.abs(g.slip) > 1e-4) {
    const tgt = -360 * g.slip * K.adv,
      d = 360 * g.slip * dt,
      r0 = tcsWrap(th0 - tgt),
      r1 = r0 + d;
    if ((d > 0 && r0 <= 0 && r1 >= 0) || (d < 0 && r0 >= 0 && r1 <= 0)) {
      g.cmd = true;
      g.tcl = 0;
      g.thCmd = tgt;
    }
  }
  if (g.cmd) {
    g.tcl += dt;
    if (g.tcl >= K.tcb) {
      /* the main contacts touch after the closing time: the phase angle at that moment; 25 must still be operated */
      g.thC = g.thCmd + 360 * g.slip * K.tcb;
      g.on25 = Math.abs(g.thC) <= K.r25.dTh;
      g.cmd = false;
    }
  }
  if (!g.x25) {
    g.cmd = false;
    g.on25 = false;
  }
  /* 52G_CLOSE_ORDER = 52G_REMOTE AND 52G_AUTO AND 25_ON AND protection not operated AND 41 and 52L closed */
  /* the manual close of the panel (tcsGenCmd close52g): accepted only while 25 was operated at the contact; the breaker closes as ordered */
  if (g.mc && (!can || g52)) g.mc = false;
  g.close = (g.on25 || !!g.mc) && can && !(U.el && U.el.l52 === false);
}
/* a turbine trip: 52G is open, so ST TRIP opens 41 and the AVR (G-4) */
function tcsGenTrip(U) {
  Object.assign(tcsGen(U), {
    f41: false,
    V: 0,
    eq: 0,
    efd: 0,
    zl: null,
    cmd: false,
    ex: false,
    start: false,
    x25: false,
    tx: 0,
    ty: 0,
    on25: false,
    close: false,
    mc: false,
    oV: 0,
    fr: NaN
  });
}
