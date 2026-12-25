// A clear depth buffer at the centre cannot detect a clipped head, wing or foot.
// Measure projected vertices of the named moving parts, using the page's lens,
// the actual simulation and the actual 16:9 follow camera. No WebGL is needed.
const { readPage } = require('./finite.cjs');
const { src } = require('./context.cjs');
const assert = require('node:assert/strict');
const gpu = src('gpu.js');
const camera = gpu.slice(gpu.indexOf('function framingScale('), gpu.indexOf('function mirrorCam('));

function measure(step) {
  buildingModel = true;
  enableVolume = false;
  seed = 0x645926;
  batch = fixed;
  scene.make();
  seed = 712365;
  scene.reset?.();
  if (META.id === 'rain') scene.chase(0, 0);
  const rect = () => [Infinity, Infinity, -Infinity, -Infinity];
  const roles = scene.roles.map((name, i) => ({ name, i, body: rect(), head: rect() }));
  const points = mesh.map(({ v, painted }) => {
    const seen = new Set(),
      out = [];
    for (let j = 0; j < v.length; j += painted ? 14 : 6) {
      const key = v[j] + ',' + v[j + 1] + ',' + v[j + 2];
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(v[j], v[j + 1], v[j + 2]);
    }
    return new Float32Array(out);
  });
  const owners = new Map();
  function owner(path) {
    if (!path) return;
    if (owners.has(path)) return owners.get(path);
    const bits = path.split('/');
    const role = roles.find((r) => bits.includes(r.name));
    const match = role && { role, head: bits.includes('头部') || bits.includes('头颈') };
    owners.set(path, match);
    return match;
  }
  function expand(q, x, y) {
    q[0] = min(q[0], x);
    q[1] = min(q[1], y);
    q[2] = max(q[2], x);
    q[3] = max(q[3], y);
  }
  function project(item, x, y, z) {
    const { p, x: a, y: b, z: c, lens, proj } = item.role.cam;
    const u = x - p[0],
      v = y - p[1],
      w = z - p[2];
    const d = (u * c[0] + v * c[1] + w * c[2]) * proj[0] + proj[1];
    const sx = 0.5 + ((u * a[0] + v * a[1] + w * a[2]) * lens[0] * 0.5) / d;
    const sy = 0.5 - ((u * b[0] + v * b[1] + w * b[2]) * lens[1] * 0.5) / d;
    if (item.head) expand(item.role.head, sx, sy);
    expand(item.role.body, sx, sy);
  }
  let frames = 0;
  for (let f = 0; f < 2760; f++) {
    age = f / 60;
    if (f) scene.step?.(age, 1 / 60);
    if (f % step) continue;
    frames++;
    batch = live;
    live.clear();
    seed = 0x695ac3;
    volume.count = bulbs.length = particles.length = 0;
    rayWorld.reset();
    scene.frame(age, scene.overview(age));
    for (const r of roles) r.cam = makeCam(scene.track(r.i, age), 16, 9);
    live.groups.forEach((g, k) => {
      if (!g?.labels) return;
      const b = g.buf,
        a = points[k];
      for (let m = 0; m < g.n; m += stride) {
        const who = owner(g.labels[m / stride]);
        if (!who) continue;
        for (let h = 0; h < a.length; h += 3) {
          const x = a[h],
            y = a[h + 1],
            z = a[h + 2];
          project(
            who,
            b[m] + b[m + 3] * x + b[m + 6] * y + b[m + 9] * z,
            b[m + 1] + b[m + 4] * x + b[m + 7] * y + b[m + 10] * z,
            b[m + 2] + b[m + 5] * x + b[m + 8] * y + b[m + 11] * z,
          );
        }
      }
    });
    const t = live.tris;
    for (let j = 0; j < t.length; j += 42) {
      const who = owner(live.sections[j / 42]);
      if (!who) continue;
      for (let k = j; k < j + 42; k += 14) project(who, t[k], t[k + 1], t[k + 2]);
    }
  }
  return { roles, frames };
}
function check(i, code, step) {
  const setup = "let tour=false,shot=5,age=0,low=false,free=null,chapter='',eventAt=-1000,interest=null;";
  const { roles, frames } = new Function(
    'step',
    setup + code + camera + ';return (' + measure.toString() + ')(step)',
  )(step);
  const bad = [];
  let heads = 0,
    top = 1;
  for (const { name, body, head, i: id } of roles) {
    const face = (i !== 2 || id === 0) && (i !== 5 || id > 1);
    if (face) {
      if (!head.every(Number.isFinite) || head[0] < 0.04 || head[1] < 0.15 || head[2] > 0.96 || head[3] > 0.93)
        bad.push([name, 'head', head]);
      heads++;
      top = Math.min(top, head[1]);
    }
    // The kiosk follows the hands above the counter and deliberately excludes
    // the lower legs. Umbrellas can extend beyond the pedestrian close-ups.
    const wide = i <= 3 || (i === 4 && id === 1) || (i === 5 && id < 2);
    if (!body.every(Number.isFinite) || (wide && (body[0] < 0 || body[1] < 0 || body[2] > 1 || body[3] > 1)))
      bad.push([name, 'body', body]);
  }
  assert(!bad.length, 'Clipped follow subject: ' + JSON.stringify(bad.slice(0, 12)));
  console.log(i, frames * roles.length, 'subject views', heads, 'heads', 'top', top.toFixed(4));
}
if (process.argv.includes('--negative')) {
  const code = readPage(3);
  const old = code.replace('4.658, 1.926', '3.028, 1.926').replace('18.346, 10.61', '14.311, 10.61');
  assert.notEqual(code, old);
  assert.throws(() => check(3, old, 90), /Clipped follow subject:.*淤泥/);
}
const subset = process.argv.slice(2).map(Number).filter(Boolean);
for (const id of subset.length ? subset : require('./inventory.cjs').ids) check(id, readPage(id), id === 1 ? 8 : 20);
