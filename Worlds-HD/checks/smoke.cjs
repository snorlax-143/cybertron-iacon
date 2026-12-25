const { use, root } = require('./frames.cjs'),
  fs = require('fs'),
  path = require('path'),
  assert = require('assert/strict');
const output = require('./frames.cjs').results;
const dist = (cam) => Math.hypot(...cam.eye.map((x, j) => x - cam.target[j]));
const press = async (p, k) => {
  await p.keyboard.press(k);
  await p.evaluate(() => tick(1));
};
const S = (p) => p.evaluate(() => diorama.state());
const keypress = (p) => (k) => press(p, k);
const snap = (p, n) =>
  p.screenshot({ path: path.join(output, n + '.jpg'), type: 'jpeg', quality: 92, timeout: 8000 });
async function dimension(p, w, h) {
  await p.setViewportSize({ width: w, height: h });
  await p.evaluate(() => {
    dispatchEvent(new Event('resize'));
    tick(1);
  });
  const items = await p.evaluate(() =>
    [...document.querySelectorAll('#HUD button, .brand, #progress, #caption')]
      .filter((el) => el.offsetWidth)
      .map((el) => {
        let a = el.getBoundingClientRect();
        return { id: el.id || el.textContent.trim(), x: a.left, y: a.top, r: a.right, b: a.bottom };
      }),
  );
  const errors = [];
  for (let i = 0; i < items.length; i++) {
    let a = items[i];
    if (a.x < -0.1 || a.y < -0.1 || a.r > w + 0.1 || a.b > h + 0.1) errors.push(['overflow', a]);
    for (let j = 0; j < i; j++) {
      let q = items[j];
      if (a.x < q.r - 1 && a.r > q.x + 1 && a.y < q.b - 1 && a.b > q.y + 1) errors.push(['overlap', a.id, q.id]);
    }
  }
  if (errors.length) throw Error(JSON.stringify({ w, h, errors }));
}
async function page(i) {
  let start = Date.now();
  await use(
    i,
    async (p) => {
      const key = keypress(p);
      assert((await S(p)).playing);
      await key('Space');
      const ip = await S(p);
      assert(!ip.playing);
      await p.evaluate(() => tick(5));
      assert.equal((await S(p)).age, ip.age);
      let q = ip.quality;
      while (q > 0) {
        await key('q');
        q--;
        assert.equal((await S(p)).quality, q);
      }
      for (let [w, h] of [
        [1600, 900],
        [1280, 720],
        [1131, 640],
        [1024, 768],
        [851, 430],
        [844, 390],
        [768, 1024],
        [430, 932],
        [390, 844],
        [360, 780],
        [320, 650],
      ]) {
        await dimension(p, w, h);
        if (i === 5 && [844, 1280, 360].includes(w)) await snap(p, 'ui-' + w);
      }
      await dimension(p, 1280, 720);
      for (let j = 1; j <= 4; j++) {
        await key(String(j));
        assert.equal((await S(p)).shot, j);
      }
      await key('r');
      await key('Space');
      assert(!(await S(p)).playing);
      await key('f');
      assert.equal((await S(p)).shot, 5);
      await key('r');
      await key('Space');
      let init = await S(p);
      await p.mouse.move(580, 348);
      await p.mouse.down();
      await p.mouse.move(675, 370, { steps: 4 });
      await p.mouse.up();
      await p.evaluate(() => tick(2));
      let moved = await S(p);
      assert(moved.free);
      assert.notDeepEqual(moved.cam.eye, init.cam.eye);
      await p.mouse.wheel(0, -156);
      await p.waitForFunction((d) => diorama.state().free.d < d, moved.free.d, { polling: 20, timeout: 2400 });
      await p.mouse.move(610, 345);
      await p.mouse.down({ button: 'right' });
      await p.mouse.move(642, 322, { steps: 3 });
      await p.mouse.up({ button: 'right' });
      await p.evaluate(() => tick(1));
      assert.notDeepEqual((await S(p)).cam.target, init.cam.target);
      await key('r');
      await key('Space');
      const spot = await p.evaluate(() => {
        const w = innerWidth,
          h = innerHeight;
        for (let v of [0.5, 0.575, 0.66, 0.735, 0.781, 0.38])
          for (let u of [0.5, 0.421, 0.58, 0.35, 0.64])
            if (testPick(u, 1 - v)) return [Math.round(w * u), Math.round(h * v)];
      });
      assert(spot, 'Missing pick');
      await p.mouse.dblclick(...spot, { delay: 35 });
      await p.evaluate(() => tick(2));
      let now = await S(p);
      assert(now.free && now.free.d < dist(init.cam) * 0.75, 'Double click missed');
      assert(now.actionAt < 0);
      await key('r');
      await key('Space');
      await p.mouse.click(...spot);
      await p.waitForFunction(() => diorama.state().actionAt >= 0, undefined, { polling: 45, timeout: 1900 });
      await p.evaluate(() => tick(4));
      assert((await S(p)).playing);
      if (i === 2) {
        const wait = async (n) =>
          p.evaluate((n) => {
            for (let j = 0; j < n; j++) {
              window.m += 50;
              tick(1);
            }
          }, n);
        await wait(135);
        let a = await S(p);
        assert(dist(a.cam) > 32, 'Transform incomplete');
        await key('e');
        assert((await p.locator('#toast').textContent()).includes('收拢'));
        await wait(135);
        assert(dist((await S(p)).cam) < 25, 'Reverse incomplete');
        await key('e');
        assert((await p.locator('#toast').textContent()).includes('启动'));
      }
      await key('e');
      assert((await S(p)).actionAt >= 0);
      await key('r');
      await key('h');
      assert((await S(p)).hidden);
      await p.mouse.click(624, 356);
      assert(!(await S(p)).hidden);
      await key('Shift+?');
      assert(await p.locator('#guide').isVisible());
      await key('Escape');
      assert(!(await p.locator('#guide').isVisible()));
      await key('t');
      assert((await S(p)).tour);
      await key('Space');
      const change = async (time) =>
        p.evaluate((time) => {
          let q = document.querySelector('#progress');
          q.value = time;
          q.dispatchEvent(new Event('input'));
          q.dispatchEvent(new Event('change'));
          tick(1);
        }, time);
      await change(36.5);
      assert(Math.abs((await S(p)).age - 36.5) < 0.025);
      await change(7.5);
      assert(Math.abs((await S(p)).age - 7.5) < 0.025);
      await dimension(p, 390, 850);
      await dimension(p, 1280, 720);
      const grab = p.waitForEvent('download', { timeout: 12500 });
      await key('s');
      const download = await grab,
        buf = fs.readFileSync(await download.path());
      assert.equal(buf.toString('ascii', 1, 4), 'PNG');
      assert.equal(buf.readUInt32BE(16), 3840);
      assert.equal(buf.readUInt32BE(20), 2160);
      assert.equal((await S(p)).quality, 0);
      await change(45.9);
      await key('Space');
      await p.evaluate(() => tick(12));
      const final = await S(p);
      assert.equal(final.age, 46);
      assert(!final.playing);
      await key('Space');
      assert((await S(p)).playing);
      assert((await S(p)).age < 0.1);
      await key('Escape');
      assert(!(await S(p)).tour);
      const fault = await p.evaluate(() => document.querySelector('canvas').getContext('webgl2').getError());
      assert.equal(fault, 0);
      console.log(
        i,
        'desktop + UI, orbit, input, action, PNG, seek, end ok',
        Date.now() - start,
        spot,
        download.suggestedFilename(),
      );
    },
    false,
    {},
    (src) => src.replace('// For reproducible exports', 'window.testPick=pickWorld;\n// For reproducible exports'),
  );
}
async function touch(i) {
  await use(
    i,
    async (p) => {
      let initial = await S(p);
      assert.equal(initial.quality, 1);
      const dev = await p.context().newCDPSession(p),
        send = (type, delta) =>
          dev.send('Input.dispatchTouchEvent', {
            type,
            touchPoints: delta
              ? [
                  { x: 195 - delta, y: 375, id: 1 },
                  { x: 195 + delta, y: 375, id: 2 },
                ]
              : [],
          });
      await send('touchStart', 41);
      await send('touchMove', 52);
      await send('touchMove', 73);
      await send('touchEnd', 0);
      await p.evaluate(() => tick(3));
      let end = await S(p);
      assert(end.free && end.free.d < dist(initial.cam) * 0.85);
      assert(end.actionAt < 0);
      await p.locator('#play').tap();
      await p.evaluate(() => tick(4));
      assert((await S(p)).tour);
      if (i === 4 || i === 5) await snap(p, 'phone' + i);
      console.log(i, 'touch and portrait ok');
    },
    false,
    { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
  );
}
module.exports = { dimension, snap, press, S };
if (require.main === module)
  (async () => {
    for (let i of process.argv.slice(2)) {
      if (i.endsWith('t')) await touch(parseInt(i));
      else await page(+i);
    }
  })().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
