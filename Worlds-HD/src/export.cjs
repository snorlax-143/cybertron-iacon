// Deterministic model snapshots use the same geometry builder as the pages.
// Run python src/build.py first. Node.js 20+ only, no package dependencies.
const fs = require('node:fs'),
  path = require('node:path');
const { readPage } = require('../checks/finite.cjs');
const out = path.resolve(__dirname, '../models');
const moments = [0, 3.78, 33.484, 2.116, 3.15, 18.76, 9.376, 34.525, 16.867];
function buildModel(t, shot, who, batchAll, preview = null) {
  tour = shot < 0;
  buildingModel = true;
  enableVolume = false;
  seed = 0x645926;
  batch = fixed;
  scene.make();
  seed = 712365;
  scene.reset?.();
  if (!tour) scene.select?.(shot, 0);
  if (preview?.layer !== undefined) {
    const k = preview.layer;
    if (tour || !scene.layers || !Number.isInteger(k) || k < 0 || k >= scene.layers.names.length)
      throw Error('Unsupported deck selection');
    scene.layers.set(k, true);
  }
  if (scene.step) {
    for (let n = 1; n <= Math.round(t * 60); n++) {
      age += 1 / 60;
      scene.step(age, 1 / 60);
    }
  } else age = t;
  function draw() {
    seed = 0x695ac3;
    batch = live;
    live.clear();
    particles.length = bulbs.length = volume.count = 0;
    rayWorld.reset();
    const cam = preview && tour ? scene.tour(age) : who == null ? scene.overview(age) : scene.track(who, age);
    scene.frame(age, cam);
    return cam;
  }
  const c = draw();
  if (batchAll)
    return {
      actors: scene.roles.slice(),
      id: META.name,
      forms: scene.roles.map((_, i) => scene.forms?.(i) ?? []),
      get(i, variant = 0) {
        if (!Number.isInteger(i) || i < 0 || i >= scene.roles.length) throw Error('Unknown subject');
        const form = this.forms[i][variant];
        if (!form && variant !== 0) throw Error('Unknown form');
        if (!form && scene.forms && age !== t) {
          age = t;
          draw();
        }
        if (form) {
          if (scene.step) throw Error('Alternate forms require a time-sampled rig');
          if (age !== form.t) {
            age = form.t;
            draw();
          }
          // No unfolded limbs may leak into an archived vehicle or vice versa.
          if (scene.latch(i, age) !== form.latch) throw Error('Incomplete ' + form.name + ' for ' + scene.roles[i]);
        }
        return assembleModel(scene.track(i, age), age, 'follow', scene.roles[i], true);
      },
    };
  return who == null
    ? assembleModel(preview ? c : (scene.archiveCam?.(age) ?? c), age, preview && tour ? 'tour' : 'overview')
    : assembleModel(c, age, 'follow', scene.roles[who]);
}
const prefix = "let tour=false,shot=0,age=0,low=false,free=null,chapter='',eventAt=-1000,interest=null;";
function make(i, t = moments[i], shot = -1, who = null, batchAll = false, preview = null) {
  const js = readPage(i);
  if (!Number.isFinite(t) || t < 0 || t > 46) throw Error('0 ≤ time ≤ 46');
  return new Function(
    't',
    'id',
    'who',
    'all',
    'preview',
    prefix + js + ';return (' + buildModel.toString() + ')(t,id,who,all,preview)',
  )(t, shot, who, batchAll, preview);
}
// A fresh closure keeps the clip sampler away from the static model builder.
const actionSource = () => fs.readFileSync(path.join(__dirname, 'action.js'), 'utf8').replaceAll('\r\n', '\n');
function actionFactory(i) {
  return new Function(
    'who',
    'variant',
    'inspect',
    prefix + readPage(i) + '\n' + actionSource() + ';return buildAction(who,variant,null,inspect);',
  );
}
// Publish an individual binary only after it has been generated in full.
function deliver(file, bytes, check) {
  if (check) {
    if (!fs.readFileSync(file).equals(bytes)) throw Error('Unexpected model: ' + path.basename(file));
    return;
  }
  fs.writeFileSync(file + '.part', bytes);
  fs.renameSync(file + '.part', file);
}
async function main() {
  if (process.argv.includes('--browser')) {
    process.stdout.write(JSON.stringify({ moments, prefix, build: buildModel.toString(), motion: actionSource() }));
    return;
  }
  const motion = process.argv.includes('--motion');
  const all = motion || process.argv.includes('--actors');
  const check = process.argv.includes('--check');
  const views = process.argv.includes('--views');
  if (views && all) throw Error('Choose --views separately from --actors or --motion');
  const args = process.argv.slice(2).filter((k) => !['--actors', '--motion', '--check', '--views'].includes(k));
  const names = args.length ? args : moments.slice(1).map((_, i) => String(i + 1));
  if (!check) fs.mkdirSync(out, { recursive: true });
  for (const key of names) {
    const [i, t, s] = key.split(':').map(Number);
    if (views) {
      const catalog = Object.values(require('./catalog.json'));
      if (!catalog[i - 1] || key !== String(i)) throw Error('Pass the scene number for --views');
      const presets = catalog[i - 1].views || [];
      for (const [j, entry] of presets.entries()) {
        if (
          !entry.file?.startsWith(String(j + 1).padStart(2, '0') + '-') ||
          !/^\d{2}-[\p{L}\d]+$/u.test(entry.file) ||
          ![-1, 0].includes(entry.shot)
        )
          throw Error('Invalid view file or camera');
        const { binary, report } = make(i, entry.t, entry.shot, null, false, entry);
        const folder = path.join(out, 'views', report.name);
        if (!check) fs.mkdirSync(folder, { recursive: true });
        deliver(path.join(folder, entry.file + '.glb'), new Uint8Array(await binary.arrayBuffer()), check);
        console.log(report.name, entry.file, report.triangles, 'triangles', report.bytes, 'bytes');
      }
      continue;
    }
    if (all) {
      if (motion && (t != null || s != null))
        throw Error('Actions have their own timeline. Pass a scene number only.');
      const group = make(i, t, s, null, true);
      const sample = motion ? actionFactory(i) : null;
      const dir = path.join(out, motion ? 'motion' : 'actors', group.id);
      if (!check) fs.mkdirSync(dir, { recursive: true });
      const alt = motion ? dir : path.join(out, 'forms', group.id);
      let others = 0;
      for (const [index, name] of group.actors.entries()) {
        const variants = group.forms[index];
        for (let v = 0; v < Math.max(1, variants.length); v++) {
          const data = motion ? sample(index, v, null) : group.get(index, v);
          if (motion && data.report.subject !== name) throw Error('Action does not match ' + name);
          if (v) {
            if (!check) fs.mkdirSync(alt, { recursive: true });
            others++;
          }
          const file = path.join(
            v ? alt : dir,
            ('0' + (index + 1)).slice(-2) +
              '-' +
              name +
              (v ? '-' + variants[v].name : '') +
              (motion ? '-动作' : '') +
              '.glb',
          );
          deliver(file, new Uint8Array(await data.binary.arrayBuffer()), check);
        }
      }
      console.log(group.id, group.actors.length, motion ? 'actions' : 'actors', others, 'alternate forms');
      continue;
    }
    const { binary, report } = make(i, t, s);
    const bytes = new Uint8Array(await binary.arrayBuffer());
    if (report.bytes !== bytes.length || !report.vertices || !report.parts) throw Error('Empty model');
    const file = path.join(out, report.name + '.glb');
    deliver(file, bytes, check);
    console.log(JSON.stringify(report));
  }
}
if (require.main === module)
  main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
module.exports = { make, moments, actionFactory };
