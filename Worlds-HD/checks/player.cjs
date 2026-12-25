// Real offline downloads, static edits ↔ action playback, cancellation and
// constrained screen sizes. No sibling assets or HTTP server are available.
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { files } = require('./actions.cjs');
const { glb } = require('./models.cjs');
const { root, results } = require('./frames.cjs');
const ids = Object.keys(require('../src/catalog.json'));
async function main() {
  const fast = process.argv.includes('--fast');
  const subset = process.argv.slice(2).map(Number).filter(Boolean);
  const out = fs.mkdtempSync(path.join(results, 'motion-page-'));
  const entry = path.join(out, 'index.html');
  fs.copyFileSync(path.join(root, 'index.html'), entry);
  const base = pathToFileURL(entry).href;
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-gpu', '--ignore-gpu-blocklist'],
  });
  try {
    const errors = [];
    const p = await browser.newPage({ offline: true, acceptDownloads: true, viewport: { width: 1280, height: 720 } });
    p.on('pageerror', (err) => errors.push(err.message));
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push('Remote request');
    });
    p.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    const q = (id) => p.locator('#' + id);
    const click = (id) => q(id).click({ timeout: 8000 });
    const settle = () => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    // Compare the actual framebuffer. A locator screenshot additionally
    // bakes in the page's entrance opacity and any overlapping controls.
    const bitmap = async () =>
      Buffer.from(
        await p.evaluate(() => document.querySelector('#benchCanvas canvas').toDataURL().split(',')[1]),
        'base64',
      );
    const ready = async (animated, name) => {
      await p
        .waitForFunction(
          ([motion, label]) => {
            const el = (s) => document.getElementById(s);
            return (
              !el('assetDownload').disabled &&
              el('bench').classList.contains('animated') === motion &&
              (!label || el('assetName').textContent === label) &&
              (!motion || !el('clipLine').disabled)
            );
          },
          [animated, name],
          { timeout: 36000 },
        )
        .catch(async (e) => {
          console.log(
            'Desk failed',
            p.url(),
            await q('assetLoading').textContent(),
            await q('status').textContent(),
            errors,
          );
          throw e;
        });
      await settle();
      assert.deepEqual(errors, []);
      assert.equal(
        await p.evaluate(() => document.querySelector('#benchCanvas canvas').getContext('webgl2').getError()),
        0,
      );
    };
    const download = async (expected) => {
      const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 17000 }), click('assetDownload')]);
      assert.equal(dl.suggestedFilename(), path.basename(expected));
      const data = fs.readFileSync(await dl.path());
      await dl.delete();
      const original = fs.readFileSync(expected);
      if (!data.equals(original)) {
        fs.writeFileSync(path.join(results, 'different-' + path.basename(expected)), data);
        const message =
          'Browser export mismatch ' + path.basename(expected) + ' ' + data.length + ' / ' + original.length;
        console.error(message);
        mismatches.push(message);
      }
      return data;
    };
    async function seek(k) {
      const t = await p.evaluate((k) => {
        const r = document.getElementById('clipLine');
        r.value = Number(r.max) * k;
        r.dispatchEvent(new Event('input'));
        return r.value;
      }, k);
      await settle();
      assert.equal(await q('clipLine').inputValue(), t, 'Scrub did not pause');
      return +t;
    }
    async function checkLayout() {
      const bounds = await p.evaluate(() => {
        const list = [
          'stillMode',
          'motionMode',
          'clipToggle',
          'clipLine',
          'clipRestart',
          'clipRate',
          'assetDownload',
          'assetRole',
          'assetScene',
          'followAsset',
        ];
        const failures = [];
        for (const id of list) {
          const el = document.getElementById(id),
            b = el.getBoundingClientRect();
          if (
            b.width < 30 ||
            b.height < 14 ||
            b.left < 0 ||
            b.right > innerWidth + 1 ||
            b.top < 0 ||
            b.bottom > innerHeight + 1 ||
            !el.contains(document.elementFromPoint(b.x + b.width * 0.5, b.y + b.height * 0.5))
          )
            failures.push([id, b.toJSON()]);
        }
        for (const s of ['.benchSettings', '.benchBar', '.benchBody', '#playback']) {
          const e = document.querySelector(s);
          if (e.scrollWidth > e.clientWidth + 1) failures.push([s, e.scrollWidth, e.clientWidth]);
        }
        return failures;
      });
      assert.deepEqual(bounds, [], JSON.stringify(p.viewportSize()) + ' ' + JSON.stringify(bounds));
    }
    await p.goto(base + '#models/rally/1');
    await ready(false);
    const joint = q('jointAxes').locator('input[type=range]').first();
    await q('assetParts').selectOption({ index: 5 });
    await joint.fill('36');
    await click('motionMode');
    await ready(true);
    assert.equal(p.url().split('#')[1], 'models/rally/1/0/motion');
    await seek(0.37);
    const one = await bitmap();
    await seek(0.6);
    const two = await bitmap();
    assert(!one.equals(two), 'Motion is frozen');
    await seek(0.37);
    assert(one.equals(await bitmap()), 'Different paths to same pose');
    await q('clipRate').selectOption('.25');
    const time = await seek(0.21);
    await click('clipToggle');
    await p.waitForFunction((t) => Number(document.getElementById('clipLine').value) > t + 0.04, time);
    await click('clipToggle');
    const paused = await q('clipLine').inputValue();
    await settle();
    assert.equal(await q('clipLine').inputValue(), paused);
    await q('clipRate').selectOption('1.5');
    await seek(0.997);
    await click('clipToggle');
    await p.waitForFunction(() => document.getElementById('clipToggle').textContent.includes('重播'));
    await click('clipRestart');
    await p.waitForFunction(() => +document.getElementById('clipLine').value < 1);
    await seek(0.5);
    for (const [width, height] of [
      [1280, 720],
      [1024, 620],
      [844, 390],
      [667, 375],
      [568, 320],
      [390, 844],
      [360, 712],
      [320, 642],
    ]) {
      await p.setViewportSize({ width, height });
      await settle();
      await checkLayout();
    }
    await p.setViewportSize({ width: 1160, height: 760 });
    await settle();
    await click('stillMode');
    await ready(false);
    assert.equal(await joint.inputValue(), '36', 'Pose lost on motion return');
    await click('poseUndo');
    assert.equal(await joint.inputValue(), '0');
    // Cancel the heaviest build twice by selecting another role and a different scene.
    await q('assetScene').selectOption('1');
    await ready(false, '宇宙大帝');
    await p.locator('[data-form="1"]').click();
    await ready(false);
    await click('motionMode');
    await q('assetRole').selectOption('1');
    await ready(true, '前哨巡航机 · 蓝');
    await q('assetRole').selectOption('0');
    await q('assetScene').selectOption('5');
    await ready(true, '旅行者 · 澄01');
    assert.equal(p.url().split('#')[1], 'models/citadel/1/0/motion');
    await click('deskBack');
    await p.waitForSelector('#bench', { state: 'hidden' });
    console.log('Play, scrub, speed, replay, layout, edits and interrupted loads passed');
    let tested = 0;
    const mismatches = [];
    const sets = subset.length ? subset : require('./inventory.cjs').ids;
    for (const id of sets) {
      const rows = files(id);
      let first = true;
      let current = -1;
      for (const { file, who, v, source } of rows) {
        if (
          fast &&
          who !== 0 &&
          !([1, 3].includes(id) && who === 3) &&
          !(id === 6 && who === 67) &&
          !([4, 5].includes(id) && who === 1)
        )
          continue;
        const label = glb(fs.readFileSync(source)).scenes[0].extras.subject;
        if (first) {
          await p.goto('about:blank');
          await p.goto(base + '#models/' + ids[id - 1] + '/' + (who + 1) + '/' + v + '/motion');
        } else {
          if (current !== who) {
            await q('assetRole').selectOption(String(who));
          }
          if (v) await p.locator('[data-form="1"]').click();
        }
        await ready(true, label);
        assert.equal(p.url().split('#')[1], 'models/' + ids[id - 1] + '/' + (who + 1) + '/' + v + '/motion');
        if (first || (v && who === 0) || (id === 4 && who === 1) || (id === 5 && who === 1)) {
          await seek(0.619);
          const a = await bitmap();
          await seek(0.242);
          assert(!a.equals(await bitmap()), 'No motion in ' + file);
          await seek(0.619);
          assert(a.equals(await bitmap()), 'Non-repeatable ' + file);
        }
        await download(file);
        current = who;
        first = false;
        tested++;
      }
      console.log(ids[id - 1], tested, 'action GLBs checked,', mismatches.length, 'mismatches');
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(mismatches, []);
    if (!subset.length && !fast) assert.equal(tested, require('./inventory.cjs').clips);
  } finally {
    await browser.close();
    fs.unlinkSync(entry);
    fs.rmdirSync(out);
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
