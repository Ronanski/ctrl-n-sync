/* TCS motors driven by their own TCE / TCA soft logic sheets (lane 0 YUA, 2026-11-25; user "Interconnected din dapat ang mga logic. DITL ABC
   TCS"). The sheets run in the engine from the typed drawings (src/digital/tce/*.js) with the one reader (src/digital/tce-run.js TCE_RUN):
     TCE300 MOP (A) b007 / (B) b021 STS -> c.mop      TCE305 COP (A) b031 / (B) b021 STS -> c.cop
     TCE310 EOP b006 STS / SPS -> c.eop               TCA655 vapour extractor FFR 015 -> c.vex
     TCA680 gland steam exhauster mtr STS -> c.gse    TCA700 oil purifier FFR 020 -> AN_SRC.field.pur
   Input sheets: TCE040 / 042 / TCA043 / 047 / 048 (PI/O), TCE102 / 104 (discharge pressures), TCE111 (TPC signals).
   The IBD sheets TB-1 / 2 / 12 / 21 / 22, TC-28 only show the state (tcs-trip.js). Inputs (TCS_SH_IN), one source each: RUNNING = the contactor;
   ELECTRICAL TROUBLE = the MCC dead (c.empOff EMP-11, c.copOff the COP bus; EOP is DC 0; exhauster and purifier no dead MCC in the model 0);
   pressures U.loPa / loPb / loCa / loCb / loEop; the signals of the protection controllers (TCPnnnn) = tcs-tpc.js; TCA636 / TCA638 B1 and
   INITIAL = the nets of their own sheets.
   THE WHOLE PROGRAM (TCE / TCA / G sheets) runs here, once, for the engine and the page. The sheets of TCS_SH.ids drive their motor and scan
   at their own cycle; the others run beside tcs.js until their group drives, each at its own cycle, their inputs (every TCS_SH.slow s) from the TCS I/O list
   (src/digital/tce-io.js; a (TCP) connector with no source (tcs-tpc.js), a hardware status or a panel contact of the G sheets keeps its start value).
   The page shows the nets of the engine (AN.tce, engine/sync.js slot tceV).
   Memory: c.sm in the TCS state = { n: steps, pb: port -> seconds left, pur, mot: motor -> memory }; AN_TCE = the nets and the memory of
   the blocks, by name in the keyframe (engine/state.js tce). A state with none of it (new start, old save) starts from the run / AUTO flags. */
