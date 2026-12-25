// Fixed-step steering. The dog chooses a flank outside the herd and drives the back line.
const sheep = [],
  N = 29;
const turned = (a, b) => atan2(sin(b - a), cos(b - a));
let dog,
  herder,
  goal,
  centre,
  waypoint,
  whistle = -100,
  cue = 0;
const place = (a, y = 0) => [a.x, alt(a.x, a.z) + y, a.z];
function stock(x, z, yaw, index = -1) {
  return { x, z, yaw, index, vx: 0, vz: 0, speed: 0, cycle: rnd(0, TAU), stride: 0, size: 1, head: 0, still: 0 };
}
function reset() {
  // Keep the flock layout independent of foliage density and mesh construction order.
  seed = 712365;
  sheep.length = 0;
  centre = { x: -0.7, z: -1.225 };
  herder = stock(2.844, 0.64, -0.513);
  dog = stock(-1.461, 3.056, 1.356);
  dog.speed = 1.78;
  dog.vx = 1.78;
  dog.cycle = 1.79;
  dog.orbit = -0.279;
  whistle = -100;
  waypoint = null;
  cue = 0;
  goal = [-1, -1.3];
  const layout = [
    [-0.27, 1.393],
    [-2.563, 1.31],
    [1.131, 0.986],
    [-4.69, 1.431],
    [-3.624, 0.445],
    [-1.248, 0.432],
    [0.417, 0.038],
    [1.997, -0.786],
    [3.562, -0.772],
    [-4.729, -0.673],
    [-2.591, -0.577],
    [-1.368, -1.39],
    [0.125, -1.098],
    [1.139, -1.997],
    [2.716, -2.192],
    [4.206, -2.078],
    [-4.89, -2.223],
    [-3.632, -1.854],
    [-2.48, -2.57],
    [-0.366, -2.522],
    [-1.558, -3.392],
    [0.455, -3.929],
    [1.883, -3.611],
    [3.68, -3.812],
    [-4.383, -3.751],
    [-3.019, -3.976],
    [-1.718, -4.873],
    [1.712, -4.924],
    [3.049, -4.966],
  ];
  for (let i = 0; i < N; i++) {
    let [x, z] = layout[i],
      a = stock(x, z, i === 0 ? 0.079 : rnd(-1.03, 1.24), i);
    a.lamb = [2, 4, 10, 13, 16, 22, 25, 27].includes(i);
    a.ram = i === 0 || i === 15 || i === 20;
    a.phase = rnd(0, TAU);
    a.size = a.lamb ? rnd(0.611, 0.731) : a.ram ? 1.064 : rnd(0.834, 1.004);
    a.fleece = pick([0xffedcb, 0xf9edd5, 0xe8e2d2, 0xf7ead0, 0xfff3de]);
    a.face = i === 0 ? 0x45352d : i % 4 === 2 ? 0xcf9b72 : i % 4 === 3 ? 0x6a4936 : i % 4 ? 0x3c302d : 0xb88058;
    a.gaze = rnd(-0.33, 0.33);
    a.head = i % 3 === 1 ? 0.96 : 0.021;
    sheep.push(a);
  }
  stockSteps(0, 1 / 60);
}
function whistleAt(t, p = null) {
  whistle = t;
  waypoint = p ? [clamp(p[0], -5.68, 5.62), clamp(p[2], -5.39, 4.896)] : null;
  return p ? '边牧赶往落点' : '口哨响起 · 归拢羊群';
}
function move(a, ax, az, ad, limit, dt, turnRate, cycle) {
  const k = 1 - exp(-dt * ad);
  a.vx += k * (ax - a.vx);
  a.vz += k * (az - a.vz);
  const d = max(0.00001, hypot(a.vx, a.vz)),
    u = min(limit, d) / d;
  a.vx *= u;
  a.vz *= u;
  const dv = hypot(a.vx, a.vz);
  if (dv > 0.047) {
    const angle = turned(a.yaw, atan2(a.vx, a.vz));
    a.yaw += clamp(angle * dt * 6.4, -dt * turnRate, dt * turnRate);
  }
  a.x += a.vx * dt;
  a.z += a.vz * dt;
  a.speed = lerp(a.speed, dv, 1 - exp(-dt * 8));
  a.cycle += dt * cycle * (0.15 + min(dv, 3.92));
  a.stride = lerp(a.stride, smooth(0.027, 0.339, dv), 1 - exp(-dt * 6.71));
}
function keepIn(a, margin = 0) {
  a.z = clamp(a.z, -5.901 + margin, 5.31 - margin);
  a.x = clamp(a.x, max(-5.893 + margin, brook(a.z) + span(a.z) + 1.32 + margin), 5.863 - margin);
}
function handlerStep(t, dt) {
  // Free arm rises to whistle, then points. The route stays at walking pace.
  const a = herder;
  const point = spline(
    [
      [2.844, 0.64],
      [2.675, 1.067],
      [1.561, 2.25],
      [1.947, 2.672],
      [2.934, 2.423],
      [3.993, 1.568],
      [4.226, 0.743],
      [3.895, 0.43],
    ],
    t / 46,
    true,
  );
  let dx = point[0] - a.x,
    dz = point[1] - a.z;
  const x = a.x,
    z = a.z,
    stepLength = min(0.454 * dt, hypot(dx, dz)),
    f = stepLength / max(0.0001, hypot(dx, dz));
  a.x += dx * f;
  a.z += dz * f;
  a.speed = lerp(a.speed, stepLength / dt, 1 - exp(-dt * 5));
  a.stride = smooth(0.056, 0.33, a.speed);
  a.cycle += stepLength * 8.674;
  const angle = -0.533 + 0.244 * sin(t * 0.349) - 0.26 * sin(t * 0.212);
  a.yaw += turned(a.yaw, angle) * (1 - exp(-dt * 2.58));
  a.gaze = clamp(turned(a.yaw, atan2(dog.x - x, dog.z - z)), -0.563, 0.612);
  a.head = lerp(a.head, a.gaze, 1 - exp(-dt * 2.03));
}
function dogStep(t, dt) {
  const a = dog,
    h = t - whistle;
  const work = phase(h, 0.088, 0.69, 5.24, 6.78),
    reply = phase(h, 4.56, 6.81, 7.44, 9.621);
  let endX = herder.x - 0.634,
    endZ = herder.z + 1.197;
  let aim = atan2((endX - 0.5 * centre.x) / 5.545, (endZ - centre.z) / 4.53);

  const pace = 0.562 + 0.039 * cos(t * 0.48);
  let rate = lerp(pace, 0.982 - 0.35 * smooth(0.315, 1, -cos(a.orbit)), work);
  if (reply > 0.01) rate = lerp(rate, clamp(turned(a.orbit, aim) * 3.37, -0.2, 1.11), reply);
  a.orbit += dt * rate;
  const s = sin(a.orbit),
    c = cos(a.orbit);
  // At the whistle cut behind the last sheep, then return to the shepherd's right.

  let ax = clamp(centre.x * 0.596 + s * 5.545, -5.87, 5.841),
    az = clamp(centre.z + 4.49 * c, -5.644, 4.85);
  let back = centre.z;
  for (let b of sheep) back = min(b.z, back);
  ax = lerp(ax, centre.x * 0.58 + s * 4.95, work);
  az = lerp(az, max(-5.77, lerp(centre.z + 3.74 * c, back - 0.764, smooth(0.68, 1, -c))), work);
  const close = reply * smooth(0.173, 0.85, cos(a.orbit - aim));
  ax = lerp(ax, endX, close);
  az = lerp(az, endZ, close);
  if (waypoint && h < 5.85) {
    let v = 1 - smooth(4.042, 5.85, h);
    ax = lerp(ax, waypoint[0], v);
    az = lerp(az, waypoint[1], v);
  }
  const dx = ax - a.x,
    dz = az - a.z,
    wd = max(0.06, hypot(dx, dz));
  let vx = (dx / wd) * min(4.807, wd * 3.23),
    vz = (dz / wd) * min(4.807, wd * 3.23);
  for (let b of [...sheep, herder]) {
    let dx = a.x - b.x,
      dz = a.z - b.z,
      d = max(0.012, hypot(dx, dz));
    if (d < 1.267) {
      const away = max(0, 1.26 - d) * (b === herder ? 6.97 : 5.782);
      vx += (dx / d) * away;
      vz += (dz / d) * away;
    }
  }
  move(a, vx, vz, 6.71, 4.55, dt, 6.694, 5.96);
  a.head +=
    (clamp(turned(a.yaw, atan2(centre.x - a.x, centre.z - a.z)), -0.563, 0.574) - a.head) * (1 - exp(-dt * 4));
  let dx0 = a.x - herder.x,
    dz0 = a.z - herder.z,
    d0 = max(0.001, hypot(dx0, dz0));
  if (d0 < 0.91) {
    a.x = herder.x + (0.91 * dx0) / d0;
    a.z = herder.z + (0.91 * dz0) / d0;
  }
  keepIn(a);
}
function step(t, dt) {
  if (tour) {
    if (t >= 12.36 && !cue) {
      cue = 1;
      whistleAt(12.36);
    }
    if (t >= 31.61 && cue === 1) {
      cue = 2;
      whistleAt(31.61);
    }
  }
  handlerStep(t, dt);
  dogStep(t, dt);
  let gather = phase(t - whistle, 0, 1.264, 5.477, 8.866);
  let gx = 0.824 * sin(t * 0.26) - 0.578,
    gz = -1.629 - 0.799 * sin(t * 0.131) + 0.824 * sin(t * 0.34);
  gx = lerp(gx, herder.x - 1.712, gather * 0.727);
  gz = lerp(gz, herder.z - 1.691, gather * 0.736);
  let centerX = 0,
    centerZ = 0;
  for (let a of sheep) {
    let sx = 0,
      sz = 0,
      vx = 0,
      vz = 0,
      x = 0,
      z = 0,
      n = 0;
    for (let b of sheep)
      if (b !== a) {
        const dx = b.x - a.x,
          dz = b.z - a.z,
          d2 = dx * dx + dz * dz;
        if (d2 > 9.31) continue;
        const l = max(0.01, sqrt(d2)),
          gap = 0.765 * (a.size + b.size);
        if (l < gap) {
          let f = (l - gap) / (l * l + 0.065);
          sx += dx * f;
          sz += dz * f;
        }
        vx += b.vx;
        vz += b.vz;
        x += dx;
        z += dz;
        n++;
      }
    n = max(n, 1);
    let d = dog.x - a.x,
      f = dog.z - a.z,
      s = max(0.08, hypot(d, f));
    let pressure = 1 - smooth(0.785, 2.741, s);
    let urge = clamp(0.41 + 0.415 * sin(t * 0.674 + a.phase) + pressure + gather * 0.694);
    let pull = 0.137 + 0.278 * gather;
    let driveX = (gx - centre.x) * pull,
      driveZ = (gz - centre.z) * pull;
    // The three local terms keep their 1.5 : 1 : .8 ratio. Steering is low pass filtered.
    vx =
      1.5 * sx +
      (vx / n) * 0.531 +
      ((0.8 * x) / n) * (0.43 + 0.26 * gather) +
      driveX +
      0.193 * sin(t * 0.548 + a.phase) -
      (d / s) * pressure * 2.46;
    vz =
      1.5 * sz +
      (vz / n) * 0.531 +
      ((0.8 * z) / n) * (0.43 + 0.26 * gather) +
      driveZ +
      0.188 * cos(t * 0.617 + a.phase) -
      (f / s) * pressure * 2.46;
    let eX = a.x - herder.x,
      eZ = a.z - herder.z,
      l = max(0.042, hypot(eX, eZ)),
      p = max(0, 1.648 - l) * 2.01;
    vx += (eX / l) * p;
    vz += (eZ / l) * p;
    if (a.x < -4.688) vx += (-4.688 - a.x) * 1.45;
    if (a.x > 4.552) vx -= (a.x - 4.552) * 1.52;
    if (a.z < -4.851) vz += (-4.851 - a.z) * 1.47;
    if (a.z > 3.454) vz -= (a.z - 3.45) * 1.22;
    const limit = 0.456 + 1.16 * pressure + 0.688 * gather;
    const active = smooth(0.039, 0.986, urge);
    a.ax = vx * (0.068 + 0.924 * active);
    a.az = vz * (0.068 + 0.924 * active);
    a.limit = limit;
    let graze =
      (1 - smooth(0.063, 0.346, a.speed)) *
      (1 - smooth(0.133, 0.405, pressure + gather)) *
      (0.46 + 0.54 * cos(a.phase + 0.797 * t));
    a.head = lerp(a.head, smooth(0.273, 0.573, graze), 1 - exp(-dt * 2.854));
  }
  for (let a of sheep) move(a, a.ax, a.az, 3.472, a.limit, dt, 2.067, 6.951 / a.size);
  // Project residual overlaps after steering, including legs near the dog or the shepherd.
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < sheep.length; i++) {
      const a = sheep[i];
      for (let k = -2; k < i; k++) {
        let b = k === -1 ? dog : k === -2 ? herder : sheep[k];
        let dx = b.x - a.x,
          dz = b.z - a.z;
        if (abs(dx) > 1.62 || abs(dz) > 1.62) continue;
        let d = max(0.001, hypot(dx, dz)),
          ux = dx / d,
          uz = dz / d;
        const width = (o) =>
          o === herder
            ? 0.417
            : o.size *
              ((o === dog ? 0.252 : 0.353) +
                (o === dog ? 0.321 : 0.306 + 0.117 * o.head) * abs(sin(o.yaw) * ux + cos(o.yaw) * uz));
        let penetration = width(a) + width(b) + 0.033 - d;
        if (penetration <= 0) continue;
        const share = k === -2 ? 1 : k === -1 ? 0.091 : 0.5;
        a.x -= ux * penetration * share;
        a.z -= uz * penetration * share;
        if (k >= -1) {
          b.x += ux * penetration * (1 - share);
          b.z += uz * penetration * (1 - share);
        }
      }
      keepIn(a, 0.494);
    }
  keepIn(dog);
  dog.lensYaw = (dog.lensYaw ?? dog.yaw) + turned(dog.lensYaw ?? dog.yaw, dog.yaw) * (1 - exp(-dt * 6.35));
  for (let a of sheep) {
    centerX += a.x;
    centerZ += a.z;
  }
  centre.x = centerX / N;
  centre.z = centerZ / N;
  stockSteps(t, dt);
}

