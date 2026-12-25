// All surfaces are built from local frames. Y is up, +Z is the front of a model.
const { sin, cos, tan, atan2, sqrt, hypot, abs, min, max, round, floor, ceil, pow, exp, PI } = Math,
  TAU = 2 * PI,
  D = PI / 180;
const O = [0, 0, 0],
  X = [1, 0, 0],
  Y = [0, 1, 0],
  Z = [0, 0, 1],
  LR = [-1, 1];
const clamp = (x, l = 0, h = 1) => min(h, max(l, x)),
  lerp = (a, b, k) => a + (b - a) * k,
  mod = (x, k) => x - floor(x / k) * k;
function smooth(l, h, x) {
  const a = clamp((x - l) / (h - l));
  return a * a * (3 - 2 * a);
}
function phase(x, a, b, c, d) {
  return smooth(a, b, x) * (1 - smooth(c, d, x));
}
const V = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len = (a) => hypot(a[0], a[1], a[2]),
  norm = (a) => mul(a, 1 / (len(a) || 1)),
  dist = (a, b) => len(sub(a, b));
function hermite(p, q, r, s, t) {
  return q.map(
    (v, k) =>
      v + 0.5 * t * (r[k] - p[k] + t * (2 * p[k] - 5 * v + 4 * r[k] - s[k] + t * (3 * (v - r[k]) + s[k] - p[k]))),
  );
}
function spline(path, k, loop = false) {
  const n = path.length,
    a = loop ? mod(k, 1) * n : clamp(k) * (n - 1),
    i = floor(a),
    g = (j) => path[loop ? mod(j, n) : clamp(j, 0, n - 1)];
  return hermite(g(i - 1), g(i), g(i + 1), g(i + 2), a - i);
}
let seed = 0x645926;
function rnd(a = 0, b = 1) {
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  return a + ((b - a) * (seed >>> 0)) / 4294967296;
}
function noise1(i) {
  let h = Math.imul(i | 0, 0x27d4eb2d);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const pick = (a) => a[floor(rnd(0, a.length))],
  rgb = (c) => [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255],
  pack = (r, g, b) => (clamp(round(r), 0, 255) << 16) + (clamp(round(g), 0, 255) << 8) + clamp(round(b), 0, 255),
  tint = (c, s) => pack(((c >> 16) & 255) * s, ((c >> 8) & 255) * s, (c & 255) * s),
  dye = (c, d, f) =>
    pack(
      lerp((c >> 16) & 255, (d >> 16) & 255, f),
      lerp((c >> 8) & 255, (d >> 8) & 255, f),
      lerp(c & 255, d & 255, f),
    );
let M = [X, Y, Z, O];
function dir(x, y, z) {
  let [a, b, c] = M;
  return [a[0] * x + b[0] * y + c[0] * z, a[1] * x + b[1] * y + c[1] * z, a[2] * x + b[2] * y + c[2] * z];
}
function pt(x, y, z) {
  return V(dir(x, y, z), M[3]);
}
function basis(p, a, b, c, f) {
  const old = M;
  M = [dir(...a), dir(...b), dir(...c), pt(...p)];
  const v = f();
  M = old;
  return v;
}
function at(x, y, z, r, f) {
  let c = cos(r),
    s = sin(r);
  return basis([x, y, z], [c, 0, -s], Y, [s, 0, c], f);
}
function tilt(x, y, z, r, f) {
  let c = cos(r),
    s = sin(r);
  return basis([x, y, z], X, [0, c, s], [0, -s, c], f);
}
function roll(x, y, z, r, f) {
  let c = cos(r),
    s = sin(r);
  return basis([x, y, z], [c, s, 0], [-s, c, 0], Z, f);
}
function scale(s, f) {
  return basis(O, [s, 0, 0], [0, s, 0], [0, 0, s], f);
}
function around(n, f, offset = 0) {
  for (let i = 0; i < n; i++) at(0, 0, 0, offset + (i * TAU) / n, () => f(i));
}
function spoke(n, f, offset = 0) {
  for (let i = 0; i < n; i++) roll(0, 0, 0, offset + (i * TAU) / n, () => f(i));
}
function look(p, q, f, up = Y) {
  let z = norm(sub(q, p)),
    x = norm(cross(abs(dot(z, up)) > 0.999 ? X : up, z));
  return basis(p, x, cross(z, x), z, () => f(dist(q, p)));
}
function frame(a, b, f, front = Z) {
  let y = norm(sub(b, a)),
    x = norm(cross(y, abs(dot(y, front)) > 0.999 ? X : front));
  return basis(a, x, y, cross(x, y), () => f(dist(a, b)));
}
const ink = 0x101627,
  coal = 0x222934,
  iron = 0x3b485a,
  steel = 0x677c95,
  chrome = 0x96aabe,
  silver = 0xc2d0de,
  ivory = 0xf1eee4,
  brass = 0xb36737,
  gold = 0xf3a840,
  sun = 0xffd881,
  red = 0xee3930,
  orange = 0xff6c19,
  cyan = 0x38eafb,
  blue = 0x2674f8,
  white = 0xfffbee;
const mesh = [];
function shape(data) {
  mesh.push({ v: new Float32Array(data) });
  return mesh.length - 1;
}
function face(buf, a, b, c, na, nb = na, nc = na) {
  if (!na) na = nb = nc = norm(cross(sub(b, a), sub(c, a)));
  buf.push(...a, ...na, ...b, ...nb, ...c, ...nc);
}
function patch(buf, a, b, c, d) {
  face(buf, a, b, c);
  face(buf, a, c, d);
}
// Rings in the XZ plane, ordered by angle around local +Y.
function lathe(rings, n, flat = false, phase = 0) {
  const v = [],
    p = (i, j) => {
      const a = phase + ((i % n) * TAU) / n,
        [y, r] = rings[j];
      return [r * sin(a), y, r * cos(a)];
    };
  for (let i = 0; i < n; i++)
    for (let j = 1; j < rings.length; j++) {
      let a = p(i, j - 1),
        b = p(i + 1, j - 1),
        c = p(i + 1, j),
        d = p(i, j);
      if (flat) {
        patch(v, a, b, c, d);
        continue;
      }
      let dy = rings[j][0] - rings[j - 1][0],
        dr = rings[j][1] - rings[j - 1][1],
        N = (q) => norm([dy * sin((q * TAU) / n + phase), -dr, dy * cos((q * TAU) / n + phase)]),
        u = N(i),
        w = N(i + 1);
      face(v, a, b, c, u, w, w);
      face(v, a, c, d, u, w, u);
    }
  return shape(v);
}
function block(b, h = b) {
  let v = [],
    rings = [];
  for (let [y, r] of [
    [-0.5, 0.5 - h],
    [-0.5 + h, 0.5],
    [0.5 - h, 0.5],
    [0.5, 0.5 - h],
  ]) {
    let l = r - b * (0.5 + y < 0.0001 || 0.5 - y < 0.0001 ? 0.58 : 1);
    rings.push([
      [-l, y, r],
      [l, y, r],
      [r, y, l],
      [r, y, -l],
      [l, y, -r],
      [-l, y, -r],
      [-r, y, -l],
      [-r, y, l],
    ]);
  }
  for (let i = 0; i < 8; i++) {
    let k = (i + 1) % 8;
    for (let j = 1; j < 4; j++) {
      let a = rings[j - 1],
        c = rings[j];
      if (j == 2 || h) patch(v, a[i], a[k], c[k], c[i]);
    }
    face(v, [0, 0.5, 0], rings[3][i], rings[3][k], Y);
    face(v, [0, -0.5, 0], rings[0][k], rings[0][i], [0, -1, 0]);
  }
  return shape(v);
}
function sphere(n, k, flat = false) {
  let v = [],
    p = (i, j) => {
      let t = (i * TAU) / n,
        a = (j / k - 0.5) * PI;
      return [cos(a) * sin(t), sin(a), cos(a) * cos(t)];
    };
  for (let j = 0; j < k; j++)
    for (let i = 0; i < n; i++) {
      let a = p(i, j),
        b = p(i + 1, j),
        c = p(i + 1, j + 1),
        d = p(i, j + 1);
      if (flat) patch(v, a, b, c, d);
      else {
        face(v, a, b, c, a, b, c);
        face(v, a, c, d, a, c, d);
      }
    }
  return shape(v);
}
function makeTorus(tube, n, sides) {
  let v = [],
    nrm = (i, j) => [
      cos((j * TAU) / sides) * sin((i * TAU) / n),
      sin((j * TAU) / sides),
      cos((j * TAU) / sides) * cos((i * TAU) / n),
    ],
    p = (i, j) => V([sin((i * TAU) / n), 0, cos((i * TAU) / n)], mul(nrm(i, j), tube));
  for (let i = 0; i < n; i++)
    for (let j = 0; j < sides; j++) {
      const a = p(i, j),
        b = p(i + 1, j),
        c = p(i + 1, j + 1),
        d = p(i, j + 1),
        A = nrm(i, j),
        B = nrm(i + 1, j),
        C = nrm(i + 1, j + 1),
        E = nrm(i, j + 1);
      face(v, a, b, c, A, B, C);
      face(v, a, c, d, A, C, E);
    }
  return shape(v);
}
const prism = (n, f = 1, flat = true) =>
    lathe(
      [
        [-0.5, 0],
        [-0.5, 0.5 / cos(PI / n)],
        [0.5, (0.5 * f) / cos(PI / n)],
        [0.5, 0],
      ],
      n,
      flat,
      PI / n,
    ),
  BOX = prism(4),
  PLATE = block(0.115, 0),
  CUT = block(0.115, 0.046),
  BEVEL = block(0.048, 0.027),
  HEX = prism(6),
  OCT = prism(8),
  ROUND = prism(16, 1, false),
  DISC = lathe(
    [
      [-0.5, 0],
      [-0.5, 0.47],
      [-0.45, 0.5],
      [0.45, 0.5],
      [0.5, 0.47],
      [0.5, 0],
    ],
    28,
  ),
  TAPER = prism(12, 0.72),
  CONE = prism(12, 0.055, false),
  WEDGE = prism(4, 0.56),
  ORB = sphere(14, 9),
  BALL = sphere(28, 18),
  LOBE = sphere(8, 6),
  ROCK = sphere(7, 5, true),
  HOOP = makeTorus(0.07, 48, 8),
  TIRE = makeTorus(0.22, 32, 10),
  WIRE = makeTorus(0.024, 72, 6);
const MAT = {
  plain: 0,
  brushed: 1,
  dirt: 2,
  cloth: 3,
  leaves: 4,
  grass: 5,
  road: 6,
  glass: 7,
  water: 8,
  windows: 9,
  wool: 10,
  rock: 11,
  deck: 12,
  flag: 13,
  sun: 14,
};
// Section labels live outside the packed GPU stream. Only the static build
// and the on-demand model capture need to retain them.
let modelSection = '';
function section(label, fn) {
  const prior = modelSection;
  modelSection = prior ? prior + '/' + label : label;
  try {
    return fn();
  } finally {
    modelSection = prior;
  }
}
// Record a part in the same coordinate system as its geometry. While flying
// or following, nothing is allocated for names or attachment transforms.
function mount(name, pivot, draw) {
  if (!buildingModel) return draw();
  return section(name, () => {
    const anchor = pt(...pivot);
    const prev = batch.pivots.get(modelSection);
    if (!anchor.every(Number.isFinite) || (prev && dist(prev, anchor) > 0.00001)) {
      throw Error('模型连接点冲突 ' + modelSection);
    }
    batch.pivots.set(modelSection, anchor);
    return draw();
  });
}
const sideName = (s) => (s < 0 ? '右' : '左');
const stride = 20;
class Batch {
  constructor(dynamic) {
    this.dynamic = dynamic;
    this.movesInWind = false;
    this.groups = [];
    this.count = 0;
    this.tris = [];
    this.sections = [];
    this.pivots = new Map();
  }
  clear() {
    for (let g of this.groups)
      if (g) {
        g.n = 0;
        if (g.labels) g.labels.length = 0;
      }
    this.sections.length = 0;
    this.pivots.clear();
    this.tris.length = this.count = 0;
  }
  put(id, p, a, b, c, color, e, r, m, kind) {
    if (kind === 5 || kind === 13) this.movesInWind = true;
    const g = this.groups[id] ?? (this.groups[id] = { n: 0, buf: new Float32Array(stride * 64) }),
      i = g.n;
    if (modelSection && (!this.dynamic || buildingModel)) (g.labels ??= [])[i / stride] = modelSection;
    let u = g.buf;
    if (i + stride > u.length) {
      const s = new Float32Array(u.length * 2);
      s.set(u);
      u = g.buf = s;
    }
    u.set(p, i);
    u.set(a, i + 3);
    u.set(b, i + 6);
    u.set(c, i + 9);
    u[i + 12] = ((color >> 16) & 255) / 255;
    u[i + 13] = ((color >> 8) & 255) / 255;
    u[i + 14] = (color & 255) / 255;
    u[i + 15] = e;
    u[i + 16] = r;
    u[i + 17] = m;
    u[i + 18] = kind;
    u[i + 19] = 0;
    g.n += stride;
    this.count++;
  }
}
const fixed = new Batch(false),
  live = new Batch(true);
let batch = fixed;
let buildingModel = false;
function lowQuality() {
  return low && !buildingModel;
}
function obj(id, x, y, z, w, h, d, c, e = 0, r = 0.43, m = 0.47, k = 0) {
  batch.put(id, pt(x, y, z), mul(M[0], w), mul(M[1], h), mul(M[2], d), c, e, r, m, k);
}
function box(...a) {
  obj(BOX, ...a);
}
function plate(...a) {
  obj(PLATE, ...a);
}
function cut(...a) {
  obj(CUT, ...a);
}
function bevel(...a) {
  obj(BEVEL, ...a);
}
function orb(x, y, z, a, b, d, c, e = 0, r = 0.45, m = 0.28, k = 0, id = ORB) {
  obj(id, x, y, z, a, b, d, c, e, r, m, k);
}
function drum(x, y, z, rad, h, c, e = 0, n = ROUND, r = 0.38, m = 0.54, k = 0) {
  obj(n, x, y, z, 2 * rad, h, 2 * rad, c, e, r, m, k);
}
function bar(a, b, w, c, e = 0, d = w, id = BOX, r = 0.43, m = 0.47, k = 0) {
  const v = sub(b, a),
    l = len(v);
  if (l < 0.00001) return;
  const y = mul(v, 1 / l),
    x = norm(cross(y, abs(y[2]) < 0.991 ? Z : Y));
  batch.put(id, pt(...mix(a, b, 0.5)), mul(dir(...x), w), dir(...v), mul(dir(...cross(x, y)), d), c, e, r, m, k);
}
function pipe(a, b, rad, c, e = 0, n = OCT, r = 0.36, m = 0.57, k = 0) {
  bar(a, b, 2 * rad, c, e, 2 * rad, n, r, m, k);
}
function hoop(x, y, z, rad, c, e = 0, id = HOOP, r = 0.29, m = 0.65) {
  obj(id, x, y, z, rad, rad, rad, c, e, r, m);
}
function ring(radius, y, w, h, c, e = 0, n = 56, skip = 0) {
  around(n, (i) => {
    if (!skip || i % skip !== 0)
      box(0, y, radius, 2 * (radius + w * 0.42) * tan(PI / n) * 0.998, h, w, c, e, 0.31, 0.58);
  });
}
function upright(r, z, w, h, c, e = 0, n = 56, skip = 0) {
  tilt(0, 0, z, PI / 2, () => ring(r, 0, w, h, c, e, n, skip));
}
function tri(a, b, c, col, e = 0, r = 0.46, m = 0.42, k = 0, na, nb, nc) {
  const A = pt(...a),
    B = pt(...b),
    C = pt(...c),
    N = na ? null : norm(cross(sub(B, A), sub(C, A))),
    s = [((col >> 16) & 255) / 255, ((col >> 8) & 255) / 255, (col & 255) / 255, e, r, m, k, 0];
  if (modelSection && (!batch.dynamic || buildingModel)) batch.sections[batch.tris.length / 42] = modelSection;
  batch.tris.push(
    ...A,
    ...(na ? dir(...na) : N),
    ...s,
    ...B,
    ...(nb ? dir(...nb) : N),
    ...s,
    ...C,
    ...(nc ? dir(...nc) : N),
    ...s,
  );
}
function panel(a, b, c, d, col, e = 0, r = 0.46, m = 0.42, k = 0) {
  tri(a, b, c, col, e, r, m, k);
  tri(a, c, d, col, e, r, m, k);
}
// Extrude a convex plate in the XY plane and inset the two faces for machined highlights.
function relief(poly, z, t, col, e = 0, r = 0.4, m = 0.54, rim = 0.06) {
  const n = poly.length,
    cx = poly.reduce((s, p) => s + p[0], 0) / n,
    cy = poly.reduce((s, p) => s + p[1], 0) / n;
  const P = (i, f, z) => [lerp(poly[i][0], cx, f), lerp(poly[i][1], cy, f), z];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      h = t / 2,
      b = h * (rim ? 0.72 : 1);
    panel(P(i, 0, z - b), P(j, 0, z - b), P(j, 0, z + b), P(i, 0, z + b), col, e, r, m);
    for (let s of LR) {
      let f = z + s * h;
      if (rim) panel(P(i, 0, z + s * b), P(j, 0, z + s * b), P(j, rim, f), P(i, rim, f), col, e, r, m);
      tri(P(i, rim, f), P(j, rim, f), [cx, cy, f], col, e, r, m);
    }
  }
}
// Faceted hull from sections [z, centreY, halfWidth, halfHeight, shoulderCut, centreX].
function hull(rows, c, e = 0, r = 0.35, m = 0.54, k = 0) {
  const p = rows.map(([z, y, w, h, l = 0.32, x = 0]) =>
    [
      [-w * (1 - l), h],
      [w * (1 - l), h],
      [w, h * (1 - l)],
      [w, -h * (1 - l)],
      [w * (1 - l), -h],
      [-w * (1 - l), -h],
      [-w, -h * (1 - l)],
      [-w, h * (1 - l)],
    ].map(([a, b]) => [x + a, y + b, z]),
  );
  for (let j = 0; j < 8; j++) {
    let q = (j + 1) % 8;
    for (let i = 1; i < p.length; i++)
      panel(p[i - 1][j], p[i - 1][q], p[i][q], p[i][j], Array.isArray(c) ? c[j] : c, e, r, m, k);
    for (let i of [0, p.length - 1])
      tri(p[i][j], p[i][q], [rows[i][5] || 0, rows[i][1], rows[i][0]], Array.isArray(c) ? c[0] : c, e, r, m, k);
  }
}
function sweep(path, rad, col, e = 0, n = 8, steps = 4, rough = 0.36, metal = 0.5) {
  const N = steps * (path.length - 1),
    P = Array.from({ length: N + 1 }, (_, i) => spline(path, i / N));
  let prev, oldN, side;
  P.forEach((p, i) => {
    const t = norm(sub(P[min(i + 1, N)], P[max(i - 1, 0)]));
    side = side ? norm(sub(side, mul(t, dot(side, t)))) : norm(cross(t, abs(t[1]) > 0.96 ? X : Y));
    const up = cross(t, side),
      now = [],
      ns = [];
    for (let j = 0; j < n; j++) {
      const a = (j * TAU) / n,
        m = V(mul(side, cos(a)), mul(up, sin(a)));
      now.push(V(p, mul(m, typeof rad === 'function' ? rad(i / N) : rad)));
      ns.push(m);
    }
    for (let j = 0; j < n; j++) {
      let k = (j + 1) % n;
      if (i) {
        tri(prev[j], prev[k], now[k], col, e, rough, metal, 0, oldN[j], oldN[k], ns[k]);
        tri(prev[j], now[k], now[j], col, e, rough, metal, 0, oldN[j], ns[k], ns[j]);
      } else tri(p, now[k], now[j], col, e, rough, metal);
      if (i === N) tri(p, now[j], now[k], col, e, rough, metal);
    }
    prev = now;
    oldN = ns;
  });
}
// Repeated assemblies keep the cost of detailed rotating systems out of the animation loop.
function prefab(fn) {
  let prev = M,
    b = batch;
  M = [X, Y, Z, O];
  batch = new Batch(false);
  fn();
  const src = batch;
  batch = b;
  M = prev;
  let items = [];
  src.groups.forEach((g, id) => {
    const a = g.buf;
    for (let j = 0; j < g.n; j += stride) {
      const v = (k) => [a[j + k], a[j + k + 1], a[j + k + 2]];
      items.push([
        id,
        v(0),
        v(3),
        v(6),
        v(9),
        pack(a[j + 12] * 255, a[j + 13] * 255, a[j + 14] * 255),
        a[j + 15],
        a[j + 16],
        a[j + 17],
        a[j + 18],
      ]);
    }
  });
  // Keep the triangulated parts resident on the GPU. An articulated section
  // only uploads its affine transform, including in both shadow passes.
  const painted = src.tris.length ? shape(src.tris) : -1;
  if (painted >= 0) mesh[painted].painted = true;
  return () => {
    for (let [id, p, a, b, c, t, e, r, m, k] of items)
      batch.put(id, pt(...p), dir(...a), dir(...b), dir(...c), t, e, r, m, k);
    if (painted >= 0) batch.put(painted, M[3], M[0], M[1], M[2], 0, 0, 0, 0, 0);
  };
}
const bulbs = [],
  particles = { data: new Float32Array(12 * 8192), length: 0 };
