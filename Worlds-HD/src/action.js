// Offline action export. This file and the CPU scene are evaluated together
// inside one fresh worker per subject. Never replace anything in the live view.
// Durations are expressed as ticks of the existing 60 Hz scene simulation.
function actionRange(id, who, alt) {
  let begin,
    end,
    label,
    stride = 2;
  if (id === 'rally') {
    const offset = floor(who / 3) * 34;
    [begin, end, label] = alt ? [9, 123, '车形加速'] : [120 + offset, 332 + offset, '起身疾跑与收合'];
  } else if (id === 'orbit') {
    if (who) [begin, end, label] = [90, 300, '编队巡航'];
    else if (alt) {
      [begin, end, label] = [124, 980, '行星展开'];
      stride = 4;
    } else [begin, end, label] = [990, 1368, '蓄力与挥臂'];
  } else if (id === 'rift') {
    [begin, end, label] = [
      [443, 821, '蓄力击地'],
      [1104, 1372, '抬头咬合'],
      [788, 1076, '低头冲撞'],
      [334, 632, '抬颈'],
      [1164, 1434, '转身反击'],
      [1476, 1878, '俯冲回旋'],
    ][who];
  } else if (id === 'flock') {
    [begin, end, label] =
      who === 0 ? [712, 974, '吹哨指路'] : who === 1 ? [168, 332, '牧犬奔跑'] : [36, 214, '随群行进'];
  } else if (id === 'rain') {
    [begin, end, label] =
      who === 0
        ? [358, 708, '入弯减速']
        : who === 1
          ? [88, 272, '游动摆尾']
          : who === 2
            ? [138, 372, '盛面']
            : who < 5
              ? [40, 240, '用餐']
              : [42, 202, '雨中步行'];
  } else if (id === 'citadel') {
    [begin, end, label] = [60, 252, '市民日常'];
  } else if (id === 'earth') {
    [begin, end, label] = [
      [56, 484, '开仓、压缩和放下方砖'],
      [1888, 2296, '扫描和封存幼苗'],
      [478, 646, '探路'],
    ][who];
  } else if (id === 'axiom') {
    [begin, end, label] = [
      [852, 1124, '离开回收飞船'],
      [755, 1015, '由机械臂接驳'],
      [972, 1230, '识别污迹与清扫'],
      [1624, 1960, '乘坐悬浮椅与举杯'],
      [2086, 2382, '查看航线'],
      [2186, 2434, '转舵与光学跟踪'],
    ][who];
  } else throw Error('缺少动作时间范围');
  if (!Number.isInteger((end - begin) / stride)) throw Error('动作时间不对齐');
  return { begin, end, stride, label, frames: 1 + (end - begin) / stride };
}

// [translation | x | y | z], column vectors. A right handed frame is
// factored out of each group. Reflections remain in its bind geometry.
function rigidFrame(x, y) {
  const a = norm(x),
    c = norm(cross(a, y)),
    b = cross(c, a);
  if (min(len(a), len(b), len(c)) < 0.999999) throw Error('无效的局部坐标系');
  return [a, b, c];
}
function clipProduct(r, v) {
  return [0, 1, 2].map((i) => r[0][i] * v[0] + r[1][i] * v[1] + r[2][i] * v[2]);
}
function clipInverse(r, v) {
  return [dot(r[0], v), dot(r[1], v), dot(r[2], v)];
}
function clipColumn(m, i) {
  return [m[i], m[i + 1], m[i + 2]];
}

