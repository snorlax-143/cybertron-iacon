// Impact choreography is sampled in a canonical world frame. A dent follows
// the plate it hit, debris inherits velocity once, a foot stays at its landing.
function constructionPose(t, u) {
  const prepare = phase(u, 2, 4, 7, 8),
    wind = phase(u, 6.56, 8.71, 9.154, 10.734);
  const smash = phase(u, 9.171, 10.948, 11.479, 13.546);
  const impact = settlePulse(u, 10.933, 17.6, 4.71);
  const bruise = pulse(u, 16.61, 0.39) + pulse(u, 29.18, 0.418) + 0.76 * uFire(u);
  const recoil = phase(u, 34.67, 36.566, 39.738, 43.516);
  const lean = phase(u, 18.32, 20.16, 22.665, 25.687);
  const swat = phase(u, 21.484, 22.317, 22.814, 24.329);
  const reach = phase(u, 25.086, 26.859, 28.18, 30.054);
  const stagger =
    settlePulse(u, 16.506, 10.8, 3.34) +
    0.65 * settlePulse(u, 29.176, 11.21, 2.9) +
    0.49 * settlePulse(u, 35.3, 9.82, 2.67);
  const sx = 0.063 * sin(t * 1.61);
  const yaw = -1.062 + 0.058 * sin(t * 0.67) + 0.216 * swat - 0.093 * wind - 0.047 * smash + 0.047 * stagger;
  // First shift the centre of mass above the supporting boot, then move the other boot.
  const transfer =
    -0.124 * pulse(u, 9.465, 0.384) +
    0.282 * pulse(u, 10.19, 0.461) -
    0.173 * pulse(u, 16.7, 0.351) +
    0.205 * pulse(u, 35.39, 0.448) -
    0.197 * pulse(u, 36.3, 0.471);
  const root = [
    5.353 + 1.221 * recoil - 0.922 * lean - 1.113 * smash + 0.34 * stagger + 0.29 * bruise,
    0,
    -0.57 + sx + transfer,
  ];
  let dy =
    -3.217 * smash -
    0.56 * prepare -
    0.917 * lean -
    0.654 * recoil -
    0.346 * bruise +
    0.121 * sin(t * 2.3) -
    0.169 * impact -
    0.126 * abs(transfer) +
    0.089 * wind;
  const bend =
    0.079 +
    0.295 * lean +
    0.419 * smash +
    0.028 * sin(t) -
    0.18 * bruise -
    0.174 * recoil +
    0.071 * impact -
    0.087 * stagger;
  const turn =
    0.086 * sin(t * 0.717) -
    0.286 * reach -
    0.31 * lean +
    0.303 * swat -
    0.215 * wind +
    0.25 * smash -
    0.211 * stagger;
  return {
    t,
    u,
    root,
    yaw,
    dy,
    bend,
    turn,
    prepare,
    wind,
    smash,
    impact,
    grunt: bruise,
    recoil,
    lean,
    swat,
    reach,
    stagger,
  };
}
function stepPlan(s, u) {
  const move =
    s > 0
      ? [
          [9.21, 0.63, 0.739, 0.724, 0.41],
          [12.294, 0.815, 0, 0, 0.32],
          [16.507, 0.492, 0.592, 0.216, 0.343],
          [17.849, 0.653, 0, 0, 0.213],
          [19.036, 0.681, -0.642, 0.286, 0.33],
          [23.955, 0.751, 0, 0, 0.282],
          [35.948, 0.662, 0.846, 0.277, 0.359],
          [41.59, 0.709, 0, 0, 0.367],
        ]
      : [
          [10.112, 0.564, -0.391, -0.323, 0.291],
          [13.152, 0.613, 0, 0, 0.201],
          [19.917, 0.46, -0.421, 0.057, 0.231],
          [24.816, 0.583, 0, 0, 0.187],
          [29.187, 0.572, 0.484, -0.311, 0.266],
          [30.431, 0.643, 0, 0, 0.269],
          [35.149, 0.694, 1.51, -0.435, 0.544],
          [40.804, 0.677, 0.311, -0.081, 0.257],
          [42.479, 0.636, 0, 0, 0.214],
        ];
  const base = [5.353 + s * 0.143, 0.936, -0.57 + s * 1.964];
  let last = base,
    foot = { p: base, arc: 0, tilt: 0, planted: true },
    strike = -100;
  for (const [at, d, dx, dz, h] of move) {
    if (u < at) break;
    const next = V(base, [dx, 0, dz]);
    foot = catchStep(u, at, d, last, next, h);
    if (u >= at + d) strike = at + d;
    last = next;
  }
  return { ...foot, strike };
}
function legRig(k, s) {
  const step = stepPlan(s, k.u);
  const foot = unpoint(step.p),
    hip = [s * 0.979, 5.19 + k.dy, 0],
    v = dist(hip, foot);
  // The central suspension carriage compresses before the foot can slide.
  if (v > 4.552) hip[1] = foot[1] + sqrt(max(0.01, 4.552 ** 2 - (hip[0] - foot[0]) ** 2 - (hip[2] - foot[2]) ** 2));
  let knee = ik(hip, foot, 1.972, 2.613, [s * (0.394 + 0.045 * k.stagger), 0, 1]);
  return { step, hip, knee, foot, yaw: -1.062 + s * 0.173 - k.yaw };
}
function inConstruction(k, fn) {
  return at(...k.root, k.yaw, () => tilt(0, 5.783 + k.dy, 0, k.bend, () => at(0, 2.119, 0, k.turn, fn)));
}
// Bottom of the clenched glove, measured in its own upright mesh space.
const knuckleExtent = 1.0812772,
  knuckleGround = [2.493, -0.026, 1.762];
