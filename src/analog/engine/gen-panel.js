/* ===== GENERATOR CONTROL PANEL (user "go all" 2026-11-19, item 5: the generator panel engine) =====
   The model of the field, the AVR and the ASD is tcs-gen.js; this file is what the operator presses and reads on the panel, and the
   generator lockout relays.
   Sources (local notes document-references/_notes/gen-sync-llm-2026-11-14.txt; GEE-2015-0141 R2 SITE TEST PROCEDURE FOR GEN. CONTROL PANEL,
   GEE-2015-0173 R1 SITE TEST PROCEDURE OF GEN. PROTECTION RELAY PANEL, Generator Logic.pdf):
   - MANUAL synchronizing (GEE-2015-0141 PDF p.7): SYN 7-90R voltage RAISE / LOWER to the AVR, 7-65 speed RAISE / LOWER to the TCS (GOV),
     and the 52G CLOSE switch; "SYN. CHECK 25 ON" is needed for the close (Generator Logic.pdf p.4 1.3: 52G can be closed only while the
     synchronizing check relay 25 is operated: dV 5 %, dF 0.15 Hz, d-theta 10 deg, CSY-96-S2, GEE-2015-0141 p.26). The meters of the
     panel (D-2): voltmeter, frequency meter, synchroscope.
   - AVR AUTO / MANUAL (Generator Logic.pdf SH-G-4, AVR signals).
   - Lockout relays (GEE-2015-0173 2-3 Sequence Test, Trip Interlock and Alarm, Group A rows 1 ~ 35, Group B rows 38 ~ 68): 86G-A takes the
     protections of relay (A), 86G-B those of relay (B); each opens 52G, 52L and 41 and trips the turbine (TA-9 inputs 17 / 19, GEN./UNIT
     TRANS. PROTECTION A / B & GEN. LOCKOUT RELAY A / B). "GEN. TRANSF. LOCKOUT RELAY (86T) Operated" is an input of both groups (rows
     33 / 66). Causes: the OR of the TCS sheets SH-G-5A (86G-A) / SH-G-6A (86G-B) on the relay contacts of the generator model (24, 27,
     32, 59; elec.js anGenRelay) and 86T (the transformer protections behind it are not in these papers: the instructor operates 86T,
     world.js 'gen.86t'). 87G, 40, 46, 51V, 50, 59GN have no state in the model.
   - UNIT TRANSF./6.6kV SWGR (87T, 51N) (GEE-2015-0173 rows 31 / 66, an input of 86G-A and of 86G-B; Phase 14 KANA 2026-12-25): the RET670
     of the 6.9 kV incomer of the unit transformer TR-1A1 (K1AU3-E1-0-106, ABB XZS1-11832-A01-I2-S: sheet 1 single line, sheet 23 terminal
     diagram). Its 87T (differential, CT 4000/5 A BCT) and 51N (neutral overcurrent, CT of NGR-1A1) trip through the lockout 86AT, which
     trips the generator breaker and GCB2310 (to RCP2310, K1AU3-E1-0-105 RCP 2310 schematic (2) A07: 87T/51N TRIP), initiates the 6.9 kV
     bus transfer HBT and gives "87T/51/50N/51N TR1A1 Heavy Fault", "87T Trip", "51N Trip" to the GPP and the TCS (TCPn052 B5 / B6,
     tcs-tpc.js). The instructor raises the fault (world.js 'gen.87tu' internal fault, 'gen.51nu' 6.9 kV earth fault): a fault inside the
     zone, so the relay operates whatever its pickup. OPEN, not printed in any document read (E1-0-105, E1-0-106, GEE-2015-0173,
     GSE-2013-0083): the RET670 settings (87T minimum operate current and slopes, 51N pickup and time delay); the model operates in the
     scan the fault stands, no time delay. 86AT initiates the HBT12 transfer (elec.js anHbtInit).
   - The lockout relays are hand reset (RESET of the relay, here AN.turbine('gen', { op: 'reset86' })), refused while the cause stands.
     Only this reset: the TURBINE RESET no longer resets them (12-23; tcs-trip.js tcsTripReset, one path per action).
   AN.turbine('gen', { op, v }): op 'syn' v 'AUTO' | 'MAN'; 'avr' v 'AUTO' | 'MAN'; 'v+' / 'v-' (7-90R); 'n+' / 'n-' (7-65); 'close52g'; 'close41' / 'open41' (TCA587);
   'reset86'. Returns '' or why it was refused.
   AN.genPanel() -> the panel (AN.gen() is the meters of the generator, api.js): syn, avr, f41, c52g, kV, hz, gridHz, slip (Hz), dv (%), th (deg, the synchroscope), r25 (25 operated now),
   x84 (generator voltage established), asd (ASD1 in use), efd (pu field), fr (MANUAL set point), lo86 { a, b, t, at, bf, why }, msg. */
