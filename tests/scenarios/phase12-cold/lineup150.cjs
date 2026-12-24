/* KANA 2026-12-23: THE ON-LOAD LINE-UP the Cold chain never made. Read from the Cold chain 150 MW save (phase14/cold-150mw-lineup-held-
   2026-12-22) against the sheets: every DCS valve / pump / station that normal running has in REMOTE / AUTO / in service and the save had
   in LOCAL / MANUAL / stopped (list and effects: docs/versions/updates/phase14-kana-onload-lineup-2026-12-23.md). One function, run in the
   page (base.cjs) or in the headless world (tools/trace/world.cjs E.js): the field operator turns the LOCAL / REMOTE selectors to REMOTE,
   then the CRT AUTO push buttons and the TCS pump AUTO; the ABC stations go to AUTO by their faceplate A (TOP.auto in the page). Only what
   is not yet made is touched, so it can run on any save. Standby equipment stays stopped: only its selector goes to REMOTE / AUTO, so the
   logic can start it (DCS standby auto start, TCS auto start on low oil pressure) */
const LINEUP = {
  /* the LOCAL / REMOTE selectors in the field (input rows "... REMOTE (MODE) (SELECTED)" with an I. address) */
  rem: ['DITL-22 #B', 'DITL-22 #D', 'DITL-29A #C', 'DITL-30 #C', 'DITL-111', 'DITL-111 #B', 'DITL-112 #C', 'DITL-52', 'DITL-53', 'DITL-55', 'DITL-64', 'DITL-65',
    'DITL-75', 'DITL-87', 'DITL-94', 'DITL-95', 'DITL-96', 'DITL-97', 'DITL-98', 'DITL-99', 'DITL-100', 'DITL-101', 'DITL-102', 'DITL-103', 'DITL-104',
    'DITL-105', 'DITL-106', 'DITL-107', 'DITL-108', 'DITL-109', 'DITL-110', 'DITL-116', 'DITL-80S', 'DITL-80M', 'DITL-38', 'DITL-38 #MV-BD1002',
    'DITL-38 #MV-FW1391', 'DITL-38 #MV-FW1002', 'DITL-38 #MV-FW1392', 'DITL-69', 'DITL-70', 'DITL-71'],
  /* the CRT AUTO selection of the motor operated valves (a MANUAL MODE SELECTED output = 1 -> AUTO) */
  auto: ['DITL-52', 'DITL-53', 'DITL-55', 'DITL-62', 'DITL-63', 'DITL-67', 'DITL-68', 'DITL-73', 'DITL-74', 'DITL-75', 'DITL-79', 'DITL-80', 'DITL-81',
    'DITL-83', 'DITL-88', 'DITL-89', 'DITL-94', 'DITL-95', 'DITL-96', 'DITL-97', 'DITL-98', 'DITL-99', 'DITL-100', 'DITL-101', 'DITL-102', 'DITL-103',
    'DITL-104', 'DITL-105', 'DITL-106', 'DITL-107', 'DITL-108', 'DITL-109', 'DITL-110', 'DITL-116', 'DITL-121'],
  /* the standby pumps whose CRT AUTO is a memory row with no MANUAL output on the sheet: the BFWP auxiliary lube oil pumps (DITL-22, A / B of
     each BFWP; M.1082 / 1092 / 1052 / 1062 AUTO MODE SELECTED, all four AUTO in the 150 MW start). The Cold chain had them MANUAL: a trip of
     BFWP A AUX. LOP A left LOP B stopped, BFWP A LUB. OIL PRESS. LOW tripped BFWP A in 6 s (KANA trip test 2026-12-23) */
  stby: ['DITL-22', 'DITL-22 #B', 'DITL-22 #C', 'DITL-22 #D'],
  /* the pump groups that run two at load: the seawater pumps (Sea Water Mass Balance K1AU3-MB-020: 2 x 18,900 m3/h = the 37,800 m3/h normal
     flow; the 150 MW start runs two). The Cold chain ran SWP A alone: its trip stopped the seawater booster pump too (no SWP RUNNING in
     the scan, DITL-30 rows 17 ~ 19) and no booster took over (KANA trip test 2026-12-23). The operator puts the next stopped pump in
     MANUAL and starts it (the DCS START P.B. is taken only in MANUAL), the one left stopped goes to AUTO as the standby */
  two: [['DITL-29A', 'DITL-29A #B', 'DITL-29A #C']],
  /* the debris filter panels: [push button row, IN OPERATION output row] (0-based) of DITL-39 */
  df: [[7, 3], [18, 14]],
  /* the condenser outlet valves (field) to the model line-up AN.swV0() */
  swv: ['V-SW1009', 'V-SW1010'],
  /* the MOVs normal running has OPEN that the Cold chain left shut (DITL-38 OPEN P.B.): the standby BFWP B discharge MV-FW1002 (shut, the
     standby pump starts on a BFWP A trip but gives no water: drum LOW-LOW MFT in 40 s, KANA trip test 2026-12-23) and the continuous
     blowdown MV-BD1002 (open in the 150 MW start) */
  open: ['DITL-38 #MV-FW1002', 'DITL-38 #MV-BD1002'],
  /* KANA 2026-12-24 (alarm list read at 150 MW): No.1 LP heater was left out of service by the Cold chain (inlet / outlet MOV DITL-69 / 70
     shut, bypass MOV DITL-71 open): No.2 LPH inlet TT-CD1102 37.7 C, LOW 57 of the alarm list (the 150 MW start: 70.4 C, heater in).
     The heater goes in by its CRT REINSTATE HTR #1 P.B. (DITL-69 input row 4, a PULSE TR23 to DITL-70 row 4 / DITL-71 row 15). Read
     from the sheets (KANA 2026-12-24, 150 MW hold save): one press opens the outlet MOV (DITL-70 open FF); the inlet MOV open FF of
     DITL-69 (set: the REINSTATE pulse) is held reset while the bypass MOV is FULLY OPEN and the ISOLATE memory's OFF DELAY still
     stands, and the bypass close FF of DITL-71 is reset again before the inlet is open. So the operator presses REINSTATE again, once a
     guard round (base.cjs), until inlet and outlet are FULLY OPEN and the bypass FULLY CLOSED */
  reinstate: [['DITL-69', 'REINSTATE HTR #1 PB', [['DITL-69', 'INLET COND SHUT-OFF MOV FULLY CLOSED'], ['DITL-70', 'OUTLET COND SHUT-OFF MOV FULLY CLOSED'], ['DITL-71', 'BYPASS SHUT-OFF MOV FULLY OPEN']]]],
  /* the chemical dosing pumps the field operator starts (no DCS start; I/O list STN101 MIR-Z1107A ~ Z1109B running contacts): phosphate
     Z-1107A, amine Z-1108A, carbohydrazide Z-1109A, A running and B standby as in the 150 MW start. The Cold chain had all stopped: the
     economizer inlet dissolved oxygen AT-SP1010 10 ppb, HIGH-HIGH 4.4 (unit.js AN_CHEM: the carbohydrazide takes the oxygen) */
  chem: ['tspA', 'amnA', 'chzA'],
  /* the ABC stations (faceplate A) */
  abc: ['TICAS1001', 'TICAS1017', 'PICAS1005', 'PICDO1008', 'PICCD1104', 'HICBR1391'],
  /* the SV the operator types with the A of a station (tools/model/operator-values.cjs key): the deaerator pegging stays a backup on
     load (PEG_SV 1.0 below HB case 7 1.03 kg/cm2 g); a Warm / Hot start comes to the sync with the trip SV 3.5 of M.0124 still in it */
  abcSv: { PICCD1104: 'PEG_SV' },
  /* the ABC stations a sheet forces to MANUAL at low load or after a trip and that never return by themselves (.MAN holds, CLAUDE.md 2): the
     operator puts them back to A once the force is gone, checked again on every guard round (base.cjs backGuard), not once, because a
     load-down below the force limit and back sets them MANUAL again. Found 2026-12-23 (KANA scan: station MANUAL in a save, AUTO in the
     150 MW start, its force-manual address 0): O2 trim AICFG112 (ABC-002 M.0103 "O2 CONTROL FORCE MANUAL", below 220 T/H main steam;
     Cold 90 MW save MANUAL 50 %), SOx AICFG10571 (ABC-005 M.0148) and FA blower A flow FICFA1055A (ABC-014 M.0266) (Warm / Hot 150 and
     90 MW saves MANUAL after the trip). Only above 220 T/H main steam, as AOI's acceptance operator (PR 902) */
  back: ['AICFG112', 'AICFG10571', 'FICFA1055A'],
  /* and to REMOTE after AUTO: ABC-002 AMT #11 is the SV switch of AICFG112, REMOTE = the drawn O2 curve S1-LN16 + LN17 (MARIA 2026-11-29) */
  backRem: ['AICFG112'],
  /* the TCS standby oil pumps to AUTO (TCE300 / 305 / 310 CRT AUTO), the oil purifier P-1941 at its local panel */
  tcs: ['mopB', 'copB', 'eop']
};
/* page / world side: a heater still out of service gets one REINSTATE press (LINEUP.reinstate); returns what it did */
function reinstate(L, dry) {
  const out = [],
    all = S.sheets.concat(WORLD.inst || []),
    sh = t => all.find(x => x.name.endsWith(')' + t) || x.name === t),
    svc = (a, r) => String((DUI.rowInfo(a, r) || {}).svc || '');
  if (!dry) WORLD.live = true;
  for (const [t, pb, out1] of L.reinstate || []) {
    const a = sh(t);
    if (!a) { out.push(t + ' missing'); continue; }
    const on = ([d, n]) => { const b = sh(d); return !!b && (DUI.outs(b) || []).some(o => o.name.indexOf(n) >= 0 && DUI.outVal(b, o.row)); };
    if (!out1.some(on)) continue;
    for (let r = 0; r < a.rows.length; r++) if (svc(a, r).indexOf(pb) >= 0) { if (dry) dry.push({ sh: t, r }); else WORLD.dpress(a.name, r); out.push(t + ' r' + (r + 1) + ' ' + pb); break; }
  }
  return out;
}
/* page / world side: returns what it did. dry (an array, the live run of base.cjs): nothing is pressed; each step goes into dry as
   { sh, r, act, k } (sheet, row, faceplate button; k = field / tcs / sw / chem for the steps that are no DITL row) and the live run presses
   them on the screen in this order (coordinator 2026-12-24: JS is read-only in a live test) */