const TCS_SH = {
  ids: 'TCE300 TCE305 TCE310 TCA655 TCA680 TCA700 TCE040 TCE042 TCE102 TCE104 TCE111 TCA043 TCA047 TCA048'.split(' '),
  hold: 3 /* s, HOLD 3000 ms of HMI_DO */,
  slice: 0.1 /* s, COMM+MD cycle */,
  slow: 0.25 /* s, the I/O list feed of the sheets that do not drive yet (each scans at its own cycle) */,
  mot: {
    mopA: ['TCE300.b007', c => c.mop[0], c => c.mopAu[0], 'TCE300', 'MOP-A'],
    mopB: ['TCE300.b021', c => c.mop[1], c => c.mopAu[1], 'TCE300', 'MOP-B'],
    copA: ['TCE305.b031', c => c.cop[0], c => c.copAu[0], 'TCE305', 'COP-A'],
    copB: ['TCE305.b021', c => c.cop[1], c => c.copAu[1], 'TCE305', 'COP-B'],
    eop: ['TCE310.b006', c => c.eop, c => c.eopAu, 'TCE310', 'EOP'],
    vex: ['TCA655.mtr', c => c.vex, () => 0, 'TCA655', 'VAPOUR EXTRACTOR'],
    gse: ['TCA680.mtr', c => c.gse, c => c.gseAu, 'TCA680', 'GLAND STEAM EXHAUSTER'],
    pur: ['TCA700.mtr', () => tcsPur(), () => 0, 'TCA700', 'OIL PURIFIER']
  }
};
const tcsPur = () => !!(typeof AN_SRC !== 'undefined' && AN_SRC.field && AN_SRC.field.pur);
const tcsIbNet = (c, sh, n) => ((c.ib && c.ib.v && c.ib.v[sh] && c.ib.v[sh][n]) > 0.5 ? 1 : 0);
/* a trainer fault of one TCS oil pump (world.js AP 'tc.copA' ...): its MOTOR ELECTRICAL TROUBLE contact */
const tcsFt = k => {
  const W = typeof window !== 'undefined' ? window.WORLD : null;
  return !!(W && W.ft && W.ft.has('tc.' + k));
};
const TCS_SH_IN = {
  'PIO:TCE040.di1': (U, c) => c.cop[0],
  'PIO:TCE040.di2': (U, c) => c.copOff || tcsFt('copA'),
  'PIO:TCE040.di3': (U, c) => c.mop[0],
  'PIO:TCE040.di4': (U, c) => c.empOff || tcsFt('mopA'),
  'PIO:TCE040.di5': (U, c) => c.eop,
  'PIO:TCE040.di7': U => U.loBrg <= TCS_OIL.brgLo,
  'PIO:TCE042.di1': (U, c) => c.cop[1],
  'PIO:TCE042.di2': (U, c) => c.copOff || tcsFt('copB'),
  'PIO:TCE042.di3': (U, c) => c.mop[1],
  'PIO:TCE042.di4': (U, c) => c.empOff || tcsFt('mopB'),
  'PIO:TCE930-2': U => U.loPa,
  'PIO:TCE930-3': U => U.loCa,
  'PIO:TCE930-10': U => U.loPb,
  'PIO:TCE930-11': U => U.loCb,
  'PIO:TCE930-12': U => U.loEop,
  'PIO:TCA901-25': () => tcsPur(),
  'PIO:TCA903-23': (U, c) => c.vex,
  'PIO:TCA903-24': (U, c) => c.empOff,
  'PIO:TCA904-12': (U, c) => c.gse,
  /* Phase 11 (YUI): the pick-up contacts of the generator protection relays (A) SH-G-5A / 5B and (B) SH-G-6A / 6B = the port relay.gen
     of the generator model (elec.js anGenRelay, GEE-2015-0173 R1 settings; (B) p.41 ~ 65 has the same settings as (A), YUA read
     /mnt/project-files/yui-relay-b-2026-11-27.md). Only a map: the times, the gating and the lockout (86G-A / 86G-B) are the sheets'.
     d24b.M = the operating quantity (V/Hz %) of the inverse time element (tce-run.js TINV), its PLANT port. The contacts with no
     model state (r87, r59g, r40a / b, r46a / b, r51, r50, r78, r60) are not fed: NOT MODELLED (no value used) */
  ...Object.fromEntries(
    ['5A', '5B', '6A', '6B'].flatMap(g =>
      (g[1] === 'A' ? ['r24a', 'r24b', 'r24c', 'r59a', 'r59b', 'r27', 'r32a', 'r32b'] : ['r81l1', 'r81l2', 'r81h1', 'r81h2']).map(k => ['PLANT:G-' + g + '.' + k, U => tcsRelGen(U, k)])
    )
  ),
  /* the auxiliary contacts of the generator breaker 52G on SH-G-1A (CLOSE / OPEN of the breaker box, out as "52G CLOSED" to SH-G-5A /
     6A / 8A / 4 / 2B / 1B) = the breaker of the generator model, port gen x.b52g (closed in sync / load) */
  'PLANT:G-1A.cl': U => tcsB52g(U),
  'PLANT:G-1A.op': U => 1 - tcsB52g(U),
  'PLANT:G-5A.d24b.M': U => tcsRelGen(U, 'vhz'),
  'PLANT:G-6A.d24b.M': U => tcsRelGen(U, 'vhz')
};
const tcsB52g = U => {
  const p = typeof anPortGet === 'function' ? anPortGet(U, 'gen') : null;
  return p && p.x && isFinite(p.x.b52g) ? +p.x.b52g : 0; /* no port yet (a start before the plant runs, an old save): not on line */
};
const tcsRelGen = (U, k) => {
  const p = typeof anPortGet === 'function' ? anPortGet(U, 'relay.gen') : null;
  return p && p.x ? p.x[k] : NaN;
};
let tcsShP = null; /* the compiled program; null = no sheets in this build (yet) */
/* sm / n: the c.sm the memory belongs to and its step count (a LOAD puts other values in the same object); ld: the memory of a keyframe */
const AN_TCE = { sm: null, n: -1, ld: null };
function tcsShProg() {
  if (tcsShP) return tcsShP;
  const R = window.TCE_RUN,
    L = (window.TCE_SHEETS || []).filter(s => /^(TC[AE]|G-)/.test(s.id || ''));
  if (!R || TCS_SH.ids.some(id => !L.some(s => s.id === id))) return null;
  const p = R.compile(L),
    io = window.TCE_IO_LIVE,
    ch = n => (/ ERR$/.test(n) ? '' : n.split(' ')[0]);
  /* the TCS hardware status the sheets read from the system sheet TCT040 (not in the app): its "NORMAL" contacts stand at 1, as the app has
     no hardware fault (the same as the PI/O channel ERR = 0 below). TCA819 A9 / A10 EHG CPU (A) / (B) NORMAL, TCA817 A16 MODBUS IF DI P.S.
     NORMAL (GXR15); the ABNORMAL / TROUBLE / TEMP. HIGH contacts of TCT040 stay 0. At 0 these latched TCA817 / TCA819 abnormal and kept
     CRI 1.2 TCS NORMAL (TCA532 NOT 001) off for good */
  p.ok = ['CON:TCT040.A9', 'CON:TCT040.A10', 'CON:TCT040.A16'].filter(n => p.idx.has(n)).map(n => p.idx.get(n));
  for (const i of p.ok) p.v[i] = 1;
  p.v0 = p.v.slice();
  p.drv = p.plan.filter(q => TCS_SH.ids.includes(q.id));
  p.rest = p.plan.filter(q => !TCS_SH.ids.includes(q.id) && q.cyc > 0);
  p.tpc = tcsTpcPorts(p);
  /* the push buttons the program reads: the CRT ones, and the DCS commands of the Turbine Modbus list into the sheets (CON:TCT090.n, TCT090
     DO1 ~ DO13: 1 / 2 gland seal TCA636 / 638, 3 ATS AUTO / 4 ATS OFF TCA501, 5 ~ 13 STEP 0 ~ 8 push button TCA520 ~ TCA528) */
  p.crt = p.ports.filter(n => /^CRT:|^CON:TCT090\.\d+$/.test(n)).map(n => [p.idx.get(n), n]);
  p.in = p.ports.filter(n => TCS_SH_IN[ch(n)]).map(n => [p.idx.get(n), TCS_SH_IN[ch(n)]]);
  /* the other PI/O inputs: the TCS I/O list. ERR = channel error: the app has no card fault (0) */
  p.io = io ? p.ports.filter(n => /^PIO:/.test(n) && ch(n) && !TCS_SH_IN[ch(n)]).map(n => [p.idx.get(n), ch(n)]) : [];
  p.fed = p.tt = p.t = 0;
  p.keyed = [];
  for (const q of p.plan) for (const x of q.nodes) if (x.st) p.keyed.push([x.t === 'M' ? p.names[Object.values(x.outs)[0]] : p.names[x.out], x]);
  tcsShP = p;
  if (AN_TCE.ld) tcsShPut(p, AN_TCE.ld); /* a save loaded before the program was compiled */
  AN_TCE.ld = null;
  return p;
}
function tcsSm(c) {
  if (c.sm && c.sm.mot) return c.sm;
  tcsOilInit(c);
  tcsDevInit(c);
  if (c.eopAu == null) c.eopAu = !!c.eopArm;
  c.sm = { n: 0, pb: {}, pur: tcsPur(), mot: {} };
  AN_TCE.n = -1;
  for (const k in TCS_SH.mot) {
    const [m, run, au] = TCS_SH.mot[k],
      on = run(c) ? 1 : 0;
    c.sm.mot[m] = { auto: au(c) ? 1 : 0, on, seen: on };
  }
  return c.sm;
}
const tcsShMot = (c, k) => {
  const sm = tcsSm(c),
    m = TCS_SH.mot[k][0];
  return (sm.mot[m] = sm.mot[m] || {});
};
function tcsShFeed(p, U, c, h) {
  for (const i of p.ok || []) p.v[i] = 1; /* the TCS hardware NORMAL contacts (tcsShProg): a keyframe from before 2026-12-12 holds 0 */
  for (const [i, f] of p.in) {
    const x = +f(U, c);
    if (isFinite(x)) p.v[i] = x;
  }
  tcsTpcFeed(p, U, c, h); /* h: the slice, for the timers of the TPC logic (tcs-tpc.js) */
}
/* the value of a net now (tcs.js tcsIO, the page) */
const tcsShNet = n => {
  const p = tcsShProg();
  return p && p.idx.has(n) ? p.v[p.idx.get(n)] : undefined;
};
const tcsShIsMot = x => x.t === 'M' && x.name === 'MOTOR STANDARD';
/* the memory o of a keyframe into the program (the motors: c.sm, at tcsShBind); none = the start values */
function tcsShPut(p, o) {
  for (const [key, x] of p.keyed) x.st = (o && o.st[key]) || {};
  p.v.set(p.v0);
  if (o) for (const n in o.v) if (p.idx.has(n)) p.v[p.idx.get(n)] = o.v[n];
  for (const q of p.plan) q.acc = (o && +o.acc[q.id]) || 0;
  p.tt = (o && +o.tt) || 0;
  p.vtc = (o && +o.vtc) || 0 /* the valve loop time carried to the next scan window (tcsShSlow) */;
}
function tcsShBind(p, U, c) {
  const sm = tcsSm(c);
  if (AN_TCE.sm === sm && AN_TCE.n === sm.n) return sm;
  /* the memory that is in the program is the one of this plant (a keyframe, or the mirror of the page): it goes on */
  const own = AN_TCE.n === sm.n;
  if (!own) tcsShPut(p, null);
  AN_TCE.sm = sm;
  AN_TCE.n = sm.n;
  for (const [key, x] of p.keyed)
    if (tcsShIsMot(x)) {
      const k = key.replace(':', '.').replace(/\.[A-Z]+$/, '');
      x.st = sm.mot[k] || (sm.mot[k] = {});
    }
  /* a new memory: the nets take the run states before any command goes to a motor (no time passes) */
  if (!own) {
    tcsHwSeed(p, c); /* the start-up mode the plant holds (tcs-dcs.js) */
    /* the controllers are in service already: INITIAL (TCE050 tp002 / TCA100 tpA001, 10 s) is over */
    for (let i = 0; i < 48; i++) tcsShSlow(p, window.TCE_RUN, U, TCS_SH.slow);
    tcsShFeed(p, U, c);
    for (let i = 0; i < 2; i++) for (const q of p.drv) window.TCE_RUN.scan(p, q, 0);
  }
  return sm;
}
/* Phase 14 row 78 (ATS move): the GOV SET and LLM SET of the CRT (AN.turbine('gov' | 'llm'), tcs.js tcsGovCmd) go into the sheets
   through their CRT OPE INC/DEC macros (TCE196 004 LME025, TCE205 006 LME026, tce-run.js): in manual the operator holds SYNCHRO and the
   set value SV-C is the target, so MANU = SYNCHRO and PERM, and OUT = SV-C - Z (Z = the set now), +-1 per scan, drives the integrator
   (I 005 / I 102) to it. Out of manual both are released and the set follows X (the DCS target / the governor follow) */
