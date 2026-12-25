// In a disposable page, draw the tracked actor twice, first among all the
// geometry and then alone. Compare integer-aligned depth texels to detect
// foreground occlusion even where the blocker is right beside the actor.
const { use, results } = require('./frames.cjs');
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path');
function probe() {
  const w = 224,
    h = 126,
    pixels = new Uint8Array(w * h * 4),
    alpha = target(w, h, [gl.RGBA8]),
    layer = target(w, h, [gl.RGBA8, gl.RGBA8], true, false, true),
    solo = new Batch(true);
  const diff = program(
    rectVS,
    'uniform highp sampler2D allZ,actorZ;out vec4 dest;void main(){ivec2 at=ivec2(gl_FragCoord.xy);float a=texelFetch(actorZ,at,0).r,b=texelFetch(allZ,at,0).r;dest=vec4(a<1.?1.:0.,b+0.0000002>=a?1.:0.,0.,1.);}',
    'actor coverage',
  );
  const owner = new Map();
  function role(s) {
    if (!s) return -1;
    if (!owner.has(s)) {
      const parts = s.split('/');
      owner.set(
        s,
        scene.roles.findIndex((x) => parts.includes(x)),
      );
    }
    return owner.get(s);
  }
  function isolate(id) {
    solo.clear();
    live.groups.forEach((g, k) => {
      if (!g?.labels) return;
      const mask = solo.groups[k] ?? (solo.groups[k] = { n: 0, buf: new Float32Array(g.n) });
      if (mask.buf.length < g.n) mask.buf = new Float32Array(g.n);
      for (let j = 0; j < g.n; j += stride)
        if (role(g.labels[j / stride]) === id) {
          mask.buf.set(g.buf.subarray(j, j + stride), mask.n);
          mask.n += stride;
          solo.count++;
        }
    });
    for (let j = 0; j < live.tris.length; j += 42)
      if (role(live.sections[j / 42]) === id) solo.tris.push(...live.tris.slice(j, j + 42));
    upload(solo);
    setTarget(layer);
    drawMeshes(gbuffer, activeCam, 0, [solo]);
    setTarget(alpha);
    gl.disable(gl.DEPTH_TEST);
    use(diff);
    bind('allZ', G.d, 0);
    bind('actorZ', layer.d, 1);
    rect();
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    setTarget(null);
    let n = 0,
      visible = 0;
    for (let j = 0; j < pixels.length; j += 4)
      if (pixels[j]) {
        n++;
        if (pixels[j + 1]) visible++;
      }
    return [n ? +(visible / n).toFixed(4) : 0, n, gl.getError()];
  }
  let init = false;
  window.coverage = (rows) => {
    if (!init) {
      tour = false;
      resetSim();
      resize(w, h);
      low = false;
      transition = null;
      init = true;
    }
    const out = [];
    for (let [t, id] of rows) {
      seek(t);
      chooseSubject(id);
      window.probing = true;
      showFrame();
      window.probing = false;
      out.push([t, id, ...isolate(id)]);
    }
    return out;
  };
}
function setup(raw) {
  return raw
    .replace('window.diorama = {', '(' + probe.toString() + ')();\nwindow.diorama = {')
    .replace('  scene.frame(age, c);', '  buildingModel=!!window.probing;scene.frame(age,c);buildingModel=false;')
    .replace(
      '  const k = [...lightAxes,',
      '  if(window.probing) {upload(live);setTarget(G);drawMeshes(gbuffer, activeCam, 0, [fixed, live]);return;}\n  const k = [...lightAxes,',
    );
}
async function measure(i, spec, modify = (src) => src) {
  const all = [];
  await use(
    i,
    async (p) => {
      const n = await p.evaluate(() => diorama.state().roles.length);
      const rows = typeof spec === 'function' ? spec(n) : spec;
      for (let j = 0; j < rows.length; j += 12)
        all.push(...(await p.evaluate((r) => window.coverage(r), rows.slice(j, j + 12))));
      assert.deepEqual([...new Set(all.map((r) => r[4]))], [0]);
      assert(
        all.every((r) => r[3] > 30),
        'No tracked mesh in ' + JSON.stringify(all.find((r) => r[3] <= 30)),
      );
    },
    false,
    {},
    (raw) => setup(modify(raw)),
  );
  return all;
}
// At the counter the cook is intentionally behind the pots. Grazing lambs
// sink into tall grass. Require a higher fraction for unobstructed subjects.
function assertClear(i, rows) {
  const minVisible = (id) => {
    if (i === 4 && id >= 2) return 0.405;
    if (i === 5 && id === 2) return 0.46;
    if (i === 1 || i === 3 || i === 2 || (i === 4 && id === 1)) return 0.76;
    return 0.63;
  };
  const bad = rows.filter(([, id, alpha]) => alpha < minVisible(id));
  assert(!bad.length, 'Occluded subject in scene ' + i + ' ' + JSON.stringify(bad.slice(0, 6)));
}
async function main() {
  if (process.argv.includes('--negative')) {
    // A long arm inside the trailing row used to be hidden by the right lane.
    const rows = await measure(
      1,
      [
        [17.302, 5],
        [40.3, 8],
      ],
      (src) => src.replace(/const rise = right [^;]+;/, 'const rise = 0;'),
    );
    assert.throws(() => assertClear(1, rows), /Occluded subject/);
  }
  if (process.argv.includes('--negative')) {
    // Reproduce the former one-frame obstruction at the cargo lift.
    const hidden = await measure(8, [[19.266, 0]], (src) =>
      src.replace(/const rail\s*=\s*phase\(t,\s*17\.425,[^;)]+\)/, 'const rail=0'),
    );
    assert.throws(() => assertClear(8, hidden), /Occluded subject/);
  }
  for (const s of process.argv.slice(2).filter((x) => !x.startsWith('--'))) {
    const [i, dt = 0.5, ...ids] = s.split(':').map(Number);
    const all = await measure(i, (n) => {
      const list = ids.length ? ids : Array.from({ length: n }, (_, j) => j);
      const rows = Array.from({ length: Math.ceil(46 / dt) }, (_, j) =>
        list.map((id) => [+(j * dt).toFixed(3), id]),
      ).flat();
      const probes = {
        8: [
          ...Array.from({ length: 186 }, (_, j) => [(1092 + j) / 60, 0]),
          ...Array.from({ length: 92 }, (_, j) => [(1097 + j) / 60, 1]),
          ...Array.from({ length: 90 }, (_, j) => [(558 + j) / 60, 2]),
          [19.266, 0],
          [18.792, 1],
          [9.744, 2],
        ],
        1: [
          [16.288, 5],
          [17.302, 5],
          [18.324, 6],
          [18.324, 7],
          [28.504, 7],
          [32.5, 2],
          [38.684, 1],
          [40.3, 8],
          [40.72, 8],
        ],
        3: [
          [27.27, 1],
          [28.62, 5],
          [28.714, 5],
          [28.9, 5],
        ],
        4: [
          [8.83, 1],
          [24.236, 1],
          [36.135, 1],
          [42.3, 1],
        ],
      };
      return rows.concat((probes[i] || []).filter(([, id]) => list.includes(id))).sort((a, b) => a[0] - b[0]);
    });
    const sorted = all.toSorted((a, b) => a[2] - b[2]);
    console.log(
      i,
      ids.length ? ids : 'all',
      all.length,
      'comparisons. Minimum visible fraction',
      sorted[0][2],
      'at',
      sorted[0][0],
      'on',
      sorted[0][1],
    );
    fs.writeFileSync(
      path.join(results, 'coverage' + i + (ids.length ? '-' + ids.join('-') : '') + '.json'),
      JSON.stringify({ all }),
    );
    assertClear(i, all);
  }
}
if (require.main === module)
  main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
module.exports = { measure };
