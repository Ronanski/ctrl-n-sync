/* Phase 12 (YUI, 2026-12-06): every MALFUNCTION of the trainer from "At 150 MW", headless, the one world of the app (tools/trace/world.cjs).
   ACCEPTANCE Part 2 "Malfunctions": each malfunction of the list has a written expected answer of the logic and the physics, and that answer
   happens. The list is the app's own (AN.fault() of src/analog/engine/faults.js: transmitters, stuck valves, field states; WORLD.ftrip() of
   src/world/world.js: motor trips, black-out, coal chute plugs, tube leaks, air heater, condenser air, grid, 86T, 52G, wet coal, IRP bypass),
   so a new malfunction without an expected answer here fails the test.
   Each one: the fault is put in at 10 s and the plant runs MIN plant minutes (default 5) with nothing else pressed. EXPECT (below) gives, per
   fault, what the drawing and the physics make of it; every expected answer names its source. Checks:
     SEEN    the fault reaches the field side it belongs to (the AI at its range end and its SIG.AB flag, the valve stuck, the motor stopped,
             the leak flowing ...);
     ANSWER  the expected answer of the logic / physics (MFT or none, first out, turbine, standby start, the direction of the plant value);
     CLEAN   no NaN in the plant model; an MFT or a turbine trip always shows its cause (first out / TCS trip name), never a silent one.
   Usage: node tests/scenarios/phase12-faults.cjs [id ...] [--min=5] [--list]   (one fault per process: run them in parallel) */
const path = require('path');
const { load } = require(path.join(__dirname, '..', '..', 'tools', 'trace', 'world.cjs'));
const args = process.argv.slice(2);
const MIN = +((args.find(a => a.startsWith('--min=')) || '').slice(6) || 5);
const LIST = args.includes('--list');
const SH = (args.find(a => a.startsWith('--shard=')) || '').slice(8).split('/').map(Number); /* --shard=i/n: every n-th fault from i */
const want = args.filter(a => !a.startsWith('--'));

const HELP = `globalThis.H = {
  sh: n => DITL.S.sheets.concat(WORLD.inst || []).find(s => s.name.endsWith(')' + n)),
  out: (n, re) => { const s = H.sh(n), o = s && (DUI.outs(s) || []).find(q => new RegExp(re).test(q.name)); return o ? DUI.outVal(s, o.row) : null; },
  ctl: (k, t) => { const S = AN.sheets.find(s => s.name === k).S, c = AN.hmiCtrls(S).find(c => c.tag === t);
    return { pv: +S.rt.v[c.q.pv], sv: c.q.sv != null ? +S.rt.v[c.q.sv] : NaN, mv: +S.rt.v[c.out], m: c.amt ? S.rt.st[c.amt.id].pk : '-' }; },
  fo: () => ['DITL-05', 'DITL-06'].flatMap(n => { const s = H.sh(n); return (DUI.outs(s) || []).filter(o => DUI.outVal(s, o.row) === 1 && !/NO TRIP PRESENT|BOILER TRIP SIGNAL PRESENT/.test(o.name)).map(o => String(o.name).replace(/^Output row \\d+ · /, '').replace(/ · CRT$/, '')); }),
  run: n => { const s = H.sh(n); return s ? (DUI.outs(s) || []).filter(o => /RUNNING/.test(o.name) && !/AUTO|STANDBY|^(Output row \\d+ · )?ANY /.test(o.name)).some(o => DUI.outVal(s, o.row) === 1) ? 1 : 0 : null; },
  /* a transmitter fault: the AI blocks of its address forced, and its SIG.AB box set (engine/faults.js anFaultPut) */
  aiF: ai => { let n = 0; for (const sh of AN.sheets) { const S = sh.S; if (!S) continue; for (const b of S.blk) if (b.k === 'AI' && b.o && b.o.length && String(AN.nm(S, b.o[0]) || '').trim() === ai && b.o.some(o => o in S.rt.force)) n++; } return n; },
  sab: ab => { let v = 0; for (const sh of AN.sheets) { const S = sh.S; if (!S) continue; for (const b of S.blk) if (b.k === 'SIGAB' && (b.txt || []).some(t => String(t).trim() === ab) && S.rt.st[b.id] && S.rt.st[b.id].val) v = 1; } return v; },
  /* AN_FAULT_STUCK lives inside the engine closure: the stuck fault is read from the fault list (on) and the valve from its controller */
  stuck: id => { const f = (AN.fault() || []).find(q => q.id === id); return f && f.on ? 1 : null; },
  all: () => DITL.S.sheets.concat(WORLD.inst || []),
  fv: tag => (FIELD.rows || []).filter(r => (r.tag === tag || r.io === tag) && r.di).map(r => { try { const v = (r.v || r.get)(AN.unit, AN.fieldX); return v === true ? 1 : v === false ? 0 : +v; } catch (e) { return null; } }),
  /* every DITL input row and output of the world, by sheet and name */
  snap: () => { const r = {}, o = {}; for (const s of H.all()) { for (let i = 0; i < (s.rows || []).length; i++) { let n = ''; try { n = DREAD.inName(s, i); } catch (e) {} r[s.name + ' | ' + (n || 'row ' + (i + 1))] = DUI.rowVal(s, i); } for (const q of DUI.outs(s) || []) o[s.name + ' | ' + q.name] = DUI.outVal(s, q.row); }
    /* the ABC sheets read field contacts too (the motor dampers of ABC-015 / 016 / 003x, I/O list DI): their digital nets */
    const d = {}; for (const sh of AN.sheets) { const S = sh.S; if (!S || !S.rt) continue; for (const k in S.rt.v) { const v = S.rt.v[k]; if (v === 0 || v === 1 || v === true || v === false) d[sh.name + ' | ' + (AN.nm(S, k) || k)] = +v; } } /* the alarm list lines (src/data/alarms, AN.laneAlm): a field contact read only by the alarm list answers with its line */
    const al = {}; try { for (const x of AN.laneAlm(new Map()) || []) { const y = Array.isArray(x) ? x[1] : x; al[String(y.nm) + ' | ' + String(y.lv)] = 1; } } catch (e) {} return { r, o, d, al }; },
  /* the DITL rows of a field contact (the row text names its tag, an input row or the field side of an output row) and their value */
  tagRows: tag => { const r = []; for (const s of H.all()) { for (let i = 0; i < (s.rows || []).length; i++) { let n = ''; try { n = DREAD.inName(s, i); } catch (e) {} if (n && n.includes(tag)) r.push({ sh: s.name, i, n: String(n).slice(0, 90), v: DUI.rowVal(s, i) }); } } return r; },
  /* every output of those drawings, by name (the answer of the drawing to the contact) */
  outsOf: names => { const o = {}; for (const s of H.all()) if (names.includes(s.name)) for (const q of DUI.outs(s) || []) o[s.name + ' | ' + q.name] = DUI.outVal(s, q.row); return o; },
  st: () => { const U = AN.unit, L = H.ctl('ABC-010', 'LICBR1001'), F = H.ctl('ABC-010', 'FICFW1007'), P = H.ctl('ABC-008', 'PICFG108');
    return { MW: U.MW, tb: U.tb.st, trip: U.tc && U.tc.trip || '', Pms: U.Pms, Pd: U.Pd, ms: U.ms, Fc: U.Fc, lvl: L.pv, fw: F.pv, fp: P.pv,
      o2: +U.o2v, vac: U.vac != null ? +U.vac : NaN, hz: U.hz != null ? +U.hz : NaN,
      mft: H.out('DITL-03A', 'MASTER FUEL TRIP'), g52: H.out('DITL-89', 'GCB 52G1 ON') }; }
}; 0`;