function tcsShSv(p, U) {
  const tb = U && U.tb;
  if (!tb) return;
  const put = (sh, man, sv) => {
    const a = p.idx.get('CRT:' + sh + '.crt.SYNCHRO'),
      b = p.idx.get('CRT:' + sh + '.crt.SV-C');
    if (a == null || b == null || !man || !isFinite(sv)) return;
    p.v[a] = 1;
    p.v[b] = sv;
  };
  put('TCE196', tb.govMan, (100 * tb.gov) / TCS_FD);
  put('TCE205', tb.llmMan, (100 * tb.llmSv) / TCS_FD);
  /* the TARGET LOAD of the TCS panel (tb.aim, MW) on the CRT INC/DEC macro of TCE194 (I 004, 0 .. 155.0 MW) while the unit is on load;
     the sheet itself holds it (PERM A005: TRANSFER REGION COMPLETE(IP) and A015) and tracks GEN. MW in DCS CONTROL ON */
  put('TCE194', tb.st === 'load', tb.aim);
}
/* a CRT push button of the program ('CRT:TCE300.b007.START', 'CRT:TCA501.TCA501_1_IYS'): '' or the reason */
function tcsShPress(c, port, sec) {
  const p = tcsShProg();
  if (!p || !p.crt.some(x => x[1] === port)) return 'No TCS push button ' + port;
  const m = /^(CRT:[^.]+\.[^.]+)\.(START|STOP|AUTO|MANUAL|RESET)$/.exec(port),
    pb = tcsSm(c).pb,
    other = m && { START: 'STOP', STOP: 'START', AUTO: 'MANUAL', MANUAL: 'AUTO' }[m[2]];
  if (other) delete pb[m[1] + '.' + other];
  pb[port] = sec > 0 ? +sec : TCS_SH.hold;
  return '';
}
/* the DCS command n of the Turbine Modbus list (TCT090 DO n, see p.crt) into the sheets, held as the HMI_DO HOLD 3000 ms */
const tcsShDcs = (c, n) => tcsShPress(c, 'CON:TCT090.' + n);
/* the CRT push button `tag` of a TCS sheet with its CRT AVAILABLE (_IYS, the AND of every CRT select of TCE160 / TCE161 / TCE184 / TCA501) */
const tcsShCrt = (c, sheet, tag) => tcsShPress(c, 'CRT:' + sheet + '.' + sheet + '_1_' + tag) || tcsShPress(c, 'CRT:' + sheet + '.' + sheet + '_1_IYS');
/* START / STOP need MANUAL (MOTOR STANDARD, IBD 310SC90-794 sheet 14) */
function tcsShOp(c, k, op) {
  const t = TCS_SH.mot[k],
    b = { start: 'START', stop: 'STOP', auto: 'AUTO', man: 'MANUAL', reset: 'RESET' }[op];
  if (!t) return 'Unknown pump: ' + k;
  if (!b) return 'Unknown command: ' + op;
  const pb = tcsSm(c).pb,
    P = 'CRT:' + t[0] + '.',
    auto = pb[P + 'MANUAL'] > 0 ? false : pb[P + 'AUTO'] > 0 || !!tcsShMot(c, k).auto;
  if ((op === 'start' || op === 'stop') && auto) return t[4] + ' is in AUTO: set MANUAL first, then ' + b + ' (SOP; ' + t[3] + ')';
  /* controls audit 2026-12-26 (Cold line-up, by mouse): COP-A START with no main oil pump running was taken by the sheet and dropped in
     the same scan (MOTOR STANDARD: stop = STOP ABSOLUTE, the TRP pin = TCE305 BEARING OIL PRESS. VERY LOW TRIP of TCE111), and the
     faceplate said EXECUTED. A START refused by the sheet's own STOP ABSOLUTE (TRP) or MOTOR ELECTRICAL TROUBLE (EF) now says which */
  if (op === 'start') {
    const why = tcsShHold(t);
    if (why) return t[4] + ' START not taken: ' + why + ' (' + t[3] + ')';
  }
  return tcsShPress(c, P + b);
}
/* the pins of a MOTOR STANDARD that hold its start off now: TRP (STOP ABSOLUTE) and EF (MOTOR ELECTRICAL TROUBLE), named by the sheet
   connector that feeds them (TCE_SHEETS c: [key, 'in', .., text]); '' = nothing holds it */
