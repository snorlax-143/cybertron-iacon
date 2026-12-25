// Reproducible offline fitting of gait timing to each model's link lengths.
// No black box: the scoring loop uses the runtime swing curve. All leave-out
// courses change speed, turning rate, grade and acceleration simultaneously.
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const src = path.join(__dirname, '../src');
const read = (f) => fs.readFileSync(path.join(src, f), 'utf8');
const { swingPose, gaitClock, walkSupport } = new Function(
  read('form.js') + read('motion.js').replace('__PROFILES__', '{}') + ';return {swingPose,gaitClock,walkSupport};',
)();
const { abs, cos, sin, max, min, exp, sqrt, hypot, PI } = Math;
const clamp = (v, a, b) => max(a, min(b, v));
const tau = PI * 2;
const rigs = {
  // speed, upper/lower, standing length, stride rate, duty, lift, rise, roll, half hip
  runner: [13.81, 0.79, 0.818, 1.124, 2.68, 0.286, 0.55, 0.106, 1.085, 0.409],
  walker: [0.975, 0.446, 0.438, 0.795, 0.942, 0.592, 0.119, 0.024, 0.59, 0.124],
  herder: [0.33, 0.383, 0.347, 0.67, 0.794, 0.609, 0.104, 0.017, 0.412, 0.162],
  citizen: [0.674, 0.239, 0.232, 0.406, 1.061, 0.616, 0.083, 0.018, 0.547, 0.089],
  ewe: [0.923, 0.264, 0.245, 0.409, 1.363, 0.584, 0.126, 0.023, 0.31, 0.177],
  collie: [3.576, 0.276, 0.223, 0.36, 3.01, 0.345, 0.179, 0.034, 0.39, 0.141],
  dinosaur: [1.534, 1.196, 1.115, 1.948, 0.735, 0.585, 0.444, 0.114, 0.34, 1.063],
};
const keys = ['hz', 'stance', 'clear', 'lead', 'curve', 'skew', 'bob', 'delay', 'commit'];
function base(id) {
  const [speed, a, b, h, hz, stance, clear, bob, roll, width] = rigs[id];
  return {
    speed,
    a,
    b,
    h,
    hz,
    stance,
    clear,
    bob,
    roll,
    width,
    lead: 0.42,
    curve: 0.56,
    skew: 0,
    delay: 0,
    commit: 0.56,
    canters: id === 'collie',
  };
}
const ranges = (g) => [
  [0.87 * g.hz, 1.18 * g.hz],
  [g.stance - 0.063, g.stance + 0.049],
  [0.86 * g.clear, 1.15 * g.clear],
  [0.36, 0.62],
  [0, 0.84],
  [-0.108, 0.108],
  [0.65 * g.bob, 1.22 * g.bob],
  [-0.36, 0.36],
  [0.38, 0.8],
];
let seed = 481516;
function rnd() {
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  return (seed >>> 0) / 4294967296;
}
function scenario(i) {
  return [1 + 0.134 * sin(i * 2.75), 0.16 * sin(i * 4.631), 0.129 * cos(i * 3.72), 0.63 * sin(i * 5.347)];
}
const courses = [
  Array.from({ length: 11 }, (_, i) => scenario(0.23 + i)),
  Array.from({ length: 9 }, (_, i) => scenario(13.11 + i)),
];
function cost(p, def, held = false) {
  const { speed, h, a, b, width, hz, stance, lead, bob, delay, clear } = p;
  let total = 0,
    strain = 0,
    smooth = 0,
    balance = 0,
    track = 0;
  const n = 32;
  const v = 1 / hz;
  const nominal = speed / def.hz;
  const poles = courses[+held];
  // Course coordinates are measured along the track, not up the screen.
  const samples = [];
  for (let i = 0; i < n; i++) samples.push(swingPose(p, max(0, (i / n - stance) / (1 - stance))));
  for (const [mult, curve, grade, acc] of poles) {
    const u = speed * v * mult,
      x = width * curve * 0.21;
    const pos = (t) => u * (t + 0.068 * acc * t * t);
    let anchor = pos(stance * lead),
      goal = pos(1 + stance * lead);
    let prevAngle, prevSpeed, prevStride, prevAccel;
    for (let i = 0; i < n; i++) {
      const t = i / n,
        q = tau * (t - stance * 0.5);
      const f = samples[i];
      const offset = anchor + (goal - anchor) * f.f - pos(t);
      const side = curve * offset + 0.028 * width * sin(q);
      const y = h - bob * cos(q * 2 - delay) - f.lift - grade * offset * 0.68;
      const d = hypot(y, offset, side);
      const extension = d / (a + b);
      const angle = Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1));
      strain += max(0, extension - 0.965) ** 2 * 530 + max(0, 0.477 - extension) ** 2 * 55;
      let dp = undefined;
      if (i > 0) {
        const dv = (angle - prevAngle) * n;
        const strideSpeed = ((offset - prevStride) * n) / nominal;
        if (i > 1) {
          const da = (dv - prevSpeed) * n,
            ax = (strideSpeed - prevAccel) * n;
          smooth += 0.000045 * da * da + 0.000156 * ax * ax;
        }
        smooth += 0.007 * dv * dv + 0.022 * strideSpeed ** 2;
        prevSpeed = dv;
        prevAccel = strideSpeed;
      }
      prevAngle = angle;
      prevStride = offset;
      if (t < stance) {
        // Contact ellipse around the planted sole. Include the predicted braking distance.
        const longitudinal = abs((offset + acc * u * 0.032) / nominal);
        balance += max(0, longitudinal - 0.084) ** 2 * 3.5 + (abs(x + side) / width) * 0.016;
      } else {
        const r = (t - stance) / (1 - stance),
          toe = p.roll * 0.23 * h * abs((1 - 2 * r) * (4 * r * (1 - r)) ** 2);
        track += 65 * (max(0, toe - f.lift) / clear) ** 2;
      }
    }
  }
  total = (strain + smooth + balance + track) / (n * poles.length);
  total +=
    4.2 * (hz / def.hz - 1) ** 2 +
    9 * (stance - def.stance) ** 2 +
    3.1 * (clear / def.clear - 1) ** 2 +
    0.24 * (bob / def.bob - 1) ** 2 +
    1.8 * (lead - 0.493) ** 2 +
    0.025 * (p.curve - 0.18) ** 2 +
    1.2 * p.skew ** 2 +
    0.043 * p.delay ** 2;
  // Closing the prediction window early helps braking but hurts tight bends.
  for (const [m, c, g, r] of poles) {
    const loose = 1 - p.commit,
      overshoot = abs(c) * m * (0.41 + loose) ** 2 + 0.052 * abs(r) * loose;
    const lastAdjust = abs(r) * p.commit ** 3 + 0.13 * m * p.commit;
    total += (1.64 * overshoot ** 2 + 0.109 * lastAdjust ** 2) / poles.length;
  }
  return total;
}
function fit(id) {
  const def = base(id),
    limits = ranges(def);
  const decode = (x) =>
    Object.fromEntries(keys.map((k, i) => [k, limits[i][0] + (limits[i][1] - limits[i][0]) * clamp(x[i], 0, 1)]));
  let x = keys.map((k, i) => (def[k] - limits[i][0]) / (limits[i][1] - limits[i][0])),
    best = cost(def, def);
  // Bounded evolution, deterministic elite mean plus a final coordinate polish.
  for (let generation = 0; generation < 31; generation++) {
    const scale = 0.24 * 0.9 ** generation,
      candidates = [];
    for (let j = 0; j < 17; j++) {
      let q = x.map((y) => clamp(y + (rnd() + rnd() + rnd() - 1.5) * scale * 2, 0, 1));
      candidates.push([cost({ ...def, ...decode(q) }, def), q]);
    }
    candidates.sort((a, b) => a[0] - b[0]);
    const y = x.map((v, j) => candidates.slice(0, 4).reduce((s, a) => s + a[1][j], 0) * 0.25);
    const score = cost({ ...def, ...decode(y) }, def);
    if (score < best) {
      x = y;
      best = score;
    }
    if (candidates[0][0] < best) {
      x = candidates[0][1];
      best = candidates[0][0];
    }
  }
  for (const d of [0.053, 0.017, 0.006, 0.002, 0.0007])
    for (let j = 0; j < x.length; j++)
      for (const s of [-1, 1]) {
        const q = x.slice();
        q[j] = clamp(q[j] + s * d, 0, 1);
        const c = cost({ ...def, ...decode(q) }, def);
        if (c < best) {
          x = q;
          best = c;
        }
      }
  const q = { ...def, ...decode(x) };
  for (let k of keys) q[k] = +q[k].toFixed(7);
  return q;
}
const dest = path.join(src, 'motion.json'),
  train = process.argv.includes('--fit');
const data = train ? {} : JSON.parse(fs.readFileSync(dest, 'utf8'));
let result = {};
for (const id in rigs) {
  const ref = base(id),
    g = train ? fit(id) : data[id];
  const initial = cost(ref, ref),
    now = cost(g, ref),
    a = cost(ref, ref, true),
    b = cost(g, ref, true);
  assert(initial > now && a > b, id + ' training or held-out course regression');
  const limits = ranges(ref);
  keys.forEach((k, i) => assert(g[k] >= limits[i][0] - 1e-6 && g[k] <= limits[i][1] + 1e-6));
  data[id] = g;
  result[id] = { training: [initial, now], heldOut: [a, b], reduction: +(100 * (1 - b / a)).toFixed(2) };
  console.log(id, +(100 * (1 - b / a)).toFixed(2) + '%', g.hz, g.stance, g.lead);
}
if (train) fs.writeFileSync(dest, JSON.stringify(data, null, 2) + '\n');
const folder = path.join(__dirname, '../qa');
fs.mkdirSync(folder, { recursive: true });
fs.writeFileSync(path.join(folder, 'costs.json'), JSON.stringify(result, null, 2));