function tcsLo86(U) {
  const L = U.lo86 || (U.lo86 = { a: false, b: false, t: false, why: '' }),
    W = typeof window !== 'undefined' ? window.WORLD : null,
    ev = m => {
      if (typeof window !== 'undefined' && window.lsEventAdd && !(window.ENG && ENG.mode === 'mirror'))
        lsEventAdd('GEN', 'GEN', m);
    },
    op = (why, m, a = true, b = true) => {
      if (a && !L.a) ev('GEN. LOCKOUT RELAY (86G-A) OPERATED: ' + m);
      if (b && !L.b) ev('GEN. LOCKOUT RELAY (86G-B) OPERATED: ' + m);
      if ((a && !L.a) || (b && !L.b)) L.why = why;
      L.a = L.a || a;
      L.b = L.b || b;
    };
  if (W && W.ft && W.ft.has('gen.86t') && !L.t) {
    L.t = true;
    ev('GEN. TRANSF. LOCKOUT RELAY (86T) OPERATED');
  }
  if (L.t) op('86T', 'GEN. TRANSF. LOCKOUT RELAY (86T)');
  /* the unit transformer RET670 (header): 87T or 51N -> 86AT, hand reset */
  if (W && W.ft && (W.ft.has('gen.87tu') || W.ft.has('gen.51nu'))) {
    const w = [W.ft.has('gen.87tu') ? '87T' : '', W.ft.has('gen.51nu') ? '51N' : ''].filter(Boolean).join(', ');
    if (!L.at) {
      ev('UNIT TRANSF. TR-1A1 PROTECTION (' + w + ') OPERATED: LOCKOUT RELAY 86AT');
      /* 86AT trips VCB 1AM and initiates HBT12 (E1-0-106 sheet 1; E1-0-109 sheet 028 "1AM 86AT1 TRIP"): elec.js anHbtInit */
      if (typeof anHbtInit === 'function') anHbtInit(U, '1AM 86AT1 TRIP');
    }
    L.at = true;
  }
  if (L.at) op('86AT', 'UNIT TRANSF./6.6kV SWGR (87T,51N) OPERATED');
  /* 86BF2310 (elec.js an52lStep): "50BF-86BF OPERATED" to the GPP gen. protection A / B (K1AU3-E1-0-105 A09; GEE-2015-0173 rows 30 / 65) */
  L.bf = !!(U.el && U.el.bf86);
  if (L.bf) op('86BF', '50BF-86BF OPERATED');
  /* 86T and 86AT trip GCB2310 = 52L1 (K1AU3-E1-0-105 A07 "86T TRIP"; K1AU3-E1-0-106 sheet 1): a command to the breaker (elec.js) */
  if ((L.t || L.at) && typeof an52lTrip === 'function') an52lTrip(U, L.t ? '86T' : '86AT');
  /* Phase 11 (YUI): the coils of 86G-A / 86G-B = the OR of the protection relay (A) / (B) of the TCS sheets SH-G-5A / SH-G-6A (gor,
     310SD03-743 sheets 13 / 15: each relay with its timer and its 52G / 60FL gating), the contacts fed by the generator model
     (elec.js anGenRelay, port relay.gen). Before: only the 32 relay, timed and latched in turbine.js anRp32 beside the sheet */
  const ga = tcsGor('G-5A'),
    gb = tcsGor('G-6A');
  if (ga || gb) op('GPR', 'GENERATOR PROTECTION RELAY' + (ga && gb ? 'S (A) AND (B)' : ga ? ' (A)' : ' (B)') + tcsGprWhy(U), ga, gb);
  /* 86G-A / 86G-B energize the GMCB trip coils 1 / 2 (C.B. Trip 1 / 2 Command from the GPP, K1AU3-E1-0-115 p71): a command to 52G,
     which opens after its interrupting time (elec.js an52gTrip / an52gStep) */
  if ((L.a || L.b) && typeof an52gTrip === 'function') an52gTrip(U, L.a && L.b ? '86G-A / 86G-B' : L.a ? '86G-A' : '86G-B');
  return L;
}
/* the OR of a protection relay sheet to its lockout relay (tcs-sheets.js program) */
const tcsGor = sh => (typeof tcsShNet === 'function' ? tcsShNet(sh + ':gor') : 0) > 0.5;
/* the picked-up elements of the generator protection relay (port relay.gen), for the event text */
function tcsGprWhy(U) {
  const p = typeof anPortGet === 'function' ? anPortGet(U, 'relay.gen') : null,
    x = (p && p.x) || {},
    N = { r24b: '24 V/Hz 2ND STEP', r24c: '24 V/Hz 3RD STEP', r59b: '59 OVER VOLTAGE 2ND STEP', r27: '27 UNDER VOLTAGE', r32b: '2nd REVERSE POWER (32)' },
    on = Object.keys(N).filter(k => x[k] > 0.5).map(k => N[k]);
  return on.length ? ': ' + on.join(', ') : '';
}
/* the reset of the lockout relays: 86T first (its cause is the instructor's fault), then 86G-A / B (no cause standing) */
function tcsLo86Reset(U) {
  const L = U.lo86;
  if (!L || !(L.a || L.b || L.t || L.at || L.bf)) return '';
  const W = typeof window !== 'undefined' ? window.WORLD : null;
  if (L.t && W && W.ft && W.ft.has('gen.86t'))
    return 'RESET refused: 86T is still operated by the transformer protection';
  L.t = false;
  if (L.at && W && W.ft && (W.ft.has('gen.87tu') || W.ft.has('gen.51nu')))
    return 'RESET refused: 86AT is still operated by the unit transformer protection (87T / 51N)';
  L.at = false;
  if (L.bf && typeof an52lBfReset === 'function') {
    const r = an52lBfReset(U);
    if (r) return r;
  }
  L.bf = false;
  if (tcsGor('G-5A') || tcsGor('G-6A')) return 'RESET refused: a generator protection relay is still operated' + tcsGprWhy(U);
  L.a = L.b = false;
  L.why = '';
  if (typeof window !== 'undefined' && window.lsEventAdd && !(window.ENG && ENG.mode === 'mirror'))
    lsEventAdd('GEN', 'GEN', 'Generator lockout relays 86G-A / 86G-B / 86T reset');
  return '';
}
function tcsGenCmd(U, a, dry) {
  /* the mirror page writes no generator state (the engine's answer would be skipped, tcs-trip.js tcsMirror), but the operator must read
     the answer of the press on the Generator panel: the same command runs on a copy of the generator state and only its words come back
     (YUI 2026-12-27, Cold by mouse at 3600 rpm: Speed Raise / Lower, Close 41 and Close 52G showed nothing in the worker app) */
  if (!dry && typeof tcsMirror === 'function' && tcsMirror()) {
    if (a && a.op === 'reset86') return '';
    try {
      const C = Object.assign({}, U, { gen: U.gen ? JSON.parse(JSON.stringify(U.gen)) : undefined });
      return tcsGenCmd(C, a, true) || '';
    } catch (e) {
      return '';
    }
  }
  const g = tcsGen(U),
    K = TCS_GEN,
    tb = U.tb || {},
    c = U.tc,
    g52 = tb.st === 'sync' || tb.st === 'load',
    op = a && a.op,
    v = a && String(a.v || '').toUpperCase();
  if (op === 'syn') {
    if (v !== 'AUTO' && v !== 'MAN') return 'SYN: AUTO or MAN';
    g.syn = v;
    if (v === 'MAN') g.x25 = false;
    return '';
  }
  if (op === 'avr') {
    if (v !== 'AUTO' && v !== 'MAN') return 'AVR: AUTO or MAN';
    if (v === g.avr) return '';
    /* bumpless both ways: MANUAL starts from the field of the moment; AUTO starts from the voltage of the moment (off the grid) */
    if (v === 'MAN') g.fr = g.f41 ? g.efd : NaN;
    else if (!g52 && g.f41) g.vr = Math.max(0.9, Math.min(1.1, g.V / Math.max(0.01, (tb.rpm || 0) / 3600)));
    g.avr = v;
    return '';
  }
  if (op === 'v+' || op === 'v-') {
    if (!g.f41) return 'VOLTAGE RAISE / LOWER: the field switch 41 is open';
    g.oV = K.vpw;
    g.oVs = op === 'v+' ? 1 : -1;
    return '';
  }
  if (op === 'n+' || op === 'n-') {
    if (g52) return 'SPEED RAISE / LOWER: 52G is closed, the load is set on the TCS';
    if (!(c && c.step >= 3 && c.cur !== 3 && tb.rpm > 3500 && !c.trip))
      return 'SPEED RAISE / LOWER: the turbine is not held at rated speed by the TCS';
    if (op === 'n+') g.pR = K.fpw;
    else g.pL = K.fpw;
    return '';
  }
  if (op === 'close52g') {
    if (g52) return '52G is already closed';
    if (U.el && U.el.ngcp) return '52G CLOSE refused: the 230 kV line is dead (86BF2310 tripped the NGCP breakers)';
    if (g.syn !== 'MAN') return '52G CLOSE: put SYN on MANUAL (AUTO: the ASD closes 52G)';
    if (!g.f41 || g.V < K.v84) return '52G CLOSE refused: generator voltage not established (84GI)';
    if (U.el && U.el.l52 === false) return '52G CLOSE refused: 52L is open';
    if (!(c && c.cur === 5 && c.ph === 'in')) return '52G CLOSE refused: the ATS is not at SYNCH. & INITIAL LOAD';
    /* 25 at the contact: the angle the breaker meets after its closing time */
    const thc = tcsWrap(g.th + 360 * g.slip * K.tcb),
      r = K.r25,
      why = [];
    if (Math.abs(g.dv) > r.dV) why.push('voltage difference ' + (g.dv * 100).toFixed(1) + ' %');
    if (Math.abs(g.slip) > r.dF) why.push('frequency difference ' + g.slip.toFixed(2) + ' Hz');
    if (Math.abs(thc) > r.dTh) why.push('phase angle ' + thc.toFixed(0) + ' deg');
    if (why.length) {
      g.last = '52G CLOSE refused: SYN. CHECK 25 not operated (' + why.join(', ') + ')';
      return g.last;
    }
    g.mc = true;
    g.thC = thc;
    g.last = '52G closed by hand at ' + thc.toFixed(0) + ' deg';
    return '';
  }
  /* the operator station 41 CLOSE / OPEN COMMAND (TCA587 CRT TCA587_1_IKA / _JYP, to TCA833 / TCA831). CLOSE: the same gates as the
     EXCITATION AUTO START of the ATS step 4 (Generator Logic.pdf G-4: 41_CLOSE_CMD = 52G OPEN AND TURBINE RATED SPEED AND NOT 41 TRIP AND
     41 CLOSE REQ). OPEN: the plant opens 41 only with 52G open (TCA587: GEN. CB OPEN, then on GCB OPENED the FIELD SWITCH OPEN); on the
     line 41 open is a loss of field (relay 40, not in this model), so the command waits for 52G open. The field then decays with T'do */
  if (op === 'close41' || op === 'open41') {
    const ev = m => {
      if (typeof window !== 'undefined' && window.lsEventAdd && !(window.ENG && ENG.mode === 'mirror'))
        lsEventAdd('GEN', 'GEN', m);
    };
    if (op === 'close41') {
      if (g.f41) return '41 is already closed';
      if (g52) return '41 CLOSE refused: 52G is closed';
      if (c && c.trip) return '41 CLOSE refused: the turbine is tripped (41 TRIP)';
      if (!g.rated)
        return '41 CLOSE refused: turbine not at rated speed (' + Math.round(tb.rpm || 0) + ' rpm, 3550 rpm)';
      g.f41 = true;
      if (g.avr === 'MAN' && !isFinite(g.fr)) g.fr = 1;
      ev('Field switch 41 closed by the operator');
      return '';
    }
    if (!g.f41) return '41 is already open';
    if (g52) return '41 OPEN refused: 52G is closed (open 52G first)';
    g.f41 = false;
    g.x25 = false;
    g.start = false;
    ev('Field switch 41 opened by the operator');
    return '';
  }
  if (op === 'reset86') return tcsLo86Reset(U);
  return 'unknown generator panel command';
}
AN.genPanel = () => {
  const U = AN.unit;
  if (!U || !U.on || !U.tb) return null;
  const g = tcsGen(U),
    K = TCS_GEN,
    tb = U.tb,
    g52 = tb.st === 'sync' || tb.st === 'load',
    L = U.lo86 || {},
    r = K.r25,
    f = x => (isFinite(x) ? Math.round(x * 1000) / 1000 : null);
  return {
    syn: g.syn || 'AUTO',
    avr: g.avr || 'AUTO',
    f41: !!g.f41,
    c52g: g52,
    kV: f(13.8 * (g.V || 0)),
    hz: f(g.fg),
    gridHz: f(g.fgr),
    slip: f(g.slip),
    dv: f((g.dv || 0) * 100),
    th: f(g.th),
    r25: !g52 && !!g.f41 && Math.abs(g.dv) <= r.dV && Math.abs(g.slip) <= r.dF && Math.abs(g.th) <= r.dTh,
    x84: (g.V || 0) >= K.v84,
    asd: !!g.x25,
    efd: f(g.efd),
    fr: f(g.fr),
    lo86: { a: !!L.a, b: !!L.b, t: !!L.t, at: !!L.at, bf: !!L.bf, why: L.why || '' },
    msg: g.last || ''
  };
};
