// The same height function is used by paving, guard rails, feet and navigation.
function axialGrade(d) {
  return DECK + 0.022 + (UPPER - DECK - 0.022) * sat((d - 7.86) / 4.56);
}
function ground(x, z) {
  const a = max(abs(x), abs(z)),
    b = min(abs(x), abs(z));
  if (hypot(x, z) > 14.34) return UPPER;
  if (b < 1.7 && a > 7.6) return axialGrade(a);
  if (abs(x) < 2.44 && z > 1.4 && z < 2.75) return 0.992 + 0.09 * clamp(round((2.66 - z) / 0.161), 0, 7);
  return 0.958;
}
function gantry(x, y, z, k, s) {
  at(x, y, z, 0, () => {
    plate(0, 0.127, 0, 0.17, 0.255, 0.161, slate);
    plate(0, 0.289, 0, 0.091, 0.249, 0.095, champagne);
    box(0, 0.41, 0, 0.12, 0.06, 0.122, navy);
    if (k % 4 === 1) {
      bar([0, 0.39, 0], [s * 0.082, 0.878, 0], 0.064, pearl);
      box(s * 0.082, 0.88, 0, 0.108, 0.217, 0.143, navy);
      box(s * 0.079, 0.91, 0, 0.119, 0.083, 0.153, honey, 0.55);
    }
  });
}

function avenues() {
  around(4, (q) => {
    for (const [a, b] of [
      [7.56, 7.86],
      [7.86, 12.42],
      [12.42, 14.86],
    ]) {
      const h0 = axialGrade(a),
        h1 = axialGrade(b),
        length = hypot(b - a, h1 - h0),
        theta = -atan2(h1 - h0, b - a);
      tilt(0, (h0 + h1) / 2, (a + b) / 2, theta, () => {
        box(0, -0.286, 0, 2.99, 0.469, length + 0.025, navy);
        const n = Math.ceil(length / 0.391);
        for (let j = 0; j < n; j++) {
          let z = length * ((j + 0.5) / n - 0.5);
          box(0, -0.047, z, 2.675, 0.094, length / n - 0.008, j % 4 ? 0x91a0a7 : ti, 0, 0.38);
          for (let s of signs) {
            box(s * 1.087, 0.002, z, 0.136, 0.009, (0.8 * length) / n, slate);
            for (let x = 0; x < 3; x++)
              box(s * (1.041 + 0.045 * x), 0.009, z, 0.018, 0.008, (0.58 * length) / n, champagne);
            box(s * 0.945, 0.002, z, 0.017, 0.01, length / n, carbon);
          }
        }
        for (let s of signs) {
          box(1.365 * s, -0.023, 0, 0.13, 0.161, length, ti);
          box(1.472 * s, -0.195, 0, 0.115, 0.171, length, oxide);
          box(1.537 * s, -0.167, 0, 0.024, 0.063, length, glacier, 0.6);
          box(1.325 * s, 0.434, 0, 0.061, 0.053, length, pearl);
          box(1.327 * s, 0.404, 0, 0.059, 0.013, length, honey, 0.3);
          box(1.32 * s, 0.204, 0, 0.031, 0.028, length, champagne);
          pipe([s * 1.236, -0.55, -length / 2], [s * 1.236, -0.55, length / 2], 0.105, copper, 0, ROUND);
        }
      });
    }
    for (let j = 0; j < 10; j++) {
      const z = 7.65 + j * 0.756;
      for (let s of signs) gantry(s * 1.32, axialGrade(z), z, j, s);
    }
    for (let s of signs) {
      for (let j = 0; j < 6; j++) {
        const z = 8.01 + j * 1.04;
        bar([s * 1.392, axialGrade(z) - 0.31, z], [s * 1.392, 0.098, z + 0.547], 0.103, ti);
        bar([s * 1.392, 0.098, z + 0.547], [s * 1.392, axialGrade(z + 1.04) - 0.31, z + 1.04], 0.106, slate);
      }
      conduit(
        [
          [s * 1.74, -0.21, 6.25],
          [s * 1.79, 0.18, 7.61],
          [s * 1.84, 0.289, 9.6],
          [s * 1.815, 0.495, 11],
          [s * 1.87, 0.375, 13.84],
          [s * 1.94, -0.71, 14.78],
          [s * 1.83, -2.59, 14.44],
        ],
        0.16,
        oxide,
        0,
        12,
        5,
        ti,
      );
    }
    for (let d of [8.211, 11.88, 14.15]) {
      plate(0, 0.12, d, 1.77, 1.77, 0.447, slate);
      box(0, 0.49, d, 2.24, 0.143, 0.54, champagne);
    }
    lamp(0, 2.42, 10.21, 3.5, 0.58);
    lamp(0, 2.91, 15.36, 3.47, 1.13);
  });
}
// A continuous curved platform for the elevated public transit line. The inner deck joins four ramps.
const RK = 15.44;
function sectorSlab(i, n, ri, ro, h, t, c) {
  const a = ((i - 0.497) * TAU) / n,
    b = ((i + 0.497) * TAU) / n;
  const p = (r, v) => [r * sin(v), h, r * cos(v)];
  let l = p(ri, a),
    r = p(ri, b),
    u = p(ro, b),
    v = p(ro, a);
  panel(l, v, u, r, c, 0, 0.44);
  const low = (o) => V(o, [0, -t, 0]);
  panel(low(u), low(v), low(l), low(r), dusk);
  for (let [m, n] of [
    [l, v],
    [v, u],
    [u, r],
    [r, l],
  ])
    panel(low(m), low(n), n, m, slate);
}

