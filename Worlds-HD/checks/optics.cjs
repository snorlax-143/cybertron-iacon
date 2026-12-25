// Pixel readback, including negative controls. Uses a disposable copy, no external assets.
const { use, root } = require('./frames.cjs'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path');
async function fixture() {
  const replace = (s) => {
    let start = s.indexOf('const scene=(()=>{'),
      end = s.indexOf('// WebGL 2. Geometry', start);
    assert(start > 0 && end > start);
    return (
      s.slice(0, start) +
      'let demo=0; const scene={make(){box(0,0,-.05,8,7,.1,0x434458,0,.1,.92);}, ' +
      'frame(t,c){if(demo===1)bounceOrb(0,0,8,1.72,1.23,1,0xff3610,2);' +
      'if(demo===2)bounceBox(0,0,8,3.4,2.5,.36,0xff3610,2);' +
      'if(demo>=3) splat([0,0,[0,0,0,-2,0,.89,.89][demo]],[.105,.65,.245],0x18f9ac,1.7,2.,demo===6?X:Y);},' +
      "roles:['fixture'],overview:()=>view([0,0,0],0,0,5,39),view:()=>view([0,0,0],0,0,5,39),env:()=>({filter:[0,0,0,0],beam:0})};\n" +
      s.slice(end).replace('window.diorama = {', 'window.diorama = {fixture(x){worldOnly=true;demo=x;},')
    );
  };
  await use(
    1,
    async (p) => {
      const report = await p.evaluate(() => {
        const g = document.querySelector('canvas').getContext('webgl2');
        const x = [];
        for (let id = 0; id <= 6; id++) {
          diorama.fixture(id);
          const [, , e] = diorama.render(0, 0, 640, 360);
          if (e) throw Error(e);
          const data = new Uint8Array(640 * 360 * 4);
          g.readPixels(0, 0, 640, 360, g.RGBA, g.UNSIGNED_BYTE, data);
          const rgb = (u, v) => [...data.slice(4 * (v * 640 + u), 4 * (v * 640 + u) + 3)];
          x.push([rgb(320, 180), rgb(364, 180), rgb(320, 224)]);
        }
        return x;
      });
      console.log('Depth and axis probes', JSON.stringify(report.map((x) => x[0])));
      const red = report.map((x) => x[0][0]),
        green = report.map((x) => x[0][1]);
      assert(red[1] > red[0] + 32 && red[2] > red[0] + 32, 'a ray must see an offscreen sphere and box');
      assert(Math.abs(green[3] - green[0]) < 2, 'occluded Gaussian leaked through wall');
      assert(green[4] > green[3] + 5 && green[5] > green[4] + 2, 'depth fraction must grow across the wall');
      assert(
        report[5][2][1] > report[5][1][1] + 25 && report[6][1][1] > report[6][2][1] + 25,
        'principal axis ignored',
      );
    },
    false,
    {},
    replace,
  );
}
async function checkScene(id) {
  const tests = [
    [0, 0],
    [22, -1],
    [37.6, -1],
    [11, -1],
    [42, -1],
  ];
  await use(
    id,
    async (p) => {
      const data = await p.evaluate((tests) => {
        const gl = document.querySelector('canvas').getContext('webgl2');
        const w = 832,
          h = 468;
        const snap = (r, g, t, s, world) => {
          diorama.effects(r, g);
          diorama.only(world);
          const [, , e] = diorama.render(t, s, w, h);
          if (e) throw Error(e);
          const data = new Uint8Array(w * h * 4);
          gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, data);
          return data;
        };
        const changed = (a, b) => {
          let count = 0,
            mad = 0;
          for (let i = 0; i < a.length; i += 4) {
            const d = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
            count += d > 6;
            mad += d;
          }
          return [+((100 * count) / (w * h)).toFixed(3), +(mad / (3 * w * h)).toFixed(3)];
        };
        return tests.map(([t, s]) => {
          const base = snap(false, false, t, s, false),
            rt = snap(true, false, t, s, false),
            off = snap(true, false, t, s, true),
            both = snap(true, true, t, s, false);
          const a = diorama.state().effects;
          return {
            t,
            s,
            rays: changed(rt, base),
            offscreen: changed(off, base),
            volume: changed(rt, both),
            ...{ visible: a.visible, total: a.ellipsoids, scene: [a.staticProxies, a.movingProxies] },
          };
        });
      }, tests);
      console.log('Scene', id, JSON.stringify(data));
      fs.writeFileSync(path.join(root, 'qa', 'optics-' + id + '.json'), JSON.stringify(data, null, 2));
      assert(data.some((x) => x.visible > 10 && x.volume[0] > 0.01));
      assert(data.some((x) => x.rays[0] > 0.045));
      assert(data.some((x) => x.offscreen[0] > 0.005));
    },
    false,
    {},
    (s) => s.replace('window.diorama = {', 'window.diorama = {only(a){worldOnly=a;},'),
  );
}
(async () => {
  await fixture();
  for (const id of process.argv.slice(2)) await checkScene(+id);
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
