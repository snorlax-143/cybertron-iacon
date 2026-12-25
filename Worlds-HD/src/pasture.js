// Pasture. The landscape, hoof solver, flock and camera all sample the same continuous ground.
const bark = 0x694226,
  cedar = 0xa55e34,
  honey = 0xd49450,
  reed = 0xe4b35d,
  chaff = 0xfacc73,
  straw = 0xe6bd72,
  charcoal = 0x201f2a,
  umber = 0x4b2e25,
  spruce = 0x255244,
  sage = 0x829b44,
  linen = 0xffedce,
  shell = 0xfff2dd,
  butter = 0xffdba2,
  teapot = 0x23636c,
  rust = 0xae3921,
  skyBlue = 0x7ed8f0,
  meadow = 0x76913c,
  emerald = 0x487932,
  soil = 0x8d6339;
const soft = (x, y, z, w, h, d, c, id = ORB, k = 3, r = 0.79) => orb(x, y, z, w, h, d, c, 0, r, 0.025, k, id);
const slab = (x, y, z, w, h, d, c, id = BOX, k = 2) => obj(id, x, y, z, w, h, d, c, 0, 0.84, 0.025, k);
const twig = (a, b, r, c = bark, id = OCT) => pipe(a, b, r, c, 0, id, 0.77, 0.014, 2);
const ball = (p, r, c, id = ORB) => soft(...p, r, r, r, c, id);
const H = (x, z) =>
  0.911 +
  0.135 * sin(0.537 * x + 0.237 * z) +
  0.139 * cos(0.542 * z) -
  0.058 * z +
  0.029 * sin(x * 1.4 - z * 0.614) +
  0.061 * sin(0.58 * x - z * 0.774);
const brook = (z) => -10.342 + 1.134 * sin(0.246 * z + 0.891) + 1.2 * cos(z * 0.376 - 0.581) - 0.139 * z;
const span = (z) => 1.251 + 0.297 * cos(0.864 * z) + 0.213 * sin(0.392 * z);
const bankDist = (x, z) => abs(x - brook(z)) - span(z);
const trail = (z) => 6.84 + 1.571 * sin(z * 0.316 + 0.323) + 0.127 * z;
const pathDist = (x, z) =>
  min(abs(x - trail(z)) - 0.482, abs(z + 5.946 + 1.421 * sin(0.341 * x + 0.9)) - 0.416 + max(0, x - 4));
