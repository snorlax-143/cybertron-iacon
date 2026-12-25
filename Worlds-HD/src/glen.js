// All footprints are committed after the final collision projection.
// Heights are sampled at each individual hoof rather than under the body.
const terrainFeet = {
  keeper: [
    [-gaits.herder.width, -0.048, 0],
    [gaits.herder.width, 0.048, 0.5],
  ],
  sheep: [
    [-0.177, 0.306, 0],
    [0.177, 0.306, 0.5],
    [-0.177, -0.306, 0.581],
    [0.177, -0.306, 0.081],
  ],
  dog: [
    [-0.141, 0.351, 0, 0.013],
    [0.141, 0.351, 0.5, 0.162],
    [-0.141, -0.351, 0.528, 0.519],
    [0.141, -0.351, 0.028, 0.681],
  ],
};
const keeperScale = 1.144;
function keeperStaff(dt) {
  let a = herder,
    c = cos(a.yaw),
    s = sin(a.yaw);
  const home = (x, z) => [a.x + keeperScale * (x * c + z * s), a.z + keeperScale * (z * c - x * s)];
  const [x, z] = home(0.573, 0.244);
  const r = a.crook ?? (a.crook = { p: [x, alt(x, z), z], u: 1, step: 0, age: 1 });
  r.age += dt;
  const distance = hypot(x - r.p[0], z - r.p[2]);
  if (r.u === 1 && r.age > 0.356 && distance > 0.13 && (!a.support.feet[1].planted || distance > 0.233)) {
    r.from = r.p;
    const vx = a.x - (a.staffX ?? a.x),
      vz = a.z - (a.staffZ ?? a.z);
    const tx = x + clamp(vx / dt, -0.45, 0.45) * 0.636,
      tz = z + clamp(vz / dt, -0.45, 0.45) * 0.636;
    r.to = [tx, alt(tx, tz), tz];
    r.u = 0;
    r.age = 0;
    r.step++;
  }
  if (r.u < 1) {
    r.u = min(1, r.u + dt / 0.38);
    const f = swingPose(gaits.herder, r.u);
    r.p = mix(r.from, r.to, f.f);
    r.p[1] = max(alt(r.p[0], r.p[2]), r.p[1]) + 0.63 * f.lift;
  }
  a.staffX = a.x;
  a.staffZ = a.z;
}
function stockSteps(t, dt) {
  walkSupport(herder, gaits.herder, keeperScale, terrainFeet.keeper, alt, dt, 1.036);
  keeperStaff(dt);
  const boots = herder.support.feet;
  springPose(herder, 'sway', 0.041 * (boots[0].arc - boots[1].arc), 13.72, 0.83, dt);
  const drive = dog.speed;
  const yawRate = shortestAngle(dog.support?.yaw ?? dog.yaw, dog.yaw) / dt;
  const b = walkSupport(dog, gaits.collie, 1, terrainFeet.dog, alt, dt, 1.026);
  const weight = b.feet.reduce((w, f) => w + (f.planted ? 1 : 1 - clamp(f.arc * 1.536)), 0) / 4;
  springPose(dog, 'load', weight, 22.7, 0.766, dt);
  springPose(dog, 'bank', clamp(-0.026 * yawRate, -0.169, 0.169), 13, 0.81, dt);
  const thrust = clamp((drive - (dog.oldSpeed ?? drive)) / dt, -8, 7.5);
  dog.oldSpeed = drive;
  springPose(dog, 'pitch', -0.013 * thrust, 11.9, 0.858, dt);
  springPose(dog, 'brush', dog.bank.x * 2.768 + 0.09 * sin(5 * t), 8.548, 0.76, dt);
  springPose(
    dog,
    'ear',
    0.028 * thrust + 0.148 * cos(TAU * b.phase) + 0.341 * pulse(t - whistle, 0.341, 0.119),
    18.24,
    0.521,
    dt,
  );
  for (let a of sheep) {
    const b = walkSupport(a, gaits.ewe, a.size, terrainFeet.sheep, alt, dt);
    const yawRate = shortestAngle(a.prevAngle ?? a.yaw, a.yaw) / dt;
    springPose(
      a,
      'bell',
      clamp(-0.076 * yawRate - 0.224 * a.stride * sin(b.phase * TAU), -0.39, 0.39),
      13.3,
      0.41,
      dt,
    );
    a.prevAngle = a.yaw;
  }
  grassStep(t);
}
// Recover the ankle in object space. Its orientation is still determined by
// the normal and yaw at landing, so turning the root cannot pivot a hoof.
function sole(f, r) {
  const up = gradient(f.p[0], f.p[2]);
  const dir = [sin(f.yaw), 0, cos(f.yaw)];
  const right = norm(cross(up, dir)),
    front = cross(right, up);
  const x = norm(unaxis(right)),
    n = norm(unaxis(up)),
    v = norm(unaxis(front));
  const y = V(mul(n, cos(f.tilt)), mul(v, sin(f.tilt)));
  return { p: V(unpoint(f.p), mul(y, r)), x, y, z: cross(x, y), foot: f };
}
function groundLimb(start, foot, joint, g, pole) {
  // The shoulder blade or hip slides under the coat at full extension.
  const top = limitReach(joint, start, g.a + g.b - 0.002, 0.014);
  const hinge = ik(top, joint, g.a, g.b, pole);
  return { top, hinge, joint, foot, travel: dist(start, top) };
}
function sheepLimb(a, s, row, h, pitch, lean) {
  const f = a.support.feet[(row > 0 ? 0 : 2) + (s > 0 ? 1 : 0)];
  const foot = sole(f, 0.059);
  const x = 0.177 * s,
    z = row * 0.306;
  const start = [x, h - 0.096 - z * sin(pitch) + x * sin(lean), z];
  const pastern = norm(
    mix(
      [0, 0.921, -0.18 - row * (0.132 + 0.176 * f.arc) * a.stride],
      norm(sub(start, foot.p)),
      smooth(0.473, 0.613, dist(start, foot.p)),
    ),
  );
  const joint = V(foot.p, mul(pastern, 0.121));
  return groundLimb(start, foot, joint, gaits.ewe, [s * 0.067, 0, row > 0 ? -1 : 1]);
}
function dogLimb(a, s, row, h, pitch, lean) {
  const f = a.support.feet[(row > 0 ? 0 : 2) + (s > 0 ? 1 : 0)],
    foot = sole(f, 0.054);
  const x = 0.121 * s,
    z = row * 0.306;
  const start = [x, h - 0.018 - z * sin(pitch) + x * sin(lean), z];
  const bias = [0, 1, -0.216 - (row < 0 ? 0.808 : 0.056) * a.stride - 0.146 * f.arc];
  const metacarpal = norm(mix(bias, norm(sub(start, foot.p)), smooth(0.443, 0.685, dist(start, foot.p))));
  const length = 0.126 - 0.031 * f.arc + (row < 0 ? 0.039 : 0);
  const joint = V(foot.p, mul(metacarpal, min(length, max(0.016, dist(start, foot.p) - 0.16))));
  return groundLimb(start, foot, joint, gaits.collie, [s * 0.065, 0, row > 0 ? -1 : 1]);
}
function bootsAt(s, bob) {
  const f = herder.support.feet[s > 0 ? 1 : 0],
    foot = sole(f, 0.121);
  const start = [s * 0.117 + herder.sway.x, 0.803 + bob, -0.008];
  return groundLimb(start, foot, foot.p, gaits.herder, [s * 0.163, 0, 1]);
}
function gripAt(a, b, g, t) {
  // Fixed ferrule-to-grip length. The wrist follows the moving stick.
  const wish = [0.506 + 0.031 * sin(g), 1.106, 0.219 + 0.058 * cos(g)];
  return V(b, mul(norm(sub(wish, b)), 1.094));
}