const chestImpact = [-0.274, 0.108, 1.777];
function constructionArm(k, s) {
  const { t, u, smash, wind, prepare, lean, swat, reach, recoil, grunt, impact } = k;
  const a = [s * 2.612, 0.464, 0];
  let c = [s * (3.641 + 0.382 * sin(t + 0.9 * s)), -3.746 + 0.221 * sin(t * 1.14), 1.87 + 0.326 * s];
  c = mix(c, [s * 3.27, 1.134, 3.271], prepare * 0.55);
  let pole = [s, -0.54, -0.526];
  if (s > 0) {
    c = mix(c, [1.81, 4.376, 1.782], wind);
    const swing = phase(u, 9.418, 10.511, 10.632, 10.94);
    c = mix(c, [1.858, -0.243, 4.619], swing);
    // Aim the last link at a single spot on the basalt, in world space.
    const above = 1.883 * (1 - smooth(10.564, 10.946, u)) + 0.802 * smooth(11.479, 12.176, u);
    const goal = unpoint(V(knuckleGround, [0, knuckleExtent + above, 0]));
    c = mix(c, goal, smooth(0.657, 1, smash));
    c = V(c, unaxis([0, 1.969 * phase(u, 11.482, 12.018, 12.335, 13.368), 0]));
    pole = mix(pole, [1, 0.48, -0.253], smash * 0.976);
    c = mix(c, [0.21, -0.27, 4.688], reach);
    c = mix(c, [3.12, 0.632, 3.346], lean * 0.44 + grunt * 0.42);
  } else {
    c = mix(c, [-3.37, -1.093, 3.17], smash);
    c = mix(c, [-2.27, -0.79, 4.389], lean);
    c = mix(c, [0.576, -0.158, 4.283], swat);
    c = mix(c, [-4.526, -0.026, 1.812], wind * 0.51);
  }
  c = mix(c, [s * 3.6, 0.114, 2.812], recoil);
  c = limitReach(a, c, 5.27, 0.153);
  const b = ik(a, c, 2.532, 2.74, pole);
  const fist = clamp(
    0.518 + 0.623 * smash + 0.474 * wind + 0.341 * lean + 0.431 * swat + 0.148 * sin(t + s) - recoil * 0.528,
  );
  const axis = norm(sub(c, b));
  const lock = s > 0 ? phase(u, 10.592, 10.944, 11.508, 11.857) : 0;
  const tip = V(c, mix(mul(axis, 1.013), unaxis([0, -knuckleExtent, 0]), lock));
  return { a, b, c, fist, tip, axis, lock };
}
function hitPoint(t, u, part) {
  const k = constructionPose(t, u);
  if (part === 'shin') return at(...k.root, k.yaw, () => pt(...V(legRig(k, 1).knee, [0, 0, 0.735])));
  return inConstruction(k, () => {
    if (part === 'chest') return pt(...chestImpact);
    const a = constructionArm(k, part === 'smash' ? 1 : -1);
    return pt(...a.tip);
  });
}
function laserSpot(u) {
  return [-2.417 - 1.318 * sin(u * 3.77), 0.17, 1.62 + 0.72 * sin(u * 0.994)];
}
// The timing of the root and of each toe is identical in playback and seeks.
function rexBase(u) {
  const rush = phase(u, 12.71, 15.991, 16.625, 18.51),
    knock = phase(u, 21.5, 22.96, 23.127, 25.33),
    jaw = phase(u, 18.93, 20.321, 21.056, 22.717);
  return {
    x: -4.508 + rush * 1.844 + jaw * 2.069 - 0.943 * knock,
    z: -0.856 + knock * 1.212,
    yaw: 1.337 - 0.335 * knock + 0.036 * sin(u * 1.9),
    scale: 1,
  };
}
function dinoBase(typ, u) {
  if (!typ) return rexBase(u);
  const tr = typ === 1,
    br = typ === 2;
  const run = tr
    ? phase(u, 12.38, 16.433, 16.73, 19.2)
    : br
      ? phase(u, 5.18, 8.71, 11.4, 16.7)
      : phase(u, 18.92, 21.15, 22.81, 25.61);
  const x = tr ? -3.653 + run * 1.341 : br ? -9.51 + run * 0.953 : -9.95 + run * 1.127;
  return {
    x,
    z: tr ? 4.755 - run * 0.793 : br ? -5.14 : 1.93 - run * 0.163,
    yaw: tr ? 1.556 + 0.124 * run : br ? 1.066 : 0.821 - 0.144 * run,
    scale: tr ? 1.03 : br ? 1.139 : 0.981,
    run,
  };
}
function clawPose(typ, s, row, u, stride, air = 0) {
  const side = typ ? 1.136 : 1.101,
    base = typ ? row * 1.184 : 0.116 + 0.226 * s;
  const path = (h) => {
    const a = dinoBase(typ, h),
      x = s * side * a.scale,
      z = base * a.scale;
    const c = cos(a.yaw),
      v = sin(a.yaw);
    return { p: [a.x + c * x + v * z, 0.389 * a.scale, a.z + c * z - v * x], forward: [v, 0, c], scale: a.scale };
  };
  const slot = (s === 1 ? 0 : 0.5) + (row < 0 ? 0.424 : 0) + 0.137 * typ;
  const f = railFoot(gaits.dinosaur, u, slot, path, typ ? 0.96 : 1.322);
  let p = unpoint(f.p);
  p[1] = 0.389 + f.lift * stride;
  const home = [s * side, 0.389, base];
  if (air > 0.004) p = mix(p, [s * side, 0.474 + 0.469 * (s > 0 ? 1 : 0.18), base + 0.348 * s], air);
  const yaw = atan2(f.forward[0], f.forward[2]) - dinoBase(typ, u).yaw;
  return { p, yaw, planted: f.stance && air === 0, when: f.start, lift: f.lift * stride, home };
}
function flightFrame(t, u, fn) {
  const p = flying(u),
    r = phase(u, 24.37, 26.22, 28.81, 32.12);
  let yaw = 1.341 - (u * PI) / 11.5;
  const bank = phase(u, 27.348, 28.949, 29.419, 31.434);
  yaw += r * 0.56 + 0.646 * bank + phase(u, 32.19, 34.01, 40.61, 44.95) * (1.18 - 2 * TAU - yaw);
  return at(...p, yaw, () =>
    roll(0, 0, 0, -0.234 + 0.331 * sin(t * 1.49) + r * 0.314 - 0.672 * bank, () =>
      tilt(0, 0, 0, 0.052 + 0.104 * cos(t * 1.9) + 0.176 * r, fn),
    ),
  );
}
function wingFrame(t, s, fn) {
  return roll(0.465 * s, 0, 0, s * (0.278 * sin(t * 3.3) + 0.063), fn);
}
function wingBasis(t, u, s, fn) {
  return flightFrame(t, u, () => wingFrame(t, s, fn));
}
const releasedAt = 26.713,
  arrivalAt = 29.156;