function sampleAction(who, variant, progress) {
  tour = META.id !== 'orbit';
  shot = 0;
  buildingModel = true;
  low = false;
  enableVolume = false;
  seed = 0x645926;
  batch = fixed;
  scene.make();
  seed = 712365;
  scene.reset?.();
  if (!Number.isInteger(who) || !scene.roles[who] || (variant !== 0 && (variant !== 1 || !scene.forms?.(who)?.[1])))
    throw Error('无效的动作角色');
  const name = scene.roles[who],
    id = META.id,
    schedule = actionRange(id, who, variant);
  const { frames, begin, stride: every } = schedule;

  if (!tour) scene.select?.(0, 0);
  // Reuse the authored geometry traversal, including all simulated contacts.
  // Empty, unlabeled particle streaks and non-geometric lights are not assets.
  const tracks = new Map(),
    surfaces = new Map(),
    anchors = new Map(),
    reference = [];
  let f = 0,
    root = null,
    raw = [],
    lastMatrix,
    solids = new Map();
  const keyCache = new Map();
  function owned(path) {
    if (!path) return null;
    let key = keyCache.get(path);
    if (key !== undefined) return key;
    const names = path.split('/'),
      j = names.indexOf(name);
    key = j < 0 ? null : names.slice(j).join('/');
    keyCache.set(path, key);
    return key;
  }
  const originalSection = section,
    originalTri = tri;
  section = function (label, draw) {
    if (batch === live && (label === name || label.endsWith('/' + name))) root = M;
    return originalSection(label, draw);
  };
  // Collect matrices before the Float32 upload loses small joint movements.
  live.put = function (k, p, a, b, c, color, e, r, m, kind) {
    const path = owned(modelSection);
    if (!path || min(len(a), len(b), len(c)) < 1e-7) return;
    const key = path + '#' + k;
    let part = solids.get(key);
    if (!part) solids.set(key, (part = { path, k, items: [] }));
    part.items.push({ p, a, b, c, color, e, r, m, kind });
  };
  tri = function (...args) {
    if (batch !== live) return originalTri(...args);
    const path = owned(modelSection);
    if (!path) return;
    const current = raw.at(-1);
    if (!current || M !== lastMatrix || current.path !== path) {
      raw.push({ path, start: live.tris.length, matrix: M });
      lastMatrix = M;
    }
    originalTri(...args);
  };
  let prev = 0,
    firstBasis = null;
  for (f = 0; f < frames; f++) {
    const tick = begin + f * every;
    if (scene.step)
      for (let k = prev + 1; k <= tick; k++) {
        age = k / 60;
        scene.step(age, 1 / 60);
      }
    age = tick / 60;
    prev = tick;
    seed = 0x695ac3;
    batch = live;
    live.clear();
    volume.count = bulbs.length = particles.length = 0;
    rayWorld.reset();
    raw = [];
    root = null;
    lastMatrix = null;
    solids.clear();
    scene.frame(age, scene.overview(age));
    const pivots = new Map();
    for (const [key, p] of live.pivots) {
      const path = owned(key);
      if (path) pivots.set(path, p);
    }
    if (!root || !pivots.size) throw Error('角色位置缺失 ' + name);
    let basisNow = [X, Y, Z],
      origin = O;
    if (id === 'rally') {
      // The moving road frame is common to both form factors. Hip sockets
      // appear halfway through a transition and cannot be its reference.
      basisNow = rigidFrame(root[0], root[1]);
      origin = root[3];
    } else {
      const align = bodyFrame(pivots);
      let pair = align.pair;
      const axis = [align.world(X), Y, align.world(Z)];
      firstBasis ??= axis;
      basisNow = firstBasis;
      let left, right;
      for (const [path, p] of pivots) {
        if (path.endsWith('/左' + pair)) left = p;
        if (path.endsWith('/右' + pair)) right = p;
      }
      if (!left || !right) throw Error('动作基准点缺失');
      const guide = mix(left, right, 0.5);
      // Keep local height, weight shift and banking. Remove only the path
      // travelled by vehicles, flying subjects and long-distance walkers.
      if (id === 'orbit' && who) origin = guide;
      if (id === 'rift' && who === 5) origin = guide;
      if (id === 'flock' || id === 'citadel' || (id === 'rain' && who >= 5)) {
        origin = [guide[0], 0, guide[2]];
      }
      if (id === 'rain' && who === 1) origin = guide;
      if (id === 'rain' && who === 0) {
        origin = [guide[0], 0, guide[2]];
      }
    }
    if (id === 'earth' || id === 'axiom') {
      origin = root[3];
      if (id === 'axiom' && who === 0) {
        const hop = phase(age, 14.39, 15.046, 15.087, 15.976);
        origin = V(origin, [0, -0.34 * hop, 0]);
      }
    }
    reference.push({ r: basisNow, p: origin });
    const vector = (v) => clipInverse(basisNow, v),
      point = (p) => vector(sub(p, origin));
    for (const [path, p] of pivots) {
      let a = anchors.get(path);
      if (!a) anchors.set(path, (a = []));
      a[f] = point(p);
    }
    for (const [key, { path, k, items }] of solids) {
      // A change in topology gets a separate visibility interval. Never
      // interpolate an opening panel onto an unrelated neighbour's track.
      const countKey = key + '!' + items.length + '-';
      for (let index = 0; index < items.length; index++) {
        const { p, a, b, c, color, e, r, m, kind } = items[index];
        const token = countKey + index;
        let tr = tracks.get(token);
        if (!tr)
          tracks.set(
            token,
            (tr = { path, k, paint: [color, e, r, m, kind], a: new Float64Array(frames * 12), use: [], first: f }),
          );
        tr.use.push(f);
        const off = f * 12;
        tr.a.set(point(p), off);
        tr.a.set(vector(a), off + 3);
        tr.a.set(vector(b), off + 6);
        tr.a.set(vector(c), off + 9);
      }
    }
    const serial = new Map();
    for (let j = 0; j < raw.length; j++) {
      const { path, start, matrix } = raw[j],
        n = (raw[j + 1]?.start ?? live.tris.length) - start;
      const key = path + '#' + n,
        pos = serial.get(key) || 0;
      serial.set(key, pos + 1);
      const slot = key + '@' + pos;
      let surface = surfaces.get(slot);
      if (!surface)
        surfaces.set(
          slot,
          (surface = { path, first: f, use: [], points: [], matrices: [], paint: live.tris.slice(start, start + n) }),
        );
      surface.use.push(f);
      const data = new Float64Array((n / 14) * 6);
      for (let l = 0, o = 0; l < n; l += 14, o += 6) {
        data.set(point(clipColumn(live.tris, start + l)), o);
        data.set(vector(clipColumn(live.tris, start + l + 3)), o + 3);
      }
      surface.points[f] = data;
      surface.matrices[f] = [point(matrix[3]), ...matrix.slice(0, 3).map(vector)];
    }
    if (progress && !(f % 5)) progress((0.68 * f) / frames);
  }
  section = originalSection;
  tri = originalTri;
  delete live.put;
  return { name, schedule, tracks: [...tracks.values()], surfaces: [...surfaces.values()], anchors, reference };
}