// Rounded fleece with curved, joined ridges. Both the mesh and its normals are procedural.
function wool(seed) {
  const v = [],
    n = 52,
    m = 28;
  const point = (a, b) => {
    let p = [cos(b) * sin(a), sin(b), cos(b) * cos(a)],
      q = p[1] * 0.64;
    let k =
      1.014 +
      0.031 * cos(a * 10 + seed + q) * cos(b * 12 + sin(a * 4)) * (1 - abs(p[1]) ** 3) +
      0.027 * sin(p[0] * 14 + q + seed) * cos(p[2] * 12.241 - p[1] * 4) +
      0.023 * cos(b * 17 + p[2] * 7);
    return mul(p, k);
  };
  let prev;
  for (let j = 0; j <= m; j++) {
    const b = PI * (j / m - 0.5),
      row = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU,
        p = point(a, b),
        du = sub(point(a + 0.018, b), point(a - 0.018, b)),
        dv = sub(point(a, b + 0.017), point(a, b - 0.017));
      row.push([p, norm(mix(p, norm(cross(du, dv)), 0.762))]);
    }
    if (prev)
      for (let i = 1; i <= n; i++) {
        let [a, A] = prev[i - 1],
          [b, B] = prev[i],
          [c, C] = row[i],
          [d, J] = row[i - 1];
        face(v, a, b, c, A, B, C);
        face(v, a, c, d, A, C, J);
      }
    prev = row;
  }
  return shape(v);
}
const curls = [wool(0.23), wool(2.5), wool(4.78)],
  shoe = lathe(
    [
      [-0.5, 0],
      [-0.48, 0.428],
      [0.166, 0.525],
      [0.474, 0.31],
      [0.5, 0],
    ],
    10,
  );
