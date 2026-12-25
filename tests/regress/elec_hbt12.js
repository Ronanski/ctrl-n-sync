// HBT12, the high speed bus transfer of 6.6 kV BUS 1AM (elec.js anHbtInit / anHbtBack; KANA 2026-12-25, Phase 14). From Start at 150 MW:
// (1) the unit transformer TR-1A1 trips (world.js 'gen.87tu' -> 86AT): 86AT initiates HBT12 ("1AM 86AT1 TRIP", K1AU3-E1-0-109 sheet 028;
//     E1-0-106 sheet 1). BUS 2AM of unit 2 is live and in step, so HBT-B makes the FAST transfer (SUE3000, dead time about 20 ms): VCB 1AM
//     opens, AM12-TIE closes. The 6.6 kV motors ride through: the house load stays, no black-out; the unit trips by 86G as before.
//     86AT also trips GCB2310 (52L1, elec.js an52lTrip). The MANUAL transfer back is refused while 86AT stands and while TR-1A1 is dead;
//     after the reset the operator closes 52L1 (Plant menu) and the transfer back is taken (TR-1A1 live from the grid).
// (2) the same trip with unit 2 BUS 2AM dead ('el.2am'): the transfer is BLOCKED (2AM-PT U < 0.15 Un), BUS 1AM is lost: the unit
//     black-out 'el.1am', its undervoltage relays stop the 6.6 kV motors. Usage: node tests/regress/elec_hbt12.js [html]
const {open}=require('./lib.js');const fs=require('fs');
const html=process.argv.find(a=>/\.html$/.test(a))||'dist/'+fs.readdirSync('dist').find(x=>/^logic-sim-v[\d.]+(?:-beta\.\d+)?\.html$/.test(x));
(async()=>{const {browser,page,errs}=await open(html);await page.waitForFunction(()=>AN.sheets&&AN.sheets.length>=54&&window.WORLD&&WORLD.idx&&window.DITL150,null,{timeout:120000});await page.waitForTimeout(2000);let fail=0;const ck=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};
const one=dead=>page.evaluate(dead=>{AN.run=false;AN.reset();ditlStates();AN.plantLoad150();DITL150.apply();
 const C1=AN.sheets.find(s=>s.name==='ABC-001C');const run=sec=>{for(let i=0;i<sec*2;i++){WORLD.live=true;AN.stepSet(C1,.5);WORLD.tick(.5)}};
 const o={};run(20);const x0=AN.elec();o.aux0=x0.aux;o.src0=x0.src;
 if(dead)o.f2=WORLD.ftrip('el.2am',true);
 o.f=WORLD.ftrip('gen.87tu',true);run(2);const x1=AN.elec();o.aux2=x1.aux;o.src2=x1.src;o.hbt2=x1.hbt;o.bo2=WORLD.ft.has('el.1am');
 run(28);const x2=AN.elec();o.aux30=x2.aux;o.src30=x2.src;o.bo30=WORLD.ft.has('el.1am');o.lo=AN.genPanel().lo86;
 if(!dead){o.b1=AN.turbine('hbt','back');WORLD.ftrip('gen.87tu',false);run(1);o.rs=AN.turbine('gen',{op:'reset86'})||'';run(1);o.b2a=AN.turbine('hbt','back');o.l52=AN.turbine('52l',1)||'';run(1);o.b2=AN.turbine('hbt','back');run(2);const x3=AN.elec();o.src34=x3.src;o.hbt34=x3.hbt}
 return o},dead);
const a=await one(false),b=await one(true);console.log(JSON.stringify({a,b}));
ck(a.src0==='generator'&&a.aux0>5,'150 MW: BUS 1AM on TR-1A1 from the generator, house load '+a.aux0.toFixed(1)+' MW');
ck(a.hbt2===1&&/AM12-TIE/.test(a.src2)&&!a.bo2,'TR-1A1 trip (87T -> 86AT): HBT12 fast transfer, BUS 1AM on unit 2 BUS 2AM, no black-out');
ck(a.lo.at&&a.lo.a&&a.lo.b,'86AT and 86G-A / B operate as before (the unit trips)');
ck(Math.abs(a.aux2-a.aux0)<0.15*a.aux0&&!a.bo30,'the 6.6 kV motors ride through the 20 ms transfer: house load '+a.aux0.toFixed(1)+' -> '+a.aux2.toFixed(1)+' MW at 2 s, no black-out at 30 s');
ck(/86AT stands/.test(a.b1),'the MANUAL transfer back is refused while 86AT stands: '+a.b1);
ck(/TR-1A1 is dead/.test(a.b2a),'after the reset TR-1A1 is still dead (86AT opened GCB2310, K1AU3-E1-0-106 sheet 1): transfer back refused');
ck(a.rs===''&&a.l52===''&&a.b2===''&&a.hbt34===0&&!/AM12-TIE/.test(a.src34),'the operator closes 52L1, then the MANUAL transfer puts BUS 1AM back on TR-1A1 ('+a.src34+')');
ck(b.f2&&b.hbt2!==1&&b.bo2,'BUS 2AM dead: the transfer is BLOCKED and BUS 1AM is lost (unit black-out)');
ck(b.aux30<0.5*b.aux0,'black-out: the undervoltage relays stop the 6.6 kV motors, house load '+b.aux0.toFixed(1)+' -> '+b.aux30.toFixed(1)+' MW');
ck(!errs.length,'no page error'+(errs.length?': '+errs[0]:''));
await browser.close();process.exit(fail?1:0)})();
