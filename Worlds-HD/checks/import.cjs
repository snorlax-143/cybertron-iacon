// Independently parse the exported models with Three.js. This is a test-only
// bundle injected into an offline blank tab. The shipped pages need no library.
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const { chromium } = require('playwright'),
  { buildSync } = require('esbuild');
const { glb } = require('./models.cjs');
const { root, results } = require('./frames.cjs');

// Independent Three.js mixer vs. the exported file's native desk decoder.
// Test the rendered mesh, including interpolated morph channels, after seeking.
async function comparePlayback(file, gltf, THREE, scene, camera, renderer) {
  if (gltf.animations.length !== 1) throw Error('Expected one motion');
  const duration = gltf.animations[0].duration;
  const reference = window.worldsKit.asset(await file.arrayBuffer(), file);
  const mixer = new THREE.AnimationMixer(gltf.scene),
    track = mixer.clipAction(gltf.animations[0]);
  track.setLoop(THREE.LoopOnce, 1);
  track.clampWhenFinished = true;
  track.play();
  const c = document.createElement('canvas');
  c.width = c.height = 108;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  let peak = 0,
    peakMorph = 0,
    covered = 1,
    samples = 0,
    travel = 0;
  const nodes = [];
  gltf.scene.traverse((n) => {
    const index = gltf.parser.associations.get(n)?.nodes;
    if (index === undefined || n.isCamera) return;
    nodes.push([n, reference.nodes[index], n.position.clone()]);
  });
  const v = new THREE.Vector3();
  for (const u of [0, 0.1921, 0.4617, 0.7608, 1]) {
    const t = u * duration;
    mixer.setTime(t);
    reference.seek(t);
    renderer.render(scene, camera);
    for (const [node, match, first] of nodes) {
      if (!match) throw Error('Missing animation joint');
      const a = node.matrixWorld.elements;
      if (!a.every(Number.isFinite)) throw Error('NaN in loaded matrix');
      for (let j = 0; j < 3; j++) {
        peak = Math.max(peak, Math.abs(a[12 + j] - match.p[j]));
        for (let k = 0; k < 3; k++) {
          const expect = match.R[3 * j + k] * match.stretch[j];
          peak = Math.max(peak, Math.abs(a[j * 4 + k] - expect) / Math.max(1, Math.abs(expect)));
        }
      }
      travel = Math.max(travel, node.position.distanceTo(first));
      if (node.isMesh && node.morphTargetInfluences) {
        const pos = match.parts[0].position;
        for (let i = 0; i < pos.length / 3; i += 7) {
          node.getVertexPosition(i, v);
          peakMorph = Math.max(
            peakMorph,
            Math.abs(pos[3 * i] - v.x),
            Math.abs(pos[3 * i + 1] - v.y),
            Math.abs(pos[3 * i + 2] - v.z),
          );
        }
      }
      samples++;
    }
    ctx.drawImage(renderer.domElement, 0, 0, 108, 108);
    const rgba = ctx.getImageData(0, 0, 108, 108).data;
    let pixels = 0;
    for (let j = 0; j < rgba.length; j += 4)
      if (Math.abs(rgba[j] - 22) + Math.abs(rgba[j + 1] - 37) + Math.abs(rgba[j + 2] - 56) > 9) pixels++;
    covered = Math.min(covered, pixels / (108 * 108));
  }
  if (!(peak < 0.0002 && peakMorph < 0.0001 && samples > 20 && covered > 0.009)) {
    throw Error(
      'Invalid motion in ' + file.name + ' ' + JSON.stringify({ peak, peakMorph, samples, covered, travel }),
    );
  }
  return { peak, peakMorph, samples, covered };
}

