// Fit accuracy is checked in Cartesian coordinates after glTF playback. The
// source is the captured CPU scene, not an expected copy of the GLB channels.
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const { validateBytes } = require('gltf-validator');
const { glb } = require('./models.cjs');
const { actionFactory } = require('../src/export.cjs');
const root = path.resolve(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(root, 'src', name + '.js'), 'utf8');
const kit = new Function(read('assembly') + '\n' + read('player') + ';return assemblyKit;')();
const catalog = Object.values(require('../src/catalog.json'));
function files(id) {
  const name = fs.readdirSync(path.join(root, 'models', 'actors')).sort()[id - 1];
  const dir = path.join(root, 'models', 'motion', name);
  let actors = 0;
  const list = [];
  for (const category of ['actors', 'forms']) {
    const p = path.join(root, 'models', category, name);
    if (category === 'forms' && !fs.existsSync(p)) continue;
    for (const source of fs
      .readdirSync(p)
      .filter((n) => n.endsWith('.glb'))
      .sort()) {
      if (category === 'actors') actors++;
      const file = path.join(dir, source.slice(0, -4) + '-动作.glb');
      list.push({
        file,
        id,
        who: parseInt(source) - 1,
        v: Number(category === 'forms'),
        source: path.join(p, source),
      });
    }
  }
  assert.equal(actors, catalog[id - 1].roles);
  assert.equal(list.length, actors + ([0, 12, 1][id] || 0));
  assert.deepEqual(list.map((x) => path.basename(x.file)).sort(), fs.readdirSync(dir).sort());
  return list;
}
function play(b) {
  return kit.asset(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), new Blob([b]));
}
// Check every interval, not just key times. A target with a zero at
// either endpoint can still contribute on the open interval.
function inspectWeights(b, doc) {
  const animation = doc.animations[0];
  let peak = 0;
  for (const { target, sampler } of animation.channels) {
    if (target.path !== 'weights') continue;
    const n = doc.meshes[doc.nodes[target.node].mesh].weights.length;
    const a = doc.accessors[animation.samplers[sampler].output],
      v = doc.bufferViews[a.bufferView];
    const w = new Float32Array(
      b.buffer,
      b.byteOffset + 28 + b.readUInt32LE(12) + (v.byteOffset || 0) + (a.byteOffset || 0),
      a.count,
    );
    assert.equal(w.length % n, 0);
    assert(w.every((x) => x >= 0 && x <= 1));
    for (let i = n; i < w.length; i += n) {
      let active = 0;
      for (let j = 0; j < n; j++) if (w[i + j] || w[i + j - n]) active++;
      peak = Math.max(peak, active);
    }
  }
  assert(peak <= 8, 'Too many simultaneous morph weights');
  return peak;
}
function verifyFrame(model, clip, types, f, stats) {
  const { stride } = clip.schedule;
  model.seek((f * stride) / 60);
  for (const g of clip.groups) {
    const node = model.nodes[g.index],
      k = f * 12,
      active = g.q[k + 3] || g.q[k + 4] || g.q[k + 5];
    assert.equal(node.visible, !!active, 'Incorrect form visibility ' + g.path + ' at ' + f);
    if (!active) continue;
    for (let j = 0; j < 3; j++) {
      stats.p = Math.max(stats.p, Math.abs(node.p[j] - clip.offset[j] - g.q[k + j]));
      for (let c = 0; c < 3; c++) {
        const a = node.R[j + 3 * c] * node.stretch[c],
          b = g.q[k + 3 + c * 3 + j];
        stats.linear = Math.max(stats.linear, Math.abs(a - b) / Math.max(1, Math.abs(b)));
      }
    }
    stats.count++;
    if (!g.flexible) continue;
    const { item, x } = g.members[0];
    const vals = item.surface.points[f],
      source = types[item.k].verts;
    const { position, normal } = node.parts[0];
    const basis = [3, 6, 9].map((k) => {
      const v = x.slice(k, k + 3),
        norm2 = v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
      return v.map((a) => a / norm2);
    });
    for (let u = 0; u < source.length; u++) {
      const k = source[u][7] * 6;
      const n = [0, 1, 2].map(
        (j) => basis[0][j] * vals[k + 3] + basis[1][j] * vals[k + 4] + basis[2][j] * vals[k + 5],
      );
      const div = Math.hypot(...n);
      for (let h = 0; h < 3; h++) {
        const value = x[h] + x[h + 3] * vals[k] + x[h + 6] * vals[k + 1] + x[h + 9] * vals[k + 2];
        stats.morph = Math.max(stats.morph, Math.abs(position[u * 3 + h] - value));
        stats.normal = Math.max(stats.normal, Math.abs(normal[u * 3 + h] - n[h] / div));
      }
    }
  }
}
function limits(row) {
  assert(
    row.count && row.p < 0.0002 && row.linear < 0.00015 && row.morph < 0.0006 && row.normal < 0.006,
    'Playback drift ' + JSON.stringify(row),
  );
}
const empty = () => ({ count: 0, p: 0, linear: 0, morph: 0, normal: 0 });
async function main() {
  const negative = process.argv.includes('--negative');
  const fast = process.argv.includes('--fast');
  if (negative) {
    const serialize = new Function('storedFloat', read('action') + ';return motionValue;')((v) =>
      Math.abs(v) < 1e-10 ? 0 : Math.fround(v),
    );
    for (const [a, b] of [
      [-1.1791149390205646e-8, -1.1791148502027227e-8],
      [3.7601505242790267e-10, 3.760150801834783e-10],
    ]) {
      assert.notEqual(Math.fround(a), Math.fround(b));
      assert.equal(serialize(a), serialize(b));
      assert.equal(Object.is(serialize(a), -0), false);
    }
    // A diagonal tie in racer 04 generated q and -q on different V8 builds.
    // Both orientations are valid, but encoded tracks should be repeatable.
    const turn = new Function('abs', 'dot', read('action') + ';return canonicalTurn;')(
      Math.abs,
      (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    );
    for (const q of [
      [0.634247315, -0.634247315, -0.312618526, -0.312618526],
      [1, 0, 0, 0],
      [0, 0, 1, 0],
    ]) {
      const reverse = q.map((x) => -x);
      assert.deepEqual(turn(q.slice()), turn(reverse.slice()));
      assert.deepEqual(turn(q.slice(), reverse), reverse);
    }
  }
  const args = process.argv.slice(2).map(Number).filter(Boolean);
  const ids = args.length ? args : require('./inventory.cjs').ids;
  let total = 0,
    samples = 0,
    flex = 0,
    active = 0,
    badTried = false,
    bytes = 0;
  const overall = empty();
  for (const id of ids) {
    const entries = files(id),
      build = actionFactory(id);
    for (const [j, { file, who, v, source }] of entries.entries()) {
      const b = fs.readFileSync(file),
        doc = glb(b),
        e = doc.scenes[0].extras,
        ref = glb(fs.readFileSync(source));
      const { issues } = await validateBytes(b, { maxIssues: 8 });
      assert.equal(issues.numErrors + issues.numWarnings, 0, file + ' ' + JSON.stringify(issues.messages));
      assert.equal(e.observation, 'motion');
      assert.equal(e.subject, ref.scenes[0].extras.subject);
      assert(e.duration >= 1.5 && e.duration < 20 && (e.rate === 30 || e.rate === 15));
      const frames = Math.round(e.duration * e.rate) + 1;
      assert(e.carrier.length === 1 || e.carrier.length === frames);
      assert(
        e.carrier.every(
          (v) => v.length === 7 && v.every(Number.isFinite) && Math.abs(Math.hypot(...v.slice(3)) - 1) < 1e-6,
        ),
      );
      const m = play(b);
      assert(m.motion && m.joints.length >= 4 && m.count > 750);
      // Every stored normal and position offset, including the flexible
      // dinosaur neck, has a canonical zero representation.
      for (const part of m.primitives)
        for (const target of part.morph || []) {
          for (const a of [target.p, target.normal])
            for (let k = 0; k < a.length; k++) {
              if (Object.is(a[k], -0)) throw Error('Signed zero in morph channel ' + file);
            }
        }
      if (doc.meshes.some((x) => x.weights?.length)) {
        flex++;
        active = Math.max(active, inspectWeights(b, doc));
      }
      if (
        !fast ||
        j === 0 ||
        (id === 1 && who === 3) ||
        (v && who === 0) ||
        (id === 4 && who === 1) ||
        (id === 5 && who === 1) ||
        (id === 3 && who === 3)
      ) {
        const row = empty();
        const result = build(who, v, (clip, guide, types) => {
          assert.equal(clip.name, e.subject);
          assert.equal(frames, clip.schedule.frames);
          if (negative && !badTried) {
            const pivot = clip.groups.find((g) => g.use.length === frames);
            const k = 12 * Math.floor(frames * 0.5);
            const value = pivot.q[k];
            pivot.q[k] += 0.05;
            const fail = empty();
            verifyFrame(m, clip, types, k / 12, fail);
            assert.throws(() => limits(fail), /Playback drift/);
            pivot.q[k] = value;
            badTried = true;
          }
          for (let f = 0; f < frames; f++) verifyFrame(m, clip, types, f, row);
          limits(row);
          samples += frames;
        });
        assert(Buffer.from(await result.binary.arrayBuffer()).equals(b), 'Stale action ' + file);
        for (const k of ['p', 'linear', 'morph', 'normal']) overall[k] = Math.max(overall[k], row[k]);
        overall.count += row.count;
      }
      total++;
      bytes += b.length;
    }
    console.log('Actions', id, entries.length, 'checked', samples, 'source frames total');
  }
  if (negative) assert(badTried);
  if (!args.length) assert.equal(total, require('./inventory.cjs').clips);
  console.log({ total, flex, active, bytes, samples, ...overall });
}
if (require.main === module)
  main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
module.exports = { files, play };