/* the expected answers. k: the check of the answer (s0 = the state before, a = the record of the run). src: where it comes from. */
const EXPECT = {};
const E_ = (ids, x) => [].concat(ids).forEach(i => (EXPECT[i] = x));
const J = (E, x) => JSON.parse(E.js('JSON.stringify(' + x + ')'));
const noMft = a => a.mftAt == null && a.tripAt == null && a.offAt == null; /* no MFT, no turbine trip, still on load */
/* group 1, the transmitters (engine/faults.js AN_FAULT_LIST: the AI to the end of its I/O list range and its SIG.AB flag) */
const AI = (ai, ab) => (E, s0, a) => { const n = J(E, `H.aiF('${ai}')`), f = J(E, `H.sab('${ab}')`); return { ok: n > 0 && f === 1, w: ai + ' forced on ' + n + ' AI block(s), SIG.AB ' + ab + ' = ' + f }; };
E_(['ai.o2a.lo', 'ai.o2a.hi'], {
  seenT: 'AT-FG1122 (AI0273) at its range end, SIG.AB B.0671 set', seen: AI('AI0273', 'B.0671'),
  ansT: 'the O2 select of AICFG112 drops analyzer A on its SIG.AB and reads analyzer B: the O2 trim goes on, no MFT, O2 held within 0.5 %',
  src: 'ABC-002 AICFG112 select of AI0273 (A, B.0671) / AI0433 (B, B.0701), engine/faults.js',
  ans: (E, s0, a) => { const o = J(E, `H.ctl('ABC-002', 'AICFG112')`); return { ok: noMft(a) && Math.abs(a.end.o2 - s0.o2) < 0.5, w: 'O2 ' + s0.o2.toFixed(2) + ' -> ' + a.end.o2.toFixed(2) + ', AICFG112 PV ' + o.pv.toFixed(2) + ' ' + o.m + ', MFT ' + (a.mftAt == null ? 'none' : a.mftAt + ' s') }; }
});
E_(['ai.dl1.lo', 'ai.dl1.hi'], {
  seenT: 'LT-BR1001-1 (AI0130) at its range end, its SIG.AB set', seen: (E, s0, a) => { const n = J(E, `H.aiF('AI0130')`); return { ok: n > 0, w: 'AI0130 forced on ' + n + ' AI block(s)' }; },
  ansT: 'the drum level select of LICBR1001 leaves transmitter 1 out: the level control goes on with the others, level within 50 mm, no MFT',
  src: 'ABC-010 drum level select of LT-BR1001-1 / -2 / -3 (AI0130, SIG.AB), engine/faults.js',
  ans: (E, s0, a) => ({ ok: noMft(a) && a.max.lvl - a.min.lvl < 50, w: 'level ' + a.min.lvl.toFixed(0) + ' .. ' + a.max.lvl.toFixed(0) + ' mm, LICBR1001 ' + J(E, `H.ctl('ABC-010', 'LICBR1001')`).m })
});
E_('ai.msp.lo', {
  seenT: 'PT-MS1002 (AI0131) at 0 kg/cm2, SIG.AB B.0643 set', seen: AI('AI0131', 'B.0643'),
  ansT: 'the boiler master PIC-COBM backs up on SIG.AB (held, coal held); the drawing has no select on PT-MS1002 for the steam flow compensation: SI0228 = F(X) of AI0131 falls, the steam flow term of FICFW1007 with it, the feedwater is cut and the drum reaches L.L.: MFT, first out DRUM LEVEL L.L., the turbine trips on the MFT (unless the operator takes the feedwater in MANUAL first)',
  src: 'ABC-001C AI0131 -> F(X) SI0228, LC M.310D / M.310A, SIG.AB B.0643; ABC-010 FICFW1007 three element; DITL-03A / 06 drum L.L.',
  ans: (E, s0, a) => ({ ok: a.mftAt != null && a.fo.some(f => /DRUM LEVEL L\.L\./.test(f)), w: 'MFT ' + (a.mftAt == null ? 'none' : a.mftAt + ' s') + ', first out ' + (a.fo.join(', ') || 'none') + ', level min ' + a.min.lvl.toFixed(0) + ' mm' })
});
E_('ai.msp.hi', {
  seenT: 'PT-MS1002 (AI0131) at the top of its range, SIG.AB B.0643 set', seen: AI('AI0131', 'B.0643'),
  ansT: 'the boiler master PIC-COBM backs up on SIG.AB (held); the steam flow compensation F(X) SI0228 is at its top point already at the normal pressure, so the feedwater holds: no MFT, MSP and level held',
  src: 'ABC-001C AI0131 -> F(X) SI0228, SIG.AB B.0643; ABC-010 FICFW1007',
  ans: (E, s0, a) => { const c = J(E, `H.ctl('ABC-001C', 'PIC-COBM')`); return { ok: noMft(a) && a.max.lvl - a.min.lvl < 50 && c.m !== 'A', w: 'PIC-COBM ' + c.m + ', level ' + a.min.lvl.toFixed(0) + ' .. ' + a.max.lvl.toFixed(0) + ' mm, MSP ' + a.min.Pms.toFixed(1) + ' .. ' + a.max.Pms.toFixed(1) }; }
});
E_(['ai.fpa.lo', 'ai.fpa.hi'], {
  seenT: 'PT-FG1085 (AI0132) at its range end, its SIG.AB set', seen: (E, s0, a) => { const n = J(E, `H.aiF('AI0132')`); return { ok: n > 0, w: 'AI0132 forced on ' + n + ' AI block(s)' }; },
  ansT: 'the furnace pressure select of PICFG108 leaves transmitter A out: the draft control goes on with B / C, furnace pressure within 20 mmH2O, no MFT',
  src: 'ABC-008 PICFG108 select of PT-FG1085 A / B / C (AI0132, SIG.AB)',
  ans: (E, s0, a) => ({ ok: noMft(a) && a.max.fp - a.min.fp < 20, w: 'furnace ' + a.min.fp.toFixed(0) + ' .. ' + a.max.fp.toFixed(0) + ' mmH2O, PICFG108 ' + J(E, `H.ctl('ABC-008', 'PICFG108')`).m })
});
/* group 2, the stuck valves: the valve stays at its opening of the moment, the controller output moves on (engine/faults.js anFaultStuck).
   At a held 150 MW the process needs no move, so the plant holds: the answer is that nothing else is moved by the fault (no MFT, no trip) */
