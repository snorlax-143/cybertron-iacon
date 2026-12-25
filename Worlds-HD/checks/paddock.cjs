// A grazing pass under the cottage gable lasted a fraction of a second and
// could fit between two depth checks. Test the actual camera at every step.
const { readPage } = require('./finite.cjs'),
  assert = require('node:assert/strict');
function sample(short, skip) {
  let js = readPage(4).replace(/field:\s*true,/, 'field:true,eaves:eaveDistance,railCaps,');
  if (skip)
    js = js.replace('function fencePitch(target, yaw, span) {', 'function fencePitch(target, yaw, span) {return 0;');
  if (skip === 'cabin') js = js.replace(/let fraction\s*=\s*cabinBoom\([^;]+;/, 'let fraction=1;');
  const pre = "let tour=false,shot=5,age=0,low=false,free=null,chapter='',eventAt=-1000,interest=null;";
  const scene = new Function(pre + js + ';return scene;')();
  const dt = 1 / 60,
    prev = [];
  let smallest = Infinity,
    postGap = Infinity,
    count = 0,
    peak = 0,
    worst = 0,
    record;
  scene.make();
  scene.reset();
  for (let tick = 0; tick <= (short ? 1000 : 5520); tick++) {
    let time = tick * dt;
    if (tick) scene.step(time, dt);
    for (let id = 0; id < scene.roles.length; id++) {
      if (short && id !== 1) continue;
      const c = scene.track(id, time),
        gap = scene.eaves(c.eye);
      if (gap < 0.095) throw Error('Inside cottage ' + [time, id, gap]);
      smallest = Math.min(gap, smallest);
      if (id === 1 && skip !== 'cabin') {
        const [dx, dy, dz] = c.eye.map((x, k) => x - c.target[k]);
        for (const cap of scene.railCaps) {
          const [x, y, z] = cap.map((x, k) => x - c.target[k]);
          const u = (x * dx + z * dz) / (dx * dx + dz * dz);
          if (u <= 0 || u > 1.03) continue;
          // Check actual caps on the smoothed sightline, after boom retraction.
          if (Math.hypot(x - dx * u, z - dz * u) > 0.27) continue;
          const margin = dy * u - y;
          postGap = Math.min(postGap, margin);
          if (margin < 0.16) throw Error('Fence blocks collie ' + [time, margin]);
        }
      }
      count++;
      if (prev[id]) {
        const delta = Math.abs(c.fov - prev[id].fov);
        const step = Math.hypot(...c.eye.map((v, j) => v - prev[id].eye[j]));
        if (delta > peak) peak = delta;
        if (step > worst) {
          worst = step;
          record = { id, time };
        }
      }
      prev[id] = c;
    }
  }
  return { count, smallest, postGap, peak, worst, record };
}
if (process.argv.includes('--negative')) {
  assert.throws(() => sample(true, 'cabin'), /Inside cottage/);
  assert.throws(() => sample(true, 'rails'), /Fence blocks collie/);
}
const report = sample(false, false);
assert(Number.isFinite(report.postGap));
assert(report.worst < 0.2 && report.peak < 1.86, 'Unstable tracking ' + JSON.stringify(report));
console.log(report);
