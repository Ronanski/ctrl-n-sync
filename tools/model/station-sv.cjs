'use strict';
/* THE SET POINTS A JUDGE SAVE AND THE 150 MW START MAY CARRY (AOI 2026-12-25, coordinator: "462 is a screen value and may not stay in the
   judge ... compare every set point in the judge operator and in the saves with the Cold chain's operator values and the logic curves,
   replace each screen value with its sourced one, and add a check that fails when a judge save carries a set point that differs").
   Each station that runs on its LOCAL set point (faceplate AUTO, not REMOTE) is listed with its value:
   - key = a value of tools/model/operator-values.cjs (its source beside it there);
   - ['NO-SOURCE', v, why] = no design or logic number found yet; the value the saves carry is pinned so that it cannot drift unseen;
   - 'JUDGE' = the judge operator itself moves it each minute (PIC-COBM on the HB line, DPICFG108 on FHI Fig 9);
   - 'REM' = the judge selects REMOTE at every leg start (its SV is a logic curve).
   apply() puts the AUTO stations on their value (the operator typing the SV on the faceplate), diff() lists what differs.
   A station in MANUAL is not judged (its SV acts on nothing); an AUTO station missing from the list is a difference too. */
const OV = require('./operator-values.cjs');
const L = {
  TICBR1140: 'SH_PANEL2_OUT_SV', TICMS1004: 'SH_OUT_SV', TICHR1002: 'RH_OUT_SV', LICBR1001: 'DRUM_LVL_SV', LICBR1001A: 'DRUM_LVL_SV',
  PICFG108: 'FURNACE_P_SV', PICCD1104: 'PEG_SV', PICAS1004: 'AUX_STEAM_SV', PICHR1391: 'RH_BLOWOFF_SV', TICLO1002: 'LUBE_OIL_SV',
  PICMS1002: 'BLOWOFF_SV', FICFA1055A: 'FA_FLOW_SV', FICFA1055B: 'FA_FLOW_SV', PICAS1005: 'AUX_CRH_SV', TICAS1001: 'AUX_TEMP_SV',
  FICCD1120: 'CEP_RECIRC_SV', LICCD1110A: 'HOTWELL_SV', LICCD1104: 'VESSEL_NWL_SV',
  LICHD11011: 'VESSEL_NWL_SV', LICHD11012: 'VESSEL_NWL_SV', LICHD11021: 'VESSEL_NWL_SV', LICHD11022: 'VESSEL_NWL_SV', LICHD11031: 'VESSEL_NWL_SV',
  LICHD11032: 'VESSEL_NWL_SV', LICHD11051: 'VESSEL_NWL_SV', LICHD11052: 'VESSEL_NWL_SV', LICHD11061: 'VESSEL_NWL_SV', LICHD11062: 'VESSEL_NWL_SV',
  HICBR1391: ['LOGIC', 0, 'ABC-055 position preset 0 (tools/steady150/init/sv-design.js)'],
  LICCD1110B: ['NO-SOURCE', 150, 'hotwell dump: alarm list HIGH +150 mm; no SV in the documents'],
  AICFG10571: ['NO-SOURCE', 200, 'SOx control (ABC-005); 200 ppm is a control-room screen value, no design SO2 number found (rule0-fit-list 2026-11-24)'],
  TICAS1017: ['NO-SOURCE', 259, 'gland steam desuperheater (ABC-034); a control-room screen value'],
  PICDO0005: ['NO-SOURCE', 12.8, 'oil pump recirculation (ABC-028); burners out at load'],
  PICDO1008: ['NO-SOURCE', 11, 'oil return pressure (ABC-029); burners out at load'],
  'PIC-COBM': 'JUDGE', DPICFG108: 'JUDGE',
  TICHR1002A: 'REM', AICFG112: 'REM'
};
const want = t => { const e = L[t]; return typeof e === 'string' ? (/^(JUDGE|REM)$/.test(e) ? e : OV.v(e)) : Array.isArray(e) ? e[1] : undefined; };
/* the station table of the page (faceplate mode and SV), read in the browser */
const read = page => page.evaluate(() => { const r = {};
  for (const sh of AN.sheets) { const S = sh.S; if (!S || /^ABC-000/.test(sh.name)) continue; let cs = []; try { cs = AN.hmiCtrls(S) || []; } catch (e) {}
    for (const c of cs) { const f = LS_LIVE.fp(c.tag); if (!f || f.shn !== sh.name) continue; r[c.tag] = { m: LS_LIVE.modeOf(f), sv: +LS_LIVE.svOf(f) }; } }
  return r; });
const diff = async page => { const r = await read(page), d = [];
  for (const [t, x] of Object.entries(r)) { if (x.m !== 'AUTO') continue; const w = want(t);
    if (w === undefined) d.push(t + ' AUTO SV ' + x.sv + ': not in tools/model/station-sv.cjs');
    else if (typeof w === 'number' && !(Math.abs(x.sv - w) < 1e-6)) d.push(t + ' SV ' + x.sv + ' (sourced ' + w + ')'); }
  return d; };
const apply = async page => { const r = await read(page), done = [];
  for (const [t, x] of Object.entries(r)) { const w = want(t); if (x.m !== 'AUTO' || typeof w !== 'number' || Math.abs(x.sv - w) < 1e-6) continue;
    await page.evaluate(([t, w]) => TOP.auto(t, w), [t, w]); done.push(t + ' ' + x.sv + ' -> ' + w); }
  return done; };
module.exports = { L, want, read, diff, apply };