const CV = (tag, why) => ({
  seenT: tag + ' valve held at its opening (the stuck fault stands in AN.fault())', seen: (E, s0, a) => { const x = J(E, `H.stuck('${a.id}')`); return { ok: x === 1, w: a.id + ' on ' + x }; },
  ansT: 'at a held load the process needs no valve move: the plant holds (' + why + '), no MFT, MW held', src: 'engine/faults.js anFaultStuck; ' + why,
  ans: (E, s0, a) => ({ ok: noMft(a) && a.min.MW > 145, w: 'MW ' + a.min.MW.toFixed(0) + ' .. ' + a.max.MW.toFixed(0) + ', level ' + a.min.lvl.toFixed(0) + ' .. ' + a.max.lvl.toFixed(0) + ' mm' })
});
E_('cv.fw', CV('FICFW1007', 'ABC-010 FICFW1007, drum level held'));
E_('cv.shs', CV('TICBR1130', 'ABC-011 TICBR1130 SH spray 1'));
E_('cv.dea', CV('LICCD1104', 'ABC-047 LICCD1104 deaerator level'));
/* group 3, the motor trips in the field (world.js FT: the ELECTRIC TROUBLE flag of the motor drawing) */
E_('mt.bfwpa', {
  seenT: 'BFWP A stopped (DITL-23A RUNNING 0)', seen: (E, s0, a) => { const r = J(E, `H.run('DITL-23A')`); return { ok: r === 0, w: 'DITL-23A running ' + r }; },
  ansT: 'the standby BFWP B starts in AUTO (DITL-23A #B), feedwater back, no MFT, level within the alarm band 100 mm',
  src: 'DITL-23A / 23A #B auto start; tests/scenarios/phase12-trips.cjs bfp',
  ans: (E, s0, a) => { const b = J(E, `H.run('DITL-23A #B')`); return { ok: b === 1 && noMft(a) && a.min.lvl > -100, w: 'BFWP B running ' + b + ', level min ' + a.min.lvl.toFixed(0) + ' mm' }; }
});
const FANT = (id, F, sh) => E_(id, {
  seenT: F + ' stopped (' + sh + ' RUNNING 0)', seen: (E, s0, a) => { const r = J(E, `H.run('${sh}')`); return { ok: r === 0, w: sh + ' running ' + r }; },
  ansT: 'one fan of its kind: ' + F + ' STOPPED -> MFT (DITL-03A), first out ' + F + ' STOPPED, turbine trip on the MFT',
  src: sh + ' field trip; DITL-03A MFT; DITL-05 / 06 first out; tests/scenarios/phase12-trips.cjs ' + id.slice(3),
  ans: (E, s0, a) => ({ ok: a.mftAt != null && a.fo.length === 1 && new RegExp(F + ' STOPPED').test(a.fo[0]), w: 'MFT ' + (a.mftAt == null ? 'none' : a.mftAt + ' s') + ', first out ' + (a.fo.join(', ') || 'none') })
});
FANT('mt.idf', 'IDF', 'DITL-25A');
FANT('mt.paf', 'PAF', 'DITL-26A');
FANT('mt.saf', 'SAF', 'DITL-27A');
/* group 3 (rest): the other motor trips. A running machine with a standby drawn starts it; without one the drawing gives the TRIP alarm */
const U_ = (E, k) => J(E, 'AN.unit.' + k);
const RUN0 = sh => (E, s0, a) => { const r = J(E, `H.run('${sh}')`); return { ok: r === 0, w: sh + ' running ' + r }; };
E_('mt.cfa', {
  seenT: 'coal feeder A stopped (DITL-19 RUNNING 0)', seen: RUN0('DITL-19'),
  ansT: 'feeders B and C run on (no gate of DITL-19 #B / #C reads feeder A), the fire stays on: no MFT (DITL-03F LOSS OF ALL FUEL needs every feeder off)',
  src: 'DITL-19 / 19 #B / 19 #C; DITL-03F; ABC-004A ~ C coal feeder masters',
  ans: (E, s0, a) => { const b = J(E, `H.run('DITL-19 #B')`), c = J(E, `H.run('DITL-19 #C')`); return { ok: b === 1 && c === 1 && noMft(a), w: 'feeder B ' + b + ', C ' + c + ', coal ' + a.min.Fc.toFixed(0) + ' .. ' + a.max.Fc.toFixed(0) + ' T/H, MW min ' + a.min.MW.toFixed(0) + ', MFT ' + (a.mftAt == null ? 'none' : a.mftAt + ' s') }; }
});
E_('mt.cepa', {
  seenT: 'condensate pump A stopped (DITL-61A RUNNING 0)', seen: RUN0('DITL-61A'),
  ansT: 'the standby condensate pump B starts in AUTO (DITL-61A ANY CONDENSATE PUMP AUTO STARTING), no MFT, no turbine trip',
  src: 'DITL-61A / 61A #B auto start',
  ans: (E, s0, a) => { const b = J(E, `H.run('DITL-61A #B')`); return { ok: b === 1 && noMft(a), w: 'CEP B running ' + b + ', MW min ' + a.min.MW.toFixed(0) }; }
});
const NOSTBY = (id, sh, re, why) => E_(id, {
  seenT: sh + ' RUNNING 0', seen: RUN0(sh),
  ansT: 'the drawing has no standby auto start (' + why + '): its TRIP alarm comes on; the plant runs on the machines still in service, no MFT, no turbine trip in ' + MIN + ' min',
  src: sh + ' (outputs TRIP / STOPPED alarms, no AUTO START row); ' + why,
  ans: (E, s0, a) => { const t = J(E, `H.out('${sh}', '${re}')`); return { ok: t === 1 && noMft(a), w: re + ' ' + t + ', MW ' + a.min.MW.toFixed(0) + ' .. ' + a.max.MW.toFixed(0) + ', MFT ' + (a.mftAt == null ? 'none' : a.mftAt + ' s, ' + a.fo.join(', ')) }; }
});
/* FAB: the drawing HAS the standby start (first written here as none, without reading DITL-28A #B): row 2 M.1040 FAB B AUTO MODE SELECTED
   and row 18 I.0047 FAB A TRIP start FAB B */
