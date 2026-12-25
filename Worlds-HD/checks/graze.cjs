const fs = require('fs'),
  path = require('path');
const txt = (n) => fs.readFileSync(path.join(__dirname, '../src', n), 'utf8');
function verify(source) {
  const run = new Function(
    require('./context.cjs').engine() +
      '\nlet tour=true,shot=0,age=0,low=false,free=null;' +
      txt('pasture.js') +
      txt('glen.js') +
      '\n' +
      source.split('// End flock')[0] +
      String.raw`
// Changing parent frames must not displace the actual leg endpoints.
at(2.74,.527,-.452,-.693,()=>scale(.741,()=>{
 let a=[.159,.519,-.161],b=[.131,.052,-.067];
 furBone(a,b,.065,.056,0x28132d);
 const g=fixed.groups[LOBE].buf;
 for(let [p,j] of [[a,0],[b,stride]]){
   if(dist(pt(...p),g.slice(j,j+3))>1.e-5)throw new Error('Joint detached from leg')
 }
}));
reset(); let minima={minDog:20,minMan:20,minSheep:20,minBank:20},record=[],worstPair,topSpeed=0,worstDt,err=0,md=0,wt=0;
for(let frame=0;frame<=2760;frame++){
 let t=frame/60;
 let old=sheep.map(a=>[a.x,a.z]);
 step(t,1/60);
 if(frame%180===0)record.push([t,centre.x,centre.z,dog.x,dog.z,dog.yaw/D,dog.speed,herder.x,herder.z,sheep.reduce((s,a)=>s+a.speed,0)/N,sheep.reduce((s,a)=>s+(a.head>.63?1:0),0)].map(q=>q.toFixed(2)).join(' '));
 let i=0;
 for(let a of sheep){
  let dv=hypot(old[i][0]-a.x,old[i][1]-a.z)*60;
  if(dv>topSpeed){topSpeed=dv;worstDt=[a.index,t]}
  for(let j=0;j<i;j++){
   let b=sheep[j],l=hypot(a.x-b.x,a.z-b.z)/(a.size+b.size);
   if(l<minima.minSheep){minima.minSheep=l;worstPair=[a.index,b.index,t]}
  }
  minima.minBank=min(minima.minBank,bankDist(a.x,a.z));
  minima.minDog=min(minima.minDog,hypot(a.x-dog.x,a.z-dog.z));
  minima.minMan=min(minima.minMan,hypot(a.x-herder.x,a.z-herder.z));
  i++;
 }
 let dogWater=bankDist(dog.x,dog.z);
 if(dogWater<1.17)err++;
 let dp=hypot(dog.x-herder.x,dog.z-herder.z);
 if(dp<.881)md++;
 if(dp<.57)wt=t;
}
console.log(record.join('\n'));console.log(minima,{topSpeed,worstDt,worstPair,err,md,wt});if(err||md||minima.minSheep<.341||minima.minBank<1.04||topSpeed>3.6)throw Error('Unsafe flock separation')
`,
  );
  run();
}

// Negative control. The parent spaces in the original leg defect moved
// the two caps twice. Check that the assertion fires before the positive run.
const assert = require('node:assert/strict'),
  flockSource = txt('flock.js');
const broken = flockSource.replace(
  /ball\(\s*O\s*,\s*r0,\s*c,\s*LOBE\s*\);\s*ball\(\s*\[0,\s*h,\s*0\],\s*r1,\s*c,\s*LOBE\s*\)/,
  'ball(a,r0,c,LOBE);ball(b,r1,c,LOBE)',
);
assert.notEqual(broken, flockSource);
assert.throws(() => verify(broken), /Joint detached from leg/);
verify(flockSource);
