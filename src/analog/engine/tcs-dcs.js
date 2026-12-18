/* The hard-wired signals TCS -> DCS (TCS I/O list 310SC90-773 rev 2, src/data/tcs-dcs.json rows 'in'), lane 0 YUA 2026-11-25 (user
   "Interconnected din dapat ang mga logic: DITL ABC TCS"). One source a signal: the DCS address takes the output of the TCE / TCA sheet that draws
   it, as the program of engine/tcs-sheets.js has it now, never a value of the plant model beside it. TCS_HW = the PI/O outputs that drive. The
   outputs of the list that are not here keep their present source; tests/lanes/integrator/tcs-dcs.cjs lists each with its reason. */
const TCS_HW = new Set(
  (
    'TCE960-8 TCE960-13 TCE960-18 TCE960-25 TCE960-26 TCE960-29 TCE960-30 TCE960-31 TCE961-8 TCE961-13 TCE970-1 TCE970-2 TCE970-3 TCE970-4 TCE970-5 TCE970-6 ' +
    'TCA980-13 TCA980-15 TCA980-16 TCA980-17 TCA980-18 TCA980-19 TCA980-20 TCA980-21 TCA990-6 TCA990-13 TCA990-18'
  ).split(' ')
);
/* the output net of a PI/O row in the program; -1 = none */
function tcsHwSlot(p, id) {
  if (!p.hw) {
    const io = window.TCE_IO_LIVE;
    p.hw = new Map();
    for (const o of window.TCE_RUN.outs(p)) {
      if (o.kind !== 'pio' || !io) continue;
      const r = (o.row && io.row(o.row) ? o.row : '') || (o.key ? io.ports['PIO:' + o.sheet + '.' + o.key] : '') || '';
      if (r && r !== 'SPARE' && !p.hw.has(r)) p.hw.set(r, o.slot);
    }
  }
  return p.hw.has(id) ? p.hw.get(id) : -1;
}
/* the value of a TCS output row that drives; undefined = the program does not run (no plant, no TCS state yet) or the row is not in TCS_HW */
function tcsHw(U, id) {
  const c = U && (U.tc || U.tco),
    p = TCS_HW.has(id) && c && c.sm && AN_TCE.n === c.sm.n && AN_TCE.n >= 0 ? tcsShProg() : null,
    k = p ? tcsHwSlot(p, id) : -1;
  return k < 0 || Number.isNaN(p.v[k]) ? undefined : p.v[k];
}
/* the start-up mode of TCA500 (its outputs to the DCS, TCA831): 'amb' 'c1' 'c2' 'warm' 'hot'; '' = the program has none now */
const TCS_HW_MODE = { amb: 'TCA980-17', c1: 'TCA980-18', c2: 'TCA980-19', warm: 'TCA980-21', hot: 'TCA980-20' };
function tcsHwMode(U) {
  for (const m in TCS_HW_MODE) if (tcsHw(U, TCS_HW_MODE[m]) > 0.5) return m;
  return '';
}
/* a new program memory beside a running plant (150 MW start, an old save): the START-UP MODE MT1 memories of TCA500 (HP first stage and reheat
   bowl) stand as the turbine was started: the mode the plant state holds */
/* Phase 14 row 78 (YUI 2026-12-12, ATS move slice 1): a new program memory beside a plant ON LOAD (150 MW start, an old save): the
   memories the start-up sequence of the sheets leaves at load stand as that run left them, or the sheet governor holds the valves at
   the INITIAL values and the FLOW DEMAND (TCE206) stays at -2 %: TCE162 FFR 018 target speed accepted, TCE053 TD 054 FORCED CLOSE
   over, TCE184 FFR 028 IP -> HP TRANSFER COMPLETE (plant tb.xfer), TCE205 I A007 LLM SET at its HL 102 % (LLM UPPER, TCA533),
   TCE196 I 005 GOV SET = the flow demand of the plant, TCE180 FFR 011 DCS CONTROL MODE as the DCS feedback I.0082 stands, TCE185
   L-RATE (LME043 AM 007) at the ATS load rate it took at the 52G close (its TR input, TCA769 MLT 005). Each memory with a reset
   priority (FFR) is set again at each settling scan of tcsShBind until the nets agree */
function tcsGovSeed(p, U) {
  const tb = U && U.tb;
  if (!tb || !(tb.st === 'load' || tb.st === 'sync')) return;
  /* the flow demand the valves stand at now (TCE207: ICV = demand / CV OPENING BIAS below the bias, CV = (demand - bias) / (1 - bias)
     above it): at the 52G close of a start-up only the ICVs pass the no-load steam */
  const B = U.cvBias || 0.2,
    g = Math.max(0, +U.gv || 0),
    fd = isFinite(tb.fd) ? tb.fd : g > 0 ? B + (1 - B) * g : B * Math.max(0, +tb.icv || 0),
    on = U.di && U.di.on && U.di.on.S && U.di.on.S.rt ? +(U.di.on.S.rt.ext[U.di.on.n] ?? U.di.on.S.rt.v[U.di.on.n]) > 0.5 : false /* I.0082 DCS CONTROL MODE ON FEEDBACK */,
    tr = p.idx.has('TCA769:mlt005') ? p.v[p.idx.get('TCA769:mlt005')] : NaN,
    S = {
      'TCE162:ffr018': { y: 1 },
      'TCE053:td054': { t: 0 },
      'TCE184:ffr028': { y: tb.xfer ? 1 : 0 },
      'TCE205:iA007': { i: 102 },
      'TCE196:i005': { i: fd * 100 },
      'TCE180:ffr011': { y: on ? 1 : 0 }
    };
  for (const [k, x] of p.keyed) {
    if (S[k]) Object.assign(x.st, S[k]);
    if (k === 'TCE185:lrA003.OUT' && x.st['AM 007'] && isFinite(tr) && !(x.st['AM 007'].y > 0)) x.st['AM 007'].y = tr;
  }
}
/* a plant on the grid (52G closed: sync / load) whose sheet memory never accepted a target speed (TCE162 FFR 018 = 0): a save or start
   state made before the sheets drove the turbine valves, or a start-up whose roll the model still makes (Phase 14 row 78: the roll moves
   to the sheets in a later part; until then the 52G close hands the valves to the sheets at the flow demand they stand at) */
function tcsGovStale(p, U) {
  if (!(U && U.tb && (U.tb.st === 'load' || U.tb.st === 'sync'))) return false;
  for (const [k, x] of p.keyed) if (k === 'TCE162:ffr018') return !(x.st && x.st.y > 0);
  return false;
}
function tcsHwSeed(p, c) {
  const k = Object.keys(TCS_HW_MODE).indexOf(c.mode);
  if (k < 0) return;
  for (const [, x] of p.keyed) if (x.t === 'M' && x.name === 'START-UP MODE MT1') x.st.m = k;
}