// Flexible sweeps and panels carry per-vertex offsets. A rigid sleeve or
// hull can travel as a single instance even if its triangles were emitted
// individually. This decision is measured over the complete sample interval.
function actionSurfaces(clip) {
  const total = clip.schedule.frames;
  for (const surface of clip.surfaces) {
    const { first, matrices, points, use, path, paint } = surface;
    const a = new Float64Array(total * 12);
    let changes = false;
    for (const f of use) {
      const m = matrices[f],
        data = points[f];
      for (let j = 0; j < 4; j++) a.set(m[j], f * 12 + j * 3);
      const axes = m.slice(1);
      for (let j = 0; j < data.length; j += 6) {
        const p = sub(clipColumn(data, j), m[0]),
          d = clipColumn(data, j + 3);
        data.set(
          axes.map((v) => nodeValue(dot(v, p) / dot(v, v))),
          j,
        );
        data.set(norm(clipInverse(axes, d)).map(nodeValue), j + 3);
        if (!changes && f !== first)
          for (let k = 0; k < 6; k++) {
            if (abs(points[first][j + k] - data[j + k]) > (k < 3 ? 0.000023 : 0.00012)) changes = true;
          }
      }
    }
    for (let i = 0; i < paint.length; i += 14)
      for (let j = 0; j < 6; j++) paint[i + j] = points[first][(i / 14) * 6 + j];
    const k = shape(paint);
    mesh[k].painted = true;
    if (changes) mesh[k].flexible = true;
    const item = { path, k, paint: [0, 0, 0, 0, 0], a, first, use };
    if (changes) item.surface = surface;
    clip.tracks.push(item);
  }
}