function tcsShHold(t) {
  const p = tcsShProg();
  if (!p || !p.keyed) return '';
  const k0 = t[0].replace('.', ':') + '.',
    x = (p.keyed.find(([k]) => String(k || '').startsWith(k0)) || [])[1];
  if (!x || !x.ins) return '';
  const nm = i => {
      /* the net is the source block (TCE111:tid2.OUT): the text is the input connector of the motor's own sheet from that sheet */
      const n = String(p.names[i] || ''),
        src = (/^([A-Z]+\d+):/.exec(n) || [])[1],
        sh = typeof window !== 'undefined' && (window.TCE_SHEETS || []).find(q => q.id === t[3]),
        cs = sh ? (sh.c || []).filter(q => q[1] === 'in' && (q[6] || []).includes(src)) : [];
      return cs.length === 1 && cs[0][5] ? cs[0][5] + ' (' + src + ')' : n;
    },
    on = pin => x.ins[pin] != null && p.v[x.ins[pin]] > 0.5;
  return on('TRP') ? 'STOP ABSOLUTE ' + nm(x.ins.TRP) + ' is on' : on('EF') ? nm(x.ins.EF) + ' is on' : '';
}
/* every step of the oil model, after the pressures (tcs.js tcsOil) */
function tcsSheets(U, c, dt) {
  const p = tcsShProg();
  if (!p || !(dt > 0)) return;
  const R = window.TCE_RUN,
    sm = tcsShBind(p, U, c),
    v = p.v,
    s = n => v[p.idx.get(n)] > 0.5;
  /* the local panel started or stopped the purifier since the last step */
  if (tcsPur() !== !!sm.pur) tcsShMot(c, 'pur').on = tcsPur() ? 1 : 0;
  for (let n = Math.max(1, Math.ceil(dt / TCS_SH.slice - 1e-9)), h = dt / n; n > 0; n--) {
    tcsShFeed(p, U, c, h);
    for (const [i, q] of p.crt) v[i] = sm.pb[q] > 0 ? 1 : 0;
    tcsShSv(p, U);
    for (const q of p.drv) for (q.acc += h; q.acc >= q.cyc - 1e-9; q.acc -= q.cyc) R.scan(p, q, q.cyc);
    tcsShSlow(p, R, U, h);
    for (const q in sm.pb) if (!((sm.pb[q] -= h) > 1e-9)) delete sm.pb[q];
    c.mop = [s('TCE300:b007.STS'), s('TCE300:b021.STS')];
    c.cop = [s('TCE305:b031.STS'), s('TCE305:b021.STS')];
    if (s('TCE310:b006.STS')) c.eop = true;
    else if (s('TCE310:b006.SPS')) c.eop = false;
    c.vex = s('TCA655:ffr015');
    c.gse = s('TCA680:mtr.STS');
    if (typeof AN_SRC !== 'undefined' && AN_SRC.field) AN_SRC.field.pur = s('TCA700:ffr020');
  }
  sm.pur = tcsPur();
  const au = k => !!tcsShMot(c, k).auto;
  c.mopAu = [au('mopA'), au('mopB')];
  c.copAu = [au('copA'), au('copB')];
  c.eopAu = au('eop');
  c.gseAu = au('gse');
  tcsOilSet(c);
  p.t += dt; /* the time the program has run, s (TCE.status) */
  AN_TCE.n = sm.n = (+sm.n || 0) + 1;
}
/* the sheets that do not drive yet: their inputs from the TCS I/O list every TCS_SH.slow s; each sheet scans at its own drawing cycle
   (10 / 30 / 100 ms; a longer cycle at its cycle), as the drive sheets (Phase 3, 2026-11-25: was one scan of 0.25 s) */