async function inspect(file, THREE, GLTFLoader, renderer, single, animate) {
  const gltf = await new GLTFLoader().parseAsync(await file.arrayBuffer(), '');
  const model = gltf.scene;
  const scene = new THREE.Scene();
  scene.add(model);
  scene.background = new THREE.Color(0x162538);
  renderer.setSize(single ? 440 : 1152, single ? 440 : 648);
  const check = new Set(),
    bound = new THREE.Box3();
  let faces = 0,
    vertices = 0,
    parts = 0;
  model.updateWorldMatrix(true, true);
  model.traverse((node) => {
    if (!node.matrixWorld.elements.every(Number.isFinite)) throw Error('Invalid transform for ' + node.name);
    if (!node.isMesh) return;
    parts++;
    const g = node.geometry;
    if (!g.attributes.normal || !g.attributes.uv || !g.index) throw Error('Missing normals, UVs, or indices');
    if (
      !node.material.map ||
      !node.material.emissiveMap ||
      !node.material.roughnessMap ||
      !node.material.metalnessMap
    )
      throw Error('Missing PBR texture on ' + node.name);
    faces += g.index.count / 3;
    vertices += g.attributes.position.count;
    if (!check.has(g)) {
      g.computeBoundingBox();
      const n = g.attributes.normal.array;
      for (let i = 0; i < n.length; i += 3) {
        const len = n[i] * n[i] + n[i + 1] * n[i + 1] + n[i + 2] * n[i + 2];
        if (!(Math.abs(len - 1) < 0.0001)) throw Error('Invalid normal on ' + node.name);
      }
      check.add(g);
    }
    bound.union(g.boundingBox.clone().applyMatrix4(node.matrixWorld));
  });
  const dims = bound.getSize(new THREE.Vector3()).toArray();
  if (!dims.every((d) => d > (single ? 0.025 : 1) && Number.isFinite(d))) throw Error('Invalid bounds ' + dims);
  const camera = gltf.cameras[0];
  camera.aspect = single ? 1 : 16 / 9;
  camera.updateProjectionMatrix();
  const light = new THREE.DirectionalLight(0xffe5bd, 2.8);
  light.position.set(-15, 30, 14);
  const rim = new THREE.DirectionalLight(0x85c8ff, 3.1);
  rim.position.set(14, 8, -18);
  scene.add(light, rim, new THREE.HemisphereLight(0xe7efff, 0x916b7c, 2.51));
  const motion = animate ? await window.comparePlayback(file, gltf, THREE, scene, camera, renderer) : null;
  if (!animate) renderer.render(scene, camera);
  const c = document.createElement('canvas');
  c.width = 288;
  c.height = 162;
  const out = c.getContext('2d');
  out.drawImage(renderer.domElement, 0, 0, 288, 162);
  const px = out.getImageData(0, 0, 288, 162).data;
  let present = 0;
  for (let i = 0; i < px.length; i += 4)
    if (Math.abs(px[i] - 22) + Math.abs(px[i + 1] - 37) + Math.abs(px[i + 2] - 56) > 9) present++;
  const jpg = renderer.domElement.toDataURL('image/jpeg', 0.95).split(',')[1];
  const status = renderer.getContext().getError();
  const used = new Set();
  model.traverse((n) => {
    if (n.isMesh) {
      n.geometry.dispose();
      if (!used.has(n.material)) {
        used.add(n.material);
        for (const v of new Set(Object.values(n.material)))
          if (v?.isTexture) {
            v.dispose();
            v.image.close?.();
          }
        n.material.dispose();
      }
    }
  });
  scene.clear();
  renderer.renderLists.dispose();
  return {
    jpg,
    motion,
    faces,
    vertices,
    parts,
    dims: dims.map((x) => +x.toFixed(3)),
    status,
    coverage: +(present / 288 / 162).toFixed(4),
  };
}
async function main() {
  const motion = process.argv.includes('--motion');
  const playback = motion
    ? ['assembly.js', 'player.js'].map((name) => fs.readFileSync(path.join(root, 'src', name), 'utf8')).join('\n') +
      ';window.worldsKit=assemblyKit;window.comparePlayback=' +
      comparePlayback.toString() +
      ';'
    : '';
  const js = buildSync({
    stdin: {
      contents:
        "import * as THREE from 'three';import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';" +
        'const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});window.finish=()=>renderer.dispose();' +
        playback +
        'window.inspect=(file,single,animated)=>(' +
        inspect.toString() +
        ')(file,THREE,GLTFLoader,renderer,single,animated);',
      resolveDir: __dirname,
    },
    nodePaths: require('node:module').globalPaths,
    bundle: true,
    format: 'iife',
    write: false,
  });
  const names = fs
    .readdirSync(path.join(root, 'models'))
    .filter((n) => n.endsWith('.glb'))
    .sort();
  const pick = process.argv.slice(2).map(Number).filter(Boolean);
  assert.equal(names.length, require('./inventory.cjs').ids.length);
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-gpu', '--ignore-gpu-blocklist'],
  });
  try {
    let count = 0,
      poses = 0,
      peak = 0,
      peakFlex = 0,
      minCover = 1,
      maxFit = 0;
    for (const name of names) {
      const id = parseInt(name),
        stem = path.basename(name, '.glb');
      if (pick.length && !pick.includes(id)) continue;
      const files = motion ? [] : [path.join(root, 'models', name)];
      for (const kind of motion ? ['motion'] : ['actors', 'forms', 'views']) {
        const folder = path.join(root, 'models', kind, stem);
        if (fs.existsSync(folder))
          for (const file of fs.readdirSync(folder).sort())
            if (file.endsWith('.glb')) files.push(path.join(folder, file));
      }
      const p = await browser.newPage({ offline: true });
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      p.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text());
      });
      await p.setContent('<input type="file" multiple>');
      await p.addScriptTag({ content: js.outputFiles[0].text });
      await p.setInputFiles('input', files);
      for (const [i, file] of files.entries()) {
        const doc = glb(fs.readFileSync(file));
        const { jpg, ...metrics } = await p.evaluate(
          ([i, motion, single]) => window.inspect(document.querySelector('input').files[i], single, motion),
          [i, motion, !!doc.scenes[0].extras.subject],
        );
        if (motion) {
          // Some viewers estimate initial framing by summing the AABBs of
          // all relative targets. An embedded camera alone can hide a bad fit.
          if (doc.meshes.some((m) => m.weights?.length)) {
            const diameter = 2 * doc.scenes[0].extras.bounds.radius;
            const fit = Math.hypot(...metrics.dims) / diameter;
            maxFit = Math.max(maxFit, fit);
            assert(fit < 1.85, 'Inflated morph bounds: ' + path.basename(file) + ' ' + fit);
          }
          peak = Math.max(peak, metrics.motion.peak);
          peakFlex = Math.max(peakFlex, metrics.motion.peakMorph);
          poses += metrics.motion.samples;
          minCover = Math.min(minCover, metrics.motion.covered);
        }
        const tag = (motion ? 'clipImport' : 'import') + id + (i ? '-' + i : '');
        fs.writeFileSync(path.join(results, tag + '.jpg'), Buffer.from(jpg, 'base64'));
        if (!i) console.log(name, JSON.stringify(metrics));
        assert.deepEqual(errors, []);
        assert.equal(metrics.status, 0);
        assert.ok(metrics.coverage > (motion ? 0.009 : i ? 0.012 : 0.05), file + ' ' + metrics.coverage);
        if (i) minCover = Math.min(minCover, metrics.coverage);
        let triangles = 0;
        for (const n of doc.nodes)
          if (n.mesh != null)
            for (const a of doc.meshes[n.mesh].primitives) triangles += doc.accessors[a.indices].count / 3;
        assert.equal(metrics.faces, triangles);
        count++;
      }
      await p.evaluate(() => window.finish());
      await p.close();
      console.log(stem, files.length, 'assets imported');
    }
    if (!pick.length)
      assert.equal(count, motion ? require('./inventory.cjs').clips : require('./inventory.cjs').stills);
    console.log({ count, minCover, poses, peak, peakFlex, maxFit });
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