// A representative's affine matrix maps its group to model space. Group
// members must retain the same local transforms for *every* visible sample,
// not just the first and last. Wheels and individual digits thus split off.
function motionGroup(item, frames) {
  const { a, use, first } = item;
  const k = first * 12,
    sizes = [3, 6, 9].map((j) => len(clipColumn(a, k + j)));
  const q = new Float64Array(frames * 12);
  for (const f of use) {
    const m = f * 12;
    for (let j = 0; j < 3; j++) {
      q[m + j] = a[m + j];
      for (let b = 0; b < 3; b++) q[m + 3 + b * 3 + j] = a[m + 3 + b * 3 + j] / sizes[b];
    }
    const x = clipColumn(q, m + 3),
      y = clipColumn(q, m + 6),
      z = clipColumn(q, m + 9);
    if (dot(x, cross(y, z)) < 0) for (let j = 9; j < 12; j++) q[m + j] = -q[m + j];
    const u = norm(x),
      v = norm(y),
      w = norm(z);
    if (max(abs(dot(u, v)), abs(dot(v, w)), abs(dot(w, u))) > 0.000001) throw Error('动作部件发生剪切 ' + item.path);
  }
  const offset = k + 3;
  return {
    path: item.path,
    members: [],
    first,
    use,
    q,
    p0: clipColumn(q, k),
    r0: [0, 3, 6].map((j) => clipColumn(q, offset + j)),
    flexible: item.surface,
  };
}
function localColumns(group, item) {
  const { first, a } = item,
    base = first * 12;
  const points = [];
  for (let i = 0; i < 12; i += 3) {
    const v = clipColumn(a, base + i);
    points.push(...clipInverse(group.r0, i ? v : sub(v, group.p0)));
  }
  return points.map(nodeValue);
}
function checkRigid(g, item, x) {
  const b = g.q,
    a = item.a,
    active = g.use;
  function same(f) {
    const k = f * 12;
    for (let i = 0; i < 12; i += 3) {
      const u = x[i],
        v = x[i + 1],
        w = x[i + 2];
      for (let h = k; h < k + 3; h++) {
        const z = (i ? 0 : b[h]) + u * b[h + 3] + v * b[h + 6] + w * b[h + 9];
        if (abs(z - a[h + i]) > 0.000001) return false;
      }
    }
    return true;
  }
  if (!same(active[active.length >> 1]) || !same(active.at(-1))) return false;
  for (let f of active) if (!same(f)) return false;
  return true;
}
function packMotion(clip) {
  actionSurfaces(clip);
  const families = new Map(),
    groups = [];
  for (const item of clip.tracks) {
    const k = item.path + '#' + item.use.join(',');
    let family = families.get(k);
    if (!family) families.set(k, (family = []));
    let joined = false;
    if (!item.surface)
      for (const group of family) {
        const x = localColumns(group, item);
        if (!checkRigid(group, item, x)) continue;
        group.members.push({ item, x });
        joined = true;
        break;
      }
    if (!joined) {
      const g = motionGroup(item, clip.schedule.frames);
      g.members.push({ item, x: localColumns(g, item) });
      if (!item.surface) family.push(g);
      groups.push(g);
    }
  }
  clip.groups = groups;
  return clip;
}
function motionGeometry(clip) {
  fixed.clear();
  live.clear();
  batch = live;
  for (const [index, g] of clip.groups.entries()) {
    const leaf = '活动件 ' + (index + 1);
    modelSection = g.path + '/' + leaf;
    live.pivots.set(modelSection, O);
    for (const { item, x } of g.members) {
      live.put(item.k, clipColumn(x, 0), clipColumn(x, 3), clipColumn(x, 6), clipColumn(x, 9), ...item.paint);
    }
  }
  modelSection = '';
}