function alt(x, z) {
  let d = hypot(x, z),
    h = H(x, z);
  let hills = 1.92 + 1.435 * cos(0.283 * x + 0.141 * z) + 1.183 * sin(0.418 * z) + 0.516 * cos(0.278 * x - 0.45 * z);
  h +=
    smooth(7.77, 27, d) * hills +
    smooth(14, 55, d) * (4.81 + 3.81 * sin(0.134 * x + 0.187 * z) + 2.775 * sin(0.15 * x - 0.097 * z));
  h -= 0.057 * (1 - smooth(-0.2, 0.32, pathDist(x, z)));
  let b = bankDist(x, z);
  return lerp(-0.441 + 0.075 * sin(0.278 * z), h, smooth(-0.623, 1.126, b));
}
function gradient(x, z) {
  const e = 0.042;
  return norm([alt(x - e, z) - alt(x + e, z), 2 * e, alt(x, z - e) - alt(x, z + e)]);
}
function roots(x, z, r, fn, up = 0.92) {
  const n = norm(mix(Y, gradient(x, z), up)),
    dx = norm(cross(n, [sin(r), 0, cos(r)]));
  return basis([x, alt(x, z), z], dx, n, cross(dx, n), fn);
}
function toneField(x, z) {
  const q = clamp(
    0.46 +
      0.187 * sin(x * 0.471 + z * 0.826) +
      0.104 * sin(x * 1.15 + z * 0.147) +
      0.122 * cos(z * 0.63 - x * 0.465) +
      0.124 * cos(z * 0.235) +
      0.094 * sin(2 * x + 3.433 * z),
  );
  return dye(0x39723d, 0xb1b641, q);
}
const stones = [0x66716b, 0x727767, 0x586561, 0x888974, 0x898d81];
function boulder(x, z, r, rock = pick(stones), y = alt(x, z)) {
  // Keep the centre of the creek clear for the swimmers and their wakes.
  if (z > -4.12 && z < 4.361 && abs(x - brook(z)) < 0.832 + 1.35 * r) {
    x = brook(z) + (x < brook(z) ? -1 : 1) * (0.841 + 1.35 * r);
    y = alt(x, z);
  }
  at(x, y, z, rnd(0, TAU), () =>
    roll(0, 0, 0, rnd(-0.36, 0.28), () => {
      const h = r * rnd(0.43, 0.87);
      if (r > 0.135 && z > -6.91 && z < 5.36 && abs(bankDist(x, z)) < 1.55) {
        orb(0, -0.487 * r, 0, 0.889 * r, r * 0.744, r * 1.107, tint(rock, 0.83), 0, 0.864, 0.064, 11, ROCK);
      }
      orb(0, 0.127 * r, 0, r, h, r * rnd(0.74, 1.52), rock, 0, 0.84, 0.056, 11, ROCK);
      if (r > 0.46 && rnd() > 0.5)
        orb(0.021 * r, 0.67 * h, 0, r * 0.8, h * 0.444, r * 0.712, 0x757c3c, 0, 0.87, 0.02, 2, ROCK);
    }),
  );
}
function ground() {
  // A denser grid follows the banks. Non-uniform steps still share every border vertex.
  let coords = [],
    a = 0;
  while (a < 94) {
    coords.push(a);
    a += a < 15 ? 0.346 : a < 28 ? 0.768 : a < 53 ? 1.733 : 3.6;
  }
  coords = [
    ...coords
      .slice(1)
      .map((k) => -k)
      .reverse(),
    ...coords,
  ];
  let prev;
  for (let z of coords) {
    let row = [];
    for (let x of coords) {
      const a = [x, alt(x, z), z],
        n = gradient(x, z);
      row.push([a, n]);
    }
    if (prev)
      for (let i = 1; i < row.length; i++) {
        let [a, n] = prev[i - 1],
          [b, o] = row[i - 1],
          [c, p] = row[i],
          [d, q] = prev[i],
          x = (a[0] + c[0]) * 0.5,
          u = (a[2] + c[2]) * 0.5;
        let h = bankDist(x, u),
          m = pathDist(x, u),
          col = toneField(x, u);
        col = tint(col, lerp(0.836, 1.09, smooth(5, 27, hypot(x, u))));
        col = dye(col, 0xb08b52, 1 - smooth(-0.234, 0.224, m + 0.058 * sin(x * 4.245 + u * 12.8)));
        col = dye(col, 0x67695a, 1 - smooth(-0.14, 0.485, h));
        tri(a, b, c, col, 0, 0.87, 0, 2, n, o, p);
        tri(c, d, a, col, 0, 0.87, 0, 2, p, q, n);
      }
    prev = row;
  }
  for (let j = -96; j < 96; j++) {
    let z = j * 0.5,
      d = z + 0.5,
      r = brook(z),
      s = brook(d);
    panel([r - 2.76, 0, z], [s - 2.76, 0, d], [s + 2.76, 0, d], [r + 2.76, 0, z], 0x2098a1, 0.011, 0.147, 0.156, 8);
    for (let m = 0; m < 4; m++) {
      let a = z + rnd(-0.206, 0.306),
        x = brook(a) + pick(LR) * (span(a) + rnd(-0.32, 0.65));
      boulder(x, a, rnd(0.052, 0.38));
    }
    if (j % 4 === 3 || j % 9 === -4) boulder(r + rnd(-1, 1), z, rnd(0.14, 0.594), undefined, -0.125);
  }
  for (let i = 0; i < 580; i++) {
    let z = rnd(-22, 18),
      x = trail(z) + rnd(-0.766, 0.791);
    if (i < 214) {
      x = rnd(-21, 4);
      z = -5.946 - 1.421 * sin(0.341 * x + 0.9) + rnd(-0.318, 0.452);
    }
    if (bankDist(x, z) > 0.872) boulder(x, z, rnd(0.025, 0.106), pick([0xd9b378, 0xbf955e, 0x7b603f]));
  }
  for (let i = 0; i < 285; i++) {
    let a = rnd(0, TAU),
      r = rnd(8.885, 42.4),
      x = r * cos(a),
      z = r * sin(a);
    const r0 = rnd(0.382, 1.488);
    if (
      pathDist(x, z) > 1.31 &&
      hypot(x - 6.4, z + 9) > 3.7 &&
      hypot(x + 3.17, z - 8) > 3.4 &&
      hypot(x - 2.47, z - 9) > 3.6 &&
      hypot(x - 1.4, z + 7.6) > 3.18
    )
      boulder(x, z, r0);
  }
}
function skyline() {
  // Connected mountain ridges with separate stone faces, strata, gullies and sunlit snowfields.
  for (let j = 0; j < 2; j++) {
    let n = 230,
      cols = [],
      steps = 10;
    for (let i = 0; i < n; i++) {
      let a = (TAU * (i + 0.166 * j)) / n,
        r = 52 + j * 22 + 6 * cos(a * 7.815) + 4.5 * sin(a * 16) + rnd(-1.271, 1.734);
      let h =
        (j ? 21.341 : 11.79) +
        4.729 * sin(9 * a + 0.83 * j) +
        2.42 * cos(19 * a) +
        rnd(-0.611, 2.667) +
        1.86 * sin(a * 36) +
        2.63 * cos(a * 5 - 0.741);
      const top = [r * sin(a), h, r * cos(a)];
      const pp = [];
      for (let m = 0; m <= steps; m++) {
        let t = m / steps,
          k = t ** 0.834,
          off = r - 21.36 * k + rnd(-0.972, 0.971) + 0.96 * cos(i + 3 * m);
        let ang = a + 0.011 * sin(i * 0.37 + t * 5.17) + rnd(-0.004, 0.004);
        pp.push([
          off * sin(ang),
          lerp(h, -2.46, t) + 0.87 * cos(a * 13.3 + m * 2.11) + rnd(-0.65, 0.65),
          off * cos(ang),
        ]);
      }
      cols.push(pp);
    }
    for (let i = 0; i < n; i++)
      for (let m = 0; m < steps; m++) {
        let a = cols[i],
          b = cols[(i + 1) % n];
        function facet(p, q, r) {
          let normal = norm(cross(sub(q, p), sub(r, p)));
          if (dot(normal, p) > 0) normal = mul(normal, -1);
          let snow = (p[1] + q[1] + r[1]) / 3 > 15.21 + 2.4 * cos(i * 0.562) + rnd(-1.87, 1.486) - normal[1] * 3;
          let stone = j ? 0x6b7690 : 0x425f70,
            col = snow ? 0xfff3e3 : stone;
          if (!snow && m > 5) col = dye(stone, 0x2c5449, 0.532);
          tri(p, q, r, tint(col, rnd(0.867, 1.104)), 0, 0.84, 0.031, 11, normal, normal, normal);
        }
        facet(a[m], a[m + 1], b[m + 1]);
        facet(a[m], b[m + 1], b[m]);
      }
  }
}
function blades(n) {
  const v = [];
  for (let i = 0; i < n; i++) {
    const k = rnd(0, TAU),
      r = rnd(0.037, 0.484),
      x = r * cos(k),
      z = r * sin(k),
      a = k * 2.34,
      dx = 0.077 * sin(a),
      dz = 0.077 * cos(a),
      tip = [x + cos(k) * 0.225, rnd(0.149, 0.497), z + sin(k) * 0.226],
      A = [x - dx, -0.5, z - dz],
      B = [x + dx, -0.5, z + dz],
      normal = norm([cos(a), 2, sin(a)]);
    if (i % 3) {
      face(v, A, B, tip, normal, normal, Y);
    } else {
      const mid = V(mix(A, tip, 0.482), [-0.036, 0.083, 0.034]);
      face(v, A, B, mid, normal);
      face(v, B, tip, mid, normal, Y, normal);
    }
  }
  return shape(v);
}
function corolla(n, offset) {
  let v = [];
  const normal = [0, 0.958, 0.28];
  for (let j = 0; j < n; j++) {
    let a = (TAU * j) / n + offset,
      tip = (d, w, y) => [sin(a) * d + cos(a) * w, y - 0.246 * d * cos(a), cos(a) * d - sin(a) * w];
    let x = tip(0.07, 0, 0.285),
      l = tip(0.35, 0.168, 0.38),
      r = tip(0.35, -0.168, 0.38),
      m = tip(0.495, 0.012, 0.422);
    face(v, x, l, m, normal);
    face(v, x, m, r, normal);
  }
  return shape(v);
}
const shortTuft = blades(6),
  longTuft = blades(10),
  daisy = corolla(8, 0.2),
  poppy = corolla(5, 0.65),
  bloomCore = lathe(
    [
      [0.286, 0.099],
      [0.365, 0.117],
      [0.42, 0],
    ],
    7,
  ),
  flowerStem = lathe(
    [
      [-0.5, 0.031],
      [0.28, 0.021],
      [0.332, 0.007],
    ],
    4,
  );