function railway() {
  for (let j = 0; j < 144; j++) sectorSlab(j, 144, 14.37, 16.41, UPPER, 0.149, j % 4 ? 0x8997a0 : 0xadb7b7);
  for (const [r, y, w, h, c, e] of [
    [15.39, 1.384, 1.939, 0.46, navy],
    [15.48, 1.079, 1.48, 0.186, slate],
    [16.38, 1.471, 0.061, 0.147, copper],
    [16.127, 1.753, 0.063, 0.014, honey, 0.22],
    [16.241, 1.753, 0.043, 0.013, carbon],
    [trackR, 1.13, 1.31, 0.25, slate],
    [trackR, 1.305, 0.653, 0.081, navy],
    [trackR + 0.478, 1.349, 0.078, 0.134, glacier, 0.51],
    [trackR - 0.478, 1.349, 0.078, 0.134, ti],
    [trackR + 0.668, 1.048, 0.072, 0.186, navy],
    [trackR + 0.712, 1.092, 0.033, 0.039, honey, 0.4],
  ])
    ring(r, y, w, h, c, e || 0, 144);
  around(144, (i) => {
    const free = min(i % 36, 36 - (i % 36)) > 2;
    if (free) {
      gantry(0, UPPER, 14.49, i % 5 === 1 ? 1 : 0, -1);
      box(0, UPPER + 0.424, 14.49, 0.641, 0.039, 0.066, pearl);
      box(0, UPPER + 0.211, 14.49, 0.641, 0.027, 0.033, copper);
    }
    for (let j = 0; j < 3; j++)
      box(j * 0.164 - 0.164, UPPER + 0.005, 16, 0.077, 0.013, 0.082, j === 1 ? ti : champagne);
    if (i % 2 === 0) box(0, 1.239, 16.69, 0.24, 0.229, 2.04, navy);
    if (i % 6 === 0) {
      shell(
        [
          [-4.2, 0.623, 0.97, 0, 14.91],
          [-1.39, 0.61, 0.87, 0, 15.337],
          [0.93, 0.89, 1.59, 0, 15.61],
        ],
        slate,
      );
      for (let s of signs) bar([s * 0.24, -1.29, 15.668], [s * 0.43, 1, 17.34], 0.19, ti, 0, 0.212, PLATE);
      box(0, 0.917, 16.2, 1.17, 0.186, 3.201, navy);
      box(0, 0.796, 16.35, 0.961, 0.091, 2.61, copper);
    }
  });
  // The canopies hang to the sides of the station so the arrival hall and bridge remain open.
  around(4, (q) => {
    for (let s of signs) {
      at(0, 0, 0, s * 0.245, () => {
        for (let j of signs) {
          let x = 1.248 * j;
          plate(x, 1.91, 14.721, 0.228, 0.34, 0.261, carbon);
          bar([x, 1.98, 14.72], [x, 3.294, 14.588], 0.118, ti, 0, 0.154, PLATE);
          bar([x, 2.812, 14.654], [x, 3.39, 15.72], 0.101, champagne);
          box(x, 3.394, 15.158, 0.145, 0.087, 1.66, navy);
        }
        for (let j = -3; j <= 3; j++) {
          let x = j * 0.437;
          box(x, 3.527, 15.119, 0.419, 0.095, 1.551, j % 2 ? 0x386579 : 0x58919e, 0, 0.18);
          box(x - 0.216, 3.541, 15.119, 0.027, 0.122, 1.614, ti);
        }
        for (let k of signs) {
          box(0, 3.497, 15.118 + 0.807 * k, 3.14, 0.195, 0.109, navy);
          box(0, 3.459, 15.118 + 0.866 * k, 3.028, 0.039, 0.025, honey, 0.68);
        }
        box(0, 3.224, 15.791, 1.16, 0.35, 0.089, carbon);
        scriptBand(0, 3.245, 15.851, 5, 0.17, q % 2 ? honey : glacier);
        for (let j = 0; j < 3; j++) box(-0.31 + j * 0.324, 3.097, 15.846, 0.232, 0.029, 0.022, honey, 0.68);
      });
    }
  });
}
// The train stops at the south station. Passengers and doors share the same timetable.
function service(t) {
  let f = (t + 4.7) % 22,
    stop = f < 5.65,
    doors = smooth(0.18, 0.72, f) * (1 - smooth(4.72, 5.47, f)),
    u = sat((f - 5.65) / 16.35);
  return { f, stop, doors, angle: TAU * (u - sin(TAU * u) / TAU) };
}
function train(t, offset = 0) {
  const { angle, doors } = service(t);
  for (let i = -1; i <= 1; i++)
    at(0, 0, 0, angle + offset + i * 0.192, () =>
      at(0, 1.75, trackR, 0, () => {
        const paint = offset ? 0x32847d : crimson;
        plate(0, -0.146, 0, 3.122, 0.231, 1.13, navy);
        plate(0, -0.023, 0, 3.144, 0.045, 1.218, ti);
        for (let x of [-1.094, 1.094]) {
          plate(x, -0.265, 0, 0.74, 0.171, 0.87, carbon);
          box(x, -0.345, 0, 0.459, 0.037, 0.73, glacier, 0.69);
        }
        plate(0, 1.151, 0, 3.136, 0.178, 1.191, pearl);
        plate(0, 1.257, 0, 2.511, 0.071, 0.944, steel);
        for (let j = -3; j <= 3; j++) box(j * 0.251, 1.307, 0, 0.143, 0.042, 0.718, slate);
        for (let s of signs) {
          const d = s * 1.48,
            nose = i === s;
          box(d, 0.549, 0, 0.104, 1.09, 0.949, dusk);
          if (nose) {
            bar([s * 1.565, 0.107, 0], [s * 1.496, 0.997, 0], 0.12, lapis, 0, 0.862, PLATE);
            box(s * 1.58, 0.169, 0, 0.084, 0.239, 0.77, paint);
            for (let j of signs) box(s * 1.63, 0.257, 0.296 * j, 0.043, 0.062, 0.176, s > 0 ? arc : coral, 0.96);
          }
          box(0, 1.036, 0.558 * s, 2.896, 0.136, 0.091, paint);
          box(0, 0.976, s * 0.613, 2.716, 0.023, 0.027, honey, 0.75);
          for (let j of signs) {
            let x = j * 0.998;
            plate(x, 0.213, s * 0.551, 0.921, 0.436, 0.132, pearl);
            box(x, 0.338, s * 0.619, 0.898, 0.066, 0.038, paint);
            for (let k of signs) {
              box(x + k * 0.22, 0.709, s * 0.558, 0.418, 0.532, 0.082, dusk, 0, 0.17);
              box(x + k * 0.22, 0.714, s * 0.602, 0.359, 0.414, 0.022, 0x276276, 0.12, 0.15);
              box(x + k * 0.22, 0.873, s * 0.619, 0.333, 0.029, 0.02, honey, 0.53);
            }
            box(x, 0.726, s * 0.603, 0.024, 0.473, 0.036, champagne);
            const dx = j * (0.263 + doors * 0.487);
            plate(dx, 0.491, 0.499 * s, 0.51, 0.981, 0.075, paint);
            box(dx, 0.687, 0.543 * s, 0.371, 0.442, 0.037, carbon);
            box(dx, 0.71, 0.563 * s, 0.313, 0.327, 0.017, azure, 0.12);
            box(dx, 0.32, 0.555 * s, 0.484, 0.042, 0.029, champagne);
          }
          for (let j of signs) box(1.438 * j, 0.612, s * 0.516, 0.083, 0.936, 0.142, pearl);
        }
      }),
    );
}
// Facets are separate faces so their blue, green and lilac reflections survive exposure changes.
function gem(x, y, z, r, h, colors, lit = 0.5, n = 6) {
  at(x, y, z, 0, () => {
    const layers = [
        [-0.5, 0.13],
        [-0.24, 0.73],
        [0.14, 1],
        [0.3, 0.83],
        [0.5, 0.17],
      ],
      p = layers.map(([b, w], k) =>
        Array.from({ length: n }, (_, j) => [sin((j * TAU) / n) * w * r, b * h, cos((j * TAU) / n) * w * r]),
      );
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      for (let l = 0; l < 4; l++) {
        const c = colors[(j + (l === 3 ? 2 : 0)) % colors.length],
          a = p[l][j],
          b = p[l][k],
          f = p[l + 1][k],
          d = p[l + 1][j];
        tri(a, b, f, tint(c, l === 0 ? 0.62 : l === 3 ? 1.22 : 0.95), lit, 0.16);
        tri(a, f, d, tint(c, l === 0 ? 0.82 : l === 3 ? 1.3 : 1.1), lit + 0.05, 0.15);
      }
      tri([0, h * 0.5, 0], p[4][j], p[4][k], colors[0], lit + 0.25);
      tri([0, -h * 0.5, 0], p[0][k], p[0][j], colors[1], lit);
    }
  });
}
// Stacked industrial blocks, ducts, facade recesses, rooftop equipment.
function tower(x, y, z, w, d, h, c, accent, code = 0) {
  at(x, y, z, (code * PI) / 2, () => {
    wall(0, 0, max(w, d) * 0.68, h + y + 0.75);
    plate(0, h * 0.5, 0, w, h, d, c);
    plate(0, 0.27, 0, w + 0.36, 0.54, d + 0.36, nightBlue);
    plate(0, 0.59, 0, w + 0.2, 0.16, d + 0.2, brass);
    const floors = max(1, floor((h - 0.58) / 0.56));
    around(4, (i) => {
      const W = i % 2 ? d : w,
        L = i % 2 ? w : d,
        side = i % 2 ? 1 : 0;
      if (side) {
        box(0, h * 0.54, L * 0.5, W * 0.48, h * 0.71, 0.12, ink);
        for (let s of [-1, 1])
          box(
            s * W * 0.18,
            h * 0.54,
            L * 0.5 + 0.083,
            0.084,
            h * 0.66,
            0.06,
            s === 1 ? accent : steel,
            s === 1 ? 0.5 : 0,
          );
        for (let k = 0; k < 3; k++) box(0, h * 0.26 + 0.17 * k, L * 0.5 + 0.14, W * 0.58, 0.084, 0.12, chrome);
      } else {
        box(0, h * 0.53, L * 0.5, W * 0.63, h * 0.76, 0.094, nightBlue);
        for (let k = 0; k < floors; k++) {
          const lit = rand() < 0.65;
          box(0, 0.82 + k * 0.54, L * 0.5 + 0.066, W * 0.63, 0.23, 0.069, ink);
          if (lit) {
            const col = rand() < 0.16 ? white : accent;
            box(-0.14 * W, 0.83 + k * 0.54, L * 0.5 + 0.11, W * 0.24, 0.15, 0.047, col, 0.21 + rand() * 0.21);
            if (rand() < 0.7) box(0.14 * W, 0.83 + k * 0.54, L * 0.5 + 0.11, W * 0.17, 0.15, 0.047, col, 0.33);
          }
        }
      }
      for (let s of [-1, 1])
        box(s * W * 0.345, h * 0.52, L * 0.5 + 0.046, 0.13, h * 0.89, 0.17, side ? steel : chrome);
    });
    plate(0, h - 0.08, 0, w + 0.22, 0.29, d + 0.22, ink);
    plate(0, h + 0.105, 0, w + 0.15, 0.13, d + 0.15, chrome);
    plate(0, h + 0.24, 0, w * 0.79, 0.18, d * 0.79, c);
    if (h > 4) {
      plate(0, h + 0.45, 0, w * 0.66, 0.33, d * 0.61, nightBlue);
      plate(0, h + 0.67, 0, w * 0.57, 0.11, d * 0.57, accent, 0.52);
      plate(0, h + 0.83, 0, w * 0.46, 0.24, d * 0.45, steel);
      mast(w * 0.07, h + 0.92, 0, rand(0.78, 1.95));
    } else {
      housing(0, h + 0.3, 0.04, w * 0.48, 0.29, d * 0.47, basalt);
      box(w * 0.27, h + 0.4, 0, 0.13, 0.16, d * 0.55, gold);
    }
  });
}
function tank(x, y, z, r, h, c) {
  at(x, y, z, 0, () => {
    drum(0, h / 2, 0, r, h, c, 0, ROUND);
    for (let k = 0; k < 3; k++) drum(0, 0.18 + ((h - 0.35) * k) / 2, 0, r + 0.07, 0.16, ink, 0, ROUND);
    drum(0, h + 0.035, 0, r * 0.91, 0.12, chrome, 0, ROUND);
    drum(0, h + 0.14, 0, r * 0.64, 0.14, basalt);
    drum(0, h + 0.23, 0, r * 0.23, 0.09, brass);
    around(6, () => {
      box(0, h * 0.49, r + 0.03, 0.13, h * 0.79, 0.09, steel);
      box(0, h * 0.66, r + 0.09, 0.093, h * 0.23, 0.065, fire, 0.71);
    });
  });
}
function outcrop(x, y, z, size, h, pal, lean = 0) {
  at(x, y, z, rand(-0.49, 0.49), () => {
    const c = pick([nightBlue, basalt, petrol]);
    for (let j = 0; j < 3; j++)
      plate(
        0,
        size * (j * 0.19 + 0.07),
        0,
        size * (1.9 - 0.32 * j),
        size * 0.38,
        size * (1.8 - 0.34 * j),
        tint(c, 1 + j * 0.16),
      );
    roll(0, size * 0.41, 0, lean, () => gem(0, h * 0.42, 0, size * 0.67, h, pal, 0.45, 6));
  });
}
const tealGem = [0x36fff6, 0x2fcbe9, 0x385add, 0x6c91fb, 0x69ffff, 0xc5fff3],
  lilacGem = [0xc2a2ff, 0x936ffa, 0x5336c8, 0x813ee3, 0xff89fe, 0xffc1fa];
