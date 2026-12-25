// Procedural anisotropic 3D Gaussians. Each column of the local frame is a
// one-sigma vector, NOT a camera-facing size. The vertex shader projects A A^T.
let enableVolume = true,
  enableRays = true;
const volume = {
  count: 0,
  shown: 0,
  capacity: 4096,
  allocate(n) {
    const storage = new Float32Array(20 * n);
    if (this.storage) storage.set(this.storage);
    this.capacity = n;
    this.storage = storage;
    this.stream = new Float32Array(storage.length);
    this.depth = new Float32Array(n);
    this.order = new Uint32Array(n);
  },
  sort(cam) {
    const { storage: s, depth, order, stream, count } = this;
    const { p, x, y, z, lens, proj = [1, 0] } = cam;
    let n = 0;
    for (let i = 0; i < count; i++) {
      const k = i * 20,
        X = s[k] - p[0],
        Y = s[k + 1] - p[1],
        Z = s[k + 2] - p[2],
        q = X * z[0] + Y * z[1] + Z * z[2],
        radius = 3.6 * s[k + 15],
        w = q * proj[0] + proj[1];
      if (
        q < 0.001 ||
        abs(X * x[0] + Y * x[1] + Z * x[2]) > w / lens[0] + radius ||
        abs(X * y[0] + Y * y[1] + Z * y[2]) > w / lens[1] + radius
      )
        continue;
      depth[i] = q;
      order[n++] = i;
    }
    order.subarray(0, n).sort((a, b) => depth[b] - depth[a] || a - b);
    for (let i = 0; i < n; i++) {
      let k = 20 * order[i];
      for (let j = 0; j < 20; j++) stream[20 * i + j] = s[k + j];
    }
    this.shown = n;
    return stream.subarray(0, 20 * n);
  },
};
volume.allocate(volume.capacity);
function gaussian(p, u, v, w, col, density, glow = 0, lighting = 1) {
  if (!enableVolume || density < 0.00035) return;
  let o = volume.count++ * 20;
  if (volume.count > volume.capacity) volume.allocate(volume.capacity * 2);
  const a = volume.storage;
  a.set(p, o);
  a[o + 3] = density;
  a.set(u, o + 4);
  a[o + 7] = glow;
  a.set(v, o + 8);
  a[o + 11] = lighting;
  a.set(w, o + 12);
  a[o + 15] = sqrt(max(dot(u, u), dot(v, v), dot(w, w)));
  a[o + 16] = ((col >> 16) & 255) / 255;
  a[o + 17] = ((col >> 8) & 255) / 255;
  a[o + 18] = (col & 255) / 255;
  a[o + 19] = 0;
}
// v is the principal (second) axis. The optional third vector fixes roll.
function splat(p, sizes, col, density, glow = 0, v = Y, ref = Z, lighting = 1) {
  if (!enableVolume || density < 0.00035) return;
  v = norm(v);
  let u = norm(cross(v, abs(dot(v, ref)) > 0.995 ? (abs(v[0]) < 0.9 ? X : Y) : ref)),
    w = cross(u, v);
  gaussian(
    pt(...p),
    dir(...mul(u, sizes[0])),
    dir(...mul(v, sizes[1])),
    dir(...mul(w, sizes[2])),
    col,
    density,
    glow,
    lighting,
  );
}
// Oriented vapor/superheated plasma with a given 3D path, finite cross-section.
function wisp(a, b, r, c, density, glow = 0) {
  const v = sub(b, a),
    d = len(v);
  if (d > 0.0001) splat(mix(a, b, 0.5), [r, d * 0.32, r], c, density, glow, mul(v, 1 / d));
}
// A true trajectory evaluated in the same coordinate system as the model.
// Sampling the pose function instead of on-screen pixels also survives seeks,
// camera cuts, temporal sub-samples and dropped animation frames.
function wake(atTime, t, span, steps, width, col, alpha, glow = 1, tip = 0) {
  if (!enableVolume || alpha <= 0.001) return;
  let a = atTime(t);
  for (let j = 1; j <= steps; j++) {
    const u = j / steps,
      v = (j - 0.5) / steps,
      b = atTime(t - u * span);
    if (a && b) {
      const r = width * lerp(1, tip, v),
        fade = (1 - v) ** 1.4;
      wisp(mix(a, b, -0.23), mix(a, b, 1.23), r, col, alpha * fade, glow);
    }
    a = b;
  }
}
// Stable flow coordinates. No random stream state is shared with other effects.
function eddy(x, y, z, time) {
  return [
    sin(0.53 * y + 0.73 * z + time) + 0.37 * cos(1.39 * z - time * 0.67),
    0.67 * cos(0.61 * z + 0.94 * x + time * 1.27) + 0.49 * sin(x * 1.76 - time * 0.59),
    sin(0.45 * x + 0.88 * y - time * 0.73) + 0.43 * sin(1.65 * y + time * 0.93),
  ];
}
// Finite, directed ballistic burst with smoke cooling along the velocity.
// The impulse and source are fixed at contact, even if its parent moves away.
function eject(origin, axis, t, size, n, code, col = 0xffb357, smoke = 0x968171, gravity = 12, life = 0.89) {
  if (t < 0 || t > life * 1.55 || size <= 0) return;
  const up = norm(axis),
    right = norm(cross(up, abs(up[1]) > 0.93 ? Z : Y)),
    side = cross(up, right);
  const point = (v, a) => V(origin, mul([v[0] * a, v[1] * a - 0.5 * gravity * a * a, v[2] * a], size));
  for (let i = 0; i < n; i++) {
    const k = i * 47 + code,
      r = noise1(k),
      theta = TAU * noise1(k + 1);
    const end = life * (0.26 + 0.74 * noise1(k + 2));
    if (t > end) continue;
    const speed = 1.7 + noise1(k + 7) * 6.4,
      f = t / end;
    const v = mul(
      V(mul(up, 0.21 + 1.05 * r), V(mul(right, cos(theta) * (1.07 - r)), mul(side, sin(theta) * (1.07 - r)))),
      speed,
    );
    const a = point(v, t),
      b = point(v, max(0, t - min(0.042, end * 0.12)));
    const w = size * (0.007 + 0.018 * noise1(k + 11)) * (1 - 0.55 * f);
    const tint = dye(col, 0xfff8c4, 0.73 * (1 - f));
    wisp(b, a, w, tint, (1 - f) * 0.86, 3.76);
    if (i % 3 === 0) puff(a, w * 4.8, tint, (1 - f) * 1.25, 2);
  }
  if (!smoke) return;
  const f = t / (life * 1.55);
  for (let i = 0; i < max(9, n * 0.38); i++) {
    const k = code + i * 59,
      a = TAU * noise1(k + 9),
      l = 0.52 + noise1(k + 8) * 1.43;
    const p = V(
      origin,
      mul(
        V(
          mul(up, (0.85 + noise1(k + 4)) * f + 0.16),
          V(mul(right, l * sin(a) * sqrt(f)), mul(side, l * cos(a) * sqrt(f))),
        ),
        size,
      ),
    );
    const w = size * (0.12 + 0.39 * sqrt(f)) * (0.54 + 0.79 * noise1(k + 6));
    const q = eddy(...p, f);
    splat(
      V(p, mul(q, size * f * 0.3)),
      [w * 0.75, w, w * 0.68],
      dye(col, smoke, smooth(0, 0.29, f)),
      0.127 * (1 - f) ** 1.5,
      1.43 * exp(-16 * f),
      q,
    );
  }
}
// Tangential packets on a spreading front, for pressure, condensation or spray.
function wavefront(o, normal, r, thickness, col, alpha, emission = 0, n = 44, drift = 0) {
  if (alpha < 0.001 || r <= 0) return;
  const y = norm(normal),
    x = norm(cross(y, abs(y[1]) > 0.99 ? Z : Y)),
    z = cross(x, y);
  for (let i = 0; i < n; i++) {
    const h = (i * TAU) / n,
      a = V(mul(x, cos(h)), mul(z, sin(h))),
      b = cross(a, y);
    const v = 0.36 + 0.64 * noise1(793 + i);
    const p = V(o, V(mul(a, r * (1 + drift * 0.033 * sin(h * 5 + drift))), mul(y, drift * 0.23 * v)));
    splat(p, [thickness * (0.67 + 0.46 * v), (r * 4.13) / n, thickness * 0.55], col, alpha * v, emission, b, y);
  }
}