function flockHeight(a, t) {
  return 0.675 + gaits.ewe.bob * sin(a.support.phase * 2 * TAU) * a.stride + 0.006 * sin(t * 3.4 + a.index * 0.141);
}
function dogSpine(a, t, pitch) {
  const run = smooth(1.19, 3.891, a.speed),
    v = a.stride,
    g = a.support.phase * TAU;
  const h =
    0.527 + gaits.collie.bob * v * sin(g * 2 + 0.78) + 0.012 * sin(6.1 * t) + (0.427 - a.load.x) * 0.057 * run;
  const b = pitch - 0.095 * run * sin(g + 0.848) + a.pitch.x;
  return { run, v, g, h, b };
}
function keeperBob(a, t) {
  return gaits.herder.bob * sin(a.support.phase * 2 * TAU) * a.stride + 0.005 * sin(t * 2.576);
}

// One 16 x 16 unit field for the actors. Write only in simulation, not in
// rendering, so the same instant always produces the same flattened stems.
const pressure = { width: 128, data: new Uint8Array(128 * 128), version: 0 };
const grassKicks = Array.from({ length: 192 }, () => ({ active: false }));
let nextKick = 0;
function pressGrass(a, strength, radius, t) {
  const w = pressure.width;
  for (const foot of a.support.feet) {
    if (!foot.planted) continue;
    const p = foot.p,
      u = (p[0] / 16 + 0.5) * w - 0.5,
      v = (p[2] / 16 + 0.5) * w - 0.5;
    const r2 = ((radius * w) / 16) ** 2;
    for (let j = floor(v) - 2; j <= floor(v) + 3; j++)
      for (let i = floor(u) - 2; i <= floor(u) + 3; i++) {
        const d = 1 - ((i - u) ** 2 + (j - v) ** 2) / r2;
        if (d <= 0 || i < 0 || j < 0 || i >= w || j >= w) continue;
        const offset = j * w + i;
        pressure.data[offset] = max(pressure.data[offset], round(strength * d * d * (3 - 2 * d)));
      }
    if (foot.since === 0 && a.speed > 0.49) {
      const j = nextKick++ % grassKicks.length;
      const k = grassKicks[j];
      k.active = true;
      k.p = p;
      k.time = t;
      k.i = j;
      k.force = clamp(a.speed * 0.3, 0.21, 1.2);
      k.axis = [-sin(foot.yaw), 0, -cos(foot.yaw)];
    }
  }
}
function grassStep(t) {
  pressure.version++;
  const b = pressure.data;
  if (!t) {
    b.fill(0);
    nextKick = 0;
    for (const k of grassKicks) k.active = false;
  } else for (let i = 0; i < b.length; i++) b[i] = (b[i] * 246) >> 8;
  for (let a of sheep) pressGrass(a, 205, 0.203 * a.size + 0.095, t);
  pressGrass(dog, 244, 0.356, t);
  pressGrass(herder, 255, 0.334, t);
}
function lastTracks(t) {
  for (const k of grassKicks) {
    if (!k.active) continue;
    const age = t - k.time;
    if (age < 0 || age > 0.804) continue;
    const f = age / 0.804,
      r = 0.042 + 0.114 * sqrt(f) * k.force;
    const o = V(k.p, mul(k.axis, age * k.force * 0.48));
    o[1] += 0.13 + 0.14 * sin(f * PI);
    splat(o, [r * 0.725, r * 1.521, r], 0xfddf87, k.force * 0.182 * (1 - f) ** 1.432, 0.102, V(k.axis, [0, 0.69, 0]));
    for (let j = 0; j < 3; j++) {
      const s = k.i * 117 + j * 541,
        v = V(mul(k.axis, 0.31 * k.force), [noise1(s) - 0.5, 1.053 + 1.187 * noise1(s + 231), noise1(s + 12) - 0.5]);
      let p = V(k.p, mul(v, age));
      p[1] += 0.024 - 4.28 * age * age;
      if (p[1] < k.p[1] + 0.011) continue;
      const d = [0.012 * cos(s + age * 9), 0.025 * sin(s + age * 9), 0.032 * cos(age * 4 + s)];
      if (j === 0 && k.force > 0.42) twig(p, V(p, d), 0.006, 0xb8bc3a, HEX);
      else puff(p, 0.008 + noise1(s + 6) * 0.011, 0xffd661, 1.136 * k.force * (1 - f), 1);
    }
  }
}
