// Verify the independent model desk on a copy of the one-file gallery.
// Use Three math for the hierarchy and actual vertices for the bounds,
// independently of the assembly library and without loading any web assets.
const fs = require('node:fs'),
  path = require('node:path'),
  os = require('node:os');
const { pathToFileURL } = require('node:url'),
  assert = require('node:assert/strict');
const { chromium } = require('playwright'),
  { validateBytes } = require('gltf-validator');
let Matrix4, Vector3, Quaternion, Box3;
const { glb } = require('./models.cjs');
const { root, results } = require('./frames.cjs');
const ids = Object.keys(require('../src/catalog.json'));
const posedFlag = process.argv.includes('--pose');
function checkEdited(before, data) {
  const old = glb(before),
    doc = glb(data);
  const bytes = (b) => b.subarray(28 + b.readUInt32LE(12));
  assert.equal(doc.scenes[0].extras.posed, true);
  assert(bytes(before).equals(bytes(data)), 'A pose changed the mesh or material payload');
  const positions = new Box3(),
    unit = new Vector3(1, 1, 1),
    tmp = new Vector3();
  let turns = 0;
  function walk(i, world) {
    const node = doc.nodes[i];
    if (node.camera != null) return;
    const p = new Vector3(...(node.translation || [0, 0, 0]));
    if (node.rotation) {
      turns++;
      assert(node.extras.worldsJoint);
      assert(Math.abs(1 - Math.hypot(...node.rotation)) < 1e-7);
    }
    if (i !== doc.nodes[0].children[0])
      assert.deepEqual(node.translation, old.nodes[i].translation, 'Display offset exported');
    const mat = new Matrix4().compose(p, new Quaternion(...(node.rotation || [0, 0, 0, 1])), unit).premultiply(world);
    if (node.mesh != null)
      for (const primitive of doc.meshes[node.mesh].primitives) {
        const a = doc.accessors[primitive.attributes.POSITION],
          view = doc.bufferViews[a.bufferView];
        const pos = bytes(data).subarray(view.byteOffset, view.byteOffset + view.byteLength);
        for (let j = 0; j < pos.length; j += 12) {
          tmp.set(pos.readFloatLE(j), pos.readFloatLE(j + 4), pos.readFloatLE(j + 8)).applyMatrix4(mat);
          positions.expandByPoint(tmp);
        }
      }
    for (const j of node.children || []) walk(j, mat);
  }
  walk(0, new Matrix4());
  assert.equal(turns, 2);
  const place = (d) => d.scenes[0].extras.sourcePlacement;
  const origin = (d) =>
    new Vector3(...d.nodes[d.nodes[0].children[0]].translation)
      .applyQuaternion(new Quaternion(...place(d).rotation))
      .add(new Vector3(...place(d).translation));
  assert(origin(old).distanceTo(origin(doc)) < 1e-7, 'Pose lost its source position');
  const c = positions.getCenter(new Vector3());
  assert(Math.max(Math.abs(c.x), Math.abs(c.z), Math.abs(positions.min.y)) < 1e-6, 'Moved off origin');
  const camera = doc.nodes.find((n) => n.camera === 0);
  const sight = c
    .clone()
    .sub(new Vector3(...camera.translation))
    .normalize();
  const dir = new Vector3(0, 0, -1).applyQuaternion(new Quaternion(...camera.rotation));
  assert(dir.dot(sight) > 0.999999, 'Export camera drift');
}
async function main() {
  ({ Matrix4, Vector3, Quaternion, Box3 } = await import(
    pathToFileURL(path.join(path.dirname(require.resolve('three')), 'three.module.js')).href
  ));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'miniature-desk-'));
  const target = path.join(tmp, 'index.html');
  fs.copyFileSync(path.join(root, 'index.html'), target);
  const file = pathToFileURL(target).href;
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-gpu', '--ignore-gpu-blocklist'],
  });
  const errors = [];
  try {
    const p = await browser.newPage({ viewport: { width: 1184, height: 780 }, offline: true, acceptDownloads: true });
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    const q = (x) => p.locator('#' + x);
    const click = (x) => q(x).click();
    async function ready(role) {
      await p.waitForFunction(
        (name) =>
          document.getElementById('assetName').textContent === name &&
          !document.getElementById('assetDownload').disabled,
        role,
        { timeout: 25000 },
      );
      assert.equal(
        await p.evaluate(() => document.querySelector('#benchCanvas canvas').getContext('webgl2').getError()),
        0,
      );
      assert(!errors.length, errors.join(','));
    }
    let lastSave = -Infinity;
    async function save(name) {
      // Keep a machine-paced iteration from firing bursts of downloads.
      const delay = 225 - (performance.now() - lastSave);
      if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
      lastSave = performance.now();
      const [download] = await Promise.all([
        p.waitForEvent('download', { timeout: 17000 }),
        click('assetDownload'),
      ]).catch(async (e) => {
        console.error('Could not download', name, p.url(), { tested, errors }, await q('status').textContent());
        throw e;
      });
      assert.equal(download.suggestedFilename(), name);
      const data = fs.readFileSync(await download.path());
      await download.delete();
      return data;
    }
    const folders = fs.readdirSync(path.join(root, 'models/actors')).sort();
    assert.equal(folders.length, require('./inventory.cjs').ids.length);
    await p.goto(file);
    await click('openBench');
    const line = p.locator('#jointAxes input[type=range]').first();
    const range = (v) => line.fill(String(v));
    const frames = async () =>
      p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const snapshot = async () => {
      await frames();
      return q('benchCanvas').screenshot({ type: 'png' });
    };
    let pending = 0,
      tested = 0,
      alternate = 0;
    for (const [i, folder] of folders.entries()) {
      const dir = path.join(root, 'models/actors', folder);
      const files = fs
        .readdirSync(dir)
        .filter((n) => n.endsWith('.glb'))
        .sort();
      if (i) await q('assetScene').selectOption(String(i));
      for (const [j, f] of files.entries()) {
        if (posedFlag && j > 0 && j !== files.length - 1) continue;
        const label = f.slice(3, -4);
        if (j) await q('assetRole').selectOption(String(j));
        await ready(label);
        const data = await save(f);
        const raw = fs.readFileSync(path.join(dir, f));
        if (!data.equals(raw)) {
          console.error(f, raw.length, data.length);
          const a = glb(data),
            b = glb(raw);
          console.error(
            'node deltas',
            a.nodes.filter((n, j) => JSON.stringify(n) !== JSON.stringify(b.nodes[j])).slice(0, 2),
          );
          throw Error('Model library download differs from archive ' + f);
        }
        tested++;
        const switches = i === 0 || (i === 1 && j === 0);
        assert.equal(await q('assetForms').isVisible(), switches);
        if (switches) {
          const v = i === 0 ? '车形' : '行星';
          const alt = f.replace('.glb', '-' + v + '.glb');
          await p.locator('[data-form="1"]').click();
          await ready(label);
          assert.equal(new URL(p.url()).hash, '#models/' + ids[i] + '/' + (j + 1) + '/1');
          assert((await save(alt)).equals(fs.readFileSync(path.join(root, 'models/forms', folder, alt))));
          if (!j) await p.screenshot({ path: path.join(results, 'form-' + i + '.jpg'), quality: 95 });
          await p.locator('[data-form="0"]').click();
          await ready(label);
          assert.equal(new URL(p.url()).hash, '#models/' + ids[i] + '/' + (j + 1));
          alternate++;
        }
        if (j) continue;
        assert.equal(new URL(p.url()).hash, '#models/' + ids[i] + '/1');
        assert.equal(await q('assetRole').locator('option').count(), files.length);
        assert.equal(
          (await q('assetParts').locator('option').count()) - 1,
          glb(raw).nodes.filter((n) => n.extras?.worldsJoint).length,
        );
        const a = await snapshot();
        await p.locator('[data-look="1"]').click();
        const b = await snapshot();
        await p.locator('[data-look="2"]').click();
        const c = await snapshot();
        assert(!a.equals(b) && !b.equals(c) && !a.equals(c));
        await p.locator('[data-look="0"]').click();
        const pair = await q('assetParts').evaluate((sel) => {
          const nodes = [...sel.options].map((n) => [n.value, n.label]);
          for (const [i, t] of nodes) {
            const next = nodes.find(([, v]) => v.startsWith(t + ' › '));
            if (next) return [i, next[0]];
          }
          return [nodes[1][0], nodes[2][0]];
        });
        await q('assetParts').selectOption(pair[0]);
        await range(22);
        await q('assetParts').selectOption(pair[1]);
        await range(-38);
        await click('poseUndo');
        assert.equal(await line.inputValue(), '0');
        await click('poseRedo');
        assert.equal(await line.inputValue(), '-38');
        await q('assetGap').fill('78');
        const d = await snapshot();
        assert(!a.equals(d));
        const edited = await save(f.replace('.glb', '-姿态.glb'));
        checkEdited(raw, edited);
        const { issues } = await validateBytes(edited, { maxIssues: 5 });
        assert.equal(issues.numWarnings + issues.numErrors, 0, JSON.stringify(issues.messages));
        await q('assetGap').fill('0');
        assert(edited.equals(await save(f.replace('.glb', '-姿态.glb'))), 'Exploded view leaked into asset');
        await click('nextModel');
        await ready(files[1].slice(3, -4));
        await click('prevModel');
        await ready(label);
        assert.equal(await line.inputValue(), '-38');
        await click('poseReset');
        assert((await save(f)).equals(raw));
        pending++;
      }
      console.log(folder, tested, 'verified', pending, 'posed');
    }
    if (!posedFlag) {
      assert.equal(tested, require('./inventory.cjs').roles);
      assert.equal(alternate, require('./inventory.cjs').variants);
    }
    console.log(alternate, 'alternate forms checked');
    await click('deskBack');
    await q('bench').waitFor({ state: 'hidden' });
    await p.goto(file + '#models/rally/1');
    await ready('奥利安');
    for (const [width, height] of [
      [1920, 1080],
      [1000, 720],
      [844, 390],
      [680, 567],
      [390, 844],
      [360, 782],
      [320, 642],
    ]) {
      await p.setViewportSize({ width, height });
      await frames();
      const metrics = await p.evaluate(() => {
        const rect = (s) => document.querySelector(s).getBoundingClientRect();
        const panel = document.getElementById('bench');
        const canvas = rect('#benchCanvas canvas'),
          scene = rect('#assetScene'),
          nav = rect('#nextModel');
        return [
          panel.scrollWidth,
          canvas.width,
          canvas.height,
          scene.width,
          nav.right,
          document.querySelector('.benchSettings').scrollWidth - document.querySelector('.benchSettings').clientWidth,
        ];
      });
      assert(
        metrics[0] <= width + 1 &&
          metrics[1] > 182 &&
          metrics[2] > 135 &&
          metrics[3] > 77 &&
          metrics[4] <= width &&
          metrics[5] < 2,
        [width, height, metrics].join(' '),
      );
      await p.screenshot({ path: path.join(results, 'bench-' + width + '.jpg'), type: 'jpeg', quality: 94 });
    }
    const canvas = q('benchCanvas').locator('canvas'),
      bounds = await canvas.boundingBox();
    await canvas.click({ position: { x: bounds.width * 0.5, y: bounds.height * 0.315 } });
    assert.notEqual(await q('assetParts').inputValue(), '0', 'Picking missed the actor');
    await click('assetFocus');
    const big = await snapshot();
    await click('assetHome');
    assert(!big.equals(await snapshot()));
    await p.keyboard.press('Escape');
    await q('bench').waitFor({ state: 'hidden' });
    assert.deepEqual(errors, []);
    console.log('Desk size, picking, 2 joint edits, undo / redo, bytes, local navigation passed');
  } finally {
    await browser.close();
    fs.unlinkSync(target);
    fs.rmdirSync(tmp);
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
