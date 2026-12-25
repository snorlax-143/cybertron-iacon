const fs = require('fs'),
  assert = require('assert/strict'),
  path = require('path'),
  { pathToFileURL } = require('url'),
  { chromium } = require('playwright');
const root = path.resolve(__dirname, '..'),
  fileList = () =>
    fs
      .readdirSync(path.join(root, 'build'))
      .filter((x) => /^\d\d-.*html$/.test(x))
      .sort();
const find = (i) =>
  path.join(
    root,
    'build',
    fileList().find((x) => +x.split('-')[0] === Number(i)),
  );
const results = path.join(root, 'qa');
fs.mkdirSync(results, { recursive: true });
// Only an initial file navigation timeout, with no script errors, can
// restart Chrome once. Never replay a test or retry a failed assertion.
async function use(i, fn, auto = false, opts = {}, transform) {
  const timedOut = await attempt(i, fn, auto, opts, transform, true);
  if (timedOut) {
    console.log('Navigation timed out on scene ' + i + '. Retrying once in a new browser.');
    await attempt(i, fn, auto, opts, transform, false);
  }
}
async function attempt(i, fn, auto, opts, transform, first) {
  let scratch;
  const b = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: [
      '--enable-gpu',
      '--ignore-gpu-blocklist',
      '--disable-dev-shm-usage',
      '--disable-background-timer-throttling',
    ],
  });
  try {
    const p = await b.newPage({
      viewport: { width: 1600, height: 900 },
      offline: true,
      acceptDownloads: true,
      ...opts,
    });
    const errs = [];
    p.on('pageerror', (e) => {
      errs.push(e.message);
      console.error(e);
    });
    p.on('console', (m) => {
      if (m.type() === 'error') console.error(m.text());
    });
    if (!auto)
      await p.addInitScript(() => {
        let q = [];
        window.requestAnimationFrame = (f) => q.push(f);
        window.tick = (n) => {
          for (let j = 0; j < n; j++) {
            const r = q;
            q = [];
            window.m = (window.m || 1000) + 1e3 / 60;
            r.forEach((f) => f(window.m));
          }
        };
      });
    const src = find(i);
    if (transform) {
      scratch = path.join(results, 'probe-' + i + '-' + process.pid + '.html');
      fs.writeFileSync(scratch, transform(fs.readFileSync(src, 'utf8')));
    }
    // Some drivers compile the full shader set on first use before 'load'.
    p.setDefaultNavigationTimeout(90000);
    try {
      await p.goto(pathToFileURL(scratch || src).href);
    } catch (e) {
      if (first && !errs.length && e.name === 'TimeoutError') return true;
      throw e;
    }
    const issue = () => p.evaluate(() => document.getElementById('issue')?.innerText);
    if (await issue()) throw Error(await issue());
    assert.ok(await p.evaluate(() => !!window.diorama));
    await fn(p, src);
    assert.deepEqual(errs, []);
    assert.equal(await issue(), '');
  } finally {
    await b.close();
    if (scratch && fs.existsSync(scratch)) fs.unlinkSync(scratch);
  }
}
async function save(p, t, s, w, h, out, pose = null, supersample = false) {
  const [info, jpg, st] = await p.evaluate(
    (a) => {
      let f = diorama.render(...a.slice(0, 4), a[5], a[6]),
        can = document.querySelector('canvas');
      return [f, can.toDataURL(a[4] ? 'image/png' : 'image/jpeg', 0.958).split(',')[1], diorama.state()];
    },
    [t, s, w, h, out.endsWith('.png'), pose, supersample],
  );
  assert.equal(info[2], 0);
  fs.writeFileSync(out, Buffer.from(jpg, 'base64'));
  return [info, st];
}
async function frames() {
  const i = +process.argv[2],
    w = +process.argv[3] || 1280,
    h = +process.argv[4] || 720,
    tasks = process.argv.slice(5),
    dst = path.join(root, 'qa');
  await use(i, async (p) => {
    const dev = await p.evaluate(() => {
      let g = document.querySelector('canvas').getContext('webgl2');
      return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
    });
    console.log(dev);
    for (let a of tasks) {
      let [t, s = '-1', name = 's' + i + '_' + a.replaceAll(':', '-')] = a.split(':'),
        [meta, st] = await save(p, +t, +s, w, h, path.join(dst, name + '.jpg'));
      console.log(name, meta, st.objects, st.triangles, st.fp);
    }
  });
}
module.exports = { use, find, save, root, results };
if (require.main === module)
  frames().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