E_('mt.faa', {
  seenT: 'FAB A stopped (DITL-28A FAB A RUNNING 0, FAB A TRIP 1)', seen: (E, s0, a) => { const r = J(E, `H.out('DITL-28A', 'FAB A RUNNING')`), t = J(E, `H.out('DITL-28A', 'FAB A TRIP')`); return { ok: r === 0 && t === 1, w: 'FAB A RUNNING ' + r + ', FAB A TRIP ' + t }; },
  ansT: 'FAB B in AUTO starts on the FAB A TRIP (DITL-28A #B rows 2 / 18), no MFT, no turbine trip',
  src: 'DITL-28A #B row 2 M.1040 FAB B AUTO MODE SELECTED, row 18 I.0047 FAB A TRIP',
  ans: (E, s0, a) => { const b = J(E, `H.out('DITL-28A #B', 'FAB B RUNNING')`); return { ok: b === 1 && noMft(a), w: 'FAB B RUNNING ' + b + ', MW min ' + a.min.MW.toFixed(0) }; }
});
NOSTBY('mt.swpb', 'DITL-29A #B', 'SEAWATER PUMP B TRIP', 'SWP C runs on, SWP A stopped R M');
/* group 4, the unit black-out (world.js BO, elec.js anElecBo) */
E_('el.1am', {
  seenT: 'every DITL motor stops on the undervoltage relays: ID, PA, SA fans and BFWP A off', seen: (E, s0, a) => { const r = ['DITL-25A', 'DITL-26A', 'DITL-27A', 'DITL-23A'].map(n => J(E, `H.run('${n}')`)); return { ok: r.every(x => x === 0), w: 'IDF / PAF / SAF / BFWP A running ' + r.join(' / ') }; },
  ansT: 'the logic of the drawings trips the unit: MFT (fans stopped), the turbine trips on the MFT, 52G1 opens',
  src: 'K1AU3-E1-0-102 SLD bus 1AM; DITL-03A MFT; DITL-05 / 06 first out; IBD TA-6',
  ans: (E, s0, a) => ({ ok: a.mftAt != null && a.fo.length > 0 && a.end.tb !== 'load' && a.end.g52 === 0, w: 'MFT ' + (a.mftAt == null ? 'none' : a.mftAt + ' s, first out ' + a.fo.join(', ')) + ', turbine ' + a.end.tb + ', 52G1 ON ' + a.end.g52 })
});
/* group 5, coal feeder discharge plugged (Yamato P8 signal 18 -> DITL-19 output 15, alarm only) */
for (const [id, sh, L] of [['cf.jamA', 'DITL-19', 'A'], ['cf.jamB', 'DITL-19 #B', 'B'], ['cf.jamC', 'DITL-19 #C', 'C']])
  E_(id, {
    seenT: 'COAL FEEDER ' + L + ' DISCHARGE PLUGED (CRT, ANN) on', seen: (E, s0, a) => { const v = J(E, `H.out('${sh}', 'DISCHARGE PLUGED')`); return { ok: v === 1, w: 'DISCHARGE PLUGED ' + v }; },
    ansT: 'an alarm only (no gate of the start / stop latch reads it): feeder ' + L + ' keeps running and its feed rate reads as before (belt load x speed), so FIC-CM counts coal that does not reach the furnace: the coal burnt is 2/3 of the coal measured (energy balance), no MFT, the turbine stays on load. The MW falls with the fire (2 feeders at the feeder limit carry 2/3 of the 150 MW coal): reported, not judged (the 10 MW band had no source, removed with the user OK 2026-12-06, docs/ACCEPTANCE.md)',
    src: 'Yamato L12 coal feeder P7 / P8 signal 18, P4 / P8 feed rate = belt load x speed; ' + sh + ' output 15; world.js jamSet; ABC-004A FIC-CM; energy balance',
    ans: (E, s0, a) => { const r = J(E, `H.run('${sh}')`), m = J(E, `H.ctl('ABC-004A', 'FIC-CM')`).pv, f = a.end.Fc; return { ok: r === 1 && noMft(a) && Math.abs(f - (2 / 3) * m) < 0.01 * m, w: 'feeder ' + L + ' running ' + r + ', coal measured ' + m.toFixed(1) + ' / burnt ' + f.toFixed(1) + ' T/H (2/3 = ' + ((2 / 3) * m).toFixed(1) + '), MW ' + s0.MW.toFixed(0) + ' -> ' + a.end.MW.toFixed(0) }; }
  });
/* group 6, the leaks that grow (no DCS detector: the operator sees them in the process values) */
for (const [id, k, nm] of [['tl.ww', 'tlW', 'water wall'], ['tl.eco', 'tlE', 'economizer']])
  E_(id, {
    seenT: 'the ' + nm + ' leak flows and grows (10 mm hole, area x2 per 10 min)', seen: (E, s0, a) => { const v = U_(E, k); return { ok: v > 5, w: 'leak ' + (+v).toFixed(1) + ' T/H' }; },
    ansT: 'the three element drum level control makes up the leak (mass balance of the drum): the feedwater (FT-FW1007) reads above the main steam by at least half the leak and by the end of the run the water in (feedwater - leak) covers the steam (within 2 % of the steam): the level is recovering, no MFT in ' + MIN + ' min. The level dip is reported, not judged (the 100 mm band had no source, removed with the user OK 2026-12-06, docs/ACCEPTANCE.md)',
    src: 'unit.js AN_TL / anTubeLeak (FHI plant-study 03 T9 p29; IF97 HEM flux anFlashG); ABC-010 FICFW1007 three element; drum mass balance',
    ans: (E, s0, a) => { const v = U_(E, k), g0 = s0.fw - s0.ms, g1 = a.end.fw - a.end.ms; return { ok: noMft(a) && g1 - g0 > 0.5 * v && g1 - v > -0.02 * a.end.ms, w: 'FW - steam ' + g0.toFixed(1) + ' -> ' + g1.toFixed(1) + ' T/H (leak ' + (+v).toFixed(1) + ', net into the drum ' + (g1 - v).toFixed(1) + '), level min ' + a.min.lvl.toFixed(0) + ' mm' }; }
  });
