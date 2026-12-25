// Inspect the actual arrays built by the portable pages. NaNs can silently
// discard triangles in GL and need not raise any driver error.
const fs = require('node:fs'),
  assert = require('node:assert/strict'),
  path = require('node:path');
const dir = path.join(__dirname, '..', 'build');
function readPage(id) {
  const file = fs.readdirSync(dir).find((f) => f.startsWith(('0' + id).slice(-2) + '-') && f.endsWith('.html'));
  return extract(fs.readFileSync(path.join(dir, file), 'utf8'));
}
function extract(s) {
  const begin = s.indexOf('const META='),
    end = s.indexOf('// WebGL 2. Geometry');
  assert(begin >= 0 && end > begin);
  return s.slice(begin, end);
}
function verify(js, interval = 30) {
  const sim = "let tour=true,shot=0,age=0,low=false,free=null,chapter='',eventAt=-1000,interest=null;";
  return new Function('interval', sim + js + ';return (' + check.toString() + ')(interval)')(interval);
}
function check(interval) {
  let total = 0,
    frames = 0;
  function good(name, data, n = data.length) {
    for (let i = 0; i < n; i++)
      if (!Number.isFinite(data[i])) throw Error('Non-finite ' + name + '[' + i + '] at ' + age);
    total += n;
  }
  function inspect(b) {
    good('triangles', b.tris);
    b.groups.forEach((g, id) => {
      if (g) good('mesh instance ' + id, g.buf, g.n);
    });
  }
  batch = fixed;
  scene.make();
  inspect(fixed);
  mesh.forEach((m, i) => good('shape ' + i, m.v));
  seed = 712365;
  scene.reset?.();
  for (let i = 0; i <= 2760; i++) {
    age = i / 60;
    if (i !== 0) scene.step?.(age, 1 / 60);
    if (i % interval && i < 2760) continue;
    const c = scene.tour(age);
    good('camera', [...c.eye, ...c.target, c.fov, c.focus ?? 1, c.aperture ?? 1]);
    batch = live;
    batch.clear();
    volume.count = bulbs.length = particles.length = 0;
    rayWorld.reset();
    seed = 0x695ac3;
    scene.frame(age, c);
    good('scene axes', M.flat());
    inspect(live);
    good('Gaussian', volume.storage, volume.count * 20);
    good('particles', particles.data, particles.length);
    for (const b of bulbs) good('light', b);
    for (let j = 0; j < rayWorld.n; j++) {
      const x = rayWorld.moving[j];
      good('ray proxy', [...x.p, ...x.lo, ...x.hi, x.e]);
    }
    frames++;
  }
  return { frames, values: total };
}
if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--stdin')) verify(extract(fs.readFileSync(0, 'utf8')), 690);
  if (args.includes('--negative')) {
    const s = readPage(5),
      broken = s.replace(/max\(0,\s*1\.94\s*-\s*z\)\s*\*\*\s*1\.541/, '(1.94-z)**1.541');
    assert.notEqual(s, broken, 'No whisker to corrupt');
    assert.throws(() => verify(broken, 60), /Non-finite/);
  }
  for (let arg of args.filter((x) => !x.startsWith('-'))) {
    const [id, step] = arg.split(':').map(Number);
    console.log(id, verify(readPage(id), step));
  }
}
module.exports = { readPage, verify };