function groundY(x, z) {
  let p = pt(x, 0, z);
  return (alt(p[0], p[2]) - p[1]) / max(0.01, dir(0, 1, 0)[1]);
}
function onGround(a, fn) {
  at(...place(a), a.yaw, () =>
    scale(a.size, () => {
      const pitch = atan2(groundY(0, -0.42) - groundY(0, 0.42), 0.84),
        lean = atan2(groundY(0.277, 0) - groundY(-0.277, 0), 0.554);
      fn(pitch, lean);
    }),
  );
}
function furBone(a, b, r0, r1, c, id = ROUND) {
  frame(a, b, (h) => {
    obj(id, 0, 0.5 * h, 0, 2 * r0, h, 2 * r0, c, 0, 0.782, 0.018, 3);
    ball(O, r0, c, LOBE);
    ball([0, h, 0], r1, c, LOBE);
  });
}
function walkSheep(a, h, pitch, lean, t) {
  for (let s of LR)
    for (let front of LR) {
      const { top: thigh, hinge: knee, joint: ankle, foot } = sheepLimb(a, s, front, h, pitch, lean);
      const toe = foot.p,
        x = s * 0.177,
        z = front * 0.306;
      const skin = a.face,
        hoof = dye(skin, charcoal, 0.612);
      mount(sideName(s) + (front > 0 ? '前腿' : '后腿'), thigh, () => {
        furBone(thigh, knee, 0.085, 0.07, dye(a.fleece, skin, 0.174), TAPER);
        mount('小腿', knee, () => {
          furBone(knee, ankle, 0.051, 0.045, skin, TAPER);
          mount('蹄', ankle, () => {
            furBone(ankle, toe, 0.042, 0.039, skin);
            basis(toe, foot.x, foot.y, foot.z, () => {
              for (let side of LR) soft(0.024 * side, 0, 0.019, 0.031, 0.059, 0.079, hoof, LOBE);
            });
          });
        });
        soft(x, h - 0.14 - z * sin(pitch), z, 0.121, 0.201, 0.167, a.fleece, LOBE, 10);
      });
    }
}
function bell(size = 1) {
  scale(size, () => {
    drum(0, 0, 0, 0.058, 0.099, 0xd88824, 0, TAPER, 0.36, 0.68);
    hoop(0, -0.048, 0, 0.065, sun, 0.043);
    drum(0, -0.047, 0, 0.054, 0.016, bark, 0, ROUND);
    ball([0, -0.079, 0], 0.021, brass);
  });
}
function sheepHead(a, t) {
  const i = a.index,
    face = a.face,
    w = a.fleece,
    fuzz = (x, y, z, r) => soft(x, y, z, r, r * 0.872, r, w, LOBE, 10);
  const bite = (0.5 + 0.5 * sin(t * 13.62 + i)) * a.head,
    shut = 1 - 0.961 * pulse(mod(t + a.phase, 4.47), 2.82, 0.056);
  soft(0, 0.018, -0.087, 0.237, 0.246, 0.231, w, ORB, 10);
  soft(0, 0.011, 0.023, 0.21, 0.211, 0.216, face, BALL);
  soft(0, -0.056, 0.141, 0.158, 0.155, 0.139, tint(face, 1.064));
  soft(0, -0.137, 0.219, 0.126, 0.087, 0.117, dye(face, 0xeeaf91, 0.387));
  soft(0, -0.201 - 0.019 * bite, 0.205, 0.088, 0.048, 0.089, tint(face, 1.116));
  soft(0, -0.157, 0.327, 0.039, 0.018, 0.016, 0x342529, LOBE);
  twig([0, -0.164, 0.329], [0, -0.208, 0.304], 0.006, 0x452b25, HEX);
  for (let s of LR) {
    soft(s * 0.06, -0.138, 0.318, 0.016, 0.012, 0.013, 0x2d2024, LOBE);
    for (let j = 0; j < 3; j++) {
      const p = [s * (0.073 + 0.012 * j), -0.165 + 0.011 * j, 0.298 - 0.009 * j];
      twig(p, V(p, [s * 0.069, -0.015 + 0.011 * j, 0.043]), 0.0018, 0xfbf1d7, HEX);
    }
    const v = atan2(s * 0.54, 1);
    at(s * 0.145, 0.037, 0.162, v, () => {
      soft(0, 0, 0, 0.053, 0.063, 0.024, dye(face, umber, 0.36));
      soft(0, 0.005, 0.013, 0.044, 0.049 * shut, 0.027, 0x1e131a);
      if (shut > 0.44) orb(-0.011, 0.021, 0.038, 0.0085, 0.009, 0.007, white, 0.14, 0.22, 0.021, 0, LOBE);
      soft(0.001, 0.074, -0.009, 0.053, 0.013, 0.019, tint(face, 1.338), LOBE);
    });
    let twitch = 0.077 * sin(t * 3.35 + i) + 0.326 * pulse(mod(t + i * 0.53, 4.7), 3.52, 0.125);
    roll(s * 0.165, 0.076, -0.052, s * (-0.332 + 0.077 * sin(t + i) + twitch), () => {
      soft(0.122 * s, 0, 0, 0.163, 0.076, 0.068, face);
      soft(0.14 * s, -0.011, 0.036, 0.109, 0.041, 0.033, dye(0xe88775, face, 0.326));
    });
    if (a.ram) {
      let points = [];
      for (let j = 0; j <= 9; j++) {
        let k = j / 9,
          v = k * PI * 1.632,
          r = 0.214 - 0.091 * k;
        points.push([s * (0.166 + 0.124 * sin(k * 2.163)), 0.012 + r * cos(v), 0.062 - r * sin(v)]);
      }
      sweep(points, (u) => 0.069 - 0.045 * u, 0xb78651, 0, 9, 2, 0.65, 0.047);
      for (let j = 1; j < 8; j++) {
        const p = points[j];
        frame(p, mix(p, points[j + 1], 0.212), (d) =>
          drum(0, 0.5 * d, 0, 0.074 - (0.043 * j) / 9, d, 0x855635, 0, ROUND, 0.782, 0.015),
        );
      }
    }
  }
  fuzz(0, 0.178, 0.003, 0.151);
  fuzz(-0.125, 0.163, -0.032, 0.119);
  fuzz(0.119, 0.158, -0.007, 0.11);
  for (let j = -1; j <= 1; j++) fuzz(0.083 * j, 0.18 - 0.017 * abs(j), 0.108 - 0.012 * abs(j), 0.09 - 0.01 * abs(j));
}
function ewe(a, t) {
  onGround(a, (pitch, lean) => {
    const i = a.index,
      h = flockHeight(a, t);
    const phaseAngle = TAU * a.support.phase;
    bounceOrb(0, h, -0.016, 0.361, 0.353, 0.562, a.fleece);
    walkSheep(a, h, pitch, lean, t);
    tilt(0, h, 0, pitch, () =>
      roll(0, 0, 0, lean * 0.72 + 0.039 * sin(phaseAngle) * a.stride, () => {
        let w = a.fleece;
        if (!low || a.ram) fibres(a, t);
        orb(0, 0, -0.014, 0.35, 0.354, 0.558, w, 0, 0.859, 0.014, 10, curls[i % 3]);
        for (let j = 0; j < 37; j++) {
          let x = 2.39996 * j,
            a = (j / 36) * 1.81 - 0.905,
            l = sqrt(1 - a * a),
            r = 0.09 + 0.069 * noise1(41 * i + 37 * j);
          soft(
            0.265 * l * cos(x),
            0.266 * l * sin(x),
            0.495 * a - 0.016,
            r,
            r * 0.98,
            r * 1.16,
            tint(w, 1 - 0.056 * noise1(j * 385 + i)),
            LOBE,
            10,
          );
        }
        mount('短尾', [0, 0.06, -0.542], () => {
          roll(0, 0.06, -0.542, 0.154 * sin(t * 4.36 + i), () =>
            soft(0.024, -0.046, -0.031, 0.096, 0.163, 0.095, w, LOBE, 10),
          );
        });
        const lift = i === 0 ? phase(mod(t, 46), 5.95, 6.93, 8.29, 9.22) : 0;
        const graze = a.head * (1 - lift),
          yaw = 0.186 * sin(t * 0.863 + i * 0.89) + a.gaze - 0.389 * lift,
          down = 1.53 * graze + 0.073 * sin(t * 3.051 + i) + 0.042 * a.stride * sin(phaseAngle * 2);
        mount('颈部', [0, 0.078, 0.294], () => {
          at(0, 0.078, 0.294, yaw, () =>
            tilt(0, 0, 0, down, () => {
              soft(0, 0.114, 0.118, 0.246, 0.249, 0.255, w, ORB, 10);
              if (a.ram || i % 6 === 1)
                tilt(0, 0.156, 0.251, 1.118, () => {
                  drum(0, 0, 0, 0.218, 0.054, rust, 0, DISC, 0.643, 0.05, 3);
                  hoop(0, 0.031, 0, 0.215, 0xde852d);
                });
              if (a.ram || i % 6 === 1)
                mount('铜铃', [0, -0.084, 0.315], () => {
                  tilt(0, -0.084, 0.315, -down + 0.157 * sin(phaseAngle) * a.stride, () =>
                    roll(0, 0, 0, a.bell.x, () => bell(1.094)),
                  );
                });
              mount('头部', [0, 0.221 - 0.028 * graze, 0.292 + 0.033 * graze], () => {
                tilt(0, 0.221 - 0.028 * graze, 0.292 + 0.033 * graze, -0.429 * graze, () => sheepHead(a, t));
              });
            }),
          );
        });
      }),
    );
  });
}