for (const [id, i] of [['hl.1', 0], ['hl.2', 1]])
  E_(id, {
    seenT: 'HP heater No.' + (i + 1) + ' tube leak flows and grows (3 mm hole, x2 per 10 min)', seen: (E, s0, a) => { const v = J(E, 'AN.unit.hlW[' + i + ']'); return { ok: v > 0, w: 'leak ' + (+v).toFixed(1) + ' T/H' }; },
    ansT: 'the leak goes to the shell and back by the drains (the cycle keeps its water); the BFWP passes it too: no MFT, MW held above 145 in ' + MIN + ' min',
    src: 'fw.js AN_HL / anHdStep (HP heater O&M FHI 2015 Sect 2 p2; plant-study 09 s5)',
    ans: (E, s0, a) => ({ ok: noMft(a) && a.min.MW > 145, w: 'MW ' + a.min.MW.toFixed(0) + ' .. ' + a.max.MW.toFixed(0) + ', level ' + a.min.lvl.toFixed(0) + ' .. ' + a.max.lvl.toFixed(0) + ' mm' })
  });
E_('aph.plug', {
  seenT: 'air heater gas side loss rises (U.aphPl > 0)', seen: (E, s0, a) => { const v = U_(E, 'aphPl'); return { ok: v > 0, w: 'added loss ' + (+v).toFixed(3) + ' x design' }; },
  ansT: 'the ID fan goes deeper (PICFG108 holds the furnace pressure): furnace within 20 mmH2O, no MFT',
  src: 'boiler.js AN_APL (FHI T6 p7, P5S2); ABC-008 PICFG108',
  ans: (E, s0, a) => ({ ok: noMft(a) && a.max.fp - a.min.fp < 20, w: 'furnace ' + a.min.fp.toFixed(0) + ' .. ' + a.max.fp.toFixed(0) + ' mmH2O, PICFG108 MV ' + J(E, `H.ctl('ABC-008', 'PICFG108')`).mv.toFixed(1) + ' %' })
});
E_('aph.leak', {
  seenT: 'air heater seal leak rises (U.aphLk > 0)', seen: (E, s0, a) => { const v = U_(E, 'aphLk'); return { ok: v > 0, w: 'added leak ' + (+v).toFixed(3) + ' x design' }; },
  ansT: 'the furnace gets less of the air the fans read; the O2 trim raises the air: O2 within 0.5 %, no MFT',
  src: 'boiler.js AN_APK (L20 Howden OMM sheet 17); ABC-002 AICFG112 O2 trim',
  ans: (E, s0, a) => ({ ok: noMft(a) && Math.abs(a.end.o2 - s0.o2) < 0.5, w: 'O2 ' + s0.o2.toFixed(2) + ' -> ' + a.end.o2.toFixed(2) + ' (' + a.min.o2.toFixed(2) + ' .. ' + a.max.o2.toFixed(2) + ')' })
});
E_('cd.air', {
  seenT: 'condenser air in-leak grows (U.cdLk > 1)', seen: (E, s0, a) => { const v = U_(E, 'cdLk'); return { ok: v > 1, w: 'in-leak x' + (+v).toFixed(2) }; },
  ansT: 'the condenser pressure rises until the ejectors take the leak (x2 per 10 min, so slow): no turbine trip, no MFT in ' + MIN + ' min',
  src: 'unit.js cd.air (ED 066 p6 design orifice); tcs.js vacuum trip 1.11',
  ans: (E, s0, a) => { const p = U_(E, 'cdP'); return { ok: noMft(a), w: 'condenser ' + (+p).toFixed(3) + ' kg/cm2, MW min ' + a.min.MW.toFixed(0) }; }
});
E_('grid.lo', {
  seenT: 'grid frequency falls toward 59.5 Hz', seen: (E, s0, a) => { const v = U_(E, 'gridHz'); return { ok: v < 59.8, w: 'grid ' + (+v).toFixed(2) + ' Hz' }; },
  ansT: 'the unit stays on the grid at the lower frequency: no trip, no MFT, MW within 10 MW',
  src: 'unit.js anGridHz; TCS speed / load control',
  ans: (E, s0, a) => ({ ok: noMft(a) && a.min.MW > s0.MW - 10, w: 'MW ' + a.min.MW.toFixed(1) + ' .. ' + a.max.MW.toFixed(1) })
});
E_('gen.86t', {
  seenT: '86T operated, 86G-A and 86G-B lock out', seen: (E, s0, a) => { const L = U_(E, 'lo86') || {}; return { ok: !!(L.t && L.a && L.b), w: '86T ' + !!L.t + ', 86G-A ' + !!L.a + ', 86G-B ' + !!L.b }; },
  ansT: 'the lockouts open 52G and trip the turbine (TA-9 inputs 17 / 19); the turbine trip makes the MFT (DITL-03A row 19), first out TURBINE TRIP',
  src: 'GEE-2015-0173 rows 33 / 66; gen-panel.js tcsLo86; DITL-03A row 19; DITL-05 / 06',
  ans: (E, s0, a) => ({ ok: a.end.g52 === 0 && a.end.tb !== 'load' && a.mftAt != null && a.fo.some(f => /TURBINE TRIP/.test(f)), w: '52G1 ON ' + a.end.g52 + ', turbine ' + a.end.tb + ', MFT ' + (a.mftAt == null ? 'none' : a.mftAt + ' s, ' + a.fo.join(', ')) })
});
E_(['gen.87tu', 'gen.51nu'], {
  seenT: '86AT operated, 86G-A and 86G-B lock out', seen: (E, s0, a) => { const L = U_(E, 'lo86') || {}; return { ok: !!(L.at && L.a && L.b), w: '86AT ' + !!L.at + ', 86G-A ' + !!L.a + ', 86G-B ' + !!L.b }; },
  ansT: 'the unit trips (52G open, turbine tripped, MFT by the turbine trip); HBT12 moves BUS 1AM to unit 2, no black-out',
  src: 'K1AU3-E1-0-106 sheets 1 / 23; GEE-2015-0173 rows 31 / 66; K1AU3-E1-0-109 sheet 028; gen-panel.js, elec.js anHbtInit',
  ans: (E, s0, a) => { const h = J(E, `(AN.elec() || {}).hbt`), bo = J(E, `WORLD.ft.has('el.1am')`); return { ok: a.end.g52 === 0 && a.end.tb !== 'load' && h === 1 && !bo, w: '52G1 ON ' + a.end.g52 + ', turbine ' + a.end.tb + ', HBT12 ' + h + ', black-out ' + bo }; }
});
E_('gen.52gbf', {
  seenT: 'the fault stands (52G only fails on a trip command)', seen: (E, s0, a) => ({ ok: J(E, `WORLD.ft.has('gen.52gbf')`), w: 'fault set' }),
  ansT: 'no trip command, so nothing happens: the unit stays on load, no MFT',
  src: 'elec.js an52gStep (the stuck breaker acts on a command only); tests/regress/gen_52g_breaker.js for the trip',
  ans: (E, s0, a) => ({ ok: noMft(a) && a.end.g52 === 1, w: 'turbine ' + a.end.tb + ', 52G1 ON ' + a.end.g52 })
});
E_('gen.52lbf', {
  seenT: 'the fault stands (GCB2310 only fails on a trip command)', seen: (E, s0, a) => ({ ok: J(E, `WORLD.ft.has('gen.52lbf')`), w: 'fault set' }),
  ansT: 'no trip command, so nothing happens: the unit stays on load, no MFT',
  src: 'elec.js an52lStep; tests/regress/elec_52l_50bf.js for the trip',
  ans: (E, s0, a) => ({ ok: noMft(a), w: 'turbine ' + a.end.tb })
});
E_('el.2am', {
  seenT: 'unit 2 bus 2AM dead (the stand-by of HBT12)', seen: (E, s0, a) => ({ ok: J(E, `WORLD.ft.has('el.2am')`), w: 'fault set' }),
  ansT: 'BUS 1AM stays on TR-1A1: nothing trips, no MFT (only a later transfer would be blocked)',
  src: 'K1AU3-E1-0-109 sheets 003 / 028; elec.js anHbtInit; tests/regress/elec_hbt12.js for the blocked transfer',
  ans: (E, s0, a) => ({ ok: noMft(a) && !J(E, `WORLD.ft.has('el.1am')`), w: 'turbine ' + a.end.tb })
});
E_('gen.52g', {
  seenT: '52G1 open (DITL-89 GCB 52G1 ON 0)', seen: (E, s0, a) => ({ ok: a.end.g52 === 0, w: '52G1 ON ' + a.end.g52 }),
  ansT: 'full load rejection: the turbine is not tripped and holds its own speed on house load, no MFT (the 52G trip alone is no MFT cause)',
  src: 'elec.js anElec52gTrip (TG manual tg-2-1-1 p137); DITL-03A; tests/scenarios/phase12-trips.cjs gen',
  ans: (E, s0, a) => ({ ok: a.mftAt == null && a.end.tb !== 'off' && !a.end.trip, w: 'turbine ' + a.end.tb + (a.end.trip ? ' trip ' + a.end.trip : '') + ', MFT ' + (a.mftAt == null ? 'none' : a.mftAt + ' s') })
});
E_('cf.wet', {
  seenT: 'coal moisture rises (dry share U.coalR < 1)', seen: (E, s0, a) => { const v = U_(E, 'coalR'); return { ok: v < 1, w: 'dry share ' + (+v).toFixed(3) }; },
  ansT: 'less heat per tonne: the CCS feeds more coal for the same MW: coal up, MW within 10 MW, no MFT',
  src: 'unit.js anCoalWet (FHI P2S7 Tab 2 / 3); ABC-004 coal master',
  ans: (E, s0, a) => ({ ok: noMft(a) && a.end.Fc > s0.Fc + 1 && a.min.MW > s0.MW - 10, w: 'coal ' + s0.Fc.toFixed(1) + ' -> ' + a.end.Fc.toFixed(1) + ' T/H, MW min ' + a.min.MW.toFixed(0) })
});
E_('ib.tt', {
  seenT: 'DITL-03A row 19 (TURBINE TRIP) bypassed at the IRP', seen: (E, s0, a) => { const v = J(E, `WORLD.ft.has('ib.tt')`); return { ok: v === true, w: 'bypass ' + v }; },
  ansT: 'a bypass only removes the MFT on a turbine trip: on load nothing moves, no MFT, MW held',
  src: 'world.js W.IB (PR-OPE-5003 coal-out step); DITL-03A row 19',
  ans: (E, s0, a) => ({ ok: noMft(a) && a.min.MW > s0.MW - 2, w: 'MW ' + a.min.MW.toFixed(1) + ' .. ' + a.max.MW.toFixed(1) })
});

