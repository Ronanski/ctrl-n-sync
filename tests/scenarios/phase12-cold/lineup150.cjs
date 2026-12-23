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
    'DITL-38 #MV-FW1391', 'DITL-38 #MV-FW1002', 'DITL-38 #MV-FW1392'],
  /* the CRT AUTO selection of the motor operated valves (a MANUAL MODE SELECTED output = 1 -> AUTO) */
  auto: ['DITL-52', 'DITL-53', 'DITL-55', 'DITL-62', 'DITL-63', 'DITL-67', 'DITL-68', 'DITL-73', 'DITL-74', 'DITL-75', 'DITL-79', 'DITL-80', 'DITL-81',
    'DITL-83', 'DITL-88', 'DITL-89', 'DITL-94', 'DITL-95', 'DITL-96', 'DITL-97', 'DITL-98', 'DITL-99', 'DITL-100', 'DITL-101', 'DITL-102', 'DITL-103',
    'DITL-104', 'DITL-105', 'DITL-106', 'DITL-107', 'DITL-108', 'DITL-109', 'DITL-110', 'DITL-116', 'DITL-121'],
  /* the MOVs normal running has OPEN that the Cold chain left shut (DITL-38 OPEN P.B.): the standby BFWP B discharge MV-FW1002 (shut, the
     standby pump starts on a BFWP A trip but gives no water: drum LOW-LOW MFT in 40 s, KANA trip test 2026-12-23) and the continuous
     blowdown MV-BD1002 (open in the 150 MW start) */
  open: ['DITL-38 #MV-FW1002', 'DITL-38 #MV-BD1002'],
  /* the ABC stations (faceplate A) */
  abc: ['TICAS1001', 'TICAS1017', 'PICAS1005', 'PICDO1008', 'PICCD1104', 'HICBR1391'],
  /* the TCS standby oil pumps to AUTO (TCE300 / 305 / 310 CRT AUTO), the oil purifier P-1941 at its local panel */
  tcs: ['mopB', 'copB', 'eop']
};
/* page / world side: returns what it did */
function lineup150(L) {
  const out = [],
    all = S.sheets.concat(WORLD.inst || []),
    sh = t => all.find(x => x.name.endsWith(')' + t) || x.name === t),
    svc = (a, r) => String((DUI.rowInfo(a, r) || {}).svc || ''),
    rv = (a, r) => !!DUI.rowVal(a, r),
    field = (a, r) => (typeof LS_OP !== 'undefined' && LS_OP.fieldRow ? LS_OP.fieldRow(a.name, r, 1, 'REMOTE (on-load line-up)') : ((a.sig = a.sig || {})[r + ':S'] = true));
  WORLD.live = true;
  for (const t of L.rem) {
    const a = sh(t);
    if (!a) { out.push(t + ' missing'); continue; }
    for (let r = 0; r < a.rows.length; r++) if (/\bREMOTE( MODE)?( SELECTED)?$/.test(svc(a, r)) && !/LOCAL/.test(svc(a, r)) && !rv(a, r)) { field(a, r); out.push(t + ' r' + (r + 1) + ' REMOTE'); }
  }
  WORLD.tick && WORLD.tick(0.5);
  for (const t of L.auto) {
    const a = sh(t);
    if (!a) { out.push(t + ' missing'); continue; }
    const man = (DUI.outs(a) || []).some(o => /MANUAL (MODE )?SELECTED/.test(o.name) && DUI.outVal(a, o.row));
    if (!man) continue;
    /* the CRT AUTO selection is a memory row (M.xxxx "... AUTO MODE SELECTED", the AUTO PB row is the same address): the faceplate AUTO
       sets it and it stays (op-api.js dsel / amRow), a pulse of the AUTO PB row alone does not hold it */
    for (let r = 0; r < a.rows.length; r++)
      if (/AUTO (MODE )?SELECTED?$|AUTO PB$/.test(svc(a, r)) && !/REMOTE/.test(svc(a, r)) && !rv(a, r)) {
        if (typeof LS_OP !== 'undefined' && LS_OP.dsel) LS_OP.dsel(a.name, r, 1, 'AUTO (on-load line-up)');
        else (a.sig = a.sig || {})[r + ':S'] = true;
        out.push(t + ' r' + (r + 1) + ' AUTO');
      }
  }
  WORLD.tick && WORLD.tick(0.5);
  for (const t of L.open || []) {
    const a = sh(t);
    if (!a) { out.push(t + ' missing'); continue; }
    if (!(DUI.outs(a) || []).some(o => /FULL(Y)? CLOSED/.test(o.name) && DUI.outVal(a, o.row))) continue;
    for (let r = 0; r < a.rows.length; r++) if (/OPEN P\.?B\.?$/.test(svc(a, r)) && !/LOCAL/.test(svc(a, r))) { WORLD.dpress(a.name, r); out.push(t + ' r' + (r + 1) + ' OPEN'); break; }
  }
  for (const p of L.tcs) out.push(p + ' AUTO ' + (AN.turbine('oil', { p, op: 'auto' }) || 'ok'));
  if (AN.field) out.push('oil purifier START ' + AN.field('pur', true));
  return out;
}
module.exports = { LINEUP, lineup150 };
