function life(t) {
  const v = dusk(t);
  // Embers, chimney smoke, insects and floating seed heads. All paths use a stable seed.
  for (let j = 0; j < 29; j++) {
    let q = mod(0.15 * t + j * 0.618, 1);
    let p = V(hearth, [
      q * (1.134 + 1.634 * q) + 0.228 * q * sin(7 * q + t),
      q * 3.512,
      0.377 * q * cos(q * 5.7 + t * 2),
    ]);
    puff(p, 0.288 + 0.92 * q, 0xffe1c8, (1 - smooth(0.29, 0.998, q)) * 0.138, 3, 1.247, 0.238 * sin(t + 3.14 * q));
  }
  for (let i = 0; i < (low ? 114 : 286); i++) {
    const x = noise1(i - 61) * 19 - 10,
      z = noise1(i + 341) * 15 - 9;
    let a = mod(noise1(i + 24) + (0.071 + 0.097 * noise1(i + 283)) * t, 1);
    const px = x + a * 4.06 + 0.088 * sin(t * 2 + i * 1.46);
    let p = [px, alt(px, z) + 0.31 + 1.53 * a + 0.231 * sin(4 * a + t * 0.923 + i), z + 0.49 * a];
    puff(p, 0.008 + 0.012 * noise1(i + 38), i % 5 ? 0xffefac : 0xffb537, (0.586 + 0.88 * v) * sin(a * PI), 1);
    if (i % 3 === 0) puff(p, 0.087, 0xffc24b, (0.188 + 0.276 * v) * sin(a * PI));
  }
  for (let j = 0; j < 11; j++) {
    let a = j * 2.56;
    let x = 5.3 * cos(a) + 0.827 * sin(a + t * 0.75),
      z = 3.97 * sin(a) + 0.845 * cos(t * 1.55 + a);
    if (j === 2) {
      x = -1.871 + 0.43 * cos(t * 2.06);
      z = 4.881 + 0.286 * sin(t * 1.17);
    }
    let y = alt(x, z) + 0.624 + 0.253 * sin(t * 2.46 + a) + 0.062 * sin(5.877 * t + a);
    at(x, y, z, a + t * 0.75, () => {
      twig([0, 0, -0.039], [0, 0.009, 0.043], 0.009, umber, HEX);
      for (let k of LR) {
        roll(0, 0, 0, k * (0.413 + 0.722 * sin(t * 22.495 + j * 1.074)), () => {
          let col = j % 4 === 1 ? 0x5cbcf9 : j % 2 ? 0xff7c0d : 0xffca21;
          soft(k * 0.046, 0.008, 0.026, 0.049, 0.013, 0.051, bark, LOBE);
          soft(k * 0.055, 0.012, 0.027, 0.041, 0.009, 0.043, col, LOBE);
          soft(k * 0.035, 0.001, -0.019, 0.033, 0.009, 0.032, col, LOBE);
          soft(k * 0.061, 0.019, 0.045, 0.009, 0.004, 0.009, linen, LOBE);
        });
      }
    });
  }
  for (let i = 0; i < 9; i++) {
    let q = mod(t * 0.0188 + i * 0.019, 1),
      z = -17.43 - 3.16 * sin(i * 1.511) - 7.143 * sin(t * 0.105);
    let x = q * 82 - 41,
      y = 8.387 + 1.071 * cos(t * 0.7 + i) + noise1(i * 347) * 3.192;
    at(x, y, z, 1.318 + 0.284 * cos(t * 0.348 + i), () => {
      soft(0, 0, 0, 0.045, 0.049, 0.195, umber, LOBE);
      for (let s of LR) {
        let q = 0.457 * sin(t * 5.4 + i);
        roll(0, 0, 0, q * s, () => {
          tri([0, 0, 0.09], [0.31 * s, -0.026, 0.116], [0.283 * s, -0.024, -0.019], 0x483829);
          tri([0, 0, 0.086], [0, 0, -0.129], [0.283 * s, -0.023, -0.019], 0x352931);
          tri(
            [0.306 * s, -0.026, 0.116],
            [0.684 * s, 0.146 * q - 0.114, -0.036],
            [0.266 * s, -0.025, -0.019],
            0x302731,
          );
        });
      }
    });
  }
  for (let i = 0; i < (low ? 95 : 281); i++) {
    let u = mod(0.27 * t + noise1(i * 764), 1),
      z = noise1(i + 571) * 24 - 16 + u * 3.6;
    let x = brook(z) + (2 * noise1(i + 707) - 1) * span(z);
    let k = sin(u * PI);
    puff([x, 0.017, z], 0.017 + 0.022 * noise1(i), 0xc0fdfa, k * 0.796, 1, 3.205, 0.52 * sin(i * 3.782) + 1.62);
  }
  for (let j of LR) light(lodge[0] + j * 1.661, lodgeY + 1.511, lodge[1] + 2.494, 3.821, 0xffaa32, 0.222 + v * 2.49);
  let h = t - whistle,
    p = phase(h, 0, 0.27, 0.442, 1.644);
  if (p > 0.01)
    for (let i = 0; i < 18; i++) {
      let r = 0.332 + (i % 3) * 0.163 + 0.752 * h,
        ang = (i * TAU) / 18;
      puff(V(place(herder, 1.993), [sin(ang) * r, 0.747 * h, r * cos(ang)]), 0.024, chaff, 0.694 * p, 1);
    }
}
// A sloping paddock puts the eaves much closer to the camera than ground
// elevation suggests. Use the same frame as cottage(), including its yaw.
function eaveDistance(p) {
  const x = p[0] - lodge[0],
    z = p[2] - lodge[1],
    s = sin(lodgeYaw),
    c = cos(lodgeYaw);
  const a = abs(c * x - s * z) - 3.42,
    b = abs(s * x + c * z) - 2.56;
  return max(a, b, p[1] - lodgeY - 4.86);
}
function cabinBoom(target, eye) {
  if (eaveDistance(target) > len(sub(target, eye)) + 1.36) return 1;
  let safe = 1;
  // Each candidate fades in as it approaches the wall. Using a hard first
  // hit here pops between two distances at a glancing angle.
  for (let i = 1; i <= 18; i++) {
    const u = i / 18,
      gap = eaveDistance(mix(target, eye, u));
    safe = min(safe, lerp(max(0.39, u - 0.119), 1, smooth(0.164, 1.32, gap)));
  }
  return safe;
}
function fencePitch(target, yaw, span) {
  const x = sin(yaw),
    z = cos(yaw);
  let pitch = 0;
  for (const [ox, oy, oz] of railCaps) {
    const dx = ox - target[0],
      dz = oz - target[2];
    const along = dx * x + dz * z;
    if (along <= 0 || along >= span + 1.42) continue;
    const gap = abs(dx * z - dz * x);
    if (gap > 1.42) continue;
    const weight =
      smooth(0, 0.48, along) * (1 - smooth(0.46, 1.42, gap)) * (1 - smooth(span * 0.85, span + 1.42, along));
    pitch = max(pitch, (weight * atan2(oy - target[1] + 0.693, max(0.26, along - 0.22))) / D);
  }
  return min(pitch, 73);
}
const meadowCameras = new WeakMap();
function safeFollow(agent, t, a, b, d, fov, h, inFlock = false) {
  const target = place(agent, h);
  if (inFlock) {
    // Track the centre of the head and shoulders, also while grazing.
    const forward = (0.187 + 0.098 * agent.head) * agent.size;
    target[0] += sin(agent.yaw) * forward;
    target[2] += cos(agent.yaw) * forward;
    target[1] -= 0.088 * agent.size * agent.head;
  }
  if (agent === dog && !tour) b = max(b, fencePitch(target, a * D, d));
  const c = view(target, a, b, d, fov);
  if (agent === dog && !tour) {
    // At heel the handler's hat, crook and scarf are over the dog's back.
    // Move to the field side instead of looking straight down through them.
    const dx = dog.x - herder.x,
      dz = dog.z - herder.z;
    const reach = max(0.01, hypot(dx, dz));
    const side = 1 - smooth(1.51, 3.48, reach);
    const away = [dx / reach, 0.817, dz / reach];
    const arm = mix(sub(c.eye, target), mul(norm(away), d), side);
    c.eye = V(target, mul(norm(arm), d));
    // Keep both the ear tips and the tail visible as the view swings end-on.
    fov += 2.31 + 7.56 * (1 - smooth(1.83, 4.34, reach));
    c.fov = fov;
  }
  // Raise a moving camera above nearby wool, the staff, and the finite fence runs.
  let required = 0.02;
  for (let o of [herder, ...sheep, dog]) {
    if (o === agent) continue;
    const [x, y, z] = sub(c.eye, c.target);
    if (inFlock && o.index >= 0) {
      // A sheep is longer than it is wide. Sweep the sightline against
      // its rump, fleece and neck before choosing the height of the boom.
      const ground = alt(o.x, o.z);
      for (let part of [-0.34, 0.11, 0.57]) {
        const dx = o.x + sin(o.yaw) * o.size * part - target[0];
        const dz = o.z + cos(o.yaw) * o.size * part - target[2];
        const u = clamp((dx * x + dz * z) / (x * x + z * z), 0.13, 1.05);
        const gap = hypot(x * u - dx, z * u - dz);
        const margin = 1 - smooth(0.32 * o.size, 0.49 * o.size + 0.55, gap);
        if (margin === 0) continue;
        const height = ground + o.size * (part > 0.5 ? 1.353 - 0.294 * o.head : 1.152) + 0.225;
        const pressure = smooth(0.081, 0.294, u);
        const footroom = (1 - smooth(0.15, 0.65, u)) * (0.45 + 0.35 * agent.head);
        required = max(required, pressure * margin * min(2.68, (height + footroom - target[1] - u * y) / u));
      }
      continue;
    }
    const u = clamp(((o.x - target[0]) * x + (o.z - target[2]) * z) / (x * x + z * z), 0.13, 1.02);
    const gap = hypot(target[0] + x * u - o.x, target[2] + z * u - o.z);
    const margin = 1 - smooth(0.33, 1.216, gap);
    const height = alt(o.x, o.z) + (o === herder ? 2.45 : o === dog ? 1.05 : 1.216 * o.size) + 0.181;
    if (gap < 1.216) {
      // A continuous ramp avoids a vertical step when a nearby actor crosses the camera axis.
      const pressure = smooth(0.13, 0.467, u);
      required = max(required, pressure * min(2.527, (margin * (height - target[1] - u * y)) / u));
    }
  }
  const out = Math.max(0, abs(c.eye[0]) - 5.31, abs(c.eye[2]) - 4.5);
  required = max(required, (1.618 + alt(c.eye[0], c.eye[2]) - c.eye[1]) * smooth(0.02, 1.05, out));
  // Keep the near edge of the view above the raised porch handrail,
  // including the retracted part of the pass under the eaves.
  required += (1 - smooth(0.2, 2.58, eaveDistance(c.eye))) * 0.96;
  c.eye[1] += min(2.95, required);
  // Retract the boom before it enters a branch. Widen the lens to preserve framing.
  let axis = sub(c.eye, target);
  // Dampen just the relative arm, never the actor. History expires on a
  // seek or a cut and does not affect the deterministic simulation.
  const tracking = !tour && shot === 5 && !buildingModel;
  const prior = tracking && meadowCameras.get(agent);
  const dt = prior && t - prior.time;
  const continuous = prior && dt >= 0 && dt <= 0.12;
  if (continuous) {
    const gain = min(1 - exp(-dt * 11.4), (dt * 6.63) / max(0.0001, dist(axis, prior.axis)));
    axis = mix(prior.axis, axis, gain);
    c.eye = V(target, axis);
  }
  const span = len(axis);
  let fraction = cabinBoom(target, c.eye);
  for (const { center, radius } of treetops) {
    const x = sub(center, target);
    const u = clamp(dot(axis, x) / (span * span));
    const delta = len(sub(x, mul(axis, u)));
    if (delta >= radius + 1.09) continue;
    const clearance = sqrt(max(0, (radius + 1.12) ** 2 - delta * delta)) / span;
    const near = clamp(u - clearance, 0.627, 1);
    fraction = min(fraction, lerp(near, 1, smooth(radius, radius + 1.09, delta)));
  }
  if (continuous) {
    const change = clamp(fraction - prior.fraction, -1.24 * dt, 1.03 * dt);
    const eased = prior.fraction + change;
    // Let a real obstruction override the lens speed limit.
    const room = eaveDistance(mix(target, c.eye, eased));
    if (room > 0.238) fraction = eased;
  }
  if (tracking) meadowCameras.set(agent, { axis, time: t, fraction });
  if (fraction < 1) {
    c.eye = mix(target, c.eye, fraction);
    c.fov = (2 * Math.atan(tan(fov * D * 0.5) / fraction)) / D;
  }
  return c;
}
function movie(t) {
  return sequence(t, [
    [
      0,
      '风掠山谷',
      (u) =>
        view(
          [-0.34, 2.524 - 0.391 * u, -0.928 + 0.346 * u],
          18 + u * 6.75,
          10 - u * 2.91,
          17.816 - 5.53 * smooth(0, 1, u),
          42,
        ),
    ],
    [5.477, '领头羊', (u) => view(place(sheep[0], 0.746), 5 + 19 * u, 10 + 4 * u, 3.377 - 0.174 * u, 38)],
    [
      7.899,
      '沿着溪湾',
      (u) => view([bridgeX + 0.61, 1.094, bridgeZ + 0.451], 4 + 18 * u, 14 + u * 6, 9.872 - u * 2.145, 43),
    ],
    [8.922, '溪中小队', (u) => creekCam(t, u), [0.71, 0.673]],
    [11.289, '听见口哨', (u) => view(place(herder, 1.374), -38 + 16 * u, 3.32 + 5.139 * u, 4.612 + u * 1.832, 37)],
    [
      12.238,
      '吹哨',
      (u) => ({
        ...view(place(herder, 1.922), -51 + u * 19, 1.719 + u * 4.511, 2.824 + u * 0.223, 37),
        aperture: 1.304,
      }),
    ],
    [13.294, '起跑', (u) => safeFollow(dog, t, -14 + u * 34, 17, 3.962 + u * 0.466, 41, 0.658)],
    [14.774, '边牧绕行', (u) => view(place(dog, 0.617), -23 + u * 44, 36 + u * 4.496, 5.571 + u * 3.19, 42)],
    [16.205, '沿篱飞奔', (u) => safeFollow(dog, t, 17 - 28 * u, 15 + u * 8, 3.764 + 0.951 * u, 39, 0.671)],
    [17.991, '收拢羊群', (u) => view([-0.13, 1.29, 0.449], -34 + u * 46, 51 - u * 24, 14.226 - u * 2.347, 45)],
    [
      20.328,
      '回到身边',
      (u) =>
        view(mix(place(dog, 0.662), place(herder, 1.367), 0.36), -17 + u * 32, 12 + 2.817 * u, 4.985 + 1.325 * u, 42),
    ],
    [22.626, '风车', (u) => view([-2.72, 4.194, -13.31], 10 + 20 * u, 6 + u * 7, 16.155 - u * 1.456, 45)],
    [
      24.44,
      '山居窗台',
      (u) => ({
        ...view(
          [lodge[0] + 0.03, lodgeY + 1.871, lodge[1] + 0.73],
          -37 + u * 9,
          9.38 - 4 * u,
          10.319 + u * 1.339,
          41,
        ),
        aperture: 1.33,
      }),
    ],
    [26.158, '山坡漫游', (u) => view([-0.43, 1.795, -0.315], 26 - 28 * u, 19 - 9 * u, 12.583 - 1.294 * u, 41)],
    [29.248, '小跑', (u) => view(place(dog, 0.592), 8 + 39 * u, 18 - 9 * u, 4.833 - 0.452 * u, 41)],
    [
      30.347,
      '侧耳',
      (u) => ({ ...safeFollow(dog, t, 40 + u * 21, 9.41 + u * 8.629, 2.522 + 0.443 * u, 39, 0.764), aperture: 1.33 }),
    ],
    [31.721, '第二声哨', (u) => view(place(herder, 1.643), -69 + u * 49, 6 - 2 * u, 4.982 - 0.924 * u, 37)],
    [34.26, '牧场之心', (u) => view([0.313, 1.231, -0.267], -153 + u * 57, 41 - 6.443 * u, 15.121 + u * 0.398, 43)],
    [38.48, '归途', (u) => view([0.913, 1.793, -0.431], -38 + u * 25, 12 - 7.816 * u, 10.313 - u * 1.452, 39)],
    [
      41.511,
      '金色山谷',
      (u) =>
        view([-0.263, 1.814 + u * 2.441, -0.186], 13 + 2 * u, 7 + u * 1.007, 11.563 + 5.536 * smooth(0, 1, u), 44),
    ],
  ]);
}