function blossom(x, z, h, col, sz = 1) {
  const y = alt(x, z) - 0.014,
    w = rnd(0.117, 0.181) * sz;
  at(x, y + h * 0.5, z, rnd(0, TAU), () => {
    obj(flowerStem, 0, 0, 0, w, h, w, 0x39712f, 0, 0.79, 0.02, 5);
    obj(col === linen ? daisy : poppy, 0, 0, 0, w, h, w, col, 0, 0.91, 0.02, 5);
    obj(bloomCore, 0, 0, 0, w, h, w, col === linen || col === 0x8273cc ? 0xffae13 : 0x7b401a, 0.04, 0.7, 0.02, 5);
  });
}
function prairie() {
  const colors = [linen, linen, 0xffbb13, 0xffb821, 0xf64826, 0xd72a1a, 0x8a66d1, 0x6375e1];
  for (let i = 0; i < 67000; i++) {
    let close = i < 47500,
      x = close ? rnd(-12.22, 13.58) : rnd(-30, 31),
      z = close ? rnd(-12.3, 12.56) : rnd(-26, 29);
    if (!close && abs(x) < 11 && abs(z) < 12) continue;
    let p = pathDist(x, z),
      b = bankDist(x, z);
    if (b < 0.293 || (p < -0.079 && rnd() > 0.078)) continue;
    let k =
      0.48 + 0.21 * sin(0.624 * x + 0.926 * z) + 0.181 * cos(0.97 * x - 1.78 * z) + 0.097 * cos(x * 3.453 + z * 2.78);
    let h = rnd(0.149, 0.311) * (0.579 + 0.896 * k) * (1 + 0.433 * smooth(3.72, 5.423, hypot(x, z)));
    if (!close) h *= 0.93;
    else h *= 0.828;
    if (p < 0.16) h *= 0.51;
    if (b < 0.976) h *= 1.62;
    let w = h * rnd(1.256, 2.242),
      c = tint(toneField(x, z), rnd(0.846, 1.23));
    if (rnd() < 0.151) c = dye(c, 0xf9d933, 0.337);
    obj(close ? shortTuft : longTuft, x, alt(x, z) + 0.491 * h - 0.026, z, w, h, w, c, 0, 0.94, 0.01, 5);
  }
  for (let j = 0; j < 156; j++) {
    let x = rnd(-12, 12),
      z = rnd(-10.6, 11),
      col = pick(colors);
    let count = j % 7 === 0 ? 43 : floor(rnd(7, 21));
    for (let i = 0; i < count; i++) {
      let a = x + rnd(-0.96, 0.96),
        b = z + rnd(-0.544, 0.577);
      if (pathDist(a, b) < 0.128 || bankDist(a, b) < 0.685) continue;
      if (hypot(a, b) < 4.36 && rnd() > 0.31) continue;
      blossom(a, b, rnd(0.181, 0.444), col, rnd(0.57, 1.036));
    }
  }
  for (let i = 0; i < 492; i++) {
    let z = rnd(-16, 13),
      s = pick(LR),
      x = brook(z) + s * (span(z) + rnd(0.17, 0.635));
    let y = alt(x, z),
      h = rnd(0.38, 0.897);
    if (i % 4 === 1) {
      twig([x, y, z], [x + 0.124, y + h, z], 0.012, sage, HEX);
      twig([x + 0.124, y + h, z], [x + 0.137, y + h + 0.122, z], 0.032, bark, HEX);
    } else
      obj(longTuft, x, y + h * 0.5 - 0.036, z, 0.567, h, 0.567, rnd() < 0.4 ? 0x7d992f : 0x3e7a32, 0, 0.91, 0.014, 5);
  }
}