const raven = 0x171c24,
  coalFur = 0x20242f,
  blaze = 0xfff6e5,
  dove = 0xe4dfd5,
  rose = 0xf77d83;
function tuft(p, q, r, c) {
  frame(p, q, (d) => {
    obj(CONE, 0, 0.514 * d, 0, r * 2, d, r * 1.671, c, 0, 0.896, 0.015, 10);
    soft(0, 0.02 * d, 0, r, r, r * 0.827, c, LOBE, 10);
  });
}
function collieHead(t, a) {
  let pant = 0.5 + 0.5 * sin(17.71 * t),
    shut = 1 - 0.991 * pulse(mod(t + 0.35, 4.64), 1.041, 0.061);
  bounceOrb(0, 0, 0.062, 0.234, 0.208, 0.261, coalFur);
  soft(0, 0.021, -0.073, 0.226, 0.204, 0.235, raven, BALL);
  soft(0, 0.04, 0.023, 0.2, 0.198, 0.205, coalFur, BALL);
  soft(0, 0.132, 0.096, 0.063, 0.143, 0.14, blaze);
  soft(0, 0.028, 0.174, 0.072, 0.137, 0.092, blaze);
  soft(0, -0.033, 0.147, 0.133, 0.115, 0.135, blaze, ORB, 10);
  soft(0, -0.098, 0.209, 0.119, 0.089, 0.177, 0x572b30);
  soft(0, -0.127, 0.161, 0.116, 0.064, 0.163, 0xf3ece2);
  soft(0, -0.079, 0.256, 0.112, 0.039, 0.128, 0x4d2830);
  tilt(0, -0.093, 0.346, 0.43 + 0.25 * pant, () => {
    soft(0, -0.008, 0.031, 0.067, 0.034, 0.103, rose);
    soft(0, -0.039, 0.098, 0.059, 0.051, 0.054, 0xf17d88);
    twig([0, 0.017, 0.047], [0, -0.038, 0.144], 0.003, 0xcf596e, HEX);
  });
  for (let s of LR) {
    soft(s * 0.115, -0.024, 0.072, 0.102, 0.111, 0.114, coalFur, ORB, 10);
    tuft([s * 0.123, -0.053, 0.034], [s * 0.261, -0.142, -0.068], 0.088, blaze);
    tuft([s * 0.127, -0.086, 0.016], [s * 0.244, -0.238, -0.104], 0.082, dove);
    soft(s * 0.054, -0.019, 0.243, 0.081, 0.072, 0.138, blaze);
    for (let j = 0; j < 3; j++)
      soft(s * (0.079 + 0.016 * j), -0.052 + 0.022 * j, 0.344 - 0.012 * j, 0.007, 0.007, 0.008, umber, LOBE);
    for (let j = 0; j < 5; j++) {
      let p = [s * (0.075 + 0.008 * j), -0.063 + 0.014 * j, 0.337 - 0.012 * j];
      let q = V(p, [s * (0.089 + 0.047 * noise1(496 + j)), -0.042 + 0.017 * j, 0.063 + 0.009 * sin(j)]);
      twig(p, q, 0.0019, 0xfff7d9, HEX);
      if (j % 2 === 0)
        soft(s * (0.114 + 0.013 * j), -0.064 + 0.017 * j, 0.218, 0.028, 0.014, 0.034, 0xf3e6cd, LOBE, 10);
    }
    at(s * 0.112, 0.064, 0.167, s * 0.532, () => {
      soft(0, 0, 0, 0.056, 0.058, 0.039, raven);
      soft(0.002, 0.004, 0.017, 0.042, 0.047 * shut, 0.038, 0xb76d28);
      soft(-0.007, 0.004, 0.026, 0.033, 0.042 * shut, 0.032, 0x130d14);
      if (shut > 0.5) orb(-0.017, 0.014, 0.056, 0.009, 0.009, 0.008, white, 0.143, 0.126, 0.035, 0, ORB);
      roll(0, 0.066, 0.011, s * 0.217, () => soft(-0.005, 0, -0.004, 0.051, 0.022, 0.029, 0x49372b));
    });
    const flick = 0.132 * sin(t * 2.585 + s) + 0.29 * pulse(mod(t + 0.13 * s, 3.2), 1.817, 0.176) + a.ear.x;
    at(s * 0.129, 0.135, -0.079, s * (0.237 + flick), () =>
      roll(0, 0, 0, -s * (0.291 + 0.122 * s + 0.19 * flick), () => {
        const p = [
          [-0.112, 0.022],
          [0.11, -0.042],
          [0.087, 0.118],
          [0.023, 0.265],
          [-0.036, 0.231],
          [-0.106, 0.112],
        ];
        relief(p, 0, 0.081, raven, 0, 0.821, 0.009, 0.138);
        relief(
          [
            [-0.074, 0.067],
            [0.072, 0.051],
            [0.038, 0.152],
            [0.016, 0.222],
            [-0.034, 0.173],
          ],
          0.041,
          0.023,
          0x754849,
          0,
          0.863,
          0.018,
        );
        if (s === 1) tilt(0.01, 0.211, 0.023, 1.13 + flick, () => soft(0, 0.031, 0, 0.062, 0.098, 0.031, raven));
        tuft([0, 0, 0.015], [0.153, 0.133, -0.048], 0.077, raven);
      }),
    );
  }
  soft(0, 0.015, 0.372, 0.079, 0.05, 0.052, 0x13111b);
  for (let s of LR) soft(s * 0.035, 0.012, 0.412, 0.016, 0.013, 0.014, raven, LOBE);
  soft(0, 0.025, 0.363, 0.066, 0.008, 0.051, 0x3f3741, LOBE);
}
function collieLegs(a, h, pitch, lean) {
  for (let s of LR)
    for (let front of LR) {
      const { top: hip, hinge: knee, joint, foot } = dogLimb(a, s, front, h, pitch, lean);
      const paw = foot.p;
      let upper = front === 1 ? blaze : coalFur;
      mount(sideName(s) + (front > 0 ? '前腿' : '后腿'), hip, () => {
        furBone(hip, knee, 0.088, 0.066, upper, TAPER);
        soft(...mix(hip, knee, 0.24), 0.097, 0.148, 0.109, upper, LOBE, 10);
        if (front === 1) tuft(mix(hip, knee, 0.4), V(knee, [0.013 * s, -0.123, -0.11]), 0.06, dove);
        mount('小腿', knee, () => {
          if (front < 0) {
            let q = mix(knee, joint, 0.63);
            furBone(knee, q, 0.055, 0.047, coalFur, TAPER);
            furBone(q, joint, 0.047, 0.04, blaze, TAPER);
          } else furBone(knee, joint, 0.054, 0.043, dove, TAPER);
          mount('脚掌', joint, () => {
            furBone(joint, paw, 0.048, 0.04, blaze, TAPER);
            basis(paw, foot.x, foot.y, foot.z, () => {
              soft(0, 0, 0.019, 0.066, 0.054, 0.091, blaze);
              for (let j of [-1, 0, 1]) {
                soft(0.033 * j, -0.013, 0.079, 0.026, 0.037, 0.043, dove, LOBE, 10);
                soft(0.033 * j, -0.022, 0.112, 0.008, 0.01, 0.016, 0xb79575, LOBE);
              }
              soft(0, -0.045, 0.009, 0.041, 0.01, 0.049, 0x554146, LOBE);
            });
          });
        });
      });
    }
}
function collie(t) {
  const a = dog;
  onGround(a, (pitch, lean) => {
    const { run, v, g, h, b } = dogSpine(a, t, pitch);
    lean += a.bank.x;
    bounceOrb(0, h, 0, 0.218, 0.221, 0.496, raven);
    collieLegs(a, h, b, lean);
    tilt(0, h, 0, b, () =>
      roll(0, 0, 0, 0.796 * lean + 0.047 * v * sin(g), () => {
        soft(0, -0.008, 0.043, 0.204, 0.208, 0.469, coalFur, BALL, 10);
        soft(0, -0.026, -0.267, 0.211, 0.196, 0.232, coalFur, ORB, 10);
        soft(0, -0.03, 0.236, 0.219, 0.226, 0.211, dove, ORB, 10);
        // Long swept tail with a white brush, driven by the hip and a travelling bend.
        const tail = [];
        for (let j = 0; j < 8; j++) {
          let u = j / 7;
          tail.push([
            (0.243 * sin(t * 5.117 - 2.272 * u) + 0.117 * sin(t * 2.318) + a.brush.x * u) * u,
            0.089 +
              0.124 * u +
              0.182 * sin(PI * u * 1.15 + 0.28 * sin(t * 4.1)) * u -
              0.266 * run * u -
              0.145 * u * u,
            -0.371 - u * 0.693,
          ]);
        }
        mount('尾巴', tail[0], () => {
          sweep(tail.slice(0, 6), (u) => 0.07 + 0.031 * sin(PI * u), raven, 0, 9, 3, 0.824, 0.012);
          sweep(tail.slice(5), (u) => 0.075 * (1 - u * 0.88), blaze, 0, 9, 3, 0.844, 0.017);
          for (let j = 1; j < 7; j++)
            for (let s of LR)
              tuft(
                tail[j],
                V(tail[j + 1], [0.049 * s, -0.074 - (j % 2) * 0.038, -0.095]),
                0.067,
                j > 4 ? blaze : coalFur,
              );
        });
        for (let s of LR) {
          tuft([0.145 * s, -0.026, -0.28], [0.208 * s, -0.151, -0.51], 0.095, raven);
          tuft([0.125 * s, -0.061, 0.051], [0.22 * s, -0.166, -0.166], 0.084, coalFur);
        }
        const neck = run * 0.243 - 0.163 + 0.093 * sin(g);
        mount('颈部', [0, 0.089, 0.31], () => {
          at(0, 0.089, 0.31, 0.28 * a.head, () =>
            tilt(0, 0, 0, neck, () => {
              soft(0, 0.068, 0.018, 0.218, 0.274, 0.232, blaze, ORB, 10);
              for (let j = -2; j < 3; j++)
                tuft([j * 0.059, -0.063, 0.113], [j * 0.098, -0.368 + abs(j) * 0.034, 0.164], 0.083, blaze);
              for (let s of LR) tuft([0.162 * s, 0.063, 0.02], [0.275 * s, -0.166, -0.116], 0.087, dove);
              mount('项圈', [0, 0.158, 0.067], () => {
                tilt(0, 0.158, 0.067, 0.47, () => {
                  drum(0, 0, 0, 0.22, 0.069, 0xc53419, 0, DISC, 0.79, 0.034, 3);
                  hoop(0, 0.037, 0, 0.211, 0xff7643);
                  tilt(0, -0.03, 0.214, 1.496, () => drum(0, 0, 0, 0.061, 0.018, gold, 0, DISC));
                });
              });
              mount('头部', [0, 0.274, 0.148], () => {
                at(0, 0.274, 0.148, 0.813 * a.head, () =>
                  tilt(0, 0, 0, -0.056 - 0.48 * b - 0.76 * neck, () => collieHead(t, a)),
                );
              });
            }),
          );
        });
      }),
    );
  });
}

