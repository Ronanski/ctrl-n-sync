/* HX page: the operator push buttons and lamps of the turbine control system (TCS) for its oil pumps and motors (lane 7, user 2026-11-25
   "Gawan ng controls ... ilink ang permissives, logic, interlock, may addresses din ang HMI kung saan mag iisang galaw ang logic at HMI").
   THE SOURCE: the macro MOTOR STANDARD of the TCE / TCA sheets (lane 1 MARIA, beta.561: MHPS TYPICAL LOGIC FOR MOTOR, Interlock Block
   Diagram 310SC90-794 Rev 2 sheet 14, "Turbine Control System (book)" p 30). Its push buttons START / STOP / AUTO / MANUAL / RESET are
   inside the macro: the CRT port of each block is "CRT:<sheet>.<block>.<button>" (src/digital/tce-run.js). Its lamps are the outputs of
   the block on the sheet (src/digital/tce/<sheet>.js, the R pins): RUN (R lamp, the MCC answer), STP (G lamp), ABN (any fault: electrical
   trouble, start fault, stop fault, tripped), AUTO (W lamp) where the sheet draws that pin.
     TCE300 MAIN OIL PUMP (331DM09784 p 154): B007 nP-n922A (A), B021 nP-n922B (B)
     TCE305 CONTROL OIL PUMP (p 155): B031 nP-n931A (A), B021 nP-n931B (B)
     TCE310 EMERGENCY OIL PUMP (p 156): B006 nP-n923
     TCA655 MAIN OIL TANK VAPOUR EXTRACTOR (331DM09788 p 165): nF-n937
     TCA680 GLAND STEAM EXHAUSTER (TC-28, p 166)
     TCA700 OIL PURIFIER PUMP (p 170): nP-n941
   A button presses its port in the running TCS program (window.TCE); a lamp reads the block output. While the program is not running
   both show '-----' (hx-app.js 'crt:' / 'crtl:' hooks). */
