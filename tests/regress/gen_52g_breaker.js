// The generator breaker 52G as its own device (elec.js an52gTrip / an52gStep; KANA 2026-12-25, Phase 14). From Start at 150 MW:
// (1) a turbine trip gives 52G its trip command (ST TRIP, IBD TA-6) and the contacts part within the rated interrupting time of the
//     GMCB, 75 ms (ALSTOM FKG1N nameplate, K1AU3-E1-0-115 p5): the 75 ms fit in the 0.5 s scan that takes the command, so the machine is off when it was before.
// (2) the instructor fault "52G fails to open" (world.js 'gen.52gbf'): after the same trip the contacts stay closed, the steam is gone and
//     the generator MOTORS from the grid (MW = shaft power - losses < 0, unit.js anGenW); the reverse power relay 32 (GEE-2015-0173,
//     2nd step -0.013 pu = -2.3 MW, timer d32 10 s of SH-G-5A / 6A) operates 86G-A / 86G-B; 52G still stays closed. No 52G breaker failure relay is in the papers read (the 50BF /
//     86BF of K1AU3-E1-0-105 is the one of GCB2310 = 52L1): the operator opens 52L1 (Plant menu, Trips); the machine then has no source,
//     its current is zero and the turbine coasts down. Usage: node tests/regress/gen_52g_breaker.js [html]
const {open}=require('./lib.js');const fs=require('fs');
const html=process.argv.find(a=>/\.html$/.test(a))||'dist/'+fs.readdirSync('dist').find(x=>/^logic-sim-v[\d.]+(?:-beta\.\d+)?\.html$/.test(x));
(async()=>{const {browser,page,errs}=await open(html);await page.waitForFunction(()=>AN.sheets&&AN.sheets.length>=54&&window.WORLD&&WORLD.idx&&window.DITL150,null,{timeout:120000});await page.waitForTimeout(2000);let fail=0;const ck=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};
const one=stuck=>page.evaluate(stuck=>{AN.run=false;AN.reset();ditlStates();AN.plantLoad150();DITL150.apply();
 const C1=AN.sheets.find(s=>s.name==='ABC-001C');const run=(sec,dt=.5)=>{for(let i=0;i<Math.round(sec/dt);i++){WORLD.live=true;AN.stepSet(C1,dt);WORLD.tick(dt)}};
 const on=()=>AN.unit.tb.st==='load'||AN.unit.tb.st==='sync',o={};
 run(20);o.mw0=+AN.unit.MW;if(stuck)o.f=WORLD.ftrip('gen.52gbf',true);
 o.tr=AN.turbine('trip')||'';run(.5);o.on1=on();o.mw1=+AN.unit.MW;
 run(1.5);o.on2=on();o.mw2=+AN.unit.MW;o.g2=AN.genPanel().lo86;
 run(18);o.on20=on();o.mw20=+AN.unit.MW;o.g20=AN.genPanel().lo86;
 if(stuck){o.l52=AN.turbine('52l',false)||'';run(2);o.on22=on();o.mw22=+AN.unit.MW;o.rpm22=AN.unit.tb.rpm;run(20);o.rpm42=AN.unit.tb.rpm;o.mw42=+AN.unit.MW}
 return o},stuck);
const a=await one(false),b=await one(true);console.log(JSON.stringify({a,b}));
ck(a.mw0>140,'150 MW, 52G closed: '+a.mw0.toFixed(1)+' MW');
ck(!a.on2&&a.mw2===0,'turbine trip: 52G open and MW 0 within 2 s, as before the change (the TA-6 command reaches the model one scan after the press, then the 75 ms fit in that scan)');
ck(!a.on20&&!a.g20.a&&!a.g20.b,'a normal turbine trip leaves 86G-A / 86G-B alone');
ck(b.on2&&b.mw2<0,'"52G fails to open": 2 s after the trip 52G is still closed and the generator motors, '+b.mw2.toFixed(2)+' MW');
ck(b.on20&&b.mw20<0&&b.g20.a&&b.g20.b,'the reverse power relay 32 operates 86G-A and 86G-B within 20 s, 52G still closed ('+b.mw20.toFixed(2)+' MW)');
ck(b.l52===''&&!b.on22&&b.mw22===0,'the operator opens 52L1: no source left, generator current zero');
ck(b.rpm42<b.rpm22-50,'the turbine coasts down: '+Math.round(b.rpm22)+' -> '+Math.round(b.rpm42)+' rpm in 20 s');
ck(!errs.length,'no page error'+(errs.length?': '+errs[0]:''));
await browser.close();process.exit(fail?1:0)})();