/* the field states (src/world/field/<lane>.js FIELD.state): a field contact of a device the model has no physics for. The instructor sets the
   CONTACT, so the expected answer is the drawing's: the contact reaches its DITL row (SEEN) and the drawing that reads that row answers by its
   own logic (ANSWER: at least one output of that drawing changes: its CRT / annunciator alarm, a trip or a permissive). Source: the DITL
   sheet of the row (src/digital) and the lane file that declares the contact (its src field: P&ID, I/O list, vendor drawing) */
const FS = {
  seenT: 'the field contact changes: the DI point the DCS reads (FIELD row of its tag, I/O list address)',
  ansT: 'the logic answers as drawn: a contact on a DITL input row or on the field wire of a DITL output row moves that row / output (the drawing then acts by its own gates), a contact an ABC sheet reads moves a digital net of that sheet, a contact the alarm list reads (src/data/alarms) raises its alarm line; a contact the lane file declares a monitor point (no logic sheet reads it) moves no DITL output; against the same minutes with no fault (the engine is deterministic)',
  src: 'FIELD.state src of the contact (I/O list, P&ID, Phase 6 wiring read); DITL sheet of the row; ABC sheet of the DI',
  pre: (E, id) => { const tag = JSON.parse(E.js(`JSON.stringify((FIELD.states.find(q => q.id === ${JSON.stringify(id)}) || {}).tag || '')`)); return { tag, v: JSON.parse(E.js(`JSON.stringify(H.fv(${JSON.stringify(tag)}))`)) }; },
  seen: (E, s0, a) => { const v = JSON.parse(E.js(`JSON.stringify(H.fv(${JSON.stringify(a.pre.tag)}))`)); return { ok: v.length > 0 && v.some((x, k) => x !== a.pre.v[k]), w: a.pre.tag + ' ' + a.pre.v.join('/') + ' -> ' + v.join('/') }; },
  ans: (E, s0, a) => { const B = BASE(), now = JSON.parse(E.js('JSON.stringify(H.snap())')); const r = Object.keys(now.r).filter(k => now.r[k] !== B.r[k]), o = Object.keys(now.o).filter(k => now.o[k] !== B.o[k]), d = Object.keys(now.d || {}).filter(k => now.d[k] !== (B.d || {})[k]); const al = Object.keys(now.al || {}).filter(k => !(B.al || {})[k]);
    const nm = k => k.replace(/^\(\d+\)/, '').replace(/(Input|Output) row \d+ · /, '');
    const mon = JSON.parse(E.js(`JSON.stringify(/monitor point|no logic sheet|no interlock/i.test((FIELD.states.find(q => q.tag === ${JSON.stringify(a.pre.tag)}) || {}).src || ''))`));
    const w = (r.length ? 'rows ' + r.slice(0, 2).map(k => nm(k) + ' ' + B.r[k] + ' -> ' + now.r[k]).join('; ') + (r.length > 2 ? ' (+' + (r.length - 2) + ')' : '') : '') + (o.length ? (r.length ? '; ' : '') + 'outputs ' + o.slice(0, 2).map(k => nm(k) + ' ' + B.o[k] + ' -> ' + now.o[k]).join('; ') + (o.length > 2 ? ' (+' + (o.length - 2) + ')' : '') : '');
    const wd = d.length ? 'ABC ' + d.slice(0, 2).map(k => nm(k) + ' ' + B.d[k] + ' -> ' + now.d[k]).join('; ') + (d.length > 2 ? ' (+' + (d.length - 2) + ')' : '') : '';
    if (mon) return { ok: !r.length && !o.length, w: 'monitor point (lane file): ' + (w || 'no DITL row or output moved') };
    const wa = al.length ? 'alarm ' + al.slice(0, 2).join('; ') + (al.length > 2 ? ' (+' + (al.length - 2) + ')' : '') : '';
    return { ok: r.length > 0 || o.length > 0 || d.length > 0 || al.length > 0, w: [w, wd, wa].filter(Boolean).join('; ') || 'nothing of the logic or the alarm list moved (DITL, ABC, alarm list)' }; }
};