function divePoint(t, u, s) {
  return wingBasis(t, u, s, () => pt(s * 0.979, -0.236, 1.314));
}
// The nose is the reference point, from the rack through to impact.
function warhead() {
  pipe([0, 0, -1.268], [0, 0, -0.544], 0.136, ivory, 0, ROUND);
  pipe([0, 0, -0.596], O, 0.159, yellow, 0, CONE);
  pipe([0, 0, -1.297], [0, 0, -1.117], 0.152, chili, 0, ROUND);
  for (let s of LR) bevel(s * 0.141, 0, -1.159, 0.129, 0.042, 0.223, chili);
}
function missile(t, u) {
  const f = clamp((u - releasedAt) / (arrivalAt - releasedAt));
  const launch = t - u + releasedAt;
  const a = divePoint(launch, releasedAt, -1),
    b = hitPoint(t - u + arrivalAt, arrivalAt, 'chest');
  const forward = wingBasis(launch, releasedAt, -1, () => M[2]);
  // The launch tangent matches the bore. The motor bends the flight path
  // towards the future position of the chest, not the current position.
  const start = V(a, mul(forward, 2.972)),
    end = V(mix(a, b, 0.662), [-0.626, 3.552, 1.466]);
  const v = mix(start, end, f);
  return mix(mix(mix(a, start, f), v, f), mix(v, mix(end, b, f), f), f);
}
function missileAxis(t, u) {
  const a = min(0.001, u - releasedAt),
    b = min(0.001, arrivalAt - u);
  return norm(sub(missile(t + b, u + b), missile(t - a, u - a)));
}
function missilePlume(t, u) {
  return V(missile(t, u), mul(missileAxis(t, u), -1.299));
}
function shotOverRift(t, u) {
  const c = constructionPose(t, u);
  const f = hitPoint(t, u, 'smash');
  const a = smooth(10.536, 12.354, u);
  const target = mix(f, [2.441, 1.591, 1.755], 0.783);
  return {
    ...view(target, -11.16 + 8.25 * a, 16.7 - 7.5 * a, 9.19 + 0.937 * a, 42),
    bank: 2.69 * c.smash,
    aperture: 1.547,
  };
}

