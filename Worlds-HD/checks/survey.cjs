const { use, root } = require('./frames.cjs'),
  assert = require('assert/strict'),
  fs = require('fs'),
  path = require('path');
function instrument(src) {
  const code = `
 const pW=25,pH=15,readFB=target(pW,pH,[gl.RGBA8]),viewer=program(rectVS,'uniform highp sampler2D depthTex;uniform vec4 lens;uniform float focus;in vec2 uv;out vec4 dest;void main(){float d=texture(depthTex,uv).r;float z=unprojectZ(d,lens);dest=vec4(z/focus,z*.5,d<.999999?1.:0.,1.);}','camera probe');
 let rgba=new Uint8Array(pW*pH*4);
 window.cameraTest=()=>{
  setTarget(readFB);use(viewer);bind('depthTex',G.d,0);four('lens',activeCam.lens);pair('projWeight',...activeCam.proj);one('focus',activeCam.focus);rect();gl.readPixels(0,0,pW,pH,gl.RGBA,gl.UNSIGNED_BYTE,rgba);setTarget(null);
  let n=0,c=0,r=0,total=0,veryClose=0,sky=0,centre=0;
  for(let j=0;j<pW*pH;j++){
   n+=rgba[j*4]<80;sky+=rgba[j*4+2]<.5;veryClose+=rgba[j*4+1]<56;
   if(abs(j%pW-12)<4&&abs(floor(j/pW)-7)<3){
     c+=rgba[j*4]<95;total++;r+=rgba[4*j]/255;centre+=rgba[j*4+1]<76;
   }
  }
  return [n/(pW*pH),c/total,r/total,veryClose/(pW*pH),centre/total,sky/(pW*pH),gl.getError()].map(x=>round(x*100)/100)
 };
 `;
  return src.replace('// For reproducible exports', code + '\n// For reproducible exports');
}
async function survey(id, shot = -1, fps = 10, vertical = false) {
  const d = [],
    start = Date.now(),
    ww = vertical ? 144 : 256,
    hh = vertical ? 280 : 144;
  await use(
    id,
    async (p) => {
      for (let j = 0; j < 46 * fps; j += 30) {
        const v = await p.evaluate(
          ({ j, fps, shot, ww, hh }) => {
            let out = [];
            for (let i = j; i < Math.min(j + 30, 46 * fps); i++) {
              const t = i / fps,
                [ch, m, glError] = diorama.render(t, shot, ww, hh);
              if (glError) throw Error('GL ' + glError + ' on ' + t);
              out.push([+t.toFixed(3), ch, ...cameraTest()]);
            }
            return out;
          },
          { j, fps, shot, ww, hh },
        );
        d.push(...v);
      }
    },
    false,
    {},
    instrument,
  );
  for (let row of d) assert.equal(row.at(-1), 0);
  fs.writeFileSync(
    path.join(root, 'qa', 'probe' + id + '_' + shot + (vertical ? 'p' : 'l') + '.json'),
    JSON.stringify(d),
  );
  const alerts = d.filter(
    (a) => a[2] > 0.28 || a[3] > 0.4 || a[4] < 0.44 || a[5] > 0.2 || a[6] > 0.14 || a[7] > 0.92,
  );
  let clump = [];
  let last = -2;
  for (let a of alerts) {
    if (last + 1.5 / fps < a[0]) clump.push([a[0], null, a.slice(1)]);
    clump.at(-1)[1] = a[0];
    last = a[0];
  }
  console.log(
    'scene',
    id,
    shot,
    vertical ? 'portrait' : 'landscape',
    d.length + ' frames',
    Math.round((Date.now() - start) * 0.001) + 's',
    alerts.length + ' flags',
    JSON.stringify(clump).slice(0, 1536),
  );
  if (alerts.length) process.exitCode = 1;
}
async function main() {
  for (let a of process.argv.slice(2)) {
    let [i, s = -1, f = 10, v = 0] = a.split(':');
    await survey(+i, +s, +f, !!+v);
  }
}
if (require.main === module)
  main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
module.exports = { instrument, survey };