// Build an ordinary glTF channel sampler. All time values are in seconds.
// Rotation signs are continuous so playback never takes the long path.
// A rotation has two equivalent quaternion signs. A diagonal tie in the
// source matrix must not flip an entire exported channel between runtimes.
function canonicalTurn(v, last = null) {
  const agreement = last ? dot(v, last) + v[3] * last[3] : 0;
  const sign = abs(agreement) > 1e-8 ? agreement : [v[3], v[0], v[1], v[2]].find((n) => abs(n) > 1e-8);
  if (sign < 0) for (let i = 0; i < 4; i++) v[i] *= -1;
  return v;
}
// Fixed resolution near zero prevents the same translation or rotation
// being serialized to neighbouring floats after three coordinate changes.
// Keep the full precision of the original matrices until encoding.
function motionValue(v) {
  return storedFloat(Math.abs(v) < 0.0001 ? Math.round(v * 1e8) * 1e-8 : v);
}
function actionWriter(clip, doc, accessor) {
  const { frames, stride: step, label } = clip.schedule;
  const times = new Map(),
    animation = { name: label, samplers: [], channels: [] };
  doc.animations = [animation];
  function channel(index, path, keys, values, type, interpolation = 'LINEAR') {
    const token = keys.join(',');
    let input = times.get(token);
    if (input == null) {
      const data = Float32Array.from(keys, (k) => (k * step) / 60);
      input = accessor(data, 'SCALAR', 5126, null, { min: [data[0]], max: [data.at(-1)] });
      times.set(token, input);
    }
    const output = accessor(Float32Array.from(values, motionValue), type, 5126);
    const slot = animation.samplers.length;
    animation.samplers.push({ input, output, interpolation });
    animation.channels.push({ sampler: slot, target: { node: index, path } });
  }
  function track(index, path, delta) {
    const node = doc.nodes[index],
      m = delta[0].length;
    const rot = path === 'rotation',
      unit = path === 'scale';
    for (let i = 0; i < frames; i++) {
      const v = delta[i],
        last = delta[i - 1];
      if (v.length !== m || !v.every(Number.isFinite)) throw Error('无效的动作采样 ' + node.name);
      if (rot) canonicalTurn(v, last);
    }
    node[path] = delta[0].map(nodeValue);
    const different = (i, j) => delta[i].some((a, k) => abs(a - delta[j][k]) > 1e-7);
    let moved = false;
    for (let i = 1; i < frames; i++)
      if (different(i, 0)) {
        moved = true;
        break;
      }
    if (!moved) return;
    const keys = [],
      values = [];
    for (let k = 0; k < frames; k++) {
      if (k && k + 1 < frames && !different(k, k - 1) && !different(k, k + 1)) continue;
      if (unit && k && delta[k - 1].every((x) => !x) !== delta[k].every((x) => !x)) {
        // Keep a form switch discrete while allowing telescoping motion
        // between all of its other scale keys.
        keys.push(k - 0.0005);
        values.push(...delta[k - 1]);
      }
      keys.push(k);
      values.push(...delta[k]);
    }
    channel(index, path, keys, values, rot ? 'VEC4' : 'VEC3');
  }
  return { channel, track, animation };
}

// A relative target for every pose makes viewers that add up morph bounds
// frame a tiny figure in an enormous box. Factor shared motion out first.
// Use seven orthogonal displacement fields if they suffice. Otherwise
// keep five shared fields and reserve two slots for the neighbouring keys.
// A shared offset keeps every weight non-negative. Eight contributions
// cover even the open interval between two adjacent glTF samples.
function morphFields(samples) {
  return (
    fitFields(
      samples.map((row) => row.slice()),
      7,
    ) || fitFields(samples, 5)
  );
}
function fitFields(rows, rank) {
  const n = rows.length,
    size = rows[0].length,
    half = size / 2;
  const fields = [],
    controls = [];
  const shift = new Float64Array(size);
  const normalScale = 0.01;
  const exceeds = (row) => row.some((v, j) => Math.abs(v) > (j < half ? 0.00011 : 0.002 * normalScale));
  function add(field, weights) {
    fields.push(field);
    controls.push(weights);
  }
  for (const row of rows) for (let j = half; j < size; j++) row[j] *= normalScale;
  for (let k = 0; k < rank; k++) {
    let best = 0,
      basis;
    for (const row of rows) {
      let norm2 = 0;
      for (let j = 0; j < size; j++) norm2 += row[j] * row[j];
      if (norm2 > best) {
        best = norm2;
        basis = row;
      }
    }
    if (best < 1e-15) break;
    // Seed each pivot with the residual of largest squared norm. When
    // corrections are needed, use two power iterations to favour motion
    // shared by many frames over a one-off extremum of a scarf or tail.
    const field = basis.slice(),
      weights = new Float64Array(n),
      step = new Float64Array(size);
    for (let iteration = 0; iteration < (rank === 5 ? 2 : 0); iteration++) {
      step.fill(0);
      for (const row of rows) {
        let x = 0;
        for (let j = 0; j < size; j++) x += row[j] * field[j];
        for (let j = 0; j < size; j++) step[j] += x * row[j];
      }
      let norm2 = 0;
      for (let j = 0; j < size; j++) norm2 += step[j] * step[j];
      if (norm2 < 1e-48) break;
      best = 1;
      const inv = 1 / Math.sqrt(norm2);
      for (let j = 0; j < size; j++) field[j] = step[j] * inv;
    }
    let lo = 0,
      hi = 0;
    for (let i = 0; i < n; i++) {
      const row = rows[i];
      let sum = 0;
      for (let j = 0; j < size; j++) sum += field[j] * row[j];
      const q = (weights[i] = sum / best);
      lo = Math.min(lo, q);
      hi = Math.max(hi, q);
      for (let j = 0; j < size; j++) row[j] -= field[j] * q;
    }
    const span = hi - lo;
    for (let j = 0; j < size; j++) {
      shift[j] += field[j] * lo;
      field[j] *= span;
    }
    for (let i = 0; i < n; i++) weights[i] = (weights[i] - lo) / span;
    add(field, weights);
  }
  if (rank === 7 && rows.some(exceeds)) return null;
  if (shift.some((v) => Math.abs(v) > 1e-12)) add(shift, new Float64Array(n).fill(1));
  for (let i = 1; i < n; i++) {
    const row = rows[i];
    if (!exceeds(row)) continue;
    const one = new Float64Array(n);
    one[i] = 1;
    add(row, one);
  }
  if (!fields.length) throw Error('缺少变形数据');
  const weights = new Float32Array(n * fields.length);
  for (let k = 0; k < fields.length; k++) {
    const field = fields[k];
    for (let j = half; j < size; j++) field[j] /= normalScale;
    for (let i = 0; i < n; i++) weights[i * fields.length + k] = controls[k][i];
  }
  return { fields, weights };
}

