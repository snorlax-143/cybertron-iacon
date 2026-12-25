// Contact points are computed from each rain streak's last landing. The
// unwrapped path provides a stable contact even if the previous frame was skipped.
function landedDrop(i, startX, z, rate, u, eye) {
  const t = u / rate;
  if (t > 0.34 || abs(z - crossing) < 1.855 || abs(startX) > 5.437) return;
  const p = [startX, 0.023, z],
    d = dist(eye, p);
  if (d > (low ? 10 : 17)) return;
  const f = t / 0.34,
    a = (1 - f) * (1 - smooth(8.6, 17, d)),
    tint = p[0] > 2.388 ? 0xff9376 : p[0] < -1.355 ? 0x5acbff : 0xbdc8ff;
  const r = 0.021 + f * (0.077 + 0.063 * noise1(i + 358));
  const dir = TAU * noise1(57 + i);
  for (let j of LR) {
    const x = cos(dir) * j,
      z = sin(dir) * j;
    const v = V(p, [x * r, 0.006 + 0.062 * sin(PI * f) * (1 - f), z * r]);
    puff(v, 0.0061, tint, 0.662 * a, 1, 2.281, -j * 0.724);
  }
  if (i % 4 === 1 && d < 11.7) wavefront(p, Y, r, 0.0058, tint, 0.559 * a, 0.687, 9);
}
function candleSteam(t, k, p) {
  const cooking = k > 2,
    glow = cooking ? 0.419 : 0.209;
  for (let j = 0; j < (cooking ? 24 : 13); j++) {
    const seed = j * 193 + k * 671;
    const u = mod(t * (0.495 + 0.107 * noise1(seed)) + 0.618034 * j, 1);
    const h = u * (cooking ? 0.96 : 0.638);
    const startAngle = noise1(seed + 7) * TAU;
    const angle = 7.72 * u - 0.783 * t + k * 8.68,
      R = 0.015 + 0.092 * u;
    const centre = V(p, [
      (cooking ? 0.108 : 0.038) * cos(startAngle) + R * sin(angle) - 0.115 * u * u,
      h + 0.014,
      (cooking ? 0.117 : 0.043) * sin(startAngle) + R * cos(angle) + 0.123 * u * u,
    ]);
    const radius = 0.031 + 0.114 * u + 0.02 * noise1(seed + 433);
    const vel = [0.426 * cos(angle) - 0.16, 1, -0.524 * sin(angle) + 0.214 * u];
    splat(
      centre,
      [radius * 0.63, radius * 1.586, radius * 0.791],
      0xffd4ac,
      (0.121 - 0.083 * u) * sin(PI * u) ** 0.546,
      glow,
      vel,
    );
    if (cooking) {
      const f = mod(t * (1.843 + 0.414 * noise1(seed + 132)) + j * 0.574, 1);
      const x = 0.239 * sqrt(noise1(seed + 71)),
        b = 0.004 + 0.016 * sin(f * PI);
      orb(
        ...V(p, [x * sin(startAngle), 0.008 + 0.019 * sin(PI * f), x * cos(startAngle)]),
        b,
        b * (0.49 + f),
        b,
        0xffcc72,
        0.348,
        0.163,
        0.156,
        0,
        LOBE,
      );
    }
  }
}
function wetAir(t, camera) {
  for (let j = 0; j < stoves.length; j++) candleSteam(t, j, stoves[j]);
  for (let j = 0; j < 3; j++) {
    const p = [j === 0 ? -4.535 : j === 1 ? 4.981 : -4.618, 0.09, j === 2 ? -0.56 : j === 0 ? -8.659 : -7.826];
    for (let k = 0; k < 31; k++) {
      const u = mod(k * 0.6183 + t * (0.209 + 0.064 * noise1(k + 937)), 1);
      const x = 0.541 * u + 0.223 * sin(8.921 * u + t * 0.513 + j);
      const o = V(p, [x, u * (1.714 + 0.622 * j), 0.517 * sin(k * 4.22) + 0.579 * u]);
      const radius = 0.12 + 0.531 * u,
        axis = V([0.611, 1.06, 0.088], mul(eddy(...o, t), 0.457));
      splat(
        o,
        [radius, radius * 1.69, radius * 0.84],
        j === 1 ? 0xf4757a : 0x64bfe1,
        0.074 * sin(u * PI),
        0.304,
        axis,
      );
    }
  }
  for (let i = 0; i < (low ? 51 : 113); i++) {
    const h = i * 671,
      s = i % 2 ? 1 : -1,
      f = mod(noise1(h) + t * 0.032, 1);
    const p = [s * (3.1 + sin(t * 0.626 + i * 1.101) * 1.928), 0.088 + noise1(h + 41) ** 2 * 0.513, -41 + 76 * f];
    if (dist(p, camera.eye) > 33) continue;
    const r = 0.243 + 0.782 * noise1(h + 79);
    splat(
      p,
      [r, r * 0.281, r * 1.81],
      s > 0 ? 0xde6788 : 0x559ac5,
      0.049 * (0.528 + 0.418 * cos(i + t * 0.516)),
      0.188,
    );
  }
}
function carMark(t, s, z, y) {
  const k = position(t);
  return at(...k.p, k.yaw, () => pt(s, y, z));
}
function tyreSpray(t) {
  const drive = position(t).drive;
  if (drive < 0.002) return;
  for (let s of LR) {
    wake((q) => carMark(q, 0.753 * s, -2.573, 0.722), t, 0.312, 9, 0.044, tailLamp, 0.504 * drive, 2.41, 0.027);
    for (let j of LR) {
      const axle = j * 1.494;
      for (let i = 0; i < (low ? 9 : 19); i++) {
        const k = i * 347 + 3121 * s + j * 33,
          f = mod(noise1(k) + t * (2.427 + 0.681 * noise1(k + 2)), 1);
        const start = carMark(t - f * 0.39, 0.978 * s, axle - 0.097, 0.029);
        const side = 0.088 + f * (0.12 + 0.344 * noise1(k + 7));
        const p = V(start, [side * s, sin(PI * f) * (0.153 + 0.255 * noise1(k + 8)), -0.487 * f]);
        const r = 0.021 + f * 0.114;
        splat(p, [r, r * 1.919, r * 0.662], i % 4 ? 0x8bbede : 0xff8991, drive * (1 - f) * 0.212, 0.269, [
          0.127 * s,
          0.421 * cos(f * PI),
          -0.691,
        ]);
        const drop = V(p, [s * 0.083, -0.009, -0.152 * f]);
        wisp(drop, V(drop, [s * 0.035, 0.063 * cos(f * PI), -0.076]), 0.006, ice, drive * (1 - f) * 0.71, 0.681);
      }
    }
  }
}
function trainWake(x, t) {
  const deck = stationDeck + 0.069;
  for (let j = 0; j < 6; j++) {
    const q = x - 8.26 * j;
    if (abs(q) > 38) continue;
    bounceBox(q, deck + 1.373, crossing, 8.02, 2.32, 2.429, 0x75b6cd, 0.12);
    for (const s of LR) {
      const p = [q + 3.579, deck + 0.843, crossing + 1.258 * s];
      wisp(V(p, [-2.231, 0, 0]), p, 0.072, j === 0 ? ice : azure, 0.534, 1.416);
      for (let i = 0; i < 8; i++) {
        const a = mod(i * 0.618 + t * 3.259, 1),
          r = 0.037 + 0.086 * a;
        splat(
          [q - 2.714 - a * 4.82, deck + 0.381 + 0.268 * sin(a * PI + i), crossing + s * (1.214 + 0.322 * a)],
          [r, r * 3.451, r],
          turq,
          0.138 * (1 - a),
          0.462,
          X,
        );
      }
    }
    const v = mod(q + 4.218, 7.466),
      d = v / 15.821;
    if (d < 0.22)
      eject(
        [q - v - 2.761, deck + 0.196, crossing + 1.037],
        [-1, 0.38, 0.196],
        d,
        0.393,
        14,
        j * 571,
        0x8bd8ff,
        null,
        11.72,
        0.188,
      );
  }
}
