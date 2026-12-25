const fs = require('fs'),
  path = require('path');
const txt = (n) => fs.readFileSync(path.join(__dirname, '../src', n), 'utf8');
const driving = new Function(
  require('./context.cjs').engine() +
    txt('paddock.js') +
    "\nlet tour=true,shot=0,chapter='',low=false,age=0,free=null;" +
    txt('rally.js').split('// Public scene interface')[0] +
    String.raw`
let stats={},problems=[],last='',lastAt=-12,mx=[-1],closest=Infinity;
for(let frame=0;frame<=46*30;frame++){
 const t=frame/30,car=Array.from({length:12},(_,j)=>calc(j,t));
 let f=car[0];
 const report=(tag,gap,who,mode="")=>{
   let key=tag+mode;
   if(!(key in stats)||stats[key][0]>gap)stats[key]=[+gap.toFixed(4),+t.toFixed(4),who];
   if(gap<0&&(key!==last||t-lastAt>.64)){problems.push([key,+t.toFixed(3),who,+gap.toFixed(3)]);last=key;lastAt=t}
 }
 for(let j=0;j<car.length;j++){
   let q=car[j];
   for(let m=0;m<j;m++){
     const z=car[m];
     let d=dist(z.p,q.p);
     if(j%3===m%3)report('column',d-(3.81-1.65*min(z.q,q.q)),m+'-'+j);
     else report('lane',d-(2.25+.27*min(z.q,q.q)),m+'-'+j)
   }
 }
 for(let cam=0;cam<=5;cam++){
    tour=cam===0;shot=cam;
    const c=tour?raceMovie(t):userCam(cam,t),eye=c.eye,v=norm(sub(f.p,eye)),d0=dist(f.p,eye);
    if(cam===4)continue;
    for(let j=1;j<car.length;j++){
      let q=car[j];
      for(let k=-1;k<=1;k++){
       let p=along(q.a,q.x,.736+q.q*1.122,k*(1.16-.72*q.q)),w=sub(p,eye);
       let distProj=clamp(dot(v,w),0,d0),d=dist(p,V(eye,mul(v,distProj)));
       report("centre",d-(1.087+q.q*.263),j,cam);
      }
    }
    for(let g of [.045,.184,.309,.423,.611,.769,.942]){
     let a=route(g),h=dot(sub(eye,a.p),a.z),n=dot(v,a.z);
     let u=-h/n;
     if(u>0&&u<d0){let p=sub(V(eye,mul(v,u)),a.p);let r=hypot(dot(p,a.y)-.22,dot(p,a.x));if(r<7.3||abs(dot(p,a.x))<3.3&&dot(p,a.y)>6.7&&dot(p,a.y)<9.1)report('arch',5.58-r,g,cam)}
    }
 }
}
console.log({lengthM,stats});console.log('total',problems.length,problems.slice(0,31));if(problems.length)throw Error('Insufficient camera clearance')
`,
);
driving();
