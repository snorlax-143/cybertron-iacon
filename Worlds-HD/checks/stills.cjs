// QA stills live under qa/ only. The gallery uses actual WebGL screenshots.
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const { use, save, results } = require('./frames.cjs');
const { moments } = require('../src/export.cjs');
const catalog = Object.values(require('../src/catalog.json'));
async function inspect(i) {
  const entry = catalog[i - 1];
  const poses = [
    ...entry.frames.map((f, j) => [f, 'pose' + i + '-' + (j + 1)]),
    [{ t: 0, shot: 0 }, 'start' + i],
    [{ t: moments[i], shot: 0 }, 'normal' + i],
  ];
  await use(i, async (p, src) => {
    const expected = await p.evaluate(() => diorama.state().roles.length);
    const metrics = [];
    for (const [f, name] of poses) {
      const [, state] = await save(p, f.t, f.shot, 1152, 648, path.join(results, name + '.jpg'), f.pose);
      assert.ok(state.cam.eye.every(Number.isFinite) && state.cam.target.every(Number.isFinite));
      metrics.push([name, state.age, state.effects.visible, state.objects]);
    }
    fs.writeFileSync(path.join(results, 'poses' + i + '.json'), JSON.stringify(metrics));
    console.log(path.basename(src), poses.length, 'views', expected, 'subjects');
  });
}
async function cover(i) {
  const settings = catalog[i - 1].covers;
  assert(settings, 'No covers for scene ' + i);
  await use(i, async (p) => {
    for (const [index, f] of settings.entries()) {
      const frame = typeof f === 'number' ? catalog[i - 1].frames[f - 1] : f;
      const [stats, state] = await save(
        p,
        frame.t,
        frame.shot,
        2304,
        1296,
        path.join(results, 'cover' + i + '-' + index + '.png'),
        frame.pose || null,
        true,
      );
      console.log('cover', i, index, stats[0], state.age);
    }
  });
}
(async () => {
  const args = process.argv.slice(2),
    ids = args.map(Number).filter(Boolean);
  for (const i of ids.length ? ids : require('./inventory.cjs').ids) await (args.includes('--covers') ? cover : inspect)(i);
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