function actionMorph(g, index, doc, accessor, types, writer) {
  const { x, item } = g.members[0];
  const { points, first, use } = g.flexible,
    base = points[first];
  const axes = [3, 6, 9].map((i) => clipColumn(x, i));
  const initial = clipColumn(x, 0);
  const normals = axes.map((a) => mul(a, 1 / dot(a, a)));
  const surface = doc.meshes[doc.nodes[index].mesh],
    primitive = surface.primitives[0];
  const vertices = types[item.k].verts;
  if (!vertices.length || surface.primitives.length !== 1) throw Error('无法分配柔性网格');
  // Keep changes of direction while removing redundant samples.
  const keep = new Set([0, use.length - 1]);
  function reduce(a, b) {
    if (b <= a + 1) return;
    const p = points[use[a]],
      q = points[use[b]];
    let split = -1,
      peak = 1;
    for (let j = a + 1; j < b; j++) {
      const f = use[j],
        u = (f - use[a]) / (use[b] - use[a]),
        v = points[f];
      if (use[j] - use[j - 1] !== 1) {
        split = j;
        break;
      }
      for (let k = 0; k < base.length; k++) {
        const err = abs(lerp(p[k], q[k], u) - v[k]) / (k % 6 < 3 ? 0.00024 : 0.003);
        if (err > peak) {
          peak = err;
          split = j;
        }
      }
    }
    if (split > 0) {
      keep.add(split);
      reduce(a, split);
      reduce(split, b);
    }
  }
  reduce(0, use.length - 1);
  const keys = [...keep].sort((a, b) => a - b).map((i) => use[i]);
  if (keys.length < 2) return;
  const length = vertices.length * 3;
  const rows = keys.map((f) => {
    const data = points[f],
      row = new Float64Array(length * 2);
    for (let j = 0; j < vertices.length; j++) {
      const off = vertices[j][7] * 6;
      const point = (a) => V(clipProduct(axes, clipColumn(a, off)), initial);
      const n = (a) => norm(clipProduct(normals, clipColumn(a, off + 3)));
      row.set(sub(point(data), point(base)).map(storedFloat), j * 3);
      row.set(sub(n(data), n(base)).map(storedFloat), length + j * 3);
    }
    if (!row.every(Number.isFinite)) throw Error('无效的网格变形 ' + g.path);
    return row;
  });
  const { fields, weights } = morphFields(rows);
  primitive.targets = [];
  for (const field of fields) {
    const pos = Float32Array.from(field.subarray(0, length), storedFloat),
      nor = Float32Array.from(field.subarray(length), storedFloat);
    const lo = [Infinity, Infinity, Infinity],
      hi = [-Infinity, -Infinity, -Infinity];
    for (let j = 0; j < length; j++) {
      const h = j % 3;
      lo[h] = min(lo[h], pos[j]);
      hi[h] = max(hi[h], pos[j]);
    }
    primitive.targets.push({
      POSITION: accessor(pos, 'VEC3', 5126, 34962, { min: lo, max: hi }),
      NORMAL: accessor(nor, 'VEC3', 5126, 34962),
    });
  }
  surface.weights = Array(fields.length).fill(0);
  writer.channel(index, 'weights', keys, weights, 'SCALAR');
}

