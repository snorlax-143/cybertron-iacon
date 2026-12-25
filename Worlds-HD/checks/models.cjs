// Structural checks and an independent Khronos validation pass on real binaries.
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const { validateBytes } = require('gltf-validator');
const root = path.resolve(__dirname, '..', 'models');
function assertNode(n) {
  assert.equal(n.extras?.pivot, undefined, 'Reserved glTF loader key extras.pivot');
  if (n.extras?.worldsJoint) assert.equal(n.translation?.length, 3, n.name);
  for (const key of ['translation', 'matrix', 'rotation'])
    if (n[key]) assert(n[key].every(Number.isFinite), n.name + ' ' + key);
}
// A valid accessor can still describe the same triangle twice. DCC
// importers may silently discard the second face, including reversed ones.
function topology(data, doc) {
  const offset = data.byteOffset + 28 + data.readUInt32LE(12);
  for (const mesh of doc.meshes)
    for (const pr of mesh.primitives) {
      const a = doc.accessors[pr.indices],
        v = doc.bufferViews[a.bufferView];
      const T = a.componentType === 5123 ? Uint16Array : Uint32Array;
      const ix = new T(data.buffer, offset + (v.byteOffset || 0) + (a.byteOffset || 0), a.count);
      const seen = new Set();
      for (let k = 0; k < ix.length; k += 3) {
        const x = ix[k],
          y = ix[k + 1],
          z = ix[k + 2];
        const lo = Math.min(x, y, z),
          hi = Math.max(x, y, z),
          mid = x + y + z - lo - hi;
        const id = hi < 65536 ? (lo * 65536 + mid) * 65536 + hi : [lo, mid, hi].join('/');
        if (lo === mid || mid === hi || seen.has(id))
          throw Error('Repeated triangle in ' + mesh.name + ' at ' + k / 3);
        seen.add(id);
      }
    }
}
function glb(data) {
  assert.equal(data.toString('ascii', 0, 4), 'glTF');
  assert.equal(data.readUInt32LE(4), 2);
  assert.equal(data.readUInt32LE(8), data.length);
  const n = data.readUInt32LE(12);
  assert.equal(data.toString('ascii', 16, 20), 'JSON');
  const doc = JSON.parse(data.toString('utf8', 20, 20 + n));
  assert.ok(doc.buffers[0].byteLength + 28 + n === data.length);
  assert.equal(doc.scenes.length, 1);
  topology(data, doc);
  assert.equal(doc.cameras.length, 1);
  assert.ok(doc.images.every((x) => x.mimeType === 'image/png' && x.bufferView != null && !x.uri));
  for (const { bufferView: index } of doc.images) {
    const h = doc.bufferViews[index],
      off = 28 + n + h.byteOffset;
    assert.equal(data.toString('ascii', off + 1, off + 4), 'PNG');
  }
  const visited = new Set();
  function visit(i) {
    assert.ok(!visited.has(i), 'Repeated or cyclic node ' + i);
    visited.add(i);
    const n = doc.nodes[i],
      children = n.children ?? [];
    assertNode(n);
    const rows = children.map((j) => doc.nodes[j].name);
    assert.equal(rows.length, new Set(rows).size, 'Ambiguous names under ' + n.name);
    for (const j of children) visit(j);
  }
  for (const node of doc.scenes[0].nodes) visit(node);
  assert.equal(visited.size, doc.nodes.length);
  const names = doc.nodes.filter((x) => x.mesh != null).map((x) => x.name);
  const solo = doc.scenes[0].extras.subject;
  assert.ok(names.length >= (solo ? 1 : 6));
  if (solo) {
    const animated = doc.scenes[0].extras.observation === 'motion';
    if (animated) assert.equal(doc.animations.length, 1);
    assert.equal(doc.nodes[0].name, animated ? solo + ' · ' + doc.animations[0].name : solo);
  }
  return doc;
}
async function validate(file) {
  const data = fs.readFileSync(file),
    doc = glb(data);
  const sum = (k) =>
    doc.nodes
      .filter((n) => n.mesh != null)
      .map((n) => doc.meshes[n.mesh])
      .reduce(
        (n, m) =>
          n +
          m.primitives.reduce((v, p) => v + doc.accessors[k === 'indices' ? p.indices : p.attributes[k]].count, 0),
        0,
      );
  const report = await validateBytes(new Uint8Array(data.buffer, data.byteOffset, data.length), { maxIssues: 20 });
  const { numErrors, numWarnings, messages } = report.issues;
  const metric = {
    file: path.basename(file),
    meshes: doc.meshes.length,
    vertices: sum('POSITION'),
    triangles: sum('indices') / 3,
    numErrors,
    numWarnings,
  };
  console.log(JSON.stringify(metric));
  if (numErrors || numWarnings) {
    console.log(messages.slice(0, 5));
    process.exitCode = 1;
  }
  assert.equal(sum('POSITION'), sum('NORMAL'));
  assert.equal(sum('TEXCOORD_0'), sum('NORMAL'));
  // A single passenger deck has its own geometry budget. Retain the full
  // scene floor for everything containing the entire hull or landscape.
  const level = doc.scenes[0].extras.layerIndex;
  if (level >= 3) {
    assert(level <= 5 && Number.isInteger(level));
    assert(doc.nodes.some((n) => n.name === ['01 接驳机库', '02 乘客大道', '03 泳池和舰桥'][level - 3]));
    assert.ok(metric.triangles > [210000, 237000, 104000][level - 3]);
  } else assert.ok(metric.triangles > 200000);
}
async function main() {
  const files = process.argv.slice(2);
  if (!files.length) {
    files.push(
      ...fs
        .readdirSync(root)
        .filter((s) => s.endsWith('.glb'))
        .sort()
        .map((f) => path.join(root, f)),
    );
    const inventory = require('./inventory.cjs');
    assert.equal(files.length, inventory.ids.length);
    for (const [i, file] of [...files].entries()) {
      for (const item of inventory.worlds[i].views || [])
        files.push(path.join(root, 'views', path.basename(file, '.glb'), item.file + '.glb'));
    }
    assert.equal(files.length, inventory.ids.length + inventory.views);
  }
  for (let file of files) await validate(file);
}
if (require.main === module)
  main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
module.exports = { glb, validate, assertNode };