function shardField() {
  const rocks = [
    [-2, 9.7, 0.94, 3.42, 0.35],
    [-0.57, 9.48, 1.21, 5.7, 0.14],
    [0.86, 9.03, 0.86, 4.32, -0.23],
    [1.98, 9.49, 0.61, 2.95, -0.45],
    [-1.61, 10.9, 0.67, 2, 0.42],
    [0.48, 11.11, 0.88, 2.67, -0.21],
    [1.91, 10.97, 0.62, 1.56, -0.45],
  ];
  for (let i = 0; i < 49; i++) {
    const x = round(rand(-3.1, 3.1) * 2) * 0.5,
      z = round(rand(8.15, 12.52) * 2) * 0.5,
      h = 0.25 + floor(rand(0, 5)) * 0.19;
    plate(x, 0.37 + h * 0.5, z, rand(0.55, 1.58), h, rand(0.6, 1.55), pick([basalt, petrol, steel, 0x4d5591]));
  }
  for (const [x, z, r, h, a] of rocks) outcrop(x, 0.97, z, r, h, tealGem, a);
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4;
    outcrop(
      sin(a) * rand(2.2, 3.55),
      0.57,
      10.2 + cos(a) * rand(1.8, 2.76),
      rand(0.24, 0.51),
      rand(0.55, 1.95),
      i % 3 ? lilacGem : tealGem,
      rand(-0.51, 0.51),
    );
  }
  wall(0, 9.84, 2.77, 6.8);
  vent(0, 3.2, 10, 1);
  vent(1.89, 1.7, 11.21, 1);
  for (let s of [-1, 1]) {
    conduit(
      [
        [s * 4.56, 0.36, 9.36],
        [s * 4.3, 0.9, 10.2],
        [s * 3.87, 0.92, 11.8],
        [s * 2.6, 0.73, 12.9],
        [s * 1.17, 0.47, 13.38],
      ],
      0.16,
      jade,
      0,
      8,
      5,
      chrome,
    );
    tank(s * 3.5, 0.47, 11.94, 0.46, 1.25, steel);
  }
  for (let k = -1; k <= 1; k++)
    at(k * 1.22, 0.44, 13.35 - abs(k) * 0.2, 0, () => {
      plate(0, 0.31, 0, 1.08, 0.62, 0.89, ink);
      box(0, 0.61, 0, 0.74, 0.091, 0.7, petrol);
      gem(0, 0.84, 0, 0.21, 0.59, tealGem, 0.63);
      for (let s of [-1, 1]) box(s * 0.435, 0.47, 0, 0.15, 0.81, 0.8, brass);
      box(0, 0.33, 0.47, 0.49, 0.12, 0.05, cyan, 0.7);
    });
}
function stack(x, y, z, r, h) {
  at(x, y, z, 0, () => {
    wall(0, 0, r * 1.3, h + y);
    drum(0, h * 0.44, 0, r * 0.93, h * 0.87, rust, 0, ROUND);
    drum(0, h * 0.21, 0, r * 1.17, h * 0.39, basalt, 0, ROUND);
    for (let k = 0; k < 5; k++) {
      const yy = h * (0.35 + k * 0.134);
      drum(0, yy, 0, r * 1.04, 0.21, k % 2 ? ink : ivory, 0, ROUND);
    }
    around(8, () => {
      box(0, h * 0.53, r * 0.96, 0.13, h * 0.79, 0.16, brass);
      box(0, h * 0.21, r * 1.18, 0.14, h * 0.24, 0.09, orange, 0.81);
    });
    drum(0, h * 0.89, 0, r * 1.14, 0.23, ink, 0, ROUND);
    drum(0, h * 0.94, 0, r, 0.34, fire, 0.71, ROUND);
    drum(0, h, 0, r * 1.11, 0.35, steel, 0, ROUND);
    drum(0, h + 0.19, 0, r * 0.85, 0.06, ink, 0, ROUND);
    drum(0, h + 0.227, 0, r * 0.67, 0.054, orange, 0.9, ROUND);
    ring(r * 0.99, h + 0.22, 0.18, 0.19, brass, 0, 16);
    vent(0, h + 0.34, 0, 0);
  });
}
function foundry() {
  stack(-1.72, 0.51, 8.97, 0.83, 6.62);
  stack(0.18, 0.51, 8.38, 0.69, 5.22);
  stack(1.83, 0.51, 9.24, 0.73, 4.16);
  for (let s of [-1, 1]) {
    conduit(
      [
        [s * 3.74, 0.36, 7.47],
        [s * 3.36, 0.72, 8.33],
        [s * 3.1, 1.96, 9.44],
        [s * 2.82, 2.11, 10.57],
        [s * 1.54, 1.73, 11.39],
      ],
      0.31,
      brass,
      0,
      10,
      5,
      ink,
    );
    conduit(
      [
        [s * 3.05, 0.52, 13],
        [s * 3.1, 1.18, 12.47],
        [s * 3.1, 1.27, 11.72],
        [s * 1.51, 1.22, 11.43],
      ],
      0.18,
      red,
      0,
      8,
      5,
      chrome,
    );
  }
  at(0, 0.46, 11.51, 0, () => {
    for (const [y, r, h, c, e] of [
      [0.16, 2, 0.35, ink],
      [0.51, 1.94, 0.32, brass],
      [0.83, 1.82, 0.52, orange, 0.83],
      [1.37, 1.94, 0.42, nightBlue],
      [1.66, 1.8, 0.16, chrome],
      [1.75, 1.51, 0.11, rust],
      [1.83, 1.31, 0.09, orange, 0.91],
      [1.89, 1, 0.05, fire, 0.94],
      [1.937, 0.58, 0.038, 0xffcf71, 0.84],
    ])
      drum(0, y, 0, r, h, c, e || 0, ROUND);
    around(12, (i) => {
      box(0, 0.92, 1.92, 0.36, 1.37, 0.35, i % 2 ? steel : rust);
      box(0, 1.64, 1.83, 0.45, 0.27, 0.61, gold);
      box(0, 1.8, 1.8, 0.18, 0.09, 0.2, ink);
    });
    vent(0, 2.1, 0);
    vent(-0.65, 2.01, -0.13);
    lamp(0, 2.64, 0, 5.4, 1.47);
  });
  wall(0, 11.5, 2.05, 2.6);
  for (let i = 0; i < 5; i++) box(i * 0.51 - 1.05, 0.69, 13.92, 0.34, 0.24, 0.35, i % 2 ? yellow : ink);
}
function observatory() {
  for (const [y, r, h, c, e] of [
    [0.6, 2.5, 0.48, ink],
    [1.05, 2.19, 0.45, steel],
    [1.39, 2.25, 0.15, cyan, 0.6],
    [1.76, 2, 0.56, petrol],
    [2.21, 1.78, 0.36, chrome],
    [2.58, 1.49, 0.31, nightBlue],
    [2.85, 1.28, 0.28, gold],
    [3.21, 0.97, 0.4, steel],
    [3.59, 0.66, 0.5, ink],
  ])
    drum(0, y, 10.08, r, h, c, e || 0, ROUND);
  at(0, 0, 10.08, 0, () =>
    around(12, (i) => {
      box(0, 1.56, 2.01, 0.39, 1.5, 0.45, basalt);
      box(0, 1.6, 2.245, 0.085, 0.79, 0.06, i % 2 ? cyan : fire, 0.73);
    }),
  );
  for (let s of [-1, 1]) {
    bar([s * 0.95, 2.83, 10.16], [s * 1.42, 4.72, 10.08], 0.4, brass);
    pipe([s * 0.36, 4.55, 10.08], [s * 1.67, 4.55, 10.08], 0.36, chrome);
    tank(s * 2.81, 0.47, 11.66, 0.61, 1.63, petrol);
    mast(s * 3.65, 0.45, 10.35, 3.72, cyan);
  }
  wall(0, 10.1, 3.03, 8.7);
  for (let k = 0; k < 3; k++) housing((k - 1) * 1.62, 0.47, 13.05, 1.42, 0.51, 0.98, steel);
}
function receiverMount(time, fn) {
  return at(0, 4.55, 10.08, 0.53 * sin(time * 0.23), () => tilt(0, 0, 0, 0.74 + 0.084 * sin(0.57 * time), fn));
}
function dish(time) {
  receiverMount(time, () => {
    // The bowl is an open paraboloid, with a second metal skin and radial panel joints.
    drum(0, 0.13, 0, 0.78, 0.5, basalt);
    drum(0, 0.43, 0, 0.63, 0.11, petrol);
    const point = (r, a, u = 0) => [sin(a) * r, 0.4 + 0.172 * r * r + u, cos(a) * r];
    for (let j = 0; j < 32; j++) {
      const a = (j * TAU) / 32,
        b = ((j + 1) * TAU) / 32;
      for (let i = 0; i < 7; i++) {
        const r = 0.36 + i * 0.345,
          q = r + 0.345,
          front = [0x6587a3, 0x7291b0, 0x7a98b3, 0x63829e][(j + floor(i / 2)) % 4];
        panel(point(r, a), point(q, a), point(q, b), point(r, b), i === 5 ? 0x427488 : front, 0, 0.79);
        panel(
          point(r, b, -0.14),
          point(q, b, -0.14),
          point(q, a, -0.14),
          point(r, a, -0.14),
          j % 4 ? basalt : petrol,
        );
        if (j % 4 === 0) {
          bar(point(r, a, -0.18), point(q, a, -0.18), 0.115, brass);
          bar(point(r, a, 0.024), point(q, a, 0.024), 0.043, nightBlue);
        }
      }
    }
    ring(2.78, 1.73, 0.18, 0.25, brass, 0, 40);
    ring(2.84, 1.83, 0.083, 0.093, cyan, 0.71, 40);
    around(4, () => {
      bar([0, 1.83, 2.71], [0, 3.19, 0], 0.093, brass);
      box(0, 1.82, 2.74, 0.26, 0.28, 0.29, ink);
    });
    drum(0, 1.86, 0, 0.147, 2.93, ink);
    drum(0, 3.22, 0, 0.38, 0.31, brass);
    drum(0, 3.48, 0, 0.19, 0.33, rose, 0.92);
  });
}
function garden() {
  // Reclaimed terrarium on the open approach to the core.
  for (let k = 0; k < 46; k++) {
    let x = round(rand(-4, 4) * 2) * 0.5,
      z = round(rand(7.4, 12.8) * 2) * 0.5;
    if (abs(x) < 2.34 && z > 8.3) continue;
    let h = pick([0.35, 0.55, 0.71, 1.1]);
    plate(x, 0.36 + h / 2, z, rand(0.51, 1.62), h, rand(0.6, 1.24), pick([basalt, petrol, steel]));
    plate(x, 0.42 + h, z, 0.69, 0.13, 0.72, pick([0x258582, 0x479883, 0x64ac77]));
  }
  for (const [x, z, h] of [
    [-3.8, 9.4, 1.91],
    [-3.3, 11.1, 1.39],
    [3.47, 10.21, 1.97],
    [2.77, 12.3, 1.35],
    [-1.7, 7.66, 1.53],
    [1.2, 7.88, 1.49],
  ])
    at(x, 0.87, z, rand(0, TAU), () => {
      bar([0, -0.37, 0], [0.04, h, 0], 0.23, 0x633745);
      for (let k = 0; k < 4; k++) {
        const t = k * 2.4,
          p = [0.47 * sin(t), h - 0.29 + rand(-0.29, 0.48), cos(t) * 0.47];
        bar([0, h * 0.46, 0], p, 0.15, brass);
        plate(...p, rand(0.68, 1.29), 0.63, rand(0.82, 1.29), pick([0xbd4055, 0xe55458, 0xdf495a]));
        plate(p[0], p[1] + 0.31, p[2], 0.72, 0.25, 0.82, pick([0xff9c5b, 0xff7660, 0xffaf67]));
      }
      plate(0, h + 0.39, 0, 0.92, 0.39, 0.95, coral);
      plate(0, h + 0.68, 0, 0.59, 0.22, 0.62, 0xffbe74);
    });
  for (let i = 0; i < 23; i++) {
    const x = pick([-1, 1]) * rand(2.25, 3.76),
      z = rand(8.9, 12.67);
    const p = pt(x, 0.7, z);
    flex.push({
      p,
      v: 0,
      a: 0,
      lag: 0,
      len: rand(0.74, 1.68),
      phase: rand(0, 6.28),
      tint: pick([gold, coral, 0x89f9ba]),
    });
  }
  plate(0, 0.49, 10.92, 4.66, 0.23, 5.01, ink);
  plate(0, 0.63, 10.92, 4.27, 0.17, 4.71, petrol);
  for (let i = -2; i <= 2; i++) box(i * 0.77, 0.725, 11, 0.738, 0.07, 4.43, i % 2 ? 0x397382 : 0x3e7b83);
  for (let s of [-1, 1]) {
    box(s * 2.09, 0.71, 10.94, 0.12, 0.12, 3.65, ice, 0.62);
    gateLight(s * 1.89, 0.71, 12.88, 1.07);
  }
  wall(0, 10.78, 2.93, 3.45);
  vent(1.8, 1.1, 10, 2);
}
// Four neighborhoods are offset from the tour axis. Keep a clear space below the ring walk.
function district(i, fn) {
  at(0, 0, 0, PI * 0.25 + i * PI * 0.5, () => at(0, 0, 1, 0, fn));
}

