// Verify every trackable subject as a standalone file. Bounds are measured
// on actual glTF nodes after applying their translations, not the original mesh.
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const { glb, assertNode } = require('./models.cjs');
const { validateBytes } = require('gltf-validator');
const { make } = require('../src/export.cjs');
const folder = path.resolve(__dirname, '..', 'models', 'actors');
function inspect(doc, subject, names) {
  assert.equal(doc.scenes[0].extras.subject, subject);
  assert.equal(doc.scenes[0].extras.observation, 'follow');
  const lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity];
  let count = 0;
  const anchors = doc.nodes.filter((n) => n.extras?.worldsJoint === true).length;
  assert(anchors >= 4, subject + ' lost its editable parts');
  for (const label of names)
    if (label !== subject)
      assert(!doc.nodes.some((a) => a.mesh != null && a.name === label), 'Unrelated actor ' + label);
  assert(!doc.nodes.some((n) => n.name === '固定场景'));
  function visit(index, p) {
    const n = doc.nodes[index],
      q = p.map((v, j) => v + (n.translation?.[j] ?? 0));
    if (n.mesh != null)
      for (const a of doc.meshes[n.mesh].primitives) {
        count += doc.accessors[a.indices].count / 3;
        const vec = doc.accessors[a.attributes.POSITION];
        for (let j = 0; j < 3; j++) {
          lo[j] = Math.min(lo[j], q[j] + vec.min[j]);
          hi[j] = Math.max(hi[j], q[j] + vec.max[j]);
        }
      }
    for (const child of n.children ?? []) visit(child, q);
  }
  visit(0, [0, 0, 0]);
  const offset = Math.max(Math.abs((hi[0] + lo[0]) / 2), Math.abs(lo[1]), Math.abs((hi[2] + lo[2]) / 2));
  assert.ok(count > 750 && offset < 0.00005, subject + ' ' + count + ' ' + offset);
  const r = 0.5 * Math.hypot(...hi.map((v, j) => v - lo[j]));
  const c = doc.nodes.find((x) => x.camera === 0);
  const v = doc.cameras[0].perspective;
  assert(
    r > 0 && r < 33 && Math.hypot(...c.translation.map((x, j) => x - (hi[j] + lo[j]) / 2)) * Math.sin(v.yfov / 2) > r,
  );
  return { offset, count, anchors };
}
async function main() {
  const fromDisk = process.argv.includes('--disk');
  let alternate = 0,
    altBytes = 0,
    altTriangles = 0,
    altJoints = 0;
  let total = 0,
    triangles = 0,
    anchors = 0,
    peak = 0,
    bytes = 0;
  for (let i = 1; i <= require('./inventory.cjs').ids.length; i++) {
    const g = make(i, undefined, -1, null, true);
    const ids = g.actors;
    assert.equal(new Set(ids).size, ids.length);
    if (fromDisk)
      assert.equal(fs.readdirSync(path.join(folder, g.id)).filter((f) => f.endsWith('.glb')).length, ids.length);
    for (const [j, actor] of ids.entries()) {
      const file = path.join(folder, g.id, ('0' + (j + 1)).slice(-2) + '-' + actor + '.glb');
      const d = fromDisk ? fs.readFileSync(file) : Buffer.from(await g.get(j).binary.arrayBuffer());
      if (fromDisk) assert(d.equals(Buffer.from(await g.get(j).binary.arrayBuffer())), 'Rebuild ' + actor);
      const doc = glb(d),
        stats = inspect(doc, actor, ids);
      const { issues } = await validateBytes(d, { maxIssues: 5 });
      assert.equal(issues.numErrors + issues.numWarnings, 0, actor + ' ' + JSON.stringify(issues.messages));
      triangles += stats.count;
      anchors += stats.anchors;
      peak = Math.max(peak, stats.offset);
      bytes += d.length;
      total++;
      const changes = i === 1 || (i === 2 && j === 0);
      assert.equal(g.forms[j].length, changes ? 2 : 0);
      if (changes) {
        const find = (a, key) => a.nodes.some((n) => n.name === key && n.extras?.worldsJoint);
        assert(find(doc, '头部'));
        assert(find(doc, '右大腿'));
        const altName = i === 1 ? '车形' : '行星';
        const file = path.join(
          folder,
          '../forms',
          g.id,
          ('0' + (j + 1)).slice(-2) + '-' + actor + '-' + altName + '.glb',
        );
        const model = Buffer.from(await g.get(j, 1).binary.arrayBuffer());
        if (fromDisk) assert(model.equals(fs.readFileSync(file)), 'Rebuild ' + file);
        const other = glb(model),
          report = inspect(other, actor, ids);
        assert(!find(other, '头部') && !find(other, '右大腿'));
        assert(find(other, i === 1 ? '右前轮' : '内核'));
        const { issues } = await validateBytes(model, { maxIssues: 5 });
        assert.equal(issues.numErrors + issues.numWarnings, 0, actor + ' ' + JSON.stringify(issues.messages));
        alternate++;
        altBytes += model.length;
        altTriangles += report.count;
        altJoints += report.anchors;
        if (process.argv.includes('--negative') && i === 1 && j === 7) {
          // Original common capture time left row 3 halfway through the fold.
          const prior = g.forms[j][0].t;
          try {
            g.forms[j][0].t = 3.78;
            assert.throws(() => g.get(j), /Incomplete/);
          } finally {
            g.forms[j][0].t = prior;
          }
        }
        assert(d.equals(Buffer.from(await g.get(j).binary.arrayBuffer())), 'Switching changed the asset');
      }
      if (process.argv.includes('--negative') && !j) {
        const joint = doc.nodes.find((n) => n.extras?.worldsJoint);
        assert.throws(() => assertNode({ ...joint, extras: { pivot: true } }), /Reserved glTF loader/);
        const node = doc.nodes[doc.nodes[0].children[0]];
        node.translation[1] += 0.4;
        assert.throws(() => inspect(doc, actor, ids));
      }
    }
    console.log(g.id, ids.length, 'subjects OK');
  }
  assert.equal(total, require('./inventory.cjs').roles);
  assert.equal(alternate, require('./inventory.cjs').variants);
  console.log({ alternate, altBytes, altTriangles, altJoints });
  console.log({ total, triangles, anchors, peak, bytes });
}
if (require.main === module)
  main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
module.exports = { inspect };
