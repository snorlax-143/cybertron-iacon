// Copy JUST index.html to an empty subdirectory. All routes and downloads
// must work in an offline Chrome session without a server or sibling files.
const fs = require('node:fs'),
  path = require('node:path'),
  { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { root, results, find } = require('./frames.cjs');
const { glb } = require('./models.cjs');
const catalog = Object.values(require('../src/catalog.json'));
let base;
async function same(p, link, file) {
  const download = p.waitForEvent('download', { timeout: 80000 });
  await link.click();
  const result = await download;
  assert.equal(result.suggestedFilename(), path.basename(file));
  const raw = fs.readFileSync(await result.path()),
    ref = fs.readFileSync(file);
  if (!raw.equals(ref)) {
    console.warn('different bytes', file, raw.length, ref.length);
    if (file.endsWith('.glb')) {
      const d = glb(raw),
        r = glb(ref);
      let diff = 0,
        first = -1;
      for (let j = 0; j < Math.min(raw.length, ref.length); j++)
        if (raw[j] !== ref[j]) {
          diff++;
          if (first < 0) first = j;
        }
      console.log({ diff, first, primitives: d.meshes.length, old: r.meshes.length });
      assert.equal(d.scenes[0].name, r.scenes[0].name);
    }
    throw Error('Different download ' + file);
  }
}
async function checkLibrary(p) {
  await p.goto(base);
  const cards = p.locator('article');
  assert.equal(await cards.count(), catalog.length);
  for (const [width, height] of [
    [1920, 1080],
    [1440, 900],
    [1366, 768],
    [1280, 720],
    [1024, 768],
    [844, 390],
    [768, 1024],
    [680, 567],
    [390, 844],
    [360, 782],
    [320, 642],
  ]) {
    await p.setViewportSize({ width, height });
    const [w, h, bottom, overlap] = await p.evaluate(async () => {
      await Promise.all(Array.from(document.images, (i) => i.decode()));
      const right = document.querySelector('article:last-child .bottom').getBoundingClientRect().bottom;
      let clipped = [];
      for (const button of document.querySelectorAll('#library button,#library a')) {
        const r = button.getBoundingClientRect();
        if (!r.width || r.left < -1 || r.right > innerWidth + 1 || button.scrollWidth > r.width + 3)
          clipped.push(button.textContent.slice(0, 31));
      }
      return [document.body.scrollWidth, document.body.scrollHeight, Math.round(right), clipped];
    });
    console.log('screen', width, height, 'contents', w, h, bottom);
    assert(w <= width && overlap.length === 0, 'Overflow ' + width + ' ' + JSON.stringify(overlap));
    if (width >= 1200) assert(bottom <= height + 1, 'Controls below fold at ' + width);
    if ([1280, 1440, 390, 320].includes(width))
      await p.screenshot({ path: path.join(results, 'shelf' + width + '.jpg'), quality: 94 });
  }
  await p.setViewportSize({ width: 1280, height: 720 });
  await p.locator('#prompts').click();
  for (let j = 0; j < catalog.length; j++) {
    await p.selectOption('#promptTab', String(j));
    const words = await p.locator('#brief').textContent();
    assert.ok(words.includes('GLB') && words.includes('跟随') && words.length > 750);
  }
  await same(p, p.locator('#all'), path.join(root, 'PROMPTS.md'));
  await p.keyboard.press('Escape');
  await p.locator('#help').click();
  assert.ok(await p.locator('#instructions').isVisible());
  await p.locator('.close').click();
  for (let i = 1; i <= catalog.length; i++) {
    const card = cards.nth(i - 1);
    await same(p, card.locator('.web'), find(i));
    await same(p, card.locator('.model'), path.join(root, 'models', path.basename(find(i), '.html') + '.glb'));
    console.log(i, 'HTML + GLB byte-identical');
  }
}
async function open(p, i, mode, action = false, mobile = false) {
  const click = (a) => (mobile ? a.tap() : a.click());
  await click(p.locator('[data-view="' + mode + '"]'));
  await click(
    p
      .locator('article')
      .nth(i - 1)
      .locator(action ? '.trigger' : '.visit'),
  );
  await p.waitForSelector('#stageHost.ready iframe', { timeout: 90000 });
  const frame = await p
    .locator('iframe')
    .elementHandle()
    .then((h) => h.contentFrame());
  const [s, issue] = await frame.evaluate(() => [
    window.diorama?.state(),
    document.getElementById('issue')?.textContent,
  ]);
  assert.ok(s, issue);
  assert.equal(s.mode, mode);
  assert.equal(s.roles.length, catalog[i - 1].roles);
  if (action) assert(s.actionAt >= 0, 'Did not fire');
  if (mode === 'follow') assert(s.subject >= 0 && s.subject < s.roles.length);
  if (mode === 'drone') assert(!!s.pilot);
  if (mobile || i === 6)
    await p.screenshot({ path: path.join(results, 'entry' + i + mode + (mobile ? 'P' : '') + '.jpg'), quality: 93 });
  const issues = await frame.evaluate(() => {
    const bad = [];
    for (const b of document.querySelectorAll('button,select')) {
      const r = b.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const x = r.x + r.width / 2,
        y = r.y + r.height / 2;
      if (!b.contains(document.elementFromPoint(x, y))) bad.push(b.id || b.title || b.textContent);
    }
    return bad;
  });
  assert.deepEqual(issues, []);
  await click(frame.locator('#return'));
  await p.waitForSelector('iframe', { state: 'detached', timeout: 10000 });
  await p.waitForURL(base, { timeout: 10000 });
  console.log(i, mode, action ? 'action' : 'visit', mobile ? 'touch' : 'desktop', 'OK');
}
async function main() {
  const dir = fs.mkdtempSync(path.join(results, 'single-'));
  const copy = path.join(dir, '独立入口.html');
  fs.copyFileSync(path.join(root, 'index.html'), copy);
  base = pathToFileURL(copy).href;
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-gpu', '--ignore-gpu-blocklist'],
  });
  try {
    const errors = [],
      http = [];
    async function get(options) {
      const p = await browser.newPage({ offline: true, acceptDownloads: true, ...options });
      p.on('pageerror', (e) => {
        errors.push(e.message);
        console.error(e.message);
      });
      p.on('request', (r) => {
        if (/^https?:/.test(r.url())) http.push(r.url());
      });
      p.setDefaultTimeout(15000);
      p.setDefaultNavigationTimeout(90000);
      await p.goto(base);
      return p;
    }
    const p = await get({ viewport: { width: 1280, height: 720 } });
    if (!process.argv.includes('--navigation')) await checkLibrary(p);
    if (!process.argv.includes('--files')) {
      for (let i = 1; i <= catalog.length; i++) await open(p, i, ['overview', 'follow', 'drone'][(i - 1) % 3], i > 3);
      const small = await get({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
      for (let i = catalog.length; i >= 4; i--)
        await open(small, i, ['follow', 'drone', 'overview'][(i - 4) % 3], false, true);
      await small.close();
      await p.goto(base + '#citadel/follow');
      await p.reload();
      await p.waitForSelector('#stageHost.ready iframe', { timeout: 90000 });
      await p.frameLocator('iframe').locator('#return').click();
      await p.waitForURL(base);
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(http, []);
    console.log('Self-contained gallery passed, no network');
  } finally {
    await browser.close();
    fs.unlinkSync(copy);
    fs.rmdirSync(dir);
  }
}
module.exports = { same };
if (require.main === module)
  main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