function boroughs() {
  for (let q = 0; q < 4; q++)
    district(q, () => {
      plate(0, 0.2, 10.22, 8.97, 0.4, 6.59, slate);
      plate(0, 0.415, 10.23, 8.61, 0.1, 6.45, steel);
      const palette = [0x32746b, oxide, 0x637b8c, 0x356273][q],
        light = [glacier, fire, honey, cyan][q];
      for (let s of signs) {
        const h = [1.49, 4.12, 5.05, 2.71][q] + (s === 1 ? 0.36 : 0);
        tower(s * 3.94, 0.4, 8.482, 1.363, 1.68, h, palette, light, 1);
        tower(s * 4.92, 0.11, 10.24, 1.196, 1.65, h * 0.71, slate, honey);
        if (q !== 0) tank(s * 4.99, 0.12, 8.89, 0.404, 2.27, copper);
        for (let k = 0; k < 3; k++)
          box(s * (3.08 + k * 0.43), 0.41, 12.828, 0.25, 0.28, 0.62, k % 2 ? navy : champagne);
        for (let r of [0.15, 0.38])
          conduit(
            [
              [s * 5.23, 0.347, 7.9],
              [s * 5.47, 0.475 + r, 8.24],
              [s * 5.66, 0.347 + r, 10.01],
              [s * 5.13, 0.44, 11.24],
              [s * 4.05, 0.72, 11.64],
            ],
            0.089,
            r < 0.2 ? copper : ti,
            0,
            8,
            4,
            navy,
          );
      }
      section(['机械花园', '熔炉', '天文台', '能量晶矿'][q], [garden, foundry, observatory, shardField][q]);
      // Observatory balconies, industrial gantry, crystal sampler & terrarium.
      if (q === 0) {
        at(-2.38, 1.11, 9.79, 0, () => {
          for (let k = 0; k <= 6; k++) {
            let z = -1.1 + k * 0.36;
            for (let j = -5; j < 5; j++) {
              let a = (j * PI) / 10,
                b = a + PI / 10;
              bar(
                [1.1 * sin(a), 0.251 + 1.19 * cos(a), z],
                [1.1 * sin(b), 0.251 + 1.19 * cos(b), z],
                0.044,
                ti,
                0,
                0.061,
                PLATE,
              );
            }
            for (let s of signs) box(1.1 * s, -0.03, z, 0.063, 0.58, 0.062, champagne);
          }
          for (let j = -5; j <= 5; j++)
            box(
              1.1 * sin((j * PI) / 10),
              0.241 + 1.19 * cos((j * PI) / 10),
              0,
              0.048,
              0.048,
              2.25,
              j % 2 ? glacier : pearl,
              j % 2 ? 0.26 : 0,
            );
          // Transmitting glass is submitted in its own forward pass.
          for (let j = -5; j < 5; j++) {
            const a = (j * PI) / 10,
              b = a + PI / 10;
            const corner = (a, z) => pt(1.075 * sin(a), 0.24 + 1.166 * cos(a), z);
            pane(corner(a, -1.09), corner(a, 1.06), corner(b, 1.06), corner(b, -1.09), 0x6cd8ce);
          }
        });
        for (let i = 0; i < 17; i++) {
          const z = 8.94 + 0.248 * i;
          box(1.553, 0.78, z, 0.74, 0.04, 0.245, i % 2 ? 0x35888e : 0x4d9999, 0, 0.1);
          box(1.518 + 0.16 * sin(i), 0.805, z, 0.182, 0.011, 0.03, glacier, 0.21);
        }
      } else if (q === 1) {
        for (let s of signs) {
          armor(2.903 * s, 2.48, 11.826, 0.458, 4.04, 0.411, oxide);
          for (let j = 0; j < 5; j++) box(2.903 * s, 1.31 + j * 0.614, 12.059, 0.401, 0.16, 0.093, champagne);
        }
        box(0, 4.535, 11.826, 6.55, 0.194, 0.49, slate);
        box(0, 4.943, 11.826, 6.54, 0.123, 0.427, oxide);
        for (let j = 0; j < 15; j++)
          bar(
            [-3.21 + j * 0.427, 4.54 + (j % 2) * 0.401, 12.029],
            [-3.21 + (j + 1) * 0.427, 4.54 + (1 - (j % 2)) * 0.401, 12.029],
            0.049,
            champagne,
          );
        for (let k = 0; k < 2; k++)
          conduit(
            [
              [1.51, 1.79 - k * 0.21, 11.32],
              [1.94, 1.7 - k * 0.21, 11.88],
              [2.16, 1.51 - k * 0.21, 12.562],
              [1.98, 1.287 - k * 0.21, 13.21],
            ],
            0.089,
            orange,
            0.81,
            12,
            4,
          );
      } else if (q === 2) {
        at(-2.65, 0, 12.61, 0, () => {
          drum(0, 1.178, 0, 1.29, 0.316, carbon, 0, ROUND);
          drum(0, 1.39, 0, 1.267, 0.148, ti, 0, ROUND);
          ring(1.15, 1.481, 0.079, 0.041, honey, 0.54, 32);
          for (let i of signs) {
            plate(0.48 * i, 1.71, 0, 0.36, 0.45, 1.23, navy);
            plate(0.48 * i, 2.012, 0, 0.467, 0.156, 1.474, pearl);
            box(0.48 * i, 2.092, 0, 0.094, 0.023, 1.321, glacier, 0.59);
          }
          armor(0, 1.868, 0, 0.741, 0.516, 1.66, slate);
          armor(0, 2.157, 0.114, 0.564, 0.143, 0.801, lapis);
        });
      } else {
        for (let i = 0; i < 4; i++) {
          let z = 10.059 + i * 0.832;
          box(-3.141, 1.944, z, 0.989, 0.111, 0.819, slate);
          for (let s of signs) {
            box(-3.141 + s * 0.413, 2.174, z, 0.041, 0.445, 0.058, champagne);
            box(-3.141 + s * 0.413, 2.4, z, 0.051, 0.047, 0.834, ti);
          }
        }
        for (let j = 0; j < 4; j++) {
          let x = -2.58 + j * 1.618;
          bar([x, 0.65, 12.03], [x, 2.33, 12.37], 0.071, ti);
          box(x, 2.28, 12.37, 0.086, 0.361, 0.103, glacier, 0.72);
        }
      }
    });
}
const liftCentre = (s, t) => [s * 5.046, 1.68 + 1.195 * (1 + sin(0.59 * t + 1.3 * s)), -2.594];
function lifts() {
  for (let s of signs) {
    at(...liftCentre(s, time), 0, () => {
      plate(0, 0, 0, 1.101, 1.125, 0.63, slate);
      box(0, 0, -0.331, 0.981, 0.71, 0.066, lapis, 0, 0.19);
      box(0, 0.402, -0.368, 0.982, 0.057, 0.051, glacier, 0.63);
      box(0, -0.484, -0.368, 1.089, 0.067, 0.051, champagne);
    });
  }
  district(1, () => {
    const x = 1.69 * sin(0.54 * time),
      y = 3.587 + 0.392 * cos(time * 1.08);
    for (let s of signs) pipe([x + 0.155 * s, 4.51, 11.824], [x + 0.155 * s, y, 11.824], 0.021, carbon);
    plate(x, 4.424, 11.824, 0.65, 0.354, 0.644, champagne);
    armor(x, y, 11.824, 0.642, 0.441, 0.439, slate);
    box(x, y, 12.053, 0.377, 0.079, 0.034, honey, 0.64);
  });
}

