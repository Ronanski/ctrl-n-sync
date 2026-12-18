/* DITL 150 MW (2.2.0-beta.3): "Start at 150 MW" for the DITL sheets too.
   The DITL starts cold (MFT tripped, every motor stopped). At 150 MW the plant runs: this puts every DITL sheet in the running
   state of the design full load line-up (Phase 11 rule 0, 2026-11-28: design data and the logic, no plant screen), like the operator
   brought it there:
   1. the input rows that come from the field / CRT / local panels (not from another sheet) take the state of the plant:
      the duty machines running and the spare on standby in AUTO, REMOTE selected, no trip / fault / alarm / limit, push buttons
      released (which of identical machines is the duty is a TEAM LINE-UP, 2026-12-18: the logic starts the spare in AUTO whichever runs, so the choice changes no value; the line-up only makes the start state, src/data/st150.txt keeps it);
   2. the operator sequence runs fast on the real DITL logic (one world scans): purge, MFT reset, START of the equipment that
      runs, so the latches, timers and motors of the drawing reach their running state by themselves.
   The logic of the sheets is not changed. Reset / Simulate OFF -> cold again. */
(function () {
  /* equipment at full load (run = running, auto = standby selected in AUTO for the auto start of the DITL) */
  const EQ = [
    [/\bBFWP\s*A\b(?!\s*AUX)/, 1, 0, 'BFWP-A duty, R M (one duty pump: the KSB HGC 5/1+6 rated 491.04 T/H, fw.js, covers the 150 MW feedwater, HB case 1 main steam 458.7 + CBD 15 = 473.7 T/H; B is the standby of the DITL-22 / 23A auto start on M.3210)'],
    /* 3.2.1 (IRENE: HEATER LEVELS): MVTS1001 ~ 1005 in AUTO, REMOTE: the heater level HI-HI (ABC-036 M.0203) closes MV-TS1001 only in
       AUTO (the drawing); the heaters are in service at full load (HB PPE-14-0725 case 1, every extraction flowing) */
    [/EXTRACTION STM NO\.?\s*\d\b.*SHUT-?OFF\s*MOV/, 1, 1, 'MVTS1001 ~ 1005 open (HB case 1 extractions), A R'],
    [/\bBFWP\s*B\b(?!\s*AUX)/, 0, 1, 'BFWP-B spare on standby, R A'],
    [/\bAUX\.?\s*LOP\b/, 0, 1, 'not on a screen: the main pump runs, the auxiliary lube oil pump is on standby'],
    [/COAL FEEDER\s*[ABC]\b|ALL COAL FEEDER/, 1, 0, 'feeders A / B / C running (FHI Fig 13 full load coal on the three feeders)'],
    [/\bIDF\b|INDUCED DRAFT FAN/, 1, 0, 'F-1056 IDF running'],
    [/\bPAF\s*LUB\.?\s*OIL PUMP\s*A\b|\bLOP-?A\b.*PAF/, 0, 1, 'LOP-A (PAF) spare on standby, R A (TEAM LINE-UP: identical pumps)'],
    [/\bPAF\s*LUB\.?\s*OIL PUMP\s*B\b|\bLOP-?B\b.*PAF/, 1, 0, 'LOP-B (PAF) running, R M (TEAM LINE-UP: identical pumps)'],
    [/\bPAF\b|PRIMARY AIR FAN/, 1, 0, 'F-1053 PAF running'],
    [/\bSAF\b|SECONDARY AIR FAN/, 1, 0, 'F-1054 SAF running'],
    [/\bFAB\s*A\b|FA BLOWER\s*-?A\b|ANY FAB/, 1, 0, 'F-1055A FA BLOWER-A duty, R M'],
    [/\bFAB\s*B\b|FA BLOWER\s*-?B\b/, 0, 1, 'F-1055B FA BLOWER-B standby, R A'],
    [/ALL FAB/, 1, 0, 'FAB A runs (FAB B on standby): not all FAB stopped'],
    [/SEAWATER BOOSTER PUMP\s*A\b|\bSWBP\s*-?A\b/, 1, 0, 'SWBP-A duty, R M (two of three SWBP: cooling.js AN_SW, PACO D1-0-034)'],
    [/SEAWATER BOOSTER PUMP\s*B\b|\bSWBP\s*-?B\b/, 0, 1, 'SWBP-B standby, R A'],
    [/SEAWATER BOOSTER PUMP\s*C\b|\bSWBP\s*-?C\b/, 1, 0, 'SWBP-C duty, R M'],
    [/SEAWATER PUMP\s*A\b|\bSWP\s*-?A\b/, 0, 0, 'SWP-A spare, R M (two of three SWP: 2 x 18,900 m3/h = the S-1502 normal flow, cooling.js AN_SW)'],
    [/SEAWATER PUMP\s*[BC]\b|\bSWP\s*-?[BC]\b|ANY SEAWATER PUMP/, 1, 0, 'SWP-B / C duty (the two of the design flow)'],
    /* the condensate pumps: one in service at full load (HB case 1 condensate 362,594 kg/h), the other on standby */
    [/CONDENSATE PUMP\s*-?A\b/, 1, 0, 'CP-A (P-1116A) duty, R M'],
    [/CONDENSATE PUMP\s*-?B\b/, 0, 1, 'CP-B (P-1116B) spare on standby, R A'],
    [/\bDOP\s*A\b|DIESEL OIL PUMP\s*A\b/, 1, 0, 'P-0702A DIESEL OIL PUMP duty, R M'],
    [/\bDOP\s*B\b|DIESEL OIL PUMP\s*B\b/, 0, 1, 'P-0702B standby, R A'],
    /* 3.2.1 (IRENE, MU / CCW plant model): the aux. cooling water pumps, one in service and one on standby (the closed cooling loop
       needs its flow at load) */
    [/\bA-AUX\.?\s*CW PUMP\b|AUX\.?\s*COOLING WATER PUMP\s*[-(]?\s*A\b|\bACWP\s*-?A\b/, 1, 0, 'ACWP-A (P-1108A) duty, R M'],
    [/\bB-AUX\.?\s*CW PUMP\b|AUX\.?\s*COOLING WATER PUMP\s*[-(]?\s*B\b|\bACWP\s*-?B\b/, 0, 1, 'ACWP-B (P-1108B) spare on standby, R A'],
    [/\bMWP\s*[AC]\b/, 1, 0, 'MWP-A / C running (TEAM LINE-UP: identical pumps; two give the make-up header of the cooling model)'],
    [/\bMWP\s*B\b/, 0, 0, 'MWP-B stopped, R M'],
    [/NOT\s+EMERGENCY\s+STOP/, 1, 0, 'local emergency stop released (N.C. contact), DITL-21A row 18'],
    /* 3.2.3-beta.265 (SOHEE, Jennie): the coolers stand in their AUTO SEQUENCE (DITL-21B row 2 AUTO SELECTED, DITL-21C row 8 AUTO SEQUENCE MODE):
       the logic starts and stops them on the overall furnace DP (DITL-21D > 1500 cycle, > 1900 speed control, < 1600 / < 1400 stop). Stopped in
       the start state (the logic starts them when the furnace DP asks), in AUTO as the design (FHI, DITL-21) runs them */
    [/BOTTOM ASH SCREW COOLER|ASH COOLER/, 0, 1, 'L-1060A ~ D ASH COOLER stopped, AUTO SEQUENCE'],
    /* the STOP contact of a running conveyor is 0: it matched the rule below and held the ash coolers off (DITL-21A, Mina item 2) */
    [/CHAIN CONVEYOR.*STOP/, 0, 0, 'L-1090 CHAIN CONVEYOR STOP contact'],
    [/CHAIN CONVEYOR/, 1, 0, 'L-1090 CHAIN CONVEYOR running'],
    /* 3.2.1 (SEULGI, bottom ash plant model): the ash removal line to the ash silo (DITL-BA66 ~ 69 interlock chain) */
    [/BUCKET ELEVATOR/, 1, 0, 'L-1091 BUCKET ELEVATOR running (R)'],
    [/SCREW CONVEYOR/, 1, 0, 'L-1092 SCREW CONVEYOR running (R)'],
    [/FILTER VENTING FAN|VENTING FAN\s*\(F-1091\)/, 1, 0, 'F-1091 VENTING FAN running (R)'],
    [/VIBRATING SCREEN/, 0, 0, 'S-1092 VIBRATING SCREEN A / B stopped (R): the leg to the ash silo, not to the screens'],
    [/AIR PREHEATER|\bAPH\b/, 1, 0, 'APH MAIN DRIVE MOTOR running'],
    [/LIMESTONE FEEDER|ROTO FEEDER/, 1, 0, 'L-1311 ROTO FEEDER running'],
    /* 3.2.0-beta.68 (INSTRUMENT & PLANT AIR HMI): air in service at load (IA set pressure 0.700 MPa, unit.js AN_AIR_SP); compressor A
       and dryer A in service, B and C standby (TEAM LINE-UP 2026-12-18: identical units, one meets the use of the air model) */
    [/(INSTRUMENT|PLANT) AIR COMPRESSOR\s*-?\s*A\b/, 1, 0, 'compressor A running (TEAM LINE-UP)'],
    [/(INSTRUMENT|PLANT) AIR DRYER\s*-?\s*A\b/, 1, 0, 'dryer A running (TEAM LINE-UP)'],
    [/IGNITER/, 0, 0, 'oil burners out of service at load (the fuel at load is coal, FHI Fig 13 solid fuel), no igniter'],
    [/\bBURNER\s*[A-D]\b|ALL BURNER|ANY BURNER/, 0, 0, 'oil burners out of service at load (the fuel at load is coal, FHI Fig 13 solid fuel)']
  ];
  /* valves and dampers at 150 MW: open = 1 (OPENED 1, CLOSED 0), shut = 0, null = modulating (neither end switch made) */
  const VALVES = [
    /* 2.2.0-beta.6: drains first (the gland steam drains MV-AS1392 / 1393 / 1397 too; else the GLAND rule below reads "GLAND STM DRAIN
       SEPARATOR DRAIN MOV" as open) */
    [/DRAIN (MOV|VALVE|VLV)|DRN (MOV|VLV)|WARMING LINE DRN|LINE DRAIN|\bDRAIN\b.*\bMOV\b/, 0, 'unit on load, the drains are shut (HB case 1: no steam leaves the cycle, make-up 0)'],
    [/GLAND.*DESUPERHEATER|DESUPERHEATER.*GLAND/, 0, 'XVCD1125 condensate to gland steam desuperheater: closed (Hitachi HB PPE-14-0725 case 1: the unit self-seals at 150 MW, the HP packing leak-off 403 + 1,417 kg/h feeds the gland header and no aux steam enters it, so PV-GS1031 is shut and the gland desuperheater passes no steam to spray)'],
    [/(FAB|BLOWER)-?\s*B\s*OUTLET/, 0, 'XVFA1055B3 FA blower-B (standby) discharge: closed'],
    [/LP HTR.*BYPASS|LPH.*BYPASS/, 0, 'MVCD1003 #1 LPH bypass shut (HB case 1: the condensate through No.1 LPH)'],
    [/LP HTR.*(INLET|OUTLET)|LPH.*(INLET|OUTLET)/, 1, 'MVCD1001 / MVCD1002 #1 LPH inlet / outlet open (HB case 1)'],
    [/START-UP EJECTOR/, 0, 'MVAS1395 aux steam to start-up ejector shut (HB case 1: SJAE motive steam D only)'],
    [/STEAM JET AIR EJECTOR/, 1, 'MVAS1396 aux steam to steam jet air ejectors open (HB case 1 leak D = SJAE motive steam)'],
    [/VACUUM\s*BREAKER/, 0, 'vacuum held (HB case 1 condenser 0.07 ata), the vacuum breaker is shut'],
    [/DISCHARGE VALVE/, 1, 'coal feeders A / B / C running, outlet discharge valve open'],
    [/SILO.*OUTLET VALVE/, 1, 'coal silos feed the running feeders'],
    [/\bOIL\b.*(VALVE|\bFV\b|SOV)|IGNITER.*VALVE/, 0, 'oil burners out of service at load, supply oil valves closed'],
    [/BYPASS.*DESUPERHEATING/, 0, 'HP / LP bypass shut on load (HB case 1: no bypass flow), their spray block valves shut'],
    [/EMERGENCY DRAIN/, 0, 'unit on load: emergency drains shut'],
    [/SPRAY WATER.*(SOV|SHUT|BLOCK)|DESUPERHEATER SPRAY/, 1, 'SH spray in service at full load (FHI Fig 10 SH spray), RH spray block open'],
    [/(FAB|BLOWER)-?\s*B\b.*SILENCE|SILENCE.*(FAB|BLOWER)-?\s*B\b/, 1, 'XVFA1055B2 FA blower-B (standby) to silencer: open'],
    [/TO SILENCE|SILENCER/, 0, 'XVFA1055A2 FA blower-A (running) to silencer: closed; main steam / hot reheat to silencer shut on load'],
    [/FAB\s*A\s*OUTLET|BLOWER-?A OUTLET/, 1, 'FA blower A in service: outlet valve open'],
    [/INLET VANE|BIAS DAMPER|\bVANE\b/, null, 'fan vanes and the bias dampers modulate (their controllers in AUTO)'],
    [/EXTRACTION STM NO\.?\s*\d\s*SHUT-?OFF/, 1, 'unit on load, the heaters are in service (HB case 1: extraction steam open)'],
    [/MAIN STM TO AUX|AUX STEAM HEADER|GLAND/, 1, 'unit on load: steam to the auxiliary and gland headers'],
    [/BYPASS.*(VALVE|VLV)/, 0, 'HP / LP bypass shut on load (HB case 1)'],
    [/POLISHER.*(INLET|OUTLET).*MOV/, 0, 'MVCD1007 / MVCD1008 shut: condensate polisher bypassed (FCVCD1121 open) (TEAM LINE-UP: the start state has clean condensate; the polisher is put in when the chemistry needs it)'],
    [/MAKE-UP WTR TO COND.*SHUT-?OFF/, 0, 'MVMU1001 make-up to condenser shut (HB case 1 make-up 0)']
  ];
  /* analog inputs of the DITL comparators at full load (transmitter tag in the row text -> design value). A linked row reads its
     ABC value after the first scan (world.js avw); the rows that stay on this value are listed in phase11-suzu-26 (NOT LINKED) */
  const ANALOG = [
    [/PT-CD1110\b/, 0.071, 'condenser 0.0710 ata (HB PPE-14-0725 case 1)'],
    [/ZT-MS1020\b/, 0, 'HP bypass shut on load (HB case 1: no bypass flow)'],
    [/ZT-HR1010\b/, 0, 'LP bypass shut on load (HB case 1)'],
    [/ZT-TS1001\b|AI0738\b/, 100, 'MVTS1001 open (HB case 1 extraction)'],
    [/ZT-TS1002\b|AI0739\b/, 100, 'MVTS1002 open (HB case 1 extraction)'],
    [/ZT-TS1003\b|AI0740\b/, 100, 'MVTS1003 open (HB case 1 extraction)'],
    [/ZT-TS1004\b|AI0741\b/, 100, 'MVTS1004 open (HB case 1 extraction)'],
    [/ZT-TS1005\b|AI0742\b/, 100, 'MVTS1005 open (HB case 1 extraction)'],
    [/TIHR1002[12]|TT-HR1002/, 541, 'RH outlet 541 C (FHI P2S7 design data)'],
    [/PT-IA1706|PT-IA0706|PIIA/, 0.7 * 10.1972, 'IA set pressure 0.700 MPa (IHI T2A IXE-00037 ~ 39, unit.js AN_AIR_SP.ia)']
  ];
  const valveOf = t => {
    for (const [re, open, why] of VALVES) if (re.test(t)) return { open, why };
    return null;
  };
  const eqOf = t => {
    for (const [re, run, auto, why] of EQ) if (re.test(t)) return { run, auto, why };
    return null;
  };
  /* state of one input row at 150 MW from its text; null = no rule (stays 0) */
  function rowVal(raw) {
    const t = String(raw || '')
      .toUpperCase()
      /* 2.2.0-beta.6: the address / tag written inside the service text ("EXTRACTION STM NO.1 I.0010 SHUT-OFF MOV FULLY OPEN")
         is not part of the words of the rules */
      .replace(/(^|\s)-?[IOMB]\.[0-9A-F]{4}(\/[0-9A-F]{3,4})*\b/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!t) return null;
    /* the generator on the grid at load: synchronized, 52L1 / DS / 52G1 / field CB closed, NORMAL OPERATION MODE (not house operation) */
    if (/HOUSE OPERATION/.test(t)) return 0;
    if (/\b52G1?\b|\bGCB\b/.test(t) && /\bON\b|CLOSED/.test(t)) return 1;
    if (/\b52G1?\b|\bGCB\b/.test(t) && /\bOFF\b|OPEN/.test(t)) return 0;
    /* a compound condition ("... NOT RUNNING AND SPEED L/LL") is left to the logic */
    if (/\bNOT\b/.test(t) && /\bAND\b/.test(t)) return null;
    /* Mina beta.114: the ash screw cooler speed switch SS-BH1060-x "SPEED NOT LOW" read 1 with the cooler STOPPED (the coolers stand
       stopped in the start state): the NOT rule below made it 1. It follows its own cooler (plantsw.js SS-BH1060-x), so the load leaves it to that */
    if (/SPEED NOT LOW/.test(t) && /SS-BH1060|COOLER/.test(t)) return null;
    if (/\bNOT\b/.test(t)) {
      const b = rowVal(t.replace(/\bNOT\b/, ' '));
      return b == null ? null : b ? 0 : 1;
    }
    /* "NO TRIP PRESENT" (DITL-05 78), "NO BOILER TRIP COMMAND": the opposite of the rest ("NO." is a number) */
    if (/(^|\s)NO\s+[A-Z]/.test(t)) {
      const b = rowVal(t.replace(/(^|\s)NO\s+/, ' '));
      return b == null ? null : b ? 0 : 1;
    }
    /* a normally closed contact is closed (1) while nobody presses it: BOILER EMERGENCY TRIP P.B.(1) (N.C.) */
    if (/N\.\s*C\./.test(t) && /P\.\s*B|PUSH/.test(t)) return 1;
    /* the local emergency stop of a machine at load is released: DITL-21A NOT EMERGENCY STOP (Mina item 2) */
    if (/\bNOT\s+EMERGENCY\s+STOP\b/.test(t)) return 1;
    if (/INADEQUATE/.test(t)) return 0;
    if (/\bADEQUATE\b/.test(t)) return 1;
    /* the purge sequence is a start-up step: not a state of the unit on load; a valve position compared with a value is
       computed by the drawing from the analog position (DITL-03H HP BYPASS ... POS. < 10 %) */
    if (/PURGE/.test(t)) return null;
    if (/\bPOS(\.|ITION)/.test(t) && /[<>]/.test(t)) return null;
    /* 3.2.1 (IRENE, MU / CCW plant model): DITL-76 / 77 row 1 "x-AUX. CW PUMP AUTO PB" is not a pulse: it is M.1232 / M.1242, the
       same address as row 4 "AUTO SELECTED" (memory list STN103 "AUX. COOLING WATER PUMP AUTO MODE (CRT)"), and the drawing takes
       output 51 AUTO SELECTED straight from it (one address = one signal, CLAUDE.md 1). Before, row 1 stood 0 at 150 MW, ACWP-B was
       not in AUTO and did not start when ACWP-A stopped */
    /* the same for DITL-94 ~ 98 row 1 "EXTRACTION STM NO.x SHUT-OFF MOV AUTO PB" = M.0283 ..., the address of row 21 "AUTO MODE
       SELECTED" (3.2.1 IRENE: HEATER LEVELS) */
    if (/AUX\.?\s*CW PUMP AUTO PB|EXTRACTION STM NO\.?\s*\d\b.*SHUT-?OFF\s*MOV AUTO PB/.test(t)) {
      const e = eqOf(t);
      return e ? e.auto : null;
    }
    if (/P\.\s*B\.?|\bPB\b|PUSH ?BUTTON|\bCOMMAND\b|\bRESET\b|ACKNOW|LAMP TEST|\bTEST\b|AUTO START|STARTING|STOPPING/.test(t))
      return 0;
    /* HI-HI / LO-LO level switches: not made on load (the MOV TORQUE switch is left to the MOV model: a drain MOV shut on
       its seat shows TQ, its torque switch made on the seat) */
    if (/HI-HI|LO-LO/.test(t)) return 0;
    if (
      /TRIP|FAULT|FAIL|ABNORMAL|OVERLOAD|ALARM|UNSUCCESSFUL|PLUG|LEAK|\bFIRE\b(?! WATER| PUMP| FIGHTING)|\bH\.?\s?H\.?\b|\bL\.?\s?L\.?\b|\bHIGH\b|\bLOW\b|\bL\.(?=\s|$)|\bH\.(?=\s|$)|[<>]|VIBRATION|EXCESS|OVER ?SPEED|SHUTDOWN MODE|MFT/.test(
        t
      )
    )
      return 0;
    const vl = valveOf(t);
    if (vl && /OPEN|CLOS/.test(t) && !/\bCOMMAND\b|P\.\s*B/.test(t)) {
      if (vl.open == null) return 0;
      const op = /OPEN/.test(t) && !/CLOS/.test(t);
      return op ? vl.open : vl.open ? 0 : 1;
    }
    const e = eqOf(t);
    /* every station on the screens is in REMOTE (DCS) at 150 MW; "LOCAL / REMOTE" names the selector, it is REMOTE */
    if (/\bREMOTE\b/.test(t)) return 1;
    if (/\bLOCAL\b/.test(t)) return 0;
    /* AUTO / MANUAL selection: only when a rule names it (the standby machine in AUTO for the auto start of its DITL) */
    if (/\bAUTO\b/.test(t)) return e ? e.auto : null;
    if (/\bMANUAL\b/.test(t)) return e ? (e.auto ? 0 : 1) : null;
    if (/RUNNING|IN SERVICE|IN OPERATION|ENERGIZED|\bRUN\b/.test(t)) return e ? e.run : null;
    if (/STOPPED|\bSTOP\b/.test(t)) return e ? (e.run ? 0 : 1) : null;
    if (/READY/.test(t)) return e ? e.run : null;
    if (/AVAILABLE|NORMAL|PERMISSI|PROVEN|CONFIRM|ESTABLISH/.test(t)) return 1;
    return null;
  }
  /* every DITL sheet and every machine instance of a shared drawing (src/world/world.js) */
  const ALL = () => S.sheets.concat(window.WORLD.inst || []);
  function textOf(s, i, k) {
    const t0 = textOf0(s, i, k);
    return window.WORLD && WORLD.remap ? WORLD.remap(s, t0) : t0;
  }
  function textOf0(s, i, k) {
    const t = (s.cells[i + ':' + k] || []).map(x => x.t).join(' ');
    /* old template (DITL-51 ~ 121): the service text of an input row is in the TAG column (the SERVICE cell may hold only a
       timer name, DITL-99 "TR25") */
    if (k === 'S') return (t + ' ' + (s.cells[i + ':T'] || []).map(x => x.t).join(' ')).trim();
    return t;
  }
  /* the input rows of a sheet that the plant sets: used by the logic, and not fed by another sheet (an input fed only by an
     output of its own sheet is a field signal that the drawing also shows as an output, e.g. DITL-23A BFWP A RUNNING I.0056 = 23A-55) */
  function plantRows(s) {
    const W = window.WORLD,
      m = W && W.idx ? W.idx.din.get(s) : null,
      src = new Set(s.nl.src.map(z => z.row)),
      o = [];
    src.forEach(i => {
      const w = m && m.get(i);
      if (w && w.some(q => !(q.k === 'd' && q.d === s))) return;
      o.push(i);
    });
    return o;
  }
  const D = (window.DITL150 = { on: false, EQ, VALVES, eqOf, valveOf, rowVal, plantRows, rep: null });
  /* 1. the field state */
  D.setInputs = () => {
    const rep = { set: 0, zero: 0, none: [] };
    for (const s of ALL()) {
      if (!s.nl || s.nl.v !== 10) {
        s.nl = netlist(s);
        s.uvDone = false;
      }
      s.sig = {};
      s.usw = {};
      s._fd = null;
      s.av150 = null;
      for (const a of s.nl.an || []) {
        const src = s.nl.src.find(z => z.n === a.net),
          t = src ? textOf(s, src.row, 'S') : '',
          hit = ANALOG.find(([re]) => re.test(t));
        if (hit) (s.av150 = s.av150 || {})[a.key] = hit[1];
      }
      for (const i of plantRows(s)) {
        const v = rowVal(textOf(s, i, 'S'));
        if (v) {
          s.sig[i + ':S'] = true;
          rep.set++;
        } else if (v === 0) rep.zero++;
        else rep.none.push(s.name + ' #' + i + ' ' + textOf(s, i, 'S'));
      }
      /* beta.314 (JENNIE): the debris filter panels of DITL-39 IN OPERATION at 150 MW (vendor O&M L18-4 p40 "System must be in operation
         when main cooling water is running"): their panel state (03b-sim.js FD) starts at "in operation"; the panel still drops it
         without a seawater pump running (row 1 permissive) */
      if (/DITL-39$/.test(((s._inst && s._inst.base) || s).name)) s._fd = { 0: { pos: 1, init: 0 }, 1: { pos: 1, init: 0 } };
    }
    return rep;
  };
  /* 3.2.1 save points (user 2026-11-08 "approved lahat"): the whole plant back from a save (the ABC keyframe of engine/state.js and the
     DITL keyframe of digital/parts/03d-state.js, the same two halves the Web Worker hand-over carries). With the Worker this runs in the
     engine only (world/eng.js HEAVY) and the page gets the whole state after it */
  D.savePut = sv => {
    if (!sv || !sv.kf || !sv.kd) return 0;
    AN.engState.apply(sv.kf);
    (typeof ditlApply === 'function' ? ditlApply : window.DITL.ditlApply)(sv.kd);
    /* the MOV commands seen before the load (world.js s._mvc) are not the saved plant's: no "by its logic" line for that jump */
    try {
      for (const s of S.sheets.concat((window.WORLD && WORLD.inst) || [])) delete s._mvc;
    } catch (e) {}
    if (!sv.ver) D.faLineup();
    D.baSave();
    /* Full Audit 3 (the clock read 9:40 at a fresh 150 MW start): the 150 MW starting state is a save made after its model settled
       (app.js st150, ver "st150 ..."), and its sheets keep the time of that settling. A starting state begins at 0:00
       (trace-step.js anClock0, the same as the Cold load of hmi-op.js anLoadStart); a save point of the operator keeps its time */
    if (String(sv.ver || '').startsWith('st150 ') && window.AN && AN.clock0) AN.clock0();
    return 1;
  };
  /* lane 3 (KIRARA, beta.563): a save made before beta.563 (no separator position U.ba.tw in it). Its plant model ran the chain conveyor
     L-1090 whenever the plant was not Cold (boiler.js: U.baConv = !U.cold || ...), so its ash coolers run on that contact (DITL-21A row 10
     CHAIN CONVEYOR RUNNING I.0163), while the ON COMMAND latches of the conveyors (DITL-BA66 ~ BA69) were never set: now that the chain
     follows its command, such a save would stop the chain and trip the coolers at the first scan. The save gets the line-up of the 150 MW
     start (the ash removal line to the ash silo, DITL-BA66 ~ 69): the ON COMMAND latches of the screw (BA66 row 5), bucket elevator (BA67 row 4), chain (BA68 row 4) and
     venting fan (BA69 row 4) set, as their START buttons (DITL-BA61) leave them, the separator closed (the leg to the ash silo), and the
     running bits that the old start seeded on DITL-BA59 (rows 7 ~ 9, 13: the plant model makes them now) cleared. A Cold save and a save
     with the chain latch already set are left as saved */
  D.baSave = () => {
    const U = window.AN && AN.unit,
      W = window.WORLD;
    if (!U || !U.ba || isFinite(U.ba.tw)) return 0;
    U.ba.tw = 0;
    U.ba.sw.twO = 0;
    U.ba.sw.twC = 1;
    const L = ALL(),
      sh = n => L.find(x => x.name.endsWith(')' + n)) || null,
      ch = sh('DITL-BA68');
    if (U.cold || !ch || !W || !W.out) return 0;
    const on = (s, r) => {
      const o = W.out[s.name];
      return o instanceof Set ? o.has(r) : Array.isArray(o) && o.includes(r);
    };
    if (on(ch, 4)) return 0;
    const put = (s, r) => {
      const o = W.out[s.name];
      if (o instanceof Set) o.add(r);
      else W.out[s.name] = new Set((o || []).concat([r]));
      if (W._o) W._o[s.name] = W.out[s.name];
    };
    /* first the outputs a running line-up has on the sheets the latches read in the same scan (the motor outputs DITL-BA71 rows 7 ~ 10,
       the RUNNING rows of DITL-BA59 7 ~ 9 / 13, the speed switches and TWO-WAY CLOSE of DITL-BA60 0 / 2 / 5 / 7): the chain latch needs
       the elevator running, the elevator the screw, the screw the separator on the silo leg */
    for (const [nm, rows] of [['DITL-BA71', [7, 8, 9, 10]], ['DITL-BA59', [7, 8, 9, 13]], ['DITL-BA60', [0, 2, 5, 7]]]) {
      const s = sh(nm);
      if (s) rows.forEach(r => put(s, r));
    }
    /* then each ON COMMAND latch: its sheet is solved once with the latch net held at 1, so every net of the sheet (the seal-in OR, the
       timers of its interlocks) takes the state of the running line-up; nothing is pressed and the logic is not changed */
    let n = 0;
    for (const [nm, r] of [['DITL-BA69', 4], ['DITL-BA66', 5], ['DITL-BA67', 4], ['DITL-BA68', 4]]) {
      const s = sh(nm);
      if (!s) continue;
      if (!s.nl) s.nl = netlist(s);
      const q = (s.nl.outs || []).find(x => x.row === r);
      if (!q) continue;
      const fx = s.nl.fx || (s.nl.fx = []);
      fx.push(q.n);
      try {
        simSheet(s);
      } finally {
        fx.splice(fx.indexOf(q.n), 1);
      }
      put(s, r);
      n++;
    }
    const s59 = sh('DITL-BA59');
    if (s59 && s59.sig) for (const r of [7, 8, 9, 13]) delete s59.sig[r + ':S'];
    return n;
  };
  /* 3.2.3 SOHEE (Mina F151-1): a save point made before beta.154 (no version in it; every save before that one had none). Before
     beta.150 the plant model did not read the FA blower surge SOV XV-FA1055-A2 / B2 nor its outlet SOV (DITL-28C), so a save could hold a
     running blower with its surge valve open and its outlet closed (opened by hand at the FAB step of the Training, never closed): it
     blew 26 T/H then, and loads now with no FA flow (0.03 T/H at 150 MW). Such a blower is put on the running line-up of its DITL-28C
     (a running blower blows through its outlet, its surge valve closed): the CLOSE P.B. of its surge valve
     (row 5, M.1031 / 1041) and the OPEN P.B. of its outlet (row 12, M.1050 / 1060) of its DITL-28C, held for the first scans after
     Run (dock-eng.js press). One Event log line names it.
     Mina S154-3 (the same b142 save): the STANDBY blower B (stopped, the other one running) had its surge valve closed: DITL-28A #B
     row 5 FCD READY (M.1043 <- DITL-28C #B surge valve opened AND ABC-014 M.3116 damper demand at its start position) stayed 0, so the
     AUTO cut-in of B was blocked when A stopped: no FA flow, MFT in 56 s. The start permissive of DITL-28A row 5 FCD READY asks the
     surge valve opened, so the standby blower stands with its surge valve OPEN and in AUTO, the discharge valve CLOSED and in AUTO. Such a standby blower gets both SOVs
     of its DITL-28C in AUTO (rows 2 / 13 AUTO MODE SELECTED, kept) and the OPEN P.B. of its surge valve (row 1) and the CLOSE P.B. of its
     outlet (row 16); a fresh 150 MW start has blower B so (fa_silencer.js). Two stopped blowers (a cold save) are left as saved */
  D.faLineup = () => {
    const W = window.WORLD,
      L = typeof S !== 'undefined' && S.sheets ? S.sheets.concat((W && W.inst) || []) : [],
      sh = n => L.find(x => x.name.endsWith(n)) || null,
      done = [],
      sby = [];
    if (!W || typeof DUI === 'undefined') return done;
    [
      ['DITL-28A', ')DITL-28C', 'A'],
      ['DITL-28A #B', 'DITL-28C #B', 'B']
    ].forEach(([m, v, k]) => {
      const s = sh(v);
      let run = null;
      try {
        run = window.AN && AN.ditlRun ? AN.ditlRun(m) : null;
      } catch (e) {}
      if (!s || !s.sig) return;
      const sil = DUI.outVal(s, 1) === 1,
        out = DUI.outVal(s, 25) === 1,
        P = W._press || (W._press = {});
      if (run === 0) {
        let other = null;
        try {
          other = AN.ditlRun(k === 'A' ? 'DITL-28A #B' : 'DITL-28A');
        } catch (e) {}
        /* the inlet damper of the standby blower at its start position: ABC-014 M.3115 / M.3116 = MV > 23 % AND < 27 % (DRAWING_AUDIT
           v2.5.0 ABC-014); the 25 % of the BU-CMD comes only as a 2 s pulse after a stop, so a blower that never ran kept the 0 % of the
           Cold state (b142: FICFA1055B M 0 %). Put in MANUAL at 25 %, the middle of the 23 ~ 27 % window
           of the drawing */
        let dmp = false;
        try {
          const T0 = AN.sheets ? AN.sheets.find(z => z.name === 'ABC-014') : null,
            T = T0 && T0.S,
            c = T && AN.hmiCtrls ? AN.hmiCtrls(T).find(z => z.tag === 'FICFA1055' + k) : null,
            m = c ? +T.rt.v[c.out] : NaN;
          if (c && !(m > 23 && m < 27)) {
            if (c.amt && T.rt.st[c.amt.id]) {
              T.rt.st[c.amt.id].al = c.autoLeg;
              T.rt.st[c.amt.id].fm = c.autoLeg === 'A' ? 'B' : 'A';
            }
            if (c.manBlk && T.rt.st[c.manBlk.id]) T.rt.st[c.manBlk.id].val = 25;
            else if (c.manNet != null) T.rt.ext[c.manNet] = 25;
            if (AN.latchMode) AN.latchMode('FICFA1055' + k, 'MAN');
            dmp = true;
          }
        } catch (e) {}
        if (other !== 1 || (sil && !out && !dmp)) return;
        s.sig['1:S'] = true;
        s.sig['12:S'] = true;
        for (const r of [sil ? null : 0, out ? 15 : null]) {
          if (r == null) continue;
          P[s.name + '|' + r + ':S'] = { nm: s.name, k: r + ':S', tk: W.tk || 0, wait: false, age: 0 };
          s.sig[r + ':S'] = true;
        }
        sby.push([k, dmp, !sil || out]);
        return;
      }
      if (run !== 1) return;
      if (!sil && out) return;
      for (const r of [sil ? 4 : null, out ? null : 11]) {
        if (r == null) continue;
        const id = s.name + '|' + r + ':S';
        P[id] = { nm: s.name, k: r + ':S', tk: W.tk || 0, wait: false, age: 0 };
        s.sig[r + ':S'] = true;
      }
      done.push(k);
    });
    if (done.length && typeof lsEventAdd === 'function')
      for (const k of done) lsEventAdd('DITL-28C', 'DCS', 'Save point from an older version: FA blower ' + k + ' running with its surge valve open or its outlet closed; surge valve CLOSE and outlet OPEN pressed (DITL-28C running line-up)');
    if (sby.length && typeof lsEventAdd === 'function')
      for (const [k, dmp, sov] of sby)
        lsEventAdd(
          'DITL-28C',
          'DCS',
          'Save point from an older version: standby FA blower ' + k + ' was not ready to start (FCD READY missing); ' +
            [sov ? 'its surge and outlet SOVs set to AUTO, surge valve OPEN and outlet CLOSE pressed' : 'its surge and outlet SOVs set to AUTO', dmp ? 'inlet damper FICFA1055' + k + ' MANUAL 25 %' : ''].filter(Boolean).join(', ') +
            ' (DITL-28A FCD READY start permissive)'
        );
    return done.concat(sby.map(x => x[0]));
  };
  /* 2. scans of the whole world (dt seconds each) */
  D.scan = (n, dt) => {
    for (let k = 0; k < n; k++) WORLD.tick(dt, { noAbc: !WORLD.on });
  };
  /* back to the cold DITL (what the Simulate button and Reset do) */
  /* retest #68 (R8: after Clear all ticks + Gabay Cold, SWP-A still RUNNING and in REMOTE from the run before): the cold DITL is clean,
     every motor stopped, every field contact (REMOTE, AUTO MODE, limit switch) at its default, no field trip */
  /* 3.2.0 Web Worker check (Winter, reset_worker.js; Ningning's reading): everything a scan leaves in the DITL keyframe
     (src/digital/parts/03d-state.js) goes back too, so a Reset after a run is the Reset of a fresh page: the DCS registers (DREG), the
     DITL clock, the automatic rows and the analog values the world brought (_win, avw: world.js sets them again at each scan), the
     counter edges (rq, Nn, cin), the outputs and the clock of the one world, and the dead band of the plant switches (plantsw.js) */
  D.clear = () => {
    MST = {};
    MS = {};
    DREG = {};
    tick.t = 0;
    for (const x of ALL()) {
      x.sig = {};
      x.usw = {};
      x._fd = null;
      x._ftrip = false;
      x.av150 = null;
      x._win = null;
      x.avw = null;
      /* beta.278 (JENNIE, reset_worker): the cause of a MOV moved by its logic (world.js, for the Event log) goes too: a fresh page has none */
      delete x._mvWhy;
      if (x.nl) {
        x.nl._v = null;
        x.nl.fx = [];
        x.nl.ufx = [];
        for (const g of x.nl.gates) {
          if (g.t === 'FF') g.q = 0;
          if (g.t === 'CNT') {
            g.N = g.pin = g.rp = 0;
            g.rq = g.Nn = g.cin = undefined;
          }
          if (g.t === 'TMR') g.st = { acc: 0, out: 0, pre: 0, run: 0 };
        }
      }
    }
    const W = window.WORLD;
    /* as the world starts (world.js: out {}, live false; _o, tk, _ck, busy not set): the first scan reads W.out */
    W.out = {};
    W.live = false;
    W._o = W.tk = W._ck = W.busy = undefined;
    if (W.plantSwClear) W.plantSwClear();
    /* 3.2.1 e5: Reset puts the field back: no motor field trip stays (world.js WORLD.ftrip) */
    if (W.ftClear) W.ftClear();
    D.on = false;
  };
  /* what an OUTPUT row of the drawing must show at 150 MW, from its text (the same rules; a command or a push button is not a state) */
  const outVal = raw => {
    const t = String(raw || '').toUpperCase();
    if (/P\.\s*B\.?|PUSH ?BUTTON|\bCOMMAND\b|\bRESET\b|\bSTART\b|\bSTOP\b(?!PED)/.test(t)) return null;
    /* a READY output is a start permissive that the drawing computes from its inputs (DITL-28B 77 FAB FCD READY = FCD
       demand at 25 % AND silencer SOV opened): not a state to wish */
    if (/READY/.test(t)) return null;
    /* the torque switch of a MOV is the MOV model's (a valve shut on its seat shows TQ) */
    if (/\bTORQUE\b/.test(t)) return null;
    return rowVal(t);
  };
  /* the wanted outputs: the text of the output rows, and the DITL outputs that the ABC reads (their value after the 150 MW
     load of the ABC, src/analog/engine/hmi-op.js). A drawing used for two machines (DITL-23A: BFWP A and B, addresses
     "I.0056/376") gives two wishes on one row: that row is left to the logic */
  D.wants = () => {
    const W = new Map(),
      bad = new Set(),
      put = (s, row, v) => {
        if (!W.has(s)) W.set(s, new Map());
        const m = W.get(s),
          k = row;
        if (m.has(k) && m.get(k) !== v) bad.add(s.name + '#' + k);
        m.set(k, v);
      };
    for (const s of ALL())
      for (const o of s.nl.outs) {
        /* an output made by a PULSE timer is a momentary command (DITL-21C 57 / 59, 21D 59 "... NOT USED AUTO SEQUENCE"):
           0 between the pulses, not a state */
        if (s.nl.gates.some(g => g.t === 'TMR' && (g.out || []).includes(o.n) && g.tm && /PULSE/.test(g.tm.lab || ''))) continue;
        /* an output to another system's PLC is a command / hand-shake of the drawing (DITL-65 63 "OUTLET MOV FULLY OPEN" =
           CONDENSATE PUMP A OR B RUNNING -> DOR-CD1008 O.0451 -> WATER TREATMENT SYSTEM), not the state its text names */
        if (/\bPLC\b/.test(textOf(s, o.row, 'RL'))) continue;
        const v = outVal(textOf(s, o.row, 'RS'));
        if (v != null) put(s, o.row, v);
      }
    /* Phase 11 rule 0 (SUZU, 2026-11-28): the wishes of the ABC bits of the old screen line-up (hmi-op.js AN_HMI_DI) are gone; the
       DITL outputs the ABC reads take the state the logic gives (the start state src/data/st150.txt keeps the line-up) */
    W.forEach((m, s) => m.forEach((v, k) => bad.has(s.name + '#' + k) && m.delete(k)));
    return W;
  };
  /* the latches (FF) of the drawing take the state of a plant in service: the start-up was done before. One FF at a
     time, kept only when more wanted outputs of its sheet agree */
  /* the state of one sheet that the solver may change: latches (FF), seal-in nets, motor and valve models */
  const snap = s => ({
    q: s.nl.gates.filter(g => g.t === 'FF').map(g => g.q),
    v: s.nl._v ? s.nl._v.slice() : null,
    mv: mvRT(s).map(x => ({ ...x })),
    mt: motRT(s).map(x => ({ ...x })),
    fx: (s.nl.fx || []).slice(),
    us: { ...(s.usw || {}) },
    win: s._win ? new Set(s._win) : null
  });
  const back = (s, k) => {
    s.nl.gates.filter(g => g.t === 'FF').forEach((g, j) => (g.q = k.q[j]));
    s.nl._v = k.v ? k.v.slice() : null;
    MST[s.name] = k.mv.map(x => ({ ...x }));
    MS[s.name] = k.mt.map(x => ({ ...x }));
    s.nl.fx = k.fx.slice();
    s.usw = { ...k.us };
    s._win = k.win ? new Set(k.win) : null;
  };
  /* how many wanted outputs of the sheet agree once its valves and motors have followed their commands */
  /* an output of the sheet that comes back as its own input (DITL-32: 32-53 OPEN COMMAND -> row 21, the coil of the SOV) */
  const loop = (s, R) => {
    const m = window.WORLD.idx && WORLD.idx.din.get(s);
    if (!m) return;
    const w = new Set(s._win || []);
    m.forEach((srcs, row) => {
      if (!srcs.every(q => q.k === 'd' && q.d === s)) return;
      if (srcs.some(q => R.outOn.has(q.row))) w.add(row);
      else w.delete(row);
    });
    s._win = w;
  };
  const score = (s, m) => {
    let R = simSheet(s);
    loop(s, R);
    R = simSheet(s);
    mvStep(s, R.v, 100);
    motStep(s, R.v, 100);
    R = simSheet(s);
    loop(s, R);
    R = simSheet(s);
    let n = 0;
    m.forEach((v, row) => (n += (R.outOn.has(row) ? 1 : 0) === v ? 1 : 0));
    return n;
  };
  /* one change at a time (a latch, a motor, a motor valve), kept only when more wanted outputs of its sheet agree */
  D.solve = W => {
    let flips = 0;
    W.forEach((m, s) => {
      const ffs = s.nl.gates.filter(g => g.t === 'FF'),
        mt = s.nl.mot || [],
        mv = s.nl.mv || [],
        moves = [];
      ffs.forEach(g =>
        moves.push(() => {
          g.q = g.q ? 0 : 1;
          if (s.nl._v) s.nl._v = s.nl._v.map((x, n) => (g.out.includes(n) ? g.q : x));
        })
      );
      mt.forEach((x, j) =>
        moves.push(() => {
          const r = motRT(s);
          r[j].run = r[j].run ? 0 : 1;
          r[j].tgt = r[j].run;
          r[j].acc = 0;
          s.nl.fx = mt.filter((y, k) => r[k].run).map(y => y.mir);
        })
      );
      mv.forEach((b, j) => {
        if (b.sv) return;
        moves.push(() => {
          const r = mvRT(s);
          r[j].pos = r[j].pos >= 100 ? 0 : 100;
          r[j].run = 0;
        });
      });
      /* the selector switches drawn on the sheet (AUTO / MANUAL keys) */
      (s.nl.usr || []).forEach(u =>
        moves.push(() => {
          s.usw = s.usw || {};
          s.usw[u.key] = !s.usw[u.key];
        })
      );
      if (!moves.length) return;
      let k0 = snap(s),
        best = score(s, m);
      k0 = snap(s);
      for (let pass = 0, imp = true; imp && pass < 4; pass++) {
        imp = false;
        for (const mv_ of moves) {
          mv_();
          const sc = score(s, m);
          if (sc > best) {
            best = sc;
            imp = true;
            flips++;
            k0 = snap(s);
          } else back(s, k0);
        }
      }
    });
    return flips;
  };
  D.apply = () => {
    const W = window.WORLD;
    if (!W || !W.tick || typeof S === 'undefined' || !S.sheets || !S.sheets.length) return null;
    if (!W.idx || !W.on) {
      /* the index of the links, without turning the one world on (it lists the ABC sheets it would run) */
      const ws = AN.worldSheets;
      W.build();
      if (!W.on) AN.worldSheets = ws || [];
    }
    const rep = D.setInputs(),
      want = D.wants(),
      lv = W.live;
    W.live = true;
    rep.flips = 0;
    D.loading = true; /* the field bits hold the start state until it is solved (world.js: then a linked row follows its link only) */
    try {
      D.scan(5, 1);
      for (let k = 0; k < 6; k++) {
        const f = D.solve(want);
        rep.flips += f;
        D.scan(15, 1);
        if (!f && k > 1) break;
      }
      /* 3.2.0 P1 #3 / #4: the eight valves of DITL-38 (one drawing, src/world/world.js W.MCV). On load the turbine takes its steam
         through the main steam stop MOV MV-MS1391 and the feedwater flows through the discharge MOVs of the pumps (BFWP-A in service, BFWP-B standby in AUTO: its discharge open so that the auto start feeds at once); the warming bypass
         MV-MS1392, the filling bypasses MV-FW1391 / 1392 and the mass blowdown MV-BD1001 are shut. The continuous blowdown MV-BD1002 is
         100 % open: mass balance K1AU3-MB-019 item 22 = 15 T/H continuous blowdown at 150 MW (user 2026-12-11 "Ibalik ang 15 T/H (MB-019)";
         2026-11-28 to 12-11 it was shut and the CBD flow was 0, which let the drum phosphate rise to the pH / conductivity alarms) */
      {
        const OPEN = { 'MV-MS1391': 100, 'MV-FW1001': 100, 'MV-FW1002': 100, 'MV-BD1002': 100 } /* open, %; the rest shut */;
        for (const s of ALL()) {
          const lbl = s._inst && s._inst.lbl;
          if (!lbl || !s.nl || !(s.nl.mv || []).length) continue;
          const r = mvRT(s);
          r[0].pos = OPEN[lbl] || 0;
          r[0].run = 0;
        }
        D.scan(3, 1);
      }
      /* the operator acknowledges what the start-up left latched (RESET FIRST OUT ...): the RESET push buttons of the CRT */
      const rs = [];
      for (const s of ALL()) {
        for (const i of plantRows(s)) {
          const t = textOf(s, i, 'S').toUpperCase();
          if (/\bRESET\b/.test(t) && /P\.\s*B|RESET FIRST OUT/.test(t + ' ' + textOf(s, i, 'L')) && !/LOCAL|LOP/.test(t)) rs.push([s, i]);
          /* 3.2.1 (SEULGI, bottom ash plant model): the CRT reset buttons of the bottom ash package, DITL-BA61 row 17 "B.A RESET_HMI"
             (M.0906) and the "RESET(DCS)" rows (M.1302): the conveyors' EMG.STOP and fault latches of the cold start are acknowledged */
          else if (/\bRESET_HMI\b|\bRESET\(DCS\)/.test(t) && /\)DITL-BA\d+$/.test(s.name)) rs.push([s, i]);
        }
        /* 2.2.0-beta.6: DITL-05 / 06 row 2 RESET FIRST OUT <- DITL-02 out 58 (the MFT reset at the end of the purge of the
           last start-up): the unit reached 150 MW after that reset, so the first-out memories are clear */
        for (const z of s.nl.src)
          if (/^RESET FIRST OUT\b/.test((s.cells[z.row + ':S'] || []).map(x => x.t).join(' ').trim().toUpperCase()) && !rs.some(([a, b]) => a === s && b === z.row))
            rs.push([s, z.row]);
      }
      rs.forEach(([s, i]) => (s.sig[i + ':S'] = true));
      D.scan(3, 1);
      rs.forEach(([s, i]) => delete s.sig[i + ':S']);
      D.scan(10, 1);
      /* lane 3 (KIRARA, beta.563): the bottom ash conveyors at load (chain L-1090, bucket elevator L-1091, screw
         L-1092 and bag filter venting fan F-1091 running, both vibrating screens stopped, the leg of the two-way separator L-1094 to the
         ash silo in service). The operator starts them from the CRT buttons of DITL-BA61 (rows from 0: 12 VENTING FAN START, 7 TO CLOSE
         TWO-WAY, 4 SCREW, 2 BUCKET ELEVATOR, 0 CHAIN CONVEYOR START), in the order their interlocks ask (DITL-BA66: fan running and
         two-way CLOSE with the ash silo not high, the leg to the silo; OPEN is the leg to the vibrating screens, with a screen running;
         BA67: screw running; BA68: elevator running). Their ON COMMAND latches (BA66 ~ BA69) then hold, and the plant follows the commands */
      const ba61 = ALL().find(x => /\)DITL-BA61$/.test(x.name));
      if (ba61)
        for (const r of [12, 7, 4, 2, 0]) {
          ba61.sig[r + ':S'] = true;
          D.scan(3, 1);
          delete ba61.sig[r + ':S'];
          D.scan(6, 1);
        }
      rep.resets = rs.map(([s, i]) => s.name + ' #' + (i + 1) + ' ' + textOf(s, i, 'S'));
    } finally {
      W.live = lv;
      D.loading = false;
    }
    rep.want = 0;
    rep.miss = [];
    W.live = true;
    want.forEach((m, s) => {
      const R = simSheet(s);
      m.forEach((v, row) => {
        rep.want++;
        if ((R.outOn.has(row) ? 1 : 0) !== v)
          rep.miss.push(s.name + ' ' + (51 + row) + ' ' + textOf(s, row, 'RS') + ' want ' + v);
      });
    });
    W.live = lv;
    D.on = true;
    D.rep = rep;
    return rep;
  };
})();