function spruceLayer() {
  let v = [];
  for (let i = 0; i < 15; i++) {
    let k = (TAU * i) / 15,
      b = (TAU * (i + 1)) / 15;
    const sample = (a, r, t) => [r * sin(a), t, r * cos(a)];
    const p = sample(k, 0.941 + 0.093 * sin(i * 41.981), -0.371 + 0.089 * sin(3 * k)),
      q = sample(b, 0.978, -0.331 + 0.071 * sin(3 * b)),
      r = sample(k, 0.492, 0.045),
      s = sample(b, 0.51, 0.086),
      m = sample((k + b) * 0.5, 1.223, -0.498 + 0.107 * cos(5 * k)),
      top = [0, 0.539, 0];
    face(v, p, m, r);
    face(v, m, q, s);
    face(v, m, s, r);
    face(v, r, s, top);
    face(v, p, q, [0, -0.263, 0]);
  }
  return shape(v);
}
let greenFork = spruceLayer();
function fir(x, z, h, detail = false) {
  const green = pick([0x205649, 0x335a32, 0x1e513d, 0x204942, 0x2e653f, 0x0f4234]);
  at(x, alt(x, z) - 0.27, z, rnd(0, TAU), () =>
    roll(0, 0, 0, rnd(-0.078, 0.078), () => {
      twig([0, 0, 0], [0, h * 0.76, 0], 0.029 * h, bark, TAPER);
      let n = detail ? 7 : 5;
      for (let j = 0; j < n; j++) {
        let f = j / n,
          y = h * (0.37 + 0.576 * f),
          r = h * (0.214 - 0.153 * f);
        at(0, y, 0, 0.97 * j, () =>
          obj(greenFork, 0, 0, 0, r, h * (0.369 - 0.097 * f), r, tint(green, 0.784 + 0.566 * f), 0, 0.87, 0.019, 4),
        );
        if (detail && j < 5)
          for (let i = 0; i < 6; i++) {
            let a = (TAU * i) / 6 + j * 2.831;
            let v = [r * 0.93 * sin(a), y - 0.097 * h, r * 0.93 * cos(a)];
            twig([0, y - 0.058 * h, 0], v, 0.053 * r, bark, TAPER);
            obj(
              greenFork,
              ...v,
              0.282 * r,
              0.693 * r,
              0.282 * r,
              dye(green, 0x748e23, rnd(0.051, 0.42)),
              0,
              0.91,
              0.012,
              4,
            );
          }
      }
    }),
  );
}
function sprays() {
  let data = [];
  for (let i = 0; i < 112; i++) {
    let a = i * TAU * 0.618,
      k = (2 * i) / 112 - 1,
      r = sqrt(1 - k * k) * (0.81 + 0.48 * noise1(i * 17));
    let p = [sin(a) * r, k * 0.892, cos(a) * r],
      w = 0.158 * (0.66 + noise1(i * 97)),
      t = a * 4.163;
    const q = [w * cos(t), w * 0.196, w * sin(t)],
      b = [-0.74 * w * sin(t), w * sin(i * 7.81), w * 0.74 * cos(t)];
    let n = norm([p[0], 1.43 + p[1], p[2]]);
    const p0 = sub(p, q),
      p1 = V(p, b),
      p2 = V(p, q),
      p3 = sub(p, b);
    p2[1] += 0.093;
    face(data, p0, p1, p2, n);
    face(data, p2, p3, p0, n);
  }
  return shape(data);
}
const spraysMesh = sprays();
// Explicit reuse declarations keep dense vegetation editable without an
// exporter recognizing it by color, section name, or numeric shape index.
mesh[greenFork].reuse = '杉树枝层';
mesh[spraysMesh].reuse = '阔叶簇';
const treetops = [],
  easternTree = [8.769, 3.631, 5.88];
