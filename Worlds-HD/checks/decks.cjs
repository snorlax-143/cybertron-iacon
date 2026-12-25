// Real offline WebGL, actual input events and the binary received by the
// browser download API. Verify that the cutaway drives the exported scene too.
const { use, root } = require('./frames.cjs');
const { glb } = require('./models.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const decks = ['01 接驳机库', '02 乘客大道', '03 泳池和舰桥'];
const extras = [['引擎冷却回路', '货物分拣库'], ['悬浮椅充电间', '船首观景厅'], ['摆渡列车']];
const network = (p) => {
  const requests = [];
  p.on('request', (r) => {
    if (/^https?:/i.test(r.url())) requests.push(r.url());
  });
  return requests;
};
const tickState = (p, n = 0) =>
  p.evaluate((n) => {
    tick(n);
    return diorama.state();
  }, n);
const elementPoint = (p, i) =>
  p.evaluate((i) => {
    const b = document.querySelectorAll('#layers button')[i];
    const { left, top, width, height } = b.getBoundingClientRect(),
      x = left + width / 2,
      y = top + height / 2;
    if (
      left < 0 ||
      top < 0 ||
      !width ||
      !height ||
      left + width > innerWidth + 0.125 ||
      top + height > innerHeight + 0.125 ||
      !b.contains(document.elementFromPoint(x, y))
    )
      throw Error('Layer ' + i + ' hidden or clipped in ' + innerWidth + '×' + innerHeight);
    return { x, y };
  }, i);
async function exportAt(p, k, age) {
  const [download] = await Promise.all([p.waitForEvent('download'), p.keyboard.press('b')]);
  const doc = glb(fs.readFileSync(await download.path())),
    seen = new Set(doc.nodes.map((n) => n.name));
  const report = doc.scenes[0].extras;
  assert.equal(report.subject, null);
  assert.equal(report.layerIndex, k);
  assert.equal(report.seconds, age);
  assert.equal(report.separation, k === 2 ? 1 : 0);
  for (let d = 0; d < 3; d++) {
    const on = k < 3 || k === d + 3;
    for (const label of [decks[d], ...extras[d]])
      assert.equal(seen.has(label), on, 'visibility of ' + label + ' in mode ' + k);
  }
  assert.equal(seen.has('舷侧护板'), k === 0);
  const onLift = age > 22.187 && age < 25.298;
  const actors = k < 3 || (k === 3 && age < 23.736) || (k === 4 && age >= 23.736) || (onLift && k !== 5);
  for (const name of ['瓦力', '伊娃', '外舷升降机'])
    assert.equal(seen.has(name), actors, 'visibility of ' + name + ' in mode ' + k);
  assert.equal(seen.has('外舷导轨'), k < 4 || (k === 4 && onLift));
  assert.equal(seen.has('清洁机器人 M-O'), k < 4);
  assert.equal(seen.has('乘客玛丽'), k < 3 || k === 4);
  assert.equal(seen.has('麦克雷船长'), k < 3 || k === 5);
  assert.equal(seen.has('自动舵 AUTO'), k < 3 || k === 5);
  const vertexY = (i) => {
    let first = doc.nodes.findIndex((n) => n.name === decks[i]);
    if (first < 0) return null;
    const map = [];
    function collect(j, offset = 0) {
      const n = doc.nodes[j],
        y = offset + (n.translation?.[1] ?? n.matrix?.[13] ?? 0);
      if (n.mesh !== undefined)
        for (const item of doc.meshes[n.mesh].primitives) {
          const a = doc.accessors[item.attributes.POSITION];
          map.push([y + a.min[1], y + a.max[1]]);
        }
      for (const child of n.children || []) collect(child, y);
    }
    collect(first);
    return [Math.min(...map.map((a) => a[0])), Math.max(...map.map((a) => a[1]))];
  };
  const spans = [0, 1, 2].map(vertexY);
  console.log('GLB', age + 's', k, spans.map((a) => a && a.map((v) => v.toFixed(2)).join('..')).join(' '));
  return spans;
}
async function controls(p, src) {
  const req = network(p);
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  await p.evaluate(() => {
    diorama.render(18.6, 0, 736, 414);
    tick(2);
  });
  const start = await tickState(p);
  assert.equal(start.playing, false);
  assert.equal(start.layer, 1);
  assert.equal(start.separation, 0);
  const { x, y } = await elementPoint(p, 2);
  await p.mouse.click(x, y);
  let middle = await tickState(p, 8);
  assert.equal(middle.layer, 2);
  assert(middle.separation > 0 && middle.separation < 1);
  let end = await tickState(p, 70);
  assert.equal(end.playing, false);
  assert.equal(end.separation, 1);
  assert.equal(end.age, start.age);
  const spread = await exportAt(p, 2, 18.6);
  await p.emulateMedia({ reducedMotion: 'reduce' });
  for (const k of [3, 4, 5, 0, 1]) {
    await p.keyboard.press('z');
    const s = await tickState(p, 1);
    assert.equal(s.layer, k);
    assert.equal(s.separation, 0);
    assert.equal(s.playing, false);
    assert.equal(s.age, 18.6);
    assert.equal(await p.locator('#layers button').nth(k).getAttribute('aria-pressed'), 'true');
    const spans = await exportAt(p, k, 18.6);
    if (k === 1)
      for (const [i, dy] of [-3.911, 0, 3.911].entries()) {
        for (let j = 0; j < 2; j++)
          assert(Math.abs(spread[i][j] - spans[i][j] - dy) < 0.002, 'Deck ' + i + ' did not shift by ' + dy);
      }
  }
  for (const [age, k] of [
    [24.5, 3],
    [24.5, 4],
    [32, 4],
  ]) {
    await p.evaluate(
      ([age, k]) => {
        diorama.render(age, 0, 736, 414);
        document.querySelectorAll('#layers button')[k].click();
        tick(1);
      },
      [age, k],
    );
    await exportAt(p, k, age);
  }
  await p.keyboard.press('f');
  assert.equal((await tickState(p, 1)).layer, 1);
  await p.keyboard.press('v');
  assert.equal((await tickState(p, 1)).mode, 'drone');
  await p.keyboard.press('z');
  let again = await tickState(p, 1);
  assert.equal(again.mode, 'overview');
  assert.equal(again.layer, 2);
  await p.keyboard.press('t');
  assert.equal((await tickState(p, 1)).layer, 0);
  await p.evaluate(() => diorama.render(45.9, -1, 640, 360));
  await p.keyboard.press('t');
  assert.equal((await tickState(p, 1)).layer, 2);
  await p.keyboard.press('r');
  assert.equal((await tickState(p, 1)).layer, 1);
  await p.evaluate(() => diorama.render(42, 0, 640, 360));
  await p.keyboard.press('x');
  let jump = await tickState(p);
  assert.equal(jump.shot, 1);
  assert.equal(jump.age, jump.actionAt);
  assert.equal(jump.age, 8.433);
  assert.deepEqual(req, []);
  console.log('Deck transitions while paused, GLB, observers, Z, T, X, reset passed');
}
async function orbit(p) {
  const data = await p.evaluate(() => {
    diorama.render(18.3, 0, 384, 216);
    tick(2);
    const states = [];
    const step = (key, n) => {
      document.getElementById(key).click();
      for (let j = 0; j < n; j++) {
        tick(1);
        const s = diorama.state(),
          { eye, target, minAspect, orbitRange } = s.cam;
        const offset = eye.map((v, i) => v - target[i]);
        states.push({
          radius: Math.hypot(...offset),
          angle: Math.atan2(offset[0], offset[2]),
          target,
          minAspect,
          orbitRange,
        });
      }
    };
    step('turnL', 46);
    step('turnR', 46);
    const before = diorama.state().cam;
    document.querySelector('canvas').dispatchEvent(new WheelEvent('wheel', { deltaY: -115, cancelable: true }));
    tick(1);
    const after = diorama.state();
    return { states, before, after };
  });
  const { states, before, after } = data;
  for (const [i, s] of states.entries()) {
    assert.equal(s.minAspect, 1.554);
    assert(s.radius >= s.orbitRange - 1e-5 && s.radius < 45, 'Chord cut across hull ' + i);
    assert.deepEqual(s.target, before.target);
    if (i > 0) assert(Math.abs(s.angle - states[i - 1].angle) < 0.06, 'Discontinuous azimuth');
  }
  assert(Math.abs(states[45].angle - states[91].angle + Math.PI / 2) < 0.001);
  assert(!after.free.orbit && after.free.d < states[91].radius, 'Explicit zoom was overwritten by automatic framing');
  assert.equal(after.cam.minAspect, 1.554);
  await p.evaluate(() => {
    document.querySelectorAll('#layers button')[2].click();
    tick(4);
  });
  const mid = await tickState(p, 2);
  assert.equal(mid.cam.minAspect, 1.554);
  assert(mid.separation > 0 && mid.separation < 1);
  console.log('Two complete quarter turns, zoom override and portrait transition passed');
}
async function touch(p, src) {
  const req = network(p);
  await p.goto(pathToFileURL(src).href + '#layer=2');
  // A fragment-only navigation keeps the existing document alive.
  await p.reload();
  assert.equal((await tickState(p, 2)).layer, 2);
  for (const [width, height] of [
    [320, 553],
    [390, 844],
    [768, 1024],
    [568, 320],
    [852, 393],
    [1024, 768],
  ]) {
    await p.setViewportSize({ width, height });
    await tickState(p, 2);
    for (let i of [0, 1, 2, 3, 4, 5]) {
      const { x, y } = await elementPoint(p, i);
      await p.touchscreen.tap(x, y);
      const s = await tickState(p, 1);
      assert.equal(s.layer, i);
      assert.equal(s.separation, i === 2 ? 1 : 0);
    }
  }
  assert.deepEqual(req, []);
  console.log('Touch 6 sizes × 6 modes, reduced motion and direct layer link passed');
}

async function chapters(p, src) {
  const req = network(p),
    base = pathToFileURL(path.join(root, 'index.html')).href;
  await p.goto(base + '#earth/tour');
  const ready = async (id) => {
    await p.waitForFunction(
      (id) => {
        const f = document.querySelector('#stageHost.ready iframe');
        if (!f || !f.contentWindow?.diorama) return false;
        const s = f.contentWindow.diorama.state();
        return (
          location.hash.startsWith('#' + id + '/') && (id === 'earth' ? s.roles.length === 3 : s.roles.length === 6)
        );
      },
      id,
      { timeout: 90000 },
    );
    return p.frameLocator('#stageHost.ready iframe');
  };
  for (const [id, other, title] of [
    ['earth', 'axiom', '登上真理号'],
    ['axiom', 'earth', '回到地球'],
  ]) {
    let f = await ready(id);
    const show = () => f.locator('body').evaluate(() => diorama.state());
    assert.equal((await show()).tour, true);
    await f.locator('#progress').evaluate((b) => {
      b.value = '46';
      b.dispatchEvent(new Event('input'));
      b.dispatchEvent(new Event('change'));
    });
    await f.locator('#action').filter({ hasText: title }).waitFor();
    await f.locator('#action').click();
    await ready(other);
    assert.equal(p.url(), base + '#' + other + '/tour');
  }
  await p.goto(base + '#axiom/layer/2');
  const ship = await ready('axiom');
  assert.equal(await ship.locator('body').evaluate(() => diorama.state().layer), 2);
  await ship.locator('#return').click();
  await p.waitForSelector('iframe', { state: 'detached' });
  await p.goto(base + '#earth/still/9');
  const earth = await ready('earth');
  const s = await earth.locator('body').evaluate(() => diorama.state());
  assert.equal(s.playing, false);
  assert(Math.abs(s.age - 35.37) < 0.001);
  await earth.locator('#action').click();
  const cue = await earth.locator('body').evaluate(() => diorama.state());
  assert.equal(cue.actionAt, 32.164);
  assert.equal(cue.shot, 3);
  assert.equal(cue.tour, false);
  await earth.locator('#return').click();
  await p.waitForSelector('iframe', { state: 'detached' });
  assert.deepEqual(req, []);
  await p.goto(pathToFileURL(src).href);
  console.log('Both chapter directions, deep links and shelf return offline passed');
}
(async () => {
  const tests = process.argv.slice(2),
    pick = (k) => !tests.length || tests.includes(k);
  if (pick('controls')) await use(8, controls, false, { viewport: { width: 1160, height: 680 } });
  if (pick('orbit'))
    await use(8, orbit, false, { viewport: { width: 800, height: 600 }, reducedMotion: 'no-preference' });
  if (pick('touch')) await use(8, touch, false, { hasTouch: true, reducedMotion: 'reduce' });
  if (pick('chapters'))
    await use(7, chapters, true, { viewport: { width: 1024, height: 620 }, reducedMotion: 'reduce' });
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