// End flock
function wide(i, t) {
  if (i === 1) return view([-0.3, 3.626, -0.3], 17, 8.87, 16.761, 43);
  if (i === 2) return view(place(herder, 1.281), -24, 2.88, 5.322, 38);
  if (i === 3) return safeFollow(sheep[0], t, 10 + 13 * sin(0.25 * t), 13.51, 3.486, 39, 0.746);
  if (i === 4) return view([bridgeX, 0.972, bridgeZ], 8, 16, 10.367, 43);
  if (i === 5) {
    // Look over the handler when crossing his path from either direction.
    // Ease toward the open side of the paddock before the tree fills the frame.
    const treeDistance = hypot(dog.x - easternTree[0], dog.z - easternTree[1]);
    const branch = 1 - smooth(4.25, 7.39, treeDistance);
    const az = (dog.lensYaw ?? dog.yaw) + (-49.5 + 66 * branch) * D,
      dx = herder.x - dog.x,
      dz = herder.z - dog.z;
    const reach = hypot(dx, dz),
      front = (dx * sin(az) + dz * cos(az)) / max(0.01, reach);
    const proximity = 1 - smooth(1.07, 3.83, reach);
    const crane = proximity * (0.32 + 0.68 * smooth(-0.34, 0.61, front));
    return safeFollow(dog, t, az / D, 12 + 64 * crane, 3.263, 39, 0.591);
  }
  return view([-0.175, 2.356, -0.2], 20.12, 7.369, 12.939, 42);
}
function day(t, camera) {
  section('风车翼', () => sails(t));
  for (let a of sheep) section('羊群/' + scene.roles[a.index + 2], () => ewe(a, t));
  section('边境牧羊犬', () => collie(t));
  section('牧羊人', () => shepherd(t));
  section('溪水和飞鸟', () => life(t));
  lastTracks(t);
  glenAir(t, camera);
}
return {
  overview: () => view([-0.284, 1.807, -2.67], 23, 28, 19.862, 44),
  flightSpeed: 4.54,
  roles: [
    '牧羊人',
    '边境牧羊犬',
    ...Array.from(
      { length: N },
      (_, i) =>
        ([2, 4, 10, 13, 16, 22, 25, 27].includes(i) ? '羊羔' : [0, 15, 20].includes(i) ? '公羊' : '母羊') +
        ' ' +
        String(i + 1).padStart(2, '0'),
    ),
  ],
  track(i, t) {
    if (!i) return safeFollow(herder, t, herder.yaw / D - 29, 14, 5.412, 41, 1.438);
    if (i === 1) return wide(5, t);
    const o = sheep[i - 2];
    const a = o.yaw + (i % 2 ? 39 : -39) * D;
    const x = herder.x - o.x,
      z = herder.z - o.z;
    const r = hypot(x, z),
      projection = x * sin(a) + z * cos(a);
    const near =
      (1 - smooth(1.32, 4.53, r)) *
      smooth(0.033, 0.671, projection) *
      (1 - smooth(0.462, 1.494, abs(x * cos(a) - z * sin(a))));
    return safeFollow(o, t, a / D, 32 + 40 * near, 1.171 + 2.047 * o.size, 40, 0.699 * o.size, true);
  },
  mirror: true,
  field: true,
  pressure,
  lockEye: true,
  shadow: [24, 22, 83],
  center: [-1, 2, -2],
  near: 0.049,
  minPitch: 0,
  maxDist: 62,
  make,
  frame: day,
  env,
  view: wide,
  tour: movie,
  reset,
  step,
  tap() {
    return true;
  },
  activate: whistleAt,
};
