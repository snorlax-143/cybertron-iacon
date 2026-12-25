// Reassemble every archive subject in a fresh full scene at its own exact
// tick. The baseline never passes through the single-subject exporter.
const path = require('node:path'),
  fs = require('node:fs'),
  assert = require('node:assert/strict');
const { make } = require('../src/export.cjs');
const { glb } = require('./models.cjs');
const root = path.resolve(__dirname, '../models');
const negative = process.argv.includes('--negative');
const add = (a, b) => a.map((x, i) => x + b[i]);
const zero = [0, 0, 0],
  diff = (a, b) => Math.max(...a.map((x, i) => Math.abs(x - b[i])));
function meshTable(bytes) {
  const doc = glb(bytes);
  const bin = 28 + bytes.readUInt32LE(12);
  const entries = new Map(),
    parts = new Map();
  const array = (index) => {
    const a = doc.accessors[index],
      v = doc.bufferViews[a.bufferView];
    const A = a.componentType === 5126 ? Float32Array : a.componentType === 5125 ? Uint32Array : Uint16Array;
    return new A(bytes.buffer, bytes.byteOffset + bin + v.byteOffset, v.byteLength / A.BYTES_PER_ELEMENT);
  };
  function walk(i, label, at) {
    const n = doc.nodes[i];
    if (n.camera != null) return;
    const key = i === 0 ? '' : label + '/' + n.name;
    const offset = add(at, n.translation || zero);
    if (n.extras?.worldsJoint) parts.set(key, offset);
    if (n.mesh != null) entries.set(key, { offset, n });
    for (const j of n.children || []) walk(j, key, offset);
  }
  walk(0, '', zero);
  return { parts, entries, doc, array };
}
let vertexCount = 0,
  modelCount = 0,
  joints = 0,
  maxPosition = 0,
  maxNormal = 0,
  maxPivot = 0;
function compare(local, scene, mutation = false) {
  const info = local.doc.scenes[0].extras;
  const { translation, rotation, reference } = info.sourcePlacement;
  const [x, y, z, w] = rotation;
  assert(x === 0 && z === 0 && Math.abs(Math.hypot(y, w) - 1) < 1e-8);
  const c = 1 - 2 * y * y,
    s = 2 * y * w;
  const axis = new Map([...local.parts].map(([key, p]) => [key.split('/').at(-1), p]));
  const l = axis.get('左' + reference),
    r = axis.get('右' + reference);
  assert(l && r && l[0] > r[0] && Math.abs(l[2] - r[2]) < 1e-7, info.subject + ' not facing +Z');
  function place([x, y, z]) {
    return [
      c * x + s * z + translation[0] + (mutation ? 0.04 : 0),
      y + translation[1],
      c * z - s * x + translation[2],
    ];
  }
  for (const [key, p] of local.parts) {
    const point = scene.parts.get(key);
    assert(point, 'Missing socket ' + key);
    const error = diff(place(p), point);
    assert(error < 0.000012, 'Misplaced joint ' + key + ' ' + error);
    joints++;
    maxPivot = Math.max(maxPivot, error);
  }
  for (const [key, here] of local.entries) {
    const there = scene.entries.get(key);
    assert(there, 'Missing geometry ' + key);
    assert(!(here.n.matrix || there.n.matrix || here.n.rotation || there.n.rotation));
    const A = local.doc.meshes[here.n.mesh].primitives,
      B = scene.doc.meshes[there.n.mesh].primitives;
    assert.equal(A.length, B.length);
    let worst = 0,
      normal = 0;
    for (const [i, a] of A.entries()) {
      const b = B[i];
      const ap = local.array(a.attributes.POSITION),
        an = local.array(a.attributes.NORMAL);
      const bp = scene.array(b.attributes.POSITION),
        bn = scene.array(b.attributes.NORMAL);
      assert.equal(ap.length, bp.length, key);
      const ai = local.array(a.indices),
        bi = scene.array(b.indices);
      assert.equal(ai.length, bi.length);
      assert(
        ai.every((v, j) => v === bi[j]),
        'Winding changed ' + key,
      );
      const p = place(here.offset).map((v, i) => v - there.offset[i]);
      for (let j = 0; j < ap.length; j += 3) {
        const x = ap[j],
          y = ap[j + 1],
          z = ap[j + 2];
        const nx = an[j],
          ny = an[j + 1],
          nz = an[j + 2];
        worst = Math.max(
          worst,
          Math.abs(p[0] + c * x + s * z - bp[j]),
          Math.abs(p[1] + y - bp[j + 1]),
          Math.abs(p[2] + c * z - s * x - bp[j + 2]),
        );
        normal = Math.max(
          normal,
          Math.abs(c * nx + s * nz - bn[j]),
          Math.abs(ny - bn[j + 1]),
          Math.abs(c * nz - s * nx - bn[j + 2]),
        );
      }
      vertexCount += ap.length / 3;
    }
    assert(worst < 0.000012 && normal < 0.000004, 'Reassembly ' + key + ' ' + worst + ' ' + normal);
    maxPosition = Math.max(maxPosition, worst);
    maxNormal = Math.max(maxNormal, normal);
  }
  modelCount++;
}
async function main() {
  const jobs = new Map();
  for (const sub of ['actors', 'forms'])
    for (const folder of fs.readdirSync(path.join(root, sub))) {
      const dir = path.join(root, sub, folder);
      for (const f of fs.readdirSync(dir).filter((name) => name.endsWith('.glb'))) {
        const file = path.join(dir, f),
          doc = glb(fs.readFileSync(file)),
          t = doc.scenes[0].extras.seconds;
        const key = parseInt(folder) + ':' + t;
        if (!jobs.has(key)) jobs.set(key, []);
        jobs.get(key).push(file);
      }
    }
  for (const [key, files] of jobs) {
    const [id, t] = key.split(':').map(Number);
    const source = meshTable(Buffer.from(await make(id, t).binary.arrayBuffer()));
    for (const [j, file] of files.entries()) {
      const mesh = meshTable(fs.readFileSync(file));
      if (negative && !j) assert.throws(() => compare(mesh, source, true), /Misplaced joint/);
      compare(mesh, source);
    }
    console.log(key, files.length, 'subjects reassembled');
  }
  console.log({ vertexCount, modelCount, joints, maxPosition, maxNormal, maxPivot });
  assert.equal(modelCount, require('./inventory.cjs').clips);
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