function light(x, y, z, r, c, w = 1) {
  bulbs.push([...pt(x, y, z), r, ...rgb(c), w]);
}
function puff(p, size, col, a, style = 0, stretch = 1, rot = 0) {
  if (a <= 0.001 || size <= 0) return;
  const i = particles.length;
  if (i + 12 > particles.data.length) {
    const buffer = new Float32Array(particles.data.length * 2);
    buffer.set(particles.data);
    particles.data = buffer;
  }
  let data = particles.data;
  data.set(pt(...p), i);
  data[i + 3] = size;
  data[i + 4] = ((col >> 16) & 255) / 255;
  data[i + 5] = ((col >> 8) & 255) / 255;
  data[i + 6] = (col & 255) / 255;
  data[i + 7] = a;
  data[i + 8] = style;
  data[i + 9] = stretch;
  data[i + 10] = rot;
  particles.length += 12;
}
function bolt(x, y, z, r = 0.05, c = chrome) {
  drum(x, y, z, r, r * 0.65, c, 0, HEX, 0.28, 0.68);
}
function panelLine(a, b, w = 0.018, c = ink, e = 0) {
  bar(a, b, w, c, e, w, HEX);
}
function gear(rad, y, t, teeth, c, e = 0) {
  drum(0, y, 0, 0.92 * rad, t, c, e, DISC);
  around(teeth, () => box(0, y, rad * 0.95, (rad * 2.65) / teeth, t, 0.13 * rad, c, e));
}
function hub(x, y, z, r, d, c, glow = cyan) {
  tilt(x, y, z, PI / 2, () => {
    drum(0, 0, 0, r, d, ink, 0, DISC);
    drum(0, d * 0.46, 0, 0.83 * r, d * 0.28, c, 0, DISC);
    drum(0, d * 0.62, 0, r * 0.52, d * 0.18, coal, 0, OCT);
    drum(0, d * 0.72, 0, 0.31 * r, d * 0.14, glow, 0.85, ROUND);
    around(6, () => bolt(0, d * 0.62, r * 0.685, r * 0.068));
  });
}
function ik(a, b, l1, l2, pole) {
  const t = sub(b, a),
    d = max(0.00001, len(t)),
    n = mul(t, 1 / d),
    f = clamp((l1 * l1 - l2 * l2 + d * d) / (2 * d), -l1, l1),
    v = norm(sub(pole, mul(n, dot(n, pole))));
  return V(V(a, mul(n, f)), mul(v, sqrt(max(0, l1 * l1 - f * f))));
}
function view(center, az, el, range, fov = 39) {
  const a = az * D,
    b = el * D;
  return { target: center, eye: V(center, mul([sin(a) * cos(b), sin(b), cos(a) * cos(b)], range)), fov };
}
function camMix(a, b, k) {
  return {
    eye: mix(a.eye, b.eye, k),
    target: mix(a.target, b.target, k),
    fov: lerp(a.fov || 39, b.fov || 39, k),
    bank: lerp(a.bank || 0, b.bank || 0, k),
    parallel: lerp(a.parallel || 0, b.parallel || 0, k),
    // A change of decks can be animated while the camera is under manual
    // control. Keep its portrait fitting and focus in the same space.
    ...(a.minAspect && b.minAspect ? { minAspect: lerp(a.minAspect, b.minAspect, k) } : {}),
    focus:
      a.minAspect && b.minAspect && !a.focus && !b.focus
        ? undefined
        : lerp(a.focus || dist(a.eye, a.target), b.focus || dist(b.eye, b.target), k),
  };
}
// Section names and times drive both the guided visit and manual navigation.
let cuts = [],
  cutIndex = 0;
