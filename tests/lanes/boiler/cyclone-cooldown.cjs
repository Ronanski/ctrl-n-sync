/* KANA 2026-12-25 (coordinator: in the Warm hold after a trip at 150 MW the cyclone outlet read 846.9 -> 851.8 C over 9.5 plant hours
   while the bed fell 645 -> 284 C with the fans stopped, so the HP bypass 535 C hold never released). The cyclone lining (cfb.js
   AN_FG, anFgStep) had no heat path once the gas stopped. Checks, from the 150 MW start:
   - at 150 MW the forced gas is larger than the buoyant exchange of the inlet openings, so the gas law is the one of before (no heat
     sent back to the furnace) and the casing loses heat (back over the ambient);
   - with the draft stopped (forced gas 0) and the furnace gas cold, one lining at the 150 MW soak temperature, 3 plant hours:
     the hot face and the back only fall, never rise; the heat they lose equals the heat sent back to the furnace + the casing loss
     (energy check 0.5 %); at the end the hot face is between the furnace gas and the back, the exchange gas between the hot face and the furnace
     gas; the outlet thermocouple reads between the gas and the lining at 150 MW and, with the draft stopped, nearer the lining it sees than the gas. */
const W = require('../../../tools/trace/world.cjs');
let bad = 0;
const fail = m => (bad++, console.log('FAIL', m));
const ok = m => console.log('PASS', m);
(async () => {
  const E = W.load();
  await E.start('150');
  const r = JSON.parse(
    E.js(`JSON.stringify((() => {
      const U = AN.unit, F = AN.fg, K = F.K;
      const load = { tc: U.tcCy, tgB: U.tgB, gcp: U.gcp, cEx: F.exC(U.Tcy, U.tgF), qCx: U.qCx, qCs: U.qCs, Tcy: U.Tcy, TcyB: U.TcyB, tgF: U.tgF };
      const L = { Tcy: U.Tcy, TcyB: U.TcyB, Tamb: U.Tamb, qPc: 0 };
      const tgF = U.Tw > 100 ? U.Tw : 237; /* the furnace gas after the bed has cooled to the water walls */
      const E0 = K.mF * L.Tcy + K.mB * L.TcyB;
      let out = 0, rise = 0, pF = L.Tcy, pB = L.TcyB, tG = NaN;
      for (let t = 0; t < 3 * 3600; t++) {
        tG = F.step(L, 1, tgF, 0);
        out += L.qCx + L.qCs;
        if (L.Tcy > pF + 1e-9 || L.TcyB > pB + 1e-9) rise++;
        pF = L.Tcy;
        pB = L.TcyB;
      }
      const E1 = K.mF * L.Tcy + K.mB * L.TcyB;
      return { load, start: { Tcy: load.Tcy, TcyB: load.TcyB }, tgF, end: { Tcy: L.Tcy, TcyB: L.TcyB, tG, tc: L.tcCy }, dE: E0 - E1, out, rise };
    })())`)
  );
  console.log(JSON.stringify(r));
  const L = r.load;
  if (!(L.gcp > L.cEx)) fail('150 MW: buoyant exchange ' + L.cEx + ' kW/K is not under the forced gas ' + L.gcp);
  else ok('150 MW: forced gas ' + L.gcp.toFixed(1) + ' kW/K over the exchange ' + L.cEx.toFixed(1));
  if (L.qCx !== 0) fail('150 MW: heat sent back to the furnace ' + L.qCx + ' kW');
  if (!(L.qCs > 0)) fail('150 MW: no casing loss (' + L.qCs + ' kW)');
  if (r.rise) fail('draft stopped: the lining warmed up in ' + r.rise + ' of 10800 s');
  else ok('draft stopped: hot face and back only cool (' + r.start.Tcy.toFixed(1) + ' -> ' + r.end.Tcy.toFixed(1) + ', back ' + r.start.TcyB.toFixed(1) + ' -> ' + r.end.TcyB.toFixed(1) + ' C)');
  if (!(Math.abs(r.dE - r.out) <= 0.005 * Math.abs(r.dE)) || !(r.dE > 0)) fail('energy: lining lost ' + r.dE + ' kJ, paths took ' + r.out + ' kJ');
  else ok('energy: lining lost ' + (r.dE / 1e6).toFixed(1) + ' GJ = exchange + casing ' + (r.out / 1e6).toFixed(1) + ' GJ');
  if (!(r.end.Tcy > r.tgF && r.end.Tcy < r.end.TcyB)) fail('hot face ' + r.end.Tcy + ' C not between the furnace gas and the back');
  if (!(Math.abs(r.end.tG - r.end.Tcy) < Math.abs(r.end.Tcy - r.tgF))) fail('exchange gas ' + r.end.tG + ' C not between the hot face and the furnace gas');
  if (!(L.tc <= Math.max(L.tgB, L.Tcy) + 1e-9 && L.tc >= Math.min(L.tgB, L.Tcy) - 1e-9))
    fail('150 MW: thermocouple ' + L.tc + ' C not between the gas ' + L.tgB + ' and the lining ' + L.Tcy);
  if (!(r.end.tc > r.end.tG && r.end.tc <= r.end.Tcy && r.end.Tcy - r.end.tc < r.end.tc - r.end.tG))
    fail('draft stopped: thermocouple ' + r.end.tc + ' C does not read nearer the lining ' + r.end.Tcy + ' than the gas ' + r.end.tG);
  else ok('draft stopped: thermocouple ' + r.end.tc.toFixed(1) + ' C (lining ' + r.end.Tcy.toFixed(1) + ', exchange gas ' + r.end.tG.toFixed(1) + ')');
  console.log(bad ? 'FAIL ' + bad : 'ALL PASS');
  process.exit(bad ? 1 : 0);
})();