function crown(x, z, h, autumn = false) {
  let leaf = autumn ? 0xd48b23 : 0x699a2c;
  at(x, alt(x, z) - 0.173, z, rnd(0, TAU), () => {
    const m = [-0.081 * h, 0.323 * h, 0.042 * h],
      n = [0.025 * h, 0.623 * h, -0.035 * h];
    twig([0, 0, 0], m, h * 0.064, umber, TAPER);
    twig(m, n, h * 0.05, bark, TAPER);
    for (let i = 0; i < 9; i++) {
      let a = i * 2.37,
        r = h * rnd(0.187, 0.371),
        q = [r * sin(a), h * (0.49 + i * 0.047), r * cos(a)],
        v = [q[0] * 0.62, q[1] - 0.138 * h, q[2] * 0.437];
      twig(i < 5 ? m : n, v, h * 0.029, bark, TAPER);
      twig(v, q, h * 0.018, cedar, TAPER);
      for (let j = 0; j < 5; j++) {
        let y = V(q, [rnd(-0.119, 0.129) * h, rnd(-0.021, 0.137) * h, rnd(-0.158, 0.122) * h]),
          s = rnd(0.099, 0.184) * h;
        // Register a canopy envelope in world space for the two ground-level tracking rigs.
        treetops.push({ center: pt(...y), radius: s * 1.62 + 0.27 });
        twig(q, y, 0.087 * s, bark, TAPER);
        soft(...y, s * 1.27, s * 0.79, s, tint(leaf, rnd(0.641, 1.045)), ROCK, 4);
        for (let k = 0; k < 10; k++) {
          let a = rnd(0, TAU),
            p = V(y, [s * sin(a), s * rnd(-0.474, 0.694), s * cos(a)]),
            r = s * rnd(0.27, 0.535);
          soft(
            ...p,
            r * 1.21,
            r * 0.891,
            r * 0.915,
            tint(dye(leaf, autumn ? 0xfcc43b : 0xb3bd32, rnd(0.05, 0.79)), rnd(0.694, 1.131)),
            ROCK,
            4,
          );
          obj(
            spraysMesh,
            ...p,
            r * 1.398,
            r * 1.246,
            r * 1.269,
            dye(leaf, autumn ? 0xffbd32 : 0x9cbf2c, noise1(k * 331 + j) * 0.857),
            0,
            0.923,
            0.01,
            4,
          );
        }
      }
    }
  });
}
function woodlands() {
  for (let i = 0; i < 513; i++) {
    const x = rnd(-41, 46),
      z = rnd(-40, 39),
      r = hypot(x, z);
    if (
      r < 14 ||
      bankDist(x, z) < 1.89 ||
      pathDist(x, z) < 0.976 ||
      cos(x * 0.51 + z * 0.16) + sin(z * 0.68 + x * 0.27) < -0.04
    )
      continue;
    fir(x, z, rnd(2.165, 7.875), false);
  }
  for (let [x, z, h] of [
    [-15.4, -9.5, 6.3],
    [-13.5, -12, 7.35],
    [-16.2, -13.7, 4.88],
    [9.821, -12.8, 6.789],
    [12.5, -9, 5.41],
    [11.8, -5.775, 7.4],
    [11.678, -3.4, 4.7],
    [11.781, 7.35, 6.94],
    [8, 9.6, 4.89],
    [6.88, 9.89, 3.61],
    [-4, 12.63, 7.28],
    [-6.77, 11.21, 6.322],
    [-8.35, 12.42, 5.782],
  ])
    fir(x, z, h, true);
  crown(-12.524, 2.631, 5.867, true);
  crown(...easternTree);
  crown(-6.77, -8.771, 4.393, true);
  for (let [x, z] of [
    [-13.6, -4.751],
    [-13, 1.65],
    [7.901, 3.686],
    [8.986, -10.646],
    [-5.988, -8.39],
    [9.24, 5.4],
    [-7, 7.1],
  ]) {
    for (let j = 0; j < 31; j++) {
      let a = x + rnd(-1.117, 1.305),
        b = z + rnd(-0.823, 0.758),
        r = rnd(0.195, 0.581);
      soft(a, alt(a, b) + 0.126, b, r, r * 0.971, r, tint(0x587625, rnd(0.75, 1.46)), ROCK, 4);
    }
  }
}
const bridgeZ = -5.151,
  bridgeX = brook(bridgeZ);
