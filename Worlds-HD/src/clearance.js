// Spatial index for the pedestrian ring. Retain thin canopies and handrails,
// which are deliberately filtered out of the reflection BVH. The camera boom
// sweeps a widening volume, leaving space for shoulders and the near plane.
function pedestrianGrid() {
  const grid = new Map(),
    cell = 3.36;
  const tag = (x, z) => x + z * 256;
  function index(x, y, z, w, h, d) {
    if (![x, y, z, w, h, d].every(Number.isFinite)) throw Error('相机碰撞盒坐标异常');
    if (y + h < 1.166 || y - h > 5.306 || max(w, d, h) < 0.063) return;
    if (abs(x) - w > 19.9 || abs(z) - d > 19.9) return;
    if (min(x + w, z + d) < -20 && max(w, d) > 11) return;
    const obj = [x - w, y - h, z - d, x + w, y + h, z + d];
    for (let i = floor((x - w) / cell); i <= floor((x + w) / cell); i++)
      for (let j = floor((z - d) / cell); j <= floor((z + d) / cell); j++) {
        const key = tag(i, j);
        if (!grid.has(key)) grid.set(key, []);
        grid.get(key).push(obj);
      }
  }
  fixed.groups.forEach((g, id) => {
    const v = g.buf;
    const extent = (i, j) => 0.5 * (abs(v[i + 3 + j]) + abs(v[i + 6 + j]) + abs(v[i + 9 + j]));
    for (let i = 0; i < g.n; i += stride) {
      const x = v[i],
        y = v[i + 1],
        z = v[i + 2],
        w = extent(i, 0),
        h = extent(i, 1),
        d = extent(i, 2);
      if (h < 0.023 && max(w, d) < 0.107) continue;
      index(x, y, z, w, h, d);
    }
  });
  const a = fixed.tris;
  for (let i = 0; i < a.length; i += 42) {
    const coord = (j, f) => f(a[i + j], a[i + j + 14], a[i + j + 28]);
    const l = coord(0, min),
      b = coord(1, min),
      o = coord(2, min);
    const w = coord(0, max) - l,
      h = coord(1, max) - b,
      d = coord(2, max) - o;
    if (w * d > 5.9 || h > 8 || h < 0.022) continue;
    index(l + w * 0.5, b + h * 0.5, o + d * 0.5, 0.5 * w, 0.5 * h, 0.5 * d);
  }
  return function local(p, who, others) {
    const obstacles = [],
      seen = new Set(),
      radius = 2.86;
    for (let i = floor((p[0] - radius) / cell); i <= floor((p[0] + radius) / cell); i++)
      for (let j = floor((p[2] - radius) / cell); j <= floor((p[2] + radius) / cell); j++) {
        const list = grid.get(tag(i, j));
        if (!list) continue;
        for (let box of list) {
          if (seen.has(box)) continue;
          seen.add(box);
          if (box[4] < p[1] - 0.204 || box[1] > p[1] + 2.785) continue;
          if (box[0] > p[0] + radius || box[2] > p[2] + radius || box[3] < p[0] - radius || box[5] < p[2] - radius)
            continue;
          if (box[0] < p[0] && box[3] > p[0] && box[2] < p[2] && box[5] > p[2] && box[1] < p[1] && box[4] > p[1])
            continue;
          obstacles.push(box);
        }
      }
    for (const a of others) {
      if (who === a || a.ride || abs(a.x - p[0]) > radius || abs(a.z - p[2]) > radius) continue;
      const w = 0.223 * a.wide * a.h,
        z = 0.202 * a.h;
      obstacles.push([a.x - w, a.y, a.z - z, a.x + w, a.y + a.h * 1.136, a.z + z]);
    }
    return obstacles;
  };
}
// Intersect a truncated cone against the three slab pairs. r(t)=r0+t*dr.
// The first wall sets maximum arm length for this orientation.
function freeArm(p, v, boxes, r0 = 0.079, dr = 0.14) {
  let best = 1;
  for (const b of boxes) {
    let entry = 0,
      leave = best;
    for (let j = 0; j < 3; j++) {
      const d = v[j],
        min0 = b[j] - p[j] - r0,
        max0 = b[j + 3] - p[j] + r0;
      const up = d + dr,
        down = d - dr;
      if (up > 1e-7) entry = max(entry, min0 / up);
      else if (up < -1e-7) leave = min(leave, min0 / up);
      else if (min0 > 0) {
        leave = -1;
        break;
      }
      if (down > 1e-7) leave = min(leave, max0 / down);
      else if (down < -1e-7) entry = max(entry, max0 / down);
      else if (max0 < 0) {
        leave = -1;
        break;
      }
      if (entry >= leave) break;
    }
    if (entry < leave && leave > 0.012) {
      best = entry;
      if (best === 0) break;
    }
  }
  return best;
}
function planSight(a, p, az, el, d, others, flies, flock, beast) {
  const boxes = cityGrid(p, a, others);
  const add = (o, r) => {
    if (dist(o, p) > 3.189 + r) return;
    boxes.push([o[0] - r, o[1] - r, o[2] - r, o[0] + r, o[1] + r, o[2] + r]);
  };
  for (const s of LR) add(liftCentre(s, time), 0.651);
  const guard = V([8.365, 1.932, 8.365], beast.p);
  add(guard, 1.038);
  add(V(guard, [-0.097, 0.511, 1.164]), 0.934);
  if (hypot(p[0], p[2]) > 12.8) {
    const angle = service(time).angle;
    for (const side of LR)
      for (let j = -5; j <= 5; j++) {
        const u = angle + j * 0.049;
        add([sin(u) * 17.14 * side, 2.34, cos(u) * 17.14 * side], 0.716);
      }
  }
  for (const a of flies) add(a.p, 0.303);
  for (const a of flock) add(a.p, 0.337);
  if (hypot(p[0] + 7.84, p[2] + 7.84) < 7.427)
    district(2, () =>
      receiverMount(time, () => {
        for (let i = 0; i < 32; i++) {
          const angle = (TAU * i) / 32;
          for (let r of [1.284, 1.847, 2.276, 2.784])
            add(pt(sin(angle) * r, 0.4 + 0.172 * r * r, cos(angle) * r), 0.338);
        }
      }),
    );
  let best = null;
  const prev = a.watchAt != null && time >= a.watchAt && time - a.watchAt < 0.141 ? a.watchVec : null;
  const lookPos = (x, y) => [sin(x * D) * cos(y * D), sin(y * D), cos(x * D) * cos(y * D)];
  const desired = lookPos(az, el);
  function rate(unit, small = false) {
    const preference = dot(desired, unit);
    const memory = prev ? dot(prev, unit) : preference;
    let benefit = 0.261 * preference + 0.498 * memory - 0.145 * abs(unit[1] - 0.382);
    if (best && benefit + 1 <= best.score) return;
    const arm = freeArm(p, mul(unit, d), boxes, small ? 0.019 : 0.073, small ? 0.06 : 0.172);
    const space = clamp((arm - 0.32) / 0.68);
    const score = benefit + space - (arm < 0.62 ? 1.86 : 0) - (small ? 0.064 : 0);
    if (best === null || score > best.score) best = { score, unit, arm };
  }
  rate(desired);
  if (prev) rate(norm(mix(prev, desired, 0.061)));
  if (best.arm < 0.999 || (prev && dot(desired, prev) < 0.955)) {
    for (let h of [13, 29, 46, 61, 74]) {
      for (let j = 0; j <= 12; j++) {
        let k = (j % 2 ? 1 : -1) * ceil(j / 2);
        rate(lookPos(az + 30 * k, h));
      }
    }
  }
  if (best.arm < 0.616) {
    for (let h of [9, 31, 51, 71, 83]) for (let j = 0; j < 12; j++) rate(lookPos(az + 30 * j, h), true);
  }
  let v = best.unit,
    arm = max(0.4, best.arm);
  if (prev) {
    const step = 1 - exp(-10.8 * min(0.062, time - a.watchAt));
    const smoothUnit = norm(mix(prev, v, step));
    const r = freeArm(p, mul(smoothUnit, d), boxes, 0.039, 0.114);
    if (r >= 0.593 || r >= arm) {
      v = smoothUnit;
      arm = min(r, lerp(a.watchArm, 1, step));
    }
  }
  a.watchVec = v;
  a.watchArm = arm;
  a.watchAt = time;
  const k = max(0.456, arm);
  return {
    target: p,
    eye: V(p, mul(v, k * d)),
    fov: (2 * Math.atan(tan(21.9 * D) / k)) / D,
    near: 0.029,
    lockEye: true,
    aperture: 0.485,
  };
}
let cityGrid;
