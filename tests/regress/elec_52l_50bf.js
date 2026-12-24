// GCB2310 = 52L1 as a device and its breaker failure 50BF -> 86BF2310 (elec.js an52lTrip / an52lStep / an52lBfReset; KANA 2026-12-25).
// From Start at 150 MW the instructor operates 86T (world.js 'gen.86t', the generator transformer lockout):
// (1) GCB2310 healthy: 86T trips GCB2310 (K1AU3-E1-0-105 A07 "86T TRIP"), it opens within its 50 ms (3 cycles, IEEE C37.06); 52G opens
//     by 86G-A / B; TR-1A1 has lost both sources and HBT12 moves BUS 1AM to unit 2 ("GCB 2310 and GCB-G1 open", E1-0-109 sheet 028).
// (2) 'gen.52lbf' (GCB2310 fails to open): 50BF2310 -> 86BF2310 (A09): "50BF-86BF OPERATED" to the GPP (86G-A / B), the NGCP far end
//     breakers trip (the 230 kV line dead, GCB2310 still closed), HBT12 trip circuit (BUS 1AM to unit 2), TCPn054 B5 / B6 to the TCS.
//     52G CLOSE is refused while the line is dead; RESET of 86BF is refused while the breaker fault stands, then accepted: the repaired
//     breaker opens on its standing command and the line is back. Usage: node tests/regress/elec_52l_50bf.js [html]
const {open}=require('./lib.js');const fs=require('fs');
const html=process.argv.find(a=>/\.html$/.test(a))||'dist/'+fs.readdirSync('dist').find(x=>/^logic-sim-v[\d.]+(?:-beta\.\d+)?\.html$/.test(x));
(async()=>{const {browser,page,errs}=await open(html);await page.waitForFunction(()=>AN.sheets&&AN.sheets.length>=54&&window.WORLD&&WORLD.idx&&window.DITL150,null,{timeout:120000});await page.waitForTimeout(2000);let fail=0;const ck=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};
const one=stuck=>page.evaluate(stuck=>{AN.run=false;AN.reset();ditlStates();AN.plantLoad150();DITL150.apply();
 const C1=AN.sheets.find(s=>s.name==='ABC-001C');const run=sec=>{for(let i=0;i<sec*2;i++){WORLD.live=true;AN.stepSet(C1,.5);WORLD.tick(.5)}};
 const U=AN.unit,o={};run(20);o.l520=U.el.l52;
 if(stuck)o.f=WORLD.ftrip('gen.52lbf',true);
 WORLD.ftrip('gen.86t',true);run(2);const x=AN.elec(),g=AN.genPanel();
 o.l52=U.el.l52;o.ngcp=!!U.el.ngcp;o.bf86=!!U.el.bf86;o.lo=g.lo86;o.c52g=g.c52g;o.hbt=x.hbt;o.src=x.src;o.bo=WORLD.ft.has('el.1am');o.aux=x.aux;
 run(28);o.bo30=WORLD.ft.has('el.1am');
 if(stuck){o.cl=AN.turbine('gen',{op:'close52g'})||'';WORLD.ftrip('gen.86t',false);run(1);o.rs1=AN.turbine('gen',{op:'reset86'})||'';o.bf1=!!U.el.bf86;
  WORLD.ftrip('gen.52lbf',false);run(1);o.rs2=AN.turbine('gen',{op:'reset86'})||'';run(1);o.bf2=!!U.el.bf86;o.ngcp2=!!U.el.ngcp;o.l522=U.el.l52;o.lo2=AN.genPanel().lo86}
 return o},stuck);
const a=await one(false),b=await one(true);console.log(JSON.stringify({a,b}));
ck(a.l520===true&&a.l52===false&&!a.bf86&&!a.lo.bf,'86T trips GCB2310 (52L1): it opens, no breaker failure');
ck(!a.c52g&&a.lo.a&&a.lo.b,'52G open by 86G-A / B as before');
ck(a.hbt===1&&!a.bo&&!a.bo30,'TR-1A1 without a source: HBT12 moves BUS 1AM to unit 2 ('+a.src+'), no black-out');
ck(b.l52===true&&b.bf86&&b.lo.bf&&b.ngcp,'GCB2310 stuck: 50BF2310 -> 86BF2310 operates, GCB2310 still closed, NGCP far end tripped');
ck(b.lo.a&&b.lo.b&&!b.c52g,'86BF2310 "50BF-86BF OPERATED" -> 86G-A / 86G-B, 52G open');
ck(b.hbt===1&&!b.bo30,'86BF2310 -> HBT12: BUS 1AM on unit 2, no black-out');
ck(/52G CLOSE refused/.test(b.cl),'52G CLOSE refused while the 230 kV line is dead: '+b.cl);
ck(/86BF2310 stands/.test(b.rs1)&&b.bf1,'RESET refused while the breaker fault stands');
ck(b.rs2===''&&!b.bf2&&!b.ngcp2&&b.l522===false&&!b.lo2.bf,'after the repair: RESET accepted, GCB2310 opens on its standing command, the line is back');
ck(!errs.length,'no page error'+(errs.length?': '+errs[0]:''));
await browser.close();process.exit(fail?1:0)})();
