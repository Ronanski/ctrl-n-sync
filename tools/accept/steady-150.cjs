// ACCEPTANCE Part 1 last row: 150 MW held, nothing pressed, every 10 min logged. Usage: node tools/accept/steady-150.cjs (480 plant min; ~3x real time headless).
/* 8 h at 150 MW, nothing pressed (ACCEPTANCE Part 1 last row): MW +-2, MSP +-2, drum level +-60 mm, MST +-6 C, bed logged */
const {load}=require(require('path').join(__dirname, '..', 'trace', 'world.cjs'));
const E=load();
/* AOI 2026-12-26 (coordinator, save point rule: legs under 2 h, one continuous plant state): LEG_MIN=<plant min> (at most 120) runs one
   leg and writes STATE=<file> (the app's own save, AN.engState.capture + ditlCapture, plus t0 / min / max / minute of this check); the
   next call with the same STATE continues from it. Without LEG_MIN the whole 480 min run in one process, as before (needs FULL_RUN=1
   or CI, world.cjs) */
const fs=require('fs'),ST=process.env.STATE,LEG=Math.min(120,+process.env.LEG_MIN||0);
const prev=ST&&LEG&&fs.existsSync(ST)?JSON.parse(fs.readFileSync(ST,'utf8')):null;
E.start('150').then(async()=>{if(prev){E.js("globalThis.__sv="+JSON.stringify(JSON.stringify(prev.sv)));await E.js('(async()=>{const sv=JSON.parse(__sv);AN.run=false;await DITL150.savePut({kf:sv.kf,kd:sv.kd,ver:sv.ver||""});AN.run=false;})()');}else E.step(20);
const rd=()=>JSON.parse(E.js(`(()=>{const U=AN.unit;let lv=NaN;for(const sh of AN.sheets)for(const b of (sh.S&&sh.S.procs)||[])if((b.txt||[])[1]==='LICBR1001'&&sh.S.rt.pm&&sh.S.rt.pm[b.id])lv=+sh.S.rt.pm[b.id].y;return JSON.stringify({MW:U.MW,MSP:U.Pms,lvl:lv,Tms:(U.hxO||{}).ms,bed:U.Tb,o2:U.o2v,Fc:U.Fc,mft:!!(AN.soeTrip&&AN.soeTrip().mft.on)})})()`));
const s0=prev?prev.s0:rd();console.log(prev?'leg from minute '+prev.m:'t0',JSON.stringify(s0));
const K=['MW','MSP','lvl','Tms','bed'];const mn=prev?prev.mn:{},mx=prev?prev.mx:{};if(!prev)for(const k of K){mn[k]=s0[k];mx[k]=s0[k];}let trip=prev?prev.trip:false;const m0=prev?prev.m:0,m1=LEG?Math.min(480,m0+LEG):480;
for(let m=m0+1;m<=m1;m++){E.step(120);const s=rd();for(const k of K){if(isFinite(s[k])){mn[k]=Math.min(mn[k],s[k]);mx[k]=Math.max(mx[k],s[k]);}}if(s.mft)trip=true;if(m%10===0)console.log('min',m,JSON.stringify(s));}
if(LEG&&ST){const sv=JSON.parse(E.js('JSON.stringify({kf:AN.engState.capture(),kd:DITL.ditlCapture(),ver:"steady-150 leg"})'));fs.writeFileSync(ST,JSON.stringify({sv,s0,mn,mx,trip,m:m1}));console.log('leg end minute',m1,'state',ST);if(m1<480){process.exit(0);}}
const B={MW:2,MSP:2,lvl:60,Tms:6};let bad=0;
for(const k of K){const d=Math.max(Math.abs(mx[k]-s0[k]),Math.abs(mn[k]-s0[k]));const lim=B[k];const ok=k==='bed'?(mn[k]>=850&&mx[k]<=900):(lim==null||d<=lim);if(!ok)bad++;console.log((ok?'PASS ':'FAIL ')+k+' start '+s0[k].toFixed(2)+' min '+mn[k].toFixed(2)+' max '+mx[k].toFixed(2)+' dev '+d.toFixed(2)+(k==='bed'?' (band 850 ~ 900, FHI P2S4)':' (limit '+lim+')'));}
console.log((trip?'FAIL':'PASS')+' no MFT');if(trip)bad++;console.log(bad?'FAILED '+bad:'ALL PASS');
});