function bridge() {
  let n = 17,
    wide = 3.548;
  const l = alt(bridgeX - wide, bridgeZ),
    r = alt(bridgeX + wide, bridgeZ);
  const y = (u) => lerp(l, r, u) + 0.463 * sin(PI * u) - 0.03;
  at(bridgeX, 0, bridgeZ, 0, () => {
    for (let j = 0; j < n; j++) {
      let u = j / n,
        v = (j + 1) / n,
        x = -wide + u * wide * 2,
        b = -wide + v * wide * 2;
      roll((x + b) * 0.5, (y(u) + y(v)) * 0.5, 0, atan2(y(v) - y(u), b - x), () => {
        slab(0, 0, 0, (b - x) * 0.974, 0.14, rnd(2.211, 2.38), j % 3 ? honey : cedar, BEVEL);
        for (let s of LR) {
          bolt(0.092, 0.078, 0.894 * s, 0.047, iron);
          bolt(-0.098, 0.078, 0.894 * s, 0.047, iron);
        }
      });
    }
    for (let s of LR)
      for (let i = 0; i <= 6; i++) {
        let a = i / 6,
          b = (i + 1) / 6,
          x = wide * (2 * a - 1),
          z = 1.016 * s,
          u = y(a),
          v = y(b);
        slab(x, u - 0.44, z, 0.141, 2.81, 0.153, cedar);
        slab(x, u + 0.975, z, 0.17, 0.091, 0.177, honey, BEVEL);
        for (let q of [0.187, 0.701]) slab(x, u + q, z, 0.161, 0.062, 0.184, iron);
        if (i === 6) continue;
        for (let offset of [-0.16, 0.345, 0.759]) {
          const col = offset < 0 ? bark : cedar;
          bar(
            [x - 0.04, u + offset, z],
            [x + wide / 3 + 0.04, v + offset, z],
            offset < 0 ? 0.232 : 0.118,
            col,
            0,
            0.11,
            BOX,
            0.85,
            0.02,
            2,
          );
        }
      }
  });
}
// The same rail spline feeds the camera's clearance samples. Interpolate
// between caps so running past a row doesn't bob the lens at each post.
const railCaps = [];
function fence(guide, n) {
  let prev;
  for (let i = 0; i <= n; i++) {
    const [x, z] = spline(guide, i / n),
      y = alt(x, z),
      p = [x, y, z];
    const pole = rnd(0.873, 1.132);
    const cap = [x, y + pole + 0.04, z];
    if (prev) {
      const last = railCaps.at(-1);
      for (let j = 1; j < 5; j++) railCaps.push(mix(last, cap, j / 5));
    }
    railCaps.push(cap);
    roll(x, y, z, rnd(-0.123, 0.131), () => {
      slab(0, pole * 0.401, 0, 0.132, pole * 1.21, 0.121, bark, BEVEL);
      slab(0, pole, 0, 0.14, 0.06, 0.14, honey);
    });
    if (prev)
      for (let j of [0.343, 0.746]) {
        let a = V(prev, [0, j, 0]),
          b = V(p, [0, j, 0]);
        bar(a, b, 0.113, cedar, 0, 0.083, BOX, 0.846, 0.013, 2);
        if (j > 0.64 && i % 4 === 0) bar(V(prev, [0, 0.219, 0]), b, 0.074, honey, 0, 0.081, BOX, 0.883, 0.014, 2);
      }
    prev = p;
  }
}
const lodge = [6.485, -10.446],
  lodgeYaw = -0.295,
  lodgeY = alt(...lodge),
  hearth = [7.15, lodgeY + 4.7, -10.42];
