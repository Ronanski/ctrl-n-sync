// Unit transformer protection (gen-panel.js 86AT; KANA 2026-12-25, Phase 14). From Start at 150 MW the instructor raises an internal fault
// of the unit transformer TR-1A1 (world.js 'gen.87tu') and, after the reset, a 6.9 kV earth fault ('gen.51nu'). The RET670 of the 6.9 kV
// incomer (K1AU3-E1-0-106 XZS1-11832-A01-I2-S sheets 1 / 23) trips through 86AT; UNIT TRANSF./6.6kV SWGR (87T,51N) is an input of 86G-A and
// 86G-B (GEE-2015-0173 rows 31 / 66): both operate, TA-9 inputs 17 / 19 trip the turbine, 52G opens (TCPn052 B5 / B6 to TCE084 is fed by tcs-tpc.js; not read here),
// the boiler takes the turbine trip (STN101 M.3200, BU-CMD M.2013). RESET is refused while the fault stands. Settings of the RET670: OPEN
// (not printed), the model operates in the scan the fault stands. Usage: node tests/regress/gen_unit_transf_87t.js [html]
const {open}=require('./lib.js');const fs=require('fs');
const html=process.argv.find(a=>/\.html$/.test(a))||'dist/'+fs.readdirSync('dist').find(x=>/^logic-sim-v[\d.]+(?:-beta\.\d+)?\.html$/.test(x));
(async()=>{const {browser,page,errs}=await open(html);await page.waitForFunction(()=>AN.sheets&&AN.sheets.length>=54&&window.WORLD&&WORLD.idx&&window.DITL150,null,{timeout:120000});await page.waitForTimeout(2000);let fail=0;const ck=(ok,w)=>{console.log((ok?'PASS ':'FAIL ')+w);if(!ok)fail++};
const r=await page.evaluate(()=>{AN.run=false;AN.reset();ditlStates();AN.plantLoad150();DITL150.apply();
 const C1=AN.sheets.find(s=>s.name==='ABC-001C');const run=sec=>{for(let i=0;i<sec*2;i++){WORLD.live=true;AN.stepSet(C1,.5);WORLD.tick(.5)}};
 const G=a=>AN.turbine('gen',a)||'';
 const bit=(sh,a)=>{const s=AN.sheets.find(x=>x.name===sh);if(!s||!s.S)return null;const T=s.S;for(const n in T.lab)if(T.lab[n]&&String(T.lab[n].t).trim()===a)return +T.rt.v[n];return null};
 run(20);const g0=AN.genPanel(),mw0=+AN.unit.MW;
 const f1=WORLD.ftrip('gen.87tu',true);run(10);
 const g1=AN.genPanel(),tr=AN.unit.tc&&AN.unit.tc.trip,st=AN.unit.tb.st,
  s9=AN.soe().filter(x=>x.sheet==='TA-9'&&/PROTECTION [AB]/.test(x.name)&&x.on===1).map(x=>x.name),
  ev=(window.LS_EVENTS||[]).slice(-12).map(x=>x.text||x.msg||JSON.stringify(x)).filter(x=>/86AT|86G|87T/.test(x));
 run(50);const mw60=+AN.unit.MW,m3200=bit('ABC-001C','M.3200'),m2013=bit('ABC-001C','M.2013');
 const rs1=G({op:'reset86'});const g2=AN.genPanel();
 WORLD.ftrip('gen.87tu',false);run(1);const rs2=G({op:'reset86'});run(1);const g3=AN.genPanel();
 WORLD.ftrip('gen.51nu',true);run(2);const g4=AN.genPanel();const rs3=G({op:'reset86'});
 WORLD.ftrip('gen.51nu',false);run(1);const rs4=G({op:'reset86'});const g5=AN.genPanel();
 return {g0,mw0,f1,g1,tr,st,s9,ev,mw60,m3200,m2013,rs1,g2,rs2,g3,g4,rs3,rs4,g5}});
console.log(JSON.stringify(r,null,1));
ck(r.g0&&r.g0.c52g&&r.mw0>140&&!r.g0.lo86.at,'150 MW: 52G closed, '+r.mw0.toFixed(1)+' MW, no lockout');
ck(r.g1.lo86.at&&r.g1.lo86.a&&r.g1.lo86.b&&r.g1.lo86.why==='86AT','87T: 86AT operates, then 86G-A and 86G-B (rows 31 / 66)');
ck(r.s9.length===2,'TA-9 inputs GEN./UNIT TRANS. PROTECTION A and B are on: '+JSON.stringify(r.s9));
ck(!!r.tr&&r.st!=='load'&&r.st!=='sync'&&!r.g1.c52g,'the turbine trips (first out '+r.tr+'), 52G open');
ck(r.mw60<5,'MW '+r.mw60.toFixed(1)+' 60 s after the fault');
ck(r.m3200>0.5,'the boiler sees the turbine trip: STN101 M.3200 T/B TRIP');
ck(r.m2013>0.5,'boiler master to MANUAL by the back-up command M.2013 (turbine trip)');
ck(/86AT is still operated/.test(r.rs1)&&r.g2.lo86.at,'RESET refused while the 87T fault stands');
ck(r.rs2===''&&!r.g3.lo86.at&&!r.g3.lo86.a&&!r.g3.lo86.b,'RESET accepted after the fault is cleared');
ck(r.g4.lo86.at&&r.g4.lo86.a&&r.g4.lo86.b,'51N (6.9 kV earth fault) operates 86AT and 86G-A / B the same way');
ck(/86AT is still operated/.test(r.rs3)&&r.rs4===''&&!r.g5.lo86.at,'51N: RESET refused while it stands, accepted after');
ck(!errs.length,'no page error'+(errs.length?': '+errs[0]:''));
await browser.close();process.exit(fail?1:0)})();
