// A plane at known Z tests hardware depth, the sampler, and the inverse
// projection together. Checking projected coordinates alone could hide a
// matching bug in the forward and inverse matrices.
const assert = require('node:assert/strict');
const { use } = require('./frames.cjs');
const negative = process.argv.includes('--negative');
const inject = (s) =>
  s.replace(
    'window.diorama = {',
    `window.probeLens=()=>{
  const {p,x,y,z,lens,proj}=activeCam;
  return {p,x,y,z,lens,proj,W,Ht};
};
window.releaseCamera=()=>{beginFlight();showFrame()};
window.measure=(u,v)=>pickWorld(u,v);
window.diorama = {`,
  );
function insert(src) {
  const a = src.indexOf('const scene=(()=>{'),
    b = src.indexOf('// WebGL 2. Geometry', a);
  assert(a >= 0 && b > a);
  return inject(
    src.slice(0, a) +
      "const scene={roles:['test'],make(){box(0,0,-2.05,48,48,.1,0x516688,0,.19,.83);},frame(){},overview:()=>view([0,0,0],0,0,5,40),env:()=>({})};\n" +
      src.slice(b),
  );
}
async function plane(legacy) {
  await use(
    1,
    async (p) => {
      const tests = await p.evaluate(() => {
        const rows = [];
        for (const parallel of [0, 0.23, 0.63, 1]) {
          const [, , e] = diorama.render(0, 0, 640, 360, { target: [0, 0, 0], a: 0, b: 0, d: 5, fov: 40, parallel });
          if (e) throw Error('GL ' + e);
          const half = Math.tan((20 * Math.PI) / 180),
            w = 7 - 2 * parallel;
          for (const y of [0.08, 0.5, 0.78])
            for (const x of [0.042, 0.31, 0.5, 0.66, 0.915]) {
              const a = measure(x, y),
                target = [(((2 * x - 1) * half * 16) / 9) * w, (2 * y - 1) * half * w, -2];
              const err = a ? Math.hypot(...target.map((n, i) => n - a[i])) : 999;
              rows.push({ err, parallel });
            }
        }
        return rows;
      });
      const max = Math.max(...tests.map((x) => x.err));
      console.log(
        'depth,',
        legacy ? 'old formula' : 'parallel / perspective blend',
        tests.length,
        'samples, max error',
        max,
      );
      if (legacy) assert.ok(max > 1);
      else assert.ok(max < 0.0012);
    },
    false,
    {},
    (s) => {
      let x = insert(s);
      if (legacy) {
        const old = x;
        x = x.replace(
          /depth\s*=\s*\(lens\[3\]\s*-\s*ndc\s*\*\s*proj\[1\]\)\s*\/\s*\(ndc\s*\*\s*proj\[0\]\s*-\s*lens\[2\]\)/,
          'depth=lens[3]/(ndc-lens[2])',
        );
        assert.notEqual(x.length, old.length);
      }
      return x;
    },
  );
}
async function flight(i, allowMismatch) {
  await use(
    i,
    async (p) => {
      const offsets = await p.evaluate(() => {
        const rows = [];
        for (const [w, h] of [
          [800, 450],
          [553, 460],
          [358, 719],
        ]) {
          for (const s of [0, 1, -1]) {
            diorama.render(3.195, s, w, h);
            const c = probeLens();
            releaseCamera();
            const f = probeLens();
            const delta = (l, r) => Math.max(...l.map((n, j) => Math.abs(n - r[j])));
            const pos = delta(c.p, f.p),
              tilt = delta(c.z, f.z),
              axes = delta(c.x, f.x);
            const lens = delta(c.lens.slice(0, 2), f.lens.slice(0, 2));
            const mag = delta(c.proj, f.proj);
            const error = Math.max(pos, tilt, axes, lens, mag);
            rows.push({ w, h, s, pos, tilt, axes, lens, mag, error });
          }
        }
        return rows;
      });
      const bad = offsets.filter((x) => x.error > 1e-6);
      const max = Math.max(...offsets.map((x) => x.error));
      console.log(i, 'handoff', offsets.length, 'max', max, 'failures', bad.length, bad.slice(0, 1));
      if (!allowMismatch) assert.equal(bad.length, 0);
    },
    false,
    {},
    inject,
  );
}
(async () => {
  if (negative) await plane(true);
  await plane(false);
  const ids = process.argv.slice(2).map(Number).filter(Boolean);
  for (const i of ids.length ? ids : require('./inventory.cjs').ids) await flight(i, process.argv.includes('--report'));
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