function shutter(x, y, z) {
  slab(x, y, z, 1.004, 1.236, 0.143, umber, CUT);
  box(x, y, z + 0.081, 0.913, 1.034, 0.053, 0xffaf42, 0.67, 0.22, 0.075);
  for (let m of [-1, 0, 1]) {
    slab(x + 0.424 * m, y, z + 0.122, 0.064, 1.061, 0.093, cedar);
    slab(x, y + 0.523 * m, z + 0.123, 0.895, 0.081, 0.087, cedar);
  }
  for (let s of LR) {
    slab(x + s * 0.683, y, z + 0.073, 0.32, 1.139, 0.09, teapot, CUT);
    for (let j = 0; j < 6; j++) slab(x + s * 0.683, y + 0.438 - j * 0.169, z + 0.121, 0.31, 0.028, 0.031, 0x4c8884);
  }
  slab(x, y - 0.661, z + 0.142, 1.19, 0.182, 0.41, honey);
}
function cottage() {
  at(lodge[0], lodgeY, lodge[1], lodgeYaw, () => {
    slab(0, -0.471, 0, 5.81, 1.731, 4.136, 0x737164, BEVEL, 11);
    for (let j = 0; j < 10; j++)
      slab(0, 0.392 + j * 0.219, 0, 5.536, 0.224, 3.928, j % 2 ? 0xe4b877 : 0xe6b678, BEVEL);
    for (let s of LR) {
      slab(s * 2.712, 1.299, 1.958, 0.181, 2.587, 0.155, bark);
      shutter(s * 1.69, 1.426, 2.01);
      at(s * 2.766, 0, 0, (s * PI) / 2, () => shutter(0, 1.496, 0));
      for (let t of LR) slab(s * 2.635, 1.256, t * 1.937, 0.176, 2.775, 0.184, bark);
      relief(
        [
          [-2.773, 2.44],
          [2.773, 2.44],
          [0, 4.294],
        ],
        1.922 * s,
        0.124,
        cedar,
      );
      for (let k = -4; k <= 4; k++) {
        let h = 1.561 - abs(k) * 0.312;
        slab(0.537 * k, 2.458 + h * 0.5, 2.009 * s, 0.093, h, 0.094, honey);
      }
      roll(0, 4.462, 0, -s * 0.598, () => {
        slab(s * 1.937, 0, 0, 4.224, 0.241, 4.891, umber);
        for (let j = 0; j < 11; j++)
          for (let k = 0; k < 13; k++) {
            slab(
              s * (j * 0.348 + 0.165),
              0.138 + 0.021 * (j % 2),
              -2.241 + k * 0.374,
              0.419,
              0.123,
              0.368,
              pick([0xa33e20, 0xa9462b, 0xb64f2d, 0xab3c22]),
              BEVEL,
            );
          }
        for (let j of LR) slab(s * 1.887, 0.013, j * 2.417, 4.158, 0.219, 0.174, honey);
      });
    }
    slab(0, 4.608, 0, 0.235, 0.218, 5.048, cedar, BEVEL);
    slab(0, 1.272, 2.018, 1.264, 2.111, 0.156, bark);
    slab(0, 1.227, 2.122, 1.039, 2.028, 0.127, teapot, CUT);
    for (let j = -2; j <= 2; j++) slab(j * 0.184, 1.212, 2.193, 0.018, 1.886, 0.021, 0x317678);
    soft(0.329, 1.31, 2.234, 0.073, 0.069, 0.066, gold);
    // The front of the cottage sits more than a metre above the path.
    // Riser height and supports are determined from the actual hillside.
    const steps = 9,
      run = 0.281,
      reach = 2.288 + (steps - 1) * run;
    const dy = (0.344 - groundY(0, reach) - 0.062) / (steps - 1);
    for (let j = 0; j < steps; j++) {
      const z = 2.288 + j * run,
        y = 0.344 - j * dy,
        w = 1.88 + j * 0.041;
      slab(0, y - 0.061, z, w, 0.119, 0.326, honey, BEVEL);
      slab(0, y - dy * 0.61, z + 0.012, w - 0.082, dy * 1.061, 0.266, cedar);
      for (let s of LR) {
        const x = 0.401 * w * s,
          floor = groundY(x, z) - 0.137;
        if (floor < y - 0.131) slab(x, (y + floor - 0.111) * 0.5, z, 0.127, y - floor - 0.072, 0.219, bark, BEVEL);
        bolt(x, y, z, 0.031, iron);
        if (j % 3 === 0) slab(x, y + 0.264, z, 0.107, 0.591, 0.111, bark, BEVEL);
      }
    }
    for (let s of LR) bar([s * 0.752, 0.918, 2.288], [s * 0.847, 0.918 - dy * 6, 2.288 + 6 * run], 0.095, cedar);
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 10; i++) {
        const x = (i - 4.5) * 0.565 + (j % 2 ? 0.122 : 0);
        if (abs(x) < 0.961) continue;
        slab(
          x,
          0.256 - 0.226 * j,
          2.066,
          0.558,
          0.219,
          0.137,
          tint(0x817361, 0.796 + 0.334 * noise1(i * 121 + j)),
          BEVEL,
          11,
        );
      }
    slab(1.457, 3.456, -0.517, 0.719, 3.459, 0.724, 0x69574c, CUT, 11);
    for (let j = 0; j < 4; j++) slab(1.457, 4.276 + j * 0.278, -0.517, 0.74, 0.119, 0.74, 0x8c7361);
    slab(1.457, 5.237, -0.517, 0.944, 0.213, 0.946, umber, BEVEL);
    hearth.splice(0, 3, ...pt(1.457, 5.383, -0.517));
    for (let s of LR) {
      slab(0.705 * s, 2.127, 2.347, 0.131, 0.24, 0.235, bark);
      box(0.705 * s, 2.007, 2.347, 0.111, 0.191, 0.156, 0xffae51, 1);
    }
  });
}
const mill = [-2.688, -17.163],
  my = alt(...mill);