/* the motor dampers (src/world/field/boiler.js 7a): no drawing reads their trip / torque / remote contacts (ABC-015 / 016 / 003x draw the
   MAN station and the actuator box only), the answer is in the field: the motor does not turn (faults.js anFieldHold). Check: the station
   output (the input of its AO) forced 10 % away for 10 s, the damper stays; the contact back to normal, the same command moves it (stroke 30 s) */
const DMP = Object.assign({}, FS, {
  ansT: 'no drawing reads the contact (the actuator box of ABC-015 / 016 / 003x only): the damper motor does not turn: the station output (the input of its AO) 10 % away for 10 s, the damper stays; with the contact back to normal the same output moves it',
  src: 'I/O list STN103 / 104 damper "trip" / "torque" / "remote"; ABC-015 / 016 MCV-FA1005 ~ 1026, ABC-003A ~ D MCV-FA1043-A ~ D; faults.js anFieldHold',
  ans: (E, s0, a) => {
    const id = a.id, dev = id.replace(/^fs\.damper-/, '').replace(/\.[a-z]+$/, '');
    const pos = () => J(E, `(()=>{for(const sh of AN.sheets){const S=sh.S;if(!S)continue;const b=S.blk.find(b=>b.k==='ACT'&&b.tag==='MCV-${dev}');if(!b)continue;const o=S.blk.find(q=>q.k==='AO'&&q.o.includes(b.i[0]));return {p:+S.rt.st[b.id].pos,sh:sh.name,n:o?o.i[0]:-1,c:o?String(AN.nm(S,o.i[0])||''):''};}return null})()`);
    const p0 = pos();
    if (!p0 || p0.n < 0) return { ok: false, w: 'no actuator / AO of MCV-' + dev };
    const x = p0.p > 50 ? p0.p - 10 : p0.p + 10, f = v => E.js(`(()=>{const S=AN.sheets.find(s=>s.name===${JSON.stringify(p0.sh)}).S;${v == null ? 'delete S.rt.force[' + p0.n + ']' : 'S.rt.force[' + p0.n + ']=' + v};return 0})()`);
    f(x);
    E.step(20);
    const p1 = pos().p;
    E.js(`String(AN.fault(${JSON.stringify(id)}, false))`); /* the field state back to normal (faults.js anFault, group fs) */
    E.step(20);
    const p2 = pos().p;
    f(null);
    return { ok: Math.abs(p1 - p0.p) < 0.05 && Math.abs(p2 - p0.p) > 5, w: p0.c + ' ' + p0.p.toFixed(1) + ' -> ' + x.toFixed(1) + ' %: MCV-' + dev + ' held at ' + p1.toFixed(1) + ' %; contact normal: ' + p2.toFixed(1) + ' %' };
  }
});

/* the Modbus lines DCS <-> TCS (src/world/field/dcs.js; tcs.js tcsLinkStep, TCS sheet TCT090A): a line with no change of its alive bit
   for 10 s is dead; the TCS takes the DCS commands as OFF only when BOTH lines are dead, so one line lost: dead, commands still on, no trip */
for (const l of ['A', 'B'])
  EXPECT['fs.tcs.link' + l] = {
    seenT: 'line ' + l + ' dead in the TCS after 10 s (TCT090A TP 031 / 034)', seen: (E, s0, a) => { const v = J(E, `(AN.unit.tlk || {})['${l}'] || {}`); return { ok: v.dead === 1, w: 'line ' + l + ' dead ' + v.dead }; },
    ansT: 'the other line carries the DCS commands (TCS off only with both lines dead): commands not OFF, no turbine trip, no MFT',
    src: 'TCS sheet TCT090A; tcs.js tcsLinkStep; Turbine Modbus list PLC-A / PLC-B',
    ans: (E, s0, a) => { const off = J(E, `(AN.unit.tlk || {}).off`); return { ok: off === 0 && noMft(a), w: 'TCS DCS commands OFF ' + off + ', turbine ' + a.end.tb }; }
  };