function tcsShSlow(p, R, U, h) {
  p.tt += h;
  if (p.tt < TCS_SH.slow - 1e-9) return;
  const d = p.tt,
    io = window.TCE_IO_LIVE;
  p.tt = 0;
  if (io) {
    let n = 0;
    io.batch(U, () => {
      for (const [i, k] of p.io) {
        const x = io.read(U, k);
        if (isFinite(x)) (p.v[i] = x), n++;
      }
    });
    p.fed = n;
  }
  /* Trigger_of_LOGIC_1 (system signal; TCE144 gives it from the L-timing of the speed pulse input card): TCE168 SPEED UP CONTROL scans on
     it (page 118 "trigger Trigger-of_LOGIC_1, cycle 990 ms") and TCE169 A 008 takes the speed up control signal (a PIV increment) only on
     it, so it is 1 for the one TCE169 scan after each TCE168 scan and 0 on the others (Phase 14, YUI 2026-12-13: never set, the port read
     0 and the speed up signal never reached GOV.SET, so the turbine did not roll on the sheets) */
  /* the scans in time order (a controller runs all its sheets each cycle, in sheet order), not sheet after sheet over the whole d: a one
     scan signal (the trigger, a PIV increment) then reaches the next sheets in the same cycle */
  const trg = p.idx.get('SYS:Trigger_of_LOGIC_1'),
    ev = [];
  p.rest.forEach((q, o) => {
    const a0 = q.acc;
    let k = 0;
    for (q.acc += d; q.acc >= q.cyc - 1e-9; q.acc -= q.cyc) ev.push([++k * q.cyc - a0, o, q]);
  });
  ev.sort((x, y) => (Math.abs(x[0] - y[0]) > 1e-9 ? x[0] - y[0] : x[1] - y[1]));
  let fire = 0,
    tv = -(+p.vtc || 0);
  /* Phase 14 (YUI 2026-12-18): the valve loop at the EHG cycle: before each scan of TCE064 (the first stage pressure input of TCE206 PRESS
     COMPENSATE) the CV / ICV servos move for the time since the last one and PT-ST1001 follows them (unit.js anTbSub) */
  const sub = typeof anTbSub === 'function',
    fst = p.fst || (p.fst = [70, 72, 74].flatMap(s => [1, 2, 3].map(n => p.idx.get('CON:TCP' + (1000 * n + s) + '.D5'))).filter(i => i !== undefined));
  for (const [t, , q] of ev) {
    if (sub && q.id === 'TCE064') {
      if (anTbSub(U, t - tv)) {
        const x = tcsFst(U);
        if (isFinite(x)) for (const i of fst) p.v[i] = x;
      }
      tv = t;
    }
    if (trg !== undefined && q.id === 'TCE169') p.v[trg] = fire ? 1 : 0;
    R.scan(p, q, q.cyc);
    if (q.id === 'TCE168') fire = 1;
    else if (q.id === 'TCE169') fire = 0;
  }
  if (trg !== undefined) p.v[trg] = 0;
  p.vtc = sub && U.tb && U.tb.sub ? d - tv : 0;
}
/* the keyframe (engine/state.js): the nets that left their start value by name and the block memories; the motors are in c.sm */
function tcsShSave() {
  const p = tcsShP;
  /* KANA 2026-12-25: a memory loaded before the program was compiled (AN_TCE.ld, tcsShLoad) is the memory: a keyframe taken then kept
     none (null), so Reset + 150 MW on a fresh page and after a run gave two states (tests/regress/reset_clean.js) */
  if (!p) return AN_TCE.n < 0 ? null : AN_TCE.ld;
  if (AN_TCE.n < 0) return null;
  const o = { n: AN_TCE.n, tt: p.tt, vtc: p.vtc || 0, v: {}, st: {}, acc: {} };
  for (let i = 0; i < p.names.length; i++) if (!Object.is(p.v[i], p.v0[i])) o.v[p.names[i]] = p.v[i];
  for (const [key, x] of p.keyed) if (!tcsShIsMot(x) && Object.keys(x.st).length) o.st[key] = x.st;
  for (const q of p.plan) if (q.acc) o.acc[q.id] = q.acc;
  return o;
}
function tcsShLoad(o) {
  AN_TCE.n = o ? o.n : -1;
  AN_TCE.sm = null;
  AN_TCE.ld = tcsShP ? null : o || null;
  if (tcsShP) tcsShPut(tcsShP, o);
}
/* the mirror (engine/sync.js): the block memories as text, one entry a block ('' = none or a motor: c.sm), and the run time */
const tcsShNum = (k, v) => (typeof v === 'number' && !isFinite(v) ? { $n: String(v) } : v);
const tcsShMem = () => {
  const p = tcsShProg();
  if (!p || AN_TCE.n < 0) return null;
  return p.keyed.map(([, x]) => {
    if (tcsShIsMot(x)) return '';
    for (const k in x.st) return JSON.stringify(x.st, tcsShNum);
    return '';
  });
};
function tcsShMemPut(L) {
  const p = tcsShProg();
  if (!p) return;
  for (let i = 0; i < L.length; i += 2) {
    const x = p.keyed[L[i]] && p.keyed[L[i]][1];
    if (x && !tcsShIsMot(x)) x.st = L[i + 1] ? JSON.parse(L[i + 1], (k, v) => (v && v.$n ? Number(v.$n) : v)) : {};
  }
}
const tcsShTime = () => {
  const p = tcsShProg();
  return p && AN_TCE.n >= 0 ? { n: AN_TCE.n, tt: p.tt, vtc: p.vtc || 0, t: p.t, fed: p.fed, a: p.plan.map(q => q.acc || 0) } : null;
};
function tcsShTimePut(d) {
  const p = tcsShProg();
  if (!p) return;
  if (!d) return void tcsShLoad(null);
  AN_TCE.n = d.n;
  AN_TCE.sm = null;
  p.tt = d.tt;
  p.vtc = d.vtc || 0;
  p.t = d.t;
  p.fed = d.fed;
  p.plan.forEach((q, i) => (q.acc = d.a[i] || 0));
}
