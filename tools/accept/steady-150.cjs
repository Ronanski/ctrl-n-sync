// ACCEPTANCE Part 1 last row: 150 MW held, nothing pressed, every 10 min logged. Usage: node tools/accept/steady-150.cjs (480 plant min; ~3x real time headless).
/* 8 h at 150 MW, nothing pressed (ACCEPTANCE Part 1 last row): MW +-2, MSP +-2, drum level +-60 mm, MST +-6 C, bed logged */
const {load}=require(require('path').join(__dirname, '..', 'trace', 'world.cjs'));
const E=load();
E.start('150').then(()=>{E.step(20);
const rd=()=>JSON.parse(E.js(`(()=>{const U=AN.unit;let lv=NaN;for(const sh of AN.sheets)for(const b of (sh.S&&sh.S.procs)||[])if((b.txt||[])[1]==='LICBR1001'&&sh.S.rt.pm&&sh.S.rt.pm[b.id])lv=+sh.S.rt.pm[b.id].y;return JSON.stringify({MW:U.MW,MSP:U.Pms,lvl:lv,Tms:(U.hxO||{}).ms,bed:U.Tb,o2:U.o2v,Fc:U.Fc,mft:!!(AN.soeTrip&&AN.soeTrip().mft.on)})})()`));
const s0=rd();console.log('t0',JSON.stringify(s0));
const K=['MW','MSP','lvl','Tms','bed'];const mn={},mx={};for(const k of K){mn[k]=s0[k];mx[k]=s0[k];}let trip=false;
for(let m=1;m<=480;m++){E.step(120);const s=rd();for(const k of K){if(isFinite(s[k])){mn[k]=Math.min(mn[k],s[k]);mx[k]=Math.max(mx[k],s[k]);}}if(s.mft)trip=true;if(m%10===0)console.log('min',m,JSON.stringify(s));}
const B={MW:2,MSP:2,lvl:60,Tms:6};let bad=0;
for(const k of K){const d=Math.max(Math.abs(mx[k]-s0[k]),Math.abs(mn[k]-s0[k]));const lim=B[k];const ok=k==='bed'?(mn[k]>=850&&mx[k]<=900):(lim==null||d<=lim);if(!ok)bad++;console.log((ok?'PASS ':'FAIL ')+k+' start '+s0[k].toFixed(2)+' min '+mn[k].toFixed(2)+' max '+mx[k].toFixed(2)+' dev '+d.toFixed(2)+(k==='bed'?' (band 850 ~ 900, FHI P2S4)':' (limit '+lim+')'));}
console.log((trip?'FAIL':'PASS')+' no MFT');if(trip)bad++;console.log(bad?'FAILED '+bad:'ALL PASS');
});
