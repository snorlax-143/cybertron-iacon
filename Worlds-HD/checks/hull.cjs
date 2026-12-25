// Validate the ship against independently transformed vertices. The runtime
// fits a small set of landmarks. This check uses the entire solid mesh,
// including nozzles, masts, shuttle and lift, never the fitting landmarks.
const { readPage } = require('./finite.cjs');
const { src } = require('./context.cjs');
const assert = require('node:assert/strict');
const gpu = src('gpu.js');
const camera = gpu.slice(gpu.indexOf('function framingScale('), gpu.indexOf('function mirrorCam('));
function measure(legacy) {
  buildingModel = true;
  enableVolume = false;
  seed = 0x645926;
  batch = fixed;
  scene.make();
  scene.reset();
  function snapshot(layer, t) {
    age = t;
    scene.layers.set(layer, true);
    seed = 0x695ac3;
    batch = live;
    live.clear();
    volume.count = bulbs.length = particles.length = 0;
    rayWorld.reset();
    scene.frame(t, scene.overview(t));
    const points = [];
    for (const g of [fixed, live]) {
      g.groups.forEach((instances, k) => {
        if (!instances?.n) return;
        const b = instances.buf,
          { v, painted } = mesh[k],
          strideV = painted ? 14 : 6;
        for (let m = 0; m < instances.n; m += stride)
          for (let j = 0; j < v.length; j += strideV) {
            const x = v[j],
              y = v[j + 1],
              z = v[j + 2];
            for (let d = 0; d < 3; d++)
              points.push(b[m + d] + b[m + 3 + d] * x + b[m + 6 + d] * y + b[m + 9 + d] * z);
          }
      });
      for (let j = 0; j < g.tris.length; j += 14) points.push(g.tris[j], g.tris[j + 1], g.tris[j + 2]);
    }
    assert(points.length > 30000);
    return new Float32Array(points);
  }
  let maxX = 0,
    maxY = 0,
    projections = 0,
    vertices = 0;
  function check(vertices3, camera, w, h, detail) {
    const { p, x: X, y: Y, z: Z, lens } = makeCam(camera, w, h);
    let hor = 0,
      vert = 0;
    for (let i = 0; i < vertices3.length; i += 3) {
      const x = vertices3[i] - p[0],
        y = vertices3[i + 1] - p[1],
        z = vertices3[i + 2] - p[2];
      const d = x * Z[0] + y * Z[1] + z * Z[2];
      if (d <= 0) throw Error('Camera inside the hull ' + detail);
      const l = Math.abs(((x * X[0] + y * X[1] + z * X[2]) * lens[0]) / d);
      const v = Math.abs(((x * Y[0] + y * Y[1] + z * Y[2]) * lens[1]) / d);
      hor = Math.max(hor, l);
      vert = Math.max(vert, v);
    }
    maxX = Math.max(maxX, hor);
    maxY = Math.max(maxY, vert);
    projections++;
    vertices += vertices3.length / 3;
    assert(hor <= 0.983 && vert <= 0.975, 'Clipped ship at ' + detail + ' extents ' + hor + ' ' + vert);
  }
  const hull = snapshot(1, 18.3);
  const stops = META.frames.filter((f) => f.pose);
  assert.equal(stops.length, 4);
  for (const { pose: f, t } of stops) {
    const c = legacy ? view([0, 4.1, 0], f.a, 18, 30, 48) : view(f.target, f.a, f.b, f.d, f.fov);
    for (const [w, h] of legacy
      ? [[16, 9]]
      : [
          [16, 9],
          [390, 844],
          [4, 3],
          [1554, 1000],
        ]) {
      check(hull, !legacy && f.orbit ? scene.fitOrbit(t, c) : c, w, h, 'bookmark ' + f.a + ' ' + w + '/' + h);
    }
  }
  for (const layer of [0, 1, 2, 3, 4, 5])
    for (const t of [0, 24.5, 35]) {
      const points = snapshot(layer, t),
        c = scene.overview(t);
      const delta = sub(c.eye, c.target);
      const start = atan2(delta[0], delta[2]) / D;
      const pitch = Math.asin(delta[1] / len(delta)) / D;
      for (let i = 0; i < 24; i++) {
        const a = start + 15 * i;
        const newCam = scene.fitOrbit(t, view(c.target, a, pitch, c.orbitRange, c.fov));
        check(points, newCam, 1554, 1000, 'layer ' + layer + ' t ' + t + ' azimuth ' + a);
      }
    }
  return { projections, vertices, maxX, maxY };
}
const page = readPage(8);
const boot = "let tour=false,shot=0,age=0,low=false,free=null,chapter='',eventAt=-1000,interest=null;";
const run = new Function('assert', 'legacy', boot + page + camera + ';return (' + measure.toString() + ')(legacy);');
if (process.argv.includes('--negative')) assert.throws(() => run(assert, true), /Clipped ship at bookmark 288/);
console.log('Hull profiles', run(assert, false));