(function () {
  const { L, page } = HX;
  const B = HX.B;
  const at = (it, x, y, o) => Object.assign(it, { x, y }, o || {});
  /* t = title, s = sheet, k = block key, auto = the sheet draws the AUTO pin (W lamp) */
  const MOTORS = [
    { t: 'Main oil pump A (P-1922A)', s: 'TCE300', k: 'b007' },
    { t: 'Main oil pump B (P-1922B)', s: 'TCE300', k: 'b021' },
    { t: 'Control oil pump A (P-1931A)', s: 'TCE305', k: 'b031' },
    { t: 'Control oil pump B (P-1931B)', s: 'TCE305', k: 'b021' },
    { t: 'Emergency oil pump (P-1923)', s: 'TCE310', k: 'b006' },
    { t: 'Main oil tank vapour extractor (F-1937)', s: 'TCA655', k: 'mtr' },
    { t: 'Gland steam exhauster (TC-28)', s: 'TCA680', k: 'mtr', auto: true },
    { t: 'Oil purifier pump (P-1941)', s: 'TCA700', k: 'mtr' }
  ];
  const PB = [
    ['Start', 'START'],
    ['Stop', 'STOP'],
    ['Reset', 'RESET'],
    ['Auto', 'AUTO'],
    ['Manual', 'MANUAL']
  ];
  /* layout: four columns, two rows of cards; three boxes a row */
  const CW = 415,
    X0 = 22,
    Y0 = 90,
    BW = 132,
    RH = 40,
    CH = 230;
  const items = [],
    texts = [];
  MOTORS.forEach((m, n) => {
    const left = X0 + (n % 4) * (CW + 20);
    let y = Y0 + Math.floor(n / 4) * CH;
    texts.push({ x: left + 2, y, s: m.t, anchor: 'start' });
    y += 26;
    const put = (list, f, tag) => {
      list.forEach((e, i) =>
        items.push(at(f(e), left + BW / 2 + (i % 3) * (BW + 9), y + Math.floor(i / 3) * RH, { id: 'm' + n + tag + i }))
      );
      y += Math.ceil(list.length / 3) * RH;
    };
    put(PB, e => B(e[0], 'crt:CRT:' + m.s + '.' + m.k + '.' + e[1], { press: true, w: BW }), 'b');
    const lamps = [
      ['Running', 'RUN'],
      ['Stopped', 'STP'],
      ['Fault', 'ABN']
    ].concat(m.auto ? [['Auto', 'AUTO']] : []);
    /* YUI 2026-12-26 (live Hot start, picture of this page): the lamps are the subject of this page, so they stay on the picture (show:
       the station puts other condition boxes in the Conditions popup only, station.css); before, every lamp here was hidden */
    put(lamps, e => B(e[0], 'crtl:' + m.s + '|' + m.k + '.' + e[1], { w: BW, show: true }), 'l');
  });
  /* YUI 2026-12-26 (live Hot start): the secondary drain valves of the MSV, CV and CRV seats (IBD 310SC90-794 TC-1, 2, 7, 8, 12, 13
     TORQUE SEAT (SEAL-IN), TC-5 TORQUE SEAT (INCHING); TCA610 ~ 626 tags). Their sheets draw the push buttons PB OPEN / AUTO / MANUAL /
     CLOSE (tcs-trip.js TCS_IBD_PBN); in AUTO the sheet opens them on 52G OPEN and closes them on ICV TO CV TRANSFER COMPLETED, in MANUAL
     the operator opens / closes them. The six seal-in drains full open = CRI 1.25 DRAIN VALVE OPEN, which ends TURBINE PREPARATION.
     They had no button: after a turbine trip they stayed closed and the automatic start-up waited at that step. The buttons press the
     sheet's own push button; the lamps are the limit switches of the valve (tcs-dev.js) and the AUTO memory (the FF of the sheet) */
  const DRAINS = [
    { t: 'Main stop valve A seat drain (MV-ST1-002A)', s: 'TC-1', v: 'msvA', au: 1 },
    { t: 'Main stop valve B seat drain (MV-ST1-002B)', s: 'TC-2', v: 'msvB', au: 1 },
    { t: 'Control valve A seat drain (MV-ST1-004A)', s: 'TC-7', v: 'cvA', au: 0 },
    { t: 'Control valve B seat drain (MV-ST1-004B)', s: 'TC-8', v: 'cvB', au: 0 },
    { t: 'Reheat valve A seat drain (MV-ST1-010A)', s: 'TC-12', v: 'crvA', au: 0 },
    { t: 'Reheat valve B seat drain (MV-ST1-010B)', s: 'TC-13', v: 'crvB', au: 0 },
    { t: 'Control valve B warming drain (MV-ST1-008)', s: 'TC-5', v: 'cvBw', au: 1 }
  ];
  const DY = Y0 + 2 * CH + 40;
  texts.push({ x: X0 + 2, y: DY - 30, s: 'Turbine drain valves (all six seat drains open = start-up criterion 1.25)', anchor: 'start' });
  DRAINS.forEach((d, n) => {
    const left = X0 + (n % 4) * (CW + 20);
    let y = DY + Math.floor(n / 4) * 190;
    texts.push({ x: left + 2, y, s: d.t, anchor: 'start' });
    y += 26;
    const row = (list, tag) => {
      list.forEach((e, i) =>
        items.push(at(e, left + BW / 2 + (i % 3) * (BW + 9), y + Math.floor(i / 3) * RH, { id: 'd' + n + tag + i }))
      );
      y += Math.ceil(list.length / 3) * RH;
    };
    row(
      [
        ['Open', 'OPEN'],
        ['Close', 'CLOSE'],
        ['Auto', 'AUTO'],
        ['Manual', 'MANUAL']
      ].map(e => B(e[0], 'ibd:' + d.s + '.' + e[1], { press: true, w: BW })),
      'b'
    );
    row(
      [
        B('Opened', 'ibdl:dev:' + d.v + '|o', { w: BW, show: true }),
        B('Closed', 'ibdl:dev:' + d.v + '|c', { w: BW, show: true }),
        B('Auto', 'ibdl:' + d.s + '|' + d.au, { w: BW, show: true })
      ],
      'l'
    );
  });
  items.push(at(L('turbine-oil', 'Turbine oil'), 1600, 40, { id: 'tol' }));
  items.push(at(L('aux-steam', 'Auxiliary steam'), 1380, 40, { id: 'asl' }));
  page({
    id: 'turbine-motors',
    group: 'Turbine and generator',
    title: 'Turbine oil pumps and motors',
    about:
      'The operator push buttons and lamps of the turbine control system for its motors: main, control and emergency oil pumps, vapour extractor, gland steam exhauster, oil purifier. Start / Stop in manual, Auto / Manual, Reset of a fault; lamps running, stopped, fault. Source: TCS sheets TCE300, TCE305, TCE310, TCA655, TCA680, TCA700 (MOTOR STANDARD, IBD 310SC90-794 sheet 14). Below: the turbine drain valves of the main stop, control and reheat valve seats, Open / Close in manual, Auto / Manual; lamps opened, closed, auto. Source: IBD 310SC90-794 TC-1, 2, 5, 7, 8, 12, 13.',
    plan: { look: 'real', w: 1760, h: 1240, items, pipes: [], texts }
  });
})();
