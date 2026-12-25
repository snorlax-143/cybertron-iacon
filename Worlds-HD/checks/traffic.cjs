const fs = require('fs'),
  path = require('path'),
  assert = require('assert/strict');
const txt = (n) => fs.readFileSync(path.join(__dirname, '../src/' + n + '.js'), 'utf8');
const run = new Function(
  txt('form') +
    '\nlet tour=true,shot=0,free=null;\n' +
    ['district', 'coupe', 'people', 'weather'].map(txt).join('\n') +
    String.raw`
let near={tyres:99,shuttle:99,pedestrians:99},sides=[],why={};
const test=(key,n,t)=>{if(n<near[key]){near[key]=n;why[key]=t.toFixed(2)}};
for(let i=0;i<60*92;i++){
 let t=i/60,{p,yaw}=position(t),walk=[];
 const clear=(x,z)=>{
  let dx=x-p[0],dz=z-p[2],a=dx*cos(yaw)-dz*sin(yaw),b=dx*sin(yaw)+dz*cos(yaw);
  return hypot(max(0,abs(a)-1.127),max(0,abs(b)-2.66));
 };
 for(let s of LR){
  for(let j=0;j<10;j++){
   let [x,z]=footway(s,j,t);
   walk.push([x,z]);test('tyres',clear(x,z),t);
  }
  for(let j=0;j<3;j++)test('shuttle',clear(shuttle(s,j,t),crossing+s*3.052),t);
 }
 for(let j=0;j<5;j++){
  const x=crosswalk(j,t),z=-19.54;test('tyres',clear(x,z),t);
  for(let [px,pz] of walk)test('pedestrians',hypot(px-x,pz-z),t);
 }
 if(i%17===0){
  tour=false;carMode=73;let ref=position(t+73).p;
  if(abs(p[2]-ref[2])>.00001||abs(streetTime(t+73)-t)>.00001)throw Error('Car clock drift');
  tour=true;carMode=null
 }
}
return {near,why}
`,
);
const { near, why } = run();
console.log(near, why);
assert(near.tyres > 0.46 && near.shuttle > 1.19 && near.pedestrians > 1.41, 'Unsafe crossing');