function actionRig(clip, doc, accessor, types) {
  const { frames, begin, end, stride: step, label } = clip.schedule;
  const writer = actionWriter(clip, doc, accessor);
  const lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity];
  const identity = [X, Y, Z],
    unit = [1, 1, 1];
  const all = Array.from({ length: frames }, (_, k) => k);
  const constant = all.map(() => ({ r: identity, p: O, s: unit }));
  function fill(keys) {
    const first = keys.find(Boolean);
    let last = first;
    return all.map((f) => (last = keys[f] || last));
  }
  const links = new Map();
  for (const g of clip.groups) {
    const keys = [];
    for (const f of g.use) {
      const j = 12 * f,
        q = g.q;
      const p = clipColumn(q, j),
        axes = [3, 6, 9].map((x) => clipColumn(q, j + x));
      keys[f] = { p, r: rigidFrame(axes[0], axes[1]), s: axes.map(len) };
    }
    const m = fill(keys);
    g.pose = m.map((x, i) => (keys[i] ? x : { ...x, s: O }));
    const prev = links.get(g.path);
    if (!prev || prev.members.length * prev.use.length < g.members.length * g.use.length) links.set(g.path, g);
  }
  const sockets = new Map();
  for (const [path, keys] of clip.anchors) {
    const group = links.get(path);
    const shifts = fill(keys);
    const work = shifts.map((p, f) => {
      // Anchor rotations start at identity. This keeps attachment axes
      // predictable in a DCC editor and child keys local to their parents.
      const r =
        group && group.use.length === frames
          ? identity.map((axis) => clipProduct(group.pose[f].r, clipInverse(group.pose[0].r, axis)))
          : identity;
      return { r, p, s: unit };
    });
    sockets.set(path, work);
  }
  function channels(i, pose, parent) {
    const translations = [],
      rotations = [],
      scales = [];
    for (let f = 0; f < frames; f++) {
      const x = pose[f],
        a = parent[f];
      translations.push(clipInverse(a.r, sub(x.p, a.p)));
      rotations.push(rotationQuaternion(...x.r.map((col) => clipInverse(a.r, col))));
      scales.push(x.s);
    }
    writer.track(i, 'translation', translations);
    writer.track(i, 'rotation', rotations);
    writer.track(i, 'scale', scales);
  }
  // A swept envelope is shared by the exported camera and the interactive
  // player. Use support vertices instead of stacking rotated bounding boxes.
  const directions = [];
  for (const x of [-1, 0, 1])
    for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) directions.push([x, y, z]);
  function measure(g) {
    const best = directions.map(() => -Infinity),
      points = [];
    for (const { item, x } of g.members) {
      const m = types[item.k].verts;
      for (const p of m) {
        const u = x[0] + x[3] * p[0] + x[6] * p[1] + x[9] * p[2];
        const v = x[1] + x[4] * p[0] + x[7] * p[1] + x[10] * p[2];
        const w = x[2] + x[5] * p[0] + x[8] * p[1] + x[11] * p[2];
        for (let k = 0; k < directions.length; k++) {
          const d = directions[k],
            value = d[0] * u + d[1] * v + d[2] * w;
          if (value > best[k]) {
            best[k] = value;
            points[k] = [u, v, w];
          }
        }
      }
    }
    g.hull = points.flat();
  }
  function sweepPoints(fn) {
    for (const g of clip.groups)
      for (const f of g.use) {
        const k = f * 12,
          q = g.q;
        let h = g.hull,
          step = 3;
        if (g.flexible) {
          h = g.flexible.points[f];
          step = 6;
        }
        for (let j = 0; j < h.length; j += step) {
          let u = h[j],
            v = h[j + 1],
            w = h[j + 2];
          if (g.flexible) {
            const { x } = g.members[0];
            const p = x[0] + x[3] * u + x[6] * v + x[9] * w,
              r = x[1] + x[4] * u + x[7] * v + x[10] * w;
            w = x[2] + x[5] * u + x[8] * v + x[11] * w;
            u = p;
            v = r;
          }
          fn(
            q[k] + q[k + 3] * u + q[k + 6] * v + q[k + 9] * w,
            q[k + 1] + q[k + 4] * u + q[k + 7] * v + q[k + 10] * w,
            q[k + 2] + q[k + 5] * u + q[k + 8] * v + q[k + 11] * w,
          );
        }
      }
  }
  const assigned = new Set();
  function visit(i, parent, path) {
    const node = doc.nodes[i];
    let pose = parent;
    if (node.mesh != null) {
      const k = Number(node.name.slice('活动件 '.length)) - 1,
        g = clip.groups[k];
      if (!g || assigned.has(k) || g.path !== path) throw Error('异常的动作分组 ' + node.name);
      assigned.add(k);
      g.index = i;
      node.name = doc.meshes[node.mesh].name = path.split('/').at(-1) + ' · ' + (k + 1);
      delete node.extras;
      channels(i, g.pose, parent);
      if (g.flexible) actionMorph(g, i, doc, accessor, types, writer);
      measure(g);
      return;
    }
    if (node.name !== '动态模型') path = path ? path + '/' + node.name : node.name;
    if (sockets.has(path)) {
      pose = sockets.get(path);
      channels(i, pose, parent);
      node.extras = { worldsJoint: true };
    }
    for (const child of node.children || []) visit(child, pose, path);
  }
  const root = doc.nodes[0],
    first = root.children[0];
  visit(first, constant, '');
  if (assigned.size !== clip.groups.length || !writer.animation.channels.length) throw Error('动作几何不完整');
  sweepPoints((x, y, z) => {
    lo[0] = min(lo[0], x);
    lo[1] = min(lo[1], y);
    lo[2] = min(lo[2], z);
    hi[0] = max(hi[0], x);
    hi[1] = max(hi[1], y);
    hi[2] = max(hi[2], z);
  });
  const centre = mix(lo, hi, 0.5).map(nodeValue),
    offset = [-centre[0], nodeValue(-lo[1]), -centre[2]];
  clip.offset = offset;
  doc.nodes[first].translation = offset;
  doc.nodes[first].name = '动作根节点';
  const subName = clip.name + ' · ' + label;
  doc.scenes[0].name = root.name = subName;
  const target = V(centre, offset);
  const front = norm(view(O, -26, 14, 1).eye),
    right = norm(cross(Y, front)),
    up = cross(front, right);
  const mag = 1.134 / tan(18.5 * D);
  let distance = 0,
    r2 = 0;
  sweepPoints((u, v, w) => {
    const x = u - centre[0],
      y = v - centre[1],
      z = w - centre[2];
    r2 = max(r2, x * x + y * y + z * z);
    const h = abs(x * right[0] + y * right[1] + z * right[2]);
    const k = abs(x * up[0] + y * up[1] + z * up[2]);
    distance = max(distance, mag * max(h, k) + x * front[0] + y * front[1] + z * front[2]);
  });
  const radius = nodeValue(sqrt(r2) * 1.028);
  if (!(radius > 0.012 && radius < 100)) throw Error('动作范围异常 ' + radius);
  // Store the carrier that was removed for in-place playback. A tool can
  // put a moving asset back in the exact original coordinate system.
  const path = clip.reference.map(({ p, r }) => [...p, ...canonicalTurn(rotationQuaternion(...r))].map(nodeValue));
  if (path.every((row) => row.every((v, k) => v === path[0][k]))) path.length = 1;
  doc.scenes[0].extras = {
    subject: clip.name,
    observation: 'motion',
    seconds: begin / 60,
    duration: (end - begin) / 60,
    rate: 60 / step,
    source: META.name,
    anchorOffset: offset,
    carrier: path,
    bounds: {
      centre: target.map(nodeValue),
      radius,
      lo: V(lo, offset).map(nodeValue),
      hi: V(hi, offset).map(nodeValue),
    },
  };
  return { ...view(target, -26, 14, max(distance, radius * 1.25), 37), near: nodeValue(radius * 0.007) };
}
function buildAction(who, variant = 0, progress = null, audit = null) {
  const clip = sampleAction(who, variant, progress);
  packMotion(clip);
  // The motion groups now contain all required transforms. Release the
  // much larger per-instance arrays before allocating mesh and GLB buffers.
  for (const tr of clip.tracks) tr.a = null;
  clip.surfaces.length = 0;
  if (progress) progress(0.78);
  motionGeometry(clip);
  const data = assembleModel(null, clip.schedule.begin / 60, 'motion', null, false, (doc, accessor, types) => {
    const cam = actionRig(clip, doc, accessor, types);
    if (audit) audit(clip, doc, types);
    return cam;
  });
  Object.assign(data.report, {
    subject: clip.name,
    variant,
    action: clip.schedule.label,
    frames: clip.schedule.frames,
    duration: (clip.schedule.end - clip.schedule.begin) / 60,
  });
  return data;
}