function dolly(eyes, targets, u, fovStart = 41, fovEnd = fovStart, roll = 0, focus = null) {
  const eye = spline(eyes, u),
    target = spline(targets, u);
  return {
    eye,
    target,
    fov: lerp(fovStart, fovEnd, u),
    bank: roll,
    focus: focus ? dist(eye, focus) : dist(eye, target),
  };
}
function sequence(t, table) {
  let i = 0;
  while (i + 1 < table.length && t >= table[i + 1][0]) i++;
  const [time, title, fn] = table[i],
    d = (table[i + 1]?.[0] || 46) - time;
  chapter = title;
  if (!cuts.length) cuts = table.map(([time, label]) => ({ time, label }));
  cutIndex = i;
  const u = clamp((t - time) / d);
  const [lead, tail] = table[i][3] || [0.56, 0.49];
  const travel = u * (lead + u * (3 - 2 * lead - tail + u * (lead + tail - 2)));
  const c = fn(travel, t - time, u);
  if (!c || !c.eye.every(Number.isFinite) || !c.target.every(Number.isFinite) || dist(c.eye, c.target) < 0.0001)
    throw Error('机位无效 ' + title);
  return c;
}
function pulse(t, t0, d = 0.35) {
  return exp(-((t - t0) ** 2) / (d * d));
}