// Copper scarring and an incandescent centre are in the hit surface frame.
function scorch(x, y, z, t, size) {
  if (t < 0 || t > 7.4) return;
  const life = 1 - smooth(5.81, 7.38, t),
    cooling = exp(-t * 2.22),
    r = size * (0.24 + 0.76 * smooth(0, 0.166, t)) * life;
  if (r < 0.005) return;
  at(x, y, z, 0, () =>
    scale(r, () => {
      orb(0, 0, 0, 0.479, 0.302, 0.027, 0x3c2340, 0, 0.776, 0.215, 0, LOBE);
      for (let i = 0; i < 9; i++) {
        let ang = i * 2.399;
        roll(0, 0, 0.014, ang, () => {
          const length = 0.313 + 0.482 * noise1(i + 673);
          bar([0, 0.094, 0], [0.083, length, 0.039], 0.037, i % 2 ? ink : brass, 0.217 * cooling);
          box(-0.008, 0.216, 0.021, 0.047, 0.392, 0.029, 0xff8127, 0.939 * cooling);
        });
      }
      if (cooling > 0.01) splat([0, 0, 0.071], [0.296, 0.291, 0.097], 0xff601e, cooling * 0.597, 1.248);
    }),
  );
}
function exhaleGas(a, b, v, w, heat, t, c) {
  if (w < 0.025) return;
  const y = norm(cross(v, abs(v[1]) > 0.896 ? X : Y)),
    x = cross(v, y);
  for (let j = 0; j < 38; j++) {
    const f = mod(noise1(931 + j * 361) + t * 1.741, 1),
      a0 = noise1(1717 + j) * TAU + t * 3.143;
    const r = w * (0.432 + 2.087 * f) * (1 + 0.218 * sin(t * 13.6 + j * 3.23));
    const p = V(mix(a, b, f), V(mul(x, r * 0.726 * sin(a0)), mul(y, r * 0.936 * cos(a0))));
    const q = V(v, mul(eddy(...p, t * 2.27), 0.223));
    const color = w > 0.18 ? dye(0xffdb7e, 0xff4317, smooth(0.023, 0.721, f)) : c;
    const s = 0.23 * r + 0.085 * w;
    splat(p, [s, 2.23 * s, s], color, heat * 0.274 * sin(f * PI), 1.623, q);
    if (j % 7 === 0) wisp(p, V(p, mul(q, 0.444)), w * 0.044, 0xfbf1bd, 0.596 * heat, 2.1);
  }
}
function detonation(origin, elapsed, size, axis = Y, code = 719) {
  if (elapsed < 0 || elapsed > 3.33) return;
  const u = elapsed / 3.33;
  eject(origin, axis, elapsed, 0.858 * size, 62, code, 0xffac44, 0x78564d, 10.737, 1.144);
  if (elapsed < 0.71)
    wavefront(
      V(origin, [0, 0.133, 0]),
      axis,
      size * (0.326 + sqrt(elapsed) * 4.553),
      size * (0.058 + 0.373 * elapsed),
      0xffc779,
      0.491 * (1 - smooth(0.01, 0.706, elapsed)),
      0.466,
      43,
      0.577,
    );
  for (let j = 0; j < 35; j++) {
    let s = code + j * 11;
    const f = clamp((elapsed - noise1(s + 44) * 0.234) / (1.556 + noise1(s + 136) * 1.451));
    if (f <= 0 || f >= 1) continue;
    const a = TAU * noise1(s + 1),
      r = size * (0.084 + sqrt(f) * 2.176 * noise1(s + 3));
    const wind = eddy(...origin, f * 3 + j * 0.187);
    const p = V(origin, [
      r * sin(a) + 0.312 * wind[0] + f * 1.34,
      0.242 + f * size * (1.87 + noise1(s + 8) * 2.117),
      r * cos(a) + 0.332 * wind[2],
    ]);
    const width = size * (0.126 + 0.662 * sqrt(f)) * (0.693 + 0.453 * noise1(s + 33));
    const color = dye(0xff9441, dye(0x563c45, 0xac795a, noise1(s + 89)), smooth(0.013, 0.315, f));
    splat(p, [width, 1.214 * width, width * 0.75], color, 0.27 * (1 - f) ** 1.46, 1.494 * exp(-9 * f), wind);
  }
}
function battleAir(t, u, camera) {
  // Multiple strata of ash. The upper ridge is further away and cooler.
  for (let i = 0; i < (low ? 119 : 256); i++) {
    const k = i * 1767 + 371,
      f = mod(t * 0.052 + noise1(k), 1),
      a = TAU * noise1(k + 17),
      r = 15 + 23 * noise1(k + 4);
    const high = i % 4 === 2;
    let p = [r * cos(a) + f * 4.71 - 2.3, 1.1 + noise1(k + 9) * (high ? 16 : 4.87), r * sin(a)];
    let w = 0.872 + 2.173 * noise1(k + 2);
    const c = high ? 0x6979a8 : 0xbb7655;
    splat(
      p,
      [w * 0.559, w * 1.971, w],
      c,
      0.087 * sin(f * PI) * smooth(13, 34, dist(p, camera.eye)) * smooth(14, 24, r),
      0.053,
      [1, 0.168 * sin(t * 0.42 + i), 0.196],
    );
  }
  for (let i = 0; i < 133; i++) {
    const k = i * 1453 + 931,
      z = 19 * (noise1(k + 5) - 0.5),
      x = cliffEdge(z);
    const f = mod(noise1(k) + t * (0.117 + 0.166 * noise1(k + 23)), 1);
    const drift = eddy(x, 1, z, t * 0.66);
    const p = V([x, -0.866 + f * (2.47 + noise1(k + 3) * 2.812), z], mul(drift, f * 0.531));
    const h = 0.131 + 0.518 * f;
    splat(
      p,
      [h, h * 1.293, h * 0.917],
      dye(0xff6816, 0x667195, smooth(0.192, 0.63, f)),
      0.116 * (1 - f),
      0.876 * (1 - f) ** 2,
      [0.39, 1, 0.041],
    );
    if (i % 3 === 1) wisp(p, V(p, mul([0.226 * drift[0], 1, 0.118], 0.178)), 0.017, 0xffac27, 0.926 * (1 - f), 1.35);
  }
  // Both release and recovery have a short forearm trace on the strike side.
  for (const [part, start, end] of [
    ['smash', 9.426, 11.287],
    ['swat', 21.656, 22.841],
  ]) {
    const k = phase(u, start, start + 0.304, end - 0.208, end);
    if (k > 0.01) wake((h) => hitPoint(h, u - t + h, part), t, 0.163, 12, 0.237, 0xf49dff, 0.327 * k, 1.348, 0.132);
  }
  const dive = phase(u, 23.717, 25.384, 28.918, 32.341);
  if (dive > 0.001)
    for (let side of LR)
      wake(
        (h) => wingBasis(h, u - t + h, side, () => pt(side * 3.91, 0.08, -1.096)),
        t,
        0.566,
        17,
        0.043,
        0xece7ca,
        0.548 * dive,
        0.539,
        0.47,
      );
}
// A closed outcrop with undercut beds, a harder cap and a tilted split.
// All of these samples depend on the column id, not the simulation RNG.
function erodedPillar(index, z, w, h, bottom, color) {
  const count = 8,
    seed = index * 439.17;
  const edge = Array.from({ length: count }, (_, k) => 0.79 + 0.28 * noise1(seed + k * 19));
  const drift = 0.232 * sin(index * 2.17),
    angle = 0.093 * sin(index * 0.942);
  let layer;
  const shelves = [
    [0, 1.1, 0.65],
    [0.433, 1, 0.89],
    [0.477, 0.906, 0.678],
    [0.504, 1, 1.04],
    [0.762, 0.849, 0.966],
    [0.821, 0.943, 0.69],
    [0.863, 0.98, 1.23],
    [0.963, 0.876, 1.091],
    [1, 0.694, 1.24],
  ];
  const base = [0, bottom, z],
    top = [w * drift, bottom + h + 0.034 * w, z];
  for (const [level, r, k] of shelves) {
    const ring = edge.map((v, i) => {
      const a = (i * TAU) / count + 0.18;
      const width = w * r * v * (0.985 + 0.036 * sin(index + a * 3 + level * 7));
      return [
        drift * level * w + sin(a) * width,
        bottom + h * level + w * (angle * sin(a) + 0.029 * cos(a * 3 + index)),
        z + cos(a) * width * 0.638,
      ];
    });
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      if (!layer) tri(base, ring[j], ring[i], color, 0, 0.88, 0.03, 11);
      else panel(layer[i], layer[j], ring[j], ring[i], tint(color, k * (0.961 + 0.054 * edge[i])), 0, 0.82, 0.05, 11);
      if (level === 1) tri(ring[i], ring[j], top, dye(color, 0xffb473, 0.342), 0, 0.89, 0.04, 11);
    }
    layer = ring;
  }
}
// Thin basalt veneers break into individual wedges at the fractured edge.
// The raised band stops before the combatants' stance area.
function faultLips() {
  for (const s of LR) {
    for (let j = 0; j < 76; j++) {
      const id = j + 131 * (s + 1),
        z = -17.5 + j * 0.447;
      const d = 0.084 + 0.193 * noise1(id * 7.35 + 1),
        l = 0.178 + 0.211 * noise1(id * 31 + 2);
      const x = cliffEdge(z) + s * (0.498 + 0.104 * sin(z * 0.93));
      const c = dye(0x813931, 0xbc724d, noise1(id * 6.67));
      at(x, -0.062, z, 0.13 * sin(id * 3.11), () => {
        roll(0, 0, 0, s * (-0.085 + 0.123 * sin(id)), () => {
          bevel(s * d * 0.56, 0, 0, d * 1.18, 0.083 + 0.068 * noise1(id * 0.391), l, c, 0, 0.77, 0.044, 11);
          plate(-s * 0.011, -0.134, 0, 0.063, 0.211, l * 0.87, 0x632b2e, 0, 0.81, 0.053, 11);
          if (j % 3 !== 1) box(-s * 0.046, -0.176, 0.022, 0.014, 0.013, l * 0.49, 0xff6424, 0.403);
        });
      });
    }
  }
}
function additionalScenery() {
  // Distant caldera rim and dark, layered foreground stone. Keep the
  // twelve-unit central action field open to a camera from any quadrant.
  for (let i = 0; i < 61; i++) {
    const a = (TAU * i) / 61,
      r = 38 + noise1(i * 761) * 21;
    const h = 7 + 13.5 * noise1(i * 341);
    at(r * sin(a), -6, r * cos(a), a, () => {
      const col = dye(0x493f64, 0x9c7164, noise1(i * 971 + 357));
      obj(WEDGE, 0, h * 0.396, 0, 8.61, h, 8.426, col, 0, 0.829, 0.058, 11);
      for (let n = 0; n < 3; n++)
        cut(
          0.785 * n,
          h * (0.19 + n * 0.269),
          0.446,
          8.371 - n * 0.64,
          0.681,
          8 - n * 0.721,
          tint(col, 1.23),
          0,
          0.818,
          0.018,
          11,
        );
    });
  }
  for (let side of LR)
    for (let i = 0; i < 18; i++) {
      const z = -9.77 + 20.3 * noise1(i * 7743 + side * 61);
      const x = side * (13.095 + noise1(i * 211 + side) * 2.11);
      roll(x, -0.534, z, 0.483 * sin(i), () => {
        const h = 0.496 + noise1(i * 13 + 73) * 1.877;
        obj(ROCK, 0, 0, 0, 0.536, h, 0.915, 0x583943, 0, 0.82, 0.06, 11);
        obj(ROCK, 0.29, h * 0.28, -0.291, 0.332, h * 0.74, 0.728, 0x7e4941, 0, 0.854, 0.08, 11);
      });
    }
}
function armourService(s, span, scale, rivetHue = tin) {
  for (const k of LR) {
    const x = s * (k * 0.37) * scale;
    pipe([x, span * 0.14, 0.452 * scale], [x, span * 0.934, 0.47 * scale], 0.038 * scale, steel, 0, ROUND);
    pipe([x, span * 0.167, 0.458 * scale], [x, span * 0.57, 0.47 * scale], 0.061 * scale, ink, 0, OCT);
    cut(x, span * 0.554, 0.478 * scale, 0.166 * scale, 0.051 * scale, 0.171 * scale, rivetHue);
    for (let j = 0; j < 4; j++)
      box(x, span * (0.226 + 0.055 * j), 0.515 * scale, 0.07 * scale, 0.021 * scale, 0.044 * scale, chrome);
  }
}
function neckServo(typ, w, h, L, open) {
  const metal = typ === 0 ? tin : yellow;
  bounceBox(0, 0.268, L * 0.409, 1.731 * w, h * 1.339, L * 1.133, typ === 0 ? slate : amber);
  for (let s of LR) {
    bar([s * 0.86 * w, h * 1.26, 0.041], [s * 0.993 * w, 0.22 + h * 0.711, 0.636], 0.058, metal, 0, 0.096, CUT);
    for (let j = 0; j < 3; j++) {
      const x = s * (0.783 - 0.035 * j) * w,
        y = h * 0.863 + 0.113;
      bar([x, y, L * (0.385 + j * 0.096)], [x * 0.913, y - 0.078, L * (0.423 + j * 0.096)], 0.032, ink);
    }
    pipe([s * w * 0.755, -0.071, 0.041], [s * w * 0.806, -0.316 - 0.383 * open, 0.251], 0.058, chrome, 0, ROUND);
    at(w * s, -0.011, -0.138, (PI * s) / 2, () => {
      for (let j = 0; j < 8; j++)
        roll(0, 0, 0, j * PI * 0.25, () => bevel(0, 0.226, 0.095, 0.033, 0.046, 0.066, chrome));
    });
  }
  bevel(0, -0.054, 0.302, w * 1.146, 0.231, 0.262, 0x481736);
  if (open > 0.2)
    for (let n = 0; n < 3; n++)
      drum(0, -0.107 - n * 0.079, 0.347, 0.221 - n * 0.031, 0.052, n % 2 ? ink : 0xff611b, 0.57 * open, OCT);
}
function cabDetail() {
  for (let s of LR) {
    // Operator grab bars, hydraulic looms and warning striping on the back.
    sweep(
      [
        [s * 0.671, -0.884, -1.245],
        [s * 1.313, -0.764, -1.736],
        [s * 1.72, 0.331, -1.861],
        [s * 1.46, 1.342, -1.032],
      ],
      0.096,
      purple,
      0,
      8,
    );
    for (let j = 0; j < 6; j++) {
      let y = -0.75 + j * 0.266;
      bevel(s * 1.536, y, -1.594, 0.757, 0.127, 0.221, lime);
      box(s * 1.538, y, -1.722, 0.547, 0.049, 0.051, olive);
    }
    pipe([s * 1.88, -1.08, -1.419], [s * 1.88, 1.207, -1.448], 0.031, chart);
    at(s * 1.721, 0.106, 1.093, s * 0.39, () => {
      for (let i = 0; i < 5; i++)
        roll(0, 0.223 - 0.112 * i, 0, 0.253, () => bevel(0, 0, 0, 0.328, 0.055, 0.174, i % 2 ? 0x28243f : yellow));
    });
  }
}