function lineup150(L, dry) {
  const D = (rec, f) => (dry ? (dry.push(rec), true) : f()),
    nm = a => a.name.replace(/^\(\w+\)\s*/, '');
  const out = [],
    all = S.sheets.concat(WORLD.inst || []),
    sh = t => all.find(x => x.name.endsWith(')' + t) || x.name === t),
    svc = (a, r) => String((DUI.rowInfo(a, r) || {}).svc || ''),
    rv = (a, r) => !!DUI.rowVal(a, r),
    field = (a, r) => D({ sh: nm(a), r, act: 'REMOTE' }, () => (typeof LS_OP !== 'undefined' && LS_OP.fieldRow ? LS_OP.fieldRow(a.name, r, 1, 'REMOTE (on-load line-up)') : ((a.sig = a.sig || {})[r + ':S'] = true)));
  if (!dry) WORLD.live = true;
  for (const t of L.rem) {
    const a = sh(t);
    if (!a) { out.push(t + ' missing'); continue; }
    for (let r = 0; r < a.rows.length; r++) if (/\bREMOTE( MODE)?( SELECTED)?$/.test(svc(a, r)) && !/LOCAL/.test(svc(a, r)) && !rv(a, r)) { field(a, r); out.push(t + ' r' + (r + 1) + ' REMOTE'); }
  }
  dry || (WORLD.tick && WORLD.tick(0.5));
  for (const t of L.auto.concat(L.stby || [])) {
    const a = sh(t);
    if (!a) { out.push(t + ' missing'); continue; }
    const man = (L.stby || []).includes(t) || (DUI.outs(a) || []).some(o => /MANUAL (MODE )?SELECTED/.test(o.name) && DUI.outVal(a, o.row));
    if (!man) continue;
    /* the CRT AUTO selection is a memory row (M.xxxx "... AUTO MODE SELECTED", the AUTO PB row is the same address): the faceplate AUTO
       sets it and it stays (op-api.js dsel / amRow), a pulse of the AUTO PB row alone does not hold it */
    for (let r = 0; r < a.rows.length; r++)
      if (/AUTO (MODE )?SELECTED?$|AUTO PB$/.test(svc(a, r)) && !/REMOTE/.test(svc(a, r)) && !rv(a, r)) {
        D({ sh: nm(a), r, act: 'AUTO' }, () => { if (typeof LS_OP !== 'undefined' && LS_OP.dsel) LS_OP.dsel(a.name, r, 1, 'AUTO (on-load line-up)');
        else (a.sig = a.sig || {})[r + ':S'] = true; });
        out.push(t + ' r' + (r + 1) + ' AUTO');
      }
  }
  dry || (WORLD.tick && WORLD.tick(0.5));
  const run = a => (DUI.outs(a) || []).some(o => /RUNNING/.test(o.name) && !/NOT|STOP/.test(o.name) && DUI.outVal(a, o.row)),
    autoRows = a => [...Array(a.rows.length).keys()].filter(r => /AUTO MODE SELECTED$/.test(svc(a, r)) && !/REMOTE|LOCAL/.test(svc(a, r))),
    sel = (a, r, v, why) => D({ sh: nm(a), r, act: v ? 'AUTO' : 'MAN' }, () => (typeof LS_OP !== 'undefined' && LS_OP.dsel ? LS_OP.dsel(a.name, r, v, why) : ((a.sig = a.sig || {})[r + ':S'] = !!v)));
  for (const g of L.two || []) {
    const P = g.map(sh).filter(Boolean);
    if (P.filter(run).length >= 2) continue;
    const a = P.find(x => !run(x));
    if (!a) continue;
    for (const r of autoRows(a)) sel(a, r, 0, 'MANUAL (on-load line-up: second pump)');
    dry || (WORLD.tick && WORLD.tick(0.5));
    for (let r = 0; r < a.rows.length; r++) if (/START P\.?B\.?$/.test(svc(a, r)) && !/LOCAL/.test(svc(a, r))) { D({ sh: nm(a), r, act: 'START' }, () => WORLD.dpress(a.name, r)); out.push(a.name.replace(/^.*\)/, '') + ' r' + (r + 1) + ' START'); break; }
    dry || (WORLD.tick && WORLD.tick(0.5));
    for (const b of P) if (b !== a && !run(b)) for (const r of autoRows(b)) if (!rv(b, r)) { sel(b, r, 1, 'AUTO (on-load line-up: standby)'); out.push(b.name.replace(/^.*\)/, '') + ' r' + (r + 1) + ' AUTO'); }
  }
  /* the seawater debris filters S-1502 / S-1504 (DITL-39): a panel NOT IN OPERATION (output row 3 / 14 = 0) never backwashes, its DP climbs
     and the condenser outlet pressure falls under its LOW alarm (0.3 kg/cm2). The operator presses REMOTE AUTO START (row 8 / 19, M.0790 /
     M.0792); the panel PLC then flushes on DP high (L18-4 / L18-5). Same step as base.cjs dfGuard and w1 (KANA 2026-12-23) */
  for (const [r, o] of L.df || []) {
    const a = sh('DITL-39');
    if (!a) { out.push('DITL-39 missing'); break; }
    const ws = (WORLD.out && WORLD.out[a.name]) || new Set();
    if (!ws.has(o)) { D({ sh: nm(a), r, act: 'AUTO START' }, () => WORLD.dpress(a.name, r)); out.push('DITL-39 r' + (r + 1) + ' REMOTE AUTO START'); }
  }
  /* the condenser outlet valves V-SW1009 / 1010 (field valves, no DCS signal) to the normal line-up of the model, AN.swV0() (cooling.js
     swLineup: the widest opening that keeps the outlet taps above their LOW alarm 0.3 kg/cm2 with two SWP and backwashed filters; 35 %).
     The Cold chain left them at 40 % */
  if (L.swv && typeof AN !== 'undefined' && AN.swV0 && AN.swValve) {
    const v0 = AN.swV0(),
      now = AN.swValves ? AN.swValves() : {};
    for (const k of L.swv) if (isFinite(v0[k]) && now[k] !== v0[k]) { D({ k: 'sw', v: k, x: v0[k] }, () => AN.swValve(k, v0[k])); out.push(k + ' ' + now[k] + ' -> ' + v0[k] + ' %'); }
  }
  for (const t of L.open || []) {
    const a = sh(t);
    if (!a) { out.push(t + ' missing'); continue; }
    if (!(DUI.outs(a) || []).some(o => /FULL(Y)? CLOSED/.test(o.name) && DUI.outVal(a, o.row))) continue;
    for (let r = 0; r < a.rows.length; r++) if (/OPEN P\.?B\.?$/.test(svc(a, r)) && !/LOCAL/.test(svc(a, r))) { D({ sh: nm(a), r, act: 'OPEN' }, () => WORLD.dpress(a.name, r)); out.push(t + ' r' + (r + 1) + ' OPEN'); break; }
  }
  if (AN.field) for (const k of L.chem || []) if (!(AN.unit && AN.unit['ch_' + k])) out.push(k + ' START ' + D({ k: 'chem', v: k }, () => AN.field(k, true)));
  for (const p of L.tcs) out.push(p + ' AUTO ' + (D({ k: 'tcs', v: p }, () => AN.turbine('oil', { p, op: 'auto' })) || 'ok'));
  if (AN.field) out.push('oil purifier START ' + D({ k: 'chem', v: 'pur' }, () => AN.field('pur', true)));
  return out;
}
module.exports = { LINEUP, lineup150, reinstate };
