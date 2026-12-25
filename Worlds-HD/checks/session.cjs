// Cross the actual file-only scene / pose editor boundary. Do not synthesize
// any pose data in this test. A direct in-scene export is our reference.
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright'),
  { validateBytes } = require('gltf-validator');
const { glb } = require('./models.cjs');
const { root, results } = require('./frames.cjs');
const ids = Object.keys(require('../src/catalog.json'));
const base = pathToFileURL(path.join(root, 'index.html')).href;
const sizes = [
  [1280, 760],
  [1152, 708],
  [1010, 670],
  [390, 844],
  [320, 668],
  [844, 390],
  [375, 812],
  [734, 375],
];
const queue = process.argv.slice(2).map(Number);
async function download(p, b) {
  const [d] = await Promise.all([p.waitForEvent('download'), b()]);
  const buf = fs.readFileSync(await d.path());
  await d.delete();
  return buf;
}
// Button centers can all register clicks while a whole strip still obscures
// the face. Reserve the upper center of short landscapes for the subject.
async function shortScreens(p, frame) {
  const check = () =>
    frame.evaluate(() => {
      const region = document.querySelector('#roleStrip').getBoundingClientRect();
      const cleared = !region.width || region.right < innerWidth * 0.395 || region.bottom < innerHeight * 0.22;
      const bad = [];
      for (const button of document.querySelectorAll('#HUD button, #subjects')) {
        const { left, top, right, bottom, width, height } = button.getBoundingClientRect();
        if (!width || !height) continue;
        if (
          left < -0.1 ||
          top < -0.1 ||
          right > innerWidth + 0.1 ||
          bottom > innerHeight + 0.1 ||
          !button.contains(document.elementFromPoint(left + width / 2, top + height / 2))
        )
          bad.push(button.id || button.textContent);
      }
      return { bad, cleared };
    });
  const cycle = async () =>
    frame.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const hidden = await frame.addStyleTag({
    content: '#roleStrip{top:107px!important;left:50%!important;transform:translateX(-50%)!important}',
  });
  assert.equal((await check()).cleared, false, 'Old overlap not detected');
  await hidden.evaluate((n) => n.remove());
  let count = 0;
  for (const id of ['follow', 'overview', 'drone']) {
    if (id !== 'follow') await frame.locator('#' + id).tap();
    for (const [width, height] of [
      [552, 320],
      [568, 320],
      [615, 350],
      [622, 372],
      [640, 360],
      [667, 375],
      [716, 408],
      [749, 402],
      [768, 510],
      [844, 390],
      [905, 554],
      [1024, 576],
      [1130, 638],
    ]) {
      await p.setViewportSize({ width, height });
      await cycle();
      const result = await check();
      assert(result.cleared && !result.bad.length, JSON.stringify({ id, width, height, ...result }));
      count++;
    }
  }
  await p.setViewportSize({ width: 844, height: 390 });
  await cycle();
  console.log(count, 'short landscape controls checked');
}
async function check(browser, n) {
  const alternate = n < 0;
  n = Math.abs(n);
  const i = n - 1,
    role = alternate ? [12, 1][i] : [2, 1, 6, 2, 25, 68, 3, 6][i],
    touch = i >= 3 || alternate;
  const [width, height] = alternate ? [320, 679] : sizes[i];
  const p = await browser.newPage({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: touch,
    offline: true,
    acceptDownloads: true,
  });
  const errors = [];
  p.setDefaultTimeout(12000);
  p.on('pageerror', (e) => {
    console.error(e.message);
    errors.push(e.message);
  });
  p.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url());
  });
  const fire = (b) => (touch ? b.tap() : b.click());
  const b = (id) => p.locator('#' + id);
  const url = base + '#models/' + ids[i] + '/' + role + (alternate ? '/1' : '');
  await p.goto(url);
  await p.waitForSelector('#followAsset:enabled');
  const name = await b('assetName').textContent();
  if (alternate) {
    assert.equal(await p.locator('[data-form="1"]').getAttribute('aria-pressed'), 'true');
    const box = await b('assetForms').boundingBox(),
      tools = await b('assetHome').boundingBox();
    assert(box.x + box.width < tools.x, 'Controls overlap');
    await p.screenshot({ path: path.join(results, 'formsP' + n + '.jpg'), type: 'jpeg', quality: 94 });
  }
  if (touch) {
    const touchArea = b('benchCanvas').locator('canvas'),
      rect = await touchArea.boundingBox();
    const cdp = await p.context().newCDPSession(p);
    const send = (type, span) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: span
          ? [-1, 1].map((d) => ({ id: d + 2, x: rect.x + rect.width / 2 + d * span, y: rect.y + rect.height * 0.53 }))
          : [],
      });
    const first = await touchArea.screenshot();
    await send('touchStart', 31);
    await send('touchMove', 42);
    await send('touchMove', 60);
    await send('touchEnd', 0);
    assert(!first.equals(await touchArea.screenshot()), 'Pinch had no effect');
    assert.equal(await b('assetParts').inputValue(), '0', 'Pinch selected part');
    await cdp.detach();
  }
  await fire(b('followAsset'));
  await p.waitForSelector('#stageHost.ready iframe', { timeout: 90000 });
  const frame = await p
    .locator('iframe')
    .elementHandle()
    .then((h) => h.contentFrame());
  const q = (id) => frame.locator('#' + id);
  const state = () => frame.evaluate(() => window.diorama.state());
  let s = await state();
  assert.equal(s.mode, 'follow');
  assert.equal(s.subject, role - 1, 'Wrong subject');
  assert.equal(s.roles[s.subject], name);
  await fire(q('pause'));
  s = await state();
  assert(!s.playing);
  const overlaps = await frame.evaluate(() => {
    const a = ['subjects', 'swap', 'solo', 'editActor'].map((id) => document.getElementById(id));
    const failed = [];
    for (const e of a) {
      const r = e.getBoundingClientRect();
      if (
        !r.width ||
        r.width < 28 ||
        r.left < 0 ||
        r.right > innerWidth + 1 ||
        !e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
      )
        failed.push([e.id, r.x, r.width]);
    }
    return failed;
  });
  assert.deepEqual(overlaps, []);
  await p.screenshot({ path: path.join(results, 'live' + n + '.jpg'), type: 'jpeg', quality: 93 });
  const reference = await download(p, () => fire(q('solo')));
  const raw = glb(reference);
  if (n <= 2) {
    const moving = raw.nodes.filter((a) => a.extras?.worldsJoint);
    assert.equal(
      moving.some((a) => a.name === '头部'),
      !alternate,
      'Wrong starting form in follow',
    );
  }
  const here = raw.scenes[0].extras;
  assert.equal(here.subject, name);
  assert.equal(here.seconds, s.age);
  const openPose = async () => {
    if (touch) await fire(q('editActor'));
    else await p.keyboard.press('m');
    await p.waitForSelector('#bench.frozen #assetDownload:enabled');
    assert.equal(await b('assetName').textContent(), name);
    assert(!(await b('assetScene').isVisible()) && !(await b('assetRole').isVisible()));
    assert((await b('assetIndex').textContent()).includes('定格'));
  };
  await openPose();
  const saved = await download(p, () => fire(b('assetDownload')));
  assert(saved.equals(reference), 'Changing view rewrote the model');
  await b('assetParts').selectOption({ index: 1 });
  await p.locator('#jointAxes [type=range]').nth(1).fill('29');
  const edited = await download(p, () => fire(b('assetDownload')));
  const after = glb(edited);
  assert(after.scenes[0].extras.posed && !saved.equals(edited));
  assert.equal(after.nodes.filter((n) => n.extras?.worldsJoint && n.rotation).length, 1);
  const { issues } = await validateBytes(edited, { maxIssues: 5 });
  assert.equal(issues.numErrors + issues.numWarnings, 0);
  assert.equal((await state()).age, s.age);
  await p.screenshot({ path: path.join(results, 'freeze' + n + '.jpg'), type: 'jpeg', quality: 93 });
  if (n % 3 === 1) await p.keyboard.press('Escape');
  else if (n % 3 === 2) await p.goBack();
  else await fire(b('deskBack'));
  await b('bench').waitFor({ state: 'hidden' });
  const resumed = await state();
  assert.equal(resumed.age, s.age);
  assert.equal(resumed.playing, false);
  assert.equal(resumed.subject, s.subject);
  assert.deepEqual(resumed.cam, s.cam);
  assert(reference.equals(await download(p, () => fire(q('solo')))), 'Live figure changed by editing its copy');
  await fire(q('pause'));
  await frame.waitForFunction((t) => window.diorama.state().age > t, s.age);
  await openPose();
  const frozen = await state();
  assert(frozen.playing);
  await b('assetGap').fill('56');
  await p.screenshot({ type: 'jpeg', quality: 85 });
  assert.equal((await state()).age, frozen.age, 'Frozen character advanced');
  await fire(b('deskBack'));
  await b('bench').waitFor({ state: 'hidden' });
  await frame.waitForFunction((t) => window.diorama.state().age > t, frozen.age);
  if (n === 6) await shortScreens(p, frame);
  await fire(q('return'));
  await p.waitForURL(url);
  await p.waitForSelector('#followAsset:enabled');
  assert.equal(await b('assetName').textContent(), name);
  assert.equal(await b('poseReset').isDisabled(), true);
  assert.deepEqual(errors, []);
  await p.close();
  console.log(
    n,
    name,
    width,
    height,
    alternate ? 'alternate' : 'default',
    'follow / pause / pose / GLB / back / resume passed',
  );
}
(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-gpu', '--ignore-gpu-blocklist'],
  });
  try {
    for (const i of queue.length ? queue : [...require('./inventory.cjs').ids, -1, -2]) await check(browser, i);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
