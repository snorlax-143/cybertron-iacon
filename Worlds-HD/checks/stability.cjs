// Sample pixels from a real GL drawing buffer in the same task as the draw.
// No screenshots or moving media are written. Fixed-view tests exclude cuts.
const { use } = require('./frames.cjs');
const assert = require('node:assert/strict');
const sequences = [
  [],
  [2.97, 13.3, 33.3],
  [3.6, 23.5, 37.5],
  [2.36, 13.2, 28.1],
  [1.4, 12.6, 34.5],
  [0.2, 19.2, 38.3],
  [1.2, 17.4, 42.27],
  [1.92, 10.017, 16.38, 33.81, 37.109, 41.839, 43.667],
  [6.311, 14.21, 22.401, 29.132, 41.08],
];
function measure({ starts, negative }) {
  const w = 736,
    h = 414,
    n = w * h;
  const canvas = document.querySelector('canvas'),
    g = canvas.getContext('webgl2');
  const buf = new Uint8Array(n * 4),
    stats = { frames: 0, repeat: 0, repeatMax: 0, maxStep: 0, maxFlash: 0, white: 0, black: 0, changed: 0 };
  function read(t, pose = null) {
    const [, , e] = diorama.render(t, 0, w, h, pose);
    if (e || g.isContextLost() || canvas.width !== w || canvas.height !== h) throw Error('Render failed at ' + t);
    g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, buf);
    if (g.getError()) throw Error('RGBA read failed');
    return buf;
  }
  for (let t of starts) {
    let prev = new Float32Array(n),
      older = new Float32Array(n);
    // Freeze the position and angle, even when the default view pans over
    // the racing grid. A framing change is not a change of illumination.
    const sample = read(t).slice();
    const cam = diorama.state().cam;
    const [x, y, z] = cam.eye.map((v, j) => v - cam.target[j]);
    const d = Math.hypot(x, y, z),
      degrees = 180 / Math.PI;
    const pose = {
      target: cam.target,
      a: Math.atan2(x, z) * degrees,
      b: Math.asin(y / d) * degrees,
      d,
      fov: cam.fov,
      parallel: cam.parallel || 0,
    };
    read(t + 0.643);
    const second = read(t);
    for (let i = 0; i < sample.length; i++) {
      const dx = Math.abs(sample[i] - second[i]);
      stats.repeat += dx ? 1 : 0;
      stats.repeatMax = Math.max(stats.repeatMax, dx);
    }
    for (let k = 0; k <= 18; k++) {
      const raw = k ? read(t + k / 60, pose) : sample;
      // Force one full-screen white frame as a negative control.
      if (negative && k === 6) raw.fill(255);
      let white = 0,
        black = 0,
        step = 0,
        flash = 0;
      for (let j = 0, i = 0; j < n; j++, i += 4) {
        const luma = 0.2126 * raw[i] + 0.7152 * raw[i + 1] + 0.0722 * raw[i + 2];
        const delta = Math.abs(luma - prev[j]);
        white += luma > 252;
        black += luma < 3;
        step += delta;
        // A large change followed by an immediate reversal is more
        // indicative of sparkle than an ordinary moving silhouette.
        if (k >= 2 && Math.abs(luma - older[j]) < 8 && delta > 48) flash++;
        older[j] = prev[j];
        prev[j] = luma;
      }
      if (k) {
        stats.maxStep = Math.max(stats.maxStep, step / n);
        stats.maxFlash = Math.max(stats.maxFlash, flash / n);
        stats.changed += step / n;
      }
      stats.white = Math.max(stats.white, white / n);
      stats.black = Math.max(stats.black, black / n);
      stats.frames++;
    }
    if (negative) break;
  }
  return stats;
}
function check(x) {
  assert(
    x.maxStep < 13 && x.maxFlash < 0.035 && x.white < 0.09 && x.black < 0.15,
    'Unexpected luminance jump or clipping',
  );
  assert(x.changed > 0.01, 'Frozen simulation');
  assert(x.repeatMax <= 1, 'Revisiting a pose changed an already rendered frame');
}
(async () => {
  const ids = process.argv.slice(2).map(Number).filter(Boolean);
  const negative = process.argv.includes('--negative');
  for (const id of ids.length ? ids : require('./inventory.cjs').ids) {
    await use(id, async (p) => {
      const starts = sequences[id];
      if (negative && id === (ids[0] || 1)) {
        const x = await p.evaluate(measure, { starts, negative: true });
        assert.throws(() => check(x), /luminance jump/);
      }
      const data = await p.evaluate(measure, { starts });
      console.log(id, JSON.stringify(data));
      try {
        check(data);
      } catch (e) {
        console.error(id, e.message);
        process.exitCode = 1;
      }
    });
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
