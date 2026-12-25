// Input and continuity checks. The public UI drives all changes of mode.
const { use, root, results } = require('./frames.cjs');
const { dimension, press, S, snap } = require('./smoke.cjs');
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path');
const distance = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
const next = async (p, n = 1) => p.evaluate((n) => tick(n), n);
const defaultIDs = require('./inventory.cjs').ids;
const sizes = [
  [1536, 864],
  [1200, 700],
  [1031, 655],
  [955, 623],
  [844, 390],
  [812, 375],
  [768, 1024],
  [678, 365],
  [430, 932],
  [390, 844],
  [360, 782],
  [320, 651],
];
async function enter(p, id) {
  await p.locator('#' + id).click({ timeout: 4000 });
  await next(p);
  const s = await S(p);
  assert.equal(s.mode, id);
  assert.equal(await p.locator('#' + id).getAttribute('aria-pressed'), 'true');
  return s;
}
async function verify(i, photo) {
  await use(i, async (p) => {
    const original = await S(p);
    assert.equal(original.mode, 'overview');
    assert.ok(original.cam.eye[1] - original.cam.target[1] > 1.1);
    assert.equal(new Set(original.roles).size, original.roles.length);
    await press(p, 'Space');
    while ((await S(p)).quality !== 0) await press(p, 'u');
    for (const mode of ['overview', 'follow', 'drone']) {
      await enter(p, mode);
      for (const [id, key] of [
        ['action', 'X'],
        ['res', 'U'],
        ['shot', 'P'],
      ]) {
        const item = p.locator('#' + id);
        const title = await item.getAttribute('title');
        assert.ok(title.endsWith(' · ' + key), 'Inconsistent shortcut: ' + title);
        assert.equal(title, await item.getAttribute('aria-label'));
      }
      for (const [w, h] of sizes) {
        await dimension(p, w, h);
        if (photo && [1536, 844, 390, 320].includes(w)) await snap(p, 'hud' + i + mode + w);
      }
      await dimension(p, 1280, 720);
    }
    let state = await enter(p, 'follow');
    const bag = await p.evaluate(() => {
      let a = [];
      for (let j = 0; j < 2 * diorama.state().roles.length; j++) {
        const s = diorama.state(),
          pick = document.getElementById('subjects');
        if (s.roles[s.subject] !== pick.selectedOptions[0].textContent) throw Error('Selection mismatch');
        a.push(s.subject);
        document.getElementById('swap').click();
      }
      tick(1);
      return a;
    });
    const n = original.roles.length;
    for (let j = 1; j < bag.length; j++) assert.notEqual(bag[j - 1], bag[j]);
    // Two draws occurred during layout testing. Check a full cycle in the middle.
    assert.equal(new Set(bag.slice(n - 1, 2 * n - 1)).size, n);
    const id = [0, 1, 1, 5, 1, 1, 0, 2, 2][i];
    await p.locator('#subjects').selectOption(String(id));
    await next(p);
    const initial = await S(p);
    assert.equal(initial.subject, id);
    await press(p, 'Space');
    await next(p, 9);
    await press(p, 'Space');
    state = await S(p);
    assert.equal(state.subject, id);
    assert.ok(distance(initial.cam.target, state.cam.target) > 1e-5, 'No movement for actor ' + id + ' in ' + i);
    await p.mouse.move(568, 363);
    await p.mouse.down();
    await p.mouse.move(653, 421, { steps: 3 });
    await p.mouse.up();
    await next(p);
    const turn = await S(p);
    assert.deepEqual(turn.cam.target, state.cam.target);
    assert.ok(distance(turn.cam.eye, state.cam.eye) > 0.01);
    await p.mouse.wheel(0, -143);
    await p.waitForFunction(
      (d) => {
        tick(1);
        const c = diorama.state().cam;
        return Math.hypot(...c.eye.map((x, k) => x - c.target[k])) < d - 0.001;
      },
      distance(turn.cam.eye, turn.cam.target),
      { polling: 30, timeout: 5000 },
    );
    state = await S(p);
    assert.equal(state.subject, id);
    await press(p, 'x');
    assert.equal((await S(p)).mode, 'follow');
    await press(p, 'Space');
    const old = await S(p),
      pilot = await enter(p, 'drone');
    assert.ok(distance(old.cam.eye, pilot.pilot.eye) < 0.0001);
    await p.keyboard.down('w');
    await p.keyboard.down('Shift');
    await next(p, 8);
    await p.keyboard.up('w');
    await p.keyboard.up('Shift');
    const fwd = await S(p);
    assert.equal(fwd.age, pilot.age);
    assert(!fwd.playing);
    assert(distance(fwd.pilot.eye, pilot.pilot.eye) > 0.15);
    await p.keyboard.down('e');
    await p.keyboard.down('ArrowRight');
    await next(p, 12);
    await p.keyboard.up('e');
    await p.keyboard.up('ArrowRight');
    const up = await S(p);
    assert(up.pilot.yaw > pilot.pilot.yaw && up.pilot.eye[1] > fwd.pilot.eye[1]);
    assert.equal(up.quality, pilot.quality);
    assert.equal(up.actionAt, pilot.actionAt);
    await p.keyboard.down('q');
    await p.keyboard.down('s');
    await next(p, 13);
    const reverse = await S(p);
    assert(reverse.pilot.eye[1] < up.pilot.eye[1]);
    await p.evaluate(() => dispatchEvent(new Event('blur')));
    await next(p, 2);
    assert.deepEqual(reverse.pilot, (await S(p)).pilot);
    await p.keyboard.up('q');
    await p.keyboard.up('s');
    await press(p, 'x');
    assert.equal((await S(p)).mode, 'drone');
    await press(p, 'Escape');
    assert.equal((await S(p)).mode, 'overview');
    await press(p, 't');
    assert.equal((await S(p)).mode, 'tour');
    await press(p, 'v');
    assert.equal((await S(p)).mode, 'drone');
    await press(p, 'f');
    assert.equal((await S(p)).mode, 'follow');
    await press(p, 'o');
    assert.equal((await S(p)).mode, 'overview');
    assert.equal(await p.evaluate(() => document.querySelector('canvas').getContext('webgl2').getError()), 0);
    console.log(i, 'observer UI + 3 modes, selection, paused flight, blur, action, tour', n, 'actors');
  });
}
async function touch(i) {
  await use(
    i,
    async (p) => {
      const tap = async (id) => {
        await p.locator('#' + id).tap({ timeout: 4500 });
        await next(p);
        return S(p);
      };
      await tap('pause');
      const watch = await tap('follow');
      assert.equal(watch.mode, 'follow');
      const swap = await tap('swap');
      assert.notEqual(watch.subject, swap.subject);
      const start = await tap('drone');
      assert.equal(start.mode, 'drone');
      const cdp = await p.context().newCDPSession(p);
      const centers = await p.evaluate(() =>
        ['KeyW', 'KeyE'].map((key, j) => {
          const a = document.querySelector('[data-pilot="' + key + '"]').getBoundingClientRect();
          return { id: 1 + j, x: a.left + a.width * 0.5, y: a.top + a.height * 0.5 };
        }),
      );
      const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
      await send('touchStart', centers);
      await next(p, 9);
      const state = await S(p);
      assert.equal(state.age, start.age);
      assert(distance(state.pilot.eye, start.pilot.eye) > 0.051);
      assert(state.pilot.eye[1] > start.pilot.eye[1]);
      assert.equal(await p.locator('#pilot .down').count(), 2);
      await send('touchEnd', []);
      await next(p, 1);
      assert.equal(await p.locator('#pilot .down').count(), 0);
      const old = await S(p);
      await send('touchStart', [{ x: 175, y: 376, id: 3 }]);
      await send('touchMove', [{ x: 238, y: 419, id: 3 }]);
      await send('touchEnd', []);
      await next(p);
      assert.notEqual(old.pilot.yaw, (await S(p)).pilot.yaw);
      await tap('overview');
      assert.equal((await S(p)).mode, 'overview');
      console.log(i, 'touch, multitouch flight, turn and reset');
    },
    false,
    { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
  );
}
async function download(i) {
  await use(i, async (p) => {
    await press(p, 'Space');
    await press(p, 'f');
    const before = await S(p);
    const wait = p.waitForEvent('download', { timeout: 50000 });
    await press(p, 'b');
    const d = await wait,
      bytes = fs.readFileSync(await d.path());
    const doc = require('./models.cjs').glb(bytes);
    assert.equal(doc.scenes[0].extras.observation, 'follow');
    assert.ok(Math.abs(doc.scenes[0].extras.seconds - before.age) < 1e-6);
    const after = await S(p);
    assert.equal(before.age, after.age);
    assert.equal(before.subject, after.subject);
    assert.equal(before.mode, after.mode);
    assert.deepEqual(before.cam.target, after.cam.target);
    console.log('On-demand', i, d.suggestedFilename(), bytes.length, doc.meshes.length);
    for (const viaButton of [true, false]) {
      const task = p.waitForEvent('download', { timeout: 25000 });
      if (viaButton) await p.locator('#solo').click();
      else await press(p, 'j');
      const file = await task,
        subject = before.roles[before.subject];
      const solo = require('./models.cjs').glb(fs.readFileSync(await file.path()));
      assert(file.suggestedFilename().includes(subject));
      require('./actors.cjs').inspect(solo, subject, before.roles);
    }
    const end = await S(p);
    assert.equal(end.age, before.age);
    assert.equal(end.subject, before.subject);
  });
}
(async () => {
  const ids = process.argv.slice(2);
  for (let s of ids.length ? ids : defaultIDs.map(String)) {
    const i = parseInt(s);
    if (s.endsWith('t')) await touch(i);
    else if (s.endsWith('b')) await download(i);
    else await verify(i, s.endsWith('p'));
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
