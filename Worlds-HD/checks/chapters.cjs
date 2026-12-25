// Test the companion in isolation. Check the public UI, not the worker in isolation:
// the route, selected preset, material overrides and pivots all affect the download.
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { root, results, find } = require('./frames.cjs');
const { same } = require('./studio.cjs');
const catalog = require('../src/catalog.json');
const chapters = ['earth', 'axiom'];
const cues = [
  ['tour', 'still/3', 'still/4', 'still/5', 'still/10'],
  ['tour', 'still/4', 'still/6', 'still/9', 'layer/2'],
];
async function layouts(p) {
  const sizes = [
    [320, 550],
    [360, 740],
    [375, 812],
    [384, 735],
    [390, 844],
    [430, 930],
    [461, 720],
    [640, 360],
    [660, 840],
    [694, 620],
    [768, 1024],
    [809, 600],
    [912, 512],
    [937, 690],
    [1024, 768],
    [1101, 725],
    [1120, 790],
    [1280, 720],
    [1366, 768],
    [1920, 1080],
  ];
  for (const [width, height] of sizes) {
    await p.setViewportSize({ width, height });
    const problems = await p.evaluate(async () => {
      await Promise.all([...document.images].map((im) => im.decode()));
      const bad = [];
      if (document.documentElement.scrollWidth > innerWidth) bad.push('document width');
      for (const selector of ['#library .mast', '#grid article:first-child', '#grid article:last-child']) {
        const panel = document.querySelector(selector),
          area = panel.getBoundingClientRect(),
          boxes = [];
        if (innerWidth >= 1200 && area.bottom > innerHeight + 1) bad.push(selector + ' below fold');
        for (const node of panel.querySelectorAll('button,a,select')) {
          const rect = node.getBoundingClientRect();
          if (!rect.width && node.classList.contains('trigger')) continue;
          const label = node.className || node.textContent.trim();
          if (
            rect.width < 20 ||
            rect.left < area.left - 1 ||
            rect.right > area.right + 1 ||
            node.scrollWidth > rect.width + 3
          )
            bad.push([label, rect.left, rect.width, node.scrollWidth, area.right]);
          for (const r of boxes)
            if (
              Math.min(rect.right, r.right) > Math.max(rect.left, r.left) + 1 &&
              Math.min(rect.bottom, r.bottom) > Math.max(rect.top, r.top) + 1
            )
              bad.push(label + ' overlap');
          boxes.push(rect);
        }
      }
      return bad;
    });
    assert.deepEqual(problems, [], width + ' × ' + height + ' ' + JSON.stringify(problems));
  }
  console.log('Chapter UI fits ' + sizes.length + ' layouts');
}
async function files(p) {
  await p.locator('#help').click();
  const instructions = await p.locator('#instructions').innerText();
  assert(instructions.includes('真理号') && instructions.includes('荒废地球') && !instructions.includes('赛博坦'));
  await p.keyboard.press('Escape');
  await p.locator('#prompts').click();
  assert.equal(await p.locator('#promptTab option').count(), 2);
  for (const i of [0, 1]) {
    await p.selectOption('#promptTab', String(i));
    const prompt = await p.locator('#brief').textContent();
    assert(
      prompt.includes('GLB') &&
        prompt.includes('伊娃') &&
        prompt.includes('甲板') &&
        !/赛博坦|机械行星|车手/.test(prompt),
      prompt.slice(0, 100),
    );
  }
  await same(p, p.locator('#all'), path.join(root, 'WALL-E-PROMPTS.md'));
  await p.keyboard.press('Escape');
  for (const [i, key] of chapters.entries()) {
    const card = p.locator('article').nth(i),
      html = find(i + 7),
      stem = path.basename(html, '.html'),
      list = catalog[key].views;
    await same(p, card.locator('.web'), html);
    const choice = card.locator('.modelMoment');
    assert.equal(await choice.locator('option').count(), 1 + list.length);
    await choice.focus();
    await p.keyboard.press('1');
    assert.equal(await p.locator('iframe').count(), 0, 'select keystroke opened a scene');
    for (let idx = -1; idx < list.length; idx++) {
      await choice.selectOption(idx < 0 ? '' : String(idx));
      const ref =
        idx < 0
          ? path.join(root, 'models', stem + '.glb')
          : path.join(root, 'models/views', stem, list[idx].file + '.glb');
      const text = await choice.locator('option:checked').textContent();
      assert((await card.locator('.model').getAttribute('aria-label')).includes(text));
      await same(p, card.locator('.model'), ref);
      assert(await choice.isEnabled());
    }
    console.log(key, 'standalone HTML and', 1 + list.length, 'GLBs match disk');
  }
}
async function moments(p, base, touch) {
  const click = async (n) => (touch ? n.tap() : n.click());
  let count = 0;
  for (const [i, key] of chapters.entries()) {
    const card = p.locator('article').nth(i),
      links = card.locator('nav.moments a');
    assert.equal(await links.count(), cues[i].length);
    for (const [j, cue] of cues[i].entries()) {
      if (touch && ![0, 4].includes(j)) continue;
      const a = links.nth(j);
      await click(a);
      await p.waitForURL(base + '#' + key + '/' + cue);
      await p.waitForSelector('#stageHost.ready iframe', { timeout: 90000 });
      const f = p.frameLocator('iframe');
      const s = await f.locator('body').evaluate(() => diorama.state());
      assert.equal(s.roles.length, catalog[key].roles);
      if (cue === 'tour') assert(s.tour);
      else if (cue.startsWith('layer')) assert.equal(s.layer, 2);
      else {
        const frame = catalog[key].frames[Number(cue.split('/')[1]) - 1];
        assert(Math.abs(s.age - frame.t) < 0.001, key + ' ' + frame.name + ' ' + s.age);
        assert.equal(s.playing, false);
      }
      await click(f.locator('#return'));
      await p.waitForSelector('iframe', { state: 'detached' });
      await p.waitForURL(base);
      assert(await a.evaluate((a) => document.activeElement === a));
      count++;
    }
  }
  console.log(count, touch ? 'touch' : 'desktop', 'chapter cues and returns');
}
async function actors(p, base) {
  let n = 0;
  for (const [i, key] of chapters.entries()) {
    const stem = path.basename(find(i + 7), '.html');
    const folder = path.join(root, 'models/actors', stem),
      files = fs
        .readdirSync(folder)
        .filter((f) => f.endsWith('.glb'))
        .sort();
    assert.equal(files.length, catalog[key].roles);
    for (const [k, file] of files.entries()) {
      const name = path.basename(file, '.glb').slice(3);
      for (const motion of [false, true]) {
        const url = base + '#models/' + key + '/' + (k + 1) + (motion ? '/0/motion' : '');
        await p.goto(url);
        await p.waitForFunction(
          ([i, m, name]) => {
            const byId = (id) => document.getElementById(id);
            return (
              !byId('bench').hidden &&
              byId('assetScene').value === String(i) &&
              !byId('assetDownload').disabled &&
              byId('bench').classList.contains('animated') === m &&
              byId('assetName').textContent === name &&
              (!m || !byId('clipLine').disabled)
            );
          },
          [i, motion, name],
          { timeout: 50000 },
        );
        assert.equal(await p.locator('#assetScene option').count(), 2);
        assert.equal(await p.locator('#assetRole option').count(), catalog[key].roles);
        const disk = motion
          ? path.join(root, 'models/motion', stem, file.replace('.glb', '-动作.glb'))
          : path.join(folder, file);
        await same(p, p.locator('#assetDownload'), disk);
        n++;
      }
    }
  }
  console.log(n, 'chapter subjects with poses and actions match disk');
}
async function main() {
  const scratch = fs.mkdtempSync(path.join(results, 'double-')),
    entry = path.join(scratch, '两章 仅网页.html');
  fs.copyFileSync(path.join(root, 'WALL-E.html'), entry);
  const base = pathToFileURL(entry).href,
    errors = [];
  const b = await chromium.launch({
    channel: process.argv.includes('--edge') ? 'msedge' : 'chrome',
    headless: true,
    args: ['--enable-gpu', '--ignore-gpu-blocklist'],
  });
  const open = async (touch = false) => {
    const p = await b.newPage({
      offline: true,
      acceptDownloads: true,
      hasTouch: touch,
      isMobile: touch,
      viewport: touch ? { width: 390, height: 844 } : { width: 1280, height: 720 },
      reducedMotion: 'reduce',
    });
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    p.on('pageerror', (e) => {
      console.error(e.message);
      errors.push(e.message);
    });
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await p.goto(base);
    assert.equal(await p.locator('#grid article').count(), 2);
    return p;
  };
  try {
    const p = await open();
    const tests = process.argv.slice(2).filter((name) => name !== '--edge'),
      run = (name) => !tests.length || tests.includes(name);
    if (run('layout')) await layouts(p);
    await p.setViewportSize({ width: 1210, height: 780 });
    if (run('files')) await files(p);
    if (run('navigation')) await moments(p, base, false);
    if (run('actors')) await actors(p, base);
    await p.close();
    if (run('navigation')) await moments(await open(true), base, true);
    assert.deepEqual(errors, []);
    console.log('Standalone double feature passed, no network');
  } finally {
    await b.close();
    fs.unlinkSync(entry);
    fs.rmdirSync(scratch);
  }
}
main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