function windmill() {
  at(mill[0], my, mill[1], -0.155, () => {
    drum(0, 2.245, 0, 1.458, 6.354, 0xead2a5, 0, TAPER, 0.81, 0.035, 2);
    drum(0, 5.617, 0, 1.453, 1.794, rust, 0, CONE, 0.72, 0.042, 2);
    drum(0, 4.681, 0, 1.464, 0.227, bark, 0, ROUND);
    slab(0.524, 1.14, 1.241, 0.636, 2.104, 0.135, cedar, CUT);
    for (let j of [0, 0.5, 1, 1.5])
      at(0, 0, 0, j * PI, () => {
        slab(0, 2.981, 1.236, 0.474, 0.829, 0.094, umber);
        box(0, 2.981, 1.297, 0.376, 0.735, 0.031, gold, 0.157);
      });
    ring(1.46, 1.912, 0.539, 0.191, cedar, 0, 24);
    around(16, () => slab(0, 2.241, 1.651, 0.073, 0.673, 0.072, bark));
    ring(1.659, 2.561, 0.096, 0.093, bark, 0, 16);
  });
}
function sails(t) {
  at(mill[0], my + 4.26, mill[1], -0.155, () =>
    roll(0, 0, 1.635, -0.44 * t, () => {
      twig([0, 0, -0.691], [0, 0, 0.543], 0.242, bark, ROUND);
      spoke(4, () => {
        slab(0, 1.986, 0, 0.134, 4.191, 0.119, umber);
        slab(0.321, 2.58, 0, 0.612, 3.043, 0.071, linen, BEVEL, 3);
        for (let j = 0; j < 9; j++) slab(0.3, 1.199 + j * 0.352, 0.051, 0.741, 0.053, 0.046, honey);
      });
      soft(0, 0, 0.494, 0.243, 0.232, 0.257, rust);
    }),
  );
}

function make() {
  railCaps.length = 0;
  section('草原土坡', ground);
  section('远山和云层', skyline);
  section('草丛和野花', prairie);
  section('树林', woodlands);
  section('牧舍', cottage);
  section('风车', windmill);
  section('木桥', bridge);
  section('溪谷', creekStill);
  section('庭院', houseGarden);
  fence(
    [
      [-5.381, -8.766],
      [-2.476, -7.563],
      [2.6, -7.277],
      [4.256, -6.69],
    ],
    8,
  );
  fence(
    [
      [6.221, -5.236],
      [6.61, -2.019],
      [7.295, 0.042],
      [7.682, 2.498],
    ],
    6,
  );
  fence(
    [
      [-7.575, -3.976],
      [-7.205, -2.58],
      [-6.53, -0.621],
      [-6.941, 2.961],
    ],
    5,
  );
  fence(
    [
      [-6.21, 6.792],
      [-3.923, 6.226],
      [-2.354, 6.527],
    ],
    3,
  );
  fence(
    [
      [1.21, 7.22],
      [3.85, 7.996],
      [5.489, 8.815],
      [6.682, 8.868],
    ],
    4,
  );
}
function dusk(t) {
  return tour ? smooth(25.61, 45.267, t) : phase(mod(t, 69), 25.61, 45.267, 52, 68.967);
}
function env(t, c) {
  const raised = smooth(4.6, 10.7, c?.eye[1] ?? 0);
  let v = dusk(t);
  return {
    dir: mix([-0.618, 0.526, -0.57], [-0.298, 0.323, -0.84], v),
    sun: dye(0xffd490, 0xff9a4a, v),
    hemi: dye(0xb1d5ff, 0xd0b9de, v),
    under: 0xb97d54,
    zenith: dye(0x267faa, 0x50457b, v),
    horizon: dye(0xe1eced, 0xffb069, v),
    haze: dye(0x95b8d2, 0xe58e63, v),
    sky: 0.741 - 0.23 * v,
    key: 2.422 + 0.528 * v,
    beam: 0.00361 + 0.00324 * v,
    cloud: 0.882,
    fog: [0.01286 + 0.0055 * v, 9 + 9 * raised, 2, 17],
    filter: [0.093, 0.251 + 0.069 * v, 3.64, 0.49],
    grade: [1.028, 1.011, 0.987, 1.091],
    exposure: 0.971,
  };
}