/* the run with no fault, the same minutes (once per process) */
let BASE_V = null;
const BASE = () => BASE_V;
function baseline() {
  if (BASE_V) return Promise.resolve(BASE_V);
  const E = load();
  return E.start('150').then(() => { E.js(HELP); E.step(20); for (let k = 0; k < MIN * 120; k++) E.step(1); return (BASE_V = JSON.parse(E.js('JSON.stringify(H.snap())'))); });
}

function scenario(id) {
  const E = load();
  return E.start('150').then(() => {
    E.js(HELP);
    const st = () => JSON.parse(E.js('JSON.stringify(H.st())'));
    E.step(20);
    const s0 = st();
    const x0 = EXPECT[id] || (/^fs\.damper-/.test(id) ? DMP : /^fs\./.test(id) ? FS : null);
    const pre = x0 && x0.pre ? x0.pre(E, id) : null;
    const isAn = JSON.parse(E.js(`JSON.stringify((AN.fault ? AN.fault() : []).map(q => q.id))`)).includes(id);
    const r = isAn ? E.js(`String(AN.fault(${JSON.stringify(id)}, true))`) : E.js(`String(WORLD.ftrip(${JSON.stringify(id)}, true))`);
    const a = { id, pre, put: r, mftAt: null, tripAt: null, min: {}, max: {}, fo: [], trip: '' };
    const keys = ['MW', 'Pms', 'Pd', 'ms', 'Fc', 'lvl', 'fw', 'fp', 'o2', 'vac', 'hz'];
    for (const k of keys) { a.min[k] = s0[k]; a.max[k] = s0[k]; }
    let t = 0;
    for (let k = 0; k < MIN * 120; k++) {
      E.step(1);
      t += 0.5;
      if (t % 5) continue;
      const s = st();
      for (const q of keys) if (isFinite(s[q])) { a.min[q] = Math.min(a.min[q], s[q]); a.max[q] = Math.max(a.max[q], s[q]); }
      if (a.mftAt == null && s.mft === 1) a.mftAt = t;
      /* off load: a turbine trip ('off') or a breaker open with the turbine on its own speed ('roll', the 52G load rejection) */
      if (a.offAt == null && s.tb !== 'load') a.offAt = t;
      if (a.tripAt == null && (s.tb === 'off' || s.trip)) a.tripAt = t;
    }
    a.end = st();
    a.fo = JSON.parse(E.js('JSON.stringify(H.fo())'));
    a.trip = a.end.trip;
    a.nan = E.js(`Object.entries(AN.unit).filter(([k,v])=>typeof v==='number'&&!isFinite(v)&&!/^(hxT0|sbTh)$/.test(k)).map(([k])=>k).join(',')`);
    const x = x0;
    a.seen = x && x.seen ? x.seen(E, s0, a) : null;
    a.ans = x && x.ans ? x.ans(E, s0, a) : null;
    return { s0, a, x };
  });
}

(async () => {
  const E0 = load();
  await E0.start('150');
  const all = JSON.parse(E0.js(`JSON.stringify((AN.fault ? AN.fault() : []).map(q => ({ id: q.id, t: q.t })).concat(WORLD.ftrip().map(q => ({ id: q.id, t: q.t }))))`));
  if (LIST) {
    for (const f of all) console.log(f.id.padEnd(16), EXPECT[f.id] || /^fs\./.test(f.id) ? 'expected' : 'NO EXPECTED ANSWER', '·', f.t);
    return;
  }
  let ids = want.length ? want : all.map(f => f.id);
  if (SH.length === 2 && SH[1] > 0) ids = ids.filter((_, i) => i % SH[1] === SH[0]);
  let fail = 0;
  for (const id of ids) {
    const f = all.find(q => q.id === id);
    if (/^fs\./.test(id)) await baseline();
    const { s0, a, x } = await scenario(id);
    const C = [];
    const ck = (g, ok, w) => C.push({ g, ok: !!ok, w });
    ck('LIST', !!x, 'an expected answer is written for this malfunction');
    if (x) {
      ck('SEEN', a.seen && a.seen.ok, x.seenT + (a.seen ? ': ' + a.seen.w : ''));
      ck('ANSWER', a.ans && a.ans.ok, x.ansT + ' [' + x.src + ']' + (a.ans ? ': ' + a.ans.w : ''));
    }
    ck('CLEAN', !a.nan, 'no NaN in the plant model' + (a.nan ? ': ' + a.nan : ''));
    ck('CLEAN', (a.mftAt == null || a.fo.length > 0) && (a.tripAt == null || a.trip || a.mftAt != null), 'an MFT / turbine trip shows its cause: MFT ' + (a.mftAt == null ? 'none' : a.mftAt + ' s, first out ' + (a.fo.join(', ') || 'NONE')) + ', turbine ' + (a.tripAt == null ? 'on load' : 'off at ' + a.tripAt + ' s ' + (a.trip || '')));
    console.log(`== ${id} · ${f ? f.t : '?'}`);
    console.log(`   ${MIN} min: MW ${a.min.MW.toFixed(0)}..${a.max.MW.toFixed(0)}, MSP ${a.min.Pms.toFixed(1)}..${a.max.Pms.toFixed(1)}, level ${a.min.lvl.toFixed(0)}..${a.max.lvl.toFixed(0)} mm, coal ${a.min.Fc.toFixed(0)}..${a.max.Fc.toFixed(0)}, furnace ${a.min.fp.toFixed(0)}..${a.max.fp.toFixed(0)}, O2 ${a.min.o2.toFixed(1)}..${a.max.o2.toFixed(1)}`);
    for (const c of C) {
      console.log(`${c.ok ? 'PASS' : 'FAIL'} [${c.g}] ${c.w}`);
      if (!c.ok) fail++;
    }
  }
  console.log(fail ? 'FAILED ' + fail : 'ALL PASS');
  process.exit(fail ? 1 : 0);
})().catch(e => {
  console.log('ERROR', e.stack);
  process.exit(1);
});
