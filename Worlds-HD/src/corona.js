// A traveller and a maintenance technician share the same bearing stack;
// forehead plates, temple receivers and tools distinguish their silhouettes.
function headGreebles(a, w, phase, t) {
  const seal = a.job % 3;
  const flash = smooth(0.68, 0.942, 0.5 + 0.5 * cos(t * 3.36 + a.id));
  for (const s of LR) {
    const x = s * 0.109 * w;
    bevel(x, 0.044, 0.034, 0.036, 0.104, 0.113, a.coat, 0, 0.261, 0.764);
    pipe([x, 0.061, 0.028], [s * 0.151 * w, 0.061, 0.028], 0.033, navy, 0, ROUND);
    pipe([s * 0.147 * w, 0.061, 0.028], [s * 0.16 * w, 0.061, 0.028], 0.023, a.trim, 0, ROUND);
    pipe([s * 0.159 * w, 0.061, 0.028], [s * 0.163 * w, 0.061, 0.028], 0.014, a.eye, 0.51 + 0.274 * flash, ROUND);
    if (a.job === 1 || a.job === 4 || a.job === 6)
      tilt(x, 0.088, -0.027, -0.13 + 0.057 * sin(t * 1.376 + s), () => {
        cut(0, 0.031, -0.017, 0.029, 0.114, 0.043, a.trim);
        box(0, 0.103, -0.014, 0.016, 0.054, 0.018, slate);
        orb(0, 0.137, -0.013, 0.008, 0.009, 0.009, a.eye, 0.687 + 0.346 * flash);
      });
    roll(s * 0.062, 0.047, 0.127, s * (0.068 + 0.027 * sin(phase)), () => cut(0, 0, 0, 0.083, 0.013, 0.016, a.trim));
    for (let j = 0; j < 3; j++) box(s * 0.083, -0.031 - j * 0.011, 0.111, 0.025, 0.005, 0.009, navy);
  }
  if (!seal) cut(0, 0.119, 0.067, 0.102, 0.033, 0.086, a.trim);
  else if (seal === 1) box(0, 0.117, 0.092, 0.043, 0.047, 0.023, a.eye, 0.207);
  else bevel(0, 0.119, 0, 0.066, 0.06, 0.195, a.trim);
}
function orbitalPoint(i, t) {
  // Satellite positions are fixed in the world. Walk round the city and
  // they pass behind real buildings, with angular size set by the orbit.
  const angle = (i ? 3.309 : 4.044) + 0.049 * sin(t * (i ? 0.022 : 0.0154));
  const r = i ? 49 : 42;
  return [r * sin(angle), (i ? -13.948 : -9.871) + 0.579 * sin(angle * 2.57 + t * 0.041), r * cos(angle)];
}
function satellites(t) {
  for (let i = 0; i < 2; i++) {
    const p = orbitalPoint(i, t),
      r = Math.cbrt(0.5) * 2.648;
    at(...p, t * (i ? -0.026 : 0.032), () => {
      obj(lunarShell, 0, 0, 0, r, r, r, i ? 0x7ac9ec : 0xffc589, 0.09, 0.788, 0.117, 12);
      const col = i ? 0x639bd6 : 0xf59458;
      splat([0, 0, 0], [r * 0.783, r * 0.783, r * 0.783], col, 0.277, 0.578);
      splat([0, 0, 0], [r * 1.16, r * 1.16, r * 1.16], col, 0.068, 0.256);
    });
  }
}
let lunarShell;
function carvedSatellite() {
  const coords = [],
    m = 108,
    n = 64;
  const pits = Array.from({ length: 45 }, (_, i) => {
    const y = 2 * noise1(i + 773) - 1,
      a = TAU * noise1(i * 457 + 183),
      l = sqrt(max(0.0001, 1 - y * y));
    return { c: [cos(a) * l, y, sin(a) * l], s: 0.039 + 0.217 * noise1(i * 731 + 1991) ** 2 };
  });
  function point(i, j) {
    const a = (TAU * i) / m,
      b = PI * (j / n - 0.5);
    const p = [sin(a) * cos(b), sin(b), cos(a) * cos(b)];
    let k = 1 + 0.007 * cos(11 * p[1] + 0.749) * sin(13 * p[2] + p[0] * 6.3);
    const v = [...p];
    for (const pit of pits) {
      const q = dist(p, pit.c) / pit.s;
      if (q > 1.3) continue;
      const rim = exp(-((q - 0.86) ** 2) / 0.024);
      k += pit.s * (0.067 * rim - 0.16 * (1 - smooth(0.12, 0.91, q)));
      const f = norm(sub(p, pit.c));
      for (let u = 0; u < 3; u++) v[u] += (0.258 * rim - 0.221 * sin(PI * q)) * f[u];
    }
    return [...mul(p, k), ...norm(v)];
  }
  let last;
  for (let j = 0; j <= n; j++) {
    const row = Array.from({ length: m }, (_, i) => point(i, j));
    if (last)
      for (let i = 0; i < m; i++) {
        const k = (i + 1) % m;
        if (j !== 1) coords.push(...last[i], ...last[k], ...row[k]);
        if (j !== n) coords.push(...last[i], ...row[k], ...row[i]);
      }
    last = row;
  }
  lunarShell = mesh.length;
  mesh.push({ v: new Float32Array(coords) });
}
function radiantWell(t, elapsed) {
  const power = charge;
  const color = dye(0x34ceff, 0xffbb57, smooth(0.9, 2.41, elapsed) * (1 - smooth(3.49, 4.03, elapsed)));
  const o = [0, 0.78, -4.32];
  light(...o, 4.27, 0x36d9ff, 2.94 + power * 3.21);
  at(...o, turn, () => {
    for (let j = 0; j < 64; j++) {
      const u = mod(t * (0.214 + 0.176 * noise1(j)) + j * 0.618, 1);
      const a = j * 2.403 + u * 3.292,
        r = 0.457 + 0.681 * noise1(j * 27);
      const p = [r * sin(a), -1.32 + (3.27 + power * 3.61) * u, r * cos(a)];
      const f = sin(u * PI);
      wisp(
        p,
        V(p, [0.047 * cos(a), 0.206 + power * 0.369, -0.047 * sin(a)]),
        0.018 + 0.014 * f,
        color,
        0.642 * f,
        1.752,
      );
      if (j % 3 === 0) puff(p, 0.032, color, f, 1);
    }
  });
  for (let j = 0; j < 3; j++) {
    const a = mod(t * 0.77 + 0.333 * j, 1);
    wavefront(
      [0, 0.182 + 0.991 * a, -4.32],
      Y,
      0.522 + 0.826 * a,
      0.024,
      cyan,
      (0.42 + 0.39 * power) * sin(PI * a),
      1.694,
      24,
    );
  }
  if (elapsed < 0 || elapsed > 4.1) return;
  const spread = phase(elapsed, 0.14, 0.512, 2.263, 3.8);
  for (let j = 0; j < 2; j++) {
    const r = (elapsed - j * 0.393) * 6.64;
    if (r > 0) wavefront([0, 1.061, 0], Y, r, 0.096, color, spread * 0.338 * (1 - smooth(12, 17, r)), 1.685, 119);
  }
  const crown = phase(elapsed, 1.34, 2.692, 2.983, 4);
  const rise = smooth(1.166, 2.664, elapsed);
  for (const s of LR) {
    const p = [s * (1.816 - 1.138 * rise), 2.319 + rise * 8.38, 1.596 - 1.437 * rise];
    light(...p, 3.567, color, 4.736 * power);
    splat(p, [0.437, 0.752, 0.257], color, 0.312 * power, 1.178);
  }
  const flare = phase(elapsed, 2.44, 2.793, 2.918, 3.847);
  light(...CORE, 6.389, 0xffae5b, 5.764 * crown);
  for (let s of LR)
    at(...CORE, s * turn * 0.41, () =>
      tilt(0, 0, 0, s * 0.526 * crown, () => {
        const r = 1.16 + 1.05 * crown;
        around(12, (j) => {
          const k = crown * (0.464 + 0.536 * flare);
          cut(0, 0.428 * crown * s, r, 0.235, 0.027, 0.083, color, k * 1.847);
          box(0, 0.46 * crown * s, r, 0.059, 0.041, 0.065, white, k * 2.06);
        });
        wavefront([0, 0.423 * crown * s, 0], Y, r, 0.034, color, crown * 0.618, 1.865, 48);
      }),
    );
  if (flare > 0.002) {
    splat(CORE, [0.88, 1.22, 0.788], color, flare * 0.794, 2.869);
    wisp(V(CORE, [0, -0.361, 0]), V(CORE, [0, 4.67, 0]), 0.136, white, flare * 0.769, 2.78);
    wavefront(CORE, Y, 1.321 + (elapsed - 2.497) * 5.119, 0.096, color, flare * 0.682, 1.754, 64);
    eject(CORE, Y, elapsed - 2.561, 1.103, 146, 7117, 0xffbb44, null, 7, 0.837);
  }
}
function metalAir(sparks, flock, eye, t, burst) {
  section('双月', () => satellites(t));
  for (const [x, y, z, r, p] of lamps) light(x, y, z, r, honey, p * (0.534 + nowNight * 1.631));
  light(-8, 3.752, 8, 6.19, 0x42b3ff, 2.851);
  light(8, 3.73, -8, 6.137, 0xff7631, 3.674);
  for (let i = 0; i < sparks.length; i++) {
    const v = sparks[i],
      p = [v.x, v.y, v.z];
    if (lowQuality() && i % 2 && dist(p, eye) > 19) continue;
    const u = v.t / v.life,
      k = sin(u * PI),
      s = v.size * (0.139 + 0.272 * k);
    puff(p, s, v.color, 0.581 + 1.053 * k, 1, 1.316, 0.241 * sin(v.spin + t * 5));
    wisp(p, V(p, mul([v.vx, v.vy, v.vz], -0.123)), s * 0.456, v.color, 0.647 * k, 1.673);
    if (i % 5 === 1) splat(p, [s * 2.6, 0.189, s * 2.6], v.color, 0.091 * k, 0.418);
  }
  vents.forEach(({ p, kind }, j) => {
    if (lowQuality() && dist(p, eye) > 21 && j % 2) return;
    const c = kind === 1 ? 0x688be3 : kind === 2 ? 0xcbefad : 0xd68459;
    for (let i = 0; i < 10; i++) {
      const q = i * 513 + j * 433,
        u = mod(noise1(q + 49) + t * (0.179 + 0.058 * noise1(q + 14)), 1);
      const v = V(p, [0.632 * u + 0.273 * sin(u * 4.34 + t * 0.593 + j), u * 3.216, 0.26 * cos(i + u * 7.64)]);
      const r = 0.121 + u * 0.369;
      splat(
        v,
        [r, r * 1.683, r * 0.848],
        c,
        (kind ? 0.038 : 0.096) * sin(u * PI),
        0.241,
        V([0.437, 1, 0], mul(eddy(...v, t), 0.391)),
      );
    }
  });
  for (let i = 0; i < flock.length; i++) {
    const a = flock[i],
      v = norm(a.v),
      point = V(a.p, mul(v, -0.305));
    wisp(point, V(point, mul(a.v, -0.189)), 0.021, cyan, 0.681, 1.256);
  }
  for (let i = 0; i < (lowQuality() ? 54 : 116); i++) {
    const q = i * 241,
      r = 20.791 + noise1(q + 1) * 24.516,
      a = i * 2.399 + t * 0.009;
    const y = -3.431 - (r - 22) * 0.533 + noise1(q + 3) * 3.96 + sin(a + t * 0.103);
    const pos = [r * sin(a), y, r * cos(a)];
    splat(
      pos,
      [3.18 + noise1(q) * 2.51, 0.753 + noise1(q + 2) * 1.5, 2.41],
      i % 3 ? 0x6b83a9 : 0xd5816b,
      0.116 * (1 - 0.27 * nowNight),
      0.177,
    );
  }
  radiantWell(t, t - burst);
}