function outerBelt() {
  // Three concentric belts of real city blocks. Angular gaps open vistas through the industrial haze.
  for (let k = 0; k < 3; k++) {
    const count = [61, 89, 122][k],
      R = [24, 34, 47][k];
    around(
      count,
      (i) => {
        const t = (i * TAU) / count,
          s = sin(t * 7 + 0.9 + k) + 0.55 * cos(t * 13 + k),
          r = R + rand(-1.3, 1.3),
          W = rand(1.1, 2.8),
          d = rand(1.67, 4.2),
          y = -9.29 - (r - 24) * 0.578 + k * 1.19 + rand(-2.16, 1.57) + s * 1.248,
          c = pick([0x384877, 0x475e82, 0x454a71, 0x275071]);
        if (k === 0 && s < -0.61) return;
        at(0, y, r, 0, () => {
          plate(0, -11, 0, W, 22, d, c);
          plate(0, 0, 0, W + 0.14, 0.26, d + 0.12, steel);
          plate(0, 0.49, 0, W * 0.68, 0.78, d * 0.69, c);
          box(0.18, 0.97, 0, W * 0.46, 0.32, d * 0.49, basalt);
          if (s > 0.23) {
            plate(0.12, 1.7, 0, W * 0.41, 1.36, d * 0.36, basalt);
            mast(0, 2.36, 0, rand(0.54, 2.34), fire);
          }
          for (let j = 0; j < (k === 0 ? 6 : 4); j++)
            box(
              0,
              -0.8 - j * 0.89,
              -d * 0.5 - 0.04,
              W * rand(0.18, 0.59),
              0.16,
              0.1,
              pick([fire, cyan, blue]),
              rand(0.23, 0.71),
            );
          for (let a of [-1, 1]) {
            box(W * 0.33 * a, -5.49, -d * 0.5, 0.14, 10.32, 0.24, nightBlue);
            if (rand() < 0.4) box(W * 0.33 * a, -2.9, -d * 0.5 - 0.145, 0.081, 4.3, 0.05, cyan, 0.53);
          }
          if (k === 0) {
            plate(1.37, -8.3, -0.41, 1.42, 12.45, d * 1.1, nightBlue);
            box(1.42, -2, -0.49, 1.54, 0.16, d, brass);
            tank(1.39, -2, -0.64, 0.46, 1.7, steel);
          }
        });
      },
      0.36 * k,
    );
  }
  for (let k = 0; k < 2; k++) {
    const r = 19.65 + k * 9;
    ring(r, -7.9 - 4.5 * k, 0.94, 0.64, nightBlue, 0, 80);
    ring(r - 0.42, -7.79 - 4.5 * k, 0.21, 0.14, k ? fire : cyan, 0.68, 80);
    around(40, () => {
      plate(0, -14 - k * 4, r, 1.25, 12.28, 1.28, basalt);
      box(0, -8.12 - k * 4.5, r, 1.87, 0.52, 1.51, steel);
      box(0, -9 - k * 4.5, r - 0.61, 0.29, 1.23, 0.22, orange, 0.8);
    });
  }
  // Long-distance viaducts below the pedestrian ring carry the horizon city.
  for (let i = 0; i < 3; i++) {
    let r = 23.5 + 10.78 * i,
      y = -12.363 - 5.37 * i;
    ring(r, y, 3.42, 0.79, slate, 0, 112);
    ring(r - 1.68, y + 0.363, 0.182, 0.193, champagne, 0, 112);
    ring(r - 1.695, y + 0.47, 0.073, 0.057, honey, 0.28, 112, 4);
    around(48, (j) => {
      for (let s of signs) bar([s * 0.86, y - 3.2, r - 0.23], [0, y - 0.25, r - 1.21], 0.269, ti);
      if (j % 3 === 0) {
        plate(0, y - 5.44, r, 2.31, 10.527, 1.86, slate);
        box(0, y - 0.7, r, 3, 0.464, 3.8, copper);
      }
    });
  }
  // Nearby service pylons at the corners of the landscape.
  around(
    12,
    (i) => {
      if (i % 3 === 0) return;
      const z = 22.35,
        y = -4.34 + (i % 2) * 0.57;
      at(0, y, z, 0, () => {
        plate(0, -5.61, 0, 3.06, 11.2, 3.79, ink);
        plate(0, 0, 0, 3.27, 0.58, 3.87, basalt);
        plate(0, 0.36, 0, 2.88, 0.31, 3.45, steel);
        housing(0, 0.51, -0.72, 2.42, 0.84, 1.37, petrol);
        drum(0, 1.62, -0.74, 0.57, 0.33, ink);
        drum(0, 1.87, -0.74, 0.39, 0.21, fire, 0.8);
        mast(0.81, 0.53, 0.74, 2.49);
        tank(-0.83, 0.56, 0.77, 0.51, 1.47, brass);
        for (let s of [-1, 1]) {
          box(s * 1.22, -3.19, -1.82, 0.43, 5.82, 0.37, steel);
          box(s * 1.22, -2.39, -2.03, 0.13, 3.44, 0.08, cyan, 0.63);
        }
      });
    },
    0,
  );
}
